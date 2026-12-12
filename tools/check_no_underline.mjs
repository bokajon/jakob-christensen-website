// No link on the site is underlined, not at rest and not on hover (Jakob, 2026-11-28, repeated 2026-12-11).
// Fails on every CSS rule that sets an underline, in tools/ sources and hand-written public/ files.
// Allowed: the dotted tooltip marker on .term and .tl (not links, a learning cue), and html.ul from public/a11y.js: "Underline all links" is a choice the reader makes in the accessibility menu (Jakob, 2026-12-12).
// Usage: node tools/check_no_underline.mjs
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
// build output of other repos or bundled third-party code: not written here
const SKIP = new Set(["node_modules", ".git", "niagara-workshop", "niagara-tutor-ui", "students-on-the-loose", "art", "little-lights", "tinkerlodge", "assets", "vendor"]);
const EXT = new Set([".html", ".css", ".js", ".mjs"]);
const ALLOW = /^\s*(\.(term|tl)\b|html\.ul\b)/;

const files = [];
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (EXT.has(path.extname(e.name)) && fs.statSync(p).size < 3_000_000) files.push(p);
  }
}
walk(path.join(ROOT, "tools"));
walk(path.join(ROOT, "public"));

const fails = [];
for (const f of files) {
  if (f.endsWith("check_no_underline.mjs")) continue;
  const s = fs.readFileSync(f, "utf8");
  const re = /([^{}]*)\{([^{}]*)\}/g;
  let m;
  while ((m = re.exec(s))) {
    const sel = m[1].split(/[;\n"'+]/).pop().trim();
    if (!/text-decoration(-line)?\s*:[^;}"]*underline/.test(m[2])) continue;
    if (ALLOW.test(sel)) continue;
    const line = s.slice(0, m.index + m[1].length).split("\n").length;
    fails.push(`${path.relative(ROOT, f)}:${line}  ${sel.slice(0, 80)}`);
  }
}
if (fails.length) {
  console.error(`underlined links found (${fails.length}), the site has none:\n` + fails.join("\n"));
  process.exit(1);
}
console.log(`no underlines (${files.length} files checked)`);
