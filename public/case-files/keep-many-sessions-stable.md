# 7 Rules to keep parallel Agent Sessions stable

Jakob Christensen · 2026-11-29

My setup: one person on Windows 10, working alone, with changes going straight onto the main branch without a review.

Measured 20 October to 29 November 2026 in Claude Code 2.1.309 and 2.1.330.

My Claude app kept crashing whenever I ran many agent sessions side by side. The problem was not the sessions but the programs they left running. These 7 rules clean up those leftovers.

**Relevant skills:** [/lanes](https://jakobchristensen.com/skills/lanes/), [/tidy-worktrees](https://jakobchristensen.com/skills/tidy-worktrees/), [/am-i-done](https://jakobchristensen.com/skills/am-i-done/)

With many agent sessions (conversations with the agent) open at once, the Claude app on my Windows computer kept crashing. I often had several running side by side, each in its own copy of the project (a worktree).

The obvious suspect was the number of sessions. What I found instead was what they left running: on the evening of 13 November a session that cleaned up my computer found 42 Node processes (the programs that run JavaScript tools such as dev servers) before it started and 4 after it had stopped the leftovers.

Rule of thumb: **Crashes came from what sessions left running, not from the sessions.** Dev servers, test workers and browsers that nobody stopped filled up the computer's memory.

Three kinds of program piled up. Dev servers serve your project on your own computer while you work on it, for example Vite, a common JavaScript development tool. Test workers are the processes that each run part of a test suite. Headless browsers are browsers without a window that scripts start in the background. Each of them holds memory until someone stops it, and in my sessions often nobody did.

**Example**

When Windows runs short of memory, it writes a warning to its event log (event 2004, "low virtual memory condition", which Windows writes when the memory it can still promise to programs is nearly used up). The warning names the three programs holding the most memory. The daily counts of those warnings are listed in the table under "How the numbers were measured". On the evening of 13 November a cleanup stopped the leftover programs, and the new rules went in.

**Key numbers**

Warnings fell from about 24 to 2 a day after the cleanup.

- 24 → 2 warnings a day, before and after the cleanup. More sessions were active per day afterwards.
- 19 of 20 crashes or hangs of the Claude app came within 30 minutes of a warning.

The skills linked at the top are ready-made instruction files (a skill is a file the agent follows when a task fits it).

## Rules for your agent (paste into CLAUDE.md or AGENTS.md)

Paste the rules into the file your agent reads at every start: CLAUDE.md for Claude Code, AGENTS.md for Codex. Claude Code reads AGENTS.md only when there is no CLAUDE.md. You can also download them.

1. **Stop your dev servers after the merge.** After a branch is merged, stop the dev servers that its worktree started, and no others. In Claude Code, a hook can enforce this: it runs a script after every merge that stops those dev servers.

   Why: A worktree is a second folder for the same project, on its own branch. Parallel sessions usually get one each. A dev server is a node.exe process (node.exe is the Windows program that runs JavaScript outside a browser), and it keeps its memory until someone stops it, even after the branch it served is merged.

   The whole set together: about 24 warnings a day before the cleanup, about 2 after (see How the numbers were measured).

2. **Clean up leftovers at the start.** At the start of a session, check running dev servers and headless browsers for paths that point to a worktree folder that no longer exists, and stop only those. In Claude Code, a hook can enforce this: it runs a script when a session starts that does the cleanup.

   Why: A server whose folder is gone has nothing left to serve but still holds its memory, so stopping it disturbs no other session.

   The whole set together: about 24 warnings a day before the cleanup, about 2 after (see How the numbers were measured).

3. **Give each dev server a fixed port.** Give each dev server its own fixed port per worktree and make it fail instead of moving to another one (in Vite: `strictPort`).

   Why: Without a fixed port, a new server quietly starts on the next free port while the old one keeps running, and you may be looking at the old page without noticing.

   The whole set together: about 24 warnings a day before the cleanup, about 2 after (see How the numbers were measured).

4. **Keep other sessions' folders out of the watcher.** Keep the worktree folders of other sessions, and the `.claude` folder Claude Code keeps in your project, out of the dev server's file watcher (in Vite: `server.watch.ignored`).

   Why: The file watcher is the part of a dev server that notices changed files and reloads. Every other session's worktree is a full copy of the project, so the watcher has far more files to follow, and none of them belong to the page the server shows.

   The whole set together: about 24 warnings a day before the cleanup, about 2 after (see How the numbers were measured).

5. **Run tests in few, separate processes.** Run tests in separate processes (forks, Vitest's default) rather than threads, with only a few workers. Run tests that need no browser page (DOM) without a DOM environment. In Vitest, the setting `pool` chooses between forks and threads.

   Why: A test that never touches a page does not need a simulated one. Fewer workers means fewer processes holding memory at once.

   The whole set together: about 24 warnings a day before the cleanup, about 2 after (see How the numbers were measured).

6. **One integration at a time.** Allow one integration at a time and enforce it with a lock file that holds the process id of the running integration. A later process may remove the lock when that process no longer exists. In Claude Code, a hook can enforce this: it puts the lock into the integration script, so a second integration waits until the first has finished.

   Why: A lock makes a second integration wait until the first has finished. A full check starts many processes at once, and two checks running at the same time need the memory for both.

   The whole set together: about 24 warnings a day before the cleanup, about 2 after (see How the numbers were measured).

7. **Retry a red check once with one worker.** If a check fails under load, repeat it once with a single worker. If it fails again, the failure counts. If the retry passes, name the test in your merge report as a possible flaky test or concurrency bug.

   Why: Under load a test can fail on timing alone, for example when it runs out of time because the computer is busy. With a single worker most of that load is gone, so a second failure points at the code itself.

   The whole set together: about 24 warnings a day before the cleanup, about 2 after (see How the numbers were measured).

Letting a small commit test only the files it touches, and running the full check only when you integrate, is measured in [Case #002](https://jakobchristensen.com/case-files/rules-for-faster-sessions/). The full check is the project's whole run of tests, lint and build. It matters here for a second reason: a full test run on every commit starts test workers far more often than needed, and when several sessions commit at the same time those runs stack up. Integrating means merging a finished branch into main after the full check.

## Check your own setup

Give your agent this prompt to see what your own sessions have left running. It only reports and stops nothing.

```
Check what my agent sessions may have left running on this computer. List every Node process with its start time and the project folder named in its command line, and every program that is listening on a network port, with the port number. Say which ones look like a dev server, a test worker or a browser without a window. If a folder in a command line no longer exists, say so. If you cannot tell something, say that instead of guessing. Stop nothing, only report, and finish with the number of Node processes and the number of listening ports.
```

Many Node processes are normal, because editors start some too, for example their language servers. What matters is a dev server or test worker whose folder is gone (rule 2), and a count that grows from one day to the next.

I tested this prompt on 2026-12-06 in a scratch project. The result is under Claims checked.

## What these rules cost

The seven agent rules above are 1,195 characters, which is about 300 tokens. Your agent reads them at the start of every session, and Anthropic advises keeping that file short, so the rules should replace lines you already have, not add to them. This prompt does that comparison:

```
Compare my rules file (CLAUDE.md in this folder) with the rules in claude-code-stability-rules.md. For each rule in the second file, tell me whether my file already has it, contradicts it, or lacks it, and give the matching line of my file where there is one. Change nothing.
```

Download the rules with the button above and save them as `claude-code-stability-rules.md` next to your rules file.

I tested this prompt in a scratch project. The result is under Claims checked. Use a larger model for this one.

## Claims checked

Each row is something I claim on this page, next to what the logs showed.

| Claim | Measured |
| --- | --- |
| "Windows warnings about low memory dropped on 13 November." | 208 warnings from 5 Nov to 13 Nov 19:37 (8.8 days, about 24 a day), and 34 from then to 29 Nov (15.7 days, about 2 a day). |
| "I work less, so there is less to crash." | No. Active sessions per day: 39-98 from 5 to 13 Nov, 7-87 from 14 to 21 Nov, 85-295 from 22 to 29 Nov. |
| "The crashes happen close to the warnings." | 19 of 20 crash or hang events of the Claude app (Windows events 1000 and 1002) lie within 30 minutes of a warning. Only 16.8 % of all minutes from 30 Oct to 29 Nov are that close to one. That is a match in time, not proof of cause. |
| "Leftover dev servers and test workers were the main memory users." | Until 13 Nov 19:37, `node.exe` stood in the top three of 304 warnings 420 times (one warning can name several `node.exe` processes). Afterwards it did so 26 times in 34 warnings. The warning names programs, not whether they were leftovers. |
| "The cleanup freed the memory." | The session that ran it reported "10.9 GB commit free instead of 2.1 GB, 4 node processes instead of 42" (13 Nov, 19:37). Commit is the memory Windows has promised to programs, so "commit free" is how much it can still promise. The measurement was not repeated. |

## Why crashes can happen while memory looks free

What limits Windows is the memory it has promised to programs (its commit charge), which cannot exceed the commit limit. The limit is the RAM plus the page file, the space on disk that Windows uses as overflow. When a program asks for more memory than the limit allows, the request fails, even if Task Manager shows RAM that nobody is using. That fits what I saw, but I did not record the commit figures at the moment of a crash, so it is the likely mechanism, not a proven one. The warning (event 2004) is Windows telling you the commit charge has reached a critical level, and each warning names the three programs with the largest share.

Programs that a tool starts can keep running after the tool stops. Windows does not end a process's child processes when it ends the process, which is why a dev server can outlive the session that started it. Claude Code adds only partial cover. On macOS and Linux it stops background shell commands when the operating system reports critical memory pressure and the session has been idle for 30 minutes. Claude Code does not use that signal on Windows, so on my computer that setting does nothing.

| What | Where it comes from | Year |
|---|---|---|
| The commit limit is the sum of physical memory and the page files (not quite all of the RAM counts), and allocations fail when the commit charge reaches it. | Mark Russinovich, "Pushing the Limits of Windows: Virtual Memory", Microsoft blog. It describes Windows Vista and Server 2008, so check your own Windows version. | 2008 |
| The warning names the top three consumers of committed memory when the commit charge reaches a critical level. The same page calls it a normal condition. | Microsoft Learn, "Event ID 2004 - Resource Exhaustion Detector", for Windows Server 2008 R2. I did not check that Windows 10 and 11 word it the same way. | 2010 |
| Ending a process does not end the child processes it created. A job object with the kill-on-close flag ends all of its processes when its last handle closes. | Microsoft Learn, "Terminating a Process" and "Job Objects" | 2025 |
| macOS and Linux: Claude Code stops background shells under critical memory pressure after 30 idle minutes (`CLAUDE_CODE_DISABLE_BG_SHELL_PRESSURE_REAP=1` turns it off, v2.1.193 and later). Windows: Claude Code does not use it there, so no effect. | Claude Code docs, environment variables page, read on 6 December 2026 | 2026 |

The years are the dates the pages carry, so the two oldest describe the Windows of their time. Whether Claude Code also stops detached programs on Windows when it exits is not stated on the pages I read, so I treat it as not guaranteed. I did not look up what macOS and Linux do on their own beyond that setting.

## How the numbers were measured

### Summary

- Windows low-memory warnings fell from about 24 a day to about 2 a day on the evening of 13 November 2026, while more sessions were active per day.
- The numbers under each rule show the problem, not whether the rule fixed it.

### Warnings per day (20 Oct to 29 Nov 2026)

| Day | Warnings |
| --- | --- |
| 20.10. | 7 |
| 21.10. | 0 |
| 22.10. | 1 |
| 23.10. | 1 |
| 24.10. | 1 |
| 25.10. | 3 |
| 26.10. | 4 |
| 27.10. | 2 |
| 28.10. | 0 |
| 29.10. | 0 |
| 30.10. | 16 |
| 31.10. | 33 |
| 01.11. | 17 |
| 02.11. | 3 |
| 03.11. | 3 |
| 04.11. | 5 |
| 05.11. | 22 |
| 06.11. | 24 |
| 07.11. | 34 |
| 08.11. | 32 |
| 09.11. | 27 |
| 10.11. | 17 |
| 11.11. | 19 |
| 12.11. | 11 |
| 13.11. | 24 |
| 14.11. | 3 |
| 15.11. | 2 |
| 16.11. | 0 |
| 17.11. | 2 |
| 18.11. | 1 |
| 19.11. | 0 |
| 20.11. | 0 |
| 21.11. | 0 |
| 22.11. | 0 |
| 23.11. | 0 |
| 24.11. | 4 |
| 25.11. | 5 |
| 26.11. | 9 |
| 27.11. | 4 |
| 28.11. | 1 |
| 29.11. | 1 |

### Measurements

| Item | Value |
| --- | --- |
| Windows warnings (event 2004) | 338 from 20 Oct to 29 Nov, 208 from 5 Nov to 13 Nov 19:37, 34 after 13 Nov 19:37 |
| Active sessions per day | 39-98 from 5 to 13 Nov, 7-87 from 14 to 21 Nov, 85-295 from 22 to 29 Nov |
| Claude app crash or hang events | 20 (events 1000 and 1002), 19 within 30 minutes of a warning |
| `node.exe` in the top three of a warning | 420 times in 304 warnings up to 13 Nov 19:37, 26 times in 34 warnings after (one warning can name several `node.exe` processes) |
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

The counts are a snapshot of 2026-11-29. Session numbers come from local transcripts (the .jsonl files Claude Code stores under ~/.claude/projects). A session counts as active on a day when its transcript holds at least one assistant message with that date. The time of day of the snapshot was not recorded. The 16.8 % compares 19 events against all minutes from 30 October to 29 November: a minute counts as close when a warning lies within 30 minutes before or after it, and overlapping windows count once.

### Method and limitations

- The cleanup was not repeated on a clean machine, so "the leftovers caused it" is the likely cause, not a proven one. The cleanup and the new rules landed on the same evening, so their effects cannot be separated.
- Claude Code itself changed in the same weeks: version 2.1.309 in the crash events until 7 Nov, 2.1.330 now. The official changelog lists memory and crash fixes from 2.1.326 (16 Nov), which is after the drop. The entries for 2.1.300-2.1.322 and 2.1.324 were not read.
- Later peaks came from other work: Unreal (17-18 Nov, up to 10.9 GB), Python scripts (26-27 Nov, up to 32 GB), Firefox and `claude.exe` itself (up to 4.9 GB).
- The warning names the programs holding the most memory, not whether they were leftovers.
- Only one setup was measured: one person, one Windows machine, one project at that time.
- How much any single rule helps was not measured. I introduced the rules on different days. The table above gives the dates. Running tests in forks instead of threads was not measured on its own either.
- The first average (24 a day) covers 5 November to 13 November 19:37. The second (2 a day) covers the days after that up to 29 November.

## Sources

- [Microsoft: Event ID 2004](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2008-r2-and-2008/cc774731(v=ws.10))
- [Microsoft blog: debugging the 2004 warning](https://learn.microsoft.com/en-gb/archive/blogs/bluecode/debugging-memory-leak-with-resource-exhaustion-detector-warning-2004)
- [Vitest: pool](https://vitest.dev/config/pool)
- [Vitest: common errors](https://vitest.dev/guide/common-errors)
- [Vite: troubleshooting](https://vite.dev/guide/troubleshooting)
- [Vite: server options](https://vite.dev/config/server-options)
- [Claude Code: changelog](https://code.claude.com/docs/en/changelog)
- User reports on GitHub, not confirmed by Anthropic: [#48398](https://github.com/anthropics/claude-code/issues/48398) (orphaned dev servers after a desktop app crash on Windows), [#41742](https://github.com/anthropics/claude-code/issues/41742) (node and bash processes not released on Windows), [#67163](https://github.com/anthropics/claude-code/issues/67163) (1,220 orphaned node.exe processes after Playwright runs), [#96299](https://github.com/anthropics/claude-code/issues/96299) (claude.exe processes piling up over a day), [#66151](https://github.com/anthropics/claude-code/issues/66151) (child processes of Stop hooks survive on Windows)
