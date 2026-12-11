# 2 Rules + 2 Habits to pick the right model

Jakob Christensen · 2026-12-11

My setup: one person on Windows 10, working alone, with changes going straight onto the main branch without a review.

Measured 5 to 11 December 2026 with Claude Haiku 5.5, Sonnet 5.5 and Opus 5.5 in Claude Code.

**Short finding.** Across 320 runs on 22 real coding jobs, Opus and Sonnet with high effort solved every run, Sonnet solved 76 of 80 and Haiku 73 of 80. Sonnet with high effort cost about half of Opus per solved run or less, 0.59 dollars against 1.14 on the first 18 jobs and 1.42 against 3.21 on the four larger jobs.

One belief did not hold up: the bigger model did not need fewer attempts to save tokens, because Opus wrote a median of 11,316 output tokens per run against 8,222 for Sonnet.

**Relevant skills:** [/cheap-agents](https://jakobchristensen.com/skills/cheap-agents/)

A model that costs twice as much per token is only worth it if it finishes more of my jobs or needs less work per job. I wanted to see whether either happens.

A first pilot with ten jobs and 40 runs had two weaknesses. It mixed two model generations, because the names sonnet and opus changed meaning halfway through. And 39 of the 40 runs passed, so no job could show a difference. This larger version fixes the model versions and compares four setups: Haiku, Sonnet, Sonnet with high effort, and Opus. The jobs are real changes from the history of my game project and of this website. Each has a test that decides whether the result is right, and the agent never saw it. Ten jobs ran twice per setup: five small ones (one function or one rule) and five where the brief describes a whole module or a change across several files. Eight further jobs are bugs that took me more than one try to fix, each run five times per setup, with a brief that says what goes wrong but not where. For every run I counted whether it passed, what it cost and how long it took. Opus failed none of these 18 jobs (the first 240 runs), so I added a second round: four larger jobs, five runs per setup each, 80 more runs.

Rule of thumb: **Start with the smaller model and move up only when a test fails.** Across all 320 runs, Opus and Sonnet with high effort failed none, while Sonnet and Haiku together failed 11 of their 160. So a rerun on the larger model is rarely needed, and Sonnet with high effort did the same work as Opus for about half the price or less.

## What a finished job cost

A finished job cost six times as much on Opus as on Haiku in the first 18 jobs (1.14 dollars against 0.19), and the cost rose from Haiku to Sonnet to Sonnet with high effort to Opus in every group. Each bar shows the total cost of the runs divided by the runs that passed, per setup and size of job, in dollars. All bars share one scale.

| Jobs | Haiku | Sonnet | Sonnet, high effort | Opus |
| --- | --- | --- | --- | --- |
| Jobs 1 to 5, the small jobs | 0.10 dollars (10 of 10 solved) | 0.41 dollars (10 of 10 solved) | 0.44 dollars (10 of 10 solved) | 0.77 dollars (10 of 10 solved) |
| Jobs 6 to 10, a module from a long brief | 0.42 dollars (8 of 10 solved) | 0.80 dollars (8 of 10 solved) | 0.98 dollars (10 of 10 solved) | 1.61 dollars (10 of 10 solved) |
| Jobs 11 to 18, bugs that took me more than one try | 0.16 dollars (35 of 40 solved) | 0.44 dollars (38 of 40 solved) | 0.54 dollars (40 of 40 solved) | 1.11 dollars (40 of 40 solved) |
| All 18 jobs | 0.19 dollars (53 of 60 solved) | 0.49 dollars (56 of 60 solved) | 0.59 dollars (60 of 60 solved) | 1.14 dollars (60 of 60 solved) |
| Jobs 19 to 22, larger jobs from the second round | 0.63 dollars (20 of 20 solved) | 1.05 dollars (20 of 20 solved) | 1.42 dollars (20 of 20 solved) | 3.21 dollars (20 of 20 solved) |
| All 22 jobs | 0.31 dollars (73 of 80 solved) | 0.63 dollars (76 of 80 solved) | 0.80 dollars (80 of 80 solved) | 1.66 dollars (80 of 80 solved) |

The cost is the figure Claude Code reports for each run at API list prices, failed runs included. How this was measured is at the end of the page.

## What the first 240 runs showed

On the five small jobs all four setups solved every run, 10 of 10 each. Opus cost 0.36 dollars more per run than Sonnet (the interval of plausible values runs from plus 0.23 to plus 0.49 dollars) and Haiku 0.31 dollars less.

On the five module jobs Opus and Sonnet with high effort solved 10 of 10 runs, Sonnet and Haiku 8 of 10. All four missed runs were on the physics job (a barn frame that falls), where one of 18 hidden tests stayed red. Opus took 94 seconds longer per job than Sonnet on average (interval plus 53 to plus 142 seconds).

On the eight bug jobs Opus solved 40 of 40 runs, Sonnet with high effort 40 of 40, Sonnet 38 of 40 and Haiku 35 of 40. Haiku's five misses are all five runs of one job, the second review round of the checker tool of this website, where the agents could not run the Python tests at all (see the limits at the end). Haiku also wrote far more output per run than the others (median 24,493 tokens against 8,472 for Sonnet). Sonnet missed one run each of the ground-foes bug (10 of 11 hidden tests green) and the frontmatter bug. In the frontmatter run it said it could not run Python and changed nothing.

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

Over all 18 jobs, with each job counted once, Opus cost 0.68 dollars more per run than Sonnet (interval plus 0.54 to plus 0.84 dollars) and solved 7.8 percentage points more of its runs (interval plus 0.0 to plus 21.1 percentage points). Sonnet with high effort cost 0.16 dollars more per run than Sonnet (interval plus 0.09 to plus 0.24 dollars) and solved 7.8 percentage points more of its runs (interval plus 0.0 to plus 20.0 percentage points). Haiku cost 0.29 dollars less per run than Sonnet (interval 0.27 to 0.33 less) and solved 3.3 percentage points fewer of its runs (interval minus 15.6 to plus 4.4 percentage points), so the true gap runs from a loss of 15.6 percentage points to a gain of 4.4 for Haiku. The solved-run intervals of Opus and Sonnet with high effort start at zero, so I cannot rule out that there is no difference. The cost differences are clear.

Per finished job Opus cost 2.3 times as much as Sonnet (interval 2.0 to 2.7), Sonnet with high effort 1.2 times (interval 1.1 to 1.4) and Haiku 0.38 times as much (interval 0.27 to 0.50). Opus was slower too: 49 seconds longer per job than Sonnet (interval plus 21 to plus 78 seconds). Haiku was 86 seconds slower per job than Sonnet (interval plus 46 to plus 127 seconds), because it needed more requests and more output.

### Where the runs failed

Opus failed no run in the first 240. The 11 misses of the three smaller setups sit on four jobs: the physics job (job 10) cost both Haiku runs and both Sonnet runs, the checker review round (job 17) all five Haiku runs, and the ground foes (job 12) and the frontmatter colon (job 18) one Sonnet run each. Five of Haiku's seven misses are the checker review round, where the Python tests could not be run, so they say more about my test setup than about Haiku. Without that job Haiku solved 53 of 55 runs, and both misses are the physics job. High effort and Opus solved all four physics runs, but that is the only job where high effort made a difference, which is too thin to call it better than Sonnet in general. Round 2 below adds no failed run.

That Opus never failed in the first round also limits what the study can show. When a model already solves everything, its share of solved runs cannot rise, so these jobs cannot tell what the extra price of Opus buys on harder ones. The eight bug jobs were picked for their Opus cost in trial runs, not because any model failed them, so they are bigger jobs rather than harder ones. What the numbers support is that Sonnet solves jobs like these almost as often for less than half the price, not that Opus is never needed.

### How readable the passing changes were

A passing test does not say whether the change is one a colleague would want to keep, so I had the passing changes read blind. Two readers scored 49 changes from 13 jobs (one per setup and job) from 1 to 5 on three counts: readability, how well the size of the change fits the task, and maintainability. The model names were removed and the order was shuffled for each job. The mean scores were Haiku 3.50 (interval 3.06 to 3.91), Sonnet 3.39 (interval 3.03 to 3.75), Sonnet, high effort 3.86 (interval 3.58 to 4.13), Opus 3.64 (interval 3.31 to 3.91). The intervals overlap, so no setup wrote changes that were clearly easier to keep. The changes also differ in size, averaging 180 changed lines for Haiku, 127 for Sonnet, 219 for Sonnet with high effort and 209 for Opus.

Treat this as weak evidence: both readers are Sonnet, and their rankings of the changes agreed only moderately (rank correlation from -0.5 to 1.0 on single jobs, where 1.0 means the same order and -1.0 the opposite order). The limits of the rating are listed at the end of the page.

## Round 2: four larger jobs, 80 more runs

In the first round Opus failed no job, so the study could not show what its price buys. For the second round I ran Opus twice on each of eight further candidates from my game project (16 runs, 41.98 dollars, not counted below). Of the 16 runs, 14 passed the hidden tests. One candidate failed both runs only because its hidden test demanded a hit rate that the brief does not state, so I dropped it as unfair. From the other seven I took the four where Opus cost most per run. Their briefs name the folder and say what looks wrong or what I want, not which files to change. Each of the four jobs ran five times per setup, 80 runs for 125.96 dollars, checked by hidden tests as before.

All four setups solved all 20 of their runs, so no run of round 2 failed. The Haiku and Opus runs of job 19 (the fourth robot) are replacements. The first runs of both setups ended without a cost figure (Haiku crashed with exit code 3221226505, Opus ended with exit code 1 and no result report). The second runs failed because the dependencies of my test project were broken on my machine, so the agents could not start the tests (the Opus run tried to install them 18 times). I set all four runs aside and ran the two setups a third time with working dependencies. A finished job cost 0.63 dollars on Haiku, 1.05 on Sonnet, 1.42 on Sonnet with high effort and 3.21 on Opus, so a finished job on Sonnet with high effort cost 44 % of what it cost on Opus, against 52 % in the first round.

| Setup | Runs solved | Average cost of a run | Cost of a finished job | Median time of a run |
| --- | --- | --- | --- | --- |
| Haiku | 20 of 20 | 0.63 dollars | 0.63 dollars | 405 s |
| Sonnet | 20 of 20 | 1.05 dollars | 1.05 dollars | 203 s |
| Sonnet, high effort | 20 of 20 | 1.42 dollars | 1.42 dollars | 296 s |
| Opus | 20 of 20 | 3.21 dollars | 3.21 dollars | 417 s |

Taken together, the 22 jobs and 320 runs give Haiku 73 of 80 runs at 0.31 dollars per finished job, Sonnet 76 of 80 at 0.63, Sonnet with high effort 80 of 80 at 0.80 and Opus 80 of 80 at 1.66. Even on jobs picked for their Opus cost, with plain briefs, the three smaller setups solved all 60 of their round-2 runs and Opus all 20. That still cannot show what Opus buys on harder jobs, because the smaller setups failed no more often than Opus did. The table under How the numbers were measured lists the cost per job of every setup.

## Round 3: a search for jobs Opus does not always solve

In both earlier rounds Opus solved nearly everything, so the study still could not show what its price buys. For round 3 I set out to find three jobs that Opus solves in only 30 to 70 % of its runs, to compare Sonnet with high effort against Opus where the choice matters. I picked these candidates for Opus difficulty on purpose, so they are not a fair sample of my work. I gave the search a budget of about 40 dollars, and it ended without a single such job. The 11 candidates cost 26.51 dollars in total: 21.90 for the four long-specification jobs on Opus and the five second-fix jobs on Sonnet with high effort, and 4.61 for the last two jobs. None of these runs is counted in the 320 above or in the break-even below. The 27.00 dollars of trial runs in the method notes and the 41.98 dollars of round 2 candidates are other, earlier runs.

The 11 candidates came in three kinds. Four jobs with long written specifications (several coupled rule changes in one game model) were run on Opus only, and were solved in all 6 of 6 runs. Five jobs came from my game project, where a first fix had been wrong and a second commit repaired it, and the brief named every number the hidden test checks. These ran on Sonnet with high effort only, which solved all 5 of 5 of these in a single run each, because once the numbers are in the brief the hard part, finding the cause, is gone. For the last two jobs I wrote the brief only in my own words from the time, translated, and replaced the hidden test with one that checks properties with generous limits (for example that a house switches between front and behind at most once while the drone passes). Sonnet with high effort solved the roof-stutter job and failed the house-flicker job, because it rebuilt how the houses are painted and left the code that decides front or behind untouched. Opus then solved the house-flicker job in both of its runs.

Altogether Opus passed 8 of 8 runs on five jobs and Sonnet with high effort passed 6 of 7 runs on seven jobs, with one run per job for Sonnet. Only the house-flicker job ran on both setups, so the table counts each job once. That is not evidence that no such jobs exist. It says that with this budget, on one project and with briefs clear enough for a hidden test to judge fairly, I found none where Opus fails often enough to pay for itself.

| Job group | Jobs | Opus, runs passed | Sonnet, high effort, runs passed | Cost of the runs |
| --- | --- | --- | --- | --- |
| Long written specifications | 4 | 6 of 6 | not run | 19.19 dollars |
| Second fix, numbers in the brief | 5 | not run | 5 of 5 | 2.71 dollars |
| Own words, roof stutter | 1 | not run | 1 of 1 | 0.65 dollars |
| Own words, house flicker | 1 | 2 of 2 | 0 of 1 | 2.83 dollars for Opus and 1.13 for Sonnet |
| All candidates | 11 | 8 of 8 on 5 jobs | 6 of 7 on 7 jobs | 26.51 dollars |

## When starting small stops paying

Starting on Sonnet and rerunning on Opus only after a failed test stays cheaper than using Opus for everything until Sonnet fails more than about 42 % of runs. In my first 240 runs it failed 7 % (4 of 60). Haiku has even more room: starting on Haiku and rerunning on Sonnet after a failed test stays cheaper than Sonnet for everything until Haiku fails more than about 66 % of runs, and it failed 12 % (7 of 60). In round 2 the thresholds were higher because Opus cost more on those jobs: about 67 % for Sonnet first, 56 % for Sonnet with high effort first and 81 % for Haiku first with Opus after a failed test, against measured failure shares of 0 % for all three setups in round 2.

The formula: cost per finished job with Sonnet first = 0.45 dollars + p x 1.64 dollars, where p is the share of runs where Sonnet fails its test and 1.64 dollars is the price of a rerun (the average of the four reruns I ran). Opus alone costs 1.14 dollars. The two are equal at p = 42 %. At my 7 %, starting on Sonnet costs about 0.56 dollars. For Haiku the same formula reads 0.16 dollars (the average Haiku run) + p x 0.44 dollars (the average Sonnet run on the two jobs Haiku failed) against 0.45 dollars for Sonnet only, equal at p = 66 %, and Haiku failed 12 %. The calculation counts dollars only, not waiting time, and it assumes that every rerun solves the job: all four reruns on Opus that I ran solved their job, none was run on Sonnet, and Sonnet itself failed both runs of the barn frame job that Haiku missed. (The page shows both thresholds as a chart.)

The same calculation for a ladder with three steps shows how far the idea goes. Opus for everything costs 1.14 dollars per finished job, Sonnet first and Opus after a failed test 0.56, and Haiku first, then Sonnet, then Opus 0.27 dollars. That is 0.16 for the average Haiku run, plus 7 in 60 (the share of Haiku runs that failed) times 0.44 for the Sonnet run after it, plus 2 in 60 (the share of runs that Sonnet failed as well) times 1.64 for the Opus rerun after that. The ladder assumes that every rerun solves the job and counts no waiting time, and Haiku's runs were slower, so I treat it as an upper limit on the saving, not a promise.

## How I use the two models today

Between 7 October and 11 December Opus accounted for 56 % of the usage of my main sessions and Sonnet for 27 %, counted at API list prices. By number of sessions the picture is different: of my 3,290 main sessions 1,076 ran mostly on Opus (33 %), 1,874 on Sonnet (57 %), 293 on Haiku (9 %) and 47 on Fable (1 %), counted by the model that gave most of the answers. Of my 1,349 helper agent sessions 250 ran on Opus (19 %), 805 on Sonnet (60 %), 286 on Haiku (21 %) and 8 on Fable (1 %). 21 % of the requests of my helper agents ran on Opus (interval 12 to 30 %). One Opus helper request cost 2.6 times as much as a Sonnet helper request (interval 2.4 to 3.0 times), which fits twice the price per token plus more tokens per request. My real sessions mix too many kinds of work to tell from them which model was worth it, so I ran the controlled jobs.

## Reproduce it on your repo

My numbers come from one person's game project. Yours may differ, so run the same test on your own code and compare.

1. **Pick jobs you have already finished.** Choose a few changes from your history, ideally some small ones and some bugs that took more than one try.
2. **Let it run on your repo.** The kit starts each job in a fresh folder with the code as it was just before your change, once per setup: Haiku, Sonnet, Sonnet with high effort and Opus.
3. **Read the table.** The kit checks every run against hidden tests taken from your original change and prints the solved runs and the cost per finished job at list price.

Download the test kit (ZIP): https://jakobchristensen.com/downloads/smaller-model-test-kit.zip

## Rules for your agent

*Paste into CLAUDE.md or AGENTS.md.*

Paste the rules into the file your agent reads at the start of every session: CLAUDE.md for Claude Code, AGENTS.md for Codex. Claude Code reads AGENTS.md only when there is no CLAUDE.md.

1. **Give a helper agent the smaller model when a test decides whether it worked.** *Evidence: Tested.* When you hand a job to a helper agent and the job has a clear brief and a test or check that says whether it worked, start the helper on the smaller model. In Claude Code, the `model` field in a subagent's definition sets its model, and the `effort` field its effort level.

   Why: In my first 240 runs a finished job cost 2.3 times as much with Opus as with Sonnet (interval 2.0 to 2.7), and 3.1 times as much in the 80 runs of round 2. On the five small jobs every model solved every run, so there Opus cost only 0.36 dollars more per run than Sonnet. Haiku was cheapest at 0.19 dollars per finished job in the first round and 0.63 in the second, but it failed all five runs of one job whose Python tests could not be run. Without that job it solved 53 of 55 runs in the first round and 20 of 20 in the second. I still use Haiku only where a failed test costs little. Each job came from my own projects and had a test, so the rule fits jobs like these, not open questions where no test decides whether the result is right.

   Effect measured: on the same jobs, briefs and hidden tests, only the model changed. Sonnet solved 76 of 80 runs at 0.63 dollars per finished job, Sonnet with high effort 80 of 80 at 0.80 and Opus 80 of 80 at 1.66.

2. **Rerun a job on the larger model after the smaller one failed its test.** *Evidence: Tested.* If the test still fails after the smaller model's attempt, start a new run of the same job on the larger model and tell it what the test showed. Do not switch models in the middle of a run.

   Why: In the first round, 4 of the 60 Sonnet runs failed: three missed a single hidden test, and in one, Sonnet could not run Python. In round 2 Sonnet failed none of 20. Starting every job on Sonnet and rerunning only the failures on Opus would have cost about 0.56 dollars per finished job instead of 1.14 (0.45 for the average Sonnet run, plus 4 in 60 for the share of Sonnet runs that failed, times 1.64 for the price of a rerun). I ran all four reruns on Opus, each with the failed tests' output in the brief and without the earlier code. All four passed their hidden tests, at 1.81, 3.00, 0.99 and 0.75 dollars. Start a new run instead of switching in the middle, because in my real sessions each model has its own cache, so a switch makes the new model write the whole context to its cache again (see Case #001).

   The saving is calculated from the first 60 Sonnet runs, but the price of the reruns is measured, because I ran all four.

### What these rules cost

Every line in a rules file is read on every request. The two rules above come to 496 characters as downloaded, about 124 tokens.

## Habits for you

*An agent cannot do these.*

1. **Compare models by what a finished job costs, not by the price per token.** *Evidence: Tested.* Before you change a default model, count what a finished job cost with each model, including the runs that failed.

   Why: By the price list Opus 5.5 costs twice as much per token as Sonnet 5.5. In my runs a finished job cost 2.3 times as much on Opus, and per job an Opus run cost between 1.2 and 4.0 times a Sonnet run. On the four larger jobs of round 2 it was 3.1 times as much (3.21 against 1.05 dollars). Opus also sent more requests (median 17 per run against 11 for Sonnet), so the token price explains only part of the difference. Effort is a second dial. Claude Code offers five levels from low to max, and Sonnet 5.5 runs on medium unless you set another. On high effort Sonnet solved all 60 runs of the first round at 1.2 times its usual cost per finished job, and all 20 of the second at 1.36 times. That came to about half of what Opus cost in the first round and less than half in the second.

2. **Test a model on a few of your own old jobs before you trust a before and after.** *Evidence: Tested.* To learn whether a model is worth its price for you, run a few finished jobs of your own on both models with the test hidden. Do not compare your sessions from before and after a change.

   Why: Since 26 November a helper agent needs my permission to run on Opus. In my real sessions the share of helper requests that ran on Opus then fell from 20 % to 6 %, but the interval (minus 23 to plus 10 percentage points) includes zero, so I cannot say the rule did anything. The 320 controlled runs (266.94 dollars at list price) showed the cost difference clearly (plus 0.54 to plus 0.84 dollars per run for Opus over the first 240 runs) and the difference in solved runs only faintly (0 to 21 percentage points more for Opus over the first 240 runs, and 80 of 80 against 76 of 80 for Sonnet over all 320).

   Effect measured: the before and after of my real sessions could not tell the models apart, while the 320 controlled runs could for cost and only just for solved runs.

## Claims checked

I checked four statements about the bigger model, which I had read or heard, against the price list and my runs.

| Claim | Measured |
| --- | --- |
| "Opus is always better for code." | Not what I found on these jobs. Opus solved 60 of 60 runs against 56 of 60 for Sonnet, and Sonnet solved every run on 15 of the 18 jobs. The interval of the difference in solved runs (plus 0.0 to plus 21.1 percentage points) starts at zero, so with 60 runs per setup I cannot call it a settled difference. In round 2 Opus and Sonnet both solved 20 of 20 runs. |
| "The bigger model saves tokens because it needs fewer attempts." | Not in my runs. Opus wrote more output per run than Sonnet (median 11,316 against 8,222 tokens) and sent more requests (median 17 against 11). In round 2 it was the same: Opus wrote a median of about 29,500 output tokens per run against 18,600 for Sonnet and sent a median of 34.5 requests against 22.5. |
| "Opus costs five times as much as Sonnet." | Out of date for the current pair. The price list shows twice as much for Opus 5.5 (4 against 2 dollars per million input tokens, 20 against 10 for output), and in my runs a finished job cost 2.3 times as much. Older generations had other ratios. |
| "Opus uses up the weekly limit about five times as fast." | I found no source for it. Anthropic's help page for the Pro and Max plans names no such factor, and I did not measure how much of my limit the runs used. The study did run into the weekly limit of its account on 8 December. |

## How the numbers were measured

### Summary

- I ran 22 jobs on four setups: 80 runs on ten jobs from my game project (two per setup and job), 160 runs on eight bug jobs (five per setup and job) and 80 runs on four larger jobs from the game project (round 2, five per setup and job). I checked every run against hidden tests taken from my original change. The runs cost 266.94 dollars at list price, 140.98 for the first 240 and 125.96 for round 2.
- Round 3 was a search for jobs Opus solves only 30 to 70 % of the time. I tried 11 candidate jobs and found none: Opus passed 8 of 8 runs on five jobs, Sonnet with high effort passed 6 of 7 runs on seven jobs, and one job (house flicker) ran on both. The candidates cost 26.51 dollars and are not counted above.
- Unless a rule says Effect measured, its numbers show the problem, not whether the rule fixed it.
- The rerun of every failed Sonnet run on Opus, which the weekly limit of the account had stopped after 1 of 4 on 8 December, is done now: all four passed.

### Measurements

The worm, the sling, the ram, the lit oven, swarms and districts in jobs 4, 5, 13, 14 and 16 are things in my own game.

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
| 19 | a fourth robot threaded through 21 files | 5 of 5, 0.90 dollars | 5 of 5, 1.60 dollars | 5 of 5, 2.20 dollars | 5 of 5, 5.33 dollars |
| 20 | a second skill with turn timing rules | 5 of 5, 0.42 dollars | 5 of 5, 0.79 dollars | 5 of 5, 1.17 dollars | 5 of 5, 2.45 dollars |
| 21 | bug: sprites leave the picture and late shots are lost | 5 of 5, 0.74 dollars | 5 of 5, 1.03 dollars | 5 of 5, 1.26 dollars | 5 of 5, 2.88 dollars |
| 22 | rules: a lamp that stays out and shared rooms | 5 of 5, 0.44 dollars | 5 of 5, 0.76 dollars | 5 of 5, 1.05 dollars | 5 of 5, 2.16 dollars |

The cost figures are the average cost of the runs of a setup on a job.

### Method and limitations

- Each run started in a fresh folder with the code as it was just before my original change, without the docs, art and Markdown files. Where a job needed images or sounds that the export leaves out, I added empty placeholder files so that the tests could load. One headless run of Claude Code (claude -p) got the brief and could read, edit and write files, search, run the test runner and the type checker, and look at the git status and diff. It had no web access. My own settings, hooks and global rules file were switched off, and the hooks of the project were removed, so these runs show the models without my setup.
- Every run of the first ten jobs, the six game-project bug jobs (11 to 16) and the four jobs of round 2 from my game project started with a rules file of project text that had nothing to do with the job, so that the start was about the size of my real sessions (median 75k tokens at the first request over all runs of the first round and of round 2). The two jobs from this website kept the rules file of the website repository.
- A run counts as solved when all hidden tests of my original change pass (between 2 and 117 tests per job). The agent never saw them and wrote its own tests. I checked every job before the runs: the hidden test is red on the code before my change and green on the code after it.
- The two website jobs run Python tests, and Python commands were not on the list of commands the agent could run, because the list was written for the game project. Every setup was equally affected, but only Haiku (all five runs of job 17) and one Sonnet run on job 18 failed because of it. I counted those runs as failures and did not filter them out afterwards.
- The cost is the figure Claude Code reports for each run at API list prices, not what my subscription charges, and I did not measure how much of my weekly limit the runs used. The time includes waiting for the API and for the other runs, because three runs were active at once. I did not record the load of the machine.
- The bug jobs had a limit of 80 turns and 60 minutes. The budget caps per run were 4 dollars for Haiku and Sonnet, 6 for Sonnet with high effort and 8 for Opus on the first ten jobs, and 6, 8, 10 and 12 dollars in the same order on the bug jobs and in round 2, which had the same limit of 80 turns and 60 minutes. In the first 240 runs 0 counted runs ended without a normal finish and the most expensive run cost 2.12 dollars. In round 2 no counted run ended without a normal finish and the most expensive run cost 6.10 dollars.
- I fixed the model versions per run (Claude Haiku 5.5, Sonnet 5.5, Opus 5.5) and read the version Claude Code reported. Claude Code also sends small side requests to Haiku in every run, so Haiku appears as a second model in the report of the other setups. The set effort was high only for the setup called high effort, every other run used the default of its model.
- I wrote the briefs from my original changes. The module jobs (6 to 9) are a brief that nearly sketches the code, so they test how well a model follows a long description more than how it solves an open problem. All jobs are changes that my own sessions had already solved, with Claude as co-author in the commit lines, which could favour Claude models.
- To find jobs that can make Opus fail, I first ran two Opus runs on each of 15 candidate bugs. Opus solved 30 of 30, so no job showed the mixed result I had planned to select by. I took the eight candidates with the highest Opus cost in those trial runs instead (cost as a stand-in for hard), which means the bug jobs are selected for effort and not for failure. The trial runs cost 27.00 dollars and are not part of any number above.
- Runs that failed for a reason outside the model do not count. Two runs of the first ten jobs stopped on a session limit and ran again, three runs of the bug jobs ran while the disk was full and ran again, and the cost of those partial runs is not in the table. One more run (Sonnet with high effort on the lit oven bug) lost its test result when the disk filled up, so I applied its saved change to a fresh copy of the code and ran the hidden tests again: it passed all 71. I count it as solved, so Sonnet with high effort stands at 60 of 60, and without this correction it would be 59 of 60 (39 of 40 on the bug jobs). Its original result line is kept and the rerun is listed in a separate file. All discarded runs are kept apart. In round 2 the agents ran their commands in PowerShell and not in Bash, because Claude Code offered only PowerShell on my machine from 10 December. The first 11 runs of round 2 had no shell at all, so the agents could not run tests. I threw them away (16.85 dollars, in no number) and ran them again. The Haiku and Opus runs of job 19 in round 2 had to be run three times: the first runs ended without a cost figure, and the replacements failed because the dependencies of my test project were broken (6.67 dollars, in no number). I set them aside and ran them again, and only the last two runs count.
- With two runs per setup on each of the first ten jobs and five on each bug job, one failed run moves the solved share of the small jobs by 10 percentage points and of the bug jobs by 2.5 percentage points. The intervals come from drawing whole jobs again with replacement (1,000 draws, seed 7), because the runs of one job resemble each other. With 18 jobs they are wide. Round 2 has four jobs and no intervals, and its figures are plain averages.
- The break-even of 42 % is a calculation from the first 60 Sonnet runs and the measured price of the reruns, not a measurement of Sonnet failing that often: (1.14 - 0.45) / 1.64 = 42 %. The four failed Sonnet runs sit on three jobs, and I reran each on Opus with the test output in the brief (passed at 1.81, 3.00, 0.99 and 0.75 dollars, where the average Opus run of those jobs cost 2.08, 2.08, 1.21 and 1.35). In round 2 the same formula gives 67 % for Sonnet, 56 % for Sonnet with high effort and 81 % for Haiku first with Opus after a failed test, with the average Opus run of that round (3.21 dollars) as the price of a rerun, which I did not measure there. For Haiku the same calculation reads 0.16 dollars (the average Haiku run) + the failure share times 0.44 dollars (the average Sonnet run on the two jobs Haiku failed) against 0.45 dollars for Sonnet only, equal at (0.45 - 0.16) / 0.44 = 66 %. No rerun on Sonnet was run, and Sonnet itself failed both runs of the barn frame job that Haiku missed, so this threshold is the more optimistic of the two. It counts dollars only. The failure share of 7 % is 4 runs in 60, so it is a rough figure.
- The blind rating covers 49 of the passing changes (13 jobs: the five module jobs and eight of the bug jobs), not all 229 of the first round, and none of round 2. Per job and setup only the passing run with the lowest run number was rated, which I fixed before reading any rating. The two readers are Sonnet, so their taste is one family's taste. Their rankings of a job agreed with a mean rank correlation of 0.53 (1.0 would be the same order every time), and on the menu showcase bug and the checker review round they ranked the changes in opposite order. In a calibration check with known bad changes the readers passed 3 of 4 times, which met the bar of 3 of 4 that I set in advance. A first attempt that rated only three jobs before the weekly limit stopped it is not used.
- Round 3 ran one Sonnet run per candidate job and one or two Opus runs, so each job result is a single observation. One Opus run of the house-flicker job first counted as failed because the test runner crashed twice (exit code 3221225794) before it produced a result. I ran the hidden test again by hand on the unchanged result and it passed. Every candidate job was checked to fail on the code before the first fix, to fail on the first, wrong fix and to pass on the real fix.
- The study covers one person, one machine, 20 jobs from one game project and two from one website, written in TypeScript and Python.

## Sources

- [Anthropic, pricing](https://platform.claude.com/docs/en/about-claude/pricing): the price per million tokens of Opus 5.5 and Sonnet 5.5, twice as much for Opus
- [Claude Code, model configuration](https://code.claude.com/docs/en/model-config): model aliases and defaults, no numbers on which model is better for what
- [Claude Code, costs](https://code.claude.com/docs/en/costs): costs grow with the context, and Opus as the default is named as a usual reason for high spending
- [Anthropic, effort](https://platform.claude.com/docs/en/build-with-claude/effort): effort as a second setting next to the model, read only as an overview
- [Using Claude Code with your Pro or Max plan](https://support.claude.com/en/articles/11145838): weekly and 5-hour limits, no factor between models

