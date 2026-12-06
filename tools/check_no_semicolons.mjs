#!/usr/bin/env node
// Fails when reader text on the site holds a semicolon. Code, scripts, styles and
// HTML entities do not count. Rule: no semicolons in sentences (Jakob, 2026-12-01).
// Usage: node tools/check_no_semicolons.mjs [--list]
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = join(import.meta.dirname, '..');
const files = [];
const walk = (dir, test) => {
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, test);
    else if (test(p)) files.push(p);
  }
};
files.push(join(root, 'public', 'index.html'), join(root, 'public', 'llms.txt'));
walk(join(root, 'public', 'case-files'), (p) => /\.(html|md)$/.test(p));
walk(join(root, 'public', 'skills'), (p) => p.endsWith('index.html'));
walk(join(root, 'tools', 'skill-pages'), (p) => p.endsWith('.html'));
walk(join(root, 'public', 'agent-skills'), (p) => /[\\/](SKILL|README)\.md$/i.test(p));

const ATTRS = /\s(?:alt|title|aria-label|content|data-tip)="([^"]*)"/g;

function htmlText(src) {
  let s = src
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|pre|code|svg)\b[\s\S]*?<\/\1>/gi, ' ');
  const attrs = [];
  s = s.replace(/<[^>]*>/g, (tag) => {
    for (const m of tag.matchAll(ATTRS)) attrs.push(m[1]);
    return ' ';
  });
  return [s, ...attrs].join('\n').replace(/&[#\w]+;/g, ' ');
}

function mdText(src) {
  return src
    .replace(/^(```|~~~)[\s\S]*?^\1/gm, ' ')
    .replace(/`[^`\n]*`/g, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/&[#\w]+;/g, ' ');
}

const hits = [];
for (const f of files) {
  if (!existsSync(f)) continue;
  const src = readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
  const text = f.endsWith('.html') ? htmlText(src) : mdText(src);
  for (const line of text.split('\n')) {
    if (!line.includes(';')) continue;
    for (const m of line.matchAll(/;/g)) {
      const a = Math.max(0, m.index - 70);
      hits.push(`${relative(root, f)}: ...${line.slice(a, m.index + 50).replace(/\s+/g, ' ').trim()}...`);
    }
  }
}
if (hits.length) {
  console.log(hits.join('\n'));
  console.log(`FAILED: ${hits.length} semicolon(s) in reader text. Use two sentences or a comma.`);
  process.exit(1);
}
console.log(`OK: no semicolons in reader text (${files.length} files)`);
