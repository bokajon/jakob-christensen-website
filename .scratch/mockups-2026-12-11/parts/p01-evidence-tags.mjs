// Part 01: an evidence pill under every rule and habit title, plus one legend behind a small button.
// Why: a reader should see at a glance how firmly a rule is backed before reading its Why line.
const levels = {
  tested: ['Tested', 'ev-tested'],
  observed: ['Observed', 'ev-observed'],
  design: ['By design', 'ev-design'],
  pref: ['My preference', 'ev-pref'],
};
const titles = [
  ['Keep long output out of the conversation', 'tested'],
  ["Measure layouts, don't screenshot them", 'design'],
  ['Give helpers the cheapest model that works', 'observed'],
  ['Search first, then call helpers', 'pref'],
  ['One worktree per parallel session', 'design'],
  ['One part, one session', 'pref'],
  ['After a long break, start fresh', 'observed'],
  ['Compact while the cache is still valid', 'design'],
  ['Switch off unused MCP servers', 'design'],
  ['Watch the cache hit rate', 'pref'],
];
const pill = k => `\n          <p class="ev-row"><span class="ev-pill ${levels[k][1]}">${levels[k][0]}</span></p>`;
const edits = titles.map(([t, k]) => ({ find: `<h3 class="t">${t}</h3>`, after: pill(k) }));
edits.push({
  find: 'Paste into CLAUDE.md or AGENTS.md.</span></h2>',
  after: `
    <p class="ev-legend"><button type="button" class="ev-help" id="ev-help" aria-expanded="false" aria-controls="ev-pop"><span class="ev-q" aria-hidden="true">?</span> What do these labels mean?</button></p>
    <div class="ev-pop" id="ev-pop" role="region" aria-label="What the evidence labels mean" hidden>
      <dl>
        <dt><span class="ev-pill ev-tested">Tested</span></dt><dd>I ran a controlled test that covers this rule, and the result is on this page.</dd>
        <dt><span class="ev-pill ev-observed">Observed</span></dt><dd>I saw it in my own session logs, but no controlled test shows that the rule caused it.</dd>
        <dt><span class="ev-pill ev-design">By design</span></dt><dd>It follows from how the tool or the price list works, as the documentation describes, and I did not measure it myself.</dd>
        <dt><span class="ev-pill ev-pref">My preference</span></dt><dd>It is how I like to work, and I have no data that it pays off for you.</dd>
      </dl>
    </div>`,
});
export default {
  name: 'p01-evidence-tags',
  edits,
  css: `
.ev-row{margin:0 0 .5rem;line-height:1}
.rules .t + .ev-row{margin-top:-.1rem}
.ev-pill{display:inline-block;padding:.12rem .55rem;border:1px solid color-mix(in srgb,var(--learn) 60%,transparent);border-radius:999px;font-size:.6875rem;font-weight:700;letter-spacing:.07em;text-transform:uppercase;line-height:1.3;color:var(--learn);background:color-mix(in srgb,var(--learn) 10%,transparent);white-space:nowrap}
.ev-tested{background:color-mix(in srgb,var(--learn) 22%,transparent)}
.ev-pref{border-style:dashed}
.ev-legend{margin:.2rem 0 .8rem}
.ev-help{display:inline-flex;align-items:center;gap:.5rem;min-height:2rem;padding:.2rem .7rem .2rem .35rem;border:1px solid var(--border);border-radius:999px;background:var(--surface);color:var(--learn);font:inherit;font-size:.875rem;cursor:pointer}
.ev-help:hover,.ev-help:focus-visible,.ev-help[aria-expanded="true"]{border-color:var(--learn)}
.ev-help:focus-visible{outline:2px solid var(--learn);outline-offset:2px}
.ev-q{display:inline-grid;place-items:center;width:1.3rem;height:1.3rem;border-radius:50%;border:1px solid var(--learn);font-size:.75rem;font-weight:700}
.ev-pop{margin:0 0 1rem;padding:.9rem 1.1rem;border:1px solid var(--border);border-left:3px solid var(--learn);border-radius:.6rem;background:var(--surface);max-width:none}
.ev-pop[hidden]{display:none}
.ev-pop dl{margin:0;display:grid;grid-template-columns:max-content minmax(0,1fr);gap:.6rem 1rem;align-items:baseline}
.ev-pop dt{margin:0}.ev-pop dd{margin:0;color:var(--soft);font-size:.9375rem}
@media (max-width:40rem){.ev-pop dl{grid-template-columns:minmax(0,1fr);gap:.15rem}.ev-pop dd{margin-bottom:.6rem}}
`,
  script: `(function(){var b=document.getElementById('ev-help'),p=document.getElementById('ev-pop');if(!b||!p)return;function set(o){b.setAttribute('aria-expanded',o?'true':'false');p.hidden=!o;}b.addEventListener('click',function(){set(p.hidden);});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!p.hidden){set(false);b.focus();}});})();`,
};
