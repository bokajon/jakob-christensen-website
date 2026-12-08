# 2 Rules + 2 Habits to choose between the bigger and the smaller model

Jakob Christensen · 2026-12-08

I run Opus on hard jobs and Sonnet on building, and I never checked whether that pays. So I ran 18 real coding jobs on four setups of Claude models, 240 runs in all: Opus solved all 60 of its runs, Sonnet 56, and a finished job cost Opus 1.9 to 2.5 times as much as Sonnet. None of the jobs was hard enough to make Opus fail, so what the extra price buys stays unshown.

**Relevant skills:** [/cheap-agents](https://jakobchristensen.com/skills/cheap-agents/)

I run Opus on hard jobs and Sonnet on building, and I had never checked whether that habit pays. A model that costs twice as much per token has to finish more of my jobs or finish them with less work to be worth it, and I wanted to see which of the two happens. Anthropic also sells a third, smaller model, Haiku, and I wanted to know whether it can carry the easy jobs.

So I took 18 real jobs and gave each of them to four setups: Haiku (`claude-haiku-5-5`), Sonnet (`claude-sonnet-5-5`), Sonnet with the effort setting on high, and Opus (`claude-opus-5-5`). The test that says whether a result is right stayed hidden from the agent. Five jobs are small, one function or one rule. Five are bigger and come with a long brief: three build a whole new module, two change rules or physics across several files. Eight are hard jobs from the history of my game project and of this website, changes I had already made once, each checked to fail before my fix and to pass after it. The small and module jobs ran twice per setup and the hard jobs five times, 240 counted runs in all, and I counted how many passed, what each cost and how long it took.

An earlier forerun with 40 runs on Sonnet and Opus (74.37 dollars) gave Sonnet 19 of 20 and Opus 20 of 20, and a finished job cost Opus 2.1 times as much. Its model versions were mixed, because the name `sonnet` pointed to an older model for the first five jobs and to a newer one for the rest, so I repeated everything with fixed model names and left the forerun out of the numbers below.

Rule of thumb: **Start with the smallest model and move up only when a test fails.** Haiku and Sonnet solved nearly all runs at about half the cost or less, but no job made Opus fail.

## How much more Opus cost per run, job by job

Opus cost between 1.2 and 4.0 times as much as Sonnet per run, and on no job was it cheaper. Each bar is the average cost of the Opus runs of a job divided by the average cost of its Sonnet runs, two runs for jobs 1 to 10 and five for the hard jobs. The cost is the figure Claude Code reports for each run at API list prices. Averaged over the runs of a level, Opus cost 1.9 times as much on the small jobs, 2.5 times on the module jobs and 2.7 times on the hard jobs. How this was measured is at the end of the page.

| Job | What it asks | Opus cost as a multiple of Sonnet |
| --- | --- | --- |
| 1 | new small function | 1.9 times |
| 2 | fix a support check | 1.2 times |
| 3 | move a helper into the game code | 2.4 times |
| 4 | rule change for the worm | 2.6 times |
| 5 | extend a rule for the sling | 2.1 times |
| 6 | new module: a run as a state machine | 2.3 times |
| 7 | new module: a run log | 2.8 times |
| 8 | new module: a player script | 3.0 times |
| 9 | rules: residents with hit points | 2.4 times |
| 10 | physics: a barn frame that falls | 2.3 times |
| H2 | hard: a turn that ends on a spot | 2.4 times |
| H3 | hard: ground foes that stand still | 2.0 times |
| H6 | hard: a ram with a mounted drive | 3.0 times |
| H10 | hard: a lit oven that draws all swarms | 2.3 times |
| H11 | hard: shots to the right of a foe | 2.5 times |
| H14 | hard: a menu city with too many districts | 2.4 times |
| H16 | hard: a second review round of a check script | 3.2 times |
| H17 | hard: an unquoted colon in a header | 4.0 times |

## What the 240 runs showed

On the five small jobs all four setups solved every run, 10 of 10 each. Haiku cost 0.10 dollars per finished job, Sonnet 0.41, Sonnet with high effort 0.44 and Opus 0.77, so Haiku came to about a quarter of what Sonnet cost. Against Sonnet, Opus cost 0.36 dollars more per run (interval 0.23 to 0.49) and Haiku 0.31 dollars less per run (interval 0.27 to 0.34). Haiku was not faster, though: its median run took 77 seconds against 39 for Sonnet, because it sent more requests (10 against 6 at the median).

On the five module jobs Haiku and Sonnet solved 8 of 10 runs, and Sonnet with high effort and Opus 10 of 10. All four missed runs belong to one job, the barn frame that falls, where each of them left exactly one of 18 hidden tests red. A finished job cost 0.42 dollars with Haiku, 0.80 with Sonnet, 0.98 with Sonnet at high effort and 1.61 with Opus. High effort cost 0.34 dollars per run more than plain Sonnet and solved two more runs, but those two runs are one job, so the interval for that gain (0 to 60 points) is wide. Haiku needed a median of 354 seconds per run against 141 for Sonnet.

On the eight hard jobs, with five runs per job and setup, Haiku solved 35 of 40 runs, Sonnet 38, Sonnet with high effort 39 and Opus 40. Haiku's five misses are all one job, the second review round of a check script, where it failed all five runs. Sonnet missed one run on two jobs, Sonnet with high effort one run on one job. A finished job cost 0.16 dollars with Haiku, 0.44 with Sonnet, 0.55 with Sonnet at high effort and 1.11 with Opus. Against Sonnet, Opus cost 0.69 dollars more per run (interval 0.54 to 0.86) and high effort 0.12 dollars more per run (interval 0.07 to 0.17), and high effort solved 2.5 points more of the runs (interval minus 5.0 to plus 10.0), which does not clearly differ from zero.

| Jobs | Setup | Runs solved | Average cost of a run | Cost per solved run | Median time of a run |
| --- | --- | --- | --- | --- | --- |
| Jobs 1 to 5, small | Haiku | 10 of 10 | 0.10 dollars | 0.10 dollars | 77 s |
| Jobs 1 to 5, small | Sonnet | 10 of 10 | 0.41 dollars | 0.41 dollars | 39 s |
| Jobs 1 to 5, small | Sonnet, high effort | 10 of 10 | 0.44 dollars | 0.44 dollars | 64 s |
| Jobs 1 to 5, small | Opus | 10 of 10 | 0.77 dollars | 0.77 dollars | 67 s |
| Jobs 6 to 10, module from a brief | Haiku | 8 of 10 | 0.33 dollars | 0.42 dollars | 354 s |
| Jobs 6 to 10, module from a brief | Sonnet | 8 of 10 | 0.64 dollars | 0.80 dollars | 141 s |
| Jobs 6 to 10, module from a brief | Sonnet, high effort | 10 of 10 | 0.98 dollars | 0.98 dollars | 282 s |
| Jobs 6 to 10, module from a brief | Opus | 10 of 10 | 1.61 dollars | 1.61 dollars | 288 s |
| Eight hard jobs | Haiku | 35 of 40 | 0.14 dollars | 0.16 dollars | 118 s |
| Eight hard jobs | Sonnet | 38 of 40 | 0.42 dollars | 0.44 dollars | 77 s |
| Eight hard jobs | Sonnet, high effort | 39 of 40 | 0.54 dollars | 0.55 dollars | 123 s |
| Eight hard jobs | Opus | 40 of 40 | 1.11 dollars | 1.11 dollars | 150 s |

Per finished job Opus cost 1.9 times as much as Sonnet on the small jobs, 2.0 times on the module jobs and 2.5 times on the hard jobs.

Opus never failed a run, and that limits what the study shows. When a model already solves everything, the share of solved runs cannot rise further, so the table cannot tell me what the extra price of Opus buys on jobs that are harder than these. I picked the eight hard jobs because Opus was most expensive on them in trial runs, not because anyone failed, since Opus solved all 30 trial runs. These jobs are bigger, not harder to solve. What the numbers support is that Sonnet solves jobs like these almost as often at less than half the price per finished job, not that Opus is never needed.

## Did the code read as well? A blind read

Passing the hidden tests says nothing about whether the change is one a team would keep. So I had the finished solutions read blind. From each job of the module and hard levels I took, per setup, the passed run with the lowest run number, 49 solutions in 13 jobs (two setups for the barn frame and three for the review round, because the others never passed there). Each solution was stripped of every hint to its model and shown under a letter in random order (seed 7). Two readers, each a fresh Sonnet instance that saw only the job description and the solutions, scored every solution from 1 to 5 for readability, for how well the size and shape of the diff fits the job (I told them not to count lines, because I measure those myself) and for how easy the code is to change later, and ranked the solutions of each job. The second reader got the jobs and solutions in reverse order.

Before I trusted them I tested the readers on two jobs where I had made two of the four solutions worse on purpose, one with debug leftovers and a hack, one with an unrelated rewrite added to the diff. I fixed the pass mark before the readers ran: the two bad solutions had to land on rank 3 and 4 and score at least 1.0 lower on average, in at least 3 of the 4 combinations of reader and job. The readers ranked the bad solutions last in all 4 combinations and met the score gap in 3 of 4, so the check passed, with one weak case (gap 0.83).

| Setup | Solutions read | Average score (1 to 5) | 95 % interval | Average rank (1 is best) | Average changed lines |
| --- | --- | --- | --- | --- | --- |
| Haiku | 11 | 3.50 | 3.06 to 3.91 | 2.59 | 180 |
| Sonnet | 12 | 3.39 | 3.03 to 3.75 | 2.96 | 127 |
| Sonnet, high effort | 13 | 3.86 | 3.58 to 4.13 | 2.00 | 219 |
| Opus | 13 | 3.64 | 3.31 to 3.91 | 2.23 | 209 |

The averages lie between 3.39 and 3.86, and the intervals, drawn from whole jobs, overlap far. Sonnet with high effort scored best (3.86, average rank 2.00) and plain Sonnet lowest (3.39, rank 2.96), but I cannot call that a difference with 11 to 13 solutions per setup. The two readers agreed only moderately: the rank correlation of their lists was 0.53 on average over the jobs and below zero on two jobs. What is solid is the size of the diffs, which I measured from the solutions themselves: Sonnet wrote the smallest ones (127 changed lines on average) and Sonnet with high effort and Opus the largest (219 and 209).

So the blind read gives no reason to prefer one setup for code quality and no reason to avoid the cheaper ones. It is a weak instrument: both readers are Claude models like the ones they judge, one solution per setup and job is a thin sample, and long solutions were cut at 20,000 characters.

## When starting small stops paying

Starting on Sonnet and rerunning on Opus after a failed test stays cheaper than using Opus for everything until Sonnet fails more than about 38 to 42 % of runs. In my runs it failed 6.7 % (4 of 60). Move the slider to see where the two costs cross.

Only one of the four failed Sonnet runs could be rerun on Opus with the test output in the brief, the barn frame job, and Opus solved it for 1.81 dollars. The account that ran the study hit its weekly limit before the other three reruns, so those three are missing and their price is an estimate: I used the average Opus run of the same job. At my failure share a finished job cost 0.56 dollars with Sonnet first by that estimate and 0.48 dollars when I count only the one rerun I measured (which treats the three missing reruns as free). Opus for everything cost 1.14 dollars.

The formula: cost of Sonnet first = 0.45 dollars (the average Sonnet run over all 60 runs, so the 40 hard-job runs weigh most) + the failure share times the price of a rerun. The price of a rerun is 1.81 dollars in the first line (the one rerun I measured) and 1.61 dollars in the second (the average of that run and three estimated ones). Opus only = 1.14 dollars (the average Opus run). The two are equal at (1.14 - 0.45) / 1.81 = 38 % and at (1.14 - 0.45) / 1.61 = 42 %. The calculation counts dollars only, not waiting time: a rerun adds the time of a second run, and it assumes every rerun solves the job, which I measured once. More at the end of the page under How the numbers were measured.

## How I use the two models today

Between 7 October and 1 December Opus carried 61 % of the usage of my main conversations and Sonnet 23 %, counted at API list prices. Of the requests of my helper agents 27 % ran on Opus (interval 16 to 38 %), and one Opus helper request cost 2.5 times as much as a Sonnet helper request (interval 2.2 to 3.2 times), which fits twice the price per token plus more tokens per request. My real sessions mix too many kinds of work to tell from them which model was worth it, and that is why I ran the controlled jobs.

## Rules for your agent (paste into CLAUDE.md or AGENTS.md)

Claude Code reads CLAUDE.md and Codex reads AGENTS.md at the start of every session, and Claude Code reads AGENTS.md only when there is no CLAUDE.md. Paste the rules into the file your agent reads.

1. **Give a helper agent the smaller model when a test decides whether it worked.** When you hand a job to a helper agent and the job has a clear brief and a test or check that says whether it worked, start the helper on the smallest model that fits: Haiku for a small change in one place, Sonnet for a new module or a change across several files.

   Why: Across 18 jobs and 240 runs Haiku solved 53 of 60 runs, Sonnet 56, Sonnet with high effort 59 and Opus 60. Per finished job Opus cost 1.9 times as much as Sonnet on the small jobs, 2.0 times on the module jobs and 2.5 times on the hard jobs. On the small jobs Haiku solved all 10 runs at 0.10 dollars per finished job, against 0.41 for Sonnet. On the module and hard jobs it solved fewer (8 of 10 and 35 of 40), took longer per run on the module jobs and failed one job five times out of five, so I move up to Sonnet there. I do not set the high effort level for Sonnet by default: it cost 0.03 dollars more per run on the small jobs, 0.34 on the module jobs and 0.12 on the hard jobs, for 3 more solved runs out of 60 (interval for the share on the hard jobs minus 5.0 to plus 10.0 points). The jobs came from two projects and each had a test, so the rule fits jobs like these and not open questions where nothing decides whether the result is right. Opus never failed here, so I cannot say where it starts to pay.

   Effect measured: same jobs, same briefs, same hidden tests, only the model changed: Haiku solved 53 of 60 runs at 0.16 to 0.42 dollars per finished job, Sonnet 56 of 60 at 0.41 to 0.80, Opus 60 of 60 at 0.77 to 1.61.

2. **Rerun a job on the larger model after the smaller one failed its test.** If the test still fails after the smaller model's attempt, start a new run of the same job on the larger model and tell it what the test showed. Do not switch models in the middle of a run.

   Why: Four of the 60 Sonnet runs failed: the barn frame job twice (17 of 18 hidden tests green each time), a job about foes that stand still (10 of 11) and a job about a colon in a header, for which no test count was reported. I could rerun one of them on Opus with the test output in the brief, and it solved the job for 1.81 dollars. If every job had started on Sonnet and only failed ones had been rerun, a finished job would have cost about 0.56 dollars (an estimate that fills in the three missing reruns) instead of 1.14 for Opus alone. Starting on Sonnet stays cheaper until it fails more than about 38 to 42 % of runs (see the slider above). I say to start a new run and not to switch in the middle because in my real sessions the first request after a model switch wrote 71 % of the context to the cache anew, against 1.5 % for other requests (see [Case #001](https://jakobchristensen.com/case-files/a-study-in-tokens/)).

   The saving is a calculation from these runs with one measured rerun, I did not run the rule itself.

## What these rules cost

Every line in a rules file is read on every request. The two rules above are 452 characters, which is about 113 tokens.

## Habits for you (an agent cannot do these)

1. **Compare models by what a finished job costs, not by the price per token.** Before you change a default model, count what a finished job cost with each model, including the runs that failed.

   Why: The price list says Opus 5.5 costs twice as much per token as Sonnet 5.5, so the price ratio alone would have told me 2. In my runs the cost of the same job with Opus went from 1.2 to 4.0 times the cost with Sonnet, and per finished job it was 1.9 to 2.5 times, depending on the level of the jobs. Opus also sent more requests: a median of 18 per run against 12 for Sonnet on the hard jobs, and it wrote more output tokens at the median on every level, so the price per token was only part of the difference.

2. **Test a model on a few of your own old jobs before you trust a before and after.** To learn whether a model is worth its price for you, run a few finished jobs of your own on each model with the test hidden, and include jobs the biggest model can fail, instead of comparing your sessions from before and after a change.

   Why: On 26 November I started allowing Opus helpers only with my permission. In my real sessions the share of helper requests on Opus went from 20 % to 6 %, but the interval for that change (minus 23 to plus 10 points) includes zero, so I cannot say the rule did anything. The controlled runs found the cost difference clearly (on the module jobs Opus cost 0.97 dollars more per run than Sonnet, interval 0.65 to 1.24), but they could not show a difference in solved runs, because Opus solved everything and the other setups came close. If I had picked jobs the biggest model fails, the answer to what it buys would have been visible. The 240 counted runs cost 140.98 dollars at list price, and with 30 trial runs and the one rerun the study came to 169.80 dollars.

   Effect measured: the before and after of my real sessions could not tell the models apart, the controlled runs could for cost and, because Opus never failed, not for solved runs.

## Claims checked

Here are five statements about the bigger model that I read or heard, and what the price list and my runs say about each.

| Claim | Measured |
| --- | --- |
| "Opus is always better for code." | Not what I found on these jobs. Opus solved 60 of 60 runs against 56 for Sonnet and 53 for Haiku, and its edge shows in only a few runs: the four missed Sonnet runs are on three of the 18 jobs. Because Opus never failed, I cannot say how it does on jobs that are harder than these. |
| "The bigger model saves tokens because it needs fewer attempts." | Not in my runs. Opus wrote more output tokens at the median than Sonnet on every level (21,814 against 14,266 on the module jobs, for example) and sent more requests per run. |
| "Opus costs five times as much as Sonnet." | Out of date for the current pair. The price list shows twice as much for Opus 5.5 (4 against 2 dollars per million input tokens, 20 against 10 for output). Older generations had other ratios. Per run Opus cost 1.9 to 2.7 times as much in my jobs. |
| "A higher effort setting gets you close to the bigger model." | Not shown. Sonnet with high effort solved 59 of 60 runs against 56 for Sonnet and 60 for Opus, at a cost between the two, but the gain over plain Sonnet is within what chance can do on this many runs. |
| "Opus uses up the weekly limit about five times as fast." | I did not take this over. Anthropic's help page for the Pro and Max plans names no such factor, and I did not measure how much of my limit the runs used. |

## How the numbers were measured

### Summary

- I ran 18 jobs, ten from my game project and eight hard ones from my game project and this website, on four setups of Claude models, 240 counted runs, and checked every run against hidden tests taken from my original change. The counted runs cost 140.98 dollars at list price.
- Unless a rule says Effect measured, its numbers show the problem, not whether the rule fixed it.

### Measurements

| Job | What it asks | Haiku solved | Sonnet solved | Sonnet, high effort solved | Opus solved | Haiku cost per run (dollars) | Sonnet cost per run (dollars) | Sonnet, high effort cost per run (dollars) | Opus cost per run (dollars) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | new small function | 2 of 2 | 2 of 2 | 2 of 2 | 2 of 2 | 0.02 | 0.29 | 0.28 | 0.55 |
| 2 | fix a support check | 2 of 2 | 2 of 2 | 2 of 2 | 2 of 2 | 0.33 | 0.71 | 0.73 | 0.85 |
| 3 | move a helper into the game code | 2 of 2 | 2 of 2 | 2 of 2 | 2 of 2 | 0.02 | 0.27 | 0.28 | 0.64 |
| 4 | rule change for the worm | 2 of 2 | 2 of 2 | 2 of 2 | 2 of 2 | 0.07 | 0.36 | 0.43 | 0.94 |
| 5 | extend a rule for the sling | 2 of 2 | 2 of 2 | 2 of 2 | 2 of 2 | 0.06 | 0.39 | 0.46 | 0.84 |
| 6 | new module: a run as a state machine | 2 of 2 | 2 of 2 | 2 of 2 | 2 of 2 | 0.02 | 0.32 | 0.41 | 0.75 |
| 7 | new module: a run log | 2 of 2 | 2 of 2 | 2 of 2 | 2 of 2 | 0.20 | 0.43 | 0.72 | 1.19 |
| 8 | new module: a player script | 2 of 2 | 2 of 2 | 2 of 2 | 2 of 2 | 0.42 | 0.64 | 1.35 | 1.95 |
| 9 | rules: residents with hit points | 2 of 2 | 2 of 2 | 2 of 2 | 2 of 2 | 0.39 | 0.89 | 1.16 | 2.09 |
| 10 | physics: a barn frame that falls | 0 of 2 | 0 of 2 | 2 of 2 | 2 of 2 | 0.63 | 0.91 | 1.26 | 2.08 |
| H2 | hard: a turn that ends on a spot | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 0.22 | 0.50 | 0.70 | 1.20 |
| H3 | hard: ground foes that stand still | 5 of 5 | 4 of 5 | 5 of 5 | 5 of 5 | 0.28 | 0.60 | 0.68 | 1.21 |
| H6 | hard: a ram with a mounted drive | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 0.17 | 0.52 | 0.73 | 1.58 |
| H10 | hard: a lit oven that draws all swarms | 5 of 5 | 5 of 5 | 4 of 5 | 5 of 5 | 0.03 | 0.35 | 0.37 | 0.82 |
| H11 | hard: shots to the right of a foe | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 0.29 | 0.50 | 0.58 | 1.26 |
| H14 | hard: a menu city with too many districts | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 0.03 | 0.28 | 0.33 | 0.69 |
| H16 | hard: a second review round of a check script | 0 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 0.03 | 0.25 | 0.33 | 0.80 |
| H17 | hard: an unquoted colon in a header | 5 of 5 | 4 of 5 | 5 of 5 | 5 of 5 | 0.07 | 0.34 | 0.58 | 1.35 |

Over the small jobs the paired difference in solved runs between every setup and Sonnet is 0 points. Over the module jobs Opus and high effort are 20 points above Sonnet (interval 0 to 60). Over the hard jobs Opus is 5.0 points above (interval plus 0.0 to plus 10.0) and Haiku 7.5 points below (interval minus 35.0 to plus 10.0). Each difference counts every job once, and the intervals come from drawing whole jobs again with replacement.

### Method and limitations

- Each run started in a fresh folder with the code as it was just before my original change, without the art and Markdown files. One headless run of Claude Code (`claude -p`) got the brief and could read, edit and write files, search, run the test runner and the type checker, and look at the git status and diff. It had no web access. My own settings, hooks and global rules file were switched off and the hooks of the project were removed, so these runs show the models without my setup. The two jobs from this website keep this site's own rules file in the folder.
- Every run used a fixed model name: `claude-haiku-5-5`, `claude-sonnet-5-5` or `claude-opus-5-5`. I set the effort level only for Sonnet at high and left the default for the three others. Claude Code also calls Haiku for small side tasks, and one run of Sonnet with high effort shows such calls in its usage record. The main model of every run was the one of its setup.
- A run counts as solved when all hidden tests of my original change pass (between 2 and 71 tests per job where the runner reports them). The agent never saw them and wrote its own tests. Before the runs I checked every job: the hidden test is red on the code before my change and green on the code after it. The briefs describe the behaviour, not the fix. Three of the module jobs build a whole new module from a brief of 490 to 530 words that nearly sketches the code, so they test how well a model follows a long description more than how it solves an open problem.
- The study has a ceiling. Opus solved every run, so on these jobs the share of solved runs cannot show what a bigger model gains. I tried to pick jobs where Opus fails: from 15 candidates I ran each twice on Opus as a trial, 30 runs for 27 dollars that I do not count, and Opus solved all 30. The rule I had set for choosing jobs (those with one solved run of two or none) therefore picked nothing, and I took the eight candidates with the highest average Opus cost in the trials instead. They are the biggest jobs, not the hardest to solve.
- Of the four failed Sonnet runs only one was rerun on Opus. The weekly limit of the account that ran the study stopped the other three (they reset on 10 December at 20:00), so the price of a rerun in the break-even is one measurement plus three estimates, and I have measured only once that a rerun solves the job. I will add the three runs after the reset. The break-even of 38 to 42 % is a calculation from these runs, not a measurement, it counts dollars only, and the failure share of 6.7 % is 4 failed runs in 60, so it is a rough figure.
- Three runs went at the same time on one machine and one account, which distorts the times a little. The times are also not comparable with my own sessions or the forerun, because they ran on another account. The cost is the figure Claude Code reports for each run at API list prices, not what a subscription charges, and I did not measure how much of a weekly limit the runs used.
- Each run had a time limit of 40 minutes (jobs 1 to 10) or 60 minutes (hard jobs) and a budget in dollars: 4 for Haiku, 4 for Sonnet, 6 for Sonnet with high effort and 8 for Opus on jobs 1 to 10, and 6, 8, 10 and 12 on the hard jobs. A run that hit a limit would count as not solved. None did: the longest run took 14 minutes and the dearest cost 2.12 dollars.
- The hard jobs from my game project ran in a folder where empty placeholder files stand in for the images the code imports, because the export leaves out the art and public folders. The two jobs from this website are Python tests, and no agent could run Python in its run, because that command was not on the allowed list. So on those two jobs every setup worked without running its tests, and Haiku failed all five runs of one of them.
- One run of Sonnet with high effort on the hard jobs lost its own test result, because the disk of my machine was full. I applied its change to a fresh copy of the code and ran the hidden tests afterwards, 71 of 71 passed, but the study counts it as not solved, as the original run recorded.
- I wrote the briefs from my original changes. The jobs are changes my own sessions had already solved, with Sonnet 5.5 as co-author in some commit lines, which could favour Sonnet. There are two runs per setup on the small and module jobs, so one failed run moves the solved share by 5 points there. The intervals come from drawing whole jobs again with replacement (1,000 draws, seed 7), because the runs of one job resemble each other, and with five jobs they are wide.
- One person, one machine, two projects, almost all of it in one programming language.

## Sources

- [Anthropic, pricing](https://platform.claude.com/docs/en/about-claude/pricing): the price per million tokens of Opus 5.5 and Sonnet 5.5, twice as much for Opus
- [Claude Code, model configuration](https://code.claude.com/docs/en/model-config): model aliases and defaults, no numbers on which model is better for what
- [Claude Code, costs](https://code.claude.com/docs/en/costs): costs grow with the context, and Opus as the default is named as a usual reason for high spending
- [Anthropic, effort](https://platform.claude.com/docs/en/build-with-claude/effort): effort as a second setting next to the model, read only as an overview
- [Using Claude Code with your Pro or Max plan](https://support.claude.com/en/articles/11145838): weekly and 5-hour limits, no factor between models

Measured: 2026-12-05 to 2026-12-08 · Updated: 2026-12-08
