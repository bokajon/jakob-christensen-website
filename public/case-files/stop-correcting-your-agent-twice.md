# 4 Rules + 3 Habits to stop correcting your agent twice

Jakob Christensen · 2026-12-07

I kept giving my agents the same correction, and some of them I gave again and again for weeks. I looked up three of them in my own messages, and these 4 rules for your agents and 3 habits for you are what I would set up so that a correction only has to be given once.

**Relevant skills:** [/now-and-then](https://jakobchristensen.com/skills/now-and-then/), [/fresh](https://jakobchristensen.com/skills/fresh/)

A correction I have to give a second time costs me more than the first one, because by then I had already believed the problem was solved. I searched my own messages of five weeks for three corrections that I knew I had given more than once. The first one, that the agent must hand me a link I can click whenever it points me at a result, I gave five times in 17 days. The second one, that the agent should publish finished work without asking, shows up as 36 one-line answers that only said yes. The third one, that a line of text should not break early, I gave three times in ten days.

Rule of thumb: **A correction is finished only when the agent cannot forget it.** Write it as its own short rule, say when it applies, and let a script check it where a script can.

### How often I gave each correction, 31 October to 7 December

- Publish finished work without asking, one-line answers that only said yes: 39
- Give me a link I can click when you point me at a result: 5
- Do not break lines of text early: 3

Counted in a local copy of the messages I typed. The five link messages and the three line-break messages were read one by one, the 39 yes answers were found by their wording. How this was counted is at the end of the page.

### Link corrections before and after the rule, 10 November to 7 December

- From my first link message to the rule, 10 to 27 November: 5
- In the ten days after the rule, 28 November to 7 December: 0

Five messages came before the rule was written into the file. In the ten days after it and the checks that followed, I found none.



## Rules for your agent (paste into CLAUDE.md or AGENTS.md)

Claude Code reads CLAUDE.md and Codex reads AGENTS.md at the start of every session. Paste the rules into the file your agent reads.

1. **When your human corrects you, write the correction into the rules file in the same turn.** Write it as its own short rule that says what you do and when, and do not wait for the second time.

   Why: I gave the correction about links five times between 10 and 27 November, and the version of the rule that held was written only at the end of that stretch. In the ten days after it, I found no further message of that kind.

2. **Put every rule in its own line and start it with the moment it applies.** Name the moment by what you do, for example "whenever you name a file", not by what you were told to do.

   Why: The old rule about links sat inside the longest line of my file and applied only when the agent was told to point me at something. A result list with a folder path and bare file names never matched that, so the rule never fired. Its own line with the trigger "you name a file" fixed it.

3. **Where a script can check the rule, add a check that runs when you finish.** A rule says what to do and a check notices when you did not, so give a rule a check whenever the break is visible in the text.

   Why: The link rule had nothing that enforced it, which is why I had to repeat it. After a check that reads the last message and looks for file names without a link, I found no new link correction in ten days. I cannot show that the check was the cause.

4. **Look up a permission that was already given before you ask for it again.** Write a permission that applies every time as a standing one, name the exact action, and ask only for what it does not cover.

   Why: 36 times before 1 December my only message to an agent was a yes to push or deploy, in 33 sessions, 10 of them on one day. Each time I had already given the same answer in another session.

Every line in a rules file is read on every request. The four rules above are 762 characters, which is about 191 tokens.

## Habits for you (an agent cannot do these)

1. **Say a correction so that it fits in a rule.** Name the thing, the moment it applies and what should happen, for example "when you point me at a result, give me the link".

   Why: A correction like "remember this" has no moment in it, so there is nothing for the agent or for me to put into a file. The ones that held were the ones where I could write the moment and the action as one sentence.

2. **When the same correction comes a second time, ask why the agent missed it.** Ask the agent to find where the rule is, what triggers it and why that did not fire, before you ask it to try harder.

   Why: After my fifth message about links I asked exactly that, and the answer was a rule hidden in a long line with a narrow trigger. Asking the agent to remember it better had not worked in the four messages before.

3. **Count your repeats once a month.** Search your own messages for the words you use when you repeat yourself, and list the corrections that appear three or more times.

   Why: I would not have trusted the numbers from memory. My own note says I gave the line-break correction more than five times, and the copy of my messages shows three, so I would have fixed the wrong thing first.

## Claims checked

Here are three statements about repeated corrections, and what I found for each.

| Claim | What I found |
| --- | --- |
| "If you say it once, the agent will remember." | Not in my data. The link correction took five messages, and the rule that existed already did not fire, because its trigger was too narrow. |
| "A rule in the file is enough." | Not when it sits inside a long line with a narrow trigger. The same rule as its own line, with a check, was followed in the ten days after. |
| "A permission given once is given for good." | Only if it is written down as a standing one. Before I wrote it down I typed a yes 36 times, and I typed three more in the week after, so I cannot say that the written rule removed every one. |

## How the numbers were measured

### Summary

- I searched a copy of the messages I typed from 31 October to 7 December for three corrections I knew I had repeated. I read the matches one by one for the link and the line break, matched the short yes answers by their wording, and took the dates of each rule and check from my rule notes and from the check files.

### Measurements

| What | Value | Where it comes from |
| --- | --- | --- |
| Messages I typed | 9,843, 31 October to 7 December | a local copy of the messages I typed |
| Link corrections | 5, between 10 and 27 November | read one by one |
| Link corrections in the 10 days after the rule | 0 | the same search over 28 November to 7 December |
| One-line yes answers to push, deploy or publish | 39 in 36 sessions, 36 before 1 December and 3 after | found by their wording, not read in context |
| Line-break corrections | 3, on 26 November and twice on 6 December | read one by one |

### Counting trap: my own note was bigger than the log

My rules file says that I gave the line-break correction more than five times, but the copy of my messages holds three. I trust the copy, because I could read each of its three. The others may have been spoken, or typed somewhere the copy does not reach.

### Method and limitations

- A search finds only the wording I searched for, so a correction in other words is not counted and the numbers are a floor.
- The 39 yes answers were found by their wording and not read in context, so a few may answer another question, and I cannot say that each one was avoidable.
- The days of the rules and checks come from my notes and file dates, not from a log of when each one was active.
- I did not show that a rule or a check caused a drop. Ten quiet days are a short stretch, and the yes answers per 100 messages hardly changed (0.41 before 1 December, 0.31 after).
- One person, one machine.

## Sources

- My own files: the copy of the messages I typed, my rule notes and the check files, read-only
