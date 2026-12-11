// Part 03: "Start here" block on the case list: five problems, each with a case, a skill and a copyable rule, then five skills for almost everyone.
// Why: a new reader arrives with a problem, not with a case number.
const problems = [
  { id: 'stops-early', h: 'My agent stops too early', why: 'It ends a job with work still left, and I have to type "continue" to get it going again.',
    cs: ['009', 'keep-an-agent-from-stopping-too-early', 'The Half-Eaten Dinner'], sk: ['am-i-done', 'checks whether the whole task is finished before you close the chat'],
    rule: 'Wait only for what will wake you, and check everything else yourself. You may end your turn to wait for something that reports back and wakes you, such as a background command, a timer or a helper agent. If nothing will report back, for example a run in another window or a file that nobody announces, check it yourself with short checks until the result is there. Report only after you have read the result.' },
  { id: 'usage-limit', h: 'My usage limit runs out', why: 'Every helper agent has its own context and costs on every request it makes.',
    cs: ['001', 'a-study-in-tokens', 'The Empty Wallet'], sk: ['cheap-agents', 'decides if a helper agent is worth it, and which model is good enough'],
    rule: 'When you start a helper agent, set its model explicitly and use the cheapest model that can do the job, escalating only when it cannot.' },
  { id: 'corrections', h: 'I repeat the same corrections', why: 'A correction I gave last week is gone in the next session, so I give it again.',
    cs: ['010', 'write-corrections-down-once', 'The Broken Record'], sk: ['now-and-then', 'remembers decisions and open points, so every session knows them'],
    rule: 'When your human gives you the same correction a second time, write it into the rules file in that turn. Write it as one short line that says what you do and when.' },
  { id: 'parallel', h: 'Parallel sessions overwrite each other', why: 'Two sessions working in the same folder can overwrite each other\'s changes.',
    cs: ['001', 'a-study-in-tokens', 'The Empty Wallet'], sk: ['lanes', 'keeps agent sessions from overwriting each other\'s work in one repo'],
    rule: 'If you run several sessions on one repository at the same time, give each its own worktree and branch, and merge one branch at a time into the main branch.' },
  { id: 'finished', h: 'I never know when a session is really finished', why: 'The agent says "done" while work is still unmerged, unpushed or waiting.',
    cs: ['003', 'finish-sessions-cleanly', 'The Unsigned Letter'], sk: ['stamped', 'puts a ✓ check mark on finished sessions in Claude Code Desktop'],
    rule: 'Never report "done" while something is open. Before you report completion, check your task\'s required checks, open questions, uncommitted changes and unfinished background jobs, and do not change unrelated work to satisfy this.' },
];
const everyone = [
  ['fresh', 'This skill moves your work to a fresh agent session at a natural break, such as after a long conversation, a long pause, a change of topic or a finished task.'],
  ['lie-detector', 'This skill has the agent measure every claim about speed, size, share, ranking or unused code in your software, and mark what it could not measure as "not checked".'],
  ['am-i-done', 'This skill goes through everything the chat set in motion and lists what is still open: requests you made that were never done, sessions that still run or wait for you, and work that is uncommitted, merged into the main branch or deployed.'],
  ['now-and-then', 'This skill writes down what you decide about a project in a dated log (DECISIONS.md) and keeps the current state and the open points in a short second file (STATE.md).'],
  ['cheap-agents', 'This skill makes the agent decide first whether a helper is worth it at all, and then pick the cheapest model that still does the job well.'],
];
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const cards = problems.map(p => `      <article class="sh-card" id="sh-${p.id}">
        <h3>${esc(p.h)}</h3>
        <p class="sh-why">${esc(p.why)}</p>
        <p class="sh-links"><span class="sh-lab">Case</span><a href="/case-files/${p.cs[1]}/">Case #${p.cs[0]}</a><span class="sh-name">${esc(p.cs[2])}</span></p>
        <p class="sh-links"><span class="sh-lab">Skill</span><a href="/skills/${p.sk[0]}/">/${p.sk[0]}</a><span class="sh-name">${esc(p.sk[1][0].toUpperCase() + p.sk[1].slice(1))}</span></p>
        <div class="sh-rule">
          <div class="sh-rule-bar"><span class="sh-lab">Rule for your agent</span><button type="button" class="btn quiet sh-copy" data-target="sh-rule-${p.id}">Copy</button></div>
          <pre><code id="sh-rule-${p.id}">${esc(p.rule)}</code></pre>
        </div>
      </article>`).join('\n');
const five = everyone.map(([n, line]) => `        <li><a href="/skills/${n}/">/${n}</a><span class="cs">${esc(line)}</span></li>`).join('\n');
const block = `<h2>Start here</h2>
    <p class="h2sub">Pick the problem that sounds like yours. Each one leads to the case that measured it, a skill that does the work for you, and a rule you can paste into your rules file.</p>
    <div class="sh-grid">
${cards}
    </div>
    <h2>5 skills for almost everyone</h2>
    <p class="h2sub">If none of the problems above fits, these five help in most setups.</p>
    <ul class="all sh-five">
${five}
    </ul>
    `;
export default {
  name: 'p03-start-here',
  edits: [
    { find: '<h1>Case Files</h1>', replace: '<h1>Start here</h1>' },
    { find: '<h2>The cases</h2>', before: block },
  ],
  css: `
.sh-grid{display:grid;gap:1.1rem;margin:1rem 0 2rem}
.sh-card{padding:1.1rem 1.2rem 1.2rem;border:1px solid var(--border);border-radius:.6rem;background:var(--surface);min-width:0}
.sh-card h3{margin:0 0 .3rem;font-size:1.15rem;line-height:1.4}
.sh-why{margin:0 0 .8rem;color:var(--soft)}
.sh-links{display:flex;flex-wrap:wrap;align-items:baseline;gap:.2rem .7rem;margin:.25rem 0}
.sh-lab{flex:none;min-width:4.2rem;font-size:.75rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--learn)}
.sh-links a{font-family:var(--mono);font-weight:700;color:var(--accent);text-decoration:none}
.sh-name{color:var(--muted);font-size:.875rem}
.sh-rule{margin-top:.9rem}
.sh-rule-bar{display:flex;align-items:center;justify-content:space-between;gap:.8rem}
.sh-rule pre{margin:.4rem 0 0;white-space:pre-wrap;overflow-wrap:anywhere;font-size:.8125rem;border-left:2px solid var(--learn)}
.sh-copy{min-height:2rem}
.sh-five a{color:var(--accent)}
@media (max-width:40rem){.sh-lab{min-width:0;flex-basis:100%}.sh-card{padding:1rem}}
`,
  script: `(function(){document.querySelectorAll('.sh-copy').forEach(function(b){b.addEventListener('click',function(){var el=document.getElementById(b.getAttribute('data-target'));if(!el)return;var t=el.textContent;function done(){var o=b.textContent;b.textContent='Copied';setTimeout(function(){b.textContent='Copy';},1600);}if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(done,function(){});}else{var r=document.createRange();r.selectNodeContents(el);var s=window.getSelection();s.removeAllRanges();s.addRange(r);try{document.execCommand('copy');done();}catch(e){}s.removeAllRanges();}});});})();`,
};
