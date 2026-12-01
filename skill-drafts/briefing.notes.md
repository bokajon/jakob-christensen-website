# briefing: draft notes

Generalised from a private skill of the same name (Jakob, 2026-12-01: "Ja, Entwurf bauen"). Local draft only; not published, publication only on Jakob's word and then per tools/SKILL-CHECKLIST.md from section 0.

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

## Not checked

- The skill text has not been run by a session yet (first-run question, session part, report).
- macOS, Linux, other agent tools.
- Name collisions for "briefing" in skill indexes.
- No review, no test round, no ZIP, no page card.
