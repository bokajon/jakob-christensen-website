// "Measured" block: a /blindfold comparison with and without the skill. ALL NUMBERS ARE PLACEHOLDERS.
export default {
  name: 'p05-measured',
  css: `
.ms-block{margin:1.6rem 0;border:1px solid var(--border);border-radius:.6rem;background:var(--surface);padding:.9rem 1.1rem 1rem}
.ms-head{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem .8rem;margin:0 0 .4rem}
.ms-head h2{margin:0;font-size:.8rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
.ms-tag{display:inline-block;font-size:.72rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#121110;background:#daae46;border-radius:.3rem;padding:.12rem .45rem}
.ms-lead{margin:.2rem 0 .8rem;font-size:.92rem;color:#d9d5d1}
.ms-wrap{overflow-x:auto}
.ms-table{width:100%;border-collapse:collapse;font-size:.9rem;font-variant-numeric:tabular-nums}
.ms-table th,.ms-table td{text-align:left;padding:.5rem .7rem .5rem 0;border-top:1px solid var(--border);vertical-align:top}
.ms-table thead th{border-top:0;font-size:.7rem;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#78736e;line-height:1.3}
.ms-table tbody th{font-weight:600;color:var(--fg);white-space:nowrap}
.ms-table td b{color:var(--learn,#7b8ec6)}
.ms-note{margin:.8rem 0 0;font-size:.82rem;color:var(--muted)}
`,
  edits: [{
    find: `<p>Start it with <code>/lie-detector</code>, or ask whether something really got faster, smaller or is unused.</p>`,
    after: `
    <section class="ms-block" aria-labelledby="ms-h">
      <div class="ms-head"><h2 id="ms-h">Measured</h2><span class="ms-tag">Placeholder numbers, not a real measurement</span></div>
      <p class="ms-lead">Placeholder: the same 20 tasks, each with one claim to check, run once without the skill and once with it. Blind readers then judged each answer without knowing which run it came from.</p>
      <div class="ms-wrap"><table class="ms-table">
        <thead><tr><th scope="col">Run</th><th scope="col">Claims stated as fact without a measurement (of 20)</th><th scope="col">Claims marked "not checked" correctly (of 20)</th><th scope="col">Blind readers prefer it (of 20 pairs)</th></tr></thead>
        <tbody>
          <tr><th scope="row">Without the skill</th><td>00 (placeholder)</td><td>00 (placeholder)</td><td>00 (placeholder)</td></tr>
          <tr><th scope="row">With the skill</th><td><b>00</b> (placeholder)</td><td><b>00</b> (placeholder)</td><td><b>00</b> (placeholder)</td></tr>
        </tbody>
      </table></div>
      <p class="ms-note">The real block would show these three counts from one <a href="/skills/blindfold/"><code>/blindfold</code></a> run, plus the date, the model used, the number of tasks and a link to the Case File that holds the full data. Until then it stays out of the live page.</p>
    </section>`,
  }],
};
