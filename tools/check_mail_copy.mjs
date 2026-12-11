// Checks the "Jakob Christensen" mail-copy links on every page (Jakob, 2026-12-11, asked more than once):
// 1. never underlined, also not on hover: no CSS rule whose selector names .mail-copy may set an underline
// 2. every page with a mail-copy link styles it in its own CSS, not only through mail-copy.js. Otherwise the name shows as a
//    gold underlined link until the deferred script loads and then fades to grey, which looks like a hover on every page load.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pub = path.join(root, "public");
const skip = new Set(["niagara-workshop", "art", "little-lights", "tinkerlodge", "agent-skills"]);
const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (!skip.has(e.name)) walk(p); }
    else if (/\.(html|js)$/.test(e.name)) files.push(p);
  }
})(pub);

const fails = [];
let pages = 0;
for (const f of files) {
  const t = fs.readFileSync(f, "utf8");
  if (!t.includes("mail-copy")) continue;
  const rel = path.relative(root, f).replace(/\\/g, "/");
  // CSS rules: from <style> blocks in HTML, from string literals in JS
  const css = f.endsWith(".html") ? [...t.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join("\n") : t;
  for (const m of css.matchAll(/([^{}"]*\.mail-copy[^{}"]*)\{([^}]*)\}/g)) {
    if (/text-decoration(-line)?\s*:\s*[^;]*underline/.test(m[2])) fails.push(`${rel}: underline on "${m[1].trim()}"`);
  }
  if (f.endsWith(".html") && /class="mail-copy"/.test(t)) {
    pages++;
    const ok = [...css.matchAll(/([^{}]*\.mail-copy[^{}]*)\{([^}]*)\}/g)].some((m) => /text-decoration\s*:\s*none/.test(m[2]) && !/:hover|:focus/.test(m[1].split(",")[0]) || /(^|[\s,])\.mail-copy\s*,/.test(m[1]) && /text-decoration\s*:\s*none/.test(m[2]));
    if (!ok) fails.push(`${rel}: no .mail-copy rule with text-decoration: none in the page CSS (name flashes gold until mail-copy.js loads)`);
  }
}
if (fails.length) { console.error("mail-copy check failed:\n  " + fails.join("\n  ")); process.exit(1); }
console.log(`OK: mail-copy links never underlined and styled in the page CSS (${pages} pages)`);
