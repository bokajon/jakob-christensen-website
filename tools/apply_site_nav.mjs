// Puts the homepage card width (tools/site_nav.mjs) into the Case Files and the Case Files overview (public/case-files/index.html) and removes the old right-hand navigation, idempotent.
// node tools/apply_site_nav.mjs          writes the pages
// node tools/apply_site_nav.mjs --check  writes nothing, exit 1 when a page is out of date
import fs from "node:fs";
import path from "node:path";
import { navCss } from "./site_nav.mjs";
import { caseNavHtml, caseNavCss, caseNavJs, nextCardHtml, nextCardCss, caseNeighbours } from "./case_nav.mjs";
import { undecorate, decoratePage } from "./casebook.mjs";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const CHECK = process.argv.includes("--check");
// null stands for the overview page public/case-files/index.html (no case is current there)
const slugs = [null, "a-study-in-tokens", "rules-for-faster-sessions", "finish-sessions-cleanly", "keep-many-sessions-stable", "the-adventure-of-the-empty-context", "choose-the-smaller-model-first", "price-every-line-of-your-rules", "run-claude-code-and-codex-side-by-side", "keep-an-agent-from-stopping-too-early", "write-corrections-down-once"];
function strip(s, a, b) {
  const A = "<!--" + a + "-->", B = "<!--" + b + "-->";
  for (let i = s.indexOf(A); i >= 0; i = s.indexOf(A)) {
    const j = s.indexOf(B, i);
    if (j < 0) throw new Error("missing marker " + b);
    let from = i;
    while (from > 0 && /[ \t]/.test(s[from - 1])) from--;
    if (from > 0 && s[from - 1] === String.fromCharCode(10)) from--;
    s = s.slice(0, from) + s.slice(j + B.length);
  }
  return s;
}
const homeRaw = fs.readFileSync(path.join(root, "public", "index.html"), "utf8");
let stale = 0;
for (const slug of slugs) {
  const file = slug ? path.join(root, "public", "case-files", slug, "index.html") : path.join(root, "public", "case-files", "index.html");
  const raw = fs.readFileSync(file, "utf8");
  const crlf = raw.includes("\r\n");
  let s = undecorate(raw); // the Casebook view (tools/casebook.mjs) is put back at the end
  for (const [a, b] of [["site-nav-css:start", "site-nav-css:end"], ["site-nav:start", "site-nav:end"], ["site-nav-end:start", "site-nav-end:end"], ["site-nav-js:start", "site-nav-js:end"]]) s = strip(s, a, b);
  // an earlier run wrapped <main> and the footer: unwrap first so the result is the same on every run
  s = s.replace('<div class="shell"><div class="layout-nav">', "").replace(/\n[ \t]*<\/div><\/div>(?=\n[ \t]*<script>)/, "");
  s = s.replace("</head>", `<!--site-nav-css:start-->\n  <style>\n${navCss}\n${caseNavCss}\n${nextCardCss}\n  </style>\n<!--site-nav-css:end-->\n</head>`);
  s = s.replace(/<body>\n\s*<main>/, () => `<body>\n  <!--site-nav:start-->${caseNavHtml(slug)}<div class="shell"><div class="layout-nav">\n  <!--site-nav:end-->\n  <main>`);
  s = s.replace(/(<footer>[^\n]*<\/footer>)/, (m) => `${m}\n  <!--site-nav-end:start--></div></div></div><!--site-nav-end:end-->`).replace(/<\/body>/, () => `<!--site-nav-js:start-->\n${caseNavJs}\n<!--site-nav-js:end-->\n</body>`);
  // end of the article: the next case card replaces the old list of other cases (the sidebar carries the list)
  if (slug) {
    const block = `<!--next-card:start-->${nextCardHtml({ kind: "case", ...caseNeighbours(slug), all: ["All cases", "/case-files/"] })}<!--next-card:end-->`;
    const before = s;
    s = s.replace(/<!--next-card:start-->[\s\S]*?<!--next-card:end-->|<nav class="others"[\s\S]*?<\/nav>/, () => block);
    if (s === before && !s.includes(block)) throw new Error("no place for the next card in " + slug);
  }
  s = decoratePage(s, homeRaw, slug ? { caseSlug: slug } : {});
  const out = crlf ? s.replace(/\n/g, "\r\n") : s;
  if (out !== raw) { stale++; if (!CHECK) fs.writeFileSync(file, out); }
}
if (CHECK && stale) { console.error(`${stale} Case File page(s) out of date: run node tools/apply_site_nav.mjs`); process.exit(1); }
console.log(CHECK ? "case pages up to date" : `case pages written (${stale} changed)`);
