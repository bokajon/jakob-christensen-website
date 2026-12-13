// Every case page carries the same features: the Short finding box, an evidence chip on every rule and habit (HTML and MD), the chip legend.
// Why: Jakob, 2026-12-11: evidence chips and the short finding existed on one case only and were missing on the others.
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const dir = path.join(root, 'public', 'case-files');
const bad = [];
for (const e of fs.readdirSync(dir, { withFileTypes: true }).filter(e => e.isDirectory())) {
  const f = path.join(dir, e.name, 'index.html'); if (!fs.existsSync(f)) continue;
  const h = fs.readFileSync(f, 'utf8');
  if (!/<aside class="sf-box"/.test(h)) bad.push(e.name + ': no Short finding box');
  if (/class="tldr"/.test(h)) bad.push(e.name + ': old tldr paragraph still there');
  const titles = h.match(/<h3 class="t">[\s\S]*?<\/h3>/g) || [];
  const plain = titles.filter(t => !/class="ev-pill /.test(t));
  if (plain.length) bad.push(e.name + ': ' + plain.length + ' rule titles without an evidence chip');
  if (titles.length && !/id="ev-help"/.test(h)) bad.push(e.name + ': no chip legend');
  // Why: Jakob, 2026-12-11: Claims checked was a list of headings on two cases and a two-column table on the others.
  const cl = h.match(/<summary>Claims checked<\/summary>[\s\S]*?<\/details>/);
  if (cl && !/<th>Claim<\/th><th>[^<]+<\/th>/.test(cl[0])) bad.push(e.name + ': Claims checked is not a two-column Claim table');
  const mf = path.join(dir, e.name + '.md');
  if (fs.existsSync(mf)) {
    const m = fs.readFileSync(mf, 'utf8');
    if (!m.includes('**Short finding.**')) bad.push(e.name + '.md: no Short finding');
    // The chip needs a nonbreaking space after the last word, even on a phone.
    // The overview and the Markdown copy should use the same short title.
    for (const title of titles) {
      const match = title.match(/<span class="t-text">([^<]+)<\/span>&nbsp;<span class="ev-pill /);
      if (!match) { bad.push(e.name + ': evidence chip not attached to its title'); continue; }
      const text = match[1];
      if (!h.includes('>' + text + '</a>')) bad.push(e.name + ': missing overview title: ' + text);
      if (!m.includes('**' + text + '.**')) bad.push(e.name + '.md: missing title: ' + text);
    }
    const n = (m.match(/\*Evidence: /g) || []).length;
    if (n !== titles.length) bad.push(e.name + '.md: ' + n + ' evidence lines for ' + titles.length + ' rules');
  }
}
// Why: Jakob, 2026-12-11: the sidebar table of contents showed "5  kill  for almo t" because a template string ate the backslash of /\s+/, and a stray "`,};" in the CSS dropped the .sm-wrap gap.
{
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.html') ? [path.join(d, e.name)] : []);
  for (const f of walk(path.join(root, 'public'))) {
    if (/\.replace\(\/s[+*]\//.test(fs.readFileSync(f, 'utf8'))) bad.push(path.relative(root, f) + ': JS regex /s+/ lost its backslash');
  }
  if (/^`,\s*\n\};/m.test(fs.readFileSync(path.join(dir, 'index.html'), 'utf8'))) bad.push('case-files/index.html: stray "`,};" inside a style block');
}
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log('case features ok');
