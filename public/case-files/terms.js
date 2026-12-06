/* Term tooltips of the Case Files (Jakob, 2026-12-06): common terms carry a one-line explanation at the word instead of a sentence in the text.
   Markup in a page: <span class="term" data-term="token">tokens</span>, once per term and page (tools/check_case_terms.mjs).
   The list below is the one place a term is explained, so all four pages say the same. Terms an article is about stay as sentences in its text. */
(function () {
  var TERMS = /*TERMS-START*/{
    "token": "A token is a small chunk of text, about three quarters of a word. Think of it as the coin an AI [[model]] is paid in: everything it reads and writes is counted in tokens, and your [[usage-limit|usage limit]] counts them too.",
    "rules-file": "CLAUDE.md or AGENTS.md is a plain text file in your project, like a note on the fridge. Your [[agent]] reads it at the start of every [[session]], so you do not have to repeat your rules each time.",
    "handoff": "A handoff is a short note about where the work stands: what is done, what is still open and which files matter. Like a shift change at work, it lets a fresh [[session]] carry on without reading the whole old chat.",
    "status-line": "The status line is the thin bar at the bottom of Claude Code, like the dashboard of a car. It can show facts you want at a glance, such as the [[model]] you are using.",
    "helper-agent": "A helper agent is a second [[agent]] that the main agent sends off to do a side job, for example a long search, so the main conversation stays short.",
    "effort": "Effort is a dial for how long the [[model]] thinks before it answers. Low is quick and fine for easy tasks. High is slower and more careful, and it also uses up more of your [[usage-limit|usage limit]].",
    "worktree": "A worktree is a second folder with its own copy of the same project, like a second desk. Each parallel [[session]] works at its own desk on its own [[branch]], so two [[agent|agents]] never change the same files at once.",
    "cache": "The cache is a short-term memory for the [[context]]. While it lasts, the [[model]] does not have to read the whole conversation again from scratch, which makes the next request much cheaper. After a pause it runs out.",
    "mcp-server": "An MCP server is a plug-in connection that lets the [[agent]] use a tool outside the chat, for example a browser or a database. Like a plug in a socket, it gives the agent a new ability, and every connected one adds its own instructions to the [[context]].",
    "cache-hit-rate": "The cache hit rate says how much of the [[context]] came from the [[cache]] instead of being read from scratch. A high rate means cheaper requests.",
    "skill": "A skill is a ready-made instruction file for one kind of task, like a recipe card. You download it once from its page. After that your [[agent]] follows it when you type its name or when a task fits.",
    "stop-hook": "A Stop hook is a small [[script]] that Claude Code starts each time the agent finishes a reply, like a checklist at the door. If the script finds something unfinished, it can send the [[agent]] back to work.",
    "check": "A check is a quick test run for the project. It runs the [[tests]], then [[lint]], then the [[build]], to show that your change broke nothing.",
    "full-check": "The full check is the project's complete test run: all the [[tests]], [[lint]] and the [[build]]. It is slow, but it is the one that proves everything still works.",
    "lint": "Lint is a proofreader for code. It reads your source files and flags messy style and likely mistakes, without starting the program.",
    "dev-server": "A dev server is a small web server on your own computer that shows your project while you build it, for example Vite. It keeps running in the background until someone stops it.",
    "test-worker": "A test worker is a process that runs a share of the project's [[tests]]. Several workers run side by side, like several cashiers open at once, so the tests finish sooner. Each one also uses memory while it runs.",
    "headless-browser": "A headless browser is a web browser with no window. A [[script]] starts it in the background to open and test a page, so you never see it.",
    "node-exe": "node.exe is the program that runs JavaScript on your Windows computer, outside a browser. Dev servers and test tools are built on it.",
    "file-watcher": "The file watcher is the part of a [[dev-server|dev server]] that notices when you save a file. Then it reloads the page, so you see the change at once.",
    "branch": "A branch is a separate line of changes in a project, like a draft copy. Work in progress stays apart from the main version until it is merged back in.",
    "context": "The context is everything the [[model]] reads for one request: the whole conversation so far, plus the rules and tool descriptions. Think of it as the pile of paper on the desk.",
    "session": "A session is one conversation with the [[agent]], from your first message to your last. Several sessions can run side by side. The agent only remembers what happened inside the same session, which is why a fresh session knows nothing about the others.",
    "build": "A build turns the project's source files, which people write, into the finished files that actually get shipped, like baking dough into bread. If the build fails, something in the source is broken.",
    "agent": "An agent is an AI [[model]] that does more than answer questions. It works step by step on its own: it reads files, runs commands and changes code until the task is done. Claude Code is such an agent.",
    "model": "The model is the AI itself, the program that reads your text and writes the answer, for example Claude Sonnet or Opus. Bigger models usually think better, but they use up more of your [[usage-limit|usage limit]].",
    "usage-limit": "The usage limit is how much of an AI service you may use within a set time, for example five hours or a week. Every request uses a part of it, and long conversations use more, because everything is counted in [[token|tokens]].",
    "tests": "Tests are small programs that check that your project still works as it should. Think of a checklist that the computer ticks off by itself: if a change breaks something, a test fails and tells you.",
    "script": "A script is a short program, usually a plain text file, that does one fixed job when you start it."
  }/*TERMS-END*/;

  var OPEN_MS = 400, NEST_OPEN_MS = 250, CLOSE_MS = 200, NEST_CLOSE_MS = 400, GAP = 8, EDGE = 8, SLACK = 14;

  var css = document.createElement("style");
  css.textContent =
    ".term { text-decoration: underline dotted var(--learn, #7fb9cc); text-decoration-thickness: 1px; text-underline-offset: .22em; cursor: help; border-radius: .15rem; }" +
    ".term:hover, .term.on { text-decoration-color: var(--fg); }" +
    ".term:focus-visible { outline: 1px solid var(--learn, #7fb9cc); outline-offset: 2px; }" +
    ".term-tip { position: absolute; z-index: 50; left: 0; top: 0; width: max-content; max-width: min(22rem, calc(100vw - " + (2 * EDGE) + "px)); padding: .55rem .75rem; background: #262321; color: var(--soft); border: 1px solid #3d3936; border-top: 2px solid var(--learn, #7fb9cc); border-radius: .5rem; box-shadow: 0 .4rem 1.2rem rgba(0,0,0,.5); font-family: \"Figtree\", system-ui, -apple-system, \"Segoe UI\", sans-serif; font-size: .9rem; font-weight: 400; font-style: normal; line-height: 1.45; letter-spacing: 0; text-transform: none; text-align: left; text-wrap: wrap; visibility: hidden; }" +
    ".term-tip.show { visibility: visible; }" +
    ".term-tip::before { content: \"\"; position: absolute; inset: -" + SLACK + "px; z-index: -1; }" + /* invisible margin: the pointer may stray a little outside the card */
    "@media print { .term { text-decoration: none; } .term-tip { display: none; } }";
  document.head.appendChild(css);

  /* The open tooltips form a stack: stack[0] hangs under a term of the page, stack[n] under a term inside stack[n-1].
     A term has a level: 0 on the page, n + 1 inside card n. Its card replaces whatever stack[level] and above held. */
  var stack = [], openTimer = 0, closeTimer = 0, uid = 0;

  function keyOf(el) { return el.getAttribute("data-term"); }

  /* fills a card with an explanation: [[key]] or [[key|shown words]] becomes a nested term, unless that term is open below already */
  function fill(card, key, level) {
    var text = TERMS[key], linked = {};
    for (var i = 0; i < level; i++) linked[stack[i].key] = true;
    linked[key] = true;
    var re = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, last = 0, m;
    while ((m = re.exec(text))) {
      card.appendChild(document.createTextNode(text.slice(last, m.index)));
      var k = m[1], shown = m[2] || k;
      if (TERMS[k] && !linked[k]) {
        linked[k] = true;
        var span = document.createElement("span");
        span.className = "term";
        span.setAttribute("data-term", k);
        span.textContent = shown;
        bind(span, level + 1);
        card.appendChild(span);
      } else card.appendChild(document.createTextNode(shown));
      last = re.lastIndex;
    }
    card.appendChild(document.createTextNode(text.slice(last)));
  }

  function place(card, el) {
    /* a term that wraps has one box per line: the card hangs under the first one */
    var r = el.getClientRects()[0] || el.getBoundingClientRect();
    var vw = document.documentElement.clientWidth, vh = window.innerHeight;
    var w = card.offsetWidth, h = card.offsetHeight;
    var x = Math.max(EDGE, Math.min(r.left, vw - w - EDGE));
    if (vw - w < 4 * EDGE) x = (vw - w) / 2; /* on a phone the card is nearly as wide as the screen: centre it */
    var below = r.bottom + GAP, above = r.top - GAP - h;
    var y = below + h > vh - EDGE && above >= EDGE ? above : below;
    card.style.left = (x + window.scrollX) + "px";
    card.style.top = (y + window.scrollY) + "px";
  }

  /* removes the cards from index n upwards */
  function truncate(n) {
    while (stack.length > n) {
      var c = stack.pop();
      c.anchor.classList.remove("on");
      c.anchor.removeAttribute("aria-describedby");
      c.card.parentNode && c.card.parentNode.removeChild(c.card);
    }
  }

  function cancel() { clearTimeout(openTimer); clearTimeout(closeTimer); }

  function show(el, level, pin) {
    cancel();
    truncate(level);
    var key = keyOf(el), card = document.createElement("div");
    card.className = "term-tip";
    card.id = "term-tip-" + (++uid);
    card.setAttribute("role", "tooltip");
    fill(card, key, level);
    document.body.appendChild(card);
    var entry = { key: key, anchor: el, card: card, pinned: !!pin, shownAt: Date.now() };
    card.addEventListener("pointerenter", function () { cancel(); });
    card.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") leave(e.relatedTarget); });
    card.addEventListener("click", function (e) { e.stopPropagation(); });
    stack.push(entry);
    el.classList.add("on");
    el.setAttribute("aria-describedby", card.id);
    place(card, el);
    card.classList.add("show");
  }

  /* how many cards stay when the pointer or focus is on this node */
  function keepFor(node) {
    if (!node || !node.closest) return 0;
    var term = node.closest(".term[data-term]");
    if (term && term._lvl !== undefined) return stack[term._lvl] && stack[term._lvl].anchor === term ? term._lvl + 1 : term._lvl;
    var card = node.closest(".term-tip");
    if (card) for (var i = 0; i < stack.length; i++) if (stack[i].card === card) return i + 1;
    return 0;
  }

  /* closes the cards above `keep` after a delay, but never one a click or tap pinned, nor the ones below it */
  function leave(next) {
    clearTimeout(openTimer); clearTimeout(closeTimer);
    var keep = keepFor(next);
    closeTimer = setTimeout(function () {
      for (var i = stack.length - 1; i >= 0; i--) if (stack[i].pinned) { keep = Math.max(keep, i + 1); break; }
      truncate(keep);
    }, keep === 0 ? CLOSE_MS : NEST_CLOSE_MS);
  }

  function bind(el, level) {
    el._lvl = level;
    el.tabIndex = 0;
    el.addEventListener("pointerenter", function (e) {
      if (e.pointerType !== "mouse") return;
      clearTimeout(closeTimer);
      if (stack[level] && stack[level].anchor === el) { clearTimeout(openTimer); return; }
      clearTimeout(openTimer);
      openTimer = setTimeout(function () { show(el, level, false); }, level ? NEST_OPEN_MS : OPEN_MS);
    });
    el.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") leave(e.relatedTarget); });
    el.addEventListener("focus", function () { if (!(stack[level] && stack[level].anchor === el)) show(el, level, false); });
    el.addEventListener("blur", function (e) { leave(e.relatedTarget); });
    el.addEventListener("click", function (e) {
      e.stopPropagation();
      var cur = stack[level] && stack[level].anchor === el ? stack[level] : null;
      /* a tap focuses the word first, which already opened the card: keep it open instead of toggling it shut */
      if (cur && !cur.pinned && Date.now() - cur.shownAt < 500) { cur.pinned = true; return; }
      if (cur && cur.pinned) { cancel(); truncate(level); return; }
      show(el, level, true);
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll(".term[data-term]"), function (el) {
    if (TERMS[keyOf(el)]) bind(el, 0);
  });

  document.addEventListener("click", function () { cancel(); truncate(0); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && stack.length) { cancel(); truncate(stack.length - 1); } });
  window.addEventListener("resize", function () { cancel(); truncate(0); });
})();
