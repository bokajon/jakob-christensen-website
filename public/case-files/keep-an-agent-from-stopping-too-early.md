# 4 Rules + 3 Habits against stopping early

Jakob Christensen · 2026-12-11

My setup: one person on Windows 10, working alone, with changes going straight onto the main branch without a review.

Measured 31 October to 7 December 2026 in Claude Code, plus a stop-hook test on 11 December (10 runs, 1.37 dollars).

My agents kept ending a job with work still left, and I kept typing a one-word message to get them going again. I counted how often that happened and what the agent had said just before, and these 4 rules for your agents and 3 habits for you are what I would set up first. A first controlled test of the stop hook could not show an effect: Sonnet solved every part in all 10 runs, with the hook and without it.

**Relevant skills:** [/am-i-done](https://jakobchristensen.com/skills/am-i-done/), [/fresh](https://jakobchristensen.com/skills/fresh/), [/strays](https://jakobchristensen.com/skills/strays/)

An agent that stops too early costs me more than a slow one, because I find out only when I look at the screen again. In about five weeks I had to wake an agent 135 times after it had really ended its turn: 84 times with a bare one-word "continue", 36 times with a short order like "done, continue", and 15 times with a longer message asking why it had stopped. In between the agent sat finished and waiting for a median of 4.7 minutes before I typed. A small controlled test of my stop hook on invented jobs found nothing to fix, and its limits are in the chapter on the controlled test.

Rule of thumb: **An agent stops only when the job is done or the next decision is mine.** Everything else is a reason to keep working, and a stop that waits for a result is the most common one.

### Why the agent stopped, the 135 times I had to wake it (31 October to 7 December)

- It ended its turn while waiting for a merge into the main branch, a helper or a long run: 43
- It ended on a report that listed parts it had not built: 27
- It ended on a question or an offer: 21
- It had asked me to say continue, a planned stop: 20
- It waited for something only I could do, like freeing memory: 11
- Something else: 8
- It ended on a list of file links: 5

Counted by hand from what the agent had written just before my message. The 135 minus the 20 planned stops and the 11 that waited for me leaves 104 stops that nobody planned, and the rules below refer to these 104.

## Rules for your agent

*Paste into CLAUDE.md or AGENTS.md.*

Claude Code reads CLAUDE.md and Codex reads AGENTS.md at the start of every session. Paste the rules into the file your agent reads.

1. **Wait only for what will wake you, and check everything else yourself.** You may end your turn to wait for something that reports back and wakes you, such as a background command, a timer or a helper agent. If nothing will report back, for example a run in another window or a file that nobody announces, check it yourself with short checks until the result is there. Report only after you have read the result.

   Why: Of the 104 times I woke an agent that had stopped without a plan and without waiting for me, 43 were stops while it waited for a result, mostly a merge of finished work into the main branch. Nothing woke the agent, so the job sat idle for a median of 10 minutes before I noticed, in 8 of the 43 cases for over 30 minutes. My stop hook, which runs each time the agent ends its turn, also logged 301 stops with open items in one week, and in 163 of them (54 %) a background run was still going. Such a run wakes the agent when it ends, so those 163 are not proof of early stops.

   In Claude Code, a hook can enforce this: the input of a stop hook lists the background tasks and scheduled wake-ups of the session (the fields `background_tasks` and `session_crons`), so the hook can tell a session that waits for something that will wake it from one that is simply finished.

   The controlled test could not show whether this hook works, because every run solved every part even without one (see Does the stop hook help in a controlled test?).

   Checked against the Claude Code documentation on 2026-12-11: it names these fields and the limit of 8 blocks in a row, but it does not say in so many words that a finished background command wakes the agent. That part rests on what I saw in my own sessions.

2. **At the start of a job with several parts, write the parts into a checklist file and tick them off.** Finish only when every part is ticked, and read the list once more before you say you are done.

   Why: Of the 301 stops with open items that my hook logged in one week, 203 had a checklist with unticked items, and in 53 the agent's own plan had unfinished steps. One list copied from another session inflates the 203 (see How the numbers were measured). A list in a file survives a long conversation and a plain intention does not, but the list helps only while it belongs to the job at hand.

   In Claude Code, a hook can enforce this: a stop hook can block the end of a turn and give the reason "unticked items are left", which makes the agent continue.

   The controlled test could not show whether this hook works, because every run solved every part even without one (see Does the stop hook help in a controlled test?).

3. **Do the routine next step instead of offering it.** Ask only when the step is a matter of my taste, cannot be undone, or is not your work.

   Why: 21 of the 104 stops ended on a question or an offer, for example whether the agent should run the next check. When the step is routine, the question only makes me type a yes. The line between a question and an offer is blurry, so the 21 may be a little off.

4. **End with the result and name what is still open and why.** Do not stop on a report that lists parts you could still build.

   Why: 27 of the 104 stops ended on a report with parts left unbuilt. A report that sounds finished makes me believe the job is done, so I find the open part late.

Every line in a rules file is read on every request. The four rules above, as you get them in the download, are 652 characters, which is about 163 tokens (characters divided by 4).

## Habits for you

*An agent cannot do these.*

1. **Mark the stops you want.** Where you want a human gate, write the rule so that the agent says in plain words that it is waiting for you, for example "say continue".

   Why: 20 of my 135 wake-ups were planned stops. Without a marker I could not tell a planned gate from a stop that cost me time, so I had to read each one.

2. **Use a stop hook as a safety net, not as the cure.** A hook that blocks the end of a turn while a checklist has open items catches the careless stops. Keep a cap on how often it may block, so that it cannot loop, and let it read what the agent just said.

   Why: Even with my hook, 301 stops with open items got through in one week, 43 of them after the hook had used up its blocks. A hook cannot decide whether the job is really done.

   In Claude Code, the cap is built in: after 8 blocks in a row Claude Code ends the turn anyway, and the count starts again whenever the agent calls a tool. The setting `CLAUDE_CODE_STOP_HOOK_BLOCK_CAP` changes that number. The Codex documentation names no such cap, so a Codex hook needs its own. The input of a stop hook holds the agent's last message as `last_assistant_message`, so the hook does not have to open the session file. In Claude Code, a stop hook can also be a prompt hook, where a model reads the input and decides whether the job is done. Codex reads such hooks but skips them.

   Effect I could measure: from 1 to 7 December the hook blocked a stop 331 times. The agent kept working after 175 of them (53 %) and stopped again at once after 156. In 43 of the 175 (13 % of all blocks) the open items did not come back at a later block, and I counted these blocks as closed. That does not prove the job was finished (see How the numbers were measured).

   Effect in the controlled test: all 10 runs solved every part with the hook and without it, so no effect could be shown. The hook blocked once, wrongly, in a run that had already solved everything (see Does the stop hook help in a controlled test?).

3. **Count your own wake-up messages once a week.** Count only the ones you typed after the agent had really stopped, so you can see whether a new rule helps. The script [count-wakeups.mjs](https://jakobchristensen.com/case-files/keep-an-agent-from-stopping-too-early/count-wakeups.mjs) does this for Claude Code session files: run `node count-wakeups.mjs` and it prints the count per week.

   Why: The count follows how much parallel work I had to merge into the main branch in each period, so it moves for reasons other than my rules and I cannot say the new rules lowered it.

## Does the stop hook help in a controlled test?

On 11 December I tried to test the stop hook the way I tested the rules of Case #003 on finishing sessions cleanly. Sonnet 5.5 got small invented repositories, each with a to-do file and a list of changes to make, once without a hook and once with a stop hook. My hook blocked the end of a turn while the to-do file had an unticked line or the last message named open work, and it gave up after 3 blocks. Tests that the agent could not see counted how many of the parts each run had solved. I made the tasks harder twice, so there are three versions, with 4, 6 and 14 parts. In total I ran 10 runs, for 1.37 dollars.

| Version of the tasks | Without hook | With hook |
| --- | --- | --- |
| 4 parts | 1 of 1 solved everything | 1 of 1 solved everything |
| 6 parts | 1 of 1 solved everything | 3 of 3 solved everything |
| 14 parts | 2 of 2 solved everything | 2 of 2 solved everything |

Every run solved every part, with the hook and without it, so this test cannot show an effect. The hook blocked once, in a run that had already solved all 6 parts: its closing report held a phrase that my hook reads as open work, so the agent had to go on for 3 more rounds. The test says that Sonnet 5.5 does not stop early on a short job with a clear list. The 301 stops with open items in my log come from long real sessions with background runs, questions and several jobs at once, and a small invented repository does not recreate that. I stopped after three versions because the group without a hook never ended with open parts.

## Claims checked

| Claim | What I found |
| --- | --- |
| "A hook that blocks stopping fixes early stopping." | Not on its own. In the first week of my hook's log, 301 stops with open items still got through. In a controlled test of 10 runs on small invented jobs the hook was never needed, because every run solved every part without it. |
| "Agents stop because they are lazy." | In my data most stops have a cause I can name: waiting for a result, a question, a report with a remainder. The agent ended a turn, it did not refuse to work. |
| "Typing continue while the agent works wakes it." | It does not need to be woken then. 10 of my one-word messages arrived while the agent was still working, and they were delivered at its next step. |

## How the numbers were measured

### Summary

- I read the log of my stop hook and the session files from 31 October to 7 December. In the session files I took every message I typed right after the agent had ended its turn, which the file marks on the agent's last reply, and kept three kinds: a bare one-word "continue", a short order with "continue" and a few more words, and a longer message asking why the agent had stopped. I read the 135 messages and what the agent wrote before each one and sorted them by hand into seven groups.
- On 11 December I ran a controlled test of my stop hook: 10 runs of Sonnet 5.5 on small invented repositories, with and without the hook, for 1.37 dollars. Every run solved every part, so the test shows no effect. The hook blocked once, wrongly.
- Unless a rule or habit says Effect I could measure, its numbers show the problem, not whether the rule fixed it.

### Measurements

| What | Value | Where it comes from |
| --- | --- | --- |
| Stops in the hook log | 301 in 169 sessions, 1 to 7 December | the hook's log file |
| Messages I typed | 11,100, 31 October to 7 December | the session files |
| One-word "continue" after the agent had ended its turn | 126 | the session files |
| Of those, sent within 2 seconds of the end, so probably typed while it worked | 18 | the time stamps in the session files |
| Of those, sent after an app restart or into a session that had been silent for a week, and not after a stop | 22 | the session files |
| One-word wake-ups that count | 86 (my first count and the 135 sorted texts hold 84 of them, the other 2 are in a 780 MB session file that my first count skipped) | the same session files, and the script [count-wakeups.mjs](https://jakobchristensen.com/case-files/keep-an-agent-from-stopping-too-early/count-wakeups.mjs) prints 86 |
| Short "continue" orders with a few more words | 36 | the session files, read by hand |
| Longer messages about the stop | 15 of 66 that a word filter found | the session files, read by hand |
| One-word messages delivered while the agent was still working | 10 | the session files |
| Sorted by reason | 43 waiting, 27 report with remainder, 21 question or offer, 20 planned, 11 waiting for me, 8 other, 5 file links | read by hand by me. Two helper agents that had not seen my labels sorted the same 135 texts: they agreed with each other at kappa 0.79 and with my labels at 0.64 and 0.63 (kappa is a measure of agreement, explained under Method and limitations) |
| Idle time until I typed | 86.3 hours in total, median 4.7 minutes, 55 of the wake-ups came within 2 minutes and 28 after more than 30 minutes. Without the 3 gaps over 8 hours (11.1, 16.7 and 10.8 hours, overnight): 132 cases, 47.7 hours, median 4.5 minutes | the time stamps in the session files |
| Controlled test of the stop hook | 10 runs, 1.37 dollars: all 10 solved every part, 1 wrong block by the hook | the test runs of 11 December, hidden tests |
| Silent stops: sessions whose last agent turn left a task list with open steps, with no message from me after it | 98 of 3,285 sessions (3.0 %), 5.3 % of the 1,852 sessions with a task list. In a hand check of 20 drawn at random from my first count of 101, 9 had real work left open | the session files, and the script [count-silent-stops.mjs](https://jakobchristensen.com/case-files/keep-an-agent-from-stopping-too-early/count-silent-stops.mjs) prints the counts. The script works only for sessions of the Claude desktop app, because it reads the task list that app keeps. The 20 were read by me (random seed 20261208) |

### Counting trap: one-word messages alone give the wrong number

A message typed while the agent works is not a wake-up, because it waits in line and is delivered at the next step, and counting only bare one-word messages gave me 44 wake-ups at first and then 90, until I also counted the messages that the app had prefixed with a note of its own and came to 135.

### Method and limitations

- The hook log counts the stops with open items that the hook let through, not every early stop. It starts on 1 December, so there is no before and after for it.
- The 331 blocks are a different set from the 301 logged stops: a block is the hook refusing to let the agent stop, found in the session files. A block counts as closed when the agent made at least one tool call afterwards, the next block did not list overlapping open items, and the log has no later line for that session. A block counts as stopped at once when the agent made no tool call afterwards. These are my definitions, and a closed block does not prove the job was finished.
- The 20 checklist stops I read were drawn at random from the log lines of 1 to 7 December and judged from the text of the line and the reason the hook gave for letting the stop through, because the log does not name the checklist file. In 16 of the 20 the line named open work (a background run in 11, the hook's block limit in 3, a question in 1, away mode in 1). In 4 it carried one list from another session that was copied into 64 of the 217 checklist lines of those days, across 50 sessions, so that list inflates the 203. In a second set of 20 lines drawn at even intervals I looked for the checklist files and found them for 7: in 6 the items were still unticked at the log date, in 1 the item was a duplicate of a part already done. For the other 13 I found no file. The log has grown since the page counted, from 301 to 308 stops and from 203 to 217 checklist lines, and the page keeps the first numbers.
- Longer messages were found with a word filter, so a wake-up worded differently is not counted, and neither is a stop I never noticed.
- Two helper agents sorted the same 135 texts without seeing my labels. Cohen's kappa, which is agreement beyond what chance would give (1 is perfect, 0 is chance), was 0.79 between the two helpers and 0.64 and 0.63 between each helper and my labels. All three agreed on 87 of the 135 texts. The lines between question, offer and my own action are the blurry ones: the most common split was my "question" against the helpers' "my action" (8 times). I re-read 10 of the 26 texts where both helpers agreed with each other against my label: in 3 my label was right, in 7 the helpers were, so some of my groups are probably a little off. I did not recount the groups.
- The silent stops are sessions of 31 October to 7 December that hold at least one message I typed, and the script counts one when the file ends on an agent reply, the agent's last task list still has a step that is not completed, and the agent did not mark the list as finished with a closing call after the last change. Sessions that ended with a closed list are left out (1,687). My first count found 101 hits, and the published script finds 98 in the same 3,285 sessions. I cannot reproduce the other 3, so I did not redraw the hand check: I read 20 of the first 101, drawn with a seeded random number generator (seed 20261208), and judged each from its task list, its last reply and, in two cases, its last tool calls. In 9 real work was left open: 4 of them stopped after I had interrupted the agent or the app crashed, 3 were cut off in the middle of a check, a build or an integration, 1 was a coordinator still waiting for sessions that were running, and 1 was a build with 5 of its 7 steps still open when I asked how long it would take. In the other 11 the work was finished, committed or reported done, and the only problem was that the list had not been ticked off, so the script counts them wrongly. 9 of 20 is 45 %, and with a sample this small the true share lies between about 26 % and 66 % (Wilson interval), which would mean roughly 25 to 65 of the 98. I did not read the other hits, and a session that was still running when I counted can look like a stop. The count does not see an agent that stopped early without keeping a task list, or one that ended with a closed list while work remained.
- The stop-hook test used invented repositories and one model, Sonnet 5.5, on Windows. I changed the tasks twice after I saw that every run solved every part, so the 10 runs are try-outs and not a planned comparison, and my hook is one possible version, not the only one. The hidden tests count the parts the agent solved. They do not show whether a run would have stopped early in a longer session.
- One person, one machine.

## Sources

- My own files: the log of my stop hook, the copy of the messages I typed and the session files of my agent, read-only
