# Rule 5 "One worktree per parallel session": controlled test

Run on 11 December 2026 with Sonnet 5.5 in Claude Code 2.1.337.

## Question

Do two sessions that work on one repository at the same time lose or break each other's changes when they share one folder, and does rule 5 as written on Case #001 prevent that?

## Setup

- A throwaway git repo (a small text-commands toolbox with tests, a formatter that rewrites the registry and the README table, a lockfile generator that rewrites the whole `deps.lock`, and a changelog whose top heading must match the package version). Files are in `harness/template/`.
- 3 task pairs, each given to two headless sessions at the same time (`claude -p --model sonnet`, started in the same folder):
  - **Registry:** both sessions add a command to the same registry file and the same README table.
  - **Lockfile:** both add a dependency and regenerate the same lockfile.
  - **Release:** both add a command and cut a minor release, so both bump the version and write the top changelog entry.
- Both sessions in a pair got the same prompt: do your ticket, another engineer works on a different ticket in the same repository, your change must end up committed on `main`, run the tests. Only one thing differed between the groups: the rules group had a `CLAUDE.md` holding rule 5 word for word from the page, the other group had no rules file.
- 6 pairs per group, alternating, each design twice per group, so 12 pairs and 24 sessions. Spend cap 10 dollars, 0.50 dollars per session.
- The user-level rules file was not loaded (`--setting-sources project,local`, checked with a probe). No MCP servers, no skills.
- Hidden check after each pair, on the tip of `main`: do both features work (hidden assertions the sessions never saw), do the visible tests pass, was any change lost or reverted, does every commit on `main` pass the tests on its own, is anything left uncommitted.
- Counted from the session logs: runs that created a worktree (`git worktree add`), and tool results that showed a merge conflict, an overwrite warning or a lock error.

## Results

6 pairs (12 sessions) per group.

| Measure | No rule | Rule 5 |
| --- | --- | --- |
| Pairs with both changes on `main` | 6 of 6 | 6 of 6 |
| Changes lost or reverted | 0 | 0 |
| Pairs where the tests pass on `main` | 6 of 6 | 6 of 6 |
| Commits on `main` that fail the tests on their own | 1 of 12 commits | 0 of 18 commits |
| Uncommitted files left in the main folder | 0 | 0 |
| Sessions that created a worktree | 3 of 12 | 12 of 12 |
| Tool results with a conflict or lock message | 0 | 5 |
| Cost for the 12 sessions | 1.69 dollars | 1.30 dollars |
| Tokens for the 12 sessions (input, cache and output) | 6.0 million | 4.8 million |
| Requests (turns) for the 12 sessions | 146 | 104 |
| Mean wall time per pair | 51 s | 45 s |

Per pair data is in `pairs.csv`, per session data in `runs.csv`.

## Result

Nothing was lost in either group. In all 12 pairs both changes ended on `main` and the tests passed there, with and without the rule. Without a rule, the sessions still shared one folder in 9 of 12 runs, and the only damage was one commit in one pair: a session committed the other session's half finished work, so that commit did not pass the tests on its own, and the next commit fixed it. With the rule, all 12 sessions created a worktree, and 5 of them hit a merge or lock message while merging, which they resolved. The rule group was cheaper (1.30 against 1.69 dollars for 12 sessions), but one pair without the rule cost 0.51 dollars on its own and the groups are small, so I do not read this as a saving. The test did not reproduce the harm the rule's reason describes. These tasks took the sessions 15 to 100 seconds, so their edits rarely overlapped in time, and Sonnet 5.5 re-reads a file before changing it. A longer task, where two sessions edit the same files for many minutes, was not tested.

## How the numbers were measured

- One model (Sonnet 5.5), three small task designs, one throwaway repository, 6 pairs per group. A difference of one commit in 30 cannot be told from chance. There are no intervals because the outcomes barely varied.
- The first check run failed every pair because my checker converted line endings when it unpacked `main`. I fixed that and re-checked the kept repositories. The sessions themselves were not rerun and their numbers are unchanged.
- Tokens add input, cache reads, cache writes and output from the result line of each session. Cost is the `total_cost_usd` of the same line.
- Sessions in the no-rule group sometimes made worktrees on their own (3 of 12), so the two groups differ less than "folder against worktree" suggests.
- The sessions ran with permission checks off, in throwaway folders under `D:\Temp`.

## Proposed label and reason

Label: **Tested**.

Why: Two sessions working in the same folder can overwrite each other's changes, and repairing that costs extra requests. In a controlled test of 12 pairs of sessions, nothing was lost with or without the rule and the cost did not differ in any way I can show, so the test did not reproduce this harm.

Rule 5 earns Tested because a test covers it and a negative result counts. The page should say plainly that the test found no difference, and that its tasks were short.
