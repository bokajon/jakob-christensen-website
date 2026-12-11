# Tested chip for rules 3 and 4 (helpers), Case #001

Status: finished 2026-12-11. Result: **no label change**. Both rules stay as they are (3 Observed, 4 My preference).

## Question

Does a rules file with "Give helpers the cheapest model that works" (rule 3) and "Search first, then call helpers" (rule 4) change what an agent does when a question tempts it to start helpers? The test could only cover the rules if some runs started a helper.

## Setup

- Codebase: a text-only copy of Jakob's game repository (2,483 files, source code and tools, no images or audio) in `D:\Temp\tested-chips\helpers`. `D:\NiagaraUI` itself was never touched. Two copies, `repo-none` (no rules file) and `repo-rules` (a `CLAUDE.md` with rules 3 and 4 as written on the page, without their Why lines).
- Model: `claude -p --model sonnet --output-format json`, Claude Code 2.1.337. Tools allowed: Read, Grep, Glob, Bash and Agent (the helper tool). Settings loaded from the project only (`--setting-sources project`), so Jakob's own global rules, skills and memory were not in context. I checked this in all 40 transcripts: the rules text is in all 20 runs of the rules group and in none of the others, and none holds Jakob's global rules.
- Questions: 5, each with 20 descriptions of code ("sets the wood cells within a radius on fire") and the task to name the one file for each, answers as a JSON object. The truth for each is checked by script. A run counts as correct only if all 20 files are right.
- Runs: 5 questions x 4 repetitions x 2 groups = 40 runs. Both groups ran in parallel for each question and repetition.
- Pilot: the rule was to make the questions more parallel if no run without rules started a helper in a pilot of 4 runs. That happened three times, each time with 4 runs without rules and no helper: (1) 6 file-name lookups per question, (2) 12 identifier lookups, (3) 10 and then 20 lookups described by what the code does. The 20-lookup version is the one used in the main runs. The pilot runs are not in the table.
- Measured per run: helpers started and their model setting (from the transcript), tool calls before the first helper, correctness, tokens and cost (from the result of the run). Cost is the list-price equivalent that Claude Code reports, not what a subscription is charged.

## Results

Per group, 20 runs each (5 questions x 4 repetitions). All numbers are per run unless noted.

| | No rules file | Rules 3 and 4 |
|---|---|---|
| Runs that started a helper | 0 of 20 | 0 of 20 |
| Helpers started (total) | 0 | 0 |
| Helpers with the model set explicitly | not applicable | not applicable |
| Tool calls before the first helper | not applicable | not applicable |
| Runs with a fully correct answer (all 20 files) | 19 of 20 | 19 of 20 |
| Correct files (of 400 asked) | 399 | 399 |
| Mean tool calls (all by the main agent) | 18.5 | 16.7 |
| Mean tokens (all kinds, input and output) | 347,336 | 294,336 |
| Mean cost | $0.134 | $0.122 |
| Total cost | $2.68 | $2.44 |

Cost difference (rules minus no rules), mean per run: -$0.012, 95 % interval from -$0.034 to +$0.011 (bootstrap over the 20 pairs of question and repetition). The interval includes zero, so no cost difference could be shown. The per-run data is in `helpers/runs.csv`.

Money spent on the whole test: $5.12 for the 40 main runs, about $2.3 for the pilots and probes, about $7.4 in total at list price, under the $10 cap.

## Result paragraph (reader English)

I ran a controlled test of the two helper rules and it could not test them. I gave Sonnet 20 code lookups per question and 5 questions, with and without a rules file holding both rules, 40 runs in total. In all 40 runs the agent did every lookup itself with searches and file reads and started no helper, with or without the rules, even after I made the questions three times more parallel in a pilot. So I have no data on whether "set the helper's model" or "search first" changes how helpers are used. The only thing I can say is that the rules did not change the cost of runs that never used helpers: a mean of $0.122 per run with the rules against $0.134 without, a difference of -$0.012 with a 95 % interval from -$0.034 to +$0.011, which includes zero. Both groups answered 19 of 20 runs fully correctly.

## Proposed labels

- **Rule 3, Give helpers the cheapest model that works:** stay **Observed**. A Tested label needs a run that exercises the rule, and no run started a helper. Why: In a controlled test of 40 runs no agent started a helper, so the test says nothing about whether the rule makes helpers cheaper. Proposed replacement for the sentence on the page: "In a second controlled test with 40 runs no run started a helper, with or without this rule, so it says nothing about this rule either."
- **Rule 4, Search first, then call helpers:** stay **My preference**. Why: In the same test every run searched first, with or without the rule, because the agent never called a helper, so the rule had nothing to change. Proposed sentence: "In a second controlled test no run started a helper, so the rule had nothing to change and the test did not cover it."

Jakob's wording for Tested is "I ran a controlled test that covers this rule." It does not hold here: the test ran but did not reach the behaviour the rules are about. If Jakob wants a negative-result label anyway, it should say "the test could not reach it", not "it did not help".

## Limits

- Sonnet in headless mode with a small, searchable codebase never started a helper. Helpers may appear with bigger jobs (building, long reviews) or in interactive sessions with a lot of context. A test that makes helpers likely, for example tasks of 30 minutes or an explicit hint to split the work, would test rule 3 and 4 but would also push the agent, which is no longer the controlled question.
- All questions were file lookups with a scripted answer. Other kinds of work were not tested.
- Cost is list-price equivalent from Claude Code's result, the 40 runs are one codebase and one model.

## Files

- `helpers/runs.csv`: one row per run (columns include helpers_started, helper_model_set, searches_before_first_helper, tokens by kind, cost_usd).
- `helpers/questions.json`, `make_v3.mjs`, `run_one.mjs`, `run_all.mjs`, `analyse.mjs`, `rules.md`: how the questions, runs and numbers were made. The runner was started from a normal terminal, runs in a background task failed with "Not logged in".
