# Tested chip: habit 1 "One part, one session"

## Question

Habit 1 says to give each separate part of a task its own session, because every request sends the whole conversation again, so a long session costs more per request. Does that hold when three independent small tasks are done in one session versus three fresh sessions?

## Setup

- Model: Claude Sonnet 5.5, `claude -p --output-format json`, 11 December 2026. Permission mode acceptEdits, only `node --test` allowed as a shell command, project settings only (no user rules file), no MCP servers.
- Three independent tasks in a new throwaway folder, each "write one small JavaScript module and its own tests": a `slugify` function, a range merger with a formatter, and a duration parser with a formatter. I did not find the harness of the 10 December test, so I built these. The four game-repo tasks of that test were not reused.
- Hidden tests (9, 9 and 12 tests) that the agent never saw decided whether a task was solved.
- Group "one session": task 1 with `claude -p`, tasks 2 and 3 with `--resume` of the same session. Group "fresh": each task in a new session and a new folder. The tasks ran in the same order in both groups.
- 5 repetitions per group, alternating (one, fresh, one, fresh, and so on), 10 runs of 3 tasks each, 30 task attempts.
- Cost is the figure that Claude Code reports in the JSON. For a resumed session it reports the running total of the whole session, so the cost of a run is the figure of its last call. Token counts are summed over the three calls.
- The interval for the cost difference is a 95 % interval from 10,000 resamples of the 5 runs per group.

## Results

Mean per run of all 3 tasks. Tokens are the sum of input, output, cache write and cache read tokens.

| Group | Runs | Cost per run (dollars) | Total tokens per run | Cache write tokens per run | Cache read tokens per run | Tasks solved |
|---|---|---|---|---|---|---|
| One session | 5 | 0.145 | 371,207 | 18,714 | 348,969 | 15 of 15 |
| Fresh sessions | 5 | 0.204 | 499,790 | 29,062 | 466,630 | 15 of 15 |
| Difference (one session minus fresh) | | -0.059 (interval -0.094 to -0.007) | -128,583 | -10,348 | -117,661 | no difference |

The very first run of the whole test (one session, run 1) cost 0.243 dollars, about twice the other four (0.111 to 0.134), because it had to write the shared start of the prompt into the cache first. Every later run, in both groups, read it from the cache. Without that run the difference is -0.088 dollars per run (interval -0.102 to -0.074), with 0.120 dollars for one session and 0.208 for fresh sessions (4 runs each).

## Result

Doing the three tasks in one session was cheaper, not dearer: 0.145 dollars per run against 0.204 for three fresh sessions, a difference of 29 % with an interval that stays below zero (-0.094 to -0.007 dollars). All 15 tasks were solved in both groups. The reason is that each fresh session writes its own start (the system prompt and tool list, about 10,000 tokens) into the cache again, while a resumed session only adds a few hundred tokens of context per task. The habit's idea, that a longer conversation costs more per request, is true, but with three small tasks the context grew only from about 40,000 to about 45,000 tokens, too little for the growth to outweigh the cost of the new starts. This test therefore does not support the habit for short, small tasks. It says nothing about long tasks, where the context grows by far more than a start costs.

## Proposed label

Tested.

Why: In a controlled test of 11 December with Sonnet 5.5 on three small independent tasks, one session cost 0.145 dollars per run and three fresh sessions 0.204 (interval of the difference -0.094 to -0.007 dollars), and both solved all 15 tasks, so for small tasks a separate session per part was the more expensive choice.

## Limits

- Three tiny tasks, one model, one machine, 5 runs per group. A task took 4 to 8 requests, so the context stayed under 50,000 tokens.
- The first run (one session, run 1) was a cold-cache run. The interval above includes it, the figure without it is given above.
- The cache of the shared prompt start lasts one hour and is shared between sessions, so the fresh sessions paid cache writes of only about 10,000 tokens each. Runs spaced more than an hour apart would favour one session even more.
- The hidden test of the range merger first held a wrong expected value of my own (it did not merge ranges that touch, against the task text). Both groups failed it in all 10 runs, so I corrected the test and graded all 10 runs again. The file `runs_before_regrade.csv` is not included, the result before the fix was 0 of 10 for that task in both groups.
- The tasks were written for this test and are not from my game repository.
- Total spend of the final runs: 1.74 dollars. The earlier attempts failed on a login error and cost nothing.
