# 4 Rules + 3 Habits to stop correcting your agent twice

Jakob Christensen · 2026-12-07

I kept giving my agents the same correction, and some of them I gave again and again for weeks. I looked up three of them in my own messages, and these 4 rules for your agents and 3 habits for you are what I would set up so that a correction only has to be given once.

**Relevant skills:** [/now-and-then](https://jakobchristensen.com/skills/now-and-then/), [/fresh](https://jakobchristensen.com/skills/fresh/)

A correction I have to give a second time costs me more than the first one, because by then I had already believed the problem was solved. I searched my own messages of five weeks for three corrections that I knew I had given more than once. The first one, that the agent must hand me a link I can click whenever it points me at a result, I gave eight times between 10 and 27 November. The second one, that the agent should publish finished work without asking, shows up as at least 46 one-line answers that only said yes. The third one, that a line of text should not break early, I gave six times between 25 November and 6 December.

Rule of thumb: **A correction is finished only when the agent cannot forget it.** Write it as its own short rule, say when it applies, and let a script check it where a script can.

### How often I gave each correction, 31 October to 7 December

- Publish finished work without asking, one-line answers that only said yes: at least 46
- Give me a link I can click when you point me at a result: 11 (8 before 28 November, 3 after)
- Do not break lines of text early: 6

Counted in a local copy of the messages I typed, plus 1,548 messages that the copy had left out and that I recovered from the logs of my sessions. The link messages and the line-break messages were read one by one, the yes answers were found by their wording. How this was counted is at the end of the page.

### My link corrections per 100 messages

- 10 to 27 November, before the rule as its own line: 0.15 (8 in 5,310 messages)
- 28 November to 7 December, after the rule and the first check: 0.14 (3 in 2,179 messages)
- 2 December 22:40 to 7 December, after the last gap in the check was closed: 0 (0 in 903 messages)

The rate hardly changed after the rule, and each of the three corrections after it was about a kind of link the check did not look at yet. At the old rate I would have expected 1.4 corrections in the last 903 messages. Zero happens by chance in about one case in four, so it is a hint and no proof.

### Replies in which the agent named a file without a link

- 10 to 26 November, before the rule and the check: 25.6% (1,931 of 7,557 replies)
- 27 November to 7 December, with the rule as its own line and the check: 13.0% (845 of 6,520 replies)

The same check, run afterwards over every reply with which an agent ended a turn, in the wording the agent wrote first. In the same stretch the check itself stopped 669 replies that named a file without a link, out of 8,018 turns (8.3%). Each of them is a correction I would otherwise have had to notice myself.

## Rules for your agent (paste into CLAUDE.md or AGENTS.md)

Claude Code reads CLAUDE.md and Codex reads AGENTS.md at the start of every session. Paste the rules into the file your agent reads.

1. **When your human corrects you, write the correction into the rules file in the same turn.** Write it as its own short rule that says what you do and when, and do not wait for the second time.

   Why: I gave the correction about links eight times between 10 and 27 November, and the version of the rule that held was written only at the end of that stretch. Waiting for the second time cost me eight messages, and three more followed in the next ten days, each about a kind of link the check did not cover yet.

2. **Put every rule in its own line and start it with the moment it applies.** Name the moment by what you do, for example "whenever you name a file", not by what you were told to do.

   Why: The old rule about links sat inside the longest line of my file and applied only when the agent was told to point me at something. A result list with a folder path and bare file names never matched that, so the rule never fired. Its own line with the trigger "you name a file" fixed it.

3. **Where a script can check the rule, add a check that runs when you finish.** A rule says what to do and a check notices when you did not, so give a rule a check whenever the break is visible in the text.

   Why: The link rule had nothing that enforced it, which is why I had to repeat it. Before the rule as its own line and the check, 25.6% of the replies with which agents ended a turn named a file without a link, and with both it was 13.0%, so the rule roughly halved the misses, but the agent still forgot it in about one reply in eight. In the same stretch the check stopped 669 replies that would have reached me without a link. What I cannot show is that the check alone caused the halving, because the rule and the check arrived together and the work was not the same in both stretches.

4. **Look up a permission that was already given before you ask for it again.** Write a permission that applies every time as a standing one, name the exact action, and ask only for what it does not cover.

   Why: 36 times before 1 December my only message to an agent was a yes to push or deploy, in 33 sessions, 10 of them on one day, and the messages I recovered from the logs of my sessions add at least 7 more of the same kind, 6 before 1 December and 1 after. Each time I had already given the same answer in another session.

Every line in a rules file is read on every request. The four rules above are 762 characters, which is about 191 tokens.

## Habits for you (an agent cannot do these)

1. **Say a correction so that it fits in a rule.** Name the thing, the moment it applies and what should happen, for example "when you point me at a result, give me the link".

   Why: A correction like "remember this" has no moment in it, so there is nothing for the agent or for me to put into a file. The ones that held were the ones where I could write the moment and the action as one sentence.

2. **When the same correction comes a second time, ask why the agent missed it.** Ask the agent to find where the rule is, what triggers it and why that did not fire, before you ask it to try harder.

   Why: After my eighth message about links I asked exactly that, and the answer was a rule hidden in a long line with a narrow trigger. Asking the agent to remember it better had not worked in the seven messages before.

3. **Count your repeats once a month.** Search your own messages for the words you use when you repeat yourself, and list the corrections that appear three or more times.

   Why: Check the tool you count with, not only the numbers. My own note said I gave the line-break correction more than five separate times, and the copy of my messages showed three, so I trusted the copy. The note was right: the copy had left out every message that the app had put a notice in front of, and with those recovered the count is six.

## Claims checked

Here are three statements about repeated corrections, and what I found for each.

| Claim | What I found |
| --- | --- |
| "If you say it once, the agent will remember." | Not in my data. The link correction took eight messages, and the rule that existed already did not fire, because its trigger was too narrow. |
| "A rule in the file is enough." | No. With the rule as its own line and a check, 13.0% of the agents' replies still named a file without a link, against 25.6% before, so the rule roughly halved the misses and the agent still forgot it in about one reply in eight. The check stopped 669 of those replies before they reached me. |
| "A permission given once is given for good." | Only if it is written down as a standing one. Before I wrote it down I typed a yes at least 42 times, and I typed at least four more after 1 December, so I cannot say that the written rule removed every one. |

## How the numbers were measured

### Summary

- I searched my messages from 31 October to 7 December for three corrections I knew I had repeated, and read the link and line-break matches one by one. For the link correction I also ran the same check that now stops the agent, afterwards, over every reply with which an agent ended a turn, to see what the agent did and not only what I said.

### Measurements

| What | Value | Where it comes from |
| --- | --- | --- |
| Messages I typed | 9,979, 31 October to 7 December (8,431 from the copy plus 1,548 recovered, so 15.5% were missing from the copy) | the local copy, and the messages recovered from the session logs |
| My link corrections, before | 8 in 5,310 messages (0.15 per 100), on 10, 20, 24 (twice), 25 and 27 (three times) November | read one by one |
| My link corrections, after | 3 in 2,179 messages (0.14 per 100), on 28 November and twice on 2 December | read one by one |
| My link corrections since the last gap was closed | 0 in 903 messages, 2 December 22:40 to 7 December (1.4 expected at the old rate) | read one by one |
| Agent replies that named a file without a link, 10 to 26 November | 25.6% (1,931 of 7,557) | the same check, run afterwards over every reply that ended a turn in the main sessions, in the wording written first |
| Agent replies that named a file without a link, 27 November to 7 December | 13.0% (845 of 6,520), daily values from 7.1% to 11.9% on 30 November to 3 December and 16.2% to 22.2% on 4 to 7 December | the same check, run afterwards |
| Replies the check stopped, 27 November to 7 December | 669 for files without a link in 8,018 turns (8.3%), 759 (9.5%) with chat links, web addresses and page addresses | the entries the check wrote to the session logs |
| One-line yes answers to push, deploy or publish | at least 46: 39 counted in the copy (36 before 1 December, 3 after) plus at least 7 in the recovered messages (6 before, 1 after) | found by their wording, not read in context |
| Line-break corrections | 6: 25 November, 26 November and four times on 6 December | read one by one |

### Counting trap: check the tool you count with

My rules file said that I gave the line-break correction more than five separate times, and the copy of my messages showed three, so I trusted the copy. That was wrong. The copy had left out every message that the app had put a notice in front of, which was 15.5% of all my messages. After I recovered them from the session logs the line-break count is six, and the link count went from five to eight. A count is only as good as the tool that makes it, so test the tool against a second source before you trust the number.

### Method and limitations

- A search finds only the wording I searched for, so a correction in other words is not counted and the numbers are a floor.
- The yes answers were found by their wording and not read in context, so a few may answer another question, and I cannot say that each one was avoidable. I do not give a rate per 100 messages for them, because the 39 come from the incomplete copy.
- The check run afterwards counts every file name with an extension, even when the file does not exist, so it counts somewhat too much, in both stretches alike.
- The two stretches differ in length and in the work I did, and the daily values moved: the share was lowest on 30 November to 3 December and went up again from 4 December. I did not check why.
- Zero link corrections in 903 messages happens by chance in about one case in four if the old rate still held, so it is a hint and no proof. Over the whole of 28 November to 7 December the rate hardly changed (0.15 before, 0.14 after).
- The days of the rules and checks come from my notes and file dates, not from a log of when each one was active. I did not show that the rule or the check alone caused the drop in the agents' misses.
- One person, one machine.

## Sources

- My own files: the copy of the messages I typed, the session logs, my rule notes and the check files, read-only
