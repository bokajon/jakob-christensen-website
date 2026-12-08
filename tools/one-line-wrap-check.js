// Paste into javascript_tool on the homepage (any width). Returns failing paragraphs; [] means no line breaks too early.
// Body text wraps greedily (Jakob, 2026-12-06: "stop breaking lines too early"): for every line except the last, the free space on
// the right must be smaller than the first word of the next line, otherwise that word would have fitted. Hidden paragraphs
// (closed skills, closed groups, hidden kit panels) are skipped: open them first to check them too.
(() => {
  const sel = 'p.desc, p.install .install-text, p.skill-desc, p.kit-when, p.kit-crews, .skill-sum, .pgrid .desc';
  // .fav-legend is left out on purpose: it is a two-row grid of icon + label columns (column-gap), not running text, so its row gaps are layout, not early breaks.
  const fails = [], report = [];
  for (const p of document.querySelectorAll(sel)) {
    if (!p.getClientRects().length) continue;
    const pr = p.getBoundingClientRect(), cs = getComputedStyle(p);
    const right = pr.right - parseFloat(cs.paddingRight) - parseFloat(cs.borderRightWidth || 0);
    const sp = parseFloat(cs.fontSize) * 0.27; // the space before the next word has to fit too
    const tokens = [];
    const walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
    const seen = new Set();
    const add = (r, text) => {
      // A word split across lines (break after a hyphen, such as "to-do") yields one rect per line: each piece counts as its own token,
      // so the first line is measured against its own end and the next line against the piece that really starts it.
      const pieces = [];
      for (const q of r.getClientRects()) {
        if (!q.width) continue;
        const last = pieces[pieces.length - 1];
        if (last && Math.abs(last.top - q.top) < 4) { last.right = Math.max(last.right, q.right); last.width += q.width; } else pieces.push({ top: Math.round(q.top), right: q.right, width: q.width, text });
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
        const r = document.createRange(); r.selectNodeContents(unit); add(r, unit.textContent.trim());
        continue;
      }
      for (const m of n.data.matchAll(/\S+/g)) {
        const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); add(r, m[0]);
      }
    }
    const lines = [];
    for (const t of tokens) {
      const l = lines[lines.length - 1];
      if (l && Math.abs(l.top - t.top) < 4) { l.right = Math.max(l.right, t.right); l.words.push(t); } else lines.push({ top: t.top, right: t.right, words: [t] });
    }
    for (let i = 0; i < lines.length - 1; i++) {
      const gap = right - lines[i].right, next = lines[i + 1].words[0];
      if (gap >= next.width + sp) fails.push({ para: p.textContent.trim().slice(0, 50), line: i + 1, gapPx: Math.round(gap), nextWord: next.text, nextWidthPx: Math.round(next.width) });
    }
    if (lines.length > 1 && p.matches('p.desc')) report.push({ para: p.textContent.trim().slice(0, 30), lines: lines.length, gaps: lines.slice(0, -1).map((l, i) => Math.round(right - l.right) + '<' + Math.round(lines[i + 1].words[0].width)) });
  }
  console.log(JSON.stringify(report));
  return fails;
})()
