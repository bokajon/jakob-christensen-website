// Part 02: main content of the case list replaced by a table "What I believed vs. what I measured".
// Why: a reader who does not want to read ten cases can see in one place where my belief held and where it did not.
import { live } from '../lib.mjs';
// Reuse two sections of the live page unchanged: their case links stay, and the table does not replace what they say.
const liveMain = live('case-files/index.html');
const cut = (from, to) => { const i = liveMain.indexOf(from), j = liveMain.indexOf(to, i); if (i < 0 || j < 0) throw new Error('live section not found: ' + from); return liveMain.slice(i, j); };
const keep = cut('    <h2>Rules that come back</h2>', '    <p class="changelog">');
const rows = [
  ['001', 'a-study-in-tokens', 'The Empty Wallet',
    'My rules for the agent lower my usage.',
    'I compared the weeks before and after I added them, and ran a controlled test of the rules.',
    'Only the rule on running long commands in the background moved the way it should, and only with my throwaway test folders left out. The controlled test found no difference in cost or in solved tasks.'],
  ['002', 'rules-for-faster-sessions', 'The Stopwatch',
    'My agent sessions feel slow.',
    'I measured where the time of my sessions went in October and November.',
    'The agent was working 59 % of the time and waiting for my answer the other 41 %.'],
  ['003', 'finish-sessions-cleanly', 'The Unsigned Letter',
    'When an agent says "done", its work is merged.',
    'I counted the branches in my repositories that were not merged into main, and ran a controlled test with and without the rules.',
    '68 branches were not merged. In the test the agent committed and merged in 23 of 23 runs with the rules and in 1 of 24 without them.'],
  ['004', 'keep-many-sessions-stable', 'The Overturned Chairs',
    'Running many sessions side by side crashes my Claude app.',
    'I counted the Windows low-memory warnings before and after I cleaned up leftover programs, and compared the crashes with the warnings.',
    'About 24 warnings a day before the cleanup and about 2 a day after it. 19 of 20 crash or hang events lay within 30 minutes of a warning, which is a match in time and no proof of cause.'],
  ['005', 'the-adventure-of-the-empty-context', 'The Overflowing Notebook',
    'The agent gets worse as the context grows.',
    'I sorted my own messages by the context size at that moment and counted corrections.',
    'No loss up to 148k tokens in the test; in real sessions from 150k about a quarter more corrections, then flat up to 600k'],
  ['006', 'choose-the-smaller-model-first', 'The Two Business Cards',
    'The bigger model saves tokens because it needs fewer attempts.',
    'I ran 22 real coding jobs on four setups, 240 runs first and 80 more on larger jobs.',
    'Opus wrote more output per run than Sonnet (median 11,316 against 8,222 tokens) and sent more requests (median 17 against 11).'],
  ['007', 'price-every-line-of-your-rules', 'The Itemised Receipt',
    'Rules that the cache holds cost nothing.',
    'I read the price list and ran five bug fixes at four start sizes, from no extra text to about 43,000 extra tokens.',
    'They cost something. A cache read costs a twentieth of the input price on Sonnet 5.5, and each thousand extra tokens cost about 0.55 cents per task.'],
  ['008', 'run-claude-code-and-codex-side-by-side', 'The Three Hats',
    'Claude Code does not read AGENTS.md.',
    'I read the documentation of the agents on 9 December 2026.',
    'Wrong, with a condition. From version 2.1.277 Claude Code reads AGENTS.md, but only when there is no CLAUDE.md.'],
  ['009', 'keep-an-agent-from-stopping-too-early', 'The Half-Eaten Dinner',
    'A hook that blocks the end of a turn fixes early stopping.',
    'I read the log of my stop hook for a week and ran a controlled test of 10 runs.',
    'The hook blocked a stop 331 times. In only 43 of the 175 cases where the agent kept working were the open items gone at its next stop. In the test every run solved every part, so it could not show an effect.'],
  ['010', 'write-corrections-down-once', 'The Broken Record',
    'A rule in the rules file is enough to stop a repeated correction.',
    'I ran a controlled test of 80 runs with a link rule, a link check, both, and neither.',
    'The rule helps with the first reply but is not enough. In the last reply 9 of 20 runs were fully linked with the rule alone, 12 with the check alone and 15 with both.'],
];
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const body = rows.map(([n, slug, name, bel, test, res]) => `        <tr>
          <th scope="row" class="bm-case"><span class="bm-n">Case #${n}</span><span class="bm-name">${esc(name)}</span></th>
          <td data-label="Belief">${esc(bel)}</td>
          <td data-label="Test">${esc(test)}</td>
          <td data-label="Result">${esc(res)}</td>
          <td data-label="Link" class="bm-link"><a href="/case-files/${slug}/">Case #${n}</a></td>
        </tr>`).join('\n');
const main = `<main class="page-card">
    <h1>What I believed vs. what I measured</h1>
    <p class="lede">Before each case I held a belief about how coding agents behave. This page puts the belief next to what I measured, one row per case, so you can see where I was right and where I was not.</p>
    <p>Each result is quoted in short from its case, where the counting is explained. Where a case could not settle the question, the result says so.</p>
    <table class="bm-table">
      <thead>
        <tr><th scope="col">Case</th><th scope="col">Belief</th><th scope="col">Test</th><th scope="col">Result</th><th scope="col">Link</th></tr>
      </thead>
      <tbody>
${body}
      </tbody>
    </table>
${keep}
    <p class="changelog"><span>Updated: 2026-12-11</span></p>
  </main>`;
export default {
  name: 'p02-believed-vs-measured',
  edits: [{ find: /<main class="page-card">[\s\S]*?<\/main>/, replace: main }],
  css: `
.bm-table{width:100%;border-collapse:collapse;margin:1.5rem 0 0;font-size:.9rem;line-height:1.5}
.bm-table th,.bm-table td{padding:.9rem .8rem .9rem 0;border-top:1px solid var(--border);text-align:left;vertical-align:top;overflow-wrap:anywhere}
.bm-table thead th{border-top:0;padding-bottom:.5rem;font-size:.75rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--learn)}
.bm-table tbody th{font-weight:400}
.bm-table td{color:var(--soft)}
.bm-case{width:9rem}.bm-n{display:block;font-family:var(--mono);font-weight:700;color:var(--fg)}.bm-name{display:block;color:var(--muted);font-size:.8125rem}
.bm-table td:nth-child(2){width:15%}.bm-table td:nth-child(3){width:21%}
.bm-link{white-space:nowrap}.bm-link a{color:var(--accent);text-decoration:none;font-weight:600}
@media (max-width:60rem){
  .bm-table,.bm-table tbody,.bm-table tr,.bm-table th,.bm-table td{display:block;width:auto}
  .bm-table thead{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
  .bm-table tr{margin:0 0 1rem;padding:.9rem 1rem 1rem;border:1px solid var(--border);border-radius:.6rem;background:var(--surface)}
  .bm-table th,.bm-table td{padding:0;border:0}
  .bm-table tbody th{margin-bottom:.6rem}
  .bm-table td{margin-top:.55rem}
  .bm-table td[data-label]::before{content:attr(data-label);display:block;font-size:.6875rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--learn)}
  .bm-case,.bm-table td:nth-child(2),.bm-table td:nth-child(3){width:auto}
  .bm-link{white-space:normal}
  .bm-table td.bm-link::before{content:none}
}
`,
};
