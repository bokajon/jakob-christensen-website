#!/usr/bin/env node
// Fails when reader text holds an English error pattern that a German writer (or an
// agent writing for one) tends to produce. Each pattern was found on this site once.
// Rule: reader text is correct English (Jakob, 2026-12-11, after "the agent was working
// in 59 % of the time"). Add a pattern here whenever a new kind of slip is fixed.
// Usage: node tools/check_english.mjs [site root, default this repo]
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = process.argv[2] || join(import.meta.dirname, '..');
const files = [];
const walk = (dir, test) => {
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, test);
    else if (test(p)) files.push(p);
  }
};
files.push(join(root, 'public', 'index.html'), join(root, 'public', 'llms.txt'),
  join(root, 'public', 'projects', 'index.html'), join(root, 'public', 'legal', 'index.html'));
walk(join(root, 'public', 'case-files'), (p) => /\.(html|md)$/.test(p) || p.endsWith('terms.js'));
walk(join(root, 'public', 'skills'), (p) => p.endsWith('index.html'));
walk(join(root, 'tools', 'skill-pages'), (p) => p.endsWith('.html'));

// [regex, what is wrong, how to write it]
const PATTERNS = [
  [/\b(?:work|works|worked|working|wait|waits|waited|waiting|reply|replies|replied|spent|spend|spends)\b[^.%]{0,40}?\bin \d+(?:[.,]\d+)? ?% (?:of (?:the |its |my )?(?:time|it|session time))?(?=[\s.,)])/gi,
    '"in N % (of the time)" is German "in N % der Zeit"', 'working 59 % of the time'],
  [/\bin (?:the other )?\d+(?:[.,]\d+)? ?% of (?:the |its |my )?(?:session )?time\b/gi,
    '"in N % of the time" is German', 'N % of the time'],
  [/\b(?:I|we|it|they|he|she|you) (?:use|uses|work|works|run|runs|am|is|are|live|lives|know|knows|have to|has to)\b[^.]{0,50}\bsince (?:\d|[A-Z][a-z]+ \d)/g,
    'present tense with "since" is German "seit"', 'I have used X since 26 November'],
  [/\bSince (?:\d{1,2} [A-Z][a-z]+|[A-Z][a-z]+ \d{1,2}|\d{4})[^.]{0,30}?\b(?:I|we|it|they) (?:use|uses|run|runs|am|is|are|have to|has to)\b/g,
    'present tense with "since" is German "seit"', 'Since 26 November I have had to'],
  [/\bhalf of the (?:price|cost|time|size|tokens)\b/gi, '"half of the price" is German', 'half the price'],
  [/\b(?:a|the) difference to\b/gi, '"difference to" is German "Unterschied zu"', 'difference from'],
  [/\b(?:a|the|my|your|our|test) set-up\b/gi, 'the noun is "setup"', 'setup'],
  [/\bthat is (?!,)(?:marks|means|to say)\b/gi, '"that is" as a gloss needs commas', ', that is, marks'],
  [/\bpaste a text\b/gi, '"a text" is German "einen Text"', 'paste some text'],
  [/(?:^|[.!?]\s+)(?:Whether|Which|How|What|Why)\b[^.?!]{5,200}, I (?:did|do|could|can) not (?:check|read|count|test|look|measure|know)\b/g,
    'fronted "Whether X, I did not check" is German word order', 'I did not check whether X'],
  [/\bhelps on the\b/gi, '"helps on" is German "hilft bei"', 'helps with'],
  [/\b(?:informations|advices|feedbacks|softwares|equipments)\b/gi, 'uncountable noun in the plural', 'information, advice'],
  [/\b(?:\d+(?:\.\d+)?|one|two|three|four|five|six|seven|eight|nine|ten) points\b(?! (?:to|of|on|in|for)\b)/gi,
    'bare "N points" leaves the reader asking points of what (Jakob, 2026-12-11)', 'from 14 % to 18 %, or 4 percentage points'],
  [/\b(?:on the end of|in the internet|explain me|how it looks like|make a photo)\b/gi, 'German phrase', 'at the end of, on the internet, explain to me, what it looks like, take a photo'],
  // Polish pass 2026-12-12: slips found by ten readers across all pages.
  [/\bcame in \d+ of \d+\b/gi, '"came in 20 of 20" is German "kam vor"', 'appeared in 20 of 20'],
  [/\b(?:grows|grew) on\b(?! (?:the|a|an|my|your|its|top)\b)/gi, '"grows on" is German "waechst weiter"', 'keeps growing'],
  [/\b(?:counts|counted) somewhat too (?:much|many)\b|\bcannot be told\b(?! apart)/gi, 'German phrasing', 'overcounts slightly, I cannot tell'],
  [/\b(?:it|the rule|the hook|this) harms\.\B|\bthe rule harms\b/gi, '"harm" needs an object', 'does harm'],
  [/\bfor the \w+ I compared no\b|\bI (?:came|come) to \d/gi, 'German word order or "kam auf"', 'I did not compare ... for, I reached 135'],
];

const ATTRS = /\s(?:alt|title|aria-label|content|data-tip)="([^"]*)"/g;
function htmlText(src) {
  let s = src.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(script|style|pre|code|svg)\b[\s\S]*?<\/\1>/gi, ' ');
  const attrs = [];
  s = s.replace(/<[^>]*>/g, (tag) => { for (const m of tag.matchAll(ATTRS)) attrs.push(m[1]); return ''; });
  return [s, ...attrs].join('\n').replace(/&nbsp;/g, ' ').replace(/&[#\w]+;/g, ' ');
}
function mdText(src) {
  return src.replace(/^(```|~~~)[\s\S]*?^\1/gm, ' ').replace(/`[^`\n]*`/g, ' ').replace(/<!--[\s\S]*?-->/g, ' ');
}
function jsText(src) {
  return [...src.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]).join('\n');
}

const hits = [];
for (const f of files) {
  if (!existsSync(f)) continue;
  const src = readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
  const text = f.endsWith('.html') ? htmlText(src) : f.endsWith('.js') ? jsText(src) : mdText(src);
  for (const line of text.split('\n')) {
    for (const [re, why, fix] of PATTERNS) {
      for (const m of line.matchAll(re)) {
        hits.push(`${relative(root, f)}: "${m[0].trim().slice(-120)}"\n    ${why}. Write: ${fix}`);
      }
    }
  }
}
if (hits.length) {
  console.log(hits.join('\n'));
  console.log(`FAILED: ${hits.length} English error pattern(s) in reader text.`);
  process.exit(1);
}
console.log(`OK: no known English error patterns in reader text (${files.length} files, ${PATTERNS.length} patterns)`);
