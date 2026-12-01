# 9 Rules to speed up Agent Sessions

Jakob Christensen · 2026-11-29

**Relevant skills:** [/lanes](https://jakobchristensen.com/skills/lanes/), [/cheap-agents](https://jakobchristensen.com/skills/cheap-agents/), [/cold-case](https://jakobchristensen.com/skills/cold-case/), [/lie-detector](https://jakobchristensen.com/skills/lie-detector/)

Most session time goes to two things: the agent working, and the agent waiting for you.

Rule of thumb: **Session time ≈ back-and-forths × (agent time + your answer time).** One back-and-forth: you send a message, the agent works, it replies. Commands run inside the agent time.

**Terms**

- *Session*: one conversation with the agent, from your first message until you close it.
- *Back-and-forth*: you send a message, the agent works, it replies.
- *Check*: the project's test, lint and build run.
- *Related tests*: only the tests that cover the files you changed.
- *Background command*: a command that runs on its own while the session waits for its notification.
- *Worktree*: a second folder of the same repository with its own branch, so parallel sessions do not collide.

## Rules for your agent (paste into CLAUDE.md or AGENTS.md)

1. Before a commit, run only the tests that cover the changed files (for example `vitest related --run <files>`), and the full check once, before merging.

   Why: In my sessions, the related tests took a median of 24 s and the full check 62 s, and a commit waits for whichever you run.

2. Run any command that may take more than about two minutes in the background, end the turn, and let the notification wake the session. Never wait in a loop.

   Why: The session stands still while a command runs. In my sessions, shell calls of 2 to 15 minutes were about 2 % of all calls but about half of the time spent in them, with longer calls left out.

3. Do not ask for a go-ahead on routine steps (a commit of your own work, a cleanup of your own background job). Ask only when the decision is mine, irreversible, or touches work that is not yours.

   Why: Every question stops the session until I answer. In my sessions, about 4 % of my replies were a bare go-ahead such as "yes".

4. Give a new script that runs over a large folder tree a time limit, or run it in the background with progress lines.

   Why: I do not know in advance how long a new script takes on a large tree. Without a limit or progress lines, a hang looks like slow work.

5. In an npm project, create a worktree by copying `node_modules` from the main checkout when the lockfile and the Node version match, and run `npm ci` otherwise.

   Why: In a test of mine, the copy took 6 s and npm ci 11 s. The two conditions guard against copying packages that do not fit.

6. When several sessions work in one repository, split the work by file so two branches never touch the same file.

   Why: Two branches that change the same file can end in a merge conflict that someone has to resolve before the work lands.

## Habits for you (an agent cannot do these)

1. Have the agent put several decisions into one question. [/cold-case](https://jakobchristensen.com/skills/cold-case/) collects the open questions of all sessions into one pass.

   Why: In my sessions, my reply time was about half of the clock (48 %), and a question that waits for you stops the session.

2. Give the agent a brief it can finish without follow-up questions.

   Why: Each follow-up question is another wait. In my sessions, a reply took me a median of 60 s.

3. Collect small requests into one package, and run the slow checks once per package, not after every change.

   Why: The full check runs everything, however small the change. In my sessions it took a median of 62 s each time.

## Claims checked

| Claim | Measured |
| --- | --- |
| "A worktree from copied `node_modules` is faster than `npm ci`." | In a separate test on 2026-11-14: 6 s (copy 4 s) against 11 s, earlier 16-20 s. The transcript medians (see How the numbers were measured) are close (8 s against 11 s) but are different calls, not a pairing. |
| "Running only the related tests is faster than the full check." | Medians 24 s against 62 s. These are different changes, not the same change run both ways, so the gap is not a saving per change. |
| "One project is much faster than the other." On 2026-11-05 I asked why one project felt much faster than another. The answer was a guess about old worktrees and large files, and speed was not measured. | Agent time per back-and-forth: median 45 s against 61 s, but the mean is 182 s against 180 s. The medians differ, the means do not. |

Week by week the median agent time per back-and-forth fell from 73 s (week 43) to 42 s (week 48). I did not check why. The kind of work changed over the same weeks.

## How the numbers were measured

### Summary

- Across 2,659 of my Claude Code sessions in October and November 2026, the agent worked in 52 % of the session time (367 h of 703 h) and I took the rest to reply.

### Measurements

| Item | Value |
| --- | --- |
| Sessions | 2,659, main conversations only, helper agents excluded |
| Agent time per back-and-forth (my message to the agent's last reply) | median 48 s, 90th percentile 516 s, 7,543 back-and-forths |
| My reply time per back-and-forth (agent's last reply to my next message) | median 60 s, 90th percentile 430 s, 7,437 back-and-forths |
| Share of agent time in agent time + reply time | 52 % (367 h of 703 h) |

### Commands (time from the call to its result)

| Command | Calls | Median | 90th percentile |
| --- | --- | --- | --- |
| `npm run check` (lint, all tests, build) | 1,207 | 62 s | 151 s |
| `npm run lint` | 971 | 16 s | 66 s |
| `vitest related` | 406 | 24 s | 48 s |
| `npm run worktree` (new worktree) | 571 | 8 s | 14 s |
| `npm ci` | 465 | 11 s | 19 s |

My project's integration script (`npm run integrate`) is not in the table: it is often started in the background, so its recorded time says nothing about the integration.

All numbers come from my local transcripts (the .jsonl files Claude Code stores under ~/.claude/projects) for October and November 2026. Pauses over 30 minutes are left out of both time rows, otherwise nights would count as waiting.

### Method and limitations

- Times come from the timestamps of the transcript entries. A command's time includes any wait for a permission prompt, so it can be longer than the command itself.
- Agent time per back-and-forth includes my approvals of permission prompts and any time the agent waited for a background job. Reply time includes everything I did between back-and-forths, not only reading.
- Message entries are written when the model has finished a block, so a back-and-forth's time is accurate to seconds, not to milliseconds.
- I did not measure how much any rule saves. That would need the same work done twice, with and without the rule. The rules above come from experience. Only the worktree rule has its own measurement.
- Only my work was measured: one person, one machine, two main projects and a website.

## Sources

- [Interactive mode: Background Bash commands](https://code.claude.com/docs/en/interactive-mode#background-bash-commands)
- [Tools reference](https://code.claude.com/docs/en/tools-reference), `run_in_background` and the time limit for background commands
