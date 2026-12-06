/* Term tooltips of the Case Files (Jakob, 2026-12-06): common terms carry a one-line explanation at the word instead of a sentence in the text.
   Markup in a page: <span class="term" data-term="token">tokens</span>, once per term and page (tools/check_case_terms.mjs).
   The list below is the one place a term is explained, so all four pages say the same. Terms an article is about stay as sentences in its text. */
(function () {
  var TERMS = /*TERMS-START*/{
    "token": "A token is a small piece of text, about three quarters of a word or four characters. Models count text in tokens.",
    "rules-file": "CLAUDE.md or AGENTS.md is the file of standing instructions your agent reads at the start of every session.",
    "handoff": "A handoff file or note is a short summary of the state, written so a fresh session can continue without reading the old chat.",
    "status-line": "The status line is the bar at the bottom of Claude Code.",
    "helper-agent": "A helper agent is a second agent the main one starts for a side job.",
    "effort": "Effort is a setting for how long the model thinks before it answers.",
    "worktree": "A worktree is a second folder for the same project, on its own branch, so parallel sessions do not collide.",
    "cache": "The cache is the temporary copy of the context that makes re-reading cheap, until it expires.",
    "mcp-server": "An MCP server is a connection that gives the agent access to an external tool.",
    "cache-hit-rate": "The cache hit rate is the share of the context that was read from the cache instead of written again.",
    "skill": "A skill is a ready-made instruction file. You download it once from its page, and from then on your agent follows it when you type its name or when a task fits.",
    "stop-hook": "A Stop hook is a small script Claude Code runs every time the agent finishes a reply.",
    "check": "A check runs the project's tests, its lint and its build.",
    "full-check": "The full check is the project's whole run of tests, lint and build.",
    "lint": "Lint is an automatic scan for style and coding errors.",
    "dev-server": "A dev server serves your project on your own computer while you work on it, for example Vite.",
    "test-worker": "Test workers are the processes that each run part of a test suite.",
    "headless-browser": "A headless browser is a browser without a window that scripts start in the background.",
    "node-exe": "node.exe is the Windows program that runs JavaScript outside a browser.",
    "file-watcher": "The file watcher is the part of a dev server that notices changed files and reloads."
  }/*TERMS-END*/;

  var OPEN_MS = 400, CLOSE_MS = 120, GAP = 8, EDGE = 8;

  var css = document.createElement("style");
  css.textContent =
    ".term { text-decoration: underline dotted var(--muted); text-decoration-thickness: 1px; text-underline-offset: .22em; cursor: help; border-radius: .15rem; }" +
    ".term:hover, .term.on { text-decoration-color: var(--fg); }" +
    ".term:focus-visible { outline: 1px solid var(--muted); outline-offset: 2px; }" +
    ".term-tip { position: absolute; z-index: 50; left: 0; top: 0; width: max-content; max-width: min(22rem, calc(100vw - " + (2 * EDGE) + "px)); padding: .55rem .75rem; background: #262321; color: var(--soft); border: 1px solid #3d3936; border-radius: .5rem; box-shadow: 0 .4rem 1.2rem rgba(0,0,0,.5); font-family: \"Figtree\", system-ui, -apple-system, \"Segoe UI\", sans-serif; font-size: .9rem; font-weight: 400; font-style: normal; line-height: 1.45; letter-spacing: 0; text-transform: none; text-align: left; text-wrap: wrap; visibility: hidden; }" +
    ".term-tip.show { visibility: visible; }" +
    "@media print { .term { text-decoration: none; } .term-tip { display: none; } }";
  document.head.appendChild(css);

  var tip = document.createElement("div");
  tip.className = "term-tip";
  tip.id = "term-tip";
  tip.setAttribute("role", "tooltip");
  document.body.appendChild(tip);

  var current = null, pinned = false, shownAt = 0, openTimer = 0, closeTimer = 0;

  function place(el) {
    /* a term that wraps has one box per line: the tooltip hangs under the first one */
    var r = el.getClientRects()[0] || el.getBoundingClientRect();
    var vw = document.documentElement.clientWidth, vh = window.innerHeight;
    var w = tip.offsetWidth, h = tip.offsetHeight;
    var x = Math.max(EDGE, Math.min(r.left, vw - w - EDGE));
    if (vw - w < 4 * EDGE) x = (vw - w) / 2; /* on a phone the tooltip is nearly as wide as the screen: centre it */
    var below = r.bottom + GAP, above = r.top - GAP - h;
    var y = below + h > vh - EDGE && above >= EDGE ? above : below;
    tip.style.left = (x + window.scrollX) + "px";
    tip.style.top = (y + window.scrollY) + "px";
  }

  function show(el, pin) {
    clearTimeout(openTimer); clearTimeout(closeTimer);
    if (current && current !== el) { current.classList.remove("on"); current.removeAttribute("aria-describedby"); }
    current = el; pinned = !!pin; shownAt = Date.now();
    tip.textContent = TERMS[el.getAttribute("data-term")];
    el.classList.add("on");
    el.setAttribute("aria-describedby", "term-tip");
    place(el);
    tip.classList.add("show");
  }

  function hide() {
    clearTimeout(openTimer); clearTimeout(closeTimer);
    if (!current) return;
    current.classList.remove("on");
    current.removeAttribute("aria-describedby");
    current = null; pinned = false;
    tip.classList.remove("show");
  }

  function hideSoon() {
    clearTimeout(openTimer); clearTimeout(closeTimer);
    if (!pinned) closeTimer = setTimeout(hide, CLOSE_MS);
  }

  Array.prototype.forEach.call(document.querySelectorAll(".term[data-term]"), function (el) {
    if (!TERMS[el.getAttribute("data-term")]) return;
    el.tabIndex = 0;
    el.addEventListener("pointerenter", function (e) {
      if (e.pointerType !== "mouse") return;
      clearTimeout(closeTimer);
      if (current === el) return;
      clearTimeout(openTimer);
      openTimer = setTimeout(function () { show(el, false); }, OPEN_MS);
    });
    el.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") hideSoon(); });
    el.addEventListener("focus", function () { if (current !== el) show(el, false); });
    el.addEventListener("blur", function () { if (current === el) hide(); });
    el.addEventListener("click", function (e) {
      e.stopPropagation();
      /* a tap focuses the word first, which already opened the tooltip: keep it open instead of toggling it shut */
      if (current === el && !pinned && Date.now() - shownAt < 500) { pinned = true; return; }
      if (current === el && pinned) { hide(); return; }
      show(el, true);
    });
  });

  /* the pointer may travel into the tooltip, for example to select its text */
  tip.addEventListener("pointerenter", function () { clearTimeout(closeTimer); });
  tip.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") hideSoon(); });
  tip.addEventListener("click", function (e) { e.stopPropagation(); });
  document.addEventListener("click", hide);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") hide(); });
  window.addEventListener("resize", hide);
})();
