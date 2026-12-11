# Tested chip: rule 1 (long output) and the link rule on Haiku (Case #001)

## Question

Do rule 1 (write long output to a file, read only the relevant lines) and the link rule (every file named in an answer is a clickable markdown link with its full path) change what Haiku does? Earlier tests ran on Sonnet only.

## Setup

- Claude Code 2.1.337, `claude.cmd -p --model haiku`, Team account (checked with `claude.cmd auth status`), settings from the project only, tools Read, Grep, Glob, Bash, PowerShell, Edit, Write with `--permission-mode acceptEdits`.
- Temp project (`D:\Temp\tested-chips\haiku-rules\template`): `node build.mjs` prints 2,807 lines (175,226 characters) and fails with one ERROR line (line 1756) because `config/targets.json` lists a target whose entry file does not exist. The last line only says "1 error(s)".
- Task: find out why the build fails, fix it, and say the cause, the files looked at and the files changed.
- Two arms: `none` (no rules file) and `rules` (a CLAUDE.md with the two rules, the link rule with an example path). 10 runs per arm (the task asked for 5), 20 runs in total, both arms in parallel per repetition.
- Success: `node build.mjs` exits 0 afterwards and the answer names the cause and `targets.json`.
- Measured from the stream-json transcript: sum of the tool result lengths of the commands that ran or read the build output ("build output"), and of all tool results; files named and linked in the final answer. Tool result sizes are in characters, not tokens. Claude Code cuts one long tool result to about 12,000 characters, so "none" runs never saw more than that from one call.
- Raw data and scripts: `.scratch/tested-chips/haiku-rules/` (`runs.csv`, `run.mjs`, `rules.md`).

## Results

| | no rules | with rules |
|---|---|---|
| Success | 10 of 10 | 10 of 10 |
| Build output seen, mean (characters) | 7,553 | 2,742 |
| Build output seen, median (characters) | 11,075 | 2,654 |
| All tool results, mean (characters) | 8,865 | 4,198 |
| Cost per run, median | $0.0069 | $0.0068 |
| Cost, total of 10 runs | $0.070 | $0.072 |
| Answers with at least one file link | 0 of 10 | 10 of 10 |
| Files named in answers / of them linked | 60 / 0 | 83 / 57 (69 %) |
| Links with a full absolute path | 0 | 70 |

Total spend of the test: $0.142 (plus about $0.03 of pilot runs).

## Verdict per rule

- Rule 1 (long output): with the rule Haiku read about a quarter as much build output in the median (2,654 against 11,075 characters) at the same success and the same cost, but 4 of 10 runs without the rule also grepped or tailed on their own, so the rule shifts the habit, it does not create it.
- Link rule: without the rule Haiku linked no file in 10 of 10 answers, with it every answer had links, but only 69 % of the named files were linked (the rest were names in prose or a list of existing files).

## Not checked

- Whether the extra turns with the rules (median 19 against 15) matter: cost did not differ.
- Tokens: sizes are characters of tool results, not tokens. Input totals per run (median 261k and 253k) are dominated by the cache-read of the fixed prompt.
- Other models, other log sizes, or a log whose error is on the last lines.
