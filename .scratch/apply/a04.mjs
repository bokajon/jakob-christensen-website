// One-off: mirrors (.md) for the compatibility table, the evidence legend and the repro kit block.
import { readFileSync, writeFileSync } from 'node:fs';
const rd = f => { const r = readFileSync(f, 'utf8'); return [r.replace(/\r\n/g, '\n'), r.includes('\r\n')]; };
const wr = (f, h, crlf) => writeFileSync(f, crlf ? h.replace(/\n/g, '\r\n') : h);
const cell = s => s.replace(/<[^>]+>/g, '').trim();
// 1. compat table
{
  const [html] = rd('public/case-files/index.html');
  const sec = html.match(/<section class="sm-panel" id="compat">([\s\S]*?)<\/section>/)[1];
  const sub = sec.match(/<p class="sm-sub">([\s\S]*?)<\/p>/)[1];
  const heads = [...sec.match(/<thead>([\s\S]*?)<\/thead>/)[1].matchAll(/<th>(.*?)<\/th>/g)].map(m => m[1]);
  const rows = [...sec.matchAll(/<tr><th scope="row"><a href="([^"]+)">([^<]+)<\/a><\/th>([\s\S]*?)<\/tr>/g)].map(m => {
    const tds = [...m[3].matchAll(/<td>([\s\S]*?)<\/td>/g)].map(x => cell(x[1]));
    return `| [${m[2]}](https://jakobchristensen.com${m[1]}) | ${tds.join(' | ')} |`;
  });
  const md = `## Where the skills run\n\n${cell(sub)}\n\n| ${heads.join(' | ')} |\n|${heads.map(() => '---').join('|')}|\n${rows.join('\n')}\n\n`;
  const [m, c] = rd('public/case-files/index.md');
  if (m.includes('## Where the skills run')) throw new Error('already');
  wr('public/case-files/index.md', m.replace('## New since', md + '## New since'), c);
  console.log('compat rows', rows.length);
}
// 2. evidence legend in Case #001 md
{
  const f = 'public/case-files/a-study-in-tokens.md'; const [m, c] = rd(f);
  const legend = `**What the evidence labels mean.**\n\n- **Tested:** I ran a controlled test that covers this rule. The result is on this page, whichever way it went.\n- **Observed:** I saw it in my own session logs, but no controlled test shows that the rule caused it.\n- **Documented:** The official documentation or price list says so, and I did not measure it myself.\n- **My preference:** It is how I like to work, and I have no data that it pays off for you.\n\n`;
  const anchor = '1. **Keep long output out of the conversation.**';
  if (!m.includes(anchor)) throw new Error('anchor');
  wr(f, m.replace(anchor, legend + anchor), c);
}
// 3. repro block in Case #006 md
{
  const f = 'public/case-files/choose-the-smaller-model-first.md'; const [m, c] = rd(f);
  const blk = `## Reproduce it on your repo\n\nMy numbers come from one person's game project. Yours may differ, so run the same test on your own code and compare.\n\n1. **Pick jobs you have already finished.** Choose a few changes from your history, ideally some small ones and some bugs that took more than one try.\n2. **Let it run on your repo.** The kit starts each job in a fresh folder with the code as it was just before your change, once per setup: Haiku, Sonnet, Sonnet with high effort and Opus.\n3. **Read the table.** The kit checks every run against hidden tests taken from your original change and prints the solved runs and the cost per finished job at list price.\n\nDownload the test kit (ZIP): https://jakobchristensen.com/downloads/smaller-model-test-kit.zip\n\n`;
  if (!m.includes('## Rules for your agent')) throw new Error('anchor6');
  wr(f, m.replace('## Rules for your agent', blk + '## Rules for your agent'), c);
}
