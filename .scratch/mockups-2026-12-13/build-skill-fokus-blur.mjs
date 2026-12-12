// Builds skill-fokus-blur-6.html: the real homepage with six ways to blur everything outside the open skill.
// Usage: node .scratch/mockups-2026-12-13/build-skill-fokus-blur.mjs   (from the worktree root)
import { readFileSync, writeFileSync } from 'node:fs';
let html = readFileSync('public/index.html', 'utf8');
// The mockup lives in .scratch, so relative asset and page paths become root paths (the preview server finds them in public/).
html = html.replace(/\b(src|href|poster)="(?!https?:|mailto:|#|\/|data:)(?:\.\/)?([^"]*)"/g, (m, a, p) => `${a}="/${p}"`);
html = html.replace(/url\((['"]?)(?!data:|https?:|\/|#)(?:\.\/)?([^)'"]+)\1\)/g, (m, q, p) => `url(${q}/${p}${q})`);

const css = `<style id="fx-css">
:root { --fx-t: 420ms; }
.fx-veil { position: fixed; inset: 0; pointer-events: none; z-index: 60; opacity: 0; transition: opacity var(--fx-t) ease; }
body.fx-on .fx-veil.is-live { opacity: 1; }
.fx-dim, .fx-row, .fx-row .skill-sum, .fx-row .download, .fx-row .skill-name { transition: filter var(--fx-t) ease, opacity var(--fx-t) ease; }

/* 1 Schleier: only the other rows of the open group go soft */
body.fx-on[data-fx="1"] .fx-row { filter: blur(1.6px); opacity: .5; }
body.fx-on[data-fx="1"] .skills .fx-row > details { opacity: 1 !important; }

/* 2 Tiefenschaerfe: the further a row is from the open skill, the softer, the rest of the page softest */
body.fx-on[data-fx="2"] .fx-row { filter: blur(calc(min(var(--d), 4) * .75px)); opacity: calc(1 - min(var(--d), 4) * .12); }
body.fx-on[data-fx="2"] .skills .fx-row > details { opacity: 1 !important; }
body.fx-on[data-fx="2"] .fx-dim:not(.fx-row) { filter: blur(3.5px); opacity: .45; }

/* 3 Ganze Seite: everything except the open skill blurs evenly */
body.fx-on[data-fx="3"] .fx-dim { filter: blur(3px) saturate(.7); opacity: .42; }
body.fx-on[data-fx="3"] .skills .fx-row > details { opacity: 1 !important; }

/* 4 Milchglas: one frosted pane over the page with a soft-edged window around the skill */
body.fx-on[data-fx="4"] .fx-veil { backdrop-filter: blur(5px) saturate(.6) brightness(.62); -webkit-backdrop-filter: blur(5px) saturate(.6) brightness(.62); mask-mode: luminance; -webkit-mask-repeat: no-repeat; mask-repeat: no-repeat; }

/* 5 Spotlight: light blur, a dark vignette around the skill and a faint gold rim */
body.fx-on[data-fx="5"] .fx-dim { filter: blur(2px); opacity: .75; }
body.fx-on[data-fx="5"] .skills .fx-row > details { opacity: 1 !important; }
body.fx-on[data-fx="5"] .fx-veil { background: radial-gradient(ellipse var(--rx) var(--ry) at var(--cx) var(--cy), transparent 0 55%, rgba(8,8,8,.55) 85%, rgba(8,8,8,.78) 100%); }
body.fx-on[data-fx="5"] .skills details.fx-focus { box-shadow: 0 0 0 1px rgba(232,184,74,.28), 0 10px 40px -12px rgba(232,184,74,.22), 0 8px 22px -8px rgba(0,0,0,.7) !important; }

/* 6 Namen bleiben: the page blurs, the other skill names stay sharp so the list can still be read */
body.fx-on[data-fx="6"] .fx-dim:not(.fx-row) { filter: blur(3px); opacity: .45; }
body.fx-on[data-fx="6"] .fx-row .skill-sum, body.fx-on[data-fx="6"] .fx-row .download { filter: blur(2.4px); opacity: .55; }
body.fx-on[data-fx="6"] .skills .fx-row > details { opacity: .6 !important; }

/* hover on a blurred row brings it back, as the live grey-out does today */
body.fx-on[data-fx]:not([data-fx="4"]) .fx-row:hover, body.fx-on[data-fx]:not([data-fx="4"]) .fx-row:hover .skill-sum, body.fx-on[data-fx]:not([data-fx="4"]) .fx-row:hover .download { filter: none; opacity: 1; }
body.fx-on[data-fx]:not([data-fx="4"]) .skills .fx-row:hover > details { opacity: 1 !important; }

.fx-bar { position: fixed; left: 50%; bottom: 18px; transform: translateX(-50%); z-index: 80; display: flex; gap: 4px; padding: 5px; border-radius: 999px; background: rgba(24,24,24,.92); border: 1px solid rgba(255,255,255,.12); box-shadow: 0 8px 30px rgba(0,0,0,.5); font: 500 13px/1 'Figtree', system-ui, sans-serif; }
.fx-bar button { all: unset; cursor: pointer; padding: 8px 13px; border-radius: 999px; color: #bdbdbd; white-space: nowrap; }
.fx-bar button:hover { color: #fff; }
.fx-bar button[aria-pressed="true"] { background: #e8b84a; color: #1a1a1a; }
@media (max-width: 760px) { .fx-bar { flex-wrap: wrap; justify-content: center; width: calc(100vw / .9 - 40px); border-radius: 18px; } .fx-bar button { padding: 7px 9px; } }
@media (prefers-reduced-motion: reduce) { .fx-veil, .fx-dim, .fx-row, .fx-row * { transition: none !important; } }
</style>`;

const ui = `<div class="fx-veil" aria-hidden="true"></div>
<div class="fx-bar" role="toolbar" aria-label="Mockup variants">
  <button data-v="0">0 Heute</button><button data-v="1">1 Schleier</button><button data-v="2">2 Tiefenschärfe</button><button data-v="3">3 Ganze Seite</button><button data-v="4">4 Milchglas</button><button data-v="5">5 Spotlight</button><button data-v="6">6 Namen bleiben</button>
</div>
<script>
(function () {
  var body = document.body, veil = document.querySelector('.fx-veil'), card = document.querySelector('.card-main');
  var zoom = parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
  var open = null, loop = 0;
  function setV(v) {
    if (v === '0') body.removeAttribute('data-fx'); else body.setAttribute('data-fx', v);
    document.querySelectorAll('.fx-bar button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === v ? 'true' : 'false'); });
    try { localStorage.setItem('fx-v', v); } catch (e) {}
    place();
  }
  function skip(el) { return el.matches('script, style, link, .fx-bar, .fx-veil, .kit-trail'); }
  function mark() {
    document.querySelectorAll('.fx-dim, .fx-row, .fx-focus').forEach(function (e) { e.classList.remove('fx-dim', 'fx-row', 'fx-focus'); e.style.removeProperty('--d'); });
    open = document.querySelector('.skills details[open]:not(.is-closing)');
    body.classList.toggle('fx-on', !!open);
    if (!open) return;
    open.classList.add('fx-focus');
    var li = open.closest('li'), rows = Array.prototype.slice.call(li.parentNode.children), at = rows.indexOf(li);
    rows.forEach(function (r, i) { if (r !== li) { r.classList.add('fx-row', 'fx-dim'); r.style.setProperty('--d', Math.abs(i - at)); } });
    for (var n = li.parentNode; n && n !== body; n = n.parentNode) {
      Array.prototype.forEach.call(n.parentNode.children, function (s) { if (s !== n && !skip(s)) s.classList.add('fx-dim'); });
    }
    place();
  }
  function place() {
    var v = body.getAttribute('data-fx');
    veil.classList.toggle('is-live', !!open && (v === '4' || v === '5'));
    if (!open || !(v === '4' || v === '5')) return;
    var r = open.getBoundingClientRect(), x = r.left / zoom, y = r.top / zoom, w = r.width / zoom, h = r.height / zoom;
    var W = innerWidth / zoom, H = innerHeight / zoom;
    if (v === '4') {
      var svg = "<svg xmlns='http://www.w3.org/2000/svg' width='" + W + "' height='" + H + "'><filter id='f' x='-20%' y='-20%' width='140%' height='140%'><feGaussianBlur stdDeviation='9'/></filter><rect width='100%' height='100%' fill='white'/><rect x='" + (x - 6) + "' y='" + (y - 6) + "' width='" + (w + 12) + "' height='" + (h + 12) + "' rx='16' fill='black' filter='url(%23f)'/></svg>";
      var u = 'url("data:image/svg+xml,' + svg.replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E') + '")';
      veil.style.maskImage = u; veil.style.webkitMaskImage = u;
      veil.style.maskSize = W + 'px ' + H + 'px'; veil.style.webkitMaskSize = W + 'px ' + H + 'px';
    } else {
      veil.style.setProperty('--cx', (x + w / 2) + 'px'); veil.style.setProperty('--cy', (y + h / 2) + 'px');
      veil.style.setProperty('--rx', (w * 0.95) + 'px'); veil.style.setProperty('--ry', (h * 1.25 + 120) + 'px');
    }
  }
  function burst() { var t0 = performance.now(); cancelAnimationFrame(loop); (function f() { place(); if (performance.now() - t0 < 700) loop = requestAnimationFrame(f); })(); }
  // React only to the page's own open/close (open attribute, is-closing class), never to the fx-* classes set here.
  new MutationObserver(function (recs) {
    var hit = recs.some(function (r) {
      if (r.target.tagName !== 'DETAILS') return false;
      if (r.attributeName === 'open') return true;
      return /\\bis-closing\\b/.test(r.oldValue || '') !== r.target.classList.contains('is-closing');
    });
    if (hit) { mark(); burst(); }
  }).observe(card, { subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ['open', 'class'] });
  addEventListener('scroll', place, { passive: true }); addEventListener('resize', place);
  document.querySelector('.fx-bar').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) setV(b.dataset.v); });
  addEventListener('keydown', function (e) { if (/^[0-6]$/.test(e.key) && !e.target.closest('input, textarea')) setV(e.key); });
  // "New here?" links: open the skill in place instead of jumping to it (Jakob, 2026-12-13).
  // Desktop (wider than 768 px): the page does not move at all. Phone: the skill is often below the fold, so the page glides
  // only as far as needed to show the open skill, and the back arrow appears as today.
  document.addEventListener('click', function (e) {
    var a = e.target.closest('.start-line a[data-jump]'); if (!a) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var s = document.getElementById(a.dataset.jump); if (!s) return;
    var g = s.closest('details.group'), wide = matchMedia('(min-width: 769px)').matches, y0 = scrollY;
    var wait = g && !g.open ? 320 : 0;
    // __kitNav makes the page's own group opener skip its "scroll down to the last row" step (it checks the flag ~280 ms after the click).
    window.__kitNav = true; setTimeout(function () { window.__kitNav = false; }, wait + 900);
    if (g && !g.open) g.querySelector('summary').click();
    setTimeout(function () { if (!s.open || s.classList.contains('is-closing')) s.querySelector('summary').click(); }, wait);
    if (wide) {
      var t0 = performance.now();
      (function hold() { if (scrollY !== y0) scrollTo({ left: scrollX, top: y0, behavior: "instant" }); if (performance.now() - t0 < wait + 700) setTimeout(hold, 16); })();
    } else {
      // Waits until the glides have settled (same position and height for 150 ms, polled by time, not by frames, since a
      // background tab runs about 1 frame per second), else the scroll aims at a moving target.
      var last = '', same = 0, t1 = performance.now();
      setTimeout(function settle() {
        var r = s.getBoundingClientRect(), key = Math.round(r.top) + '/' + Math.round(r.height);
        same = key === last ? same + 1 : 0; last = key;
        if (same < 3 && performance.now() - t1 < 2000) return setTimeout(settle, 50);
        var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
        var out = function () { var q = s.getBoundingClientRect(); return q.top < 0 || q.bottom > innerHeight; };
        var opts = { block: r.height > innerHeight * 0.8 ? 'start' : 'center' };
        if (out()) {
          s.scrollIntoView(Object.assign({ behavior: still ? 'auto' : 'smooth' }, opts));
          // A smooth scroll sometimes does not start (seen at 375 px for /touch-grass), then it lands without the glide.
          [700, 1400].forEach(function (ms) { setTimeout(function () { if (out()) s.scrollIntoView(Object.assign({ behavior: 'instant' }, opts)); }, ms); });
        }
        var trail = document.querySelector('.start-trail');
        if (trail) { var b = trail.querySelector('.where b'); if (b) b.textContent = a.textContent; trail.classList.add('is-on'); }
      }, wait + 450);
    }
  }, true);
  var saved = null; try { saved = localStorage.getItem('fx-v'); } catch (e) {}
  setV(saved || '3');
  addEventListener('load', function () {
    setTimeout(function () {
      var g = document.getElementById('g-handlers'), s = document.getElementById('s-cheap-agents');
      if (g && !g.open) g.querySelector('summary').click();
      setTimeout(function () { if (s && !s.open) s.querySelector('summary').click(); }, 350);
    }, 200);
  });
})();
</script>`;

// The marker class would fight the mutation observer, so only the observer above sets fx-* classes.
html = html.replace('</head>', css + '\n</head>');
html = html.replace(/<\/body>(?![\s\S]*<\/body>)/, ui + '\n</body>');
html = html.replace(/<title>[^<]*<\/title>/, '<title>Mockup: Skill im Fokus, 6 Blur-Varianten</title>');
writeFileSync('.scratch/mockups-2026-12-13/skill-fokus-blur-6.html', html);
console.log('ok', (html.length / 1024).toFixed(0) + ' KB');
