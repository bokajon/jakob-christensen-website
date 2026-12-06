// Usage: node tools/diff_interactive.mjs <mockup.html> [live.html]   (live defaults to public/index.html)
// Lists every link, button and tooltip (title or aria-label) of the live page that the mockup lacks, so a mockup cannot
// silently drop what Jakob already decided (Jakob, 2026-12-06: footer mail copy and tooltip missing in the mockups).
// It compares elements by tag, visible text and tooltip words, not their behaviour: a click test still has to prove the behaviour.
import { readFileSync } from 'node:fs';
const [mock, live = new URL('../public/index.html', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')] = process.argv.slice(2);
if (!mock) { console.error('usage: node tools/diff_interactive.mjs <mockup.html> [live.html]'); process.exit(2); }
const strip = s => s.replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
function keys(file) {
  const html = readFileSync(file, 'utf8').replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, '');
  const out = new Map();
  for (const m of html.matchAll(/<(a|button|span|div|summary|h4)\b([^>]*)>([\s\S]*?)(?=<\/\1>)/g)) {
    const attrs = m[2], tag = m[1];
    const tip = (attrs.match(/\btitle="([^"]*)"/) || attrs.match(/\baria-label="([^"]*)"/) || [])[1];
    const interactive = tag === 'a' || tag === 'button' || tag === 'summary';
    if (!interactive && !tip) continue;
    const text = strip(m[3]).slice(0, 40);
    const key = `${tag} | ${text} | ${tip || ''}`;
    out.set(key, (out.get(key) || 0) + 1);
  }
  return out;
}
const a = keys(live), b = keys(mock), missing = [];
for (const [k, n] of a) if ((b.get(k) || 0) < n) missing.push(`${n - (b.get(k) || 0)}x ${k}`);
if (missing.length) { console.error(`${missing.length} element(s) of the live page are missing in the mockup:\n` + missing.join('\n')); process.exit(1); }
console.log(`ok: all ${a.size} link/button/tooltip kinds of the live page exist in the mockup`);
