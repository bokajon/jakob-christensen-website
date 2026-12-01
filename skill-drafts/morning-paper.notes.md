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

- First-run question with a user answering it, writing the settings file to the home folder, the PowerShell policy-flag path.
- The skill text as changed after the probe run has not been run by a session again.
- macOS, Linux, other agent tools.
- Name collisions for "morning-paper" beyond the skills.sh search and a few web searches.
- No review, no test round, no ZIP, no page card.
