// Fact sheet block for a skill page: compact two-column definition list.
export default {
  name: 'p04-factsheet',
  css: `
.fact-sheet{margin:1.4rem 0 1.6rem;border:1px solid var(--border);border-radius:.6rem;background:var(--surface);padding:.9rem 1.1rem 1rem}
.fact-sheet h2{margin:0 0 .6rem;font-size:.8rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
.fact-list{display:grid;grid-template-columns:minmax(7.5rem,10rem) minmax(0,1fr);gap:.45rem 1rem;margin:0;font-size:.92rem;line-height:1.45}
.fact-list dt{color:#78736e;font-weight:600}
.fact-list dd{margin:0;color:var(--fg)}
.fact-list dd code{font-size:.85em}
.fact-sheet .fact-note{margin:.7rem 0 0;font-size:.8rem;color:var(--muted)}
@media (max-width:30rem){.fact-list{grid-template-columns:1fr;gap:.1rem}.fact-list dd{margin-bottom:.5rem}}
`,
  edits: [{
    find: `The hook is set up only after your yes.</p>`,
    after: `
    <section class="fact-sheet" aria-labelledby="fact-h"><h2 id="fact-h">Fact sheet</h2>
    <dl class="fact-list">
      <dt>Reads</dt><dd>Your handoff file, the real state of your project on a resume (<code>git status</code>, branch, last commit, running jobs) and, with the optional hook, the token count in the session log.</dd>
      <dt>Writes</dt><dd>One handoff file outside your repository, a "Picked up by" line in it on a resume, and a new session title where the app allows it. Only after your yes: the hook script and one entry in your user-level <code>settings.json</code>, with a backup copy.</dd>
      <dt>Deletes</dt><dd>Nothing. The only exception is its own <code>.hook-declined</code> note, and only when you ask for the hook after saying no.</dd>
      <dt>Runs scripts</dt><dd>Only the optional hook, a short Python script that prints a reminder when the context is large. Without it, no script runs.</dd>
      <dt>Network</dt><dd>None in the skill itself.</dd>
      <dt>Needs Claude Desktop</dt><dd>No. The one-click card for a new session and the session renaming work only in the Claude desktop app. Everywhere else it prints the handoff path and a line to paste.</dd>
      <dt>OS</dt><dd>No limit named. The hook needs <code>python3</code> or <code>python</code> on the machine.</dd>
      <dt>Typical cost per run</dt><dd>Not measured.</dd>
    </dl></section>`,
  }],
};
