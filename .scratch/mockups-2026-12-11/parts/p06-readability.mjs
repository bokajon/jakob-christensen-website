// Case readability: short finding box, chart titles as statements, note on why there are no error bars.
export default {
  name: 'p06-readability',
  css: `
.sf-box{margin:0 0 1.2rem;padding:.9rem 1.1rem 1rem;border:1px solid var(--border);border-left:3px solid var(--learn);border-radius:.6rem;background:var(--surface)}
.sf-box .sf-h{margin:0 0 .4rem;font-size:.75rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--learn)}
.sf-box p{margin:0;font-size:1rem;line-height:1.5}
.sf-box p + p{margin-top:.5rem}
.sf-box .sf-ref{color:var(--muted);font-size:.92rem}
.figbox .figt{font-size:1.05rem;line-height:1.35}
.figbox .fig-note{margin:-.3rem 0 .7rem;font-size:.8rem;color:var(--muted)}
`,
  edits: [
    {
      find: `<p class="tldr">`,
      before: `<aside class="sf-box" aria-labelledby="sf-h"><p class="sf-h" id="sf-h">Short finding</p>
    <p>Across 320 runs on 22 real coding jobs, Opus and Sonnet with high effort solved every run, Sonnet solved 76 of 80 and Haiku 73 of 80. Sonnet with high effort cost about half of Opus per solved run or less, 0.59 dollars against 1.14 on the first 18 jobs and 1.42 against 3.21 on the four larger jobs.</p>
    <p class="sf-ref">One belief did not hold up: the bigger model did not need fewer attempts to save tokens, because Opus wrote a median of 11,316 output tokens per run against 8,222 for Sonnet.</p></aside>
    `,
    },
    {
      find: `A finished job cost 0.19 dollars on Haiku and 1.14 on Opus in the first 18 jobs, and 0.63 and 3.21 on the four larger jobs of round 2. In every group the cost rose in the order Haiku, Sonnet, Sonnet with high effort, Opus</p>`,
      replace: `A finished job cost six times as much on Opus as on Haiku in the first 18 jobs (1.14 dollars against 0.19), and the cost rose from Haiku to Sonnet to Sonnet with high effort to Opus in every group</p>`,
    },
    {
      find: `<p class="figt">How often the smaller model may fail before the bigger one is cheaper</p>`,
      replace: `<p class="figt">In all five setups the smaller model failed 0 to 12 % of its runs, far below the 42 to 81 % at which the bigger model would have been cheaper</p>`,
    },
    {
      find: `per setup and size of job, in dollars. All bars share one scale.</p>`,
      after: `
      <p class="fig-note">No error bars: the page gives ranges only for differences and ratios between setups, not for each bar, so a range drawn on a bar would be invented. Those ranges are in the text below.</p>`,
    },
  ],
};
