// Turns the published skills of the website into a Claude Code plugin marketplace repo.
// Run from the repo root: node tools/build_marketplace.mjs [--out <dir>]   (default D:/Projects/agent-skills)
// node tools/build_marketplace.mjs --check  changes nothing, lists differences, exit 1 if the output differs from a build.
// A skill is published when public/agent-skills/<name>/SKILL.md exists and public/index.html has a skill card for it
// (the same card pattern as tools/build_skill_pages.mjs, so "card is-soon" blocks never count).
// Output: .claude-plugin/marketplace.json, plugins/<name>/.claude-plugin/plugin.json, plugins/<name>/skills/<name>/ (byte copy),
// README.md and LICENSE. No version field anywhere, so the commit SHA is the version.
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const CHECK = args.includes("--check");
const oi = args.indexOf("--out");
const OUT = path.resolve(oi >= 0 && args[oi + 1] ? args[oi + 1] : "D:/Projects/agent-skills");
const root = process.cwd();
const ORIGIN = "https://jakobchristensen.com";
const MARKET = "jakob-christensen";

const unesc = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const strip = (s) => unesc(s.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();
const json = (o) => Buffer.from(JSON.stringify(o, null, 2) + "\n");

const home = fs.readFileSync(path.join(root, "public", "index.html"), "utf8");
const cardRe = /<li>\s*<details(?: id="[^"]*")?(?: class="skill-off"[^>]*)?>\s*<summary class="skill-head">\s*<h4>(?:<span class="fav [^>]*><\/span>)?\/([a-z0-9-]+)<\/h4>\s*(<span class="wip"[^>]*>WIP<\/span>)?\s*<a class="download" href="([^"]+)"[\s\S]*?<span class="skill-sum">([\s\S]*?)<\/span>\s*<\/summary>/g;
const cards = new Map();
for (let m; (m = cardRe.exec(home)); ) cards.set(m[1], strip(m[4].replace(/<span class="crew-pill">[^<]*<\/span>/, "")) + (m[2] ? " (WIP)" : ""));

const srcRoot = path.join(root, "public", "agent-skills");
const names = [...cards.keys()].filter((n) => fs.existsSync(path.join(srcRoot, n, "SKILL.md"))).sort();
if (!names.length) throw new Error("no published skills found");

function listFiles(dir, base = "") {
  const res = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    const rel = base ? base + "/" + e.name : e.name;
    if (e.isDirectory()) res.push(...listFiles(path.join(dir, e.name), rel));
    else res.push(rel);
  }
  return res;
}
// A double-quoted YAML value keeps \" and \\ escapes, an unquoted or single-quoted one is taken as is.
function unquoteYaml(v) {
  v = v.trim();
  if (v.length > 1 && v.startsWith('"') && v.endsWith('"')) return v.slice(1, -1).replace(/\\(["\\])/g, "$1");
  return v.replace(/^'|'$/g, "");
}
function frontDesc(name) {
  const t = fs.readFileSync(path.join(srcRoot, name, "SKILL.md"), "utf8").replace(/\r\n/g, "\n");
  const d = t.match(/^description:\s*(.+)$/m);
  if (!d) throw new Error(`no description in ${name}/SKILL.md`);
  return unquoteYaml(d[1]);
}

// Expected output: relative path (forward slashes) -> Buffer
const exp = new Map();
exp.set(".claude-plugin/marketplace.json", json({
  name: MARKET,
  owner: { name: "Jakob Christensen", url: ORIGIN },
  description: "Free skills for coding agents by Jakob Christensen, one plugin per skill.",
  plugins: names.map((n) => ({ name: n, source: `./plugins/${n}`, description: frontDesc(n), homepage: `${ORIGIN}/skills/${n}/` })),
}));
for (const n of names) {
  exp.set(`plugins/${n}/.claude-plugin/plugin.json`, json({
    name: n,
    description: frontDesc(n),
    author: { name: "Jakob Christensen", url: ORIGIN },
    homepage: `${ORIGIN}/skills/${n}/`,
    license: "MIT",
  }));
  for (const f of listFiles(path.join(srcRoot, n))) exp.set(`plugins/${n}/skills/${n}/${f}`, fs.readFileSync(path.join(srcRoot, n, f)));
}
// Problem-first groups. Members come from the Toolkits of public/index.html (same data as tools/check_kits.mjs),
// the headings and problem texts are written here per Toolkit id. /media-review sits in Evidence and in the 3D Toolkit, the README lists it once, under the first group that holds it.
const kitMembers = new Map();
for (const m of home.matchAll(/<div class="kit-panel" id="kit-([a-z0-9-]+)"[\s\S]*?<ul class="kit-members">([\s\S]*?)<\/ul>/g)) {
  if (!kitMembers.has(m[1])) kitMembers.set(m[1], [...m[2].matchAll(/data-skill="([a-z0-9-]+)"/g)].map((x) => x[1]));
}
const groupText = [
  ["opened", "You start a work day and no longer know where everything stands",
    "After a few days of parallel sessions it is hard to say which project is waiting on you, what was decided, or where that one question went. These skills give you the overview again and let you queue small tasks."],
  ["investigation", "Several agents work at once and get in each other's way",
    "Parallel sessions can overwrite each other's work, a blocker can stall a run, and the wrong model can burn your budget on a simple job. These skills keep sessions apart and help when an agent is stuck or you are away."],
  ["evidence", "You want to share something and need to know the claims hold up",
    "Agents say that numbers are measured, that layouts fit and that nothing got lost, and they are often wrong. These skills check claims, media, prompts and private content before anything leaves your machine."],
  ["closed", "You close a chat and are not sure the work is really finished",
    "Forgotten commits, unpushed branches and half-done follow-ups hide behind a chat that looks complete. These skills check the state and hand the rest over to a fresh session."],
  ["storage", "Old sessions, worktrees and files pile up and eat your disk",
    "Every finished chat and every merged copy of a project stays behind until someone cleans up. These skills archive, remove and free space without touching work that is still open."],
  ["3d", "You need game props or 3D models and have no artist to make, cut and check them",
    "An AI generated model is usually one single mesh, and painting, modelling and cutting a batch of props by hand takes days. These skills build ten props from one word, cut a model into named parts with pivots, bake it into pixel sprites for a 2D game and check the result before you spend more on it."],
];
const kitFor = new Map(kitMembers);
// attic, tidy-sessions and tidy-worktrees are no longer chips of the Clear Desk Toolkit (they sit inside /cleanup-crew, Jakob 2026-12-07), but the README still lists them with the other clean-up skills.
const insideCrew = ["attic", "tidy-sessions", "tidy-worktrees"];
kitFor.set("storage", kitMembers.get("storage").flatMap((n) => (n === "cleanup-crew" ? [n, ...insideCrew] : [n])));
// unrobot and sweep are greyed out on the homepage and out of every Toolkit for now (Jakob, 2026-12-09), but the marketplace keeps them in their old README group.
kitFor.set("evidence", [...kitFor.get("evidence"), "unrobot"]);
kitFor.set("storage", [...kitFor.get("storage"), "sweep"]);
for (const id of kitMembers.keys()) if (!groupText.some((g) => g[0] === id)) throw new Error(`Toolkit "${id}" has no problem text in build_marketplace.mjs`);
const placed = [];
const groups = groupText.map(([id, title, text]) => {
  const list = (kitFor.get(id) || []).filter((n) => names.includes(n) && !placed.includes(n));
  placed.push(...list);
  const lines = list.map((n) => `- [\`${n}\`](${ORIGIN}/skills/${n}/) - ${cards.get(n)}`).join("\n");
  return list.length ? `### ${title}\n\n${text}\n\n${lines}` : "";
}).filter(Boolean).join("\n\n");
const dup = placed.filter((n, i) => placed.indexOf(n) !== i);
const missing = names.filter((n) => !placed.includes(n));
if (dup.length || missing.length) throw new Error(`README groups must list every skill exactly once. Twice: ${dup.join(", ") || "none"}. Missing: ${missing.join(", ") || "none"}`);
exp.set("README.md", Buffer.from(`# Agent skills by Jakob Christensen

${names.length} free skills for people who run several coding agent sessions at once and want them to stay fast, apart and honest. Every skill comes from a problem I ran into in my own daily work with coding agents. More at ${ORIGIN}.

## Install

Each skill is its own plugin, so you install only the ones you want. Badge needs native Codex app tools to change titles. In other tools it can only suggest titles.

### Claude Code

\`\`\`
/plugin marketplace add bokajon/skills
/plugin install <skill>@${MARKET}
\`\`\`

### Codex, Gemini CLI and Antigravity

These agents do not read this marketplace. Every skill folder under \`plugins/<skill>/skills/<skill>/\` is a plain skill folder with a \`SKILL.md\`. In Codex or Gemini CLI, copy the folder into \`~/.agents/skills/\`. In Antigravity, copy it into \`~/.gemini/config/skills/\`. Restart the app if the skill does not show up. Skills marked "for Claude Code Desktop" on ${ORIGIN} need that app's session tools and are not checked in Codex, Gemini CLI or Antigravity.

### Any other agent

\`\`\`
npx skills@latest add bokajon/skills
\`\`\`

The command lists the skills and lets you pick the ones to install for your agent.

## Skills by the problem they solve

${groups}

## Evidence

The Case Files on ${ORIGIN}/#cases describe problems from my own sessions, with measured numbers and the rules that fixed them, for example how to reduce agent usage, how to keep parallel sessions stable and when to start a fresh chat.

## License

All skills are MIT licensed. This repo is generated from the skill files published on ${ORIGIN}, so please do not edit it by hand.
`));
// Keeps LF in every checkout (skill files are byte copies, so git must not convert them on Windows).
exp.set(".gitattributes", Buffer.from("* -text\n"));
const licFile =path.join(OUT, "LICENSE");
const oldLic = fs.existsSync(licFile) ? fs.readFileSync(licFile, "utf8").match(/Copyright \(c\) (\d{4})/) : null;
const year = oldLic ? oldLic[1] : String(new Date().getFullYear());
exp.set("LICENSE", Buffer.from(`MIT License

Copyright (c) ${year} Jakob Christensen

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`));

console.log(`${names.length} skills: ${names.join(", ")}`);

function actualFiles() {
  const res = [];
  const walk = (dir, base) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!base && e.name === ".git") continue;
      const rel = base ? base + "/" + e.name : e.name;
      if (e.isDirectory()) walk(path.join(dir, e.name), rel);
      else res.push(rel);
    }
  };
  walk(OUT, "");
  return res.sort();
}

if (CHECK) {
  if (!fs.existsSync(OUT)) {
    console.warn(`warning: output folder ${OUT} does not exist, nothing to check`);
    process.exit(0);
  }
  const act = new Set(actualFiles());
  const diffs = [];
  for (const [rel, buf] of exp) {
    if (!act.has(rel)) diffs.push(`missing: ${rel}`);
    else if (!fs.readFileSync(path.join(OUT, rel)).equals(buf)) diffs.push(`different: ${rel}`);
  }
  for (const rel of act) if (!exp.has(rel)) diffs.push(`extra: ${rel}`);
  if (diffs.length) {
    console.error(`${OUT} differs from a build:\n` + diffs.join("\n"));
    process.exit(1);
  }
  console.log(`${OUT} matches a build`);
  process.exit(0);
}

fs.mkdirSync(OUT, { recursive: true });
if (fs.existsSync(path.join(OUT, "plugins"))) {
  for (const rel of actualFiles()) if (rel.startsWith("plugins/") && !exp.has(rel)) fs.rmSync(path.join(OUT, rel));
  const prune = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) if (e.isDirectory()) prune(path.join(dir, e.name));
    if (dir !== OUT && !fs.readdirSync(dir).length) fs.rmdirSync(dir);
  };
  prune(path.join(OUT, "plugins"));
}
for (const [rel, buf] of exp) {
  const f = path.join(OUT, rel);
  if (fs.existsSync(f) && fs.readFileSync(f).equals(buf)) continue;
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, buf);
}
console.log(`built ${exp.size} files in ${OUT}`);
