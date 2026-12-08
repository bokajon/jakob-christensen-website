# 2 Rules + 2 Habits to choose between the bigger and the smaller model

Jakob Christensen · 2026-12-08

I use Opus for hard jobs and Sonnet for building, and I never checked whether that pays. So I ran ten real coding jobs on both models, twice each: Sonnet solved 19 of 20 runs and Opus 20 of 20, and a finished job cost Opus 2.1 times as much.

**Relevant skills:** [/cheap-agents](https://jakobchristensen.com/skills/cheap-agents/)

I run Opus on hard jobs and Sonnet on building, and I had never checked whether that habit pays. A model that costs twice as much per token has to finish more of my jobs or finish them with less work to be worth it, and I wanted to see which of the two happens.

So I took ten real jobs from the history of my game project: changes I had already made once, each with a test that says whether the result is right. I gave every job to each model twice, 40 runs in all, with the test hidden from the agent, and counted how many runs passed, what each cost and how long it took. Five jobs are small, one function or one rule. The other five are bigger: three build a whole new module from a long description, and two change rules or physics across several files.

Rule of thumb: **Start with the smaller model and move up only when a test fails.** Only one of the ten jobs had a run that failed its test, so the rerun on the larger model is rarely needed and starting small saves money on the rest.

## How much more Opus cost per run, job by job

Opus cost between 1.1 and 5.2 times as much as Sonnet per run, and on no job was it cheaper. Each figure is the average cost of the two Opus runs of a job divided by the average cost of its two Sonnet runs. Jobs 1 to 5 ran on Claude Sonnet 5 and Opus 5, jobs 6 to 10 on Sonnet 5.5 and Opus 5.5, so the two groups differ in the model version as well as in the size of the jobs.

| Job | What it asks | Opus cost as a multiple of Sonnet |
| --- | --- | --- |
| 1 | new small function | 1.3 times |
| 2 | fix a support check | 1.8 times |
| 3 | move a helper into the game code | 1.1 times |
| 4 | rule change for the worm | 2.7 times |
| 5 | extend a rule for the sling | 2.1 times |
| 6 | new module: a run as a state machine | 5.2 times |
| 7 | new module: a run log | 2.9 times |
| 8 | new module: a player script | 2.8 times |
| 9 | rules: residents with hit points | 3.5 times |
| 10 | physics: a barn frame that falls | 3.5 times |

Averaged over the group, Opus cost 1.8 times as much on the small jobs (1 to 5) and 3.4 times on the bigger ones (6 to 10).

## What the 40 runs showed

On the five small jobs both models solved every run, 10 of 10 each. Opus cost 1.42 dollars more per run on average (the 95 % interval of that difference is 0.54 to 2.32 dollars). It was not clearly faster: its time was 18 seconds shorter per job on average, and the interval (minus 52 to plus 16 seconds) includes zero.

On the five bigger jobs Sonnet solved 9 of 10 runs and Opus 10 of 10. The one failure was the physics job, where 1 of 18 hidden tests stayed red, and the other Sonnet run on the same job passed all 18. Opus cost 2.02 dollars per run against 0.60 for Sonnet, which is 3.4 times as much, and it took 97 seconds longer per job on average (interval plus 62 to plus 135 seconds). It also sent more requests, about 15 per run against about 10, so the higher price per token was not the only reason.

| Jobs | Model | Runs solved | Average cost of a run | Median time of a run |
| --- | --- | --- | --- | --- |
| Five small jobs | Sonnet | 10 of 10 | 1.70 dollars | 194 s |
| Five small jobs | Opus | 10 of 10 | 3.12 dollars | 219 s |
| Five bigger jobs | Sonnet | 9 of 10 | 0.60 dollars | 105 s |
| Five bigger jobs | Opus | 10 of 10 | 2.02 dollars | 231 s |
| All ten jobs | Sonnet | 19 of 20 | 1.15 dollars (1.21 per solved run) | 120 s |
| All ten jobs | Opus | 20 of 20 | 2.57 dollars (2.57 per solved run) | 225 s |

The two groups of jobs also ran on different model generations, so the table shows two groups next to each other and not one trend (see How the numbers were measured).

## When starting small stops paying

Starting on Sonnet and rerunning on Opus only after a failed test stays cheaper than using Opus for everything until Sonnet fails more than about 59 % of runs. In my runs it failed 5 %.

The formula: cost per finished job with Sonnet first = 1.15 dollars + p x 2.40 dollars, where p is the share of runs where Sonnet fails its test, 1.15 dollars is the average Sonnet run and 2.40 dollars is what an Opus run cost on the one job Sonnet failed. Opus only costs 2.57 dollars (the average Opus run). The two are equal at p = (2.57 - 1.15) / 2.40 = 59 %. At my 5 % Sonnet first costs about 1.27 dollars. The calculation counts dollars only, not waiting time. (The page has a slider for p.)

## How I use the two models today

Between 7 October and 1 December Opus carried 61 % of the usage of my main conversations and Sonnet 23 %, counted at API list prices. Of the requests of my helper agents 27 % ran on Opus (interval 16 to 38 %), and one Opus helper request cost 2.5 times as much as a Sonnet helper request (interval 2.2 to 3.2 times), which fits twice the price per token plus more tokens per request. My real sessions mix too many kinds of work to tell from them which model was worth it, and that is why I ran the controlled jobs.

## Rules for your agent (paste into CLAUDE.md or AGENTS.md)

Claude Code reads CLAUDE.md and Codex reads AGENTS.md at the start of every session, and Claude Code reads AGENTS.md only when there is no CLAUDE.md. Paste the rules into the file your agent reads.

1. **Give a helper agent the smaller model when a test decides whether it worked.** When you hand a job to a helper agent and the job has a clear brief and a test or check that says whether it worked, start the helper on the smaller model.

   Why: In my 40 runs the smaller model finished 19 of 20 and the larger one 20 of 20, so the larger one finished one more run. A finished job cost 1.21 dollars with the smaller model and 2.57 dollars with the larger one, which is 2.1 times as much. On the five small jobs each model solved all 10 of its runs, and the larger one cost 1.42 dollars more per run. The jobs came from one game project and each had a test, so the rule fits jobs like these and not open questions where nothing decides whether the result is right.

   Effect measured: same jobs, same briefs, same hidden tests, only the model changed: the smaller model solved 19 of 20 runs at 1.21 dollars per finished job, the larger one 20 of 20 at 2.57 dollars.

2. **Rerun a job on the larger model after the smaller one failed its test.** If the test still fails after the smaller model's attempt, start a new run of the same job on the larger model and tell it what the test showed. Do not switch models in the middle of a run.

   Why: One of the 20 Sonnet runs failed: a physics job where 17 of 18 hidden tests passed, and the other Sonnet run on the same job passed all 18. Opus solved both of its runs on that job, at 2.40 dollars each on average. If every job had started on Sonnet and only the failed one had been rerun on Opus, a finished job would have cost about 1.27 dollars instead of 2.57 (1.15 dollars for the average Sonnet run plus one in twenty times 2.40 dollars) Starting on Sonnet stays cheaper than Opus for everything until Sonnet fails more than about 59 % of runs. I say to start a new run and not to switch in the middle because in my real sessions the first request after a model switch wrote 71 % of the context to the cache anew, against 1.5 % for other requests (see [Case #001](https://jakobchristensen.com/case-files/a-study-in-tokens/)).

   The saving is a calculation from these runs, I did not run the rule itself.

## What these rules cost

Every line in a rules file is read on every request. The two rules above are 344 characters, which is about 85 tokens.

## Habits for you (an agent cannot do these)

1. **Compare models by what a finished job costs, not by the price per token.** Before you change a default model, count what a finished job cost with each model, including the runs that failed.

   Why: The price list says Opus 5.5 costs twice as much per token as Sonnet 5.5, so the price ratio alone would have told me 2. In my runs the cost of the same job with the larger model went from 1.1 times (one small job) to 5.2 times (a job that builds a new module), and over the five bigger jobs it was 3.4 times. The larger model also sent more requests on those bigger jobs, about 15 per run against about 10, so the price per token was only part of the difference.

2. **Test a model on a few of your own old jobs before you trust a before and after.** To learn whether a model is worth its price for you, run a few finished jobs of your own on both models with the test hidden, instead of comparing your sessions from before and after a change.

   Why: On 26 November I started allowing Opus helpers only with my permission. In my real sessions the share of helper requests on Opus went from 20 % to 6 %, but the interval for that change (minus 23 to plus 10 points) includes zero, so I cannot say the rule did anything. The controlled runs answered what the sessions could not: 40 runs, about 74 dollars at list price, found the cost difference clearly (plus 0.89 to plus 1.91 dollars per run) and the difference in solved runs only faintly (plus 0 to plus 15 points).

   Effect measured: the before and after of my real sessions could not tell the models apart, the 40 controlled runs could for cost and only just for solved runs.

## Claims checked

Here are four statements about the bigger model that I read or heard, and what the price list and my runs say about each.

| Claim | Measured |
| --- | --- |
| "Opus is always better for code." | Not what I found on these jobs. Opus solved 20 of 20 runs against 19 of 20 for Sonnet, a gap of one run, and on nine of the ten jobs both models solved both runs. With 20 runs per model I cannot call a one-run gap a difference. |
| "The bigger model saves tokens because it needs fewer attempts." | Not in my runs. Over all ten jobs Opus wrote about as many output tokens as Sonnet (17,900 against 17,700 per run on average) and sent more requests per run (15.8 against 13.7). |
| "Opus costs five times as much as Sonnet." | Out of date for the current pair. The price list shows twice as much for Opus 5.5 (4 against 2 dollars per million input tokens, 20 against 10 for output). Older generations had other ratios. |
| "Opus uses up the weekly limit about five times as fast." | I did not take this over. Anthropic's help page for the Pro and Max plans names no such factor, and I did not measure how much of my limit the runs used. |

## How the numbers were measured

### Summary

- I ran ten jobs from my game project, each twice on Sonnet and twice on Opus, 40 runs in all, and checked every run against hidden tests taken from my original change. The runs cost 74.37 dollars at list price.
- Unless a rule says Effect measured, its numbers show the problem, not whether the rule fixed it.

### Measurements

| Job | What it asks | Sonnet solved | Opus solved | Sonnet cost per run (dollars) | Opus cost per run (dollars) |
| --- | --- | --- | --- | --- | --- |
| 1 | new small function | 2 of 2 | 2 of 2 | 0.66, 1.38 | 1.39, 1.22 |
| 2 | fix a support check | 2 of 2 | 2 of 2 | 2.25, 2.85 | 4.27, 4.67 |
| 3 | move a helper into the game code | 2 of 2 | 2 of 2 | 1.49, 1.72 | 2.24, 1.29 |
| 4 | rule change for the worm | 2 of 2 | 2 of 2 | 1.99, 1.67 | 5.19, 4.56 |
| 5 | extend a rule for the sling | 2 of 2 | 2 of 2 | 1.39, 1.61 | 2.53, 3.83 |
| 6 | new module: a run as a state machine | 2 of 2 | 2 of 2 | 0.29, 0.29 | 1.35, 1.69 |
| 7 | new module: a run log | 2 of 2 | 2 of 2 | 0.42, 0.42 | 1.43, 1.00 |
| 8 | new module: a player script | 2 of 2 | 2 of 2 | 0.66, 1.11 | 2.63, 2.24 |
| 9 | rules: residents with hit points | 2 of 2 | 2 of 2 | 0.75, 0.70 | 2.46, 2.56 |
| 10 | physics: a barn frame that falls | 1 of 2 | 2 of 2 | 0.71, 0.66 | 2.45, 2.35 |

Over all ten jobs the average difference in cost per run between Opus and Sonnet, with each job counted once, was plus 1.42 dollars (interval 0.89 to 1.91), the average difference in time plus 39.6 seconds (interval minus 1.8 to plus 85.3) and the difference in the share of solved runs plus 5 points (interval 0 to 15). The medians and averages in the table at the top come from the same 40 runs.

### Method and limitations

- Each run started in a fresh folder with the code as it was just before my original change, without the docs, art and Markdown files. One headless run of Claude Code (`claude -p`) got the brief and could read, edit and write files, search, run the test runner and the type checker, and look at the git status and diff. It had no web access. My own settings, hooks and global rules file were switched off, and the hooks of the project were removed, so these runs show the models without my setup.
- Every run started with a rules file of project text that had nothing to do with the job, so that the start was about the size of my real sessions: between 69k and 87k tokens at the first request, median 75.5k.
- A run counts as solved when all hidden tests of my original change pass (between 3 and 18 tests per job). The agent never saw them and wrote its own tests. I checked every job before the runs: the hidden test is red on the code before my change and green on the code after it.
- The cost is the figure Claude Code reports for each run at API list prices, not what my subscription charges, and I did not measure how much of my weekly limit the runs used. The time includes waiting for the API and other sessions of mine that ran at the same time, and I did not record the load of the machine.
- Budget caps of 4 dollars (Sonnet) and 8 dollars (Opus) and a limit of 60 turns per run were set. No counted run hit a cap, the most expensive one cost 5.19 dollars.
- The first five jobs ran from 5 to 7 December, and there the model names `sonnet` and `opus` pointed to Claude Sonnet 5 and Claude Opus 5. The other five ran on 8 December, when the same names pointed to Claude Sonnet 5.5 and Claude Opus 5.5. Both models of one job were always the same generation, but the two groups differ in the model version as well as in the size of the jobs, so the comparison between the groups mixes both. The price ratio of 2 comes from the list for the 5.5 pair, and I did not check the list for the older pair.
- The runs of the five bigger jobs first failed for an invalid reason: a hook of my repository blocked every write in the run folder, so none of them could change a file. I removed the hooks from the run folders, discarded all 20 results and ran them again. Before that, one earlier batch had stopped on a session limit and was run again too, and one run crashed with a system error and was repeated. The discarded runs are kept apart and none of them is counted.
- I wrote the briefs from my original changes. Three of the bigger jobs build a whole new module from a brief of 490 to 530 words that nearly sketches the code, so they test how well a model follows a long description more than how it solves an open problem. I left out harder candidates because no fair brief was possible without giving away the test. The ten jobs are also changes that my own sessions had already solved, with Sonnet 5.5 as co-author in the commit lines, which could favour Sonnet.
- There are two runs per model and job. One failed run moves the solved share by 5 points. The intervals come from drawing whole jobs again with replacement (1,000 draws, seed 7), because the two runs of one job resemble each other. With ten jobs they are wide.
- I did not set the effort level, so every run used the default of its model. Effort is a second dial next to the model, and I did not measure it.
- The break-even of 59 % is a calculation from these runs, not a measurement. It uses the average Sonnet run (1.15 dollars) and the Opus cost of the one job Sonnet failed (2.40 dollars) as the price of a rerun. If a failed job cost as much as the average Opus run (2.57 dollars), the break-even would be 55 %. It counts dollars only: a rerun also adds the time of a second run, so waiting time is not in the calculation. The failure share of 5 % is one failed run in 20, so it is a rough figure.
- One person, one machine, one project, one programming language.

## Sources

- [Anthropic, pricing](https://platform.claude.com/docs/en/about-claude/pricing): the price per million tokens of Opus 5.5 and Sonnet 5.5, twice as much for Opus
- [Claude Code, model configuration](https://code.claude.com/docs/en/model-config): model aliases and defaults, no numbers on which model is better for what
- [Claude Code, costs](https://code.claude.com/docs/en/costs): costs grow with the context, and Opus as the default is named as a usual reason for high spending
- [Anthropic, effort](https://platform.claude.com/docs/en/build-with-claude/effort): effort as a second setting next to the model, read only as an overview
- [Using Claude Code with your Pro or Max plan](https://support.claude.com/en/articles/11145838): weekly and 5-hour limits, no factor between models
