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
import path from "node:path";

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

const cardRe = /<li>\s*<details(?: id="[^"]*")?>\s*<summary class="skill-head">\s*<h4>(?:<span class="fav [^>]*><\/span>)?\/([a-z0-9-]+)<\/h4>\s*<a class="download" href="([^"]+)"[\s\S]*?<span class="skill-sum">([\s\S]*?)<\/span>\s*<\/summary>([\s\S]*?)<\/details>\s*<\/li>/g;
const skills = [];
let m;
while ((m = cardRe.exec(home))) {
  const [, name, dl, sum, body] = m;
  const descs = [...body.matchAll(/<p class="skill-desc">(?!<a href="skills\/)([\s\S]*?)<\/p>(<ol class="crew-run">[\s\S]*?<\/ol>)?/g)].map((x) => {
    const run = x[2] ? [...x[2].matchAll(/<li>([\s\S]*?)<\/li>/g)].map((l) => l[1]).join(" &rarr; ") : "";
    return (x[1].trim() + (run ? " " + run : "")).trim();
  });
  skills.push({ name, dl, sum: strip(sum.replace(/<span class="crew-pill">[^<]*<\/span>/, "")), descs });
}
if (!skills.length) throw new Error("no skill cards found");

function pageText(s) {
  const f = path.join(root, "tools", "skill-pages", `${s.name}.html`);
  if (!fs.existsSync(f)) return s.descs.map((d) => `<p>${d}</p>`);
  return fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n").split("\n").map((l) => l.trim()).filter(Boolean);
}
function frontDesc(name) {
  const t = fs.readFileSync(path.join(pub, "agent-skills", name, "SKILL.md"), "utf8");
  const d = t.match(/^description:\s*(.+)$/m);
  return d ? d[1].trim().replace(/^["']|["']$/g, "") : "";
}
function metaDesc(sum) {
  const s = `${sum}. A free skill for coding agents by Jakob Christensen.`;
  return s.length > 160 ? s.slice(0, 157) + "..." : s;
}

// Guides: hand-written pages under public/case-files/. Each names the skills assigned to it,
// and those skill pages get a "Featured in" line.
const CASES = [
  { no: "001", title: "A Study in Tokens", slug: "a-study-in-tokens", sum: "7 Rules + 7 Habits to reduce Agent Usage", skills: ["cheap-agents", "fresh", "lanes", "measure-ui"] },
  { no: "002", title: "A Scandal in Slow Motion", slug: "rules-for-faster-sessions", sum: "6 Rules + 3 Habits to speed up Agent Sessions", skills: [] },
  { no: "003", title: "His Last Commit", slug: "finish-sessions-cleanly", sum: "6 Rules + 3 Habits to finish Agent Sessions cleanly", skills: ["strays", "am-i-done", "stamped", "tidy-worktrees", "lanes", "fresh", "tidy-sessions", "attic"] },
  { no: "004", title: "The Sign of the Many", slug: "keep-many-sessions-stable", sum: "8 Rules to keep parallel Agent Sessions stable", skills: ["lanes", "tidy-worktrees", "am-i-done"] },
];
const assigned = (name) =>
  CASES.filter((c) => c.skills.includes(name))
    .map((c) => `<p class="case">Featured in <a href="/case-files/${c.slug}/">Case #${c.no}: ${esc(c.title)}</a></p>`)
    .join("\n    ");

const css = fs.readFileSync(path.join(root, "tools", "skill-page.css"), "utf8");
// Same shell as the homepage (Jakob, 2026-12-07: "wieso sind es immer noch zwei komplett verschiedene seiten"): the navigation markup and its CSS come straight from public/index.html, so the two cannot drift apart.
const homeNavHtml = (home.match(/<nav class="gnav"[\s\S]*?<\/nav>/) || [""])[0];
const homeNavCss = [...home.matchAll(/^ {2}(\.layout-nav[^\n]*|\.gnav[^\n]*|\.gn-[^\n]*)$/gm)].map((x) => "  " + x[1]).join("\n");
function navFor(name) {
  let h = homeNavHtml.replace(/ data-(?:jump|spy)(?:="[^"]*")?/g, "").replace(/ data-kit="[^"]*"/g, "");
  h = h.replace(/href="#s-([a-z0-9-]+)"/g, (_, s) => `href="/skills/${s}/"`).replace(/href="#([^"]+)"/g, 'href="/#$1"');
  h = h.replace(`href="/skills/${name}/"`, `href="/skills/${name}/" class="is-here" aria-current="page"`);
  // the group of this skill starts open
  h = h.replace(new RegExp(`<a class="gn-head" (href="/#g-[a-z]+")>([A-Za-z]+)</a>(<ul>(?:(?!</ul>)[\\s\\S])*?href="/skills/${name}/")`), '<a class="gn-head is-open" $1>$2</a>$3');
  return h;
}
const navJs = `<script>
(function () {
  var heads = [].slice.call(document.querySelectorAll(".gnav a.gn-head"));
  heads.forEach(function (h) {
    h.addEventListener("click", function (e) {
      e.preventDefault();
      heads.forEach(function (o) { o.classList.toggle("is-open", o === h); });
    });
  });
})();
</script>`;
const themeToggle = (home.match(/<button class="theme-toggle"[\s\S]*?<\/button>/) || [""])[0];
const homeFooter = (home.match(/<footer>[\s\S]*?<\/footer>/) || [""])[0];
const themeJs = ["<script>", (home.match(/\(function \(\) \{\s*\/\/ Light switch[\s\S]*?\}\)\(\);/) || [""])[0], (home.match(/\(function \(\) \{\s*var a = document\.querySelector\("footer \.mail-copy"\)[\s\S]*?\}\)\(\);/) || [""])[0], "</script>"].join("\n");
const dlIcon =  '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11m0 0l-5-5m5 5l5-5M5 20h14"/></svg>';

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
  const page = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${url}">
  <meta name="color-scheme" content="dark">
  <meta name="theme-color" content="#121110">
  <script>try { if (localStorage.getItem("home-theme") === "light") document.documentElement.setAttribute("data-theme", "light"); } catch (e) {}</script>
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
  <link rel="preload" href="/fonts/plus-jakarta-sans-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/fonts/figtree-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="icon" href="/favicon.ico" sizes="32x32">
  <link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <script type="application/ld+json">${JSON.stringify(ld)}</script>
  <style>
${homeNavCss}
${css}
  </style>
</head>
<body>
  ${themeToggle}
  <div class="frame"><header class="site"><a class="site-name" href="/" style="text-decoration:none">Jakob Christensen</a><p class="subtitle">Tools, Toys &amp; Tinkering</p></header><div class="layout-nav">
  ${navFor(s.name)}
  <main class="skill-card">
    <p class="crumb"><a href="/">&larr; All skills</a></p>
    <h1>/${esc(s.name)}</h1>
    <p class="sum">${esc(s.sum)}</p>${assigned(s.name) ? "\n    " + assigned(s.name) : ""}
    ${pageText(s).join("\n    ")}
    <p class="dl">
      <a class="btn" href="/${dlPath}" download>${dlIcon} Download ${s.dl.endsWith(".zip") ? "ZIP" : "SKILL.md"}</a>
      <a href="/agent-skills/${s.name}/SKILL.md">Read SKILL.md</a>
      <a href="${GITHUB}/plugins/${s.name}/skills/${s.name}">GitHub Source</a>
    </p>
    <h2>When the agent uses it</h2>
    <p>${esc(full)}</p>
    <h2>Install</h2>
    <p>Download the skill, drag it into your AI's chat and write "Install this skill."</p>
    <nav class="more-skills" aria-label="More skills">
    <h2>More skills</h2>
    <ul class="more">
${skills.filter((o) => o.name !== s.name).map((o) => `      <li><a href="/skills/${o.name}/">/${o.name}</a> - ${esc(o.sum)}</li>`).join("\n")}
    </ul>
    </nav>
  </main>
  </div>
  ${homeFooter}
  </div>
  ${navJs}
  ${themeJs}
</body>
</html>
`;
  out(path.join(pub, "skills", s.name, "index.html"), page);
}

// Homepage: add an "Open page" link to every card (once).
let added = 0;
for (const s of skills) {
  if (home.includes(`href="skills/${s.name}/"`)) continue;
  const link = `<p class="skill-desc skill-more"><a href="skills/${s.name}/" aria-label="Open the page for /${s.name}">Full page →</a></p>`;
  const re = new RegExp(`(<h4>(?:<span class="fav [^>]*></span>)?/${s.name}</h4>[\\s\\S]*?)(\\s*</details>)`);
  home = home.replace(re, (_, a, b) => `${a}\n              ${link}${b}`);
  added++;
}
if (added) out(path.join(pub, "index.html"), home);

// Sitemap
const urls = [{ loc: ORIGIN + "/", pri: "1.0" }, ...skills.map((s) => ({ loc: `${ORIGIN}/skills/${s.name}/`, pri: "0.7" })), ...CASES.map((c) => ({ loc: `${ORIGIN}/case-files/${c.slug}/`, pri: "0.7" }))];
out(
  path.join(pub, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${today}</lastmod><priority>${u.pri}</priority></url>`).join("\n") +
    `\n</urlset>\n`
);

// llms.txt
out(
  path.join(pub, "llms.txt"),
  `# Jakob Christensen\n\n> Tools, toys and tinkering: free skills for coding agents, teaching tools for visual effects, and a game in the making.\n\n## Agent skills\n\n` +
    skills.map((s) => `- [/${s.name}](${ORIGIN}/skills/${s.name}/): ${s.sum}`).join("\n") +
    `\n\n## Cases\n\n` +
    CASES.map((c) => `- [Case #${c.no}: ${c.title}](${ORIGIN}/case-files/${c.slug}/): ${c.sum}`).join("\n") +
    `\n\n## Optional\n\n- [Home](${ORIGIN}/): overview of all projects\n`
);
console.log(`${skills.length} skills, homepage links added: ${added}`);

// Card text rule (CLAUDE.md, Jakob 2026-12-02): the first paragraph is bold and says what the skill
// (Since 2026-12-03 it is a full sentence with a subject, not "starts with a verb". Not checked here:
// a leading verb ("Weighs") and a plural noun ("Agents") look the same to a script.)
// does in other words than the summary line right above it; the card holds 45-120 words (upper limit raised from 85 on 2026-12-03, Jakob: "lieber etwas länger falls es sonst unverständlich ist").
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
  const words = (strip(s.descs.join(" ")).match(/[A-Za-z0-9][^\s]*/g) || []).length;
  if (words < 45 || words > 120) p.push(`${words} words, allowed 45-120`);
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
