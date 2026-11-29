# 10 Rules to keep Claude Code stable with many sessions

2026-11-29 · Jakob Christensen

**Relevant skills:** [/lanes](https://jakobchristensen.com/skills/lanes/), [/tidy-worktrees](https://jakobchristensen.com/skills/tidy-worktrees/), [/am-i-done](https://jakobchristensen.com/skills/am-i-done/)

Since 13 November 2026 Claude Code has hardly crashed on my machine, although I run more sessions at once than before.

Rule of thumb: **Crashes come from what sessions leave running, not from the sessions themselves.** Dev servers, test workers and browsers that nobody stopped filled the memory Windows can promise. Stopping them is a rule for the agent, not a purchase.

**Terms**

- *Session*: one conversation with the agent, from your first message until you close it.
- *Parallel sessions*: several sessions open at the same time, usually each in its own worktree.
- *Worktree*: a second folder of the same repository with its own branch, so parallel sessions do not collide.
- *Dev server*: a program that serves your project locally while you work on it, for example Vite.
- *Test worker*: a process that runs part of a test suite; a suite usually starts several at once.
- *Headless browser*: a browser without a window that scripts and checks start in the background.
- *Commit limit*: the most memory Windows can promise to programs: RAM plus the page file.
- *Page file*: disk space Windows uses as extra memory when RAM is full.
- *Port*: the number a local server listens on, such as 5173.
- *File watcher*: the part of a dev server that notices changed files and reloads.
- *Integration*: merging a finished branch into main after a full check.
- *Event 2004*: the Windows warning "low virtual memory condition"; it names the three programs holding the most memory.

## Rules

### Rules for your agent (paste into CLAUDE.md or AGENTS.md)

1. After a branch is merged, stop the dev servers that its worktree started, and no others. The catch: you need a way to tell which servers are yours (their command line points into your worktree); a wrong match stops another session's server.
2. At the start of a session, look for dev servers and headless browsers that run from a folder which no longer exists or have run for days, and stop only those. The catch: it costs a few seconds per session, and it finds leftovers only after they exist; a server in a folder that still exists is left alone.
3. Give each dev server a fixed port and make it fail instead of moving to another one (in Vite: `strictPort`). The catch: a second server now ends with an error instead of starting quietly. Pinning the address to `127.0.0.1` also made Firefox stop finding `localhost` for me, so I changed it back.
4. Keep the worktree folders of other sessions, and the agent's own state folder, out of the dev server's file watcher (in Vite: `server.watch.ignored`). The catch: changes inside an ignored folder no longer trigger a reload.
5. Run tests in forks with a few workers, and run tests that need no browser DOM without a DOM environment. The catch: forks start more slowly than threads and fewer workers lengthen the run. In my project the DOM-free change cut one suite from 139 s to about 35 s; I did not measure forks alone.
6. Let a small commit test only the files it touches (`vitest related`); run the full check when you integrate. The catch: a change that breaks an unrelated test is found only at integration.
7. Allow one integration at a time and enforce it with a lock. The catch: others wait, and a crashed integration can leave a stale lock behind.
8. If a check fails under load, repeat it once with a single worker, and let a second red stand. The catch: a genuinely flaky test passes the retry and stays hidden.

### Habits for you (an agent cannot do these)

9. Keep at most two writing sessions at the same time; the others only read. The catch: this limits throughput, and I cannot show how much it helped on its own.
10. When Windows warns about low memory, open the System log and read event 2004 (source `Resource-Exhaustion-Detector`). The catch: it only appears after the warning, and it names the biggest programs, not the session that started them.

## Claims checked

| Claim | Measured |
| --- | --- |
| "Windows warnings about low memory dropped on 13 November." | 208 warnings from 5 Nov to 13 Nov 19:37 (8.8 days, about 24 a day); 34 from then to 29 Nov (15.7 days, about 2 a day). |
| "I work less, so there is less to crash." | No. Active sessions per day: 39-98 from 5 to 13 Nov, 85-295 from 22 to 29 Nov. |
| "The crashes follow the warnings." | 19 of 20 crash or hang events of the Claude app (Windows events 1000 and 1002) lie within 30 minutes of a warning. Only 16.8 % of all minutes from 30 Oct to 29 Nov are that close to one. That is a match in time, not proof of cause. |
| "Leftover dev servers and test workers were the main memory users." | Until 13 Nov 19:37, `node.exe` stood in the top three of 304 warnings 420 times; afterwards 26 times in 34 warnings. The warning names programs, not whether they were leftovers. |
| "The cleanup freed the memory." | The session that ran it reported "10.9 GB commit free instead of 2.1 GB, 4 node processes instead of 42" (13 Nov, 19:37). I did not repeat the measurement. |

## How the numbers were measured

### Summary

- Windows low-memory warnings fell from about 24 a day to about 2 a day on the evening of 13 November 2026, while I ran more sessions at once, not fewer.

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
| Windows warnings (event 2004) | 338 from 20 Oct to 29 Nov; 208 from 5 Nov to 13 Nov 19:37; 34 after 13 Nov 19:37 |
| Active sessions per day | 39-98 from 5 to 13 Nov; 85-295 from 22 to 29 Nov |
| Claude app crash or hang events | 20 (events 1000 and 1002); 19 within 30 minutes of a warning |
| `node.exe` in the top three of a warning | 420 times in 304 warnings up to 13 Nov 19:37; 26 times in 34 warnings after |
| Machine | 31.9 GB RAM, 2 GB page file on C:, 32 GB on D: |

### What changed in my project

| Date | Change |
| --- | --- |
| 6 Nov | Two agents in separate worktrees: one dev server per worktree |
| 8 Nov | Integration in a temporary worktree behind a lock; DOM-free tests in `node` with 3 workers |
| 10 Nov | Dev server ignores the agent's state folder |
| 11 Nov | Tests in forks instead of threads |
| 12 Nov | Integration retries a red check once with one worker |
| 13 Nov | Fixed port with `strictPort`; integration stops the worktree's dev servers; a cleanup command finds leftovers; at most two writing sessions |
| 22 Nov | Worktree folders excluded from watcher and test discovery; small commits test related files only |

### Commands

| Count | Command |
| --- | --- |
| Windows warnings | `Get-WinEvent -FilterHashtable @{LogName="System"; Id=2004}` |
| Crash and hang events | `Get-WinEvent -FilterHashtable @{LogName="Application"; Id=1000,1002}`, filtered to the Claude app |
| What changed | `git log` of the project, by date |

The counts are a snapshot of 2026-11-29. Session numbers come from my local transcripts (the .jsonl files Claude Code stores under ~/.claude/projects).

### Method and limitations

- I did not repeat the cleanup on a clean machine, so "the leftovers caused it" is the likely cause, not a proven one. The cleanup and the new rules landed on the same evening, so I cannot separate their effects.
- Claude Code itself changed in the same weeks: version 2.1.309 in the crash events until 7 Nov, 2.1.330 now. The official changelog lists memory and crash fixes from 2.1.326 (16 Nov), which is after the drop. I did not read the entries for 2.1.300-2.1.322 and 2.1.324.
- I reported crashes on 9 and 12 Nov, but the Windows log has no crash event of the Claude app on those days. Probably child processes crashed without writing an entry; not checked.
- From 30 Oct to 1 Nov `chrome.exe` stood in almost every warning. Probably headless browsers; not checked.
- Later peaks came from other work: Unreal (17-18 Nov, up to 10.9 GB), my own Python scripts (26-27 Nov, up to 32 GB), Firefox and `claude.exe` itself (up to 4.9 GB).
- Only my work was measured: one person, one Windows machine, one project at that time.
- I did not measure how much any single rule helps. The rules are what I changed, in the order above.

## Sources

- [Microsoft: Event ID 2004](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2008-r2-and-2008/cc774731(v=ws.10))
- [Microsoft blog: debugging the 2004 warning](https://learn.microsoft.com/en-gb/archive/blogs/bluecode/debugging-memory-leak-with-resource-exhaustion-detector-warning-2004)
- [Vitest: pool](https://vitest.dev/config/pool)
- [Vitest: common errors](https://vitest.dev/guide/common-errors)
- [Vite: troubleshooting](https://vite.dev/guide/troubleshooting)
- [Claude Code: changelog](https://code.claude.com/docs/en/changelog)
- User reports on GitHub, not confirmed by Anthropic: [#48398](https://github.com/anthropics/claude-code/issues/48398) (orphaned dev servers after a desktop app crash on Windows), [#41742](https://github.com/anthropics/claude-code/issues/41742) (node and bash processes not released on Windows), [#67163](https://github.com/anthropics/claude-code/issues/67163) (1,220 orphaned node.exe processes after Playwright runs), [#96299](https://github.com/anthropics/claude-code/issues/96299) (claude.exe processes piling up over a day), [#66151](https://github.com/anthropics/claude-code/issues/66151) (child processes of Stop hooks survive on Windows)
