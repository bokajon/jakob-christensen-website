/* Term tooltips of the Cases (Jakob, 2026-12-06): common terms carry a short explanation at the word (what it does for you, an everyday image, what it concretely does, an example) instead of a sentence in the text.
   Markup in a page: <span class="term" data-term="token">tokens</span>, once per term and page (tools/check_case_terms.mjs).
   The list below is the one place a term is explained, so every Case File and skill page says the same. Terms an article is about stay as sentences in its text. */
(function () {
  var TERMS = /*TERMS-START*/{
    "token": "A token is a small piece of text, about three quarters of a word. An AI [[model]] counts tokens, not letters or words. Think of the units on an electricity meter: everything the model reads and everything it writes runs through the meter. That is why a long chat costs more than a short one, and why your [[usage-limit|usage limit]] is counted in tokens.",
    "agents-md": "AGENTS.md is a [[rules-file|rules file]] under a shared name that many coding agents read, so one file can serve several of them. It is like a house rules sign in plain English that guests from many countries understand. Codex and Google's Antigravity read it. Claude Code reads it only when the folder has no CLAUDE.md, and Gemini CLI reads GEMINI.md instead unless you point it at AGENTS.md. You find it in the main folder of a project.",
    "rules-file": "CLAUDE.md or AGENTS.md is the rules file of a project: a plain text file where you write down how the [[agent]] should work, for example \"run the tests before you say you are done\". It is like a note on the fridge for a new flatmate: the agent reads it at the start of every [[session]], so you do not have to repeat yourself. Claude Code reads CLAUDE.md, Codex and several other agents read [[agents-md|AGENTS.md]], and Google's Antigravity reads AGENTS.md or GEMINI.md.",
    "handoff": "A handoff is a short note that lets a fresh [[session]] continue where the old one stopped. It works like the note at a shift change: it says what is done, what is still open and which files matter. Without it the new session knows nothing, and you have to explain everything again. You can ask the [[agent]] to write one when a chat has grown long.",
    "status-line": "The status line is the thin bar at the bottom of Claude Code that shows a few facts at a glance. It is like the dashboard of a car: you do not have to ask, you just look down. You choose what it shows, for example which [[model]] is answering and which folder it is working in.",
    "helper-agent": "A helper agent is a second [[agent]] that the main one sends off to do a side job. It is like asking a colleague to look something up while you keep working: the colleague reads twenty files and comes back with one short answer. That keeps the main conversation short, because all the reading happens in the helper's own [[context]]. Claude Code calls them subagents.",
    "effort": "Effort is a dial for how long the [[model]] thinks before it answers. It is like the time you give someone for a question: a quick reply off the top of the head, or an hour to think it through. Low effort is fast and fine for easy tasks. High effort is slower and more careful, and it uses up more of your [[usage-limit|usage limit]].",
    "worktree": "A worktree is a second folder that holds its own copy of the same project. Think of a second desk with its own copy of the same papers: a change on one desk never touches the other. Each parallel [[session]] gets its own desk and its own [[branch]], so two [[agent|agents]] never overwrite each other's files. When the work is finished, its branch is merged back into the main version.",
    "cache": "The cache is a short-term memory that saves you from paying twice for the same text. With every message the [[model]] has to take in the whole conversation again. It is like a book you left open on the table: while the cache lasts, the model picks up where it stopped, and that part of the [[context]] costs only a fraction. After a longer pause the book is closed, and the next message is read at full price.",
    "mcp-server": "An MCP server is a connection that lets the [[agent]] use a program outside the chat, for example a browser, a database or your calendar. It is like plugging a new device into a socket: once it is connected, the agent can do something it could not do before. Each connected server also adds its own instructions to the [[context]], so every one makes each message a little more expensive. MCP stands for Model Context Protocol.",
    "cache-hit-rate": "The cache hit rate is the share of the [[context]] that came out of the [[cache]] instead of being read again at full price. If 90 of 100 pages were still lying open on the table, the rate is 90 percent. A high rate means cheap messages. A low rate means the model keeps reading everything from scratch, for example after long pauses.",
    "skill": "A skill is a ready-made set of instructions that teaches your [[agent]] one kind of task. It is like a recipe card: you do not have to explain the dish again, you just name it. You download a skill once and put it in a folder. After that the agent follows it when you type its name, for example /fresh, or when a task fits its description.",
    "stop-hook": "A Stop hook is a small [[script]] that Claude Code runs each time the [[agent]] says it is finished. It is like a checklist at the door before you leave the house: keys, wallet, phone. If the script finds something unfinished, for example tests that never ran, it sends the agent back to work instead of letting it stop.",
    "check": "A check is a test run that shows whether a change broke anything in the project. It is like the walk around the car before a trip: tyres, lights, mirrors. It runs the [[tests]], then [[lint]], then the [[build]], and it either passes or names what is wrong. An [[agent]] should run it before it tells you the work is done.",
    "full-check": "The full check is the project's complete test run: every one of the [[tests]], [[lint]] and the [[build]]. It is like the full inspection at the garage instead of a quick look at the tyres. It can take minutes, so it is too slow to run after every small change. But it is the one that proves everything still works.",
    "lint": "Lint is a proofreader for code. It reads the files the way a proofreader reads a letter: it does not judge whether the story is good, it marks typos, messy style and lines that are likely mistakes. It does this without starting the program, so it is fast. ESLint is a well-known lint tool for JavaScript.",
    "dev-server": "A dev server is a small program on your own computer that shows your website while you are still building it. It is like a fitting room: you see how the change looks before anyone else does. You open it in the browser at an address that starts with localhost. It keeps running in the background until someone stops it. Vite is a common one.",
    "test-worker": "A test worker is one of several helpers that share the job of running the project's [[tests]]. It is like opening more checkouts at the supermarket: with four cashiers the queue moves much faster than with one. Each worker is a program of its own, so each one also takes up memory while it runs. Too many at once can slow the whole computer down.",
    "headless-browser": "A headless browser is a web browser that runs without a window. Think of a browser with the monitor switched off: it opens pages, clicks and reads just like the one you use, but nothing appears on your screen. A [[script]] or an [[agent]] starts it in the background to test a page. Because you never see it, one that was not closed can keep running unnoticed and use memory.",
    "node-exe": "A Node process is one running copy of Node.js, which shows up as node.exe in the Windows Task Manager. Node.js is the engine that runs JavaScript, the language of web pages, outside the browser. [[dev-server|Dev servers]] and test tools are built on it, like appliances that all need the same kind of motor. That is why many node.exe entries appear while an [[agent]] works: each is a tool that is running, and each uses memory.",
    "file-watcher": "The file watcher is the part of a [[dev-server|dev server]] that notices when a file is saved. It is like a doorbell: nobody has to keep checking the door. As soon as you or the [[agent]] save a change, the watcher tells the dev server, and the page in your browser reloads by itself.",
    "branch": "A branch is a separate line of changes in a project, kept apart from the main version. It is like a draft copy of a document: you can rewrite as much as you like, and the original stays untouched. When the draft is good, it is merged, which means its changes are added to the main version. If it is bad, you throw the draft away and nothing is lost.",
    "context": "The context is everything the [[model]] has in front of it when it answers: the whole conversation so far, your rules and the descriptions of its tools. Think of the pile of paper on a desk. The model knows only what is in the pile, and it reads the whole pile again for every message. The pile has a maximum height, and the higher it gets, the more each message costs in [[token|tokens]].",
    "session": "A session is one conversation with the [[agent]], from your first message to your last. It is like one phone call: what was said in it stays in it. Several sessions can run side by side. The agent only remembers what happened inside the same session, which is why a fresh session knows nothing about the others.",
    "build": "A build turns the files that people write into the finished files that are actually shipped. It is like baking: flour, eggs and sugar go in, and a cake comes out that you can serve. For a website the build packs many source files into a few small ones that load quickly. If the build fails, something in the source is broken, so it also works as a test.",
    "agent": "An agent is an AI that does the work itself instead of only telling you how. A [[model]] on its own is like an expert you write letters to: it tells you what to do, and you do it yourself. An agent is that expert sitting at your computer. It works step by step on its own: it reads files, runs commands and changes code until the task is done. Claude Code, Codex, GitHub Copilot and Google's Antigravity are such agents.",
    "model": "The model is the AI itself, the part that reads your text and writes the answer. Think of the engine in a car. The program you see, such as ChatGPT or Claude Code, is the car around it, and the model is what makes it move. Claude Sonnet, Claude Opus, GPT and Gemini are models. Bigger models usually think better, but they use up more of your [[usage-limit|usage limit]].",
    "usage-limit": "The usage limit, also called subscription limit, is how much of an AI service you may use within a set time, for example within five hours or within a week. It is like the data plan of a phone: every message uses a part of it, and when it is used up, you wait until it refills. Long conversations use it up faster, because everything the [[model]] reads is counted in [[token|tokens]].",
    "tests": "Tests are small programs that check whether your project still does what it should. Think of a checklist that the computer ticks off by itself: add 2 and 3, expect 5. If a change breaks something, a test fails and names the spot. That way a mistake is noticed in seconds and not weeks later by a user.",
    "script": "A script is a short program that does one fixed job when it is started. It is like a note with the steps of a routine task, only that the computer follows the steps: rename these files, run these checks, copy that folder. It is usually a single plain text file, and an [[agent]] can write one or start one for you.",
    "my-setup": "This is the setup all numbers on this page come from, so you can judge how far they fit yours. I work alone on Windows 10, and no one else reviews my work before it is merged into the main [[branch]]. Think of a test drive on one road: the result is true for that road. Check each number against your own pace and team before you copy a rule.",
    "my-setup-cases": "This is the setup all numbers on these cases come from, so you can judge how far they fit yours. I work alone on Windows 10, and no one else reviews my work before it is merged into the main [[branch]]. Think of a test drive on one road: the result is true for that road. Check each number against your own pace and team before you copy a rule.",
    "commit": "A commit is a saved snapshot of your project that you can always go back to. It is like a save point in a video game: whatever goes wrong later, you can return to exactly this state. Each commit records which files changed, who changed them and a short message saying why. Agents such as Claude Code make commits for you, and [[git]] keeps the whole list.",
    "push": "Pushing sends your saved changes from your own computer to a shared copy of the project online. It is like posting a letter: until you do, it lies on your desk and nobody else can read it. Each [[commit]] stays on your machine until it is pushed. The online copy usually lives on a service such as GitHub or GitLab, where other people and other computers can fetch it.",
    "merge": "Merging brings the changes of one [[branch]] into another, usually into the main version of the project. It is like copying the edits from a draft into the final document once the draft is good. [[git]] does most of it by itself. Only when two branches changed the same lines does it stop and ask which version should win, and that is called a merge conflict.",
    "repository": "A repository, or repo, is a project folder that remembers every change ever made to it. It is like a filing cabinet that keeps not only today's papers but every earlier version of them. Besides your files it holds the full history of [[commit|commits]] and [[branch|branches]], managed by [[git]]. Projects on GitHub are repositories, and most coding agents work inside one.",
    "git": "Git is the program that keeps track of every version of your project's files. It is like the version history in Google Docs, only for a whole folder of code and kept on your own computer. You save a state with a [[commit]], try ideas on a [[branch]] and go back when something breaks. Almost every software project uses it, and coding agents run git commands all the time.",
    "prompt": "A prompt is the text you give an AI to tell it what to do. It is like the brief you hand a colleague: the clearer it says what you want, the better the result. A prompt can be one short question or a long instruction with examples. Here a prompt is usually a block of text that you copy into your [[agent]]'s chat, and the agent then carries out the steps for you.",
    "hook": "A hook is a small [[script]] that your coding agent runs by itself at a fixed moment, for example before it edits a file or when it says it is done. It is like a motion sensor that switches on the light: nobody has to remember. Unlike a rule in a text file, a hook cannot be forgotten or ignored by the [[agent]]. Claude Code keeps its hooks in its settings file.",
    "median": "The median is the middle value when you sort all results from smallest to largest. If five runs took 2, 3, 4, 5 and 60 seconds, the median is 4. It is like asking the person in the middle of a line sorted by height. Unlike the average, one extreme outlier cannot drag it away, which is why these pages often use it.",
    "percentile": "A percentile says how many results stay below a value. The 90th percentile of a wait is the time that 90 out of 100 waits stay under. It is like the height mark that only the tallest tenth of a class reaches. Where the [[median]] shows the normal case, a high percentile shows the bad days, and those are often the ones you notice.",
    "slash-command": "A slash command is a short word starting with / that you type into the chat to start a fixed action instead of asking in full sentences. It is like a speed dial button on a phone. In Claude Code, /clear starts an empty conversation, /context shows how full it is and /resume opens an old one. A [[skill]] can be started the same way, for example /fresh.",
    "headless-run": "A headless run starts a coding agent without the chat window: you hand it one task in a command, it works alone and prints the result. It is like leaving a note for the night shift instead of standing next to them. Nobody can answer its questions on the way, so the task must be complete. In Claude Code this is claude -p followed by the task, which suits [[script|scripts]] and repeated tests.",
    "api-list-price": "The API list price is what the same work would cost if you paid for every [[token]] instead of a monthly plan. It is like the price on the menu while you eat at an all-you-can-eat buffet: you do not pay it, but it shows how much you had. Claude Code prints this figure after each run. These pages use it to compare runs with each other, not as a bill.",
    "compaction": "Compaction shrinks a long conversation into a summary, so the [[agent]] can keep going when its [[context]] is nearly full. It is like replacing a thick folder of notes with one page of minutes: the gist survives, but details get lost. Claude Code does it by itself when the limit comes close, or when you type /compact. After that the agent knows only the summary, not the full conversation.",
    "confidence-interval": "The interval around a measured difference shows the range in which the true difference probably lies. It is like a weather forecast of 18 to 22 degrees instead of exactly 20. A narrow interval means the result is solid. If the interval reaches from below zero to above zero, the measurement cannot tell whether there is any difference at all, even if the average says there is one.",
    "diff": "A diff shows exactly what changed between two versions of a file, line by line. It is like the track changes view in a word processor: removed text in red, added text in green. You read it to check what an [[agent]] really did instead of trusting its summary. [[git]] produces one with the command git diff, and GitHub shows one for every change.",
    "pull-request": "A pull request asks the team to look at your changes before they go into the main version of the project. It is like handing a draft to an editor before it is printed. It shows the [[diff]], lets others comment and runs automatic checks, and only after approval is the [[branch]] merged. GitHub calls it a pull request, GitLab calls it a merge request.",
    "deploy": "Deploying puts a new version of a website or app online, so real users see it. It is like carrying a finished dish from the kitchen to the table: before that only the cook can taste it. A deploy usually runs a [[build]] and copies the result to a server. Services such as Cloudflare, Netlify or Vercel do this with one command, which is why an agent should ask before it deploys.",
    "system-prompt": "The system prompt is the fixed set of instructions that the maker of a coding agent gives the [[model]] before you type anything. It is like the staff handbook a new employee reads before the first customer arrives. It explains the tools, the tone and the safety rules. You do not see it in the chat, but it sits in the [[context]] of every message and costs [[token|tokens]] each time.",
    "transcript": "A transcript is the saved record of a whole agent conversation: every message, every tool call and every result. It is like the flight recorder of a plane, which you can read afterwards to see what happened. Claude Code keeps one file per [[session]] on your computer. The numbers on these pages come from reading thousands of them with a [[script]].",
    "powershell": "PowerShell is the command window of Windows, where you type commands instead of clicking. It is like giving the computer short spoken orders rather than pointing at things. Many [[script|scripts]] are written for it, and coding agents on Windows run their commands in it. It comes with every Windows computer, so a script that needs it works there without installing anything.",
    "blender": "Blender is a free program for making and editing 3D models. It is like a workshop full of tools for shape, colour and movement, and a [[script]] can operate it without anyone touching the mouse. The skills here start it in the background to cut, check or render models. It runs on Windows, Mac and Linux and is used for films, games and 3D printing.",
    "mesh": "A mesh is the surface of a 3D model, built from many small flat faces, usually triangles. It is like a net stretched over a sculpture: the finer the net, the more detail and the heavier the file. A hole in the net stays a hole when the model is cut. Game models keep their mesh light, so they load and move quickly.",
    "texture": "A texture is an image wrapped around a 3D model to give it colour and detail. It is like the printed paper around a gift box: the box gives the shape, the paper makes it look like wood, metal or skin. Without textures a model is plain grey. When a model is cut into parts, each part has to keep the matching piece of its texture.",
    "sprite": "A sprite is a small flat picture that a 2D game draws on the screen, for example a character or a coin. It is like one card of a flip book: show the cards one after another and the figure walks. A game needs many of them, one per frame of each movement. Pixel art games such as Stardew Valley are built from sprites.",
    "remote": "A remote is the copy of your project that lives somewhere else, usually on a server such as GitHub. It is like a backup in the cloud that your team shares: your own computer holds one copy, the remote holds another. Work only reaches the remote when you [[push]] it. Until then a [[commit]] exists on your machine alone, and a broken disk would take it with it.",
    "process": "A process is one program that is running on your computer right now. It is like a kettle you switched on: it keeps going until someone switches it off or it finishes. Windows shows them in the Task Manager. Coding agents start many of them, such as test runs or servers, and a process nobody stops keeps using memory after the work is done.",
    "port": "A port is a numbered door on your computer through which a running program can be reached. It is like a flat number in an apartment block: the address gets you to the house, the number to the right door. A local website might answer at localhost:3000, where 3000 is the port. Two programs cannot use the same port at once, so the second one fails or picks another.",
    "viewport": "The viewport is the part of a web page you can see in the browser window at one moment. It is like the windscreen of a car: the road goes on, but you see only what is in the frame. A page can look fine at one viewport width and break at another, which is why layouts are checked at a phone size and a desktop size.",
    "dom": "The DOM is the browser's live model of a web page: every heading, button and paragraph as a tree of parts that a program can read and change. It is like the floor plan of a house that also lets you move the walls. A script reads the DOM to find out where something sits on the page, which is more exact than judging a screenshot by eye.",
    "tool-call": "A tool call is one action an [[agent]] takes outside its own text, such as reading a file, running a command or opening a web page. It is like a cook who stops talking and actually reaches for a pan. Each one shows up as a separate step in the chat. A long task can take hundreds of them, and each result is added to the [[context]].",
    "lockfile": "A lockfile records the exact version of every package a project uses. It is like a shopping list that names the brand and the pack size, not just milk, so everyone comes home with the same thing. In JavaScript projects it is called package-lock.json. When two folders have the same lockfile, they need exactly the same packages, so one install can serve both.",
    "frontmatter": "Frontmatter is a short block of settings at the very top of a text file, between two lines of three dashes. It is like the label on a folder: it says what is inside before you open it. A [[skill]] file uses it for its name and the description that tells the [[agent]] when to load it. A typo there can stop the whole file from working."
  }/*TERMS-END*/;

  var OPEN_MS = 400, NEST_OPEN_MS = 250, CLOSE_MS = 200, NEST_CLOSE_MS = 400, GAP = 8, EDGE = 8, SLACK = 14, FADE_MS = 320, RAISE_MS = 500, MAX_OPEN = 30; /* MAX_OPEN: most cards open at once (Jakob, 2026-12-07: first 15, then "oder auf 30"). RAISE_MS: resting on an older card this long closes the cards above it */

  var css = document.createElement("style");
  css.textContent =
    ".term { text-decoration: underline dotted var(--learn, #7b8ec6); text-decoration-thickness: 1px; text-underline-offset: .22em; cursor: help; border-radius: .15rem; }" +
    ".term:hover, .term.on { text-decoration-color: var(--fg); }" +
    ".term:focus-visible { outline: 1px solid var(--learn, #7b8ec6); outline-offset: 2px; }" +
    ".term-tip { position: absolute; z-index: 50; left: 0; top: 0; width: max-content; max-width: min(22rem, calc(100vw - " + (2 * EDGE) + "px)); padding: .55rem .75rem; background: #262321; color: var(--soft); border: 1px solid #3d3936; border-top: 2px solid var(--learn, #7b8ec6); border-radius: .5rem; box-shadow: 0 .4rem 1.2rem rgba(0,0,0,.5); font-family: \"Figtree\", system-ui, -apple-system, \"Segoe UI\", sans-serif; font-size: .9rem; font-weight: 400; font-style: normal; line-height: 1.45; letter-spacing: 0; text-transform: none; text-align: left; text-wrap: wrap; visibility: hidden; opacity: 0; pointer-events: none; transition: opacity " + FADE_MS + "ms ease, visibility 0s linear " + FADE_MS + "ms; }" +
    ".term-tip.show { visibility: visible; opacity: 1; pointer-events: auto; transition-delay: 0s; }" + /* cards glide in and out instead of popping (Jakob, 2026-12-07) */
    "@media (prefers-reduced-motion: reduce) { .term-tip { transition: none; } }" +
    ".term-tip::before { content: \"\"; position: absolute; inset: -" + SLACK + "px var(--slr, " + SLACK + "px) -" + SLACK + "px var(--sll, " + SLACK + "px); z-index: -1; }" + /* invisible margin: the pointer may stray a little outside the card, but never past the window edge (place() sets --sll and --slr), or the page would scroll sideways */
    "@media print { .term { text-decoration: none; } .term-tip { display: none; } }";
  document.head.appendChild(css);

  /* The open tooltips form a stack: stack[0] hangs under a term of the page, stack[n] under a term inside stack[n-1].
     A term has a level: 0 on the page, n + 1 inside card n. Its card replaces whatever stack[level] and above held. */
  var stack = [], openTimer = 0, closeTimer = 0, raiseTimer = 0, uid = 0;

  function keyOf(el) { return el.getAttribute("data-term"); }

  /* fills a card with an explanation: [[key]] or [[key|shown words]] becomes a nested term, unless that term is open below already */
  function fill(card, key, level) {
    var text = TERMS[key], linked = {};
    if (key === "skill") {
      var skillPage = /^\/skills\/([a-z0-9-]+)(?:\/index\.html|\/)?$/.exec(window.location.pathname);
      if (skillPage) text = text.replace("for example /fresh", "for example /" + skillPage[1]);
    }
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
    /* html has zoom 0.9: rects and the window come in screen pixels, offsetWidth and style.left in page pixels, so convert once (Jakob, 2026-12-11) */
    var z = (parseFloat(getComputedStyle(document.documentElement).zoom) || 1);
    var w = card.offsetWidth * z, h = card.offsetHeight * z;
    var x = Math.max(EDGE, Math.min(r.left, vw - w - EDGE));
    if (vw - w < 4 * EDGE) x = (vw - w) / 2; /* on a phone the card is nearly as wide as the screen: centre it */
    var below = r.bottom + GAP, above = r.top - GAP - h;
    var y = below + h > vh - EDGE && above >= EDGE ? above : below;
    card.style.setProperty("--sll", Math.max(0, Math.min(SLACK, x)) + "px");
    card.style.setProperty("--slr", Math.max(0, Math.min(SLACK, vw - x - w)) + "px");
    card.style.left = (x + window.scrollX) / z + "px";
    card.style.top = (y + window.scrollY) / z + "px";
  }

  /* removes the cards from index n upwards */
  function truncate(n) {
    while (stack.length > n) {
      var c = stack.pop();
      c.anchor.classList.remove("on");
      c.anchor.removeAttribute("aria-describedby");
      fadeOut(c.card);
    }
  }

  /* fades a card out, then removes it */
  function fadeOut(card) {
    card.classList.remove("show");
    setTimeout(function () { card.parentNode && card.parentNode.removeChild(card); }, FADE_MS + 40);
  }

  function cancel() { clearTimeout(openTimer); clearTimeout(closeTimer); clearTimeout(raiseTimer); }

  function show(el, level, pin) {
    cancel();
    truncate(level);
    if (level >= MAX_OPEN) return;
    var key = keyOf(el), card = document.createElement("div");
    card.className = "term-tip";
    card.id = "term-tip-" + (++uid);
    card.setAttribute("role", "tooltip");
    fill(card, key, level);
    document.body.appendChild(card);
    var entry = { key: key, anchor: el, card: card, pinned: !!pin, shownAt: Date.now() };
    card.addEventListener("pointerenter", function (e) {
      cancel();
      if (e.pointerType !== "mouse") return;
      /* resting on an older card brings it back to the top: the cards above it fade away */
      var idx = -1;
      for (var i = 0; i < stack.length; i++) if (stack[i].card === card) idx = i;
      if (idx >= 0 && idx < stack.length - 1) raiseTimer = setTimeout(function () { truncate(idx + 1); }, RAISE_MS);
    });
    card.addEventListener("pointerleave", function (e) { clearTimeout(raiseTimer); if (e.pointerType === "mouse") leave(e.relatedTarget); });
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
  /* the Case File pages scroll in their own box (tools/case_nav.mjs): a card is placed in viewport coordinates, so it goes away when the box scrolls */
  var scrollBox = document.querySelector(".tb-scroll");
  if (scrollBox) scrollBox.addEventListener("scroll", function () { cancel(); truncate(0); }, { passive: true });
})();
