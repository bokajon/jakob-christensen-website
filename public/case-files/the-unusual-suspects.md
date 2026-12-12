*Case #004: The Unusual Suspects*

# 7 Rules to keep parallel Agent Sessions stable

Jakob Christensen · 2026-11-29

My setup: one person on Windows 10, working alone, with changes going straight onto the main branch without a review.

Measured 20 October to 29 November 2026 in Claude Code 2.1.309 and 2.1.330.

**Short finding.** My Claude app kept crashing whenever I ran many agent sessions side by side. The problem was most likely not the sessions but the programs they left running. After I stopped those leftovers on 13 November, Windows low-memory warnings fell from about 24 a day (5 to 13 November) to about 2 a day. These 7 rules clean up those leftovers.

**Relevant skills:** [/lanes](https://jakobchristensen.com/skills/lanes/), [/tidy-worktrees](https://jakobchristensen.com/skills/tidy-worktrees/), [/am-i-done](https://jakobchristensen.com/skills/am-i-done/)

On the evening of 13 November a session that cleaned up my computer found 42 Node processes (JavaScript programs such as dev servers) before it started and 4 after it had stopped the leftovers.

The likely cause: **Crashes most likely came from what sessions left running, not from the sessions.** Dev servers, test workers and browsers that nobody stopped most likely filled up the computer's memory.

Three kinds of program piled up. Dev servers serve your project on your own computer while you work on it, for example Vite. Test workers each run part of a test suite. Headless browsers are browsers without a window that scripts start in the background.

A second incident points the same way. On 11 December 2026, 194 python `http.server` processes held 26 GB of memory and the machine ran out of it. The remedy was one shared preview server for all worktrees, a script that removes finished worktrees, and a Windows task that removes merged worktrees every 2 hours and warns when more than 5 Python servers are running.

**Key numbers**

Windows low-memory warnings fell sharply after the 13 November cleanup.

- 24 → 2 Windows low-memory warnings a day, before and after the cleanup. More sessions were active per day afterwards.
- 19 of 20 crashes or hangs of the Claude app came within 30 minutes of a warning.

## Rules for your agent

*Paste into CLAUDE.md or AGENTS.md.*

Paste the rules into the file your agent reads at the start of every session: CLAUDE.md for Claude Code, AGENTS.md for Codex. Claude Code reads AGENTS.md only when there is no CLAUDE.md. You can also download them. Anthropic's best-practices page advises a hook for rules that can have no exceptions: a script that runs every time instead of relying on the agent to remember.

1. **Stop your dev servers after the merge.** *Evidence: Observed.* After a branch is merged, stop the dev servers that its worktree started, and no others. In Claude Code, a hook that runs after the merge command can stop those dev servers.

   Why: A dev server is a node.exe process, and it keeps its memory until someone stops it, even after the branch it served is merged.

2. **Clean up leftovers at the start.** *Evidence: Observed.* At the start of a session, check running dev servers and headless browsers for paths that point to a worktree folder that no longer exists, and stop only those. In Claude Code, a hook can enforce this: it runs a script when a session starts that does the cleanup.

   Why: A server whose folder is gone has nothing left to serve but still holds its memory, so stopping it disturbs no other session.

3. **Give each dev server a fixed port.** *Evidence: Observed.* Give each dev server its own fixed port per worktree and make it fail instead of moving to another one (in Vite: `strictPort`).

   Why: Without a fixed port, a new server quietly starts on the next free port while the old one keeps running, and you may end up looking at the old page without noticing.

4. **Keep other sessions' folders out of the watcher.** *Evidence: Observed.* Keep the worktree folders of other sessions, and the `.claude` folder Claude Code keeps in your project, out of the dev server's file watcher (in Vite: `server.watch.ignored`).

   Why: The file watcher is the part of a dev server that notices changed files and reloads. Every other session's worktree is a full copy of the project, so the watcher follows far more files, none of which belong to the page the server shows.

5. **Run tests in few, separate processes.** *Evidence: Observed.* Run tests in separate processes (forks, Vitest's default) rather than threads, with only a few workers. Run tests that need no browser page (DOM) without a DOM environment. In Vitest, the setting `pool` chooses between forks and threads.

   Why: A test that never touches a page does not need a simulated one. Fewer workers means fewer processes holding memory at once.

6. **One integration at a time.** *Evidence: Observed.* Allow one integration (merging a finished branch into main after the full check) at a time and enforce it with a lock file that holds the process id of the running integration. A later process may remove the lock when the process that holds it no longer exists. The lock file does the enforcing, so the agent does not have to remember the rule.

   Why: A full check starts many processes at once, so two checks at the same time need the memory of both.

7. **Retry a red check once with one worker.** *Evidence: Observed.* If a check fails under load, repeat it once with a single worker. If it fails again, the failure counts. If the retry passes, name the test in your merge report as a possible flaky test or concurrency bug.

   Why: Under load a test can fail on timing alone, for example by hitting a time limit because the computer is busy. With a single worker most of that load is gone, so a second failure points at the code.

Letting a small commit test only the files it touches, and running the full check only when you integrate, are measured in [Case #002](https://jakobchristensen.com/case-files/a-study-in-waiting/). The full check is the project's whole run of tests, lint and build. It matters here too, because full test runs on every commit start test workers far more often than needed, and they stack up when several sessions commit at once.

## Check your own setup

This prompt shows what your sessions have left running. It only reports and stops nothing.

```
Check what my agent sessions may have left running on this computer. List every Node process with its start time and the project folder named in its command line, and every program that is listening on a network port, with the port number. Say which ones look like a dev server, a test worker or a browser without a window. If a folder in a command line no longer exists, say so. If you cannot tell something, say that instead of guessing. Stop nothing, only report, and finish with the number of Node processes and the number of listening ports.
```

Many Node processes are normal, because editors start some too, for example their language servers. What matters is a dev server or test worker whose folder is gone (rule 2), and a count that grows from one day to the next.

I tested this prompt in a scratch project. The result is under Claims checked.

## What these rules cost

The seven agent rules above are 1,195 characters, about 300 tokens. Your agent reads them in every session and Anthropic advises keeping that file short, so the rules should replace lines you already have, not add to them. This prompt compares them with your file:

```
Compare my rules file (CLAUDE.md in this folder) with the rules in claude-code-stability-rules.md. For each rule in the second file, tell me whether my file already has it, contradicts it, or lacks it, and give the matching line of my file where there is one. Change nothing.
```

Download the rules with the button above and save them as `claude-code-stability-rules.md` next to your rules file.

I tested this prompt in a scratch project. The result is under Claims checked. Use a larger model for this one.

## Claims checked

Each row is something I claim on this page, next to what the logs showed.

| Claim | Measured |
| --- | --- |
| "I work less, so there is less to crash." | No. Active sessions per day: 39-98 from 5 to 13 Nov, 7-87 from 14 to 21 Nov, 85-295 from 22 to 29 Nov. |
| "The crashes happen close to the warnings." | Only 16.8 % of all minutes from 30 Oct to 29 Nov lie within 30 minutes of a warning, yet 19 of the 20 crash or hang events (Windows events 1000 and 1002) do. |
| "Leftover dev servers and test workers were the main memory users." | Each warning names the three programs using the most memory. Until 13 Nov 19:37, `node.exe` was among those three 420 times across 304 warnings (one warning can name several `node.exe` processes). After that it was among them 26 times across 34 warnings. The warning names programs, not whether they were leftovers. |
| "The cleanup freed the memory." | The session that ran it reported "10.9 GB commit free instead of 2.1 GB" (13 Nov, 19:37). |

### Check your own setup (the leftovers prompt)

I ran this prompt once in a scratch project (6 December 2026, Claude Code 2.1.268, Haiku). It reported 31 Node processes, one fewer than a count a few minutes later, as processes come and go. It listed the four ports Node programs were using, found the test dev server I had started on port 5199, and said where it could give no start time.

### What the rules cost (the comparison prompt)

I ran it once in a scratch project with Claude Sonnet 5.5, a rules file of three lines and the eight rules of an earlier version of this page. It found the line "Run the full test suite before every commit" in conflict with the small-commit rule, a partial match for the rules on dev servers after the merge and on fixed ports, and reported the five rules on leftovers, the watcher, test processes, the integration lock and the retry as missing. The same prompt with Haiku returned only a list of the two file names.

## Why crashes can happen while memory looks free

Windows is limited by the memory it has promised to programs (its commit charge), which cannot exceed the commit limit. The limit is the RAM plus the page file, space on disk that Windows uses as overflow. When a program asks for more memory than the limit allows, the request fails, even if Task Manager shows RAM that nobody is using. The warning (event 2004) means the commit charge has reached a critical level. This comes from Microsoft pages of 2008 and 2010 about Windows Vista and Server 2008, so check your own Windows version.

Windows does not end a process's child processes when it ends the process, so a dev server can outlive the session that started it. Claude Code covers this only on macOS and Linux, where it stops background shell commands under critical memory pressure once the session has been idle for 30 minutes (`CLAUDE_CODE_DISABLE_BG_SHELL_PRESSURE_REAP=1` turns it off, version 2.1.193 and later). It does not use that signal on Windows.

No page I read says whether Claude Code stops detached programs on Windows when it exits, so I treat it as not guaranteed.

## How the numbers were measured

### Measurements

| Item | Value |
| --- | --- |
| Windows warnings (event 2004) | 338 from 20 Oct to 29 Nov, 208 from 5 Nov to 13 Nov 19:37, 34 after 13 Nov 19:37 |
| Machine | 31.9 GB RAM, 2 GB page file on C:, 32 GB on D: |

### What changed in the project

| Date | Change |
| --- | --- |
| 6 Nov | Two agents in separate worktrees: one dev server per worktree |
| 8 Nov | Integration in a temporary worktree behind a lock. DOM-free tests in `node` with 3 workers |
| 10 Nov | Dev server ignores the `.claude` folder |
| 11 Nov | Tests in forks instead of threads |
| 12 Nov | Integration retries a red check once with one worker |
| 13 Nov | Fixed port with `strictPort`. Integration stops the worktree's dev servers. A cleanup command finds leftovers |
| 22 Nov | Worktree folders excluded from watcher and test discovery. Small commits test related files only |

### Commands

| Count | Command |
| --- | --- |
| Windows warnings | `Get-WinEvent -FilterHashtable @{LogName="System"; Id=2004}` |
| Crash and hang events | `Get-WinEvent -FilterHashtable @{LogName="Application"; Id=1000,1002}`, filtered to the Claude app |
| What changed | `git log` of the project, by date |

The counts are a snapshot of 2026-11-29. Session numbers come from local transcripts (the .jsonl files Claude Code stores under ~/.claude/projects), and a session counts as active on a day when its transcript holds an assistant message with that date. A minute counts as close to a warning when a warning lies within 30 minutes before or after it.

### Method and limitations

- The cleanup was not repeated on a clean machine, so "the leftovers caused it" is the likely cause, not a proven one. The cleanup and the new rules landed on the same evening, so their effects cannot be separated. The memory commit figures at the moment of a crash were not recorded, and the crashes match the warnings in time, which is not proof of cause.
- Claude Code changed in the same weeks, from 2.1.309 to 2.1.330. Its changelog lists memory and crash fixes only from 2.1.326 (16 Nov), after the drop on 13 Nov. I did not read the entries for 2.1.300-2.1.322 and 2.1.324.
- Other memory peaks came from other work: Unreal, Python scripts, Firefox and `claude.exe` itself.
- How much any single rule helps was not measured, because the rules came in on different days (table above). The numbers on this page show the problem, not whether the rules fixed it.
- The figures of the 11 December incident come from my project's CLAUDE.md, not from my own measurement, and whether its remedy prevents a repeat is not measured.

### Changes to this page

On 2026-12-11: noted the memory incident of that day and shortened the page. Rule text is unchanged.

## Sources

- [Microsoft: Event ID 2004](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2008-r2-and-2008/cc774731(v=ws.10))
- [Microsoft blog: debugging the 2004 warning](https://learn.microsoft.com/en-gb/archive/blogs/bluecode/debugging-memory-leak-with-resource-exhaustion-detector-warning-2004)
- [Vitest: pool](https://vitest.dev/config/pool)
- [Vitest: common errors](https://vitest.dev/guide/common-errors)
- [Vite: troubleshooting](https://vite.dev/guide/troubleshooting)
- [Vite: server options](https://vite.dev/config/server-options)
- [Claude Code: changelog](https://code.claude.com/docs/en/changelog)
- User reports on GitHub, not confirmed by Anthropic: [#48398](https://github.com/anthropics/claude-code/issues/48398) (orphaned dev servers after a desktop app crash on Windows), [#41742](https://github.com/anthropics/claude-code/issues/41742) (node and bash processes not released on Windows), [#67163](https://github.com/anthropics/claude-code/issues/67163) (1,220 orphaned node.exe processes after Playwright runs), [#96299](https://github.com/anthropics/claude-code/issues/96299) (claude.exe processes piling up over a day), [#66151](https://github.com/anthropics/claude-code/issues/66151) (child processes of Stop hooks survive on Windows)
