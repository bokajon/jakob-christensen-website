// Paste into javascript_tool on the homepage or on a Case File page (any width). Returns {checked, fails}: checked is the number of text blocks measured,
// fails lists the lines that break too early. fails: [] with checked > 0 is a pass; checked 0 yields a "nothing matched" failure, so an empty result is never vacuous.
// On a Case File page every Why and every collapsed chapter is opened first (set directly, one-open does not apply), then body paragraphs, list items,
// table cells and rule text are measured (headings, code blocks, buttons, nav pills and the summary of a chapter are skipped).
// Body text wraps greedily (Jakob, 2026-12-06: "stop breaking lines too early"): for every line except the last, the free space on
// the right must be smaller than the first word of the next line, otherwise that word would have fitted. Hidden paragraphs
// (closed skills, closed groups, hidden kit panels) are skipped: open them first to check them too.
(() => {
  const isCase = !!document.querySelector('main .why, main details, main[data-reader], .cs-side + .tb-scroll main'); // main[data-reader]: plain reader pages such as /legal/, .cs-side + .tb-scroll: pages with the sidebar (skill pages, /skills/, /projects/)
  if (isCase) {
    for (const w of document.querySelectorAll('main .why-body')) w.hidden = false;
    for (const d of document.querySelectorAll('main details')) d.open = true;
  }
  const home = 'p.desc, p.install .install-text, p.skill-desc, p.kit-when, p.kit-crews, .skill-sum, .pgrid .desc';
  const caseSel = 'main p, main li, main td, main dd, main .r';
  const skip = 'h1, h2, h3, h4, pre, button, nav, summary, .casenav, .crumb, .btn, .dl, .tip, .term-tip, [role=tooltip]';
  const sel = isCase ? caseSel : home;
  let checked = 0;
  // .fav-legend is left out on purpose: it is a two-row grid of icon + label columns (column-gap), not running text, so its row gaps are layout, not early breaks.
  const fails = [], report = [];
  for (const p of document.querySelectorAll(sel)) {
    if (!p.getClientRects().length) continue;
    if (isCase && (p.closest(skip) || p.querySelector('p, li, ul, ol, table, pre, div'))) continue; // blocks inside are measured on their own
    checked++;
    const pr = p.getBoundingClientRect(), cs = getComputedStyle(p);
    const right = pr.right - parseFloat(cs.paddingRight) - parseFloat(cs.borderRightWidth || 0);
    const sp = parseFloat(cs.fontSize) * 0.27; // the space before the next word has to fit too
    const tokens = [];
    const walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
    const seen = new Set();
    // A text node belongs to the nearest block-like ancestor (a label span or a stat number that is display:block/flex sits on its own line,
    // so the text after it is not a continuation of the same running text and no early-break test applies between them).
    const ctxOf = (n) => { let e = n.parentElement; while (e && e !== p && /^(inline|contents)$/.test(getComputedStyle(e).display)) e = e.parentElement; return e || p; };
    let prev = null; // { ctx, open }: open = the previous token ended without whitespace, so the next node continues the same word ("(" + link text)
    // Padding, border and margin of an inline element (inline code) are part of the unit that has to fit: left at its first word, right at its last.
    const edge = (n, from, to) => {
      let l = 0, r = 0;
      for (let e = n.parentElement; e && e !== p && /^(inline|contents)$/.test(getComputedStyle(e).display); e = e.parentElement) {
        const cs = getComputedStyle(e), tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
        let first = null, last = null;
        for (let t; (t = tw.nextNode());) if (t.data.trim()) { first = first || t; last = t; }
        if (first === n && from === n.data.search(/\S/)) l += parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth) + parseFloat(cs.marginLeft);
        if (last === n && to === n.data.replace(/\s+$/, '').length) r += parseFloat(cs.paddingRight) + parseFloat(cs.borderRightWidth) + parseFloat(cs.marginRight);
      }
      return [l, r];
    };
    const add = (r, text, ctx, glued, ex = [0, 0]) => {
      // A word split across lines (break after a hyphen, such as "to-do") yields one rect per line: each piece counts as its own token,
      // so the first line is measured against its own end and the next line against the piece that really starts it.
      const pieces = [];
      for (const q of r.getClientRects()) {
        if (!q.width) continue;
        const last = pieces[pieces.length - 1];
        if (last && Math.abs(last.top - (q.top + q.bottom) / 2) < 8) { last.right = Math.max(last.right, q.right); last.width += q.width; } else pieces.push({ top: Math.round((q.top + q.bottom) / 2), right: q.right, width: q.width, text, ctx, glued: false }); // mid line, so a small label next to body text stays on the same line
      }
      if (pieces.length) {
        pieces[0].glued = glued; pieces[0].width += ex[0]; // left edge extra belongs to the first line piece, right edge extra to the last
        const e = pieces[pieces.length - 1]; e.width += ex[1]; e.right += ex[1];
      }
      tokens.push(...pieces);
    };
    for (let n; (n = walk.nextNode());) {
      // The outermost nowrap element (such as "with /name") is one unbreakable unit.
      let unit = null;
      for (let e = n.parentElement; e && e !== p; e = e.parentElement) if (getComputedStyle(e).whiteSpace === 'nowrap') unit = e;
      if (unit) {
        if (seen.has(unit)) continue;
        seen.add(unit);
        const r = document.createRange();
        r.selectNodeContents(unit);
        const ctx = ctxOf(n), text = unit.textContent;
        const glued = !!prev && prev.open && prev.ctx === ctx && !/^[ \t\r\n]/.test(text);
        const [left, right] = edge(n, n.data.search(/\S/), n.data.trimEnd().length);
        add(r, text.trim(), ctx, glued, [left, right]);
        prev = { ctx, open: !/[ \t\r\n]$/.test(text) };
        continue;
      }
      if (isCase && n.parentElement.closest('pre, button, [hidden]')) continue;
      // Split on plain spaces only: a no-break space (noOrphans glues the last two words) makes the pair one unbreakable unit.
      for (const m of n.data.matchAll(/[^ \t\n\r]+/g)) {
        const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
        const ctx = ctxOf(n), glued = !!prev && m.index === 0 && prev.open && prev.ctx === ctx;
        add(r, m[0], ctx, glued, edge(n, m.index, m.index + m[0].length));
        prev = { ctx, open: m.index + m[0].length === n.data.length };
      }
    }
    const lines = [];
    for (const t of tokens) {
      const l = lines[lines.length - 1];
      if (l && Math.abs(l.top - t.top) < 8) { l.right = Math.max(l.right, t.right); l.words.push(t); } else lines.push({ top: t.top, right: t.right, words: [t] });
    }
    for (let i = 0; i < lines.length - 1; i++) {
      const ws = lines[i + 1].words, last = lines[i].words[lines[i].words.length - 1];
      if (ws[0].ctx !== last.ctx) continue; // the next line starts in another block (label, number, caption): nothing could have moved up
      let unit = ws[0].width, text = ws[0].text; // the next unbreakable unit: the first word plus whatever is glued to it without a space
      for (let k = 1; k < ws.length && ws[k].glued; k++) { unit += ws[k].width; text += ws[k].text; }
      const gap = right - lines[i].right;
      if (gap >= unit + sp) fails.push({ para: p.textContent.trim().slice(0, 50), line: i + 1, gapPx: Math.round(gap), nextWord: text, nextWidthPx: Math.round(unit) });
    }
    if (lines.length > 1 && p.matches('p.desc')) report.push({ para: p.textContent.trim().slice(0, 30), lines: lines.length, gaps: lines.slice(0, -1).map((l, i) => Math.round(right - l.right) + '<' + Math.round(lines[i + 1].words[0].width)) });
  }
  if (!checked) fails.push({ para: 'nothing matched', line: 0, gapPx: 0, nextWord: '', nextWidthPx: 0 });
  console.log(JSON.stringify(report));
  return { checked, fails };
})()
