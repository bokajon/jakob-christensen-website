# 7 Rules to keep parallel Sessions stable

Jakob Christensen · 2026-11-29

My setup: one person on Windows 10, working alone, with changes going straight onto the main branch without a review.

Measured 20 October to 29 November 2026, warnings and crashes counted again to 9 December, in Claude Code 2.1.309 to 2.1.335.

My Claude app kept crashing whenever I ran many agent sessions side by side. The problem was not the sessions but the programs they left running. These 7 rules clean up those leftovers. The rules did not keep the problem away: the memory warnings dropped after 13 November, but they came back from 30 November.

**Relevant skills:** [/lanes](https://jakobchristensen.com/skills/lanes/), [/tidy-worktrees](https://jakobchristensen.com/skills/tidy-worktrees/), [/am-i-done](https://jakobchristensen.com/skills/am-i-done/)

With many agent sessions (conversations with the agent) open at once, the Claude app on my Windows computer kept crashing. I often had several running side by side, each in its own copy of the project (a worktree).

The obvious suspect was the number of sessions. What I found instead was what they left running: on the evening of 13 November a session that cleaned up my computer found 42 Node processes (the programs that run JavaScript tools such as dev servers) before it started and 4 after it had stopped the leftovers.

Rule of thumb: **Crashes came from what sessions left running, not from the sessions.** Dev servers, test workers and browsers that nobody stopped filled up the computer's memory.

Three kinds of program piled up. Dev servers serve your project on your own computer while you work on it, for example Vite, a common JavaScript development tool. Test workers are the processes that each run part of a test suite. Headless browsers are browsers without a window that scripts start in the background. Each of them holds memory until someone stops it, and in my sessions often nobody did.

**Example**

When Windows runs short of memory, it writes a warning to its event log (event 2004, "low virtual memory condition", which Windows writes when the memory it can still promise to programs is nearly used up). The warning names the three programs holding the most memory. The daily counts of those warnings are listed in the table under "How the numbers were measured". On the evening of 13 November a cleanup stopped the leftover programs, and the new rules went in. From 30 November the warnings came back, with 74 on 8 December.

**Key numbers**

Warnings fell from about 24 to 2 a day after the cleanup, then rose again to about 18 a day from 30 November.

- 24 → 2 → 18 warnings a day: before the cleanup, after it up to 29 November, and from 30 November to 9 December. The drop did not last.
- 23 of 24 crashes or hangs of the Claude app came within 30 minutes of a warning (19 of 20 up to 29 November, 4 of 4 since).

The skills linked at the top are ready-made instruction files (a skill is a file the agent follows when a task fits it).

## Rules for your agent (paste into CLAUDE.md or AGENTS.md)

Paste the rules into the file your agent reads at the start of every session: CLAUDE.md for Claude Code, AGENTS.md for Codex. Claude Code reads AGENTS.md only when there is no CLAUDE.md. In Claude Code 2.1.277 and later, the setting "Project instructions" in /config changes that, for example to read both files. You can also download them. Anthropic's best-practices page advises a hook for rules that can have no exceptions: a script that runs every time instead of relying on the agent to remember.

The numbers of this page belong to the whole set of rules, not to a single rule. I put the rules in on different days between 6 and 22 November (dates under "How the numbers were measured"). The warnings fell from about 24 to about 2 a day after 13 November, but from 30 November they are back at about 18 a day.

1. **Stop your dev servers after the merge.** After a branch is merged, stop the dev servers that its worktree started, and no others. In Claude Code, a hook that runs after the merge command can stop those dev servers.

   Why: A worktree is a second folder for the same project, on its own branch. Parallel sessions usually get one each. A dev server is a node.exe process (node.exe is the Windows program that runs JavaScript outside a browser), and it keeps its memory until someone stops it, even after the branch it served is merged.

2. **Clean up leftovers at the start.** At the start of a session, check running dev servers and headless browsers for paths that point to a worktree folder that no longer exists, and stop only those. In Claude Code, a hook can enforce this: it runs a script when a session starts that does the cleanup.

   Why: A server whose folder is gone has nothing left to serve but still holds its memory, so stopping it disturbs no other session.

3. **Give each dev server a fixed port.** Give each dev server its own fixed port per worktree and make it fail instead of moving to another one (in Vite: `strictPort`).

   Why: Without a fixed port, a new server quietly starts on the next free port while the old one keeps running, and you may be looking at the old page without noticing.

4. **Keep other sessions' folders out of the watcher.** Keep the worktree folders of other sessions, and the `.claude` folder Claude Code keeps in your project, out of the dev server's file watcher (in Vite: `server.watch.ignored`).

   Why: The file watcher is the part of a dev server that notices changed files and reloads. Every other session's worktree is a full copy of the project, so the watcher follows far more files, none of which belong to the page the server shows.

5. **Run tests in few, separate processes.** Run tests in separate processes (forks, Vitest's default) rather than threads, with only a few workers. Run tests that need no browser page (DOM) without a DOM environment. In Vitest, the setting `pool` chooses between forks and threads.

   Why: A test that never touches a page does not need a simulated one. Fewer workers means fewer processes holding memory at once.

6. **One integration at a time.** Allow one integration at a time and enforce it with a lock file that holds the process id of the running integration. A later process may remove the lock when that process no longer exists. The lock file does the enforcing, so the agent does not have to remember the rule.

   Why: An integration here means merging a finished branch into main after the full check. A lock makes a second integration wait until the first has finished. A full check starts many processes at once, and two checks running at the same time need the memory for both.

7. **Retry a red check once with one worker.** If a check fails under load, repeat it once with a single worker. If it fails again, the failure counts. If the retry passes, name the test in your merge report as a possible flaky test or concurrency bug.

   Why: Only the agent can put the possible concurrency problem into the report to the human, so this is one line in the agent rules. Under load a test can fail on timing alone, for example on a time limit because the computer is busy. With a single worker most of that load is gone, so a second failure points at the code.

Letting a small commit test only the files it touches, and running the full check only when you integrate, is measured in [Case #002](https://jakobchristensen.com/case-files/rules-for-faster-sessions/). The full check is the project's whole run of tests, lint and build. It matters here for a second reason: a full test run on every commit starts test workers far more often than needed, and when several sessions commit at the same time those runs stack up. Integrating means merging a finished branch into main after the full check.

## Check your own setup

Give your agent this prompt to see what your own sessions have left running. It only reports and stops nothing.

```
Check what my agent sessions may have left running on this computer. List every Node process with its start time and the project folder named in its command line, and every program that is listening on a network port, with the port number. Say which ones look like a dev server, a test worker or a browser without a window. If a folder in a command line no longer exists, say so. If you cannot tell something, say that instead of guessing. Stop nothing, only report, and finish with the number of Node processes and the number of listening ports.
```

Many Node processes are normal, because editors start some too, for example their language servers. What matters is a dev server or test worker whose folder is gone (rule 2), and a count that grows from one day to the next.

I tested this prompt on 2026-12-06 in a scratch project. The result is under Claims checked.

## What these rules cost

The downloaded file of the seven agent rules above is about 1,530 characters, which is about 380 tokens (characters divided by 4). Your agent reads them at the start of every session, and Anthropic advises keeping that file short, so the rules should replace lines you already have, not add to them. This prompt does that comparison:

```
Compare my rules file (CLAUDE.md in this folder) with the rules in claude-code-stability-rules.md. For each rule in the second file, tell me whether my file already has it, contradicts it, or lacks it, and give the matching line of my file where there is one. Change nothing.
```

Download the rules with the button above and save them as `claude-code-stability-rules.md` next to your rules file.

I tested this prompt in a scratch project. The result is under Claims checked. Use a larger model for this one.

## Claims checked

Each row is something I claim on this page, next to what the logs showed.

| Claim | Measured |
| --- | --- |
| "Windows warnings about low memory dropped on 13 November." | 208 warnings from 5 Nov to 13 Nov 19:37 (8.8 days, about 24 a day), and 34 from then to the end of 29 Nov (about 16 days, about 2 a day). The start on 5 Nov is my choice, not a rule I set beforehand. Counted from 20 Oct, the 304 warnings before the cleanup are about 12 a day (24.8 days), which is still well above 2. |
| "The warnings stayed low after the cleanup." | No. From 30 Nov to 9 Dec 21:51 there were 175 warnings in 9.9 days, about 18 a day. The days were uneven: 74 on 8 Dec, 0 on 6 Dec. I counted again on 9 Dec with the same command and did not look for the cause. |
| "I work less, so there is less to crash." | Not for 22 to 29 Nov, partly for 14 to 21 Nov. Active sessions per day: 39-98 from 5 to 13 Nov, 7-87 from 14 to 21 Nov, 85-295 from 22 to 29 Nov. Some days of 14 to 21 Nov had fewer sessions than any day before the cleanup, so fewer sessions may explain part of that first week. I did not count sessions for 30 Nov to 9 Dec. |
| "The crashes happen close to the warnings." | 19 of 20 crash or hang events of the Claude app (Windows events 1000 and 1002) lie within 30 minutes of a warning. Only 16.8 % of all minutes from 30 Oct to 29 Nov are that close to one. That is a match in time, not proof of cause. Since 30 Nov there were 4 more events (1, 2, 7 and 8 Dec), each within 5 minutes of a warning. |
| "Leftover dev servers and test workers were the main memory users." | Until 13 Nov 19:37, `node.exe` stood in the top three of 304 warnings 420 times (one warning can name several `node.exe` processes). Afterwards it did so 26 times in 34 warnings, and from 30 Nov to 9 Dec 314 times in 175 warnings. The warning names programs, not whether they were leftovers. |
| "The cleanup freed the memory." | The session that ran it reported "10.9 GB commit free instead of 2.1 GB, 4 node processes instead of 42" (13 Nov, 19:37). Commit is the memory Windows has promised to programs, so "commit free" is how much it can still promise. The measurement was not repeated. |

### Check your own setup (the leftovers prompt)

I ran this prompt once in a scratch project before putting it here (6 December 2026, Haiku, and I did not record the Claude Code version). It reported 31 Node processes, and a count a few minutes later gave 32, so it was off by one, as processes come and go. It listed the four ports Node programs were using and found the dev server I had started on port 5199 as a test. It gave no start time for a few processes and said so. My first wording asked for each process's own folder and got "couldn't retrieve directory info", because Windows does not show it. That is why the prompt asks for the folder named in the command line.

### What the rules cost (the comparison prompt)

I ran it once in a scratch project with Claude Sonnet 5.5, a rules file of three lines and the eight rules of the first version of this page. It found the line "Run the full test suite before every commit" in conflict with the small-commit rule, which Case #002 owns now, a partial match for the rules on dev servers after the merge and on fixed ports, and the five rules on leftovers, the watcher, test processes, the integration lock and the retry missing. The same prompt with Haiku returned only a list of the two file names, so use a larger model for this one.

## Why crashes can happen while memory looks free

What limits Windows is the memory it has promised to programs (its commit charge), which cannot exceed the commit limit. The limit is the RAM plus the page file, the space on disk that Windows uses as overflow. When a program asks for more memory than the limit allows, the request fails, even if Task Manager shows RAM that nobody is using. That fits what I saw, but I did not record the commit figures at the moment of a crash, so it is the likely mechanism, not a proven one. The warning (event 2004) is Windows telling you the commit charge has reached a critical level, and each warning names the three programs with the largest share.

Programs that a tool starts can keep running after the tool stops. Windows does not end a process's child processes when it ends the process, which is why a dev server can outlive the session that started it. Claude Code adds only partial cover. On macOS and Linux it stops background shell commands when the operating system reports critical memory pressure and the session has been idle for 30 minutes. Claude Code does not use that signal on Windows, so on my computer that setting does nothing. Since 3 December Claude Code also has Windows fixes for processes that keep running and for memory use, listed in the last row of the table. They came out after the warnings had come back, and I did not measure whether they change anything on my computer.

| What | Where it comes from | Year |
|---|---|---|
| The commit limit is the sum of physical memory and the page files (not quite all of the RAM counts), and allocations fail when the commit charge reaches it. | Mark Russinovich, "Pushing the Limits of Windows: Virtual Memory", Microsoft blog. It describes Windows Vista and Server 2008, so check your own Windows version. | 2008 |
| The warning names the top three consumers of committed memory when the commit charge reaches a critical level. The same page calls it a normal condition. | Microsoft Learn, "Event ID 2004 - Resource Exhaustion Detector", for Windows Server 2008 R2. I did not check that Windows 10 and 11 word it the same way. | 2010 |
| Ending a process does not end the child processes it created. A job object with the kill-on-close flag ends all of its processes when its last handle closes. | Microsoft Learn, "Terminating a Process" and "Job Objects" | 2025 |
| macOS and Linux: Claude Code stops background shells under critical memory pressure after 30 idle minutes (`CLAUDE_CODE_DISABLE_BG_SHELL_PRESSURE_REAP=1` turns it off, v2.1.193 and later). Windows: Claude Code does not use it there, so no effect. | Claude Code docs, environment variables page, read on 6 December 2026 | 2026 |
| Windows, Claude Code 2.1.335 to 2.1.340: 2.1.337 (4 Dec) fixed commands sometimes outliving Claude Code when it exits on a heavily loaded machine. 2.1.340 (8 Dec) fixed commands that keep running after you stop them, on an unreachable network drive or over SSH, and cut the memory use of each session on Windows by about a quarter. 2.1.336 (3 Dec) fixed an endless loop that filled memory within hours in the desktop app's Code sessions when its temp folder is a link to another folder (a junction or symlink). The setting `CLAUDE_CODE_DISABLE_WINDOWS_SHELL_LAUNCHER=1` (v2.1.269 and later) starts PowerShell tool commands directly, so a backgrounded PowerShell command stops when the session's process exits. Bash commands are not affected. | Claude Code changelog, 3 to 8 December 2026, and the environment variables page, read on 9 December 2026. I did not check which of these apply to my computer. | 2026 |

The years are the dates the pages carry, so the two oldest describe the Windows of their time. Whether Claude Code also stops detached programs on Windows when it exits is not stated on the pages I read, so I treat it as not guaranteed. I did not look up what macOS and Linux do on their own beyond that setting.

## How the numbers were measured

### Summary

- Windows low-memory warnings fell from about 24 a day to about 2 a day on the evening of 13 November 2026 and stayed low until 29 November. From 30 November to 9 December they were back at about 18 a day. The table below shows every day.
- From 22 November more sessions were active per day, but between 14 and 21 November some days had fewer sessions than before.
- The numbers belong to the whole set of rules, not to a single rule.

### Warnings per day (20 Oct to 9 Dec 2026)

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
| 30.11. | 12 |
| 01.12. | 24 |
| 02.12. | 17 |
| 03.12. | 5 |
| 04.12. | 5 |
| 05.12. | 6 |
| 06.12. | 0 |
| 07.12. | 12 |
| 08.12. | 74 |
| 09.12. | 20 (until 21:51) |

### Measurements

| Item | Value |
| --- | --- |
| Windows warnings (event 2004) | 338 from 20 Oct to 29 Nov, 208 from 5 Nov to 13 Nov 19:37, 34 from then to 29 Nov. Counted again: 175 from 30 Nov to 9 Dec 21:51 |
| Active sessions per day | 39-98 from 5 to 13 Nov, 7-87 from 14 to 21 Nov, 85-295 from 22 to 29 Nov |
| Claude app crash or hang events | 20 up to 29 Nov (events 1000 and 1002), 19 within 30 minutes of a warning. Counted again: 4 from 30 Nov to 9 Dec, all within 5 minutes of a warning |
| `node.exe` in the top three of a warning | 420 times in 304 warnings up to 13 Nov 19:37, 26 times in 34 warnings after up to 29 Nov, 314 times in 175 warnings from 30 Nov to 9 Dec (one warning can name several `node.exe` processes) |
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
| Windows warnings | `Get-WinEvent -FilterHashtable @{LogName="System"; Id=2004}`, with `StartTime` for the second count from 30 Nov |
| Crash and hang events | `Get-WinEvent -FilterHashtable @{LogName="Application"; Id=1000,1002}`, filtered to the Claude app |
| What changed | `git log` of the project, by date |

The counts up to 29 November are a snapshot of 2026-11-29, the counts from 30 November one of 2026-12-09, taken after the last warning at 21:51. Session numbers come from local transcripts (the .jsonl files Claude Code stores under ~/.claude/projects). A session counts as active on a day when its transcript holds at least one assistant message with that date. The time of day of the snapshot was not recorded. The 16.8 % compares 19 events against all minutes from 30 October to 29 November: a minute counts as close when a warning lies within 30 minutes before or after it, and overlapping windows count once.

### Method and limitations

- The cleanup was not repeated on a clean machine, so "the leftovers caused it" is the likely cause, not a proven one. The cleanup and the new rules landed on the same evening, so their effects cannot be separated.
- Claude Code itself changed in the same weeks: version 2.1.309 in the crash events until 7 Nov, 2.1.330 on 29 Nov and 2.1.335 in the crash event of 8 Dec. The official changelog lists memory and crash fixes from 2.1.326 (16 Nov), which is after the drop. The entries for 2.1.300-2.1.322 and 2.1.324 were not read.
- Later peaks came from other work: Unreal (17-18 Nov, up to 10.9 GB), Python scripts (26-27 Nov, up to 32 GB), Firefox and `claude.exe` itself (up to 4.9 GB).
- The warning names the programs holding the most memory, not whether they were leftovers.
- Only one setup was measured: one person, one Windows machine, one project at that time.
- How much any single rule helps was not measured. I introduced the rules on different days. The table above gives the dates. Running tests in forks instead of threads was not measured on its own either.
- The first average (24 a day) covers 5 November to 13 November 19:37 (8.8 days). The second (2 a day) covers 13 November 19:37 to the end of 29 November (about 16 days, because the time of day of the first snapshot was not recorded). The third (18 a day) covers 30 November to 9 December 21:51 (9.9 days).
- The start of the first average at 5 November is my choice. Counted from 20 October, the days before the cleanup average about 12 warnings a day (304 in 24.8 days).
- The Claude desktop app was updated between 7 and 15 November too: its crash events name version 4.4212 on 7 Nov and 5.11492 on 15 Nov. From 8 to 13 Nov there was no crash or hang event of the Claude app although there were 130 warnings, so the end of the crashes cannot be tied to the cleanup alone.
- The warnings came back from 30 November. I did not look for the cause, so I cannot say whether the rules were followed less, other work changed, or something else. Claude Code changed how it handles processes on Windows from 3 December (see the table above), and I did not measure the effect of that either.
- The downloaded file of the seven agent rules is about 1,530 characters, which I estimate at 380 tokens (characters divided by 4). The token figure is a character count divided by 4, not a measurement.

### Changes to this page

2026-12-09: I counted the warnings and crashes again up to 9 December. The drop did not last, so the headline, the chart and the key numbers now show that, and the claims table has a row for it. New: a row on the Windows fixes in Claude Code 2.1.335 to 2.1.340, the setting that makes Claude Code read AGENTS.md, a limitation on the desktop app update, the real size of the downloaded rules, and no Claude Code version for the first prompt test, because the one I had written cannot be right. The line about the whole set of rules now stands once above the list instead of under every rule. Earlier, on 2026-12-06: a prompt to count your own leftovers, the cost of the rules and a prompt to fit them to your file, the limits moved into the chapter on how the numbers were measured, a chapter on why memory looks free while allocations fail, and a chart title that states the finding. The first version of this page had eight rules, this one has seven.

## Sources

- [Microsoft: Event ID 2004](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2008-r2-and-2008/cc774731(v=ws.10))
- [Microsoft blog: debugging the 2004 warning](https://learn.microsoft.com/en-gb/archive/blogs/bluecode/debugging-memory-leak-with-resource-exhaustion-detector-warning-2004)
- [Vitest: pool](https://vitest.dev/config/pool)
- [Vitest: common errors](https://vitest.dev/guide/common-errors)
- [Vite: troubleshooting](https://vite.dev/guide/troubleshooting)
- [Vite: server options](https://vite.dev/config/server-options)
- [Claude Code: changelog](https://code.claude.com/docs/en/changelog)
- [Claude Code: environment variables](https://code.claude.com/docs/en/env-vars)
- [Claude Code: memory and AGENTS.md](https://code.claude.com/docs/en/memory#agents-md)
- User reports on GitHub, not confirmed by Anthropic: [#48398](https://github.com/anthropics/claude-code/issues/48398) (orphaned dev servers after a desktop app crash on Windows), [#41742](https://github.com/anthropics/claude-code/issues/41742) (node and bash processes not released on Windows), [#67163](https://github.com/anthropics/claude-code/issues/67163) (1,220 orphaned node.exe processes after Playwright runs), [#96299](https://github.com/anthropics/claude-code/issues/96299) (claude.exe processes piling up over a day), [#66151](https://github.com/anthropics/claude-code/issues/66151) (child processes of Stop hooks survive on Windows)
