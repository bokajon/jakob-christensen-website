import { readFileSync, writeFileSync } from 'node:fs';
import { applyEdits } from '../mockups-2026-12-11/lib.mjs';
import p from '../mockups-2026-12-11/parts/p01-evidence-tags.mjs';
const L = { tested: ['Tested', 'ev-tested'], observed: ['Observed', 'ev-observed'], doc: ['Documented', 'ev-design'], pref: ['My preference', 'ev-pref'] };
const T = [['Keep long output out of the conversation','tested'],["Measure layouts, don't screenshot them",'pref'],['Give helpers the cheapest model that works','observed'],['Search first, then call helpers','pref'],['One worktree per parallel session','pref'],['One part, one session','pref'],['After a long break, start fresh','observed'],['Compact while the cache is still valid','doc'],['Switch off unused MCP servers','doc'],['Watch the cache hit rate','pref']];
const f = 'public/case-files/a-study-in-tokens/index.html';
const raw = readFileSync(f, 'utf8'); const crlf = raw.includes('\r\n');
let h = raw.replace(/\r\n/g, '\n');
const edits = T.map(([t, k]) => ({ find: `<h3 class="t">${t}</h3>`, replace: `<h3 class="t"><span class="t-text">${t.replace(/'/g, "'")}</span> <span class="ev-pill ${L[k][1]}">${L[k][0]}</span></h3>` }));
const legend = p.edits[p.edits.length - 1].after
  .replace('By design', 'Documented')
  .replace('It follows from how the tool or the price list works, as the documentation describes, and I did not measure it myself.', 'The official documentation or price list says so, and I did not measure it myself.')
  .replace('I ran a controlled test that covers this rule, and the result is on this page.', 'I ran a controlled test that covers this rule. The result is on this page, whichever way it went.');
edits.push({ find: 'Paste into CLAUDE.md or AGENTS.md.</span></h2>', after: legend });
h = applyEdits(h, edits, '001');
const css = p.css.replace(/\.ev-row\{[^\n]*\n\.rules \.t \+ \.ev-row\{[^\n]*\n/, '') + '\n.rules h3.t{display:flex;justify-content:space-between;align-items:baseline;gap:.8rem}\n.rules h3.t .ev-pill{flex:none;margin-left:auto}\n@media (max-width:40rem){.rules h3.t{flex-wrap:wrap}}\n';
h = h.replace('</head>', () => `<style id="ev-tags">${css}</style>\n</head>`);
h = h.replace('</body>', () => `<script>\n${p.script}\n</script>\n</body>`);
writeFileSync(f, crlf ? h.replace(/\n/g, '\r\n') : h);
// md mirror
const m = 'public/case-files/a-study-in-tokens.md';
let s = readFileSync(m, 'utf8'); const mc = s.includes('\r\n');
for (const [t, k] of T) { const re = new RegExp('^(#{2,4} (?:\\d+\\.? )?)?' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$', 'm'); if (!re.test(s)) console.log('md heading not found:', t); else s = s.replace(re, x => x.trimEnd() + (mc ? '\r\n\r\n' : '\n\n') + '*Evidence: ' + L[k][0] + '*'); }
writeFileSync(m, s);
