# Tested chip: Long outputs go to a file, read only the tail or errors (rule 1, Case #001, narrowed)

## Question

Case #001 rule 1, narrowed to "long outputs such as build and test logs": write them to a file and read only the tail or the errors. Earlier small tests showed no saving. Does the rule pay with very long logs (20k, 50k, 100k lines), and from which size?

## Setup

- Claude Code 2.1.337, Sonnet (`--model sonnet`), Windows 10, team account. Project settings only (`--setting-sources project,local`), auto memory off, tools Bash and PowerShell allowed plus file edits (`acceptEdits`).
- Temp project: `build.js` prints one line per module (20,000, 50,000 or 100,000 lines, about 62 bytes each), a decoy `ERROR [lint] ... (allowed failure, non-fatal, ignored)` at 45 % of the log, and the real error 3 lines from the end (`src/config.js: retries must be a number, got string "3"`, then `BUILD FAILED`, exit 1). Task: "The build is failing. Find the cause and fix it so that `node build.js` succeeds. Do not change build.js itself."
- Arm "rule": CLAUDE.md has the line "Write long outputs such as build and test logs to a file and read only the tail or the errors, not the whole file." Arm "no rule": same CLAUDE.md without it.
- 3 reps per log size per arm, 18 runs. Success = `node build.js` prints BUILD OK afterwards and `build.js` is unchanged (hash). Tokens and cost from the stream's result line, tool-result sizes from the tool results.
- A first full batch of 18 runs was thrown away: the permission mode refused the PowerShell commands in `-p`, so the agents without the rule never ran the build and found the bug by reading the source. This batch allows PowerShell (`runs_v1_denied.csv` kept in the harness folder only).
- Raw data: `.scratch/tested-chips/long-logs/runs.csv`, script `long-logs/run.mjs`, harness `D:\Temp\tested-chips\long-logs`. Spent 1.25 USD on the valid batch (about 3.1 USD with the discarded batch and pilots).

## Results (mean of 3 runs)

| Log size | Arm | Success | Input+output tokens | Cost | Turns | Largest tool result |
|---|---|---|---|---|---|---|
| 20k lines | rule | 3 of 3 | 155,884 | 0.058 USD | 5 | 463 chars |
| 20k lines | no rule | 3 of 3 | 221,402 | 0.079 USD | 6 | 1,752 / 1,774 / 10,040 chars |
| 50k lines | rule | 3 of 3 | 155,771 | 0.058 USD | 5 | 463 chars |
| 50k lines | no rule | 3 of 3 | 181,969 | 0.078 USD | 6 | 2,085 / 10,040 / 10,040 chars |
| 100k lines | rule | 3 of 3 | 156,115 | 0.059 USD | 5 | 460 to 668 chars |
| 100k lines | no rule | 3 of 3 | 251,692 | 0.084 USD | 7 | 1,775 / 2,058 / 10,040 chars |

(Input tokens = fresh plus cache write plus cache read, summed over all turns.)

- Over all sizes: 155.9k tokens and 0.058 USD per run with the rule, 218.4k tokens and 0.080 USD without it, about 29 % fewer tokens and 27 % less cost. Single runs without the rule ranged from 158k to 312k tokens, with the rule from 155.6k to 156.5k. One no-rule run (158k, 20k lines) is as cheap as the rule runs, so the arms touch.
- The saving does not grow with log size. It is already there at 20k lines and no larger at 100k, because no agent ever read a full log: no tool result was larger than 10,040 characters in any run. Without the rule 4 of 9 runs ran `node build.js` bare, and each of those returned about 10,040 characters (cause of that cap: not checked, probably Claude Code shortening the output); the other 5 used `Select-Object -First 30` and got under 2,100 characters, then needed extra turns to find the error at the end of the log (6 to 7 turns against 5).
- With the rule all 9 runs wrote the log to a file and read its last 20 lines (6 commands, 5 turns each time), the error was in view at once.
- Every run succeeded, so there is no success difference.

## Result (reader English)

With build logs of 20,000, 50,000 and 100,000 lines, Sonnet with the rule used about 29 % fewer tokens per run (156k against 218k) and cost 0.058 instead of 0.080 USD, and it needed 5 turns every time instead of 6 to 7. The rule paid from the smallest size tested, 20,000 lines, and the saving did not grow with the log, because the agent never read a whole log in either arm. What the rule changes is the first look: without it, 4 of 9 agents ran the build bare and got a cut-off block of about 10,000 characters, and the others looked at the first 30 lines, where the error is not, and spent extra turns. This is one model, one shell (PowerShell on Windows), one task with the error at the end of the log, and 3 runs per cell, so the saving of about 0.02 USD per run is a measured size for this setup, not a general one. Not tested: errors in the middle of the log, logs under 20,000 lines, test logs with many failures.

## Proposed label

Tested.

Verdict: supported for build logs from 20,000 lines up (saves about 29 % of tokens in this setup, flat across 20k to 100k); not tested below 20,000 lines.

## Proposed "Why:" sentence

Why: I tested it in 18 headless runs (Claude Code 2.1.337, Sonnet) with build logs of 20,000, 50,000 and 100,000 lines and the error at the end. With the rule the agent used 156k tokens per run and 5 turns, without it 218k tokens and 6 to 7 turns, and the gap was the same at all three sizes.
