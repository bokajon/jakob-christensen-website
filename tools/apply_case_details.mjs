// Case pages: puts the details chapter style (tools/case-details.css) before </head> and the open/close script (tools/details-anim.js)
// in place of the old "Smooth open/close for every <details>" script, on the Case Files overview and every case page. Idempotent.
// Run it after tools/apply_case_meta.mjs whenever either source file changes.
// Usage: node tools/apply_case_details.mjs [--check]
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const dir = path.join(root, 'public', 'case-files');
const check = process.argv.includes('--check');
const norm = (t) => t.replace(/\r\n/g, '\n').trimEnd() + '\n';
const CSS = norm(fs.readFileSync(path.join(root, 'tools', 'case-details.css'), 'utf8'));
const JS = norm(fs.readFileSync(path.join(root, 'tools', 'details-anim.js'), 'utf8'));
const files = [path.join(dir, 'index.html')].concat(fs.readdirSync(dir, { withFileTypes: true }).filter(e => e.isDirectory()).map(e => path.join(dir, e.name, 'index.html')).filter(f => fs.existsSync(f)));
let bad = 0, changed = 0;
for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8'); const crlf = raw.includes('\r\n');
  let s = raw.replace(/\r\n/g, '\n');
  const jsRe = /<script>\/\* Smooth open\/close for every <details>[\s\S]*?<\/script>\n/;
  if (!jsRe.test(s)) { console.error('details script not found: ' + f); bad++; continue; }
  s = s.replace(jsRe, () => JS);
  const cssRe = /<style id="case-details">[\s\S]*?<\/style>\n/;
  if (cssRe.test(s)) s = s.replace(cssRe, () => CSS);
  else s = s.replace('</head>', () => CSS + '</head>');
  const out = crlf ? s.replace(/\n/g, '\r\n') : s;
  if (out !== raw) { changed++; if (!check) fs.writeFileSync(f, out); }
}
console.log((check ? 'would change ' : 'changed ') + changed + ' of ' + files.length + ' pages' + (bad ? ', ' + bad + ' problems' : ''));
process.exit(bad || (check && changed) ? 1 : 0);
