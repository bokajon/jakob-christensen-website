# 4 Rules + 3 Habits against stopping early

Jakob Christensen · 2026-12-07

My setup: one person on Windows 10, working alone, with changes going straight onto the main branch without a review.

Measured 31 October to 7 December 2026 in Claude Code.

My agents kept ending a job with work still left, and I kept typing a one-word message to get them going again. I counted how often that happened and what the agent had said just before, and these 4 rules for your agents and 3 habits for you are what I would set up first.

**Relevant skills:** [/am-i-done](https://jakobchristensen.com/skills/am-i-done/), [/fresh](https://jakobchristensen.com/skills/fresh/), [/strays](https://jakobchristensen.com/skills/strays/)

An agent that stops too early costs me more than a slow one, because I find out only when I look at the screen again. In about five weeks I had to wake an agent 135 times after it had really ended its turn: 84 times with a bare one-word "continue", 36 times with a short order like "done, continue", and 15 times with a longer message asking why it had stopped. Between the end of its turn and my message the agent sat finished and waiting for 86 hours in total, 48 of them outside three overnight gaps. I read what the agent had written before each of those 135 messages and sorted them by reason.

Rule of thumb: **An agent stops only when the job is done or only I can decide.** Everything else is a reason to keep working, and a stop that waits for a result is the most common one.

### Why the agent stopped, the 135 times I had to wake it (31 October to 7 December)

- It ended its turn while waiting for a merge into the main branch, a helper or a long run: 43
- It ended on a report that listed parts it had not built: 27
- It ended on a question or an offer: 21
- It had asked me to say continue, a planned stop: 20
- It waited for something only I could do, like freeing memory: 11
- Something else: 8
- It ended on a list of file links: 5

Counted by hand from what the agent had written just before my message. How this was sorted is at the end of the page.

### Stops that my stop hook let through in one week, 1 to 7 December (301 stops)

- A background run was still going: 163
- Waiting for me or for another session: 57
- The hook had already blocked twice: 43
- A note I wrote by hand: 21
- I had told the agent to work alone while I was away: 17

Every one of these 301 stops still had something open. The hook lets a stop through in these cases, so this is not a count of every early stop.



## Rules for your agent (paste into CLAUDE.md or AGENTS.md)

Claude Code reads CLAUDE.md and Codex reads AGENTS.md at the start of every session. Paste the rules into the file your agent reads.

1. **Wait only for what will wake you, and check everything else yourself.** You may end your turn to wait for something that reports back and wakes you, such as a background command, a timer or a helper agent. If nothing will report back, for example a run in another window or a file that nobody announces, check it yourself with short checks until the result is there. Report only after you have read the result.

   Why: Of the 104 times I woke an agent that had stopped without a plan and without waiting for me, 43 were stops while it waited for a result, mostly a merge of finished work into the main branch. Nothing woke the agent, so the job sat idle for a median of 10 minutes before I noticed, in 8 of the 43 cases for over 30 minutes. My stop hook also logged 163 of 301 stops in one week (54 %) with a background run still going. A background run wakes the agent when it ends, so those 163 are not proof of early stops.

   In Claude Code, a hook can enforce this: the input of a stop hook lists the background tasks and scheduled wake-ups of the session (the fields `background_tasks` and `session_crons`), so the hook can tell a session that waits for something that will wake it from one that is simply finished.

2. **At the start of a job with several parts, write the parts into a checklist file and tick them off.** Finish only when every part is ticked, and read the list once more before you say you are done.

   Why: In 203 of the 301 logged stops a checklist still had unticked items, and in 53 the agent's own plan had unfinished steps. Of 20 checklist stops picked at random, the reason my hook gave named open work in 16, and in 4 it carried another session's list. That check rests only on the hook's own reason. When I looked for the checklist files of 20 other stops, I found 7, and in 6 of them the items were still unticked. A list in a file survives a long conversation and a plain intention does not, but the list helps only while it belongs to the job at hand.

   In Claude Code, a hook can enforce this: a stop hook can block the end of a turn and give the reason "unticked items are left", which makes the agent continue.

3. **Do the routine next step instead of offering it.** Ask only when the step is a matter of my taste, cannot be undone, or is not your work.

   Why: 21 of the 104 stops ended on a question or an offer, for example whether the agent should run the next check. When the step is routine, the question only makes me type a yes. The line between a question, an offer and my own action is blurry: in a re-read of 10 texts where two helper agents agreed with each other against my label, they were right 7 times, so the 21 may be a little off.

4. **End with the result and name what is still open and why.** Do not stop on a report that lists parts you could still build.

   Why: 27 of the 104 stops ended on a report with parts left unbuilt. A report that sounds finished makes me believe the job is done, so I find the open part late.

Every line in a rules file is read on every request. The four rules above, as you get them in the download, are 652 characters, which is about 163 tokens (characters divided by 4).

## Habits for you (an agent cannot do these)

1. **Mark the stops you want.** Where you want a human gate, write the rule so that the agent says in plain words that it is waiting for you, for example "say continue".

   Why: 20 of my 135 wake-ups were planned stops. Without a marker I could not tell a planned gate from a stop that cost me time, so I had to read each one.

2. **Use a stop hook as a safety net, not as the cure.** A hook that blocks the end of a turn while a checklist has open items catches the careless stops. Keep a cap on how often it may block, so that it cannot loop, and let it read what the agent just said.

   Why: Even with my hook, 301 stops with open items got through in one week, 43 of them after the hook had used up its blocks. The hook catches the careless stops, but it cannot decide whether the job is really done.

   In Claude Code, the cap is built in: after 8 blocks in a row Claude Code ends the turn anyway, and the count starts again whenever the agent calls a tool. In Claude Code, the setting `CLAUDE_CODE_STOP_HOOK_BLOCK_CAP` (an environment variable) changes that number. The Codex documentation names no such cap, so a Codex hook needs its own. The input of a stop hook holds the agent's last message as `last_assistant_message`, so the hook does not have to open the session file. In Claude Code, a stop hook can also be a prompt hook, where a model reads the input and decides whether the job is done. Codex reads such hooks but skips them.

   Effect I could measure: in the week of 1 to 7 December the hook blocked a stop 331 times. The agent kept working after 175 of them (53 %) and stopped again at once after 156. In 43 of the 175 (13 % of all blocks) the hook did not meet the same open items again, which I counted as closed. That does not prove the job was finished, and there is no before and after for it (see How the numbers were measured).

3. **Count your own wake-up messages once a week.** Count only the ones you typed after the agent had really stopped, so you can see whether a new rule helps. The script [count-wakeups.mjs](https://jakobchristensen.com/case-files/keep-an-agent-from-stopping-too-early/count-wakeups.mjs) does this for Claude Code session files: run `node count-wakeups.mjs` and it prints the count per week.

   Why: Per 100 of my messages the count was 0.70 until 12 November, 2.79 from 13 to 15 November, 0.80 until the end of November and 2.08 in the first week of December. It followed my amount of parallel integration work, so I cannot say the new rules lowered it.

   The wake-ups per 100 messages moved with my parallel work, so a change cannot be put down to a rule.

## Claims checked

Here are three statements about early stops, and what I found for each.

| Claim | What I found |
| --- | --- |
| "A hook that blocks stopping fixes early stopping." | Not on its own. The log of my hook starts on 1 December, and the wake-ups per 100 messages in the first week of December (2.08) were higher than in the second half of November (0.80). |
| "Agents stop because they are lazy." | In my data most stops have a cause I can name: waiting for a result, a question, a report with a remainder. The agent ended a turn, it did not refuse to work. |
| "Typing continue while the agent works wakes it." | It does not need to be woken then. 10 of my one-word messages arrived while the agent was still working, and they were delivered at its next step. |

## How the numbers were measured

### Summary

- I read the log of my stop hook and the session files from 31 October to 7 December. In the session files I took every message I typed right after the agent had ended its turn, which the file marks on the agent's last reply, and kept three kinds: a bare one-word "continue", a short order with "continue" and a few more words, and a longer message asking why the agent had stopped. I read the 135 messages and what the agent wrote before each one and sorted them by hand into seven groups.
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
| Sorted by reason | 43 waiting, 27 report with remainder, 21 question or offer, 20 planned, 11 waiting for me, 8 other, 5 file links | read by hand by me. Two helper agents that had not seen my labels sorted the same 135 texts: they agreed with each other at kappa 0.79 and with my labels at 0.64 and 0.63 |
| Idle time until I typed | 86.3 hours in total, median 4.7 minutes, 55 within 2 minutes, 28 over 30 minutes. Without the 3 gaps over 8 hours (11.1, 16.7 and 10.8 hours, overnight): 132 cases, 47.7 hours, median 4.5 minutes | the time stamps in the session files |
| Silent stops: sessions whose last agent turn left a task list with open steps, with no message from me after it | 98 of 3,285 sessions (3.0 %), 5.3 % of the 1,852 sessions with a task list. In a hand check of 20 drawn at random from my first count of 101, 9 had real work left open | the session files, and the script [count-silent-stops.mjs](https://jakobchristensen.com/case-files/keep-an-agent-from-stopping-too-early/count-silent-stops.mjs) prints the counts. The script works only for sessions of the Claude desktop app, because it reads the task list that app keeps. The 20 were read by me (random seed 20261208) |

### Counting trap: one-word messages alone give the wrong number

A message typed while the agent works is not a wake-up, because it waits in line and is delivered at the next step, and counting only bare one-word messages gave me 44, then 90, until I also counted the messages that the app had prefixed with a note of its own and came to 135.

### Method and limitations

- The hook log counts the stops with open items that the hook let through, not every early stop. It starts on 1 December, so there is no before and after for it.
- The 331 blocks are a different set from the 301 logged stops: a block is the hook refusing to let the agent stop, found in the session files, while the log lists only stops the hook let through. A block counts as closed when the agent made at least one tool call afterwards, the next block did not list overlapping open items, and the log has no later line for that session. A block counts as stopped at once when the agent made no tool call afterwards. These are my definitions, and a closed block does not prove the job was finished, only that the hook did not meet the same open items again.
- The 20 checklist stops I read were drawn at random from the log lines of 1 to 7 December and judged from the text of the line and the reason the hook gave for letting the stop through, because the log does not name the checklist file. In 16 the line named open work (a background run in 11, the hook's block limit in 3, a question in 1, away mode in 1). In 4 it carried one list from another session that was copied into 64 of the 217 checklist lines of those days, across 50 sessions, so that list inflates the 203. In a second set of 20 lines at an even spacing I looked for the checklist files and found them for 7: in 6 the items were still unticked at the log date, in 1 the item was a duplicate of a part already done. For the other 13 I found no file. The log has grown since the page counted, from 301 to 308 stops and from 203 to 217 checklist lines, and the page keeps the first numbers.
- Longer messages were found with a word filter, so a wake-up worded differently is not counted. A stop that I never noticed is not counted either.
- I sorted the 135 stops by hand and then let two helper agents sort the same texts without seeing my labels. Cohen's kappa, which is agreement beyond what chance would give (1 is perfect, 0 is chance), was 0.79 between the two helpers and 0.64 and 0.63 between each helper and my labels. All three agreed on 87 of the 135 texts. The lines between question, offer and my own action are the blurry ones: the most common split was my "question" against the helpers' "my action" (8 times). I re-read 10 of the 26 texts where both helpers agreed with each other against my label: in 3 my label was right, in 7 the helpers were, so some of my groups are probably a little off. I did not recount the groups.
- Three different counts on this page are 43 by chance: stops while the agent waited for a result (of the 135), stops that came after the hook had already blocked twice (of the 301), and blocks that I counted as closed (of the 331).
- The rates per 100 messages follow how much parallel integration work I had in each period. They show that the count moves, not why it moved.
- The silent stops are sessions of 31 October to 7 December that hold at least one message I typed, and the script counts one when the file ends on an agent reply, the agent's last task list still has a step that is not completed, and the agent did not mark the list as finished with a closing call after the last change. Sessions that ended with a closed list are left out (1,687). My first count found 101 hits and the script that is published now finds 98 in the same 3,285 sessions. I cannot reproduce the other 3 with the script, so the hand check below was drawn from the first 101 and not redrawn. I read 20 of those 101, drawn with a seeded random number generator (seed 20261208), and judged each from its task list, its last reply and, in two cases, its last tool calls. In 9 real work was left open: 4 of them stopped after I had interrupted the agent or the app crashed, 3 were cut off in the middle of a check, a build or an integration, 1 was a coordinator still waiting for sessions that were running, and 1 was a build with 5 of its 7 steps still open when I asked how long it would take. In the other 11 the work was finished, committed or reported done, and the list had only not been ticked off, so the script counts them wrongly. 9 of 20 is 45 %, and with a sample this small the true share lies between about 26 % and 66 % (Wilson interval), which would mean roughly 25 to 65 of the 98. I did not read the other hits, and a session that was still running when I counted can look like a stop. The count does not see an agent that stopped early without keeping a task list, or one that ended with a closed list while work remained.
- One person, one machine.

## Sources

- My own files: the log of my stop hook, the copy of the messages I typed and the session files of my agent, read-only
