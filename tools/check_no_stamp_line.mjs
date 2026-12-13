// Fails when a page carries a "Compiled on ..." style stamp line.
// Why: Jakob, 2026-12-13, said at least three times that he wants no "Compiled on 11 December 2026 from ..." line.
// The date already sits in the byline. Scans every .html and .md page under public/ except copied build output.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pub = path.join(root, 'public');
const skip = new Set(['niagara-workshop', 'niagara-tutor-ui', 'agent-skills', 'art', 'little-lights', 'tinkerlodge']);

const files = [];
(function walk(dir) {
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, d.name);
    if (d.isDirectory()) { if (!(dir === pub && skip.has(d.name))) walk(p); }
    else if (/\.(html|md)$/.test(d.name)) files.push(p);
  }
})(pub);

const re = /<p class="stamp"|\b(Compiled|Assembled|Generated|Last (compiled|generated|built)) (on|from) /g;
const fails = [];
for (const f of files) {
  const s = fs.readFileSync(f, 'utf8');
  for (const m of s.matchAll(re)) {
    const line = s.slice(0, m.index).split('\n').length;
    fails.push(`${path.relative(root, f)}:${line} ${s.slice(m.index, m.index + 70)}`);
  }
}

if (fails.length) {
  console.error('Stamp line found (Jakob wants no "Compiled on ..." line):\n' + fails.join('\n'));
  process.exit(1);
}
console.log(`check_no_stamp_line: ${files.length} pages, no stamp line`);
