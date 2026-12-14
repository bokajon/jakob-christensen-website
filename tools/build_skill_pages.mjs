// Builds one indexable page per skill (public/skills/<name>/index.html), public/sitemap.xml
// and public/llms.txt, and adds an "Open page" link to each skill card on the homepage (idempotent).
// Run from the repo root: node tools/build_skill_pages.mjs
// node tools/build_skill_pages.mjs --check  builds in memory, writes nothing, lists stale output files, exit 1 if any.
// Both modes also check the homepage card text (cardProblems below) and exit 1 on a problem.
// A file is written only when its content changes (line endings and sitemap dates do not count),
// so a build in a CRLF worktree leaves unchanged files alone.
// A skill page's long text comes from tools/skill-pages/<name>.html (one <p> per line), so the homepage card can stay short.
// Without that file the page falls back to the card's paragraphs.
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { navCss } from "./site_nav.mjs";
import { decoratePage } from "./casebook.mjs";
import { navHtml, caseNavCss, caseNavJs, nextCardCss } from "./case_nav.mjs";
import { readSiteData, skillSideBody, skillsSideBody, projectsSideBody, skillsMain, projectsMain, siteSkillDetailCss, siteIndexCss, sitePagesJs } from "./site_pages.mjs";

const CHECK = process.argv.includes("--check");
const stale = [];
const norm = (s) => s.replace(/\r\n/g, "\n").replace(/<lastmod>[^<]*<\/lastmod>/g, "<lastmod></lastmod>");
function out(file, content) {
  const cur = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
  if (cur !== null && norm(cur) === norm(content)) return;
  if (CHECK) return void stale.push(path.relative(root, file));
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

const ORIGIN = "https://jakobchristensen.com";
const GITHUB = "https://github.com/bokajon/skills/tree/main";
const root = process.cwd();
const pub = path.join(root, "public");
// Share images from tools/build_og_images.mjs (public/og/manifest.json); pages fall back to the site image until it ran.
const ogManifest = fs.existsSync(path.join(pub, "og", "manifest.json")) ? JSON.parse(fs.readFileSync(path.join(pub, "og", "manifest.json"), "utf8")) : {};
let home = fs.readFileSync(path.join(pub, "index.html"), "utf8");
const today = new Date().toISOString().slice(0, 10);
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const unesc = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const strip = (s) => unesc(s.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();

const cardRe = /<li>\s*<details(?: id="[^"]*")?( class="skill-off"[^>]*)?>\s*<summary class="skill-head">\s*<h4>(?:<span class="fav [^>]*><\/span>)*\/([a-z0-9-]+)<\/h4>\s*(<span class="wip"[^>]*>WIP<\/span>)?\s*<a class="download" href="([^"]+)"[\s\S]*?<span class="skill-sum">([\s\S]*?)<\/span>\s*<\/summary>([\s\S]*?)<\/details>\s*<\/li>/g;
const skills = [];
let m;
while ((m = cardRe.exec(home))) {
  const [, off, name, wipTag, dl, sum, body] = m;
  const descs = [...body.matchAll(/<p class="skill-desc">(?!<a href="skills\/)([\s\S]*?)<\/p>(<ol class="crew-run">[\s\S]*?<\/ol>)?/g)].map((x) => {
    const run = x[2] ? [...x[2].matchAll(/<li>([\s\S]*?)<\/li>/g)].map((l) => l[1]).join(" &rarr; ") : "";
    return (x[1].trim() + (run ? " " + run : "")).trim();
  });
  skills.push({ name, off: !!off, wip: !!wipTag, dl, sum: strip(sum.replace(/<span class="crew-pill">[^<]*<\/span>/, "")), descs });
}
if (!skills.length) throw new Error("no skill cards found");
// A greyed-out card (class skill-off, Jakob 2026-12-09) keeps its own page but leaves the lists, llms.txt and the sitemap.

function pageText(s) {
  const f = path.join(root, "tools", "skill-pages", `${s.name}.html`);
  if (!fs.existsSync(f)) return s.descs.map((d) => `<p>${d}</p>`);
  return fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n").split("\n").map((l) => l.trim()).filter(Boolean);
}
// A double-quoted YAML value keeps \" and \\ escapes, an unquoted or single-quoted one is taken as is.
function unquoteYaml(v) {
  v = v.trim();
  if (v.length > 1 && v.startsWith('"') && v.endsWith('"')) return v.slice(1, -1).replace(/\\(["\\])/g, "$1");
  return v.replace(/^'|'$/g, "");
}
function frontDesc(name) {
  const t = fs.readFileSync(path.join(pub, "agent-skills", name, "SKILL.md"), "utf8");
  const d = t.match(/^description:\s*(.+)$/m);
  return d ? unquoteYaml(d[1]) : "";
}
// "When the agent uses it" shows only the part of the description from its first "Use" sentence on, because the page text above
// already says what the skill does. The heading already names the agent, so the text starts straight with the condition
// ("When a task...", "After a change...") instead of the imperative "Use" (Jakob, 2026-12-10, replaces "The agent uses it" of
// 2026-12-09). "Use with /x" becomes "When the user types /x". "Not for" gets its own paragraph. Without a "Use" sentence the
// whole description stays.
function whenParas(full) {
  const i = full.indexOf(". Use ");
  if (i < 0) return [full];
  let when = full.slice(i + 2);
  if (when.startsWith("Use with ")) {
    const end = when.search(/\. [A-Z]/);
    const first = end < 0 ? when : when.slice(0, end);
    when = "When the user types " + first.slice(9).replace(/, with \//g, ", /") + (end < 0 ? "" : when.slice(end));
  } else {
    when = when.replace(/^Use (it )?(\w)/, (_, _it, c) => c.toUpperCase());
  }
  when = when.replace(/\. Also use (it )?/g, ". Also ");
  const j = when.search(/\. Not /);
  return j < 0 ? [when] : [when.slice(0, j + 1), when.slice(j + 2)];
}
function metaDesc(sum) {
  const s = `${sum}. A free skill for coding agents by Jakob Christensen.`;
  return s.length > 160 ? s.slice(0, 157) + "..." : s;
}

// Guides: hand-written pages under public/case-files/. Each names the skills assigned to it,
// and those skill pages get a "Featured in" line.
const CASES = [
  { no: "001", title: "Cache Me If You Can", slug: "cache-me-if-you-can", sum: "5 Rules + 5 Habits to reduce Agent Usage", skills: ["cheap-agents", "fresh", "lanes", "measure-ui", "lie-detector", "blindfold", "mission-brief"] },
  { no: "002", title: "A Study in Waiting", slug: "a-study-in-waiting", sum: "5 Rules + 3 Habits to speed up Agent Sessions", skills: ["lanes", "cheap-agents", "cold-case", "lie-detector", "mission-brief", "touch-grass"] },
  { no: "003", title: "Unmerged Mysteries", slug: "unmerged-mysteries", sum: "6 Rules + 3 Habits to finish Agent Sessions cleanly", skills: ["strays", "am-i-done", "stamped", "tidy-worktrees", "lanes", "fresh", "tidy-sessions", "attic", "cleanup-crew", "morning-paper"] },
  { no: "004", title: "The Unusual Suspects", slug: "the-unusual-suspects", sum: "7 Rules to keep parallel Agent Sessions stable", skills: ["lanes", "tidy-worktrees", "am-i-done"] },
  { no: "005", title: "The Chat That Knew Too Much", slug: "the-chat-that-knew-too-much", sum: "2 Rules to start a fresh chat before the context gets long", skills: ["fresh"] },
{ no: "006", title: "The Talented Mr. Sonnet", slug: "the-talented-mr-sonnet", sum: "2 Rules + 2 Habits to pick the right model", skills: ["cheap-agents", "reroll", "lie-detector"] },
{ no: "007", title: "Burn After Rereading", slug: "burn-after-rereading", sum: "4 Rules + 2 Habits to price each rule and hook", skills: ["lie-detector"] },
{ no: "008", title: "Strangers in a Repo", slug: "strangers-in-a-repo", sum: "3 Rules + 4 Habits to run three agents with one in charge", skills: ["lanes", "cheap-agents"] },
{ no: "009", title: "The Silence of the Agent", slug: "the-silence-of-the-agent", sum: "4 Rules + 1 Habit against stopping early", skills: ["am-i-done", "fresh", "strays", "touch-grass", "stamped"] },
{ no: "010", title: "The Correction Always Rings Twice", slug: "the-correction-always-rings-twice", sum: "7 Rules + 5 Habits to stop repeating corrections", skills: ["now-and-then", "fresh", "nothing-lost", "lost-and-found"] },
];
// "Featured in" is the last column of the byline: same label style as Author/Created/Updated, the case titles in the
// value font, the first title on the line of the name and dates, grey with the gold hover (Jakob, 2026-12-12, mockup idea 13).
const assigned = (name) => {
  const hits = CASES.filter((c) => c.skills.includes(name));
  if (!hits.length) return "";
  const items = hits.map((c) => `<a href="/case-files/${c.slug}/">Case #${c.no}: ${esc(c.title)}</a>`).join("");
  return `<span class="feat" id="featured"><b>Featured in</b>${items}</span>`;
};

// Skills that follow each other show their order on each of their pages, the own step marked "This page".
// Why: Jakob, 2026-12-12, new readers could not tell when /am-i-done, /stamped or /attic is the right one.
// The block goes right above the page's diagram, or after the text when a page has none.
const CHAINS = [
  { label: "Closing a chat in three steps", steps: [
    { name: "am-i-done", what: "Checks if anything is still open.", when: "Any time, it changes nothing." },
    { name: "stamped", what: "Automatically puts a ✓ on this chat.", when: "When the check is green." },
    { name: "attic", what: "Archives all ✓ chats.", when: "Now and then, all at once." },
  ] },
];
// The last two words stay together, like noOrphans() on the page, so no card line ends with one lone word.
const glue = (t) => t.replace(/ (\S+)$/, "&nbsp;$1");
function chainHtml(name) {
  const c = CHAINS.find((x) => x.steps.some((st) => st.name === name));
  if (!c) return "";
  const li = c.steps.map((st, i) => {
    const inner = `<span class="chain-num">${i + 1}</span><span class="chain-body"><span class="chain-name">/${esc(st.name)}${st.name === name ? '<span class="chain-tag">This page</span>' : ""}</span><span class="chain-what">${glue(esc(st.what))}</span><span class="chain-when">${glue(esc(st.when))}</span></span>`;
    return st.name === name
      ? `<li class="chain-here" aria-current="step"><div class="chain-card">${inner}</div></li>`
      : `<li><a class="chain-card" href="/skills/${st.name}/">${inner}</a></li>`;
  }).join("\n        ");
  return `<section class="chain" aria-labelledby="chain-h">\n      <p class="chain-label" id="chain-h">${esc(c.label)}</p>\n      <ol class="chain-track">\n        ${li}\n      </ol>\n    </section>`;
}
// The lead (the paragraph that is all bold) loses the bold and stays white, the paragraph before it turns grey: emphasis by
// brightness only (Jakob, 2026-12-12, mockup idea 6, "das wirkt alles sehr laut").
function markLead(lines) {
  const i = lines.findIndex((l) => /^<p><strong>[\s\S]*<\/strong><\/p>$/.test(l));
  if (i < 0) return lines;
  lines[i] = '<p class="lead">' + lines[i].slice("<p><strong>".length, -"</strong></p>".length) + "</p>";
  if (i > 0 && lines[i - 1].startsWith("<p>")) lines[i - 1] = '<p class="intro">' + lines[i - 1].slice(3);
  return lines;
}
function textWithChain(s) {
  const lines = markLead(pageText(s)), block = chainHtml(s.name);
  if (block) {
    const at = lines.findIndex((l) => l.startsWith('<figure class="shot"') && !l.includes("<video "));
    lines.splice(at < 0 ? lines.length : at, 0, block);
  }
  return lines.filter((l) => !isFlow(l));
}
// The process image (workflow*) with its caption sits between the Install text and the Fact sheet, with the same gap above
// and below as Install had to the Fact sheet before (Jakob, 2026-12-13; before that it closed the opening block).
const isFlow = (l) => l.startsWith('<figure class="shot"><img') && /src="\/skills\/[^"]*\/workflow/.test(l);
function flowFigures(s) {
  return pageText(s).filter(isFlow).map((l) => l.replace('<figure class="shot">', '<figure class="shot flow-shot">'));
}
const css = fs.readFileSync(path.join(root, "tools", "skill-page.css"), "utf8");
const siteData = readSiteData(home, skills);
const SOFT = ":root { --soft: #d3cfca; --learn: #7b8ec6; --hover: rgba(255, 255, 255, 0.045); } /* term tooltips (terms.js, shared with the Cases), --hover for the sidebar */";
const installNotes = {
  "cold-case": "This skill requires Claude Code Desktop. Install it there to collect and send answers to other sessions.",
  "attic": "This skill requires Claude Code Desktop to archive finished sessions.",
  "tidy-sessions": "This skill requires Claude Code Desktop and git to verify and archive sessions.",
  "lost-and-found": "This skill searches Claude Code logs. You can run it wherever Python and those local logs are available.",
  "stamped": "Codex Desktop can change the title tick. Claude Code Desktop can also set a separate completion marker.",
  "cleanup-crew": "Codex can check git and preview worktree cleanup. The full cleanup needs Claude Code Desktop.",
  "am-i-done": "Codex can check chats named in the task. Claude Code Desktop also offers session genealogy and transcript search.",
  "fresh": "The handoff works across agents. The bundled token-counter hook is for Claude Code.",
  "reroll": "In Codex, paste the copied prompt into a new chat. Claude Code Desktop can open it for you.",
  "touch-grass": "Keep-awake, notifications and automatic handoffs depend on the app."
};
const claudeDesktopOnly = new Set(["cold-case", "attic", "tidy-sessions"]);
const dlIcon = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11m0 0l-5-5m5 5l5-5M5 20h14"/></svg>';

// order of the sidebar (crews in order), then any published skill in no crew; the last skill leads back to /skills/ (Jakob, 2026-12-11)
const skillOrder = (() => {
  const live = skills.filter((o) => !o.off);
  const inCrews = siteData.crews.flatMap((c) => c.skills.map((x) => x.name)).filter((n) => live.some((o) => o.name === n));
  return [...new Set([...inCrews, ...live.map((o) => o.name)])].map((n) => live.find((o) => o.name === n));
})();
// end of a skill page: only one row, the previous skill on the left and the next one on the right, no big next card and no
// "All skills" link; the last skill leads back to /skills/ (Jakob, 2026-12-11)
function nextSkillHtml(s) {
  const i = skillOrder.findIndex((o) => o.name === s.name);
  const name = (o) => "/" + o.name + (o.wip ? " (WIP)" : "");
  const prev = i > 0 ? `<a href="/skills/${skillOrder[i - 1].name}/" title="${esc(skillOrder[i - 1].sum)}">&larr; ${name(skillOrder[i - 1])}</a>` : "<span></span>";
  const next = i >= 0 && i < skillOrder.length - 1 ? `<a href="/skills/${skillOrder[i + 1].name}/" title="${esc(skillOrder[i + 1].sum)}">${name(skillOrder[i + 1])} &rarr;</a>` : `<a href="/skills/">All skills &rarr;</a>`;
  return `<nav class="nextcase" id="next-skill" aria-label="Previous and next skill"><p class="nc-row">${prev}${next}</p></nav>`;
}
// byline under the summary, like on the Cases: name copies the mail address, date = when the original skill was made
// (Jakob, 2026-12-11). The byline reads "Jakob Christensen · Created: <date> · Updated: <date>", the update date being the last
// change of the published SKILL.md; there is no Updated line at the end of the page any more (Jakob, 2026-12-11).
const MAIL = '<a class="mail-copy" href="mailto:jak.christensen@gmail.com" title="jak.christensen@gmail.com" data-mail="jak.christensen@gmail.com">Jakob Christensen</a>';
// Creation dates: the earliest of the first commit of the skill in this repo (public/agent-skills/<name> or skill-drafts/<name>)
// and the birth date of its original folder in ~/.claude/skills, read once on 2026-12-11 and frozen here so the build does not
// depend on one machine. A skill missing here falls back to its first commit in this repo.
const CREATED = {
  "am-i-done": "2026-11-25", "attic": "2026-11-26", "blindfold": "2026-11-23", "cheap-agents": "2026-11-24", "chop-shop": "2026-12-02",
  "cleanup-crew": "2026-11-29", "cold-case": "2026-11-27", "fingerprints": "2026-11-23", "fresh": "2026-11-22", "kiln": "2026-12-08",
  "lanes": "2026-11-23", "lie-detector": "2026-11-25", "lost-and-found": "2026-12-07", "measure-ui": "2026-11-23", "media-review": "2026-11-23",
  "mission-brief": "2026-12-03", "morning-paper": "2026-12-01", "nothing-lost": "2026-11-23", "now-and-then": "2026-11-24", "reroll": "2026-11-23",
  "sprite-shop": "2026-12-07", "stamped": "2026-11-26", "strays": "2026-11-23", "sweep": "2026-11-24", "tidy-sessions": "2026-11-23",
  "tidy-worktrees": "2026-11-24", "touch-grass": "2026-11-25", "unrobot": "2026-11-23", "workaround": "2026-11-09",
};
const git = (args) => { try { return execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim(); } catch { return ""; } };
// last change: git commit date; an uncommitted change or a skill without history counts as today, so a build before the commit stays current
function skillUpdated(name) {
  const rel = `public/agent-skills/${name}/SKILL.md`;
  if (!fs.existsSync(path.join(root, rel)) || git(["status", "--porcelain", "--", rel])) return today;
  return git(["log", "-1", "--format=%cs", "--", rel]) || today;
}
function skillCreated(name) {
  if (CREATED[name]) return CREATED[name];
  const first = git(["log", "--format=%cs", "--", `public/agent-skills/${name}`, `skill-drafts/${name}`]).split("\n").filter(Boolean).pop();
  return first || skillUpdated(name);
}
const bylineHtml = (name) => { const c = skillCreated(name), u = skillUpdated(name); return `<p class="byline"><span><b>Author</b>${MAIL}</span><span><b>Created</b><time datetime="${c}">${c}</time></span><span><b>Updated</b><time datetime="${u}">${u}</time></span>${assigned(name)}</p>`; };
// Fact sheet under the skill text (Jakob, 2026-12-11): rows come from tools/skill-facts/<name>.json, [[label, html], ...].
// A row appears only when it is a checked fact about the skill files; a skill without a file gets no sheet.
// Skills that are easy to mix up get a last Fact sheet row "Neighbour" with the difference (variant A3, Jakob 2026-12-12).
// Why: readers could not tell /attic from /tidy-sessions or /fresh from /now-and-then. Only pairs that really overlap get a row.
const nbLink = (n) => `<a href="/skills/${n}/">/${n}</a>`;
const NEIGHBOURS = {
  "attic": `${nbLink("tidy-sessions")} decides by itself which chats are finished. This skill decides nothing and trusts only the ✓.`,
  "tidy-sessions": `${nbLink("attic")} archives only chats that already carry a ✓. This skill decides by itself which chats are finished.`,
  "am-i-done": `${nbLink("strays")} finds commits you never pushed and pushes them after your OK. This skill only reports what is open.`,
  "strays": `${nbLink("am-i-done")} checks the whole task, not only git, and only reports. This skill pushes after your OK.`,
  "fresh": `${nbLink("now-and-then")} keeps decisions and open points for every future chat. This skill hands one unfinished task to a new chat.`,
  "now-and-then": `${nbLink("fresh")} hands one unfinished task to a new chat. This skill keeps decisions for every chat.`,
  "cold-case": `${nbLink("morning-paper")} shows where all your work stands after a break. This skill turns the questions your sessions wait on into clickable boxes.`,
  "morning-paper": `${nbLink("cold-case")} turns the questions your sessions wait on into clickable boxes. This skill only reports where your work stands.`,
};
function factSheet(name) {
  const f = path.join(root, "tools", "skill-facts", `${name}.json`);
  if (!fs.existsSync(f)) return "";
  const rows = JSON.parse(fs.readFileSync(f, "utf8"));
  if (!rows.length) return "";
  const nb = NEIGHBOURS[name] ? `\n      <dt class="fact-nb">Neighbour</dt><dd>${NEIGHBOURS[name]}</dd>` : "";
  return `<section class="fact-sheet" aria-labelledby="fact-h"><h2 id="fact-h">Fact sheet</h2>\n    <dl class="fact-list">\n      ${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${v}</dd>`).join("\n      ")}${nb}\n    </dl></section>`;
}
for (const s of skills) {
  const url = `${ORIGIN}/skills/${s.name}/`;
  const title = `/${s.name} - skill for coding agents | Jakob Christensen`;
  const desc = metaDesc(s.sum);
  const full = frontDesc(s.name);
  const dlPath = s.dl.startsWith("agent-skills/") ? s.dl : "agent-skills/" + s.dl;
  const ld = {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: `/${s.name}`,
    description: s.sum,
    url,
    codeRepository: `${ORIGIN}/agent-skills/${s.name}/SKILL.md`,
    programmingLanguage: "Markdown",
    license: "https://opensource.org/license/mit",
    author: { "@type": "Person", name: "Jakob Christensen", url: ORIGIN + "/" },
  };
  const player = pageText(s).some(l => l.includes("<video ")) ? `
  <script src="/skills/player.js" defer></script>
  <style>
    .shot video{display:block;width:100%;height:auto;border-radius:8px;cursor:pointer;background:#121110;aspect-ratio:16/9}
    .clip-stage{position:relative;overflow:hidden}
    /* Trim empty canvas equally. Two clips slide closer to the edge. */
    .clip-stage video{transform:scale(var(--clip-scale,1.098));transition:filter .25s ease}
    .clip-stage video[poster*="/tidy-sessions/"]{transform:scale(var(--clip-scale,1.06))}
    .clip-stage video[poster*="/mission-brief/"]{transform:scale(var(--clip-scale,1.08))}
    html[data-theme="light"] .clip-stage{--clip-scale:1;border-radius:12px;background:#121110}
    .clip-preview video{filter:blur(clamp(3px,.36vw,5px)) brightness(.7) saturate(.6)}
    /* Calmer preview (Jakob, 2026-12-12, mockup idea 8): the still is dimmed and the bar shows on hover or focus until the clip plays. */
    .clip-player:hover .clip-preview video,.clip-player:focus-within .clip-preview video{filter:blur(clamp(3px,.36vw,5px))}
    .clip-player:has(.clip-preview) .clip-bar{opacity:.4;transition:opacity .25s ease}
    /* Before and after the clip starts, the bar stays quiet and turns fully opaque only while the pointer is on the bar itself, never on hover over the video (Jakob, 2026-12-13). */
    .clip-player:not(:has(.clip-preview)) .clip-bar{opacity:.4;transition:opacity .25s ease}
    .clip-player .clip-bar:hover,.clip-player .clip-bar:has(:focus-visible){opacity:1}
    @media(hover:none){.clip-player .clip-bar,.clip-player:has(.clip-preview) .clip-bar{opacity:1}}
    @media(prefers-reduced-motion:reduce){.clip-bar{transition:none}}
    .clip-start{position:absolute;inset:0;margin:auto;transform:translateY(6%);width:clamp(64px,10%,88px);aspect-ratio:1;height:auto;align-self:center;border-radius:50%;border:1px solid #efc47799;background:#171411dc;color:#efc477;box-shadow:0 4px 24px #0006;cursor:pointer;display:grid;place-items:center}
    .clip-start::before{content:"";width:31%;height:34%;margin-left:7%;background:currentColor;clip-path:polygon(0 0,100% 50%,0 100%)}
    .clip-start:hover,.clip-start:focus-visible{border-color:currentColor;background:#29231d}
    @media(prefers-reduced-motion:reduce){.clip-stage video{transition:none}}
    .clip-player:fullscreen{display:flex;flex-direction:column;background:#121110}
    .clip-player:fullscreen .clip-stage{flex:1;min-height:0}
    .clip-player:fullscreen .clip-stage video{height:100%;object-fit:contain;transform:none}
    .clip-bar svg{display:block;margin:auto}
    .clip-bar{display:flex;align-items:center;gap:.6rem;font:14px monospace;white-space:nowrap}
    .clip-bar button{width:50px;height:50px;border:none;background:none;color:inherit;cursor:pointer;font-size:17px}
    .clip-bar input{flex:1;min-width:0;height:44px;accent-color:var(--accent);cursor:pointer}
    .clip-bar button:hover{color:var(--accent)}
  </style>` : "";
  const page = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <script src="/a11y.js"></script>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${url}">
  <meta name="color-scheme" content="dark">
  <meta name="theme-color" content="#121110">
  <meta property="og:type" content="article">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:image" content="${ORIGIN}/${ogManifest["skills-" + s.name] ? "og/" + ogManifest["skills-" + s.name] : "og.png"}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(title)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${ORIGIN}/${ogManifest["skills-" + s.name] ? "og/" + ogManifest["skills-" + s.name] : "og.png"}">
  <link rel="icon" href="/favicon_v4.ico" sizes="32x32">
  <link rel="icon" type="image/png" sizes="192x192" href="/icon-192_v4.png">
  <link rel="apple-touch-icon" href="/apple-touch-icon_v4.png">
  <script type="application/ld+json">${JSON.stringify(ld)}</script>${player}
  <style>
${css}
    ${SOFT}
${navCss}
${caseNavCss}
${nextCardCss}
${siteSkillDetailCss}
  </style>
</head>
<body>
  ${navHtml({ on: "Skills", label: "Skills and site", bar: `<span>/${esc(s.name)}</span>`, body: skillSideBody(siteData, s.name), toggle: "All skills" })}<div class="shell"><div class="layout-nav">
  <main>
    <h1 id="top">/${esc(s.name)}${s.wip ? ' <span class="wip">(WIP)</span>' : ""}</h1>
    <p class="sum">${esc(s.sum)}</p>
    ${bylineHtml(s.name)}
    <p class="dl" id="download">
      <a class="btn" href="/${dlPath}" download>${dlIcon} Download ${s.dl.endsWith(".zip") ? "ZIP" : "SKILL.md"}</a>
      <a href="/agent-skills/${s.name}/SKILL.md">Read SKILL.md</a>
      <a href="${GITHUB}/plugins/${s.name}/skills/${s.name}" target="_blank" rel="noopener">GitHub Source</a>
    </p>
    ${textWithChain(s).join("\n    ")}
    <h2 id="when-the-agent-uses-it">When the agent uses it</h2>
    ${whenParas(full).map(p => `<p>${esc(p).replace(/`([^`]+)`/g, "<code>$1</code>")}</p>`).join("\n    ")}
    <h2 id="install">Install</h2>
    ${s.name === "badge" ? '<p>Save the download as <code>~/.agents/skills/badge/SKILL.md</code> and run <code>$badge</code> in the Codex app. To run it at the first clear task in each new project chat, accept the optional line for <code>AGENTS.md</code>. You can remove that line at any time.</p>' : `<p>Download the skill, drag it into a supported app and write "Install this skill."${claudeDesktopOnly.has(s.name) ? "" : ` For agents that support this skill, you can also install it manually. In Codex or Gemini CLI, copy the skill folder into <code>~/.agents/skills</code>. In Antigravity, use <code>~/.gemini/config/skills</code>. Restart the app if the skill does not show up.`}</p>${installNotes[s.name] ? `<p>${esc(installNotes[s.name])}</p>` : ""}`}
    ${flowFigures(s).join("\n    ")}
    ${factSheet(s.name)}
    ${nextSkillHtml(s)}
  </main>
  <footer>&copy; 2026 <a class="mail-copy" href="mailto:jak.christensen@gmail.com" title="jak.christensen@gmail.com" data-mail="jak.christensen@gmail.com">Jakob Christensen</a> &middot; <a href="/legal/">Imprint &amp; Privacy</a></footer>
  </div></div></div>
${pageText(s).some((l) => l.includes('class="term"')) ? '  <script src="/case-files/terms.js" defer></script>\n' : ""}  <script>
  (function () {
    var imgs = document.querySelectorAll("main img");
    if (!imgs.length) return;
    var box = null, last = null;
    function close() {
      if (!box) return;
      document.removeEventListener("keydown", key, true);
      box.remove(); box = null;
      if (last) last.focus();
    }
    function key(e) {
      if (e.key === "Escape") { e.preventDefault(); close(); }
      else if (e.key === "Tab") { e.preventDefault(); box.querySelector("button").focus(); }
    }
    function open(img) {
      last = img;
      box = document.createElement("div");
      box.className = "lb"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", img.alt || "Image");
      var big = document.createElement("img"); big.src = img.currentSrc || img.src; big.alt = img.alt;
      var x = document.createElement("button"); x.type = "button"; x.setAttribute("aria-label", "Close image"); x.title = "Close (Esc)"; x.textContent = "×";
      // narrow screens: a wide diagram keeps a readable height and scrolls sideways (mobile pass 2026-12-11)
      if (matchMedia("(max-width: 40rem)").matches && img.naturalWidth > 1.6 * img.naturalHeight) { box.classList.add("is-wide"); big.style.setProperty("--nh", img.naturalHeight + "px"); }
      box.appendChild(big); box.appendChild(x);
      box.addEventListener("click", close);
      document.body.appendChild(box);
      document.addEventListener("keydown", key, true);
      x.focus();
    }
    imgs.forEach(function (img) {
      img.tabIndex = 0; img.setAttribute("role", "button");
      img.setAttribute("aria-label", "Enlarge image: " + (img.alt || ""));
      img.addEventListener("click", function () { open(img); });
      img.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(img); } });
    });
  })();
  </script>
<script src="/mail-copy.js" defer></script>
${caseNavJs}
</body>
</html>
`;
  out(path.join(pub, "skills", s.name, "index.html"), decoratePage(page, home, { skill: s.name }));
}

// /skills/ and /projects/ (Jakob, 2026-12-11): same sidebar, no reading line, content read from the homepage
function sitePage({ path: pth, title, desc, label, on, body, main }) {
  const url = ORIGIN + pth;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <script src="/a11y.js"></script>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${url}">
  <meta name="color-scheme" content="dark">
  <meta name="theme-color" content="#121110">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:image" content="${ORIGIN}/og.png">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/favicon_v4.ico" sizes="32x32">
  <link rel="icon" type="image/png" sizes="192x192" href="/icon-192_v4.png">
  <link rel="apple-touch-icon" href="/apple-touch-icon_v4.png">
  <style>
${css}
    ${SOFT}
${navCss}
${caseNavCss}
${siteIndexCss}
  </style>
</head>
<body>
  ${navHtml({ on, label, bar: `<span>${on}</span>`, body, toggle: label })}<div class="shell"><div class="layout-nav">
  <main>
    ${main}
  </main>
  <footer>&copy; 2026 <a class="mail-copy" href="mailto:jak.christensen@gmail.com" title="jak.christensen@gmail.com" data-mail="jak.christensen@gmail.com">Jakob Christensen</a> &middot; <a href="/legal/">Imprint &amp; Privacy</a></footer>
  </div></div></div>
<script src="/mail-copy.js" defer></script>
${caseNavJs}
${on === "Skills" ? sitePagesJs : ""}
</body>
</html>
`;
}
out(path.join(pub, "skills", "index.html"), decoratePage(sitePage({ path: "/skills/", title: "Free skills for coding agents, by crew and toolkit | Jakob Christensen", desc: "Free skills for coding agents sorted by job (Handlers, Fixers, Cleaners, Detectives), plus toolkits that bundle them.", label: "Skills", on: "Skills", body: skillSideBody(siteData, ""), main: skillsMain(siteData) }), home, { skill: "index" }));
out(path.join(pub, "projects", "index.html"), decoratePage(sitePage({ path: "/projects/", title: "Projects: tools, guides and creative work | Jakob Christensen", desc: "Tools, guides and creative work by Jakob Christensen.", label: "Projects", on: "Projects", body: projectsSideBody(siteData), main: projectsMain(siteData) }), home, { skill: "index" }));

// Homepage: add an "Open page" link to every card (once).
let added = 0;
for (const s of skills) {
  if (home.includes(`href="skills/${s.name}/"`)) continue;
  const link = `<p class="skill-desc skill-more"><a href="skills/${s.name}/" aria-label="Open the page for /${s.name}">Full Skill Page →</a></p>`;
  const re = new RegExp(`(<h4>(?:<span class="fav [^>]*></span>)*/${s.name}</h4>[\\s\\S]*?)(\\s*</details>)`);
  home = home.replace(re, (_, a, b) => `${a}\n              ${link}${b}`);
  added++;
}
if (added) out(path.join(pub, "index.html"), home);

// Sitemap
const urls = [{ loc: ORIGIN + "/", pri: "1.0" }, { loc: ORIGIN + "/skills/", pri: "0.9" }, { loc: ORIGIN + "/projects/", pri: "0.8" }, ...skills.filter((s) => !s.off).map((s) => ({ loc: `${ORIGIN}/skills/${s.name}/`, pri: "0.7" })), { loc: `${ORIGIN}/case-files/`, pri: "0.8" }, ...CASES.map((c) => ({ loc: `${ORIGIN}/case-files/${c.slug}/`, pri: "0.7" }))];
out(
  path.join(pub, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${today}</lastmod><priority>${u.pri}</priority></url>`).join("\n") +
    `\n</urlset>\n`
);

// llms.txt
out(
  path.join(pub, "llms.txt"),
  `# Jakob Christensen\n\n> Tools, toys and tinkering: free skills for coding agents, case studies and other tools and projects.\n\n## Agent skills\n\n` +
    skills.filter((s) => !s.off).map((s) => `- [/${s.name}](${ORIGIN}/skills/${s.name}/)${s.wip ? " (WIP)" : ""}: ${s.sum}`).join("\n") +
    `\n\n## Cases\n\n- [Cases overview](${ORIGIN}/case-files/): all cases, the rules that come back across them and the findings that contradicted my assumptions\n` +
    CASES.map((c) => `- [Case #${c.no}: ${c.title}](${ORIGIN}/case-files/${c.slug}/): ${c.sum}`).join("\n") +
    `\n\n## Overview pages\n\n- [Skills](${ORIGIN}/skills/): all skills by crew, with the toolkits that bundle them\n- [Projects](${ORIGIN}/projects/): tools, guides and creative work\n\n## Optional\n\n- [Home](${ORIGIN}/): overview of all projects\n`
);
console.log(`${skills.length} skills, homepage links added: ${added}`);

// Card text rule (CLAUDE.md, Jakob 2026-12-02): the first paragraph is bold and says what the skill
// (Since 2026-12-03 it is a full sentence with a subject, not "starts with a verb". Not checked here:
// a leading verb ("Weighs") and a plural noun ("Agents") look the same to a script.)
// does in other words than the summary line right above it; the lead (first paragraph) holds 25-50 words since 2026-12-12 (Jakob picked the short card, mockup B).
// Limits measured 2026-12-03: the live cards share at most 4 words with their summary line,
// the version that repeated it (eb9b154) shared 5-8.
const STOP = new Set("a an the and or of to in on for with it its your you that this is are be by as at from so not no".split(" "));
const keyWords = (s) => new Set((strip(s).toLowerCase().match(/[a-z0-9]+/g) || []).filter((w) => w.length > 2 && !STOP.has(w)));
function cardProblems(s) {
  const p = [];
  const first = s.descs[0] || "";
  if (!first.startsWith("<strong>")) p.push("first paragraph is not bold");
  if (/^this skill/i.test(strip(first))) p.push('first paragraph starts with "This skill"');
  const sum = keyWords(s.sum);
  const shared = [...keyWords(first)].filter((w) => sum.has(w));
  if (shared.length >= 5) p.push(`first paragraph repeats the summary line (${shared.join(", ")})`);
  const words = (strip(first).match(/[A-Za-z0-9][^\s]*/g) || []).length;
  if (words < 25 || words > 50) p.push(`${words} words, allowed 25-50`);
  return p.map((x) => `  /${s.name}: ${x}`);
}
const cardIssues = skills.flatMap(cardProblems);
if (cardIssues.length) {
  console.log("Card text problems in public/index.html:\n" + cardIssues.join("\n"));
  process.exitCode = 1;
}
if (CHECK) {
  if (stale.length) {
    console.log("Stale output, run: node tools/build_skill_pages.mjs\n" + stale.map((f) => "  " + f).join("\n"));
    process.exit(1);
  }
  console.log("Build output is up to date.");
}
