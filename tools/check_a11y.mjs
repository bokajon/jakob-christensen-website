// Every site page loads the accessibility settings (public/a11y.js) exactly once, right after <meta charset>, so a choice made in the
// accessibility menu (homepage, right of "Contact me") follows the reader to every page and is applied before the page paints (Jakob, 2026-12-12).
// Build output of other repos is skipped. Usage: node tools/check_a11y.mjs
import fs from "node:fs";
import path from "node:path";
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const SKIP = new Set(["niagara-workshop", "niagara-tutor-ui", "students-on-the-loose", "art", "little-lights", "tinkerlodge", "agent-skills", "project-links"]);
const files = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (SKIP.has(e.name)) continue; const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name.endsWith(".html")) files.push(p); } })(path.join(ROOT, "public"));
const fails = [];
for (const f of files) {
  const s = fs.readFileSync(f, "utf8"), rel = path.relative(ROOT, f).replace(/\\/g, "/");
  const n = s.split('<script src="/a11y.js"></script>').length - 1;
  if (n !== 1) { fails.push(`${rel}: a11y.js ${n} times (want 1)`); continue; }
  if (!/<meta charset=[^>]*>\s*<script src="\/a11y\.js"><\/script>/i.test(s)) fails.push(`${rel}: a11y.js not right after <meta charset>`);
}
if (!fs.existsSync(path.join(ROOT, "public", "a11y.js"))) fails.push("public/a11y.js missing");
if (fails.length) { console.error(`accessibility script missing or misplaced (${fails.length}):\n` + fails.join("\n")); process.exit(1); }
console.log(`a11y.js on all ${files.length} pages`);
