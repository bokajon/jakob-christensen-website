// Puts the Casebook view (tools/casebook.mjs) into the homepage and the four Case Files, idempotent.
// The skill pages get it from tools/build_skill_pages.mjs.
// node tools/apply_casebook.mjs          writes the pages
// node tools/apply_casebook.mjs --check  writes nothing, exit 1 when a page is out of date
// To change the Toolkits, Cases or Projects of the homepage: edit the markup inside <template id="cb-piece"> (Toolkits), <template id="cb-piece2"> (Reading and Cases) / <template id="cb-proj">
// in public/index.html (it is the classic view's original), then run this script, which rebuilds the side section from it.
import fs from "node:fs";
import path from "node:path";
import { decorateHome, decoratePage } from "./casebook.mjs";

const root = process.cwd();
const CHECK = process.argv.includes("--check");
const slugs = ["a-study-in-tokens", "rules-for-faster-sessions", "finish-sessions-cleanly", "keep-many-sessions-stable", "the-adventure-of-the-empty-context", "choose-the-smaller-model-first", "price-every-line-of-your-rules", "run-claude-code-and-codex-side-by-side", "keep-an-agent-from-stopping-too-early", "write-corrections-down-once"];
const read = (f) => fs.readFileSync(f, "utf8");
const homeFile = path.join(root, "public", "index.html");
const homeRaw = read(homeFile);
let stale = 0;
function put(file, raw, next) {
  const out = raw.includes("\r\n") ? next.replace(/\n/g, "\r\n") : next;
  if (out !== raw) {
    stale++;
    if (!CHECK) fs.writeFileSync(file, out);
  }
}
put(homeFile, homeRaw, decorateHome(homeRaw));
for (const slug of slugs) {
  const file = path.join(root, "public", "case-files", slug, "index.html");
  put(file, read(file), decoratePage(read(file), homeRaw, { caseSlug: slug }));
}
if (CHECK && stale) {
  console.error(`${stale} page(s) out of date: run node tools/apply_casebook.mjs`);
  process.exit(1);
}
console.log(CHECK ? "casebook pages up to date" : `casebook pages written (${stale} changed)`);
