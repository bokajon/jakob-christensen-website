# 4 Rules + 3 Habits to keep an agent from stopping too early

Jakob Christensen · 2026-12-07

My agents kept ending a job with work still left, and I kept typing a one-word message to get them going again. I counted how often that happened and what the agent had said just before, and these 4 rules for your agents and 3 habits for you are what I would set up first.

**Relevant skills:** [/am-i-done](https://jakobchristensen.com/skills/am-i-done/), [/fresh](https://jakobchristensen.com/skills/fresh/), [/strays](https://jakobchristensen.com/skills/strays/)

An agent that stops too early costs me more than a slow one, because I find out only when I look at the screen again. In about five weeks I typed a bare one-word "continue" message 95 times. In 51 of those cases the agent was still working and the message just waited in line. In the other 44 the agent had really ended its turn and I had to wake it, so I read what it had written before each of those 44 and sorted them by reason.

Rule of thumb: **An agent stops only when the job is done or only I can decide.** Everything else is a reason to keep working, and a stop that waits for a result is the most common one.

### Why the agent stopped, the 44 times I had to wake it (31 October to 7 December)

- It ended its turn while waiting for an integration, a helper or a long run: 15
- It ended on a question or an offer: 10
- It ended on a report that listed parts it had not built: 9
- It had asked me to say continue, a planned stop: 7
- It ended on a list of file links and I continued the next day: 3

Counted by hand from what the agent had written just before my message. How this was sorted is at the end of the page.

### Stops that my stop hook let through in one week, 1 to 7 December (301 stops)

- A background run was still going: 163
- Waiting for me or for another session: 57
- The hook had already blocked twice: 43
- A note I wrote by hand: 21
- Away mode: 17

Every one of these 301 stops still had something open. The hook lets a stop through in these cases, so this is not a count of every early stop.



## Rules for your agent (paste into CLAUDE.md or AGENTS.md)

Claude Code reads CLAUDE.md and Codex reads AGENTS.md at the start of every session. Paste the rules into the file your agent reads.

1. **Never end your turn while something you started is still running.** Wait for the result with short checks or with a watcher that wakes you, and report only after you have read the result.

   Why: Of the 37 times I had to wake an agent that had stopped on its own, 15 were stops while it waited for a result, mostly an integration into the main branch. In the log of my stop hook, 163 of 301 stops in one week (54 %) had a background run still going. The agent had nothing that woke it, so the job sat idle for a median of 8 minutes before I noticed, and in 8 cases for more than 30 minutes.

2. **At the start of a job with several parts, write the parts into a checklist file and tick them off.** Finish only when every part is ticked, and read the list once more before you say you are done.

   Why: In 203 of the 301 logged stops a checklist still had unticked items, and in 53 the agent's own plan had unfinished steps. A list in a file survives a long conversation, a plain intention does not.

3. **Do the routine next step instead of offering it.** Ask only when the step is a matter of my taste, cannot be undone, or is not your work.

   Why: 10 of the 37 stops ended on a question or an offer, for example whether the agent should run the next check. When the step is routine, the question only made me type a message to say yes.

4. **End with the result and name what is still open and why.** Do not stop on a report that lists parts you could still build.

   Why: 9 of the 37 stops ended on a report with parts left unbuilt. A report that sounds finished makes me believe the job is done, so I find the open part late.

Every line in a rules file is read on every request. The four rules above are 634 characters, which is about 159 tokens.

## Habits for you (an agent cannot do these)

1. **Mark the stops you want.** Where you want a human gate, write the rule so that the agent says in plain words that it is waiting for you, for example "say continue".

   Why: 7 of my 44 wake-ups were planned stops. Without a marker I could not tell a planned gate from a stop that cost me time, and my own count came out too high until I read each one.

2. **Use a stop hook as a safety net, not as the cure.** A hook that blocks the end of a turn while a checklist has open items catches the careless stops. Keep a cap on how often it may block, so that it cannot loop.

   Why: Even with my hook, 301 stops with open items got through in one week, and in 43 of them the hook had already used up its blocks. It catches the careless stops, but it cannot decide whether the job is really done.

3. **Count your own wake-up messages once a week.** Count only the ones you typed after the agent had really stopped, so you can see whether a new rule helps.

   Why: Per 100 of my messages the count was 0.16 until 12 November, 1.72 from 13 to 15 November, 0.28 until the end of November and 1.14 in the first week of December. It followed how much parallel integration work I had, so I cannot say that the new rules lowered it.

## Claims checked

Here are three statements about early stops, and what I found for each.

| Claim | What I found |
| --- | --- |
| "A hook that blocks stopping fixes early stopping." | Not on its own. The log of my hook starts on 1 December, and the wake-ups per 100 messages in the first week of December (1.14) were higher than in the second half of November (0.28). |
| "Agents stop because they are lazy." | In my data most stops have a cause I can name: waiting for a result, a question, a report with a remainder. The agent ended a turn, it did not refuse to work. |
| "Typing continue while the agent works wakes it." | It does not need to be woken then. 51 of my 95 one-word messages were typed while the agent was still working, and they were delivered at its next step. |

## How the numbers were measured

### Summary

- I read the log of my stop hook and my own messages from 31 October to 7 December, and for each one-word wake-up message I checked in the session file whether the agent had really ended its turn. The 44 messages that came after a real stop I sorted by hand into five groups.

### Measurements

| What | Value | Where it comes from |
| --- | --- | --- |
| Stops in the hook log | 301 in 169 sessions, 1 to 7 December | the hook's log file |
| Messages I typed | 9,843, 31 October to 7 December | a local copy of the messages I typed |
| Messages that were only a one-word "continue" | 95 | the same copy |
| Agent had ended its turn when I typed | 44 | the moment the message was queued, in the session file |
| Agent was still working | 51 | the same session files |
| Sorted by reason | 15 waiting, 10 question or offer, 9 report with remainder, 7 planned, 3 file links | read by hand, one reader |
| Idle time until I typed | median 8 minutes, 13 within 2 minutes, 8 over 30 minutes | the time stamps in the session file |

### Counting trap: most one-word messages did not wake anything

A message typed while the agent works is not a wake-up, it waits in line and is delivered at the next step. A count of all one-word messages gives 95, the real wake-ups are 44. My first count of the hook log was also wrong, because the file has Windows line endings, and I redid it.

### Method and limitations

- The hook log counts the stops with open items that the hook let through, not every early stop. It starts on 1 December, so there is no before and after for it.
- Only messages that consisted of one word were counted, so a "continue" with extra words is not in the numbers. A stop that I never noticed is not counted either.
- I sorted the 44 stops by hand, as one reader, so another reader could draw the lines between question, offer and report differently.
- The rates per 100 messages follow how much parallel integration work I had in each period. They show that the count moves, not why it moved.
- One person, one machine.

## Sources

- My own files: the log of my stop hook, the copy of the messages I typed and the session files of my agent, read-only
