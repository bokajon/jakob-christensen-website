// Case pages: author and date on one line, "How this was measured" folded on the same line at the right (Jakob, 2026-12-10, variant 2 of the case-meta mockups).
// The fold holds the setup line, the stamp line and (2026-12-11) one link per method chapter the page has (Claims checked, How the numbers were measured, Sources),
// each opening that chapter with the usual glide and offering a way back. No arrow after the button text: the hover colour is the only cue (Jakob, 2026-12-11).
// The one-off conversion of the old byline/stamp paragraphs is in git history (commit before 2026-12-11). Idempotent: CSS, script, links and chapter ids are rebuilt on every run.
// Usage: node tools/apply_case_meta.mjs [--check]
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const dir = path.join(root, 'public', 'case-files');
const check = process.argv.includes('--check');
// the method chapters a link is made for, in the order the page has them
const CHAPTERS = [['Claims checked', 'ch-claims'], ['How the numbers were measured', 'ch-measured'], ['Sources', 'ch-sources']];
const CSS = ` .meta-row { display:flex; justify-content:flex-start; align-items:baseline; gap:.25rem .3rem; flex-wrap:wrap; margin:0 0 1.25rem; color:var(--muted); font-size:.875rem; }
    .meta-row a { color:inherit; text-decoration:none; }
    .meta-more { font:inherit; color:var(--accent); background:none; border:0; padding:0; cursor:pointer; transition:color .15s ease; }
    .meta-more:hover, .meta-more:focus-visible { color:var(--fg); } /* gold like every link (Jakob, 2026-12-11) */
    /* one quiet block with a single line along its left edge, the facts first, the chapter links as a second group (Jakob, 2026-12-11: no bar per line) */
    .meta-body { overflow:hidden; margin:-.6rem 0 1.4rem; padding:.15rem 0 .15rem .9rem; border-left:1px solid var(--border); } .meta-body[hidden] { display:none; }
    .meta-body p { margin:.3rem 0 0; color:var(--muted); font-size:.875rem; line-height:1.45; }
    .meta-body p:first-child { margin-top:0; }
    .meta-body p:not(.meta-link) + .meta-link { margin-top:.75rem; }
    .meta-body .meta-link { margin-top:.2rem; }
    .meta-body p a { color:inherit; text-decoration:underline; text-decoration-color:var(--border); text-underline-offset:.2em; transition:color .15s ease; }
    .meta-body p a:hover, .meta-body p a:focus-visible { color:var(--fg); }
    .jump-trail { position:fixed; left:50%; bottom:1.25rem; z-index:30; display:flex; align-items:center; gap:.85rem; max-width:calc(100vw - 1.5rem); padding:.5rem .5rem .5rem 1rem; border:1px solid var(--border-strong, var(--border)); border-radius:999px; background:var(--surface, var(--bg)); color:var(--muted); font-size:.875rem; box-shadow:0 8px 24px -8px rgba(0,0,0,.6); opacity:0; transform:translate(-50%, .6rem); pointer-events:none; transition:opacity .25s ease, transform .25s ease; }
    .jump-trail.is-on { opacity:1; transform:translate(-50%, 0); pointer-events:auto; }
    .jump-trail b { color:var(--fg); font-weight:600; }
    .jump-trail button { flex:none; font:inherit; font-weight:600; color:var(--accent); background:var(--accent-tint, transparent); border:1px solid var(--accent-soft, var(--accent)); border-radius:999px; padding:.4rem .85rem; cursor:pointer; }
    .jump-trail button:hover, .jump-trail button:focus-visible { color:var(--fg); }
    @media (prefers-reduced-motion: reduce) { .jump-trail { transition:none; } }/*meta-end*/`;
const JS = `<script>/* How this was measured: one fold under the title, height glides 250 ms ease, reduced motion switches it off. Its chapter links open the chapter, scroll to it and offer the way back. */
(function () {
  var b = document.querySelector(".meta-more"), w = document.querySelector(".meta-body"); if (!b || !w) return;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  b.addEventListener("click", function () {
    var open = b.getAttribute("aria-expanded") !== "true"; b.setAttribute("aria-expanded", String(open));
    if (w._glide) { var old = w._glide; w._glide = null; old.cancel(); }
    var from = open ? 0 : w.offsetHeight; if (open) w.hidden = false;
    var to = open ? w.scrollHeight : 0;
    if (reduce) { w.hidden = !open; return; }
    var a = w._glide = w.animate({ height: [from + "px", to + "px"] }, { duration: 250, easing: "ease" });
    var done = function () { if (w._glide !== a) return; w._glide = null; w.hidden = !open; };
    a.onfinish = a.oncancel = done; setTimeout(function () { done(); a.cancel(); }, 320);
  });
  // chapter links: the page scrolls in .tb-scroll on wide screens and in the window on narrow ones
  var box = document.querySelector(".tb-scroll"), narrow = matchMedia("(max-width: 60rem)");
  function scroller() { return narrow.matches || !box ? document.scrollingElement : box; }
  var trail = document.createElement("div"); trail.className = "jump-trail"; trail.setAttribute("role", "status");
  trail.innerHTML = '<span>You are in <b></b></span><button type="button">\\u2191 Back</button>';
  document.body.appendChild(trail);
  var origin = 0, watching = null;
  function hide() { trail.classList.remove("is-on"); if (watching) { scroller().removeEventListener("scroll", watching); window.removeEventListener("scroll", watching); watching = null; } }
  trail.querySelector("button").addEventListener("click", function () { var s = scroller(); hide(); s.scrollTo({ top: origin, behavior: reduce ? "auto" : "smooth" }); });
  w.addEventListener("click", function (e) {
    var a = e.target.closest("a[data-ch]"); if (!a) return;
    var d = document.getElementById(a.getAttribute("href").slice(1)); if (!d) return;
    e.preventDefault(); hide();
    var s = scroller(); origin = s.scrollTop;
    if (!d.open) d.querySelector("summary").click();
    setTimeout(function () {
      d.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
      trail.querySelector("b").textContent = d.querySelector("summary").textContent;
      trail.classList.add("is-on");
      setTimeout(function () {
        watching = function () { if (Math.abs(scroller().scrollTop - origin) < 40) hide(); };
        scroller().addEventListener("scroll", watching, { passive: true }); window.addEventListener("scroll", watching, { passive: true });
      }, 900);
    }, reduce ? 0 : 260);
  });
})();
</script>
`;
let bad = 0, changed = 0;
for (const d of fs.readdirSync(dir, { withFileTypes: true }).filter(e => e.isDirectory())) {
  const f = path.join(dir, d.name, 'index.html'); const raw = fs.readFileSync(f, 'utf8'); const crlf = raw.includes('\r\n');
  let s = raw.replace(/\r\n/g, '\n');
  if (!s.includes('class="meta-row"')) { console.error('no meta-row: ' + d.name); bad++; continue; }
  // the arrow after the button text is gone
  s = s.replace('<span>How this was measured</span><span class="chev" aria-hidden="true">&#9662;</span>', '<span>How this was measured</span>');
  // one line, left: name · date · How this was measured, with the Austrian middle dot (Jakob, 2026-12-11)
  s = s.replace('</a>, <time', '</a> \u00b7 <time');
  s = s.replace(/<\/time><\/span>(?!<span class="meta-dot")<button class="meta-more"/, '</time></span><span class="meta-dot" aria-hidden="true">\u00b7</span><button class="meta-more"');
  // CSS: from the first rule to the end marker (or, in the old state, to the last chevron rule)
  const cssRe = /\.meta-row \{[\s\S]*?(?:\/\*meta-end\*\/|\.meta-more \.chev \{ transition:none; \} \})/;
  if (!cssRe.test(s)) { console.error('css not found: ' + d.name); bad++; continue; }
  s = s.replace(cssRe, () => CSS.replace(/^ /, ''));
  s = s.replace(/<script>\/\* How this was measured[\s\S]*?<\/script>\n/, () => JS);
  // chapter ids and one link line per chapter the page has, in page order
  const main = s.slice(s.indexOf('<main'), s.indexOf('</main>'));
  const found = [];
  for (const [title, id] of CHAPTERS) {
    const re = new RegExp('<details(?: id="' + id + '")?>(\\s*)<summary>' + title.replace(/ /g, '\\s+') + '</summary>');
    const at = main.search(re); if (at >= 0) found.push({ title, id, at, re });
  }
  found.sort((x, y) => x.at - y.at);
  for (const c of found) s = s.replace(c.re, (m, ws) => '<details id="' + c.id + '">' + ws + '<summary>' + c.title + '</summary>');
  const links = found.map(c => '<p class="meta-link"><a href="#' + c.id + '" data-ch>' + c.title + '</a></p>').join('');
  s = s.replace(/(<div class="meta-body" id="meta-body" hidden>[\s\S]*?)(?:<p class="meta-link">[\s\S]*?<\/p>)*<\/div>/, (m, head) => head + links + '</div>');
  const out = crlf ? s.replace(/\n/g, '\r\n') : s;
  console.log(d.name + ': ' + (found.map(c => c.title).join(', ') || 'no links'));
  if (out !== raw) { changed++; if (!check) fs.writeFileSync(f, out); }
}
console.log((check ? 'would change ' : 'changed ') + changed + ' pages' + (bad ? ', ' + bad + ' problems' : ''));
process.exit(bad || (check && changed) ? 1 : 0);
