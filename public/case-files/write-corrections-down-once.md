# 7 Rules + 5 Habits to write each correction down once and keep your rules file short

Jakob Christensen · 2026-12-07

My setup: one person on Windows 10, about 40 to 100 Claude Code sessions a day, working alone, with changes going straight onto the main branch without a review.

Measured 31 October to 7 December 2026 with Claude Sonnet 5 in Claude Code.

I gave my agents the same correction again and again, and when I wrote each one into my rules file, the file grew until I had trimmed it four times in nine days. These 7 rules for your agents and 5 habits for you are what I would set up so that a correction is written down once, stays one short line, and the rules file stays short without losing a rule.

**Relevant skills:** [/now-and-then](https://jakobchristensen.com/skills/now-and-then/), [/fresh](https://jakobchristensen.com/skills/fresh/), [/nothing-lost](https://jakobchristensen.com/skills/nothing-lost/)

A correction I have to give a second time costs me more than the first one, because by then I had already believed the problem was solved. I searched my own messages of five weeks for three corrections that I knew I had given more than once. The first one, that the agent must hand me a link I can click whenever it points me at a result, I gave eight times between 10 and 27 November. The second one, that the agent should publish finished work without asking, shows up as at least 46 one-line answers that only said yes. The third one, that a line of text should not break early, I gave six times between 25 November and 6 December.

Writing each of them into my rules file was the obvious answer, and it has a cost of its own. The agent reads the whole file at the start of every session, so every rule is paid for on every request. My global file went from 8.3 KB on 7 November to 29.0 KB on 29 November, and I trimmed it that day to 21.5 KB. Four days later it was 26.5 KB again. I trimmed it twice more, on 3 and 6 December, and on 7 December it stood at 28.0 KB, about 1 KB under the size it had before the first trim. A fourth trim later that day brought it to 23.5 KB, about 5 KB under the size before the first trim. The file for this website grew from 0.5 KB to 14.1 KB in two weeks and was never trimmed at all.

So the two halves belong together as one loop. When the same correction comes a second time, the agent writes it as one short line into the rules file. The date, the incident and the reasoning go into a second file that is read only when needed, and a script checks the rule where it can. When the file crosses a size I decided on in advance, I trim it with a backup and a line-by-line check that nothing got lost, and the next correction starts the loop again.

Rule of thumb: **Write a correction down the second time, as one short line.** Keep its story in a second file, add a check where a script can, and trim at a size set in advance.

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

### Size of my global rules file in tokens, 7 November to 7 December

- 7 Nov: 2,673 tokens (8.3 KB)
- 13 Nov: 3,826 tokens (11.8 KB)
- 29 Nov, before the first trim: 9,437 tokens (29.0 KB)
- 29 Nov, after the trim: 7,207 tokens (21.5 KB)
- 2 Dec: 8,812 tokens (26.5 KB)
- 3 Dec, before the second trim: 9,820 tokens (29.7 KB)
- 6 Dec, before the third trim: 9,175 tokens (27.6 KB)
- 7 Dec, before the fourth trim: 9,221 tokens (28.0 KB)
- 7 Dec, after the fourth trim: 7,817 tokens (23.5 KB)

Tokens were counted with Claude Sonnet 5, and the size in kilobytes is in brackets. Other models count differently, and Codex does too. The text comes from saved copies of the file and from the times an agent wrote the whole file. The sizes right after the second and third trim were not saved. How this was measured is at the end of the page.

### Size of the rules file of this website in tokens, 23 November to 7 December

- 23 Nov: 207 tokens (0.5 KB)
- 28 Nov: 831 tokens (2.3 KB)
- 1 Dec: 1,336 tokens (3.8 KB)
- 3 Dec: 2,355 tokens (6.8 KB)
- 6 Dec: 4,694 tokens (13.1 KB)
- 7 Dec: 5,062 tokens (14.1 KB)

Tokens counted the same way, from the version history of the file, last state of each day. It had 43 changes in these two weeks and one of them made it smaller, by 0.4 KB.

## Rules for your agent (paste into CLAUDE.md or AGENTS.md)

Claude Code reads CLAUDE.md and Codex reads AGENTS.md at the start of every session. Paste the rules into the file your agent reads.

1. **When your human gives you the same correction a second time, write it into the rules file in that turn.** Write it as one short line that says what you do and when. First search the file for a line that already covers the topic, and sharpen that line if its trigger fits the moment.

   Why: I gave the correction about links eight times between 10 and 27 November, and the version of the rule that held was written only at the end of that stretch. The old rule sat inside the longest line of my file and never matched the moment, so it never fired. Three more corrections followed in the next ten days, each about a kind of link the check did not cover yet. The number of rule lines in my file barely moved, from 52 on 2 December to 55 on 7 December, before the fourth trim, but the file got 1.4 KB bigger in the same days, because the lines I already had got longer. That is why a line that covers the topic is sharpened and not added to.

2. **Do not turn every correction into a rule.** A correction stays out of the rules file when it is about one task or one file, when it is a taste that may change next week, or when an existing line already covers it, so you sharpen that line. A permission that applies every time is the exception and becomes a standing line at once (rule 5).

   Why: Writing everything down is how my global file went from 8.3 KB on 7 November to 29.0 KB on 29 November. Of the 85 edits to it in that month, 79 made it longer, by 17.6 KB together. Claude Sonnet 5 labelled 29 of them as following a correction after a mistake of the agent, 20 as a request from me and 36 as unclear. I did not count how many of my corrections would have stayed out under this rule, so it is the rule I would set and not one I tested.

3. **Start every rule with the moment it applies.** Name the moment by what you do, for example "whenever you name a file", not by what you were told to do.

   Why: The old rule about links sat inside the longest line of my file and applied only when the agent was told to point me at something. A result list with a folder path and bare file names never matched that, so the rule never fired. Its own line with the trigger "you name a file" fixed it.

   Effect measured: together with rule 4, 25.6% of the replies with which agents ended a turn named a file without a link before the rule as its own line and the check, and 13.0% with both. The line and the check arrived together, so I cannot say how much of the drop is the trigger.

4. **Where a script can check the rule, add a check that runs when you finish.** A rule says what to do and a check notices when you did not, so give a rule a check whenever the break is visible in the text.

   Why: The link rule had nothing that enforced it, which is why I had to repeat it. Before the rule as its own line and the check, 25.6% of the replies with which agents ended a turn named a file without a link, and with both it was 13.0%, so the rule roughly halved the misses, but the agent still forgot it in about one reply in eight. In the same stretch the check stopped 669 replies that would have reached me without a link. What I cannot show is that the check alone caused the halving, because the rule and the check arrived together and the work was not the same in both stretches.

   Effect measured: 25.6% of the replies with which agents ended a turn named a file without a link before the rule as its own line and the check, and 13.0% with both, and the check stopped 669 replies that would have reached me without a link. The rule and the check arrived together and the work was not the same in both stretches, so the check alone is not shown to have caused the drop.

5. **Look up a permission that was already given before you ask for it again.** Write a permission that applies every time as a standing one, name the exact action, and ask only for what it does not cover.

   Why: 36 times before 1 December my only message to an agent was a yes to push or deploy, in 33 sessions, 10 of them on one day, and the messages I recovered from the logs of my sessions add at least 7 more of the same kind, 6 before 1 December and 1 after. Each time I had already given the same answer in another session.

6. **Keep a rule in the file as a short instruction and move its history to a second file.** Put the date, the incident and the reasoning into a detail file that you read only when you act on that rule, and leave one line with the instruction in the rules file.

   Why: Every trim I made kept the old wording in a second file: it grew from 98 KB on 3 December to 125 KB on 7 December and to 127 KB after the fourth trim, while the rules file stayed between 26 and 30 KB until that fourth trim brought it to 23.5 KB. The agent reads the first one every time and the second only when it needs it.

7. **Write down the size at which you trim, back up the old text, and trim when the file crosses that size.** Pick a size in bytes for the rules file, check it at the end of a session that changed it, and trim at once when it is above. Before you trim, copy the whole file to a dated backup, move text word for word, and compare line by line before you finish.

   Why: After the first trim the file went from 21.5 KB to 29.7 KB in four days. Each of my last three trims started when the file was already above 27 KB, so a size written down in advance would have caught them earlier.

   I made four trims in nine days, and each left a copy of the old wording in the detail file, 29.0 KB for the first one. That is why I could look up what a rule said before it was shortened, and why a rule I regretted cutting could come back unchanged.

Every line in a rules file is read on every request. The seven rules above are 1771 characters, which is about 443 tokens. My own file is 23.5 KB after the fourth trim, which is 7,817 tokens at the start of each session. Before that trim it was 28.0 KB and 9,221 tokens.

## Habits for you (an agent cannot do these)

1. **Say a correction so that it fits in a rule.** Name the thing, the moment it applies and what should happen, for example "when you point me at a result, give me the link".

   Why: A correction like "remember this" has no moment in it, so there is nothing for the agent or for me to put into a file. The ones that held were the ones where I could write the moment and the action as one sentence.

2. **When the same correction comes a second time, ask why the agent missed it.** Ask the agent to find where the rule is, what triggers it and why that did not fire, before you ask it to try harder.

   Why: After my eighth message about links I asked exactly that, and the answer was a rule hidden in a long line with a narrow trigger. Asking the agent to remember it better had not worked in the seven messages before.

3. **Once a week, count your repeats and weigh the file.** Search your own messages for the words you use when you repeat yourself and list the corrections that appear three or more times. Run one command that prints the size of the rules file in bytes and its number of lines, and keep both results in a note with the date.

   Why: Check the tool you count with, not only the numbers. My own note said I gave the line-break correction more than five separate times, and the copy of my messages showed three, so I trusted the copy. The note was right: the copy had left out every message that the app had put a notice in front of, and with those recovered the count is six.

   My global file is not under version control. I could rebuild its history only from four moments when an agent wrote the whole file and from the backups I had made before trims, so I have no value for the days in between.

4. **Put the rules file under version control.** Keep the file in a folder that git tracks, or copy it into one when you change it, so each change has a date and a size.

   Why: The file for this website is tracked, and its 43 changes gave me an exact curve in minutes. For the global file the same question took a scan of about 3,000 transcripts.

5. **When a second tool reads a copy of the file, compare the two after each change.** Run a diff of the file and its copy and write down on purpose which lines differ and why.

   Why: My Codex copy is 25.7 KB against 23.5 KB for the Claude file, and the diff shows nine changed lines, because the copy keeps the lines that the first file moved into hooks. I found the difference only because I measured it.

## What else I measured

After the first version of this page I tested eleven more questions about why the file grows and whether it matters. The file grew in all nine of its parts, its rule lines got longer, and the fourth trim left the longest one untouched. Text that scripts add to each session grew by more than the first trim had saved. The plain rules (German "du", no dashes, the answer in the first sentence) held at every size up to 120 KB, but the red and orange marks at the start of lines dropped out of the answers with the 28 and 23.5 KB files, and where the marks line stands in the file seems to matter more than the length. The questions, the answers and the tables are in the chapter "The eleven measurements" below.

## Run it on your own logs

The script [count-rule-file-edits.mjs](https://jakobchristensen.com/case-files/write-corrections-down-once/count-rule-file-edits.mjs) counts how often an agent wrote or edited one file in your own Claude Code session files, for example your global rules file, and on which days. It counts every Edit, MultiEdit and Write call on that file once, and it only reads and changes nothing. Edits you made by hand or with a script are not seen, and neither are sessions whose files are already deleted. Give it the path of the file, and start it with Node 18 or later:

```
node count-rule-file-edits.mjs <path to your rules file>
```

It prints the total, the number of session files, the first and last day and a count per month. Add `--until 2026-12-07` to stop at the end of a day, and `--list` for one line per edit. The count shows how often the file was touched, not how much each edit added, so read it next to the size of the file.

## The eleven measurements

Here is each of the eleven questions with its answer. A count of a few runs is loose, so where it matters I give a 95 percent interval, the range of true rates that would still produce that count.

### Which parts of the file grew?

I split each saved copy of my global file at its headings. Between 7 November and 7 December the file grew from 8.3 to 28.0 KB and every one of the nine parts grew. The largest gains were in the sections on how I work (2.2 to 6.8 KB), on how to talk to me (1.1 to 4.9 KB), on honesty (0.6 to 3.9 KB) and on subagents and sessions (0.9 to 4.1 KB). Of the 4.5 KB the fourth trim removed, 2.4 KB came out of the subagents section.

### Did the rule lines get longer?

I counted every list item as one rule line. The average line went from 289 characters on 7 November (23 lines) to 485 on 7 December (55 lines), and the longest from 810 to 2,195. The fourth trim removed nine lines but left the longest one, so the five longest lines grew from 31 to 36 percent of the rule text.

### Does text from scripts add to the cost?

A hook is a small script that adds text to the agent's context, for example when a session starts. The average hook text per session went from 1,180 characters (about 470 tokens) in early November to 9,094 (about 3,640 tokens) between 29 November and 2 December, and fell to 1,569 (about 630 tokens) on 7 December. In the days after the first trim, which took 2,230 tokens out of the file, the hook text grew by about 3,170 tokens, mostly text added when a session starts. I did not test why.

### Why was the file edited?

All 85 edits to the global file between 7 November and 7 December carry a timestamp, which corrects my earlier scan that found four. Claude Sonnet 5 labelled each edit from the messages I had typed just before it: 29 followed a correction after a mistake of the agent, 20 were a request from me and 36 are unclear. I checked 10 labels and agreed with 9. 79 of the edits made the file longer, by 17.6 KB together.

### Are other people's rules files this big?

From the 300 GitHub repositories with the most stars I fetched the CLAUDE.md and AGENTS.md at the top. Without 35 pointer files under 100 bytes, the other 171 have a median of 7,189 bytes, and 16 are over 23.5 KB, the size of mine now. A second sample, repositories tagged claude-code, gave a median of 7,768 bytes. Mine is a personal file for all projects, so this only shows that its size is not unusual at the top end and that most files are much smaller.

### Does the position of a rule inside the long file matter?

I added one rule that a script can check, to end every answer with the text [R-7], near the top, in the middle and at the bottom of my 23.5 KB file, and asked five short questions 20 times per position (Claude Sonnet 5, no tools). The marker came in 19 of 20, 20 of 20 and 18 of 18 answers (two empty runs not counted), against 20 of 20 with the rule alone and 0 of 20 without it. For one simple rule I saw no effect of the position. It says nothing about a busy task.

### Do the length, the wording and the place of the marks line change what the agent follows?

In three tests of the same kind, short tasks went to Claude Sonnet 5 through `claude -p` with a version of my rules file as the project rules file and no tools. A script, or for the first-sentence and "not checked" rules a blind second model, checked the answers. The first test used three versions of the global file and ten tasks, 90 runs. Plain rules held in every version:

| Rule | 8.3 KB, 7 November | 28.0 KB, 7 December | 23.5 KB, after the fourth trim |
| --- | --- | --- | --- |
| "du" in German | 27 of 27 | 24 of 25 | 25 of 26 |
| No dashes | 27 of 27 | 25 of 25 | 26 of 26 |
| Plain number ranges | 6 of 6 | 6 of 6 | 6 of 6 |
| Answer in the first sentence | 10 of 12 | 10 of 11 | 12 of 12 |
| "Not checked" instead of a guess | 3 of 3 | 4 of 4 | 3 of 3 |

The same held in a size series from 8.3 to 120.7 KB, with my rules at the top and my detail file as padding: "du" in 71 of 72 answers, no dashes in 72 of 72, number ranges in 16 of 16, the first sentence in 30 of 32 and "not checked" in 8 of 8. The input of one run grew from about 6,050 to about 47,326 tokens. Only the marks fell away in the first test, on one task each (red 2 of 3 against 0 of 4, orange 3 of 3 against 0 of 5), which is too few runs, so I wrote ten tasks per mark and ran them against four file versions, against the size series again with today's marks line, and against four places of that line. Every answer was readable except two orange runs of the paragraph variant, which returned a tool call. The brackets show the 95 percent interval.

| Test | File version | Red mark in the answer | Orange mark in the answer |
| --- | --- | --- | --- |
| Marks retest | 8.3 KB, 7 November | 20 of 20 (84-100 %) | 20 of 20 (84-100 %) |
|  | 28.0 KB, 7 December | 3 of 20 (5-36 %) | 9 of 20 (26-66 %) |
|  | 23.5 KB, after the fourth trim | 3 of 20 (5-36 %) | 6 of 20 (15-52 %) |
|  | 23.5 KB with the marks line from 7 November | 15 of 20 (53-89 %) | 14 of 20 (48-85 %) |
| Size series, today's line near the top | 8.4 KB | 8 of 10 (49-94 %) | 9 of 10 (60-98 %) |
|  | 30.4 KB | 7 of 10 (40-89 %) | 8 of 10 (49-94 %) |
|  | 60.1 KB | 10 of 10 (72-100 %) | 9 of 10 (60-98 %) |
|  | 120.8 KB | 8 of 10 (49-94 %) | 8 of 10 (49-94 %) |
| Place of the line, 23.5 KB file | Real place, one list item among about 50 | 2 of 10 | 5 of 10 |
|  | Plain paragraph before the first heading | 6 of 10 | 5 of 8 |
|  | First item of the first list | 4 of 10 | 6 of 10 |
|  | Control: 30.4 KB padded file, line in the first paragraphs | 7 of 10 | 8 of 10 |

With the 8.3 KB file both marks came in every answer, with today's wording in the 28 and 23.5 KB files in only 15 to 45 percent. The same 23.5 KB file with the marks line from 7 November got them back in 70 and 75 percent, so the wording matters, although that line also lacks the clause about steps only I can do. Today's line works near the top of a padded file at every size (33 of 40 red, 34 of 40 orange up to 120.8 KB). Moving it to the top of the real file gave 50 to 61 percent against 35 percent at its real place, but the intervals overlap, so this is a hint and not a finding. The padded control kept the marks best (15 of 20 answers with both), so the length does not hurt them, and a dense list of rules around the line may. I did not test that.

In my real sessions, 46,439 answers from 22 October to 7 December, the orange share is about half after the file grew past 29 KB (6.5 to 8.6 percent against 13 to 16) and the red share is lower too (0.3 to 1.2 percent against 2.3 to 3.1). The model, the hooks and the rules changed in the same weeks, so this is an association and not a cause. The share of answers with a dash is near zero except 22 to 28 November, and the share of German answers moves between 71 and 88 percent without a link to the file size.

## Claims checked

Here are seven statements about repeated corrections and about trimming a rules file, and what I found for each.

| Claim | What I found |
| --- | --- |
| "If you say it once, the agent will remember." | Not in my data. The link correction took eight messages, and the rule that existed already did not fire, because its trigger was too narrow. |
| "A rule in the file is enough." | No. With the rule as its own line and a check, 13.0% of the agents' replies still named a file without a link, against 25.6% before, so the rule roughly halved the misses and the agent still forgot it in about one reply in eight. The check stopped 669 of those replies before they reached me. |
| "A permission given once is given for good." | Only if it is written down as a standing one. Before I wrote it down I typed a yes at least 42 times, and I typed at least four more after 1 December, so I cannot say that the written rule removed every one. |
| "Write every correction into the rules file." | Not every one. Doing that took my global file from 8.3 KB to 29.0 KB in three weeks, so the page sets a rule for which corrections stay out and a size at which to trim. |
| "A trim makes the file short for good." | Not in my data. After the first trim the file was back to 26.5 KB within three days and to 29.7 KB within four. |
| "Trimming deletes rules." | Not in my case. Each trim kept the long wording into a second file, which grew by 27 KB in four days, so the text is still there when I need it. |
| "Only the rules I add make the file grow." | Not in my data. The number of rule lines rose from 52 to 55 while the file grew by 1.4 KB, because the lines I already had got longer. |

## How the numbers were measured

### Summary

- I searched my messages from 31 October to 7 December for three corrections I knew I had repeated, and read the link and line-break matches one by one. For the link correction I also ran the same check that now stops the agent, afterwards, over every reply with which an agent ended a turn, to see what the agent did and not only what I said.
- I read the size of my global rules file from the times an agent wrote the whole file, from the copies I saved before trims and from the file itself, and the size of the website's file from its version history. I counted rule lines and named checks in each saved copy.
- Unless a rule says Effect measured, its numbers show the problem, not whether the rule fixed it.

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
| Global rules file | 8.3 KB on 7 November, 29.0 KB on 29 November, 28.0 KB before and 23.5 KB after the fourth trim on 7 December | saved copies and whole-file writes |
| Trims of the global file | 4, on 29 November, 3, 6 and 7 December | from the detail file and my notes |
| Rule lines in the global file | 52 on 2 December, 55 on 7 December, before the fourth trim | counted in the saved copies |
| Detail file | 98 KB on 3 December, 125 KB before and 127 KB after the fourth trim on 7 December | saved copy and the file itself |
| Website rules file | 0.5 KB on 23 November, 14.1 KB on 7 December, 43 changes | version history |
| Edits to the global file found in transcripts | 85 edits in 51 transcripts, all 85 with a date, up to 20:16 UTC on 7 December. Counted to the end of 7 December the script finds 90 in 53 | scan of the transcripts, and the script [count-rule-file-edits.mjs](https://jakobchristensen.com/case-files/write-corrections-down-once/count-rule-file-edits.mjs) with `--until 2026-12-07T20:16:21Z` |
| Marks retest | 160 runs: 20 tasks, 4 file versions, 2 runs each | claude -p, script count of answers with a line starting with the mark |
| Real sessions | 46,439 answers from 22 October to 7 December, 4,124 transcripts | scan of the transcripts, recount of one day with a second script, 20 answers checked by hand for the language |
| Size series | 80 runs at 8.3, 30.4, 60.0 and 120.7 KB, plus 16 replacement runs and 80 marks runs | claude -p, scripts and a blind second model |
| Place of the marks line | 80 runs: 4 versions, 20 tasks, 1 run each | claude -p, script count of answers with a line starting with the mark |

### Counting trap: check the tool you count with

My rules file said that I gave the line-break correction more than five separate times, and the copy of my messages showed three, so I trusted the copy. That was wrong. The copy had left out every message that the app had put a notice in front of, which was 15.5% of all my messages. After I recovered them from the session logs the line-break count is six, and the link count went from five to eight. A count is only as good as the tool that makes it, so test the tool against a second source before you trust the number.

### Counting trap: the edits are dated, but they are not a curve

I scanned the transcripts for every write and edit of the global file and found 85, and all of them carry a date. The script [count-rule-file-edits.mjs](https://jakobchristensen.com/case-files/write-corrections-down-once/count-rule-file-edits.mjs) counts every Edit, MultiEdit and Write call on the file once per call, and it gives the same 85 in 51 transcripts when it stops at 20:16 UTC on 7 December. My first scan did not keep its time, so I found that moment by trying, and I cannot show that it was the moment of the first scan. The edits that came after it (5 more by the end of 7 December, 90 in 53 transcripts) are not in the 85, and the labels and sums on this page use the 85. Adding up the edits still gives only a total of what each edit added, because the trims are whole-file writes without a size I could read, so the figure uses the saved copies and the whole-file writes. The first scan read 2,941 transcripts and the later scan of hook texts 3,437, and I did not trace the difference.

### Method and limitations

- A search finds only the wording I searched for, so a correction in other words is not counted and the numbers are a floor.
- The yes answers were found by their wording and not read in context, so a few may answer another question, and I cannot say that each one was avoidable. I do not give a rate per 100 messages for them, because the 39 come from the incomplete copy.
- The check run afterwards counts every file name with an extension, even when the file does not exist, so it counts somewhat too much, in both stretches alike.
- The two stretches differ in length and in the work I did, and the daily values moved: the share was lowest on 30 November to 3 December and went up again from 4 December. I did not check why.
- Zero link corrections in 903 messages happens by chance in about one case in four if the old rate still held, so it is a hint and no proof. Over the whole of 28 November to 7 December the rate hardly changed (0.15 before, 0.14 after).
- The days of the rules and checks come from my notes and file dates, not from a log of when each one was active. I did not show that the rule or the check alone caused the drop in the agents' misses.
- Only some moments of the file size are known exactly, and the other sizes come from copies saved before a trim. The sizes right after the second and third trim were not saved, so I cannot say how much each of them removed. The size after the fourth trim was saved.
- The size before the first trim comes from the saved long form in the detail file. With its own heading and introduction that section is 29.0 KB, and the rule text alone, with its headings set back one level, is 28.8 KB (28,766 bytes). The 9,437 tokens were counted on that rule text.
- Tokens are the model's own count, made with Claude Code on Claude Sonnet 5, minus a fixed baseline for the empty request, and each file was counted twice. The 7,817 tokens after the fourth trim were counted on 7 December against a baseline of 621 tokens measured again that day, because the baseline had dropped from 639 since the first counts. With that baseline the file before the fourth trim counts 9,220 tokens, one less than the 9,221 in the chart. Kilobytes are the size in bytes divided by 1,000. Other models, Codex included, give other counts.
- I did not measure whether the agents followed the rules better or worse after a trim, only whether three versions of the file differ in how often a short task gets the rules applied.
- The rules test used 90 runs of Claude Sonnet 5 without tools and without the hooks of a real session, 30 per file version, so it shows what the file text does to the first answer to a short task and nothing about a long working session. The red and orange mark results rest on 7 and 8 answers. The marks test (160 runs) and the size series (80 runs, 16 replacement runs and 80 marks runs) and the test of the place of the marks line (80 runs) were made the same way, with the same model, no tools and the file as the project rules file.
- The hook text, the line lengths and the share per section come from my transcripts and saved copies, the labels of the edits are Claude Sonnet 5's judgement checked on 10 of 85, and the public sizes are bytes of the first CLAUDE.md or AGENTS.md at the top of each repository on 7 December 2026, found through the GitHub search. The position test used 100 runs of one rule, and a rule type that is harder to follow could behave differently.
- The marks test used ten tasks per mark that I wrote and that all clearly call for the mark, with a first sentence that tells the model it has no tools. The fourth file differs from the shortened one in the whole marks line, not only in the sentence about the marks. Intervals are Wilson intervals at 95 percent.
- The share of answers per day comes from the main transcripts of all projects on this machine, without helper agents, and counts every answer with at least 20 characters of text once. A dash is the en or em dash outside code, German is a word count of common German words (checked by hand on 20 random answers), and a mark counts when a line starts with it, after list or quote signs. Model, hooks and rules changed during the period, so the shares show an association only. The scripts are not published, and the raw results are in my project folder.
- In the size series the padding is text from my own detail file, so it reads like rules and reasons but holds no marks, dashes or first-sentence lines. The rules sit at the top of every version.
- Details of the marks and rules tests: two tasks about a file and a CI log made every version try to read the file, so I replaced them, and one question about Node was unreadable in all 8 of its runs, which leaves 18 readable runs per size in the size series. In the first test 3, 5 and 4 of 30 runs per version gave no readable answer. The blind rater got 6 of 6 calibration examples right in its first run and 5 of 6 in the final one, so one first-sentence rating can be off by one answer. A run counts everything the model got as input, the built-in instructions of Claude Code included.
- Details of the real sessions and the other samples: I recounted 5 December (205 answers) with a second script, and both give 7 answers with a dash, 3 with the red mark and 20 with the orange mark (my first script gave 19 for the orange mark, because it did not skip a space, and I fixed it before counting the other days). The German check was right on 19 of 20 answers by hand and the twentieth was a bare list of links, so 20 answers cannot exclude an error rate below about 16 percent. The hook text count does not show whether the transcripts hold every kind of hook output. 18 of the 85 edits were made while a retrospective skill was running, and 14 of those are unclear because the rule came from the agent's own proposal. The sums of the edits do not contain the trims. The doubtful label called an edit a correction because the new rule mentions an old failure. The second sample of public files had 84 real files, 13 over 23.5 KB, and both samples are by stars and not representative.
- One person, one machine.

## Sources

- My own files: the copy of the messages I typed, the session logs, my rule notes and the check files, the rules files and their saved copies, the detail file and the transcripts, read-only
