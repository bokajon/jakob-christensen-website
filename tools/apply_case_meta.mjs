// Case pages: author and date on one line, "How this was measured" folded on the same line at the right (Jakob, 2026-12-10, variant 2 of the case-meta mockups).
// Rewrites <p class="byline"> + <p class="stamp"> of the ten case pages. Idempotent. Usage: node tools/apply_case_meta.mjs [--check]
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const dir = path.join(root, 'public', 'case-files');
const check = process.argv.includes('--check');
const CSS = ` .meta-row { display:flex; justify-content:space-between; align-items:baseline; gap:.25rem 1rem; flex-wrap:wrap; margin:0 0 1.25rem; color:var(--muted); font-size:.875rem; }
    .meta-row a { color:inherit; text-decoration:none; }
    .meta-more { font:inherit; color:var(--muted); background:none; border:0; padding:0; cursor:pointer; display:inline-flex; gap:.4rem; align-items:center; transition:color .15s ease; }
    .meta-more:hover, .meta-more:focus-visible { color:var(--fg); }
    .meta-more .chev { display:inline-block; font-size:.7rem; transition:transform .25s ease; } .meta-more[aria-expanded="true"] .chev { transform:rotate(180deg); }
    .meta-body { overflow:hidden; margin:-.75rem 0 1.25rem; } .meta-body[hidden] { display:none; }
    .meta-body p { margin:.5rem 0 0; padding-left:.8rem; border-left:2px solid var(--border); color:var(--muted); font-size:.875rem; }
    @media (prefers-reduced-motion: reduce) { .meta-more .chev { transition:none; } }`;
const JS = `<script>/* How this was measured: one fold under the title, height glides 250 ms ease, reduced motion switches it off. */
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
})();
</script>
`;
let bad = 0, changed = 0;
for (const d of fs.readdirSync(dir, { withFileTypes: true }).filter(e => e.isDirectory())) {
  const f = path.join(dir, d.name, 'index.html'); let s = fs.readFileSync(f, 'utf8');
  if (s.includes('class="meta-row"')) continue;
  const m = s.match(/<p class="byline">(<a class="mail-copy"[^>]*>Jakob Christensen<\/a>)<span class="sep"[^>]*>·<\/span>(<time[^>]*>[^<]*<\/time>)<span class="sep"[^>]*>·<\/span>(<span class="term" data-term="my-setup">[^<]*<\/span>)<\/p>(\s*)<p class="stamp">([^]*?)<\/p>/);
  if (!m) { console.error('no match: ' + d.name); bad++; continue; }
  const [all, a, t, term, ws, stamp] = m;
  const html = `<div class="meta-row"><span class="meta-by">${a}, ${t}</span><button class="meta-more" type="button" aria-expanded="false" aria-controls="meta-body"><span>How this was measured</span><span class="chev" aria-hidden="true">&#9662;</span></button></div>${ws}<div class="meta-body" id="meta-body" hidden><p>${term}</p><p>${stamp}</p></div>`;
  s = s.replace(all, () => html);
  s = s.replace('.byline .sep { margin:0 .5rem; }', m0 => m0 + '\n   ' + CSS);
  s = s.replace('<script src="/case-files/terms.js" defer></script>', m0 => JS + m0);
  if (!s.includes('meta-more { font')) { console.error('css not inserted: ' + d.name); bad++; continue; }
  changed++; if (!check) fs.writeFileSync(f, s);
}
console.log((check ? 'would change ' : 'changed ') + changed + ' pages' + (bad ? ', ' + bad + ' problems' : ''));
process.exit(bad ? 1 : 0);
