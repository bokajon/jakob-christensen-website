# Test the smaller model on your own jobs

This kit repeats the test of Case #006 ("Choose the smaller model first") on your code. It answers one question: on jobs you have already finished, how many runs does each setup solve, and what does a finished job cost?

You need Node 20 or newer, git and Claude Code (`claude` on your PATH). The kit has no other dependencies. It is not tied to a language: the hidden tests can be any command that exits with 0 when the job is solved.

## Three steps

1. **Add your jobs.** Copy `jobs/example-slugify` for each job and edit three things: `brief.md` (the task, written like you would tell a colleague), the folder `hidden/` (the tests of your original change, the agent never sees them) and `job.json` (`base_commit` of your repo from just before your change, and the `test_command`). Pick finished changes, a few small ones and some bugs that took you more than one try.
2. **Run it.** `node run.mjs --repo <path to your repo> --runs 2`. Each run starts in a fresh folder without `.git`, runs one headless Claude Code session with the brief, then copies the hidden tests in and runs them. Try the example first: `node run.mjs --only example-slugify --runs 1` (no `--repo` needed).
3. **Read the table.** `node report.mjs` prints solved runs and cost per finished job for each setup. Raw rows are in `results.csv`, agent output and test output of every run are in `runs/`.

## What to know before you trust it

- The cost is the figure Claude Code reports per run at API list prices, failed runs included. Your plan may charge differently.
- The runs use your own Claude Code settings. For a clean comparison turn off hooks and a long global rules file first, or the setups differ by more than the model.
- `setups.json` holds the four setups of the case (Haiku, Sonnet, Sonnet with high effort, Opus). Flag names such as `--effort` depend on your Claude Code version: check `claude --help` and edit the file if needed.
- Before a real run check each job once: the hidden tests must fail on the base code and pass on your original change. Otherwise a solved run means nothing.
- A few jobs only show a trend. Case #006 used 22 jobs and 320 runs, and even then the differences in solved runs were small.
- Each run can cost a few dollars on Opus. Start with `--runs 1`.
- This kit was checked with a stand-in for `claude` that makes a fixed edit, not with a live Claude Code run.
