// Usage: node tools/mockup_to_tinkerlodge.mjs <mockup.html> [more.html] [--dry]
// Puts a finished mockup into TinkerLodge's Prototypen room (the folder D:\NiagaraUI\docs\tinkerlodge\prototypen, one .html each, name = <title>),
// so Jakob reviews it there with TinkerLodge's own rating sheet and notes instead of every mockup carrying its own comment feature.
// Why: Jakob, 2026-12-11: review features live once in TinkerLodge and cost no usage per mockup. Root-absolute asset paths (/fonts/..., /skills/...)
// would 404 on the TinkerLodge origin, so they are rewritten to the shared preview server of THIS checkout (needs the `preview` server on port 8790).
// The copy is named mockup-<date>-<name>.html and never overwrites an existing file (a new version gets _vN, global rule 8).
import { readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const dest = 'D:/NiagaraUI/docs/tinkerlodge/prototypen';
const args = process.argv.slice(2), dry = args.includes('--dry');
const files = args.filter(a => !a.startsWith('--'));
if (!files.length) { console.error('usage: node tools/mockup_to_tinkerlodge.mjs <mockup.html> [...] [--dry]'); process.exit(2); }
const checkout = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// The main checkout has a .git folder and is served at plain localhost, a worktree (.git file) at <folder>.localhost.
// Why: run from main, the old <folder>.localhost host gave 404 for every image (2026-12-12).
const isMain = statSync(join(checkout, '.git')).isDirectory();
const host = isMain ? 'http://localhost:8790' : `http://${basename(checkout).toLowerCase()}.localhost:8790`;
for (const f of files) {
  let html = readFileSync(f, 'utf8');
  html = html.replace(/\b(src|href|poster)="\/(?!\/)([^"]*)"/g, (m, a, p) => `${a}="${host}/${p}"`);
  // Fonts go in as data: URIs. Why: the preview server sends no CORS header, so a font from localhost:8790 never loaded on the
  // TinkerLodge origin (localhost:5173) and every mockup there showed system fonts (found 2026-12-12).
  html = html.replace(/url\(\s*(['"]?)\/fonts\/([\w.-]+\.woff2)\1\s*\)/g, (m, q, f) => {
    const p = join(checkout, 'public', 'fonts', f);
    return existsSync(p) ? `url("data:font/woff2;base64,${readFileSync(p).toString('base64')}")` : m;
  });
  html = html.replace(/url\(\s*(['"]?)\/(?!\/)/g, (m, q) => `url(${q}${host}/`);
  const stem = 'mockup-' + new Date().toISOString().slice(0, 10) + '-' + basename(f, '.html');
  let n = 1, out = join(dest, stem + '.html');
  while (existsSync(out)) out = join(dest, `${stem}_v${++n}.html`);
  if (dry) { console.log('would write', out, (html.length / 1024).toFixed(0) + ' KB'); continue; }
  writeFileSync(out, html); console.log('wrote', out);
}
