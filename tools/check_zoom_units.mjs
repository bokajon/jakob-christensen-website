// Fails where the 90% page zoom (html { zoom: 0.9 }) breaks a position.
// Inside zoomed html, 100vw and rects from getBoundingClientRect are screen pixels, while
// style.left/top and offsetWidth are page pixels. Two bugs came from this on 2026-12-11:
// the page box ran 10% too wide, so its scrollbar sat on the sidebar links and ate their clicks,
// and the term tooltips covered the word they explain (Jakob, 2026-12-11).
// Rule 1: the wide layout in tools/case_nav.mjs uses var(--vw), never a bare 100vw.
// Rule 2: every style.left/top set in a number of pixels divides by the zoom (z, Z or the parseFloat zoom read).
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
const root = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const fails = [];
const nav = readFileSync(join(root, "tools/case_nav.mjs"), "utf8");
const a = nav.indexOf("@media not all and (max-width: 60rem) {"), b = nav.indexOf("/* narrow:", a);
const wide = nav.slice(a, b).replace(/\/\*[\s\S]*?\*\//g, "").replace("--vw: calc(100vw / 0.9)", "");
if (a < 0 || b < 0) fails.push("tools/case_nav.mjs: wide layout block not found");
else if (/100vw/.test(wide)) fails.push("tools/case_nav.mjs: bare 100vw in the wide layout, use var(--vw)");
const files = [];
const skip = /agent-skills|niagara|little-lights|tinkerlodge|art|students-on-the-loose|project-links|fonts|og/;
(function walk(d) { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) { if (!skip.test(n)) walk(p); } else if (/\.(html|js)$/.test(n)) files.push(p); } })(join(root, "public"));
files.push(join(root, "tools/apply_case_meta.mjs"));
for (const f of files) {
  const zoomed = /zoom:\s*0\.9/.test(readFileSync(f, "utf8")) || f.endsWith(".js") || f.endsWith(".mjs");
  if (!zoomed) continue;
  readFileSync(f, "utf8").split("\n").forEach((line, i) => {
    for (const m of line.matchAll(/style\.(left|top)\s*=\s*([^;]+);/g)) {
      const v = m[2];
      if (/^\s*["']{2}\s*$/.test(v) || !/px/.test(v)) continue;
      if (/\/\s*(z|Z|\(parseFloat\(getComputedStyle\(document\.documentElement\)\.zoom\))/.test(v)) continue;
      fails.push(`${f.slice(root.length)}:${i + 1}: style.${m[1]} in px without dividing by the zoom`);
    }
  });
}
if (fails.length) { console.error(fails.join("\n")); process.exit(1); }
console.log(`check_zoom_units: ok (${files.length} files)`);
