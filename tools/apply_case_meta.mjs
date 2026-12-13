// Case pages: author and date on one line, "How this was measured" folded on the same line at the right (Jakob, 2026-12-10, variant 2 of the case-meta mockups).
// The fold holds the setup line, the stamp line and (2026-12-11) one link per method chapter the page has (Claims checked, How the numbers were measured, Sources),
// each opening that chapter at once (no glide, it fought the jump), jumping there, lighting its title up once and offering a way back. No arrow after the button text: the hover colour is the only cue (Jakob, 2026-12-11).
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
    .meta-body p a { color:var(--accent); text-decoration:none; transition:color .15s ease; }
    .meta-body p a:hover, .meta-body p a:focus-visible { color:var(--fg); }
    /* the chapter a meta link jumped to lights up once, so the reader sees where they landed (Jakob, 2026-12-11) */
    @keyframes ch-flash { 0%, 35% { background:color-mix(in srgb, var(--accent) 22%, transparent); } 100% { background:transparent; } }
    details > summary.ch-flash { animation:ch-flash 1.6s ease-out; border-radius:4px; }
    @media (prefers-reduced-motion: reduce) { details > summary.ch-flash { animation:none; background:color-mix(in srgb, var(--accent) 22%, transparent); } }
    /* Relevant skills sits right under the byline row (and its fold), in the byline's type: muted, .875rem, label not bold (Jakob, 2026-12-13) */
    main > p.skills { margin:-.6rem 0 1.4rem; color:var(--muted); font-size:.875rem; }
    main > p.skills strong { font-weight:inherit; color:inherit; }
    /* the way back after a jump is .jump-back in tools/case-details.css (Jakob, 2026-12-11: a quiet arrow, no pill) *//*meta-end*/`;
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
  var back = document.createElement("button"); back.type = "button"; back.className = "jump-back";
back.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
document.body.appendChild(back);
var origin = 0, watching = null;
// the arrow sits right of the reading column's scrollbar on wide screens, bottom right on narrow ones
function place() { if (narrow.matches || !box) { back.style.left = ""; back.style.right = ""; return; } back.style.right = "auto"; back.style.left = (box.getBoundingClientRect().right + 10) / (parseFloat(getComputedStyle(document.documentElement).zoom) || 1) + "px"; } /* zoom 0.9: rect in screen pixels, style in page pixels */
function hide() { back.classList.remove("is-on"); if (watching) { scroller().removeEventListener("scroll", watching); window.removeEventListener("scroll", watching); watching = null; } }
back.addEventListener("click", function () { var s = scroller(); hide(); back.blur(); s.scrollTo({ top: origin, behavior: reduce ? "auto" : "smooth" }); });
window.addEventListener("resize", place);
w.addEventListener("click", function (e) {
    var a = e.target.closest("a[data-ch]"); if (!a) return;
    var d = document.getElementById(a.getAttribute("href").slice(1)); if (!d) return;
    e.preventDefault(); hide();
    var s = scroller(); origin = s.scrollTop;
    // open the chapter at once, without the fold glide: the glide moves the scroll position itself and fought the jump (Jakob, 2026-12-11)
    if (!d.open) {
      Array.prototype.forEach.call(d.parentNode.children, function (o) {
        if (o.tagName !== "DETAILS" || o.classList.contains("terms")) return;
        if (o._anim) { var an = o._anim; o._anim = null; an.cancel(); }
        o._closing = false; o.classList.remove("is-closing"); o.style.overflow = ""; o.style.boxSizing = "";
        if (o !== d && o.open) o.open = false;
      });
      d.open = true;
    }
    d.scrollIntoView({ block: "start", behavior: "instant" });
    var tip = "Back to where you were"; back.dataset.tip = tip; back.setAttribute("aria-label", tip + " (you are in " + d.querySelector("summary").textContent.trim() + ")");
    place(); back.classList.add("is-on");
    var sum = d.querySelector("summary"); sum.classList.remove("ch-flash"); void sum.offsetWidth; sum.classList.add("ch-flash");
    clearTimeout(sum._flash); sum._flash = setTimeout(function () { sum.classList.remove("ch-flash"); }, 1700);
    setTimeout(function () {
      watching = function () { if (Math.abs(scroller().scrollTop - origin) < 40) hide(); };
      scroller().addEventListener("scroll", watching, { passive: true }); window.addEventListener("scroll", watching, { passive: true });
    }, 300);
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
  // Relevant skills moves to right after the byline row and its fold (Jakob, 2026-12-13). Idempotent: taken out and put back at the same place.
  const sk = s.match(/\n[ \t]*<p class="skills">[\s\S]*?<\/p>/);
  if (sk) { s = s.replace(sk[0], ''); s = s.replace(/<div class="meta-body" id="meta-body" hidden>[\s\S]*?<\/div>/, m => m + sk[0]); }
  const out = crlf ? s.replace(/\n/g, '\r\n') : s;
  console.log(d.name + ': ' + (found.map(c => c.title).join(', ') || 'no links'));
  if (out !== raw) { changed++; if (!check) fs.writeFileSync(f, out); }
}
console.log((check ? 'would change ' : 'changed ') + changed + ' pages' + (bad ? ', ' + bad + ' problems' : ''));
process.exit(bad || (check && changed) ? 1 : 0);
