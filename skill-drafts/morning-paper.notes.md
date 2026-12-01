# morning-paper: draft notes

Generalised from the private skill `briefing` (Jakob, 2026-12-01: "Ja, Entwurf bauen"). Named `morning-paper` by Jakob on 2026-12-01; the private skill was renamed to the same name on 2026-12-01. Local draft only; not published, publication only on Jakob's word and then per tools/SKILL-CHECKLIST.md from section 0.

## Differences from the private skill

- Project folders, exclusions, list file names and marker come from a settings file in the home folder, asked on first run.
- Session reading and sorting rules are written into the skill; no dependency on another skill.
- Default lists are TODO files with checkboxes; plain lists count list lines.
- English skill text, report in the user's language.
- Without the desktop app's session tools the report covers lists and git.
- The script also reports uncommitted files in linked worktrees, every repository without a remote, and what it skipped.

## Checked (2026-12-01, Windows)

- scripts/scan.ps1 on a scratch fixture with PowerShell 7 and Windows PowerShell 5.1: counts, marker, exclusion, missing folder, leftover copy, worktree, no remote, no settings (exit 2).
- Read-only run on real folders: 13 repositories, same number as the private script.

## Name check (2026-12-01)

- skills.sh search: two skills named exactly morning-paper, one install each. A journaling skill morning-paper-generator exists elsewhere.

## Probe run (2026-12-01)

- A fresh Sonnet agent followed the skill with a filled settings file: report written, 100 sessions returned, 20 read, none unreadable. Session part about 80-90k tokens by its own estimate, not measured.
- Fixed: exclude with forward slashes was ignored; no next step on zero lists; two list calls instead of one; short reads too short; running, interrupted and settled sessions not clearly placed; no check for project folders outside the roots; date sort on plain lists showed finished notes first; stashes, detached HEAD commits and missing worktrees not reported; no age limit for unchanged lists; deferred tools and report language.

## Not checked

- First-run question with a user answering it and writing the settings file to the home folder.
- The two lines changed after the second probe run (folders outside the roots, submodules) have not been run by a session.
- No comparison with a run without the skill.
- macOS, Linux, other agent tools.
- Name collisions for "morning-paper" beyond the skills.sh search and a few web searches.
- No review, no test round, no ZIP, no page card.

## Reviews by Copilot, Gemini, ChatGPT (2026-12-01)

- Full texts: temp/morning-paper-kritiken-2026-12-01.md (gitignored).
- Built: data rule at the top plus no secrets in the report; consent before writing the settings file; one page of before_uuid only and a fourth block Unclear; policy flag only when execution is blocked; fenced code and + list markers; worktrees whose main checkout is outside the roots; exclude applied to worktrees; core.fsmonitor off, inherited GIT_ variables cleared; git failures named; wording 'commits on no remote branch'; leftover-copy heuristic removed; marked entries shown for old lists too.
- Rejected: checkbox regex and broken sort code (paste damage, the file is correct); $HOME replacement; @{upstream}..HEAD (misses branches without upstream); total session count (the skill never asked for one); junction blocking; renaming; dropping marker, extras and the 21-day rule.
- Confirmed from the tool schemas: list_events takes only session_id, limit and before_uuid (no filter, no size limit); list_sessions returns no total.
- Not run at that point: the changed skill text by a session; token cost not measured (both done in the second probe run below).

## Second probe run (2026-12-01)

- A fresh Sonnet subagent (effort medium) ran the skill as of 86dad58 with a filled settings file: report written, 100 rows returned (limit reached), 20 sessions read, none unreadable, 1 list_sessions and 23 list_events calls, 107 s.
- Tokens, source: the per-request `usage` fields in the subagent's transcript. Context grew from 75,137 (before the first list call) to 142,396 (before writing the report): about 67k tokens for the session list, 20 session endings, scheduled tasks and usage, including the agent's own output in those requests. About 26.5k of it came with the list and extras step, about 40.8k with the session reading. Whole run: 143,585 cache write, 696,415 cache read, 13,735 output. The starting context of about 63k belongs to the subagent harness. One run on one machine.
- Report checked against the sources: session counts and read set, list and git numbers and spot-checked session endings matched. One claim was wrong: a folder that is only a junction to a scanned project was reported as unchecked. Fixed: resolve such a folder with git before naming it (git 2.55 prints the target's git folder for a junction; the new instruction itself has not been run by a session).
- Observed, not changed: the report was long (11 entries under unfinished work) although the skill asks for a short one. Whether the scope was announced before reading cannot be seen in a subagent. In the one run the 20th session to read sat at row 65, so a list limit below 100 is not safe.
- Script on a fixture: `exclude` on a linked worktree works (PowerShell 7 and Windows PowerShell 5.1); a changed submodule shows as an uncommitted path of its parent; a root pointing into a submodule is checked. Commits only a submodule holds are probably not counted (reasoned, not tested), now named under "Not checked" in the report.
- Windows PowerShell 5.1 with default execution policy blocked the script; with `-ExecutionPolicy Bypass` it ran.

## Release (2026-12-01)

- Publication on Jakob's word in the part 5 chat: "dann gleich veröffentlichen", position in the card left to the agent. Placed in Handlers between /touch-grass and /cold-case.
- One blind read (fresh Sonnet reader) before release: ten findings, applied except three (the "waiting for input" state of the session list, asking above 50 sessions, offering the main folder). The changed lines have not been run by a session.
- Not run before release: the test round with a baseline (checklist section 7) and a second outside review.
- Card token figure (about 67,000 for the session part) comes from the second probe run, measured on the text before the blind-read fixes.
- The private skill was not synced.

## Third probe run (2026-12-01, published text)

- A fresh Sonnet subagent (effort medium) ran the published skill as of ae220c6, with no settings file and nobody to answer: it scanned the suggested folder, saved nothing, announced the scope before reading, read 20 sessions (1 list_sessions and 21 list_events calls), resolved the session folders outside the roots with git, found no list, finished the report and ended with the list-file question. About 112 s.
- Session part measured from the transcript's usage fields: context 77,565 before the list call, 144,635 before the report, 67,070 tokens. The card figure (about 67,000) stays.
- Seen: on zero lists the text asked for two different endings (the list-file question and one next step); the run merged them. Fixed in one sentence under Report; that sentence has not been run by a session.
- Observed, not changed: the report stays long under unfinished work.
- Not exercised in this run: a settings file, a failing script, a user who answers.
- The private skill was synced after this run.
