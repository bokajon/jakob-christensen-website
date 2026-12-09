# 2 Rules + 2 Habits to pick the right model

Jakob Christensen · 2026-12-08

My setup: one person on Windows 10, working alone, with changes going straight onto the main branch without a review.

Measured 5 to 8 December 2026 with Claude Haiku 5.5, Sonnet 5.5 and Opus 5.5 in Claude Code.

I use Opus for hard jobs and Sonnet for building, and I never checked whether that pays. So I ran 18 real coding jobs on four setups, 240 runs in all: Opus solved 60 of 60 runs, Sonnet 56, Haiku 53, and a finished job cost Opus 2.3 times as much as Sonnet. Sonnet with the effort setting on high also solved 60 of 60, for about half of what Opus cost.

**Relevant skills:** [/cheap-agents](https://jakobchristensen.com/skills/cheap-agents/)

A model that costs twice as much per token has to finish more of my jobs or finish them with less work to be worth it, and I wanted to see which of the two happens.

A first pilot with ten jobs and 40 runs had two weaknesses. It mixed two model generations because the names sonnet and opus changed meaning halfway through, and 39 of the 40 runs passed, so no job could show a difference. This is the larger version. It uses fixed model versions (Claude Haiku 5.5, Sonnet 5.5 and Opus 5.5) and four setups: Haiku, Sonnet, Sonnet with a high effort setting, and Opus. The jobs are real changes from the history of my game project and of this website, each with a test that says whether the result is right. Ten jobs ran twice per setup: five small ones (one function or one rule) and five where the brief describes a whole module or a change across several files. Eight further jobs are bugs that took me more than one try to fix, and each ran five times per setup. The brief says what goes wrong and not where. The test stayed hidden from the agent. That makes 240 runs, and I counted how many passed, what each cost and how long it took.

Rule of thumb: **Start with the smaller model and move up only when a test fails.** Across all 240 runs Opus failed none and the three smaller setups failed 11 of 180, so the rerun on the larger model is rarely needed and starting small saves money on the rest. Sonnet with high effort also failed none, at 0.59 dollars per finished job against 1.14 for Opus.

## What a finished job cost

A finished job cost 0.19 dollars on Haiku and 1.14 on Opus, and the order held for every size of job. Total cost of the runs divided by the runs that passed, per setup and size of job. The bars share one scale.

| Jobs | Haiku | Sonnet | Sonnet, high effort | Opus |
| --- | --- | --- | --- | --- |
| Jobs 1 to 5, the small jobs | 0.10 dollars (10 of 10 solved) | 0.41 dollars (10 of 10 solved) | 0.44 dollars (10 of 10 solved) | 0.77 dollars (10 of 10 solved) |
| Jobs 6 to 10, a module from a long brief | 0.42 dollars (8 of 10 solved) | 0.80 dollars (8 of 10 solved) | 0.98 dollars (10 of 10 solved) | 1.61 dollars (10 of 10 solved) |
| Jobs 11 to 18, bugs that took me more than one try | 0.16 dollars (35 of 40 solved) | 0.44 dollars (38 of 40 solved) | 0.54 dollars (40 of 40 solved) | 1.11 dollars (40 of 40 solved) |
| All 18 jobs | 0.19 dollars (53 of 60 solved) | 0.49 dollars (56 of 60 solved) | 0.59 dollars (60 of 60 solved) | 1.14 dollars (60 of 60 solved) |

The cost is the figure Claude Code reports for each run at API list prices, failed runs included. The small jobs and the module jobs ran twice per setup (10 runs each), the bug jobs five times (40 runs each). How this was measured is at the end of the page.

## What the 240 runs showed

On the five small jobs all four setups solved every run, 10 of 10 each. Opus cost 0.36 dollars more per run than Sonnet (interval plus 0.23 to plus 0.49), Haiku 0.31 dollars less. The setups only differ in what they cost: a finished small job was 0.10 dollars on Haiku, 0.41 on Sonnet and 0.77 on Opus.

On the five module jobs Opus and Sonnet with high effort solved 10 of 10 runs, Sonnet and Haiku 8 of 10. All four missed runs are the physics job (a barn frame that falls), where one of 18 hidden tests stayed red. Opus cost 1.61 dollars per run against 0.64 for Sonnet, and it took 94 seconds longer per job on average (interval plus 53 to plus 142 seconds).

On the eight bug jobs Opus solved 40 of 40 runs, Sonnet with high effort 40 of 40, Sonnet 38 of 40 and Haiku 35 of 40. Haiku's misses are five of five runs on one job, the second review round of the checker tool, where the agents could not run the Python tests at all (see the limits at the end), and Haiku wrote far more output per run than the others (median 24,493 tokens against 8,472 for Sonnet). Sonnet missed one run of the ground-foes bug (10 of 11 hidden tests green) and one run of the frontmatter bug, where it said it could not run Python and changed nothing.

| Jobs | Setup | Runs solved | Average cost of a run | Cost of a finished job | Median time of a run |
| --- | --- | --- | --- | --- | --- |
| Five small jobs | Haiku | 10 of 10 | 0.10 dollars | 0.10 dollars | 77 s |
| Five small jobs | Sonnet | 10 of 10 | 0.41 dollars | 0.41 dollars | 39 s |
| Five small jobs | Sonnet, high effort | 10 of 10 | 0.44 dollars | 0.44 dollars | 64 s |
| Five small jobs | Opus | 10 of 10 | 0.77 dollars | 0.77 dollars | 67 s |
| Five module jobs | Haiku | 8 of 10 | 0.33 dollars | 0.42 dollars | 354 s |
| Five module jobs | Sonnet | 8 of 10 | 0.64 dollars | 0.80 dollars | 141 s |
| Five module jobs | Sonnet, high effort | 10 of 10 | 0.98 dollars | 0.98 dollars | 282 s |
| Five module jobs | Opus | 10 of 10 | 1.61 dollars | 1.61 dollars | 288 s |
| Eight bug jobs | Haiku | 35 of 40 | 0.14 dollars | 0.16 dollars | 118 s |
| Eight bug jobs | Sonnet | 38 of 40 | 0.42 dollars | 0.44 dollars | 77 s |
| Eight bug jobs | Sonnet, high effort | 40 of 40 | 0.54 dollars | 0.54 dollars | 123 s |
| Eight bug jobs | Opus | 40 of 40 | 1.11 dollars | 1.11 dollars | 150 s |
| All 18 jobs | Haiku | 53 of 60 | 0.16 dollars | 0.19 dollars | 120 s |
| All 18 jobs | Sonnet | 56 of 60 | 0.45 dollars | 0.49 dollars | 77 s |
| All 18 jobs | Sonnet, high effort | 60 of 60 | 0.59 dollars | 0.59 dollars | 123 s |
| All 18 jobs | Opus | 60 of 60 | 1.14 dollars | 1.14 dollars | 149 s |

Over all 18 jobs, with each job counted once, Opus cost plus 0.68 (interval plus 0.54 to plus 0.84) dollars more per run than Sonnet and solved plus 7.8 (interval plus 0.0 to plus 21.1) points more of its runs. Sonnet with high effort cost plus 0.16 (interval plus 0.09 to plus 0.24) dollars more and solved plus 7.8 (interval plus 0.0 to plus 20.0) points more. Haiku cost 0.29 dollars less (interval 0.27 to 0.33 less) and its share of solved runs was minus 3.3 (interval minus 15.6 to plus 4.4) points against Sonnet, so the gap could be zero or a loss. The solved-run intervals of Opus and Sonnet with high effort start at zero, so I cannot rule out that the difference is nothing. The cost differences are clear.

Per finished job Opus cost 2.3 times as much as Sonnet (interval 2.0 to 2.7), Sonnet with high effort 1.2 times (interval 1.1 to 1.4) and Haiku 0.38 times (interval 0.27 to 0.50). Opus was slower too: its time was 49 seconds longer per job than Sonnet's (interval plus 21 to plus 78 seconds). Haiku was 86 seconds slower per job (interval plus 46 to plus 127 seconds), because it needed more requests and more output.

### Where the runs failed

Opus failed no run in the study. The 11 misses of the three smaller setups sit on four jobs. The physics job (job 10) was missed by both Haiku runs and both Sonnet runs, each with 17 of 18 hidden tests green, and solved by all four runs with high effort or Opus. Job 17, the second review round of the checker tool, was missed by all five Haiku runs. Job 12, the ground foes that stand still, and job 18, the unquoted colon in the frontmatter, each cost Sonnet one run. High effort missed none, but the one job where it made the difference is a single physics job, which is too thin to call high effort better than Sonnet in general.

Opus never failing also limits what the study can show. When a model already solves everything, the share of solved runs cannot rise further, so these jobs cannot tell what the extra price of Opus buys on harder ones. I picked the eight bug jobs because Opus was most expensive on them in trial runs, not because any model failed them, so they are bigger jobs rather than harder ones. What the numbers support is that Sonnet solves jobs like these almost as often for less than half the price, not that Opus is never needed.

### How readable the passing changes were

A passing test does not say whether the change is one a colleague would want to keep, so I had the passing changes read blind. Two readers scored 49 changes from 13 jobs, one per setup and job (the passing run with the lowest run number, fixed in advance), from 1 to 5 for readability, for how well the size of the change fits the task, and for maintainability. The model names were removed and the order was shuffled for each job. The means were Haiku 3.50 (interval 3.06 to 3.91), Sonnet 3.39 (interval 3.03 to 3.75), Sonnet, high effort 3.86 (interval 3.58 to 4.13), Opus 3.64 (interval 3.31 to 3.91). The intervals overlap, so no setup wrote changes that were clearly easier to keep. The changes differ in size: on average Haiku 180, Sonnet 127, Sonnet, high effort 219, Opus 209 changed lines.

Treat this as weak evidence. Both readers are Sonnet, the rankings of the two readers agreed only moderately (a rank correlation of 0.53 on average, from -0.5 to 1.0 on single jobs), and the readers picked out 3 of 4 known bad changes, which met the bar of 3 of 4 that I had set before reading any result.

## When starting small stops paying

Starting on Sonnet and rerunning on Opus only after a failed test stays cheaper than using Opus for everything until Sonnet fails more than about 43 % of runs. In my runs it failed 7 % (4 of 60). Move the slider to see where the two costs cross.

The formula: cost per finished job with Sonnet first = 0.45 dollars + p x 1.61 dollars, where p is the share of runs where Sonnet fails its test and 1.61 dollars is the price of a rerun (the one rerun I ran and, for the other three, the average Opus run of the same job). Opus only costs 1.14 dollars. The two are equal at p = 43 %. At my 7 % Sonnet first costs about 0.56 dollars. The calculation counts dollars only, not waiting time. (The page has a slider for p.)

The same calculation for a ladder with three steps shows how far the idea goes. Opus for everything costs 1.14 dollars per finished job, Sonnet first and Opus after a failed test 0.56, and Haiku first, then Sonnet, then Opus 0.28. The ladder assumes that every rerun solves the job and it counts no waiting time, and Haiku's runs were slower, so I treat it as a ceiling on the saving and not as a promise.

## How I use the two models today

Between 7 October and 1 December Opus carried 61 % of the usage of my main conversations and Sonnet 23 %, counted at API list prices. By number of sessions the picture is different: of my 2,201 main sessions 785 ran mostly on Opus (36 %), 1,173 on Sonnet (53 %), 215 on Haiku (10 %) and 27 on Fable, another Claude model (1 %), counted by the model that gave most of the answers, so Opus carried most of the cost in a little over a third of the sessions. Of my 747 helper agent sessions 197 ran on Opus (26 %), 411 on Sonnet (55 %), 131 on Haiku (18 %) and 8 on Fable (1 %). Of the requests of my helper agents 27 % ran on Opus (interval 16 to 38 %), and one Opus helper request cost 2.5 times as much as a Sonnet helper request (interval 2.2 to 3.2 times), which fits twice the price per token plus more tokens per request. My real sessions mix too many kinds of work to tell from them which model was worth it, and that is why I ran the controlled jobs.

## Rules for your agent (paste into CLAUDE.md or AGENTS.md)

Paste the rules into the file your agent reads at the start of every session: CLAUDE.md for Claude Code, AGENTS.md for Codex. Claude Code reads AGENTS.md only when there is no CLAUDE.md.

1. **Give a helper agent the smaller model when a test decides whether it worked.** When you hand a job to a helper agent and the job has a clear brief and a test or check that says whether it worked, start the helper on the smaller model. In Claude Code, the `model` field in a subagent's definition sets its model, and the `effort` field its effort level.

   Why: In my 240 runs a finished job cost 2.3 times as much with Opus as with Sonnet (interval 2.0 to 2.7). On the five small jobs every model solved every run, so there Opus only cost 0.36 dollars more per run. Haiku was cheapest at 0.19 dollars per finished job, but it failed all five runs of one job, a job with Python tests that no setup could run because Python was not on the list of allowed commands. So I use it only where a failed test costs little. Each job came from my own projects and had a test, so the rule fits such jobs, not open questions where nothing decides whether the result is right.

   Effect measured: same jobs, same briefs, same hidden tests, only the model changed: Sonnet solved 56 of 60 runs at 0.49 dollars per finished job, Opus 60 of 60 at 1.14 dollars.

2. **Rerun a job on the larger model after the smaller one failed its test.** If the test still fails after the smaller model's attempt, start a new run of the same job on the larger model and tell it what the test showed. Do not switch models in the middle of a run.

   Why: 4 of the 60 Sonnet runs failed: three missed a single hidden test, and in one Sonnet could not run Python. Starting every job on Sonnet and rerunning only the failures on Opus would have cost about 0.56 dollars per finished job instead of 1.14 (0.45 for the average Sonnet run plus 4 in 60 times 1.61, the price of a rerun). The one real rerun, with the failed tests' output in the brief, passed all 18 tests at 1.81 dollars, and I costed the other three at what Opus cost on the same job, which makes 1.61 dollars per rerun. Sonnet first stays cheaper until it fails more than about 43 % of runs (see the slider above). Start a new run instead of switching in the middle: in my real sessions the first request after a model switch wrote 71 % of the context to the cache anew, against 1.5 % for other requests (see Case #001).

   The saving is a calculation from these runs, and only one of the four reruns was run for real.

### What these rules cost

Every line in a rules file is read on every request. The two rules above are 496 characters as downloaded, which is about 124 tokens.

## Habits for you (an agent cannot do these)

1. **Compare models by what a finished job costs, not by the price per token.** Before you change a default model, count what a finished job cost with each model, including the runs that failed.

   Why: By the price list Opus 5.5 costs twice as much per token as Sonnet 5.5. In my runs a finished job cost 2.3 times as much, and per job the cost of an Opus run ranged from 1.2 to 4.0 times that of a Sonnet run. Opus also sent more requests (median 17 per run against 11), so the token price explains only part of the difference. Effort is a second dial: Claude Code offers five levels from low to max, and Sonnet 5.5 runs on medium unless you set another. Sonnet on high effort solved all 60 runs at 1.2 times its normal cost per finished job (interval 1.1 to 1.4), and it mattered on only one job, the physics job.

2. **Test a model on a few of your own old jobs before you trust a before and after.** To learn whether a model is worth its price for you, run a few finished jobs of your own on both models with the test hidden, instead of comparing your sessions from before and after a change.

   Why: Since 26 November Opus helpers need my permission. In my real sessions their share of helper requests then fell from 20 % to 6 %, but the interval (minus 23 to plus 10 points) includes zero, so I cannot say the rule did anything. The 240 controlled runs (140.98 dollars at list price) found the cost difference clearly (plus 0.54 to plus 0.84 dollars per run) and the difference in solved runs only faintly (plus 0 to plus 21 points).

   Effect measured: the before and after of my real sessions could not tell the models apart, the 240 controlled runs could for cost and only just for solved runs.

## Claims checked

Here are four statements about the bigger model that I read or heard, and what the price list and my runs say about each.

| Claim | Measured |
| --- | --- |
| "Opus is always better for code." | Not what I found on these jobs. Opus solved 60 of 60 runs against 56 of 60 for Sonnet, a gap of 4 runs, and Sonnet solved every run on 15 of the 18 jobs. The interval of the difference in solved runs (plus 0.0 to plus 21.1 points) starts at zero, so with 60 runs per setup I cannot call it a settled difference. |
| "The bigger model saves tokens because it needs fewer attempts." | Not in my runs. Opus wrote more output per run than Sonnet (median 11,316 against 8,222 tokens) and sent more requests (median 17 against 11). |
| "Opus costs five times as much as Sonnet." | Out of date for the current pair. The price list shows twice as much for Opus 5.5 (4 against 2 dollars per million input tokens, 20 against 10 for output), and in my runs a finished job cost 2.3 times as much. Older generations had other ratios. |
| "Opus uses up the weekly limit about five times as fast." | I found no source for it. Anthropic's help page for the Pro and Max plans names no such factor, and I did not measure how much of my limit the runs used. The study did run into the weekly limit of its account on 8 December. |

## How the numbers were measured

### Summary

- I ran 18 jobs on four setups, 80 runs on ten jobs from my game project (two per setup and job) and 160 runs on eight bug jobs (five per setup and job), and checked every run against hidden tests taken from my original change. The runs cost 140.98 dollars at list price.
- Unless a rule says Effect measured, its numbers show the problem, not whether the rule fixed it.
- One check I planned is not finished: the rerun of every failed Sonnet run on Opus (1 of 4 done). The weekly limit of the account stopped it on 8 December, and I will extend this page when it resets on 10 December.

### Measurements

| Job | What it asks | Haiku (solved, cost per run) | Sonnet (solved, cost per run) | Sonnet, high effort (solved, cost per run) | Opus (solved, cost per run) |
| --- | --- | --- | --- | --- | --- |
| 1 | new small function | 2 of 2, 0.02 dollars | 2 of 2, 0.29 dollars | 2 of 2, 0.28 dollars | 2 of 2, 0.55 dollars |
| 2 | fix a support check | 2 of 2, 0.33 dollars | 2 of 2, 0.71 dollars | 2 of 2, 0.73 dollars | 2 of 2, 0.85 dollars |
| 3 | move a helper into the game code | 2 of 2, 0.02 dollars | 2 of 2, 0.27 dollars | 2 of 2, 0.28 dollars | 2 of 2, 0.64 dollars |
| 4 | rule change for the worm | 2 of 2, 0.07 dollars | 2 of 2, 0.36 dollars | 2 of 2, 0.43 dollars | 2 of 2, 0.94 dollars |
| 5 | extend a rule for the sling | 2 of 2, 0.06 dollars | 2 of 2, 0.39 dollars | 2 of 2, 0.46 dollars | 2 of 2, 0.84 dollars |
| 6 | new module: a run as a state machine | 2 of 2, 0.02 dollars | 2 of 2, 0.32 dollars | 2 of 2, 0.41 dollars | 2 of 2, 0.75 dollars |
| 7 | new module: a run log | 2 of 2, 0.20 dollars | 2 of 2, 0.43 dollars | 2 of 2, 0.72 dollars | 2 of 2, 1.19 dollars |
| 8 | new module: a player script | 2 of 2, 0.42 dollars | 2 of 2, 0.64 dollars | 2 of 2, 1.35 dollars | 2 of 2, 1.95 dollars |
| 9 | rules: residents with hit points | 2 of 2, 0.39 dollars | 2 of 2, 0.89 dollars | 2 of 2, 1.16 dollars | 2 of 2, 2.09 dollars |
| 10 | physics: a barn frame that falls | 0 of 2, 0.63 dollars | 0 of 2, 0.91 dollars | 2 of 2, 1.26 dollars | 2 of 2, 2.08 dollars |
| 11 | bug: a planned move ends on the wrong spot | 5 of 5, 0.22 dollars | 5 of 5, 0.50 dollars | 5 of 5, 0.70 dollars | 5 of 5, 1.20 dollars |
| 12 | bug: ground foes stand still | 5 of 5, 0.28 dollars | 4 of 5, 0.60 dollars | 5 of 5, 0.68 dollars | 5 of 5, 1.21 dollars |
| 13 | bug: the ram is always mounted when driving | 5 of 5, 0.17 dollars | 5 of 5, 0.52 dollars | 5 of 5, 0.73 dollars | 5 of 5, 1.58 dollars |
| 14 | bug: a lit oven draws every swarm | 5 of 5, 0.03 dollars | 5 of 5, 0.35 dollars | 5 of 5, 0.37 dollars | 5 of 5, 0.82 dollars |
| 15 | bug: shots to the right of a foe land too early | 5 of 5, 0.29 dollars | 5 of 5, 0.50 dollars | 5 of 5, 0.58 dollars | 5 of 5, 1.26 dollars |
| 16 | bug: the menu showcase shows too many districts | 5 of 5, 0.03 dollars | 5 of 5, 0.28 dollars | 5 of 5, 0.33 dollars | 5 of 5, 0.69 dollars |
| 17 | checker tool: second review round of fixes | 0 of 5, 0.03 dollars | 5 of 5, 0.25 dollars | 5 of 5, 0.33 dollars | 5 of 5, 0.80 dollars |
| 18 | checker tool: unquoted colon in frontmatter | 5 of 5, 0.07 dollars | 4 of 5, 0.34 dollars | 5 of 5, 0.58 dollars | 5 of 5, 1.35 dollars |

The cost figures are the average cost of the runs of a setup on a job. Over all 18 jobs the average difference in cost per run between Opus and Sonnet, with each job counted once, was plus 0.68 (interval plus 0.54 to plus 0.84) dollars, the average difference in time plus 49 (interval plus 21 to plus 78) seconds and the difference in the share of solved runs plus 7.8 (interval plus 0.0 to plus 21.1) points.

### Method and limitations

- Each run started in a fresh folder with the code as it was just before my original change, without the docs, art and Markdown files. Where a job needed images or sounds that the export leaves out, I added empty placeholder files so that the tests could load. One headless run of Claude Code (claude -p) got the brief and could read, edit and write files, search, run the test runner and the type checker, and look at the git status and diff. It had no web access. My own settings, hooks and global rules file were switched off, and the hooks of the project were removed, so these runs show the models without my setup.
- Every run of the first ten jobs and the six bugs from my game project started with a rules file of project text that had nothing to do with the job, so that the start was about the size of my real sessions (median 75k tokens at the first request over all runs). The two jobs from this website kept the rules file of the website repository.
- A run counts as solved when all hidden tests of my original change pass (between 2 and 71 tests per job). The agent never saw them and wrote its own tests. I checked every job before the runs: the hidden test is red on the code before my change and green on the code after it.
- The two website jobs run Python tests, and Python commands were not on the list of commands the agent could run, because the list was written for the game project. Every setup was equally affected, but the agents had to work without running the checker, which is where Haiku failed five of five runs and one Sonnet run changed nothing. I counted those runs as failures and did not filter them out afterwards.
- The cost is the figure Claude Code reports for each run at API list prices, not what my subscription charges, and I did not measure how much of my weekly limit the runs used. The time includes waiting for the API and the other runs that ran at the same time, because three runs were active at once. I did not record the load of the machine.
- Budget caps per run were set and a limit of 80 turns and 60 minutes for the bug jobs. The caps per run for the first ten jobs were 4 dollars for Haiku and Sonnet, 6 for Sonnet with high effort and 8 for Opus, and for the bug jobs 6, 8, 10 and 12 dollars. 0 counted runs ended without a normal finish and the most expensive run cost 2.12 dollars.
- I fixed the model versions per run (Claude Haiku 5.5, Sonnet 5.5, Opus 5.5) and read the version Claude Code reported. Claude Code also sends small side requests to Haiku in every run, so Haiku appears as a second model in the report of the other setups. The set effort was high only for the setup called high effort, every other run used the default of its model.
- I wrote the briefs from my original changes. The module jobs (6 to 9) are a brief that nearly sketches the code, so they test how well a model follows a long description more than how it solves an open problem. The bug jobs describe what goes wrong and not where. All jobs are changes that my own sessions had already solved, with Claude as co-author in the commit lines, which could favour Claude models.
- To find jobs that can make Opus fail, I first ran two Opus runs on each of 15 candidate bugs. Opus solved 30 of 30, so no job showed the mixed result I had planned to select by. I took the eight candidates with the highest Opus cost in those trial runs instead (cost as a stand-in for hard), which means the bug jobs are selected for effort and not for failure. The trial runs cost 27.00 dollars and are not part of any number above.
- Runs that failed for a reason outside the model do not count. Two runs of the first ten jobs stopped on a session limit and ran again, three runs of the bug jobs ran while the disk was full and ran again, and the cost of those partial runs is not in the table. One more run (Sonnet with high effort on the menu showcase bug) lost its test result when the disk filled up, so I applied its saved change to a fresh copy of the code and ran the hidden tests again: it passed all 71. I count it as solved, so Sonnet with high effort stands at 60 of 60, and without this correction it would be 59 of 60 (39 of 40 on the bug jobs). Its original result line is kept and the rerun is listed in a separate file. All discarded runs are kept apart.
- There are two runs per setup on each of the first ten jobs and five on each bug job. One failed run moves the solved share of the small jobs by 10 points and of the bug jobs by 2.5. The intervals come from drawing whole jobs again with replacement (1,000 draws, seed 7), because the runs of one job resemble each other. With 18 jobs they are wide.
- The break-even of 43 % is a calculation from these runs, not a measurement. It uses the average Sonnet run (0.45 dollars) and 1.61 dollars as the price of a rerun: the four failed Sonnet runs sit on three jobs, one of them was really rerun on Opus with the test output in the brief (passed, 1.81 dollars, where the average for that job was 2.08), and for the other three I took the average Opus run of the same job, because the weekly limit of the account was reached. If every rerun cost as much as the one I ran, the break-even would be 38 %. It counts dollars only, so waiting time is not in it. The failure share of 7 % is 4 runs in 60, so it is a rough figure.
- The blind rating covers 49 of the passing changes (13 jobs: the five module jobs and eight of the bug jobs), not all 229. Per job and setup only the passing run with the lowest run number was rated, which I fixed before reading any rating. The two readers are Sonnet, so their taste is one family's taste. Their rankings of a job agreed with a mean rank correlation of 0.53, and on the menu showcase bug and the checker review round they ranked the changes in opposite order. A calibration with known bad changes was passed 3 of 4 times against a bar of 3 of 4 set in advance. A first attempt that rated only three jobs before the weekly limit stopped it is not used.
- One person, one machine, 16 jobs from one game project and two from one website, written in TypeScript and Python.

## Sources

- [Anthropic, pricing](https://platform.claude.com/docs/en/about-claude/pricing): the price per million tokens of Opus 5.5 and Sonnet 5.5, twice as much for Opus
- [Claude Code, model configuration](https://code.claude.com/docs/en/model-config): model aliases and defaults, no numbers on which model is better for what
- [Claude Code, costs](https://code.claude.com/docs/en/costs): costs grow with the context, and Opus as the default is named as a usual reason for high spending
- [Anthropic, effort](https://platform.claude.com/docs/en/build-with-claude/effort): effort as a second setting next to the model, read only as an overview
- [Using Claude Code with your Pro or Max plan](https://support.claude.com/en/articles/11145838): weekly and 5-hour limits, no factor between models

