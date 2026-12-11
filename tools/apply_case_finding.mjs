// Case pages: every case opens with the same "Short finding" box (style from tools/case-finding.css).
// The box takes the text of the old <p class="tldr"> (or stays as it is when the box exists) and the MD copy gets "**Short finding.**" in front of the same paragraph. Idempotent.
// Usage: node tools/apply_case_finding.mjs [--check]
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const dir = path.join(root, 'public', 'case-files');
const check = process.argv.includes('--check');
const CSS = fs.readFileSync(path.join(root, 'tools', 'case-finding.css'), 'utf8').replace(/\r\n/g, '\n').trimEnd() + '\n';
const slugs = fs.readdirSync(dir, { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name);
const rd = f => { const raw = fs.readFileSync(f, 'utf8'); return { crlf: raw.includes('\r\n'), s: raw.replace(/\r\n/g, '\n') }; };
const wr = (f, o, s) => fs.writeFileSync(f, o.crlf ? s.replace(/\n/g, '\r\n') : s);
let changed = 0, bad = 0;
for (const slug of slugs) {
  const hf = path.join(dir, slug, 'index.html'); if (!fs.existsSync(hf)) continue;
  const h = rd(hf); let s = h.s; let tldrText = null;
  const m = s.match(/<p class="tldr">([\s\S]*?)<\/p>/);
  if (m) {
    tldrText = m[1];
    s = s.replace(m[0], () => `<aside class="sf-box" aria-labelledby="sf-h"><p class="sf-h" id="sf-h">Short finding</p>\n    <p>${tldrText}</p></aside>`);
  } else if (!/class="sf-box"/.test(s)) { console.error('no tldr and no box: ' + slug); bad++; continue; }
  const cssRe = /<style id="sf-box">[\s\S]*?<\/style>\n/;
  s = cssRe.test(s) ? s.replace(cssRe, () => CSS) : s.replace('</head>', () => CSS + '</head>');
  if (s !== h.s) { changed++; if (!check) wr(hf, h, s); }
  const mf = path.join(dir, slug + '.md');
  if (tldrText && fs.existsSync(mf)) {
    const o = rd(mf); const plain = tldrText.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');
    const key = plain.slice(0, 45); const lines = o.s.split('\n');
    const i = lines.findIndex(l => l.startsWith(key));
    if (i < 0) { if (!lines.some(l => l.startsWith('**Short finding.**'))) { console.error('md paragraph not found: ' + slug); bad++; } continue; }
    lines[i] = '**Short finding.** ' + lines[i];
    changed++; if (!check) wr(mf, o, lines.join('\n'));
  }
}
console.log((check ? 'would change ' : 'changed ') + changed + ' files' + (bad ? ', ' + bad + ' problems' : ''));
process.exit(bad || (check && changed) ? 1 : 0);
