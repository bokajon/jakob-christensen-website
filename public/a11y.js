/* Accessibility settings for the whole site (Jakob, 2026-12-12). Taken over from the Student Handbook panel (D:\Projects\StudentHandbook, "sbh-a11y"),
   adapted to the dark site: text size, light mode, high contrast, black and white, underline links, easier reading, reduce motion, reset.
   Loaded as a plain blocking <script src="/a11y.js"> right after <meta charset> on every page, so the saved choice is applied before the page paints.
   The settings live in localStorage "jc-a11y" and follow the reader to every page. The panel opens from any button with data-a11y-open
   (the homepage has one right of "Contact me"). Without a saved choice, "more contrast" and "reduce motion" of the system are followed. */
(function () {
  var KEY = "jc-a11y", de = document.documentElement, st = {};
  try { st = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { st = {}; }
  function sys(q) { try { return window.matchMedia(q).matches; } catch (e) { return false; } }
  if (!("hc" in st) && sys("(prefers-contrast: more)")) st.hc = true;
  if (!("rm" in st) && sys("(prefers-reduced-motion: reduce)")) st.rm = true;

  // Reduce motion must also reach the page scripts: they ask matchMedia("(prefers-reduced-motion: reduce)") and animate heights with el.animate().
  var mm = window.matchMedia && window.matchMedia.bind(window);
  if (mm) window.matchMedia = function (q) {
    if (st.rm && /prefers-reduced-motion\s*:\s*reduce/.test(q)) { var m = mm(q); try { Object.defineProperty(m, "matches", { value: true }); } catch (e) {} return m; }
    return mm(q);
  };
  var anim = Element.prototype.animate;
  if (anim) Element.prototype.animate = function (k, o) {
    if (st.rm) { o = typeof o === "number" ? 0 : Object.assign({}, o, { duration: 0, delay: 0 }); }
    return anim.call(this, k, o);
  };

  var css = [
    "@font-face{font-family:'Atkinson Hyperlegible';src:url('/fonts/atkinson-hyperlegible-latin-400.woff2') format('woff2');font-weight:400;font-display:swap}",
    "@font-face{font-family:'Atkinson Hyperlegible';src:url('/fonts/atkinson-hyperlegible-latin-700.woff2') format('woff2');font-weight:700;font-display:swap}",
    /* text size: the site sets html to 110% (with zoom 0.9), the steps grow from there */
    "html.fs1{font-size:125%!important}html.fs2{font-size:140%!important}html.fs3{font-size:160%!important}",
    "html.fs2 .hb-v,html.fs3 .hb-v{white-space:normal!important;max-width:6.5em;line-height:1.15}",
    "html.fs1 main,html.fs2 main,html.fs3 main,html.fs1 aside,html.fs2 aside,html.fs3 aside{overflow-wrap:anywhere}",
    /* high contrast on the dark site: black ground, white text, stronger lines, brighter gold */
    "html.hc{--bg:#000!important;--fg:#fff!important;--muted:#e8e8e8!important;--soft:#f2f2f2!important;--border:#9a9a9a!important;--border-strong:#c8c8c8!important;--surface:#0b0b0b!important;--hover:rgba(255,255,255,.12)!important}",
    "html.hc body{background:#000!important;color:#fff!important}",
    "html.hc .card,html.hc .cs-side,html.hc .kit-trail button,html.hc .a11y-panel{background:#000!important;border-color:#c8c8c8!important}",
    "html.hc *{text-shadow:none!important}",
    /* light mode: the pages carry their own light colours under data-theme="light"; the panel follows it (the panel colours are fixed dark otherwise) */
    /* light mode, built from research (2026-12-12): warm off-white canvas instead of pure white (the dark pages are warm brown, so the light ones are warm paper), a surface ladder canvas / card / pure-white inputs, dark text tokens tinted warm (contrast on canvas: text 13.7, muted 5.6, accent 5.5, all above 4.5), gold darkened to amber as text and kept bright only as a fill, shadows tinted warm instead of black */
    "html[data-theme=light]:root{color-scheme:light;--bg:#f7f3ec;--surface:#fffdf9;--surface-2:#fffdf9;--fg:#2b251f;--soft:#4a4036;--muted:#6a5f53;--border:#e6dfd3;--border-strong:#d3c9b8;--accent:#8a5700;--gold:#8a5700;--learn:#46589a;--hover:rgba(80,56,24,.06);--lift:0 14px 30px -18px rgba(90,60,20,.35);--rest:0 1px 2px rgba(90,60,20,.08)}",
    "html[data-theme=light] body{background:var(--bg)}",
    "html[data-theme=light]:root{--cases-hue:#46589a}html[data-theme=light] th{background:var(--surface)}",
    "html[data-theme=light] .card,html[data-theme=light] .cs-side,html[data-theme=light] .cs-copied{box-shadow:0 1px 2px rgba(90,60,20,.08),0 8px 24px -14px rgba(90,60,20,.25)}",
    "html[data-theme=light] .cs-copied,html[data-theme=light] .contact-copied{background:#fffdf9;border-color:#d3c9b8;box-shadow:0 8px 24px -14px rgba(90,60,20,.3)}",
    "html[data-theme=light] main img[width][height]{border-radius:.75rem;box-shadow:0 1px 2px rgba(90,60,20,.12),0 14px 30px -16px rgba(90,60,20,.4)}",
    "html[data-theme=light] ::selection{background:rgba(138,87,0,.2)}",    "html[data-theme=light] .group-divider:has(+ .kits) span{color:#3f6a3c!important}html[data-theme=light] .group-divider.pd span{color:#9a4663!important}",
    "html[data-theme=light] p.sum{color:var(--muted)!important}",
    "html[data-theme=light] .a11y-panel{background:#fffdf9;color:#2b251f;border-color:#d3c9b8;box-shadow:0 1px 2px rgba(90,60,20,.1),0 .8rem 2.4rem rgba(90,60,20,.25)}",
    "html[data-theme=light] .a11y-x:hover,html[data-theme=light] .a11y-x:focus-visible,html[data-theme=light] .a11y-seg button:hover{background:rgba(80,56,24,.07)}",
    "html[data-theme=light] .a11y-sw input::after{border-color:#fff}",
    "html[data-theme=light] .a11y-seg button[aria-pressed=true]{color:#fff;background:var(--accent,#8a5700)}",
    "html[data-theme=light] .a11y-sw input:checked{background:var(--accent,#8a5700);border-color:var(--accent,#8a5700)}",
    "html.hc :focus-visible{outline:3px solid #ffd75e!important;outline-offset:2px}",
    /* black and white */
    "html.bw body>*:not(.a11y-panel){filter:grayscale(1)}",
    /* underline all links: an opt-in of the reader, the site itself never underlines (Jakob, 2026-11-28) */
    "html.ul a{text-decoration-line:underline!important;text-underline-offset:3px}",
    /* easier reading: clearer letters, more letter, word and line spacing, no ligatures */
    "html.easy{--f-body:'Atkinson Hyperlegible','Figtree',system-ui,sans-serif!important;--f-display:'Atkinson Hyperlegible','Plus Jakarta Sans',system-ui,sans-serif!important}",
    "html.easy body,html.easy body *:not(code):not(pre):not(kbd):not(svg *){font-family:'Atkinson Hyperlegible','Figtree',system-ui,sans-serif!important}",
    "html.easy body{letter-spacing:.05em!important;word-spacing:.16em!important;line-height:1.8!important;font-variant-ligatures:none!important}",
    "html.easy p,html.easy li,html.easy dd{line-height:1.8!important}",
    /* no depth of field (Jakob, 2026-12-13): the homepage greys the other skill rows out as before the blur, no blur */
    "html.nb body.skill-focus .fx-group > .skills > li:not(.fx-li){filter:opacity(calc(1 - min(var(--d, 4), 4) * 0.12))}",
    "html.nb body.skill-focus .fx-rest{filter:opacity(0.45)}",
    "html.nb body.skill-focus .fx-group > .skills > li:not(.fx-li):hover,html.nb body.skill-focus .fx-rest:hover{filter:none}",
    /* reduce motion */
    "html.rm{scroll-behavior:auto!important}",
    "html.rm *,html.rm *::before,html.rm *::after{animation-duration:0s!important;animation-delay:0s!important;animation-iteration-count:1!important;transition:none!important;scroll-behavior:auto!important}",
    /* the button (outlined, icon only, like "Contact me") and the panel */
    ".a11y-open{position:relative;display:inline-grid;place-items:center;flex:none;width:2.1rem;height:2.1rem;padding:0;border:1px solid var(--border);border-radius:.5rem;background:transparent;color:var(--muted);cursor:pointer;transition:color .15s ease,border-color .15s ease}",
    ".a11y-open:hover,.a11y-open:focus-visible,.a11y-open[aria-expanded=true]{color:var(--accent);border-color:var(--accent);outline:none}",
    ".a11y-open svg{width:1.2rem;height:1.2rem}",
    ".a11y-open::after{content:attr(data-tip);position:absolute;top:calc(100% + .4rem);right:0;white-space:nowrap;font:400 .75rem/1.5 var(--f-body,system-ui);letter-spacing:0;text-transform:none;color:var(--fg);background:var(--bg);border:1px solid var(--border);border-radius:.4rem;padding:.2rem .5rem;opacity:0;pointer-events:none;transition:opacity .15s ease;z-index:5}",
    ".a11y-open:hover::after,.a11y-open:focus-visible::after{opacity:1}.a11y-open[aria-expanded=true]::after{opacity:0}",
    "@media (pointer:coarse){.a11y-open{width:2.75rem;height:2.75rem}}",
    ".a11y-panel{position:fixed;z-index:200;width:min(22rem,calc(100vw - 1.5rem));box-sizing:border-box;padding:1rem 1.15rem .9rem;background:#1c1a19;color:var(--fg,#f0eeec);border:1px solid var(--border-strong,#423e3b);border-radius:.75rem;box-shadow:0 .8rem 2.4rem rgba(0,0,0,.6);font:400 1rem/1.45 var(--f-body,system-ui);letter-spacing:normal;text-transform:none;text-align:left}",
    ".a11y-panel[hidden]{display:none}",
    ".a11y-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:.4rem;font-family:var(--f-display,inherit);font-size:1.15rem;font-weight:650}",
    ".a11y-x{display:grid;place-items:center;width:2.75rem;height:2.75rem;margin:-.5rem -.6rem -.5rem 0;padding:0;border:0;border-radius:.5rem;background:transparent;color:var(--muted,#a29d98);font:inherit;font-size:1.6rem;line-height:1;cursor:pointer}",
    ".a11y-x:hover,.a11y-x:focus-visible{color:var(--fg,#fff);background:rgba(255,255,255,.06)}",
    ".a11y-row{display:flex;align-items:center;justify-content:space-between;gap:.8rem;padding:.55rem 0;border-bottom:1px solid var(--border,#2e2b29)}",
    ".a11y-seg{display:flex;border:1px solid var(--border-strong,#423e3b);border-radius:.5rem;overflow:hidden}",
    ".a11y-seg button{width:2.75rem;height:2.75rem;padding:0;border:0;border-left:1px solid var(--border-strong,#423e3b);background:transparent;color:var(--fg,#fff);font-family:var(--f-display,inherit);font-weight:700;cursor:pointer;line-height:1}",
    ".a11y-seg button:first-child{border-left:0}",
    ".a11y-seg .s0{font-size:15px}.a11y-seg .s1{font-size:18px}.a11y-seg .s2{font-size:21px}.a11y-seg .s3{font-size:24px}",
    ".a11y-seg button:hover{background:rgba(255,255,255,.06)}",
    ".a11y-seg button[aria-pressed=true]{background:var(--gold,#daae46);color:#121110}",
    ".a11y-sw{display:flex;align-items:flex-start;gap:.75rem;padding:.6rem 0;border-bottom:1px solid var(--border,#2e2b29);cursor:pointer}",
    ".a11y-sw input{appearance:none;-webkit-appearance:none;flex:none;display:grid;place-items:center;width:1.5rem;height:1.5rem;margin:0;border:2px solid var(--muted,#a29d98);border-radius:.35rem;background:transparent;cursor:pointer}",
    ".a11y-sw input::after{content:'';width:.4rem;height:.75rem;border:solid #121110;border-width:0 3px 3px 0;transform:translateY(-1px) rotate(45deg);opacity:0}",
    ".a11y-sw input:checked{background:var(--gold,#daae46);border-color:var(--gold,#daae46)}.a11y-sw input:checked::after{opacity:1}",
    ".a11y-sw:hover input{border-color:var(--gold,#daae46)}",
    ".a11y-sw small{display:block;color:var(--muted,#a29d98);font-size:.85em}",
    ".a11y-reset{margin-top:.75rem;min-height:2.75rem;padding:0 1rem;border:1px solid var(--border-strong,#423e3b);border-radius:.5rem;background:transparent;color:var(--fg,#fff);font:inherit;font-weight:600;cursor:pointer}",
    ".a11y-reset:hover{border-color:var(--gold,#daae46);color:var(--gold,#daae46)}",
    ".a11y-panel button:focus-visible,.a11y-sw input:focus-visible{outline:2px solid var(--gold,#daae46);outline-offset:2px}",
    "html.hc .a11y-panel{border-color:#fff!important}"
  ].join("\n");
  var style = document.createElement("style"); style.id = "a11y-css"; style.textContent = css;
  (document.head || de).appendChild(style);

  function apply() {
    ["fs1", "fs2", "fs3"].forEach(function (c) { de.classList.remove(c); });
    if (st.fs) de.classList.add("fs" + st.fs);
    ["hc", "bw", "ul", "easy", "rm", "nb"].forEach(function (k) { de.classList.toggle(k, !!st[k]); });
    if (st.light && !st.hc) de.setAttribute("data-theme", "light"); else if (de.getAttribute("data-theme") === "light") de.removeAttribute("data-theme");
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  apply();

  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="6.6" r="1.35" fill="currentColor" stroke="none"/><path d="M7 9.6l5 1 5-1M12 10.6v3.4M12 14l-2.6 4.4M12 14l2.6 4.4"/></svg>';
  window.a11yIcon = ICON;

  function build() {
    var openers = [].slice.call(document.querySelectorAll("[data-a11y-open]"));
    if (!openers.length) return;
    openers.forEach(function (b) { if (!b.innerHTML.trim()) b.innerHTML = ICON; });
    var p = document.createElement("div");
    p.className = "a11y-panel"; p.id = "a11y-panel"; p.hidden = true;
    p.setAttribute("role", "dialog"); p.setAttribute("aria-labelledby", "a11y-h");
    p.innerHTML =
      '<div class="a11y-top"><span id="a11y-h">Accessibility</span><button type="button" class="a11y-x" aria-label="Close" title="Close">&times;</button></div>' +
      '<div class="a11y-row"><span id="a11y-fs">Text size</span><div class="a11y-seg" role="group" aria-labelledby="a11y-fs">' +
      '<button type="button" class="s0" data-fs="0" aria-label="Normal text" title="Normal text">A</button>' +
      '<button type="button" class="s1" data-fs="1" aria-label="Larger text" title="Larger text">A</button>' +
      '<button type="button" class="s2" data-fs="2" aria-label="Large text" title="Large text">A</button>' +
      '<button type="button" class="s3" data-fs="3" aria-label="Largest text" title="Largest text">A</button></div></div>' +
      '<label class="a11y-sw"><input type="checkbox" data-opt="light"><span>Light mode</span></label>' +
      '<label class="a11y-sw"><input type="checkbox" data-opt="hc"><span>High contrast</span></label>' +
      '<label class="a11y-sw"><input type="checkbox" data-opt="bw"><span>Black and white</span></label>' +
      '<label class="a11y-sw"><input type="checkbox" data-opt="ul"><span>Underline all links</span></label>' +
      '<label class="a11y-sw"><input type="checkbox" data-opt="easy"><span>Easier reading <small>(clearer letters, more spacing)</small></span></label>' +
      '<label class="a11y-sw"><input type="checkbox" data-opt="rm"><span>Reduce motion</span></label>' +
      '<label class="a11y-sw"><input type="checkbox" data-opt="nb"><span>No blur on the start page <small>(other skills are only greyed out)</small></span></label>' +
      '<button type="button" class="a11y-reset">Reset</button>';
    document.body.appendChild(p);
    var opener = null;
    function sync() {
      [].slice.call(p.querySelectorAll("[data-fs]")).forEach(function (b) { b.setAttribute("aria-pressed", String(+b.getAttribute("data-fs") === (st.fs || 0))); });
      [].slice.call(p.querySelectorAll("[data-opt]")).forEach(function (c) { c.checked = !!st[c.getAttribute("data-opt")]; });
    }
    function place() {
      if (!opener) return;
      // rects are screen pixels, style.left/top page pixels: divide by the site zoom (0.9)
      var Z = parseFloat(getComputedStyle(de).zoom) || 1, r = opener.getBoundingClientRect();
      var pw = p.offsetWidth * Z, ph = p.offsetHeight * Z, vw = de.clientWidth, vh = window.innerHeight;
      var left = Math.min(Math.max(12, r.right - pw), vw - pw - 12), top = r.bottom + 8;
      if (top + ph > vh - 12) top = Math.max(12, Math.min(r.top - ph - 8, vh - ph - 12));
      p.style.left = left / Z + "px"; p.style.top = top / Z + "px";
    }
    function open(b) { opener = b; sync(); p.hidden = false; openers.forEach(function (o) { o.setAttribute("aria-expanded", String(o === b)); }); place(); var f = p.querySelector("[aria-pressed=true]"); if (f) f.focus(); }
    function close(back) { if (p.hidden) return; p.hidden = true; openers.forEach(function (o) { o.setAttribute("aria-expanded", "false"); }); if (back && opener) opener.focus(); }
    openers.forEach(function (b) {
      b.setAttribute("aria-haspopup", "dialog"); b.setAttribute("aria-expanded", "false"); b.setAttribute("aria-controls", "a11y-panel");
      b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); if (!p.hidden && opener === b) close(false); else open(b); });
    });
    p.querySelector(".a11y-x").addEventListener("click", function () { close(true); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !p.hidden) close(true); });
    document.addEventListener("click", function (e) { if (!p.hidden && !p.contains(e.target)) close(false); });
    window.addEventListener("resize", function () { if (!p.hidden) place(); });
    window.addEventListener("scroll", function () { if (!p.hidden) place(); }, { passive: true });
    [].slice.call(p.querySelectorAll("[data-fs]")).forEach(function (b) { b.addEventListener("click", function () { st.fs = +b.getAttribute("data-fs"); apply(); save(); sync(); place(); }); });
    [].slice.call(p.querySelectorAll("[data-opt]")).forEach(function (c) { c.addEventListener("change", function () { st[c.getAttribute("data-opt")] = c.checked; apply(); save(); place(); }); });
    p.querySelector(".a11y-reset").addEventListener("click", function () {
      st = { hc: false, rm: false }; apply(); try { localStorage.removeItem(KEY); } catch (e) {} sync(); place();
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
