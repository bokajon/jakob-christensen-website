// Three small panels: compatibility table, team note on a rule, "New since" list. Facts from the live skill pages.
const T = 'any', CC = 'cc', DK = 'dk';
// tag = how the skills page marks it: any = "for any coding agent", cc = "for Claude Code", dk = "for Claude Code Desktop". win = Windows only per its page.
const skills = [
  ['mission-brief', T], ['cheap-agents', T], ['lanes', T, 'win'], ['fresh', T], ['now-and-then', T], ['touch-grass', T],
  ['cold-case', DK], ['chop-shop', T], ['sprite-shop', T], ['kiln', T], ['workaround', T], ['reroll', T],
  ['cleanup-crew', DK], ['strays', T], ['tidy-sessions', DK], ['tidy-worktrees', T], ['stamped', DK], ['attic', DK],
  ['morning-paper', DK, 'win'], ['lost-and-found', CC], ['fingerprints', T], ['nothing-lost', T], ['lie-detector', T],
  ['blindfold', T], ['measure-ui', T], ['media-review', T], ['am-i-done', DK],
];
const NT = '<span class="sm-nt">not tested</span>', YES = '<span class="sm-yes">marked yes</span>';
const row = ([n, tag, win]) => `<tr><th scope="row"><a href="/skills/${n}/">/${n}</a></th>
<td>${tag === CC || tag === T ? YES : NT}</td><td>${tag === DK ? YES : NT}</td><td>${tag === T ? YES : NT}</td>
<td>${win ? '<span class="sm-yes">needs Windows</span>' : '<span class="sm-yes">my system</span>'}</td><td>${win ? '<span class="sm-no">no</span>' : NT}</td><td>${win ? '<span class="sm-no">no</span>' : NT}</td></tr>`;
const changes = [
  ['2026-12-11', 'Case #005 now has a controlled test: the same four tasks with a fresh and with a full context, 72 runs on Sonnet 5.5.'],
  ['2026-12-11', 'Every case has a plain title now, for example Case #001: The Empty Wallet and Case #002: The Stopwatch. The addresses stay the same.'],
  ['2026-12-11', 'Skill pages got process diagrams, for example for /mission-brief, /morning-paper, /reroll, /workaround, /stamped, /sweep and /sprite-shop.'],
  ['2026-12-11', 'All ten Case Files and the skill pages were read through again and reworded where a sentence could not be understood alone.'],
  ['2026-12-11', 'The Case Files list shows each case with its title above and its summary below.'],
  ['2026-12-11', 'The Skills page marks each crew section with its icon instead of a number.'],
  ['2026-12-11', 'On Case #006 the bars of the break-even chart have one even background.'],
  ['2026-12-11', 'Case pages and skill pages keep the reading line to the text column, so lines are shorter.'],
];
export default {
  name: 'p09-small-things',
  css: `
.sm-wrap{display:grid;gap:1.6rem;margin:2.2rem 0}
.sm-panel{border:1px solid var(--border-strong);border-radius:12px;padding:1.1rem 1.3rem;background:rgba(255,255,255,.02)}
.sm-panel h2{margin:0 0 .3rem;font-size:1.4rem}
.sm-sub{margin:0 0 .9rem;color:var(--muted)}
.sm-scroll{overflow:auto;max-height:24rem;border:1px solid var(--border);border-radius:8px}
.sm-tab{border-collapse:collapse;width:100%;font-size:.9rem}
.sm-tab th,.sm-tab td{padding:.35rem .6rem;border-bottom:1px solid var(--border);text-align:left;white-space:nowrap}
.sm-tab thead th{position:sticky;top:0;background:#1c1a19;color:var(--muted);font-weight:600;z-index:1}
.sm-tab tbody th a{color:var(--accent);text-decoration:none;font-weight:500}
.sm-yes{color:var(--fg)}
.sm-nt{color:var(--muted);opacity:.7}
.sm-no{color:var(--fg);font-weight:600}
.sm-note{margin:.7rem 0 0;font-size:.85rem;color:var(--muted)}
.sm-rule{border-top:1px solid var(--border);padding:1rem 0 .2rem;display:grid;grid-template-columns:2.2rem minmax(0,1fr);column-gap:.8rem}
.sm-rule::before{content:"01";font-weight:700;color:var(--accent);line-height:1.5rem}
.sm-rule h3{margin:0 0 .4rem;font-size:1.1rem}
.sm-rule p{margin:0;color:var(--soft)}
.sm-team{grid-column:2;margin:.8rem 0 .8rem;padding:.6rem .9rem;border-radius:8px;border:1px solid var(--learn);background:rgba(123,142,198,.1);font-size:.95rem}
.sm-team b{color:var(--learn);text-transform:uppercase;letter-spacing:.08em;font-size:.75rem;margin-right:.5rem}
.sm-ph{display:inline-block;border:1px dashed var(--learn);color:var(--learn);border-radius:6px;padding:0 .4rem;font-size:.8em}
.sm-newhead{display:flex;justify-content:space-between;align-items:flex-start;gap:1rem}
.sm-rss{flex:none;display:inline-flex;align-items:center;gap:.35rem;border:1px solid var(--border-strong);border-radius:999px;padding:.25rem .8rem;font-size:.8rem;color:var(--muted);text-decoration:none}
.sm-rss:hover,.sm-rss:focus-visible{color:var(--accent);border-color:var(--accent);background:rgba(218,174,70,.1)}
.sm-new{list-style:none;margin:0;padding:0}
.sm-new li{display:grid;grid-template-columns:6.5rem minmax(0,1fr);gap:.8rem;padding:.5rem 0;border-top:1px solid var(--border)}
.sm-new time{color:var(--learn);font-variant-numeric:tabular-nums}`,
  edits: [
    { find: '<h2>The cases</h2>',
      before: `<div class="sm-wrap">
<section class="sm-panel" id="compat"><h2>Where the skills run</h2>
<p class="sm-sub">What each skill page says about the agent and the system. Anything the page does not say is shown as not tested.</p>
<div class="sm-scroll"><table class="sm-tab"><thead><tr><th>Skill</th><th>Claude Code CLI</th><th>Claude Code Desktop</th><th>Codex</th><th>Windows</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
${skills.map(row).join('\n')}
</tbody></table></div>
<p class="sm-note">Marked yes means the Skills page tags the skill for that agent. I use Windows 10 myself, so that is the only system I tested. A skill tagged for any coding agent counts for Claude Code and Codex, one tagged for Claude Code Desktop was not tested in the CLI or in Codex.</p></section>

<section class="sm-panel" id="team-note"><h2>A note for teams</h2>
<p class="sm-sub">Some rules assume you work alone. Where that matters, the rule gets a team note under it.</p>
<div class="sm-rule"><div><h3>Merge before you say done</h3><p>Commit your own finished work and, where the project's workflow and the user allow it, merge it into the default branch before you report a session as done. Then push it if a remote exists, otherwise say that it stays local.</p></div>
<div class="sm-team"><b>In a team</b>Open a pull request instead of merging into main. Say in your report that the pull request is open and not merged.</div></div>
<p class="sm-note"><span class="sm-ph">Placeholder</span> The wording of the team note is an example, not yet on the rule.</p></section>

<section class="sm-panel" id="new-since"><div class="sm-newhead"><div><h2>New since</h2><p class="sm-sub">The last eight changes you can see on this site.</p></div>
<a class="sm-rss" href="/feed.xml" title="Follow the changes of this site in a feed reader (RSS)"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16"/><circle cx="5" cy="19" r="1.2" fill="currentColor"/></svg>RSS</a></div>
<ul class="sm-new">
${changes.map(([d, t]) => `<li><time datetime="${d}">${d}</time><span>${t}</span></li>`).join('\n')}
</ul></section>
</div>
    ` },
  ],
};
