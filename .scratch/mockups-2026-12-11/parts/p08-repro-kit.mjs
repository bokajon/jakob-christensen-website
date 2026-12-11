// "Reproduce it on your repo" block for Case #006, placed before the "Rules for your agent" h2.
export default {
  name: 'p08-repro-kit',
  css: `
.kit-box{margin:2.2rem 0 1.5rem;border:1px solid var(--border-strong);border-left:3px solid var(--learn);border-radius:12px;padding:1.1rem 1.3rem;background:rgba(255,255,255,.02)}
.kit-box h2{margin:0 0 .4rem}
.kit-lead{margin:0 0 1rem;color:var(--muted)}
.kit-steps{list-style:none;counter-reset:kit;margin:0 0 1.1rem;padding:0;display:grid;gap:.7rem}
.kit-steps li{counter-increment:kit;position:relative;padding-left:2.4rem}
.kit-steps li::before{content:counter(kit);position:absolute;left:0;top:.05rem;width:1.7rem;height:1.7rem;border-radius:50%;border:1px solid var(--accent);color:var(--accent);display:grid;place-items:center;font-weight:600;font-size:.9rem}
.kit-steps b{display:block}
.kit-has{margin:0 0 1.1rem;padding:.7rem .9rem;border-radius:8px;background:rgba(123,142,198,.08)}
.kit-has h3{margin:0 0 .4rem;font-size:1rem;color:var(--learn)}
.kit-has ul{margin:0;padding-left:1.2rem}
.kit-ph{display:inline-block;border:1px dashed var(--learn);color:var(--learn);border-radius:6px;padding:0 .4rem;font-size:.85em}
.kit-dl{margin:0 0 .9rem}
.kit-send{margin:0}`,
  edits: [
    { find: '<h2>Rules for your agent<span class="h2-note">',
      before: `<section class="kit-box" id="reproduce">
      <h2>Reproduce it on your repo</h2>
      <p class="kit-lead">My numbers come from one person's game project. Yours may differ, so run the same test on your own code and compare.</p>
      <ol class="kit-steps">
        <li><b>Pick jobs you have already finished.</b> Choose a few changes from your history, ideally some small ones and some bugs that took more than one try.</li>
        <li><b>Let it run on your repo.</b> The kit starts each job in a fresh folder with the code as it was just before your change, once per setup: Haiku, Sonnet, Sonnet with high effort and Opus.</li>
        <li><b>Read the table.</b> The kit checks every run against hidden tests taken from your original change and prints the solved runs and the cost per finished job at list price.</li>
      </ol>
      <div class="kit-has"><h3>What is in the kit</h3><ul>
        <li>A runner script that starts every job on all four setups in a fresh folder.</li>
        <li>A job file where you write the brief and name the hidden tests for each job.</li>
        <li>A checker that runs the hidden tests and marks a run solved or failed.</li>
        <li>A cost tally from the figure Claude Code reports for each run, failed runs included.</li>
        <li>A results table in the same layout as the one on this page.</li>
      </ul></div>
      <p class="kit-dl"><a class="btn" href="/downloads/smaller-model-test-kit.zip" download title="Download the test kit as a ZIP file"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11m0 0l-5-5m5 5l5-5M5 20h14"/></svg> Download the test kit (ZIP)</a> <span class="kit-ph">Placeholder: file name</span></p>
      <p class="kit-send">Ran it? Send me your result: <a class="mail-copy" href="mailto:jak.christensen@gmail.com" title="jak.christensen@gmail.com" data-mail="jak.christensen@gmail.com">jak.christensen@gmail.com</a></p>
    </section>
    ` },
  ],
};
