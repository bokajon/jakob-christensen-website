#!/usr/bin/env node
// Fails when one block of reader text links the same target twice.
// Block = HTML <p>, <li>, <td>, <figcaption> inner HTML, or one MD line.
// Usage: node tools/check_duplicate_links.mjs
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
files.push(join(root, 'public', 'index.html'));
walk(join(root, 'public', 'case-files'), (p) => /\.(html|md)$/.test(p));
walk(join(root, 'public', 'skills'), (p) => p.endsWith('index.html'));
walk(join(root, 'tools', 'skill-pages'), (p) => p.endsWith('.html'));
walk(join(root, 'public', 'agent-skills'), (p) => /[\\/](SKILL|README)\.md$/i.test(p));

const norm = (h) => {
  let s = h.trim().replace(/^https:\/\/jakobchristensen\.com/i, '');
  s = s.replace(/#.*$/, '');
  if (s.length > 1) s = s.replace(/\/+$/, '');
  return s;
};

// Replace regions with same-length whitespace so line numbers stay right.
const blank = (s, re) => s.replace(re, (m) => m.replace(/[^\n]/g, ' '));
const lineOf = (src, idx) => src.slice(0, idx).split('\n').length;

const hits = [];
function check(f, block, line) {
  const seen = new Map();
  const add = (href) => {
    const n = norm(href);
    if (!n) return;
    seen.set(n, (seen.get(n) || 0) + 1);
  };
  // A download button is a different action from a read link, so it does not count.
  for (const m of block.matchAll(/<a\b[^>]*?\shref\s*=\s*(?:"([^"]*)"|'([^']*)')[^>]*>/gi)) {
    if (/\sdownload(?=[\s=>])/i.test(m[0])) continue;
    add(m[1] ?? m[2]);
  }
  for (const m of block.matchAll(/\[[^\]]*\]\(\s*<?([^)\s>]+)[^)]*\)/g)) add(m[1]);
  for (const [n, c] of seen) {
    if (c > 1) hits.push(`${relative(root, f)}:${line}: ${n} linked ${c} times in one block`);
  }
}

for (const f of files) {
  const src = readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
  if (f.endsWith('.html')) {
    let s = blank(src, /<!--[\s\S]*?-->/g);
    s = blank(s, /<(script|style|nav|header|footer|head)\b[\s\S]*?<\/\1>/gi);
    for (const m of s.matchAll(/<(p|li|td|figcaption)\b([^>]*)>([\s\S]*?)<\/\1>/gi)) {
      // The case breadcrumb (class "crumb") is navigation, not reader text.
      if (/\bclass="[^"]*\bcrumb\b/.test(m[2])) continue;
      check(f, m[3], lineOf(s, m.index));
    }
  } else {
    const s = blank(src, /^(```|~~~)[\s\S]*?^\1/gm);
    s.split('\n').forEach((l, i) => check(f, l, i + 1));
  }
}

if (hits.length) {
  console.log(hits.join('\n'));
  console.log(`FAILED: ${hits.length} block(s) link the same page twice. Drop the second link.`);
  process.exit(1);
}
console.log(`OK: no duplicate links in reader text (${files.length} files)`);
