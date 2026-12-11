// Builds two homepage mockups from public/index.html: A = start with your problem, B = three start skills.
// Both move the install line below the Skills divider, so the first screen shows the entry, not the instructions.
// Usage: node .scratch/einstieg/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../../', import.meta.url);
const src = readFileSync(new URL('public/index.html', root), 'utf8');

const css = `
<style>
  .entry { margin: 1.4rem 0 .4rem; }
  .entry-h { margin: 0 0 .7rem; font-size: .8rem; letter-spacing: .14em; text-transform: uppercase; color: var(--muted); font-weight: 600; }
  .entry-list { list-style: none; margin: 0; padding: 0; display: grid; gap: .5rem; }
  .entry-row { display: flex; align-items: center; gap: .9rem; padding: .75rem 1rem; border: 1px solid var(--border); border-radius: 12px; background: color-mix(in srgb, var(--fg) 3%, transparent); transition: border-color .25s ease, background .25s ease; }
  .entry-row:hover { border-color: color-mix(in srgb, var(--accent) 55%, transparent); background: color-mix(in srgb, var(--accent) 6%, transparent); }
  .entry-pain { flex: 1; color: var(--fg); }
  .entry-links { display: flex; gap: .5rem; flex-shrink: 0; }
  .entry-links a { text-decoration: none; font-size: .85rem; padding: .2rem .65rem; border-radius: 999px; border: 1px solid var(--border-strong); white-space: nowrap; transition: color .25s ease, border-color .25s ease; }
  .entry-links a.to-skill { color: var(--accent); font-family: var(--mono, ui-monospace, monospace); }
  .entry-links a.to-case { color: #7b8ec6; }
  .entry-links a:hover { border-color: currentColor; }
  .entry-more { margin: .8rem 0 0; color: var(--muted); font-size: .9rem; }
  .start3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: .7rem; }
  .start3 .s3 { display: flex; flex-direction: column; gap: .45rem; padding: 1rem; border: 1px solid var(--border); border-radius: 12px; background: color-mix(in srgb, var(--fg) 3%, transparent); text-decoration: none; color: var(--fg); transition: border-color .25s ease, background .25s ease; }
  .start3 .s3:hover { border-color: color-mix(in srgb, var(--accent) 55%, transparent); background: color-mix(in srgb, var(--accent) 6%, transparent); }
  .start3 .s3-name { color: var(--accent); font-family: var(--mono, ui-monospace, monospace); font-weight: 600; }
  .start3 .s3-pain { color: var(--muted); font-size: .9rem; }
  .start3 .s3-go { margin-top: auto; font-size: .85rem; color: var(--accent); }
  @media (max-width: 760px) {
    .entry-row { flex-direction: column; align-items: flex-start; gap: .5rem; }
    .start3 { grid-template-columns: 1fr; }
  }
</style>`;

const js = `
<script>
(function () {
  // A jump from the entry block opens the skill or case below, says where the reader landed and offers the way back.
  var trail = document.createElement("div");
  trail.className = "kit-trail entry-trail"; trail.setAttribute("role", "status");
  trail.innerHTML = '<span class="where"></span><button type="button">\\u2191 Back to the start</button>';
  document.body.appendChild(trail);
  var entry = document.querySelector(".entry");
  trail.querySelector("button").onclick = function () {
    trail.classList.remove("is-on");
    var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    entry.scrollIntoView({ block: "center", behavior: still ? "auto" : "smooth" });
  };
  document.querySelectorAll("[data-jump]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      var id = a.getAttribute("data-jump");
      if (location.hash === "#" + id) location.hash = ""; // jump again to the same skill
      location.hash = id;
      trail.querySelector(".where").innerHTML = "You are at <b></b>";
      trail.querySelector(".where b").textContent = a.getAttribute("data-name");
      trail.classList.add("is-on");
    });
  });
})();
</script>`;

const blockA = `
          <section class="entry" aria-label="Start with your problem">
            <p class="entry-h">Which of these happens to you?</p>
            <ul class="entry-list">
              <li class="entry-row"><span class="entry-pain">My agent says it is done, but a commit, a merge or a step is still missing.</span><span class="entry-links"><a class="to-skill" href="#s-am-i-done" data-jump="s-am-i-done" data-name="/am-i-done">/am-i-done</a><a class="to-case" href="case-files/finish-sessions-cleanly/">Case #003</a></span></li>
              <li class="entry-row"><span class="entry-pain">I run several agent sessions at once, and they get in each other's way.</span><span class="entry-links"><a class="to-skill" href="#s-lanes" data-jump="s-lanes" data-name="/lanes">/lanes</a><a class="to-case" href="case-files/keep-many-sessions-stable/">Case #004</a></span></li>
              <li class="entry-row"><span class="entry-pain">Long sessions get expensive and I do not know when to start a new one.</span><span class="entry-links"><a class="to-skill" href="#s-fresh" data-jump="s-fresh" data-name="/fresh">/fresh</a><a class="to-case" href="case-files/the-adventure-of-the-empty-context/">Case #005</a></span></li>
              <li class="entry-row"><span class="entry-pain">I correct the same mistake again in every new session.</span><span class="entry-links"><a class="to-skill" href="#s-now-and-then" data-jump="s-now-and-then" data-name="/now-and-then">/now-and-then</a><a class="to-case" href="case-files/write-corrections-down-once/">Case #010</a></span></li>
            </ul>
            <p class="entry-more">None of these? All 27 skills are sorted by role below.</p>
          </section>`;

const blockB = `
          <section class="entry" aria-label="Three skills to start with">
            <p class="entry-h">New here? Start with these three</p>
            <div class="start3">
              <a class="s3" href="#s-am-i-done" data-jump="s-am-i-done" data-name="/am-i-done"><span class="s3-name">/am-i-done</span><span>Checks whether the whole task is finished before you close the chat.</span><span class="s3-pain">For agents that say "done" too early.</span><span class="s3-go">Open the skill ↓</span></a>
              <a class="s3" href="#s-fresh" data-jump="s-fresh" data-name="/fresh"><span class="s3-name">/fresh</span><span>Spots when a session gets too long and hands the work to a fresh one.</span><span class="s3-pain">For sessions that grow expensive.</span><span class="s3-go">Open the skill ↓</span></a>
              <a class="s3" href="#s-cheap-agents" data-jump="s-cheap-agents" data-name="/cheap-agents"><span class="s3-name">/cheap-agents</span><span>Decides if a helper agent is worth it, and which model is good enough.</span><span class="s3-pain">For bills that grow with every helper.</span><span class="s3-go">Open the skill ↓</span></a>
            </div>
            <p class="entry-more">The other 24 skills are sorted by role below.</p>
          </section>`;

function build(block, name, title, extra = '') {
  let h = src;
  const install = h.match(/\n\s*<p class="install">[\s\S]*?<\/p>/)[0];
  h = h.replace(install, block);
  const div = '<div class="group-divider" role="presentation"><span>Skills</span></div>';
  if (!h.includes(div)) throw new Error('divider not found');
  h = h.replace(div, div + install);
  h = h.replace('<head>', '<head>\n<base href="/">');
  h = h.replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`);
  h = h.replace('</head>', css + extra + '\n</head>');
  h = h.replace(/<\/body>(?![\s\S]*<\/body>)/, js + '\n</body>');
  writeFileSync(new URL(`.scratch/einstieg/${name}.html`, root), h);
  console.log('wrote', name);
}
// Compact variants (Jakob, 2026-12-11: A and B take too much room). Each takes about the room of the install line it replaces.
const cssCompact = `
<style>
  .entry.compact { margin: .9rem 0 0; }
  .entry-line { margin: 0; display: flex; flex-wrap: wrap; align-items: center; gap: .4rem .45rem; color: var(--muted); font-size: .95rem; }
  .entry-line .lead { margin-right: .2rem; }
  .entry-line a.chip { text-decoration: none; color: var(--fg); font-size: .85rem; padding: .15rem .65rem; border-radius: 999px; border: 1px solid var(--border-strong); white-space: nowrap; transition: color .25s ease, border-color .25s ease; }
  .entry-line a.chip:hover { color: var(--accent); border-color: var(--accent); }
  .entry-sentence { margin: .9rem 0 0; color: var(--muted); }
  .entry-sentence a { text-decoration: none; color: var(--accent); font-family: var(--mono, ui-monospace, monospace); transition: color .25s ease; }
  .entry-sentence a:hover { color: var(--fg); }
</style>`;
const blockC = `
          <section class="entry compact" aria-label="Start with your problem">
            <p class="entry-line"><span class="lead">Start with your problem:</span><a class="chip" href="#s-am-i-done" data-jump="s-am-i-done" data-name="/am-i-done" title="/am-i-done">Agent says done too early</a><a class="chip" href="#s-lanes" data-jump="s-lanes" data-name="/lanes" title="/lanes">Sessions collide</a><a class="chip" href="#s-fresh" data-jump="s-fresh" data-name="/fresh" title="/fresh">Sessions get expensive</a><a class="chip" href="#s-now-and-then" data-jump="s-now-and-then" data-name="/now-and-then" title="/now-and-then">Same correction again</a></p>
          </section>`;
const blockD = `
          <p class="entry entry-sentence">New here? Start with <a href="#s-am-i-done" data-jump="s-am-i-done" data-name="/am-i-done">/am-i-done</a>, <a href="#s-fresh" data-jump="s-fresh" data-name="/fresh">/fresh</a> and <a href="#s-cheap-agents" data-jump="s-cheap-agents" data-name="/cheap-agents">/cheap-agents</a>.</p>`;
build(blockC, 'startseite-problem-zeile', 'Startseite Mockup C: Problem-Zeile', cssCompact);
build(blockD, 'startseite-start-satz', 'Startseite Mockup D: Start-Satz', cssCompact);
// build(blockA, 'startseite-problem-einstieg', 'Startseite Mockup A: Problem-Einstieg');
// build(blockB, 'startseite-drei-start-skills', 'Startseite Mockup B: Drei Start-Skills');
