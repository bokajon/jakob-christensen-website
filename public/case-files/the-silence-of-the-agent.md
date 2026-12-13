*Case #009: The Silence of the Agent*

# 4 Rules + 1 Habit against stopping early

Jakob Christensen · 2026-12-11

**Relevant skills:** [/am-i-done](https://jakobchristensen.com/skills/am-i-done/), [/fresh](https://jakobchristensen.com/skills/fresh/), [/strays](https://jakobchristensen.com/skills/strays/)

My setup: one person on Windows 10, working alone, with changes going straight onto the main branch without a review.

Measured 31 October to 7 December 2026 in Claude Code, plus a stop-hook test on 11 December (10 runs, 1.37 dollars).

**Short finding.** My agents kept ending a job with work still left, and I kept typing a one-word message to get them going again. I counted how often that happened and what the agent had said just before.

These 4 rules for your agents and 1 habit for you are what I would set up first.

A first controlled test of a stop hook could not show an effect, because Sonnet solved every part in all 10 runs, with the hook and without it, so I do not recommend the hook.

An agent that stops too early costs me more than a slow one, because I find out only when I look at the screen again. In about five weeks I had to wake an agent 135 times after it had really ended its turn: 84 times with a bare one-word "continue", 36 times with a short order like "done, continue" and 15 times with a longer message asking why it had stopped.

Before I typed, the agent had sat finished for a median of 4.7 minutes.

When an agent may stop: **An agent stops only when the job is done or the next decision is mine.** Everything else is a reason to keep working. The most common wrong stop is waiting for a result.

### Of the 104 unplanned stops among the 135 times I had to wake the agent, 43 came while it waited for a result (31 October to 7 December)

- It ended its turn while waiting for a merge into the main branch, a helper or a long run: 43
- It ended on a report that listed parts it had not built: 27
- It ended on a question or an offer: 21
- It had asked me to say continue, a planned stop: 20
- It waited for something only I could do, like freeing memory: 11
- Something else: 8
- It ended on a list of file links: 5

Counted by hand from what the agent had written just before my message. The rules below refer to the 104 stops that were neither planned nor waiting for me.

## Rules for your agent

*Paste into CLAUDE.md or AGENTS.md.*

Claude Code reads CLAUDE.md and Codex reads AGENTS.md at the start of every session. Paste the rules into the file your agent reads.

1. **Check on jobs that won't notify you when they finish.** *Evidence: Observed.* You may end your turn to wait for something that reports back and wakes you, such as a background command, a timer or a helper agent. If nothing will report back, for example a run in another window or a file that nobody announces, check it yourself with one check per tool call and never in a sleep loop. Or start the command with `run_in_background` or follow it with the Monitor tool, so that it reports back. Report only after you have read the result.

   Why: Of the 104 unplanned stops, 43 happened while the agent waited for a result, mostly a merge of finished work into the main branch. Nothing woke the agent, so the job sat idle for a median of 10 minutes before I noticed, and in 8 of the 43 cases for over 30 minutes.

2. **List each part of the job in a checklist file and tick it off.** *Evidence: Observed.* Finish only when every part is ticked, and read the list once more before you say you are done.

   Why: Of the 301 stops with open items that my stop hook, which runs each time the agent ends its turn, logged in one week, 203 were stops despite a checklist with unticked items, and in 53 the agent's own plan had unfinished steps. So a checklist alone did not prevent stops. That a list in a file survives a long conversation better than a plain intention is an assumption, and it helps only while the list belongs to the job at hand.

3. **Do the routine next step instead of offering it.** *Evidence: Observed.* Ask only when the step is a matter of my taste, cannot be undone, or is not your work.

   Why: 21 of the 104 stops ended on a question or an offer, for example whether the agent should run the next check. When the step is routine, the question only makes me type a yes.

4. **End with the result and name what is still open and why.** *Evidence: Observed.* Do not stop on a report that lists parts you could still build.

   Why: 27 of the 104 stops ended on a report with parts left unbuilt. A report that sounds finished makes me believe the job is done, so I find the open part late.

These four rules cost about 163 tokens on every request (652 characters as downloaded).

## Habits for you

*An agent cannot do these.*

1. **Mark the stops you want.** *Evidence: Observed.* Where you want a human gate, write the rule so that the agent says in plain words that it is waiting for you, for example "say continue".

   Why: 20 of my 135 wake-ups were planned stops. Without a marker I could not tell a planned gate from a stop that cost me time, so I had to read each one.

## Does the stop hook help in a controlled test?

On 11 December I tried to test the stop hook the way I tested the rules of Case #003 on finishing sessions cleanly. Sonnet 5.5 got small invented repositories, each with a to-do file and a list of changes to make, once without a hook and once with a stop hook.

My hook blocked the end of a turn while the to-do file had an unticked line or the last message named open work, and it gave up after 3 blocks. Tests that the agent could not see counted how many of the parts each run had solved.

I made the tasks harder twice, so there are three versions, with 4, 6 and 14 parts. In total that came to 10 runs.

| Version of the tasks | Without hook | With hook |
| --- | --- | --- |
| 4 parts | 1 of 1 solved everything | 1 of 1 solved everything |
| 6 parts | 1 of 1 solved everything | 3 of 3 solved everything |
| 14 parts | 2 of 2 solved everything | 2 of 2 solved everything |

Every run solved every part, with the hook and without it, so this test cannot show an effect. The hook blocked once, in a run that had already solved all 6 parts: its closing report held a phrase that my hook reads as open work, so the agent had to go on for 3 more rounds.

The hook log points the same way. From 1 to 7 December my hook blocked a stop 331 times. The agent kept working after 175 of them (53 %) and stopped again at once after 156.

In 43 of the 175 (13 % of all blocks) the open items did not come back at a later block, and I counted these blocks as closed.

Even with the hook, stops with open items got through, 43 of them after the hook had used up its blocks. A hook cannot decide whether the job is really done, so I do not recommend a stop hook here.

## Run both scripts on your own logs

Save the scripts in one folder and run them there with Node.js 18 or later. Both only read your local Claude Code logs. Replace the dates with a period that has already ended so active sessions do not look like stops.

[count-wakeups.mjs](https://jakobchristensen.com/case-files/the-silence-of-the-agent/count-wakeups.mjs) counts one-word messages such as “continue” or “weiter” after the agent stopped.

```sh
node count-wakeups.mjs --from 2026-12-01 --to 2026-12-07
```

[count-silent-stops.mjs](https://jakobchristensen.com/case-files/the-silence-of-the-agent/count-silent-stops.mjs) counts sessions that ended with open tasks and no further reply from you. It needs the task lists recorded by the Claude desktop app.

```sh
node count-silent-stops.mjs --from 2026-12-01 --to 2026-12-07
```

## How the numbers were measured

### Measurements

| What | Value | Where it comes from |
| --- | --- | --- |
| Stops in the hook log | 301 in 169 sessions, 1 to 7 December | the hook's log file |
| Messages I typed | 11,100, 31 October to 7 December | the session files, counted every message without system blocks and helper sessions, as `count-wakeups.mjs` does. [Case #010](https://jakobchristensen.com/case-files/the-correction-always-rings-twice/) counts 9,979 for the same days from a local copy, and I did not reconcile the two counts |
| One-word "continue" after the agent had ended its turn | 126 | the session files |
| Of those, sent within 2 seconds of the end, so probably typed while it worked | 18 | the time stamps in the session files |
| Of those, sent after an app restart or into a session that had been silent for a week, and not after a stop | 22 | the session files |
| One-word wake-ups that count | 86 (the 135 sorted texts hold 84 of them, and the other 2 are in a 780 MB session file that my first count skipped) | the same session files, and the script [count-wakeups.mjs](https://jakobchristensen.com/case-files/the-silence-of-the-agent/count-wakeups.mjs) prints 86 |
| Short "continue" orders with a few more words | 36 | the session files, read by hand |
| Longer messages about the stop | 15 of 66 that a word filter found | the session files, read by hand |
| One-word messages delivered while the agent was still working | 10 | the session files |
| Sorted by reason | 43 waiting, 27 report with remainder, 21 question or offer, 20 planned, 11 waiting for me, 8 other, 5 file links | read by hand by me, checked by two helper agents (see Method and limitations) |
| Idle time until I typed | 86.3 hours in total, median 4.7 minutes, 55 of the wake-ups came within 2 minutes and 28 after more than 30 minutes. Without the 3 overnight gaps of over 8 hours the median is 4.5 minutes | the time stamps in the session files |
| Controlled test of the stop hook | 10 runs, 1.37 dollars: all 10 solved every part, 1 wrong block by the hook | the test runs of 11 December, hidden tests |
| Silent stops: sessions whose last agent turn left a task list with open steps, with no message from me after it | 98 of 3,285 sessions (3.0 %), 5.3 % of the 1,852 sessions with a task list. In a hand check of 20 drawn at random from my first count of 101, 9 had real work left open | the session files, and the script [count-silent-stops.mjs](https://jakobchristensen.com/case-files/the-silence-of-the-agent/count-silent-stops.mjs) prints the counts. The script works only for sessions of the Claude desktop app, because it reads the task list that app keeps |

### Counting trap: one-word messages alone give the wrong number

A message typed while the agent works is not a wake-up: it waits in line and is delivered at the next step. Bare one-word messages alone also miss wake-ups, and I reached 135 only after I also counted the messages that the app had prefixed with a note of its own.

### Method and limitations

- The numbers under Why show the problem, not whether a rule fixed it.
- A wake-up is a message I typed right after the agent had ended its turn, which the session file marks on the agent's last reply.
- The hook log counts the stops with open items that the hook let through, not every early stop. It starts on 1 December, so there is no before and after for it.
- The 331 blocks are a different set from the 301 logged stops: a block is the hook refusing to let the agent stop, found in the session files. A block counts as closed when the agent made at least one tool call afterwards and its open items did not come back, and as stopped at once when the agent made no tool call afterwards. A closed block does not prove the job was finished.
- I read 20 checklist stops drawn at random from the log. In 16 of the 20 the line named open work. In 4 it carried one list from another session that was copied into 64 of the 217 checklist lines of those days, so that list inflates the 203.
- The Claude Code documentation, checked on 2026-12-11, does not say in so many words that a finished background command wakes the agent. That part of rule 1 rests on what I saw in my own sessions.
- Longer messages were found with a word filter, so a wake-up worded differently is not counted, and neither is a stop I never noticed.
- Two helper agents sorted the same 135 texts without seeing my labels. Cohen's kappa, which is agreement beyond what chance would give (1 is perfect, 0 is chance), was 0.79 between the two helpers and 0.64 and 0.63 between each helper and my labels. I re-read 10 of the 26 texts where both helpers agreed against my label, and the helpers were right in 7 of them, so some of my groups are probably a little off. I did not recount the groups.
- The script counts a silent stop when a session ends on an agent reply and the agent's last task list still has an open step without a closing call. My first count found 101, and the published script finds 98 in the same 3,285 sessions. Of the 20 I read, in 11 the work was finished, committed or reported done and only the list was not ticked off. With 9 of 20 the true share of real early stops lies between about 26 % and 66 % (Wilson interval), roughly 25 to 65 of the 98. The count does not see an agent that stopped early without a task list.
- The stop-hook test used invented repositories and one model, Sonnet 5.5. I changed the tasks twice after every run solved every part, so the 10 runs are try-outs and not a planned comparison, and my hook is one possible version. A small invented repository does not recreate long real sessions with background runs, questions and several jobs at once.

## Sources

- My own files: the log of my stop hook, the copy of the messages I typed and the session files of my agent, read-only

2026-12-11: Shortened twice, no rule or test result removed.
