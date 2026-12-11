// Fails when a chart on a Case File page highlights one bar more than the others.
// Why: Jakob, 2026-12-11: all bars of a chart look the same, no bar is brighter or coloured differently.
// Catches the known patterns: a row class ending in -hi, a bar marked with class "mark",
// and a CSS rule that raises or lowers the opacity of chart bars.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'public', 'case-files');
const files = [path.join(dir, 'index.html')];
for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
  const f = path.join(dir, d.name, 'index.html');
  if (d.isDirectory() && fs.existsSync(f)) files.push(f);
}

const patterns = [
  [/class="[^"]*\b[a-z]+-hi\b[^"]*"/g, 'row class ending in -hi'],
  [/<i\b[^>]*class="[^"]*\bmark\b/g, 'bar with class "mark"'],
  [/\.[a-z]+-hi\b[^{]*\{/g, 'CSS rule for a -hi row'],
  [/\.bars i\.mark/g, 'CSS rule for a marked bar'],
  [/\.(hb-bar|pj-t) span\s*\{[^}]*opacity/g, 'dimmed chart bar'],
];

const fails = [];
for (const f of files) {
  const s = fs.readFileSync(f, 'utf8');
  for (const [re, what] of patterns) {
    for (const m of s.matchAll(re)) {
      const line = s.slice(0, m.index).split('\n').length;
      fails.push(`${path.relative(root, f)}:${line} ${what}: ${m[0].slice(0, 80)}`);
    }
  }
}

if (fails.length) {
  console.error('One bar is highlighted more than the others:\n' + fails.join('\n'));
  process.exit(1);
}
console.log(`check_equal_bars: ${files.length} pages, no highlighted bar`);
