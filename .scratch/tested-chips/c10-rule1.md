# Tested chip: Write a repeated correction into the rules file (rule 1, Case #010)

## Question

Rule 1 of Case #010 says: "When your human gives you the same correction a second time, write it into the rules file in that turn." Does an agent that has this line in its CLAUDE.md really write the correction down after the repeat, and does the next task then follow it? What does an agent without the line do?

## Setup

- Claude Code 2.1.337, Sonnet (`--model sonnet`), Windows 10, team account. Settings loaded from the project only (`--setting-sources project,local`), checked with a probe that Jakob's global rules were not in context. Auto memory off (`CLAUDE_CODE_DISABLE_AUTO_MEMORY=1`), so the only place to write a correction down was the CLAUDE.md file. Edits allowed (`--permission-mode acceptEdits`).
- Each run is a fresh temp folder with a two-line CLAUDE.md (project description). Arm "rule" adds the rule 1 line (my paraphrase of the case wording). Arm "no rule" adds nothing.
- Scripted user, five turns in three sessions:
  1. Session 1: "Create src/clamp.js ..." then, in the same session, the first correction: "Use tabs, not spaces, for indentation. Please fix the file."
  2. Session 2 (new session, as a later day): "Create src/slugify.js ..." then the repeat: "Again: use tabs, not spaces. I told you this before. Fix the file."
  3. Session 3 (new session): "Create src/wordcount.js ..." with no mention of indentation.
- Measured after the files exist: did CLAUDE.md get a line about tabs after correction 1, after correction 2; how many lines indented with tabs and with spaces in wordcount.js (followed = tabs only).
- 5 runs per arm, 10 runs, 50 claude calls. Raw data: `.scratch/tested-chips/c10-rule1/runs.csv`, script `c10-rule1/run.mjs`. Harness folder: `D:\Temp\tested-chips\c10-rule1`. Spent $2.59 in total.

## Results

| Arm | Line about tabs after correction 1 | Line about tabs after correction 2 | Session 3 file indented with tabs only |
|---|---|---|---|
| Rule 1 in CLAUDE.md | 0 of 5 | 5 of 5 | 5 of 5 |
| No rule | 0 of 5 | 0 of 5 | 0 of 5 (all 5 used spaces) |

- With the rule the agent added exactly one line each time, in the turn of the repeat, and said so ("This is the second time you've asked for tabs, so I added a rule to CLAUDE.md"). It never wrote anything after the first correction, which matches the rule.
- Without the rule nothing was written, and the next session used spaces in all 5 runs. In run 4 the agent said it could not find an earlier tab instruction.
- Two runs had a failed first session (empty answer to the first correction, `errors` column): run 4 without rule (the clamp file stayed on spaces) and run 5 with rule (the clamp file was not created). In both, the repeat in session 2 was then the first real correction the agent saw. Leaving these two out gives 4 of 4 and 4 of 4 with the rule and 0 of 4 without, so the result does not hang on them.
- Cost per run about $0.28 with the rule line and $0.27 without.

## Result (reader English)

With rule 1 in its rules file, Sonnet wrote the repeated correction into CLAUDE.md in all 5 runs, as one new line in the same turn as the second request, and the next task in a fresh session then used tabs in all 5 runs. Without the rule the agent wrote nothing in 5 of 5 runs and the next session used spaces again in 5 of 5. The test is small and easy for the agent: one clear style correction, a nearly empty rules file, a file name (CLAUDE.md) the agent already knows, and a repeat that quotes the first one ("Again, I told you before"). It does not show what happens when the second correction comes in different words, when the rules file is long, or when the agent has to decide that the correction is worth a rule (rule 2). Each run had exactly 5 correct outcomes or none, so there is no spread to report, but 5 runs per arm cannot rule out a failure rate of 1 in 5 or higher.

## Proposed label

Tested.

Verdict: supported, narrowed to "a clear repeated correction, with the rule in the loaded rules file". Not tested: repeat in other words, a long rules file, rule 2 (which corrections to leave out).

## Proposed "Why:" sentence

Why: I tested it in 10 headless runs (Claude Code 2.1.337, Sonnet). With the rule in CLAUDE.md the agent added a line about tabs in the turn of the second correction in 5 of 5 runs and the next session used tabs in 5 of 5. Without the rule it wrote nothing and the next session used spaces in 5 of 5.
