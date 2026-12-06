// Fails when reader pages break lines too early (Jakob, 2026-12-06: "endlich aufhoeren eine zeilenumbruch zu frueh zu begehen").
// Rule (project CLAUDE.md, "Line wrapping on every page"): body text uses text-wrap: wrap. `pretty` is never allowed,
// `balance` only on headings (h1-h6, .subtitle). Scans every rule `selectors { ... text-wrap: X ... }` in public/**/*.html and *.css
// of the homepage, Case Files and skill pages (not the separate apps).
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
const root = new URL('../public/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const skip = /^(niagara-workshop|niagara-tutor-ui|students-on-the-loose|little-lights|art|agent-skills|fonts)$/;
const files = [];
(function walk(d) {
  for (const n of readdirSync(d)) {
    if (d === root && skip.test(n)) continue;
    const p = join(d, n), s = statSync(p);
    if (s.isDirectory()) walk(p); else if (/\.(html|css)$/.test(n)) files.push(p);
  }
})(root);
const heading = /^(?:[^,]*\s)?(h[1-6]|\.subtitle)(?:[.:#\[][^,\s]*)?$/;
const fails = [];
for (const f of files) {
  const src = readFileSync(f, 'utf8');
  for (const m of src.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const w = m[2].match(/text-wrap\s*:\s*([a-z]+)/);
    if (!w) continue;
    const sels = m[1].split(',').map(s => s.trim().split('\n').pop().trim()).filter(Boolean);
    const line = src.slice(0, m.index + m[1].length).split('\n').length;
    if (w[1] === 'pretty') fails.push(`${relative(root, f)}:${line} text-wrap: pretty on "${sels.join(', ')}"`);
    if (w[1] === 'balance' && !sels.every(s => heading.test(s))) fails.push(`${relative(root, f)}:${line} text-wrap: balance on non-heading "${sels.join(', ')}"`);
  }
}
if (fails.length) { console.error(fails.join('\n')); process.exit(1); }
console.log(`ok: ${files.length} files, no pretty, balance only on headings`);
