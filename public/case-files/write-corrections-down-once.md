# 7 Rules + 5 Habits to write corrections once

Jakob Christensen · 2026-12-07

My setup: one person on Windows 10, working alone, with changes going straight onto the main branch without a review.

Measured 31 October to 7 December 2026 with Claude Sonnet 5 in Claude Code, file sizes up to 9 December 2026.

I gave my agents the same correction again and again, and when I wrote each one into my rules file, the file grew until I had trimmed it five times in eleven days, the last time by 86 percent. These 7 rules for your agents and 5 habits for you are what I would set up so that a correction is written down once, stays one short line, and the rules file stays short without losing a rule.

**Relevant skills:** [/now-and-then](https://jakobchristensen.com/skills/now-and-then/), [/fresh](https://jakobchristensen.com/skills/fresh/), [/nothing-lost](https://jakobchristensen.com/skills/nothing-lost/)

A correction I have to give a second time costs me more than the first one, because by then I had already believed the problem was solved. I searched my own messages of five weeks for three things I knew I had said more than once. The first one, a correction, that the agent must hand me a link I can click whenever it points me at a result, I gave eight times between 10 and 27 November. The second one is a permission and no correction: the agent should publish finished work without asking, and it shows up as at least 46 one-line answers that only said yes. The third one, a correction, that a line of text should not break early, I gave six times between 25 November and 6 December.

Writing each of them into my rules file was the obvious answer, and it has a cost of its own. The agent reads the whole file at the start of every session, so every rule is paid for on every request. My global file went from 8.3 KB on 7 November to 29.0 KB on 29 November, and I trimmed it that day to 21.5 KB. Three days later it was 26.5 KB again. I trimmed it twice more, on 3 and 6 December, and on 7 December it stood at 28.0 KB, about 1 KB under the size it had before the first trim. A fourth trim later that day brought it to 23.5 KB, about 5.5 KB under the size before the first trim. On 9 December I made a fifth trim, a reset of all my rules, and the file went from 24.5 KB to 3.4 KB, with the old text moved word for word into a second file. The file for this website grew from 0.5 KB to 14.1 KB in the two weeks up to 7 December and had not been trimmed by then.

So the two halves belong together as one loop. When the same correction comes a second time, the agent writes it as one short line into the rules file. The date, the incident and the reasoning go into a second file that is read only when needed, and a script checks the rule where it can. When the file crosses a size I decided on in advance, I trim it with a backup and a line-by-line check that nothing got lost, and the next correction starts the loop again.

Rule of thumb: **Write a correction down the second time, as one short line.** Keep its story in a second file, add a check where a script can, and trim at a size set in advance.

### How often I repeated myself, 31 October to 7 December

- Publish finished work without asking, a permission answered with a one-line yes: at least 46
- Give me a link I can click when you point me at a result: 11 (8 before 28 November, 3 after)
- Do not break lines of text early: 6

The yes answers give a permission, the other two rows are corrections. Counted in a local copy of the messages I typed, plus 1,548 messages that the copy had left out and that I recovered from the logs of my sessions. The link messages and the line-break messages were read one by one, the yes answers were found by their wording. How this was counted is at the end of the page.

### My link corrections per 100 messages

- 10 to 27 November, before the rule as its own line: 0.15 (8 in 5,310 messages)
- 28 November to 7 December, after the rule and the first check: 0.14 (3 in 2,179 messages)
- 2 December 22:40 to 7 December, after the last gap in the check was closed: 0 (0 in 903 messages)

The rate hardly changed after the rule, and each of the three corrections after it was about a kind of link the check did not look at yet. At the old rate I would have expected 1.4 corrections in the last 903 messages. Zero happens by chance in about one case in four, so it is a hint and no proof.

### Replies in which the agent named a file without a link

- 10 to 26 November, before the rule and the check: 25.6% (1,931 of 7,557 replies)
- 27 November to 7 December, with the rule as its own line and the check: 13.0% (845 of 6,520 replies)

The same check, run afterwards over every reply with which an agent ended a turn, in the wording the agent wrote first. In the same stretch the check itself stopped 669 replies that named a file without a link, out of 8,018 turns (8.3%). Each of them is a correction I would otherwise have had to notice myself.

### Size of my global rules file, 7 November to 9 December

- 7 Nov: 2,673 tokens (8.3 KB)
- 13 Nov: 3,826 tokens (11.8 KB)
- 29 Nov, before the first trim: 9,437 tokens (29.0 KB)
- 29 Nov, after the trim: 7,207 tokens (21.5 KB)
- 2 Dec: 8,812 tokens (26.5 KB)
- 3 Dec, before the second trim: 9,820 tokens (29.7 KB)
- 6 Dec, before the third trim: 9,175 tokens (27.6 KB)
- 7 Dec, before the fourth trim: 9,221 tokens (28.0 KB)
- 7 Dec, after the fourth trim: 7,817 tokens (23.5 KB)
- 9 Dec, before the fifth trim: 24.5 KB (tokens not counted)
- 9 Dec, after the fifth trim: 3.4 KB (tokens not counted)

Tokens were counted with Claude Sonnet 5, and the size in kilobytes is in brackets. Other models count differently, and Codex does too. The text comes from saved copies of the file and from the times an agent wrote the whole file. The sizes right after the second and third trim were not saved. The two rows of 9 December are sizes in bytes only (24,521 and 3,429), taken from the copy saved before the reset and from the file itself. How this was measured is at the end of the page.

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

1. **When your human gives you the same correction a second time, write it into the rules file in that turn.** Write it as one short line that says what you do and when. First search the file for a line that already covers the topic, and sharpen that line without making it longer if its trigger fits the moment.

   Why: I gave the correction about links eight times between 10 and 27 November, because the old rule sat inside the longest line of my file and never matched the moment. Three more corrections followed in the next ten days, each about a kind of link the check did not cover yet. The file also grew through lines I already had: the average rule line went from 289 to 485 characters in the month while the number of lines went from 23 to 55. That is why a line that covers the topic is sharpened and not added to.

2. **Do not turn every correction into a rule.** A correction stays out of the rules file when it is about one task or one file, when it is a taste that may change next week, or when an existing line already covers it, so you sharpen that line. A permission that applies every time is the exception and becomes a standing line at once (rule 5).

   Why: Writing everything down took my global file from 8.3 KB on 7 November to 29.0 KB on 29 November. 79 of the 85 edits that month made it longer, by 17.6 KB together. Claude Sonnet 5 labelled 29 of them as following a correction after an agent's mistake, 20 as a request from me and 36 as unclear. I did not count how many corrections this rule would have kept out, so it is the rule I would set, not one I tested.

3. **Start every rule with the moment it applies.** Name the moment by what you do, for example "whenever you name a file", not by what you were told to do.

   Why: The old rule about links sat inside the longest line of my file and applied only when the agent was told to point me at something. A result list with a folder path and bare file names never matched, so the rule never fired. Its own line with the trigger "you name a file" fixed it.

   Effect measured: together with rule 4, 25.6% of the replies with which agents ended a turn named a file without a link before the rule as its own line and the check, and 13.0% with both. The line and the check arrived together, so I cannot say how much of the drop is the trigger.

4. **Where a script can check the rule, add a check that runs when you finish.** A rule says what to do and a check notices when you did not, so give a rule a check whenever the break is visible in the text. In Claude Code, a hook (a small script that Claude Code runs at a fixed moment) can enforce this: a Stop hook runs a script when the agent finishes and can send the agent back to work, and Claude Code ends that loop itself after eight blocks in a row.

   Why: The link rule had nothing that enforced it, which is why I had to repeat it. With the rule as its own line and the check, the share of replies without a link fell by about half over the whole stretch, but it was back at 16.2 to 22.2 percent on 4 to 7 December, and over the whole stretch the agent still forgot the link in about one reply in eight.

   Effect measured: 25.6% of the replies with which agents ended a turn named a file without a link before the rule as its own line and the check, and 13.0% with both (7.1 to 11.9% a day on 30 November to 3 December, 16.2 to 22.2% a day on 4 to 7 December), and the check stopped 669 replies that would have reached me without a link. The rule and the check arrived together and the work was not the same in both stretches, so the check alone is not shown to have caused the drop.

5. **Look up a permission that was already given before you ask for it again.** Write a permission that applies every time as a standing one, name the exact action, and ask only for what it does not cover.

   Why: 36 times before 1 December my only message to an agent was a yes to push or deploy, in 33 sessions, 10 of them on one day. Messages I recovered from the session logs add at least 7 more, 6 before 1 December and 1 after. Each time I had already given the same answer in another session.

6. **Keep a rule in the file as a short instruction and move its history to a second file.** Put the date, the incident and the reasoning into a detail file that you read only when you act on that rule, and leave one line with the instruction in the rules file. In Claude Code, name the detail file by its path and do not import it with `@path`, because an imported file loads together with the file that imports it.

   Why: Every trim kept the old wording in a second file, which grew from 98 KB on 3 December to 125 KB on 7 December and 127 KB after the fourth trim, while the rules file stayed between 26 and 30 KB until that trim brought it to 23.5 KB. On 9 December the fifth trim moved the whole old text of the rules into that file as one section. The file grew from 141 KB to 173 KB, more than the 21 KB the rules file lost, and I did not check what else went in. The agent reads the rules file every time and the second file only when it needs it.

7. **Write down the size at which you trim, back up the old text, and trim when the file crosses that size.** Pick a size in bytes for the rules file, check it at the end of a session that changed it, and trim at once when it is above. Before you trim, copy the whole file to a dated backup, move text word for word, and compare line by line before you finish. In Claude Code, a file over the recommended 200 lines gets a warning at startup and in `/status`, but that counts lines and not bytes, so the size you write down is still yours to check.

   Why: After the first trim the file went from 21.5 KB to 26.5 KB in three days and to 29.7 KB in four. Each of my second, third and fourth trims started when the file was already above 27 KB, so a size written down in advance would have caught them earlier. Two days after the fourth trim it stood at 24.5 KB again.

   The fifth trim, on 9 December, is the strongest case for this rule so far. The global file went from 24,521 to 3,429 bytes, 86 percent less, against 26 percent for the first trim and 16 percent for the fourth. It now names its own budget of about 1,200 tokens in its first lines, and 3,429 bytes are about 860 tokens by the rough rule of four bytes per token. Before I cut, I saved a copy of every file I changed, with a list of their hashes and a script that undoes everything, and the old wording of every rule went word for word into the detail file. A line-by-line check found no missing line in the global file. All five trims left a copy of the old wording there, 29.0 KB for the first, so I can look up what a rule said before it was shortened. The reset is new, so I do not know whether the file stays small, and I did not measure whether agents follow the shorter rules as well.

What these rules cost: every line in a rules file is read on every request. The seven rules above are 1,908 characters as downloaded, which is about 477 tokens by the rough rule of four characters per token. My own file was 23.5 KB after the fourth trim, which was 7,817 tokens at the start of each session, and 28.0 KB and 9,221 tokens before that trim. After the fifth trim it is 3.4 KB, which I did not count in tokens.

## What Claude Code already does for you

Claude Code has built-in versions of some parts of this loop. I read its documentation on 9 December 2026 and measured none of them.

- **Auto memory.** Claude Code can save notes for itself from the corrections you give it. It is on by default in local sessions, and the first 200 lines or 25 KB of its index file load at the start of each session. That covers part of rules 1 and 6 without a line in your rules file, but the notes are context and not enforced, so rule 4 still applies.
- **The same trigger.** The documentation tells you to add a line to your rules file when Claude "makes the same mistake a second time", which is rule 1.
- **A size target.** The documentation aims for under 200 lines per file, says that longer files lower how well the agent follows them, and shows a warning at startup for a file over that. It counts lines, and a line can be long: the file I reset on 9 December had 76 lines and 24.5 KB.
- **Rules for some files only.** A file in the folder `.claude/rules/` that starts with a `paths:` list loads only when the agent works with matching files, for example `src/api/**/*.ts`. Without `paths:` it loads at the start of every session. That suits instructions for one kind of file, not the history of a rule (rule 6).

## Habits for you (an agent cannot do these)

1. **Say a correction so that it fits in a rule.** Name the thing, the moment it applies and what should happen, for example "when you point me at a result, give me the link".

   Why: A correction like "remember this" has no moment in it, so neither the agent nor I can put it into a file. The corrections that held were those where I could write the moment and the action as one sentence.

2. **When the same correction comes a second time, ask why the agent missed it.** Ask the agent to find where the rule is, what triggers it and why that did not fire, before you ask it to try harder.

   Why: After my eighth message about links I asked exactly that, and the answer was a rule hidden in a long line with a narrow trigger. Seven messages asking the agent to remember it better had not worked.

3. **Once a week, count your repeats and weigh the file.** Search your own messages for the words you use when you repeat yourself and list the corrections that appear three or more times. Run one command that prints the size of the rules file in bytes and its number of lines, and keep both results in a note with the date.

   Why: Check the tool you count with, not only the numbers. My note said I gave the line-break correction more than five times, the copy of my messages showed three, and I trusted the copy. The note was right: the copy had dropped every message the app had put a notice in front of, and with those recovered the count is six.

   My global file is not under version control, so I could rebuild its history only from four moments when an agent wrote the whole file and from my backups before trims, with no values for the days in between.

4. **Put the rules file under version control.** Keep the file in a folder that git tracks, or copy it into one when you change it, so each change has a date and a size.

   Why: The file for this website is tracked, and its 43 changes gave me an exact curve in minutes. For the global file the same question took a scan of about 3,000 transcripts.

5. **When a second tool reads a copy of the file, keep the two texts identical and compare them after each change.** Run a diff of the file and its copy, or compare their hashes, and fix any difference at once unless you write down why a line differs.

   Why: On 7 December my Codex copy was 25.7 KB against 23.5 KB for the Claude file, and the diff showed nine changed lines, because the copy kept the lines that the Claude file had moved into hooks. I found that only by measuring it. After the reset on 9 December both files are 3,429 bytes, and a byte-for-byte comparison and the SHA-256 hash of each file say they are the same text. Two identical files cannot drift apart, so keeping them identical is cheaper than keeping a list of differences.

## What else I measured

I tested more questions about why the file grows and whether it matters: the file grew in all nine of its parts, its rule lines got longer, and text that scripts add to each session grew by more than the first trim had saved. Plain rules held at every file size up to 120 KB, only two colour marks dropped out. The six questions are in the chapter below.

## Run it on your own logs

The script [count-rule-file-edits.mjs](https://jakobchristensen.com/case-files/write-corrections-down-once/count-rule-file-edits.mjs) counts how often an agent wrote or edited one file in your own Claude Code session files, for example your global rules file, and on which days. It counts every Edit, MultiEdit and Write call on that file once, and it only reads and changes nothing. Edits you made by hand or with a script are not seen, and neither are sessions whose files are already deleted. Give it the path of the file, and start it with Node 18 or later:

```
node count-rule-file-edits.mjs <path to your rules file>
```

It prints the total, the number of session files, the first and last day and a count per month. Add `--until 2026-12-07` to stop at the end of a day, and `--list` for one line per edit. The count shows how often the file was touched, not how much each edit added, so read it next to the size of the file.

## The six measurements

Here is each of the six questions with its answer. A count of a few runs is loose, so where it matters I give a 95 percent interval, the range of true rates that would still produce that count.

### Which parts of the file grew?

I split each saved copy of my global file at its headings. Between 7 November and 7 December the file grew from 8.3 to 28.0 KB and every one of the nine parts grew, most in the sections on how I work (2.2 to 6.8 KB), on how to talk to me (1.1 to 4.9 KB), on honesty (0.6 to 3.9 KB) and on subagents and sessions (0.9 to 4.1 KB). Of the 4.5 KB the fourth trim removed, 2.4 KB came out of the subagents section.

### Did the rule lines get longer?

I counted every list item as one rule line. The average line went from 289 characters on 7 November (23 lines) to 485 on 7 December (55 lines), and the longest from 810 to 2,195. From 2 to 7 December the file went from 52 to 55 rule lines and grew by 1.4 KB, which three lines of the average length explain on their own, so the longer lines are the finding of the month and not of those days. The fourth trim removed nine lines but left the longest one.

### Does text from scripts add to the cost?

A hook is a small script that adds text to the agent's context, for example when a session starts. The average hook text per session went from 1,180 characters (about 470 tokens) in early November to 9,094 (about 3,640 tokens) between 29 November and 2 December, and fell to 1,569 (about 630 tokens) on 7 December. After the first trim, which took 2,230 tokens out of the file, the hook text grew by about 3,170 tokens. I did not test why.

### Why was the file edited?

All 85 edits to the global file between 7 November and 7 December carry a timestamp. Claude Sonnet 5 labelled each edit from the messages I had typed just before it: 29 followed a correction after a mistake of the agent, 20 were a request from me and 36 are unclear. I checked 10 labels and agreed with 9. 79 of the edits made the file longer, by 17.6 KB together.

### Are other people's rules files this big?

From the 300 GitHub repositories with the most stars I fetched the CLAUDE.md and AGENTS.md at the top. Without 35 pointer files under 100 bytes, the other 171 have a median of 7,189 bytes, and 16 are over 23.5 KB, the size of mine after the fourth trim. A second sample, repositories tagged claude-code, gave a median of 7,768 bytes. So a large personal file is not unusual at the top end, but most files are much smaller.

### Does a long rules file change what the agent follows?

I sent short tasks to Claude Sonnet 5 through `claude -p`, with a version of my rules file as the project rules file and no tools, and a script or a blind second model checked the answers. The plain rules held. With the files of 7 November (8.3 KB), 7 December before the fourth trim (28.0 KB) and after it (23.5 KB), "du" in German came in 27 of 27, 24 of 25 and 25 of 26 answers and no dashes in 78 of 78. In a size series from 8.3 to 120.7 KB with my detail file as padding, "du" came in 71 of 72 answers, no dashes in 72 of 72, number ranges in 16 of 16, the first sentence in 30 of 32 and "not checked" in 8 of 8, while the input of one run grew from about 6,050 to about 47,326 tokens. For one checkable rule, ending every answer with [R-7], the position in the 23.5 KB file made no difference: 19 of 20 near the top, 20 of 20 in the middle and 18 of 18 at the bottom, against 20 of 20 with the rule alone and 0 of 20 without it.

Only two marks dropped out, a red and an orange circle at the start of a line that my rules ask for in certain answers. With ten tasks per mark and 20 answers per file version, red came in 20 of 20 answers with the 8.3 KB file, against 3 of 20 with the 28.0 KB file and with the 23.5 KB file (95 percent interval 5 to 36 percent), and orange in 20 of 20, 9 of 20 and 6 of 20. The marks rule from 7 November in the 23.5 KB file brought them back (15 and 14 of 20), so its wording mattered, and today's wording near the top of a padded file kept them at every size up to 120.8 KB (33 of 40 red, 34 of 40 orange), so length alone did not drop them. In my real sessions, 46,439 answers from 22 October to 7 December, the orange share is about half after the file grew past 29 KB (6.5 to 8.6 percent against 13 to 16), but the model, the hooks and the rules changed in the same weeks, so that is an association and not a cause. These tests say nothing about a long working session. What a longer start costs in money is measured in [Case #007](https://jakobchristensen.com/case-files/price-every-line-of-your-rules/). The full tables of the marks tests are not on this page any more.

## Claims checked

Here are seven statements about repeated corrections and about trimming a rules file, and what I found for each.

| Claim | What I found |
| --- | --- |
| "If you say it once, the agent will remember." | Not in my data. The link correction took eight messages, and the rule that existed already did not fire, because its trigger was too narrow. |
| "A rule in the file is enough." | No. With the rule as its own line and a check, 13.0% of the agents' replies still named a file without a link, against 25.6% before, and on 4 to 7 December the daily share was back at 16.2 to 22.2%. The check stopped 669 of those replies before they reached me. |
| "A permission given once is given for good." | Only if it is written down as a standing one. Before I wrote it down I typed a yes at least 42 times, and at least four more after 1 December. |
| "Write every correction into the rules file." | Not every one. Doing that took my global file from 8.3 KB to 29.0 KB in three weeks. |
| "A trim makes the file short for good." | Not for the first four trims. After the first the file was back to 26.5 KB within three days, and to 24.5 KB two days after the fourth. The fifth cut it to 3.4 KB, and it is too new to say whether that lasts. |
| "Trimming deletes rules." | Not in my case. Each trim kept the long wording in a second file, which grew by 27 KB in four days, and after the fifth a line-by-line check found no missing line in the global file. |
| "Only the rules I add make the file grow." | Not in my data. In a month the rule lines went from 23 to 55 and the average line from 289 to 485 characters, so lines I already had got longer too. |

## How the numbers were measured

### Summary

- I searched my messages from 31 October to 7 December for three things I knew I had repeated, and read the link and line-break matches one by one. For the link correction I also ran the check that now stops the agent over every reply that ended a turn, afterwards, to see what the agent did and not only what I said.
- I read the size of my global rules file from whole-file writes, from the copies I saved before trims and from the file itself, and the size of the website's file from its version history.
- Unless a rule says Effect measured, its numbers show the problem, not whether the rule fixed it.

### Measurements

| What | Value | Where it comes from |
| --- | --- | --- |
| Messages I typed | 9,979, 31 October to 7 December (8,431 from the copy plus 1,548 recovered, so 15.5% were missing from the copy) | local copy, session logs |
| My link corrections, before | 8 in 5,310 messages (0.15 per 100), on 10, 20, 24 (twice), 25 and 27 (three times) November | read one by one |
| My link corrections, after | 3 in 2,179 messages (0.14 per 100), on 28 November and twice on 2 December | read one by one |
| My link corrections since the last gap was closed | 0 in 903 messages, 2 December 22:40 to 7 December (1.4 expected at the old rate) | read one by one |
| Agent replies that named a file without a link, 10 to 26 November | 25.6% (1,931 of 7,557) | the same check, run afterwards over every reply that ended a turn, in the wording written first |
| Agent replies that named a file without a link, 27 November to 7 December | 13.0% (845 of 6,520), daily values from 7.1% to 11.9% on 30 November to 3 December and 16.2% to 22.2% on 4 to 7 December | the same check, run afterwards |
| Replies the check stopped, 27 November to 7 December | 669 for files without a link in 8,018 turns (8.3%), 759 (9.5%) with chat links, web addresses and page addresses | the entries the check wrote to the session logs |
| One-line yes answers to push, deploy or publish | at least 46: 39 counted in the copy (36 before 1 December, 3 after) plus at least 7 in the recovered messages (6 before, 1 after) | found by their wording, not read in context |
| Line-break corrections | 6: 25 November, 26 November and four times on 6 December | read one by one |
| Global rules file | 8.3 KB on 7 November, 29.0 KB on 29 November, 28.0 KB before and 23.5 KB after the fourth trim on 7 December, 24,521 bytes (76 lines) before and 3,429 bytes (25 lines, 16 rules) after the fifth trim on 9 December | saved copies, whole-file writes, the file itself |
| Trims of the global file | 5, on 29 November, 3, 6, 7 and 9 December | detail file, my notes |
| Rule lines in the global file | 52 on 2 December, 55 on 7 December before the fourth trim, 16 on 9 December after the fifth | saved copies, the file |
| Copy of the file for Codex | 25.7 KB on 7 December, 25,938 bytes before and 3,429 bytes after the reset on 9 December, then identical to the Claude file | saved copy, `cmp` and SHA-256 |
| Detail file | 98 KB on 3 December, 125 KB before and 127 KB after the fourth trim on 7 December, 141,324 bytes before and 172,908 bytes after the fifth trim on 9 December | saved copy, the file itself |
| Website rules file | 0.5 KB on 23 November, 14.1 KB on 7 December, 43 changes | version history |
| Edits to the global file found in transcripts | 85 edits in 51 transcripts, all 85 with a date, up to 20:16 UTC on 7 December. Counted to the end of 7 December the script finds 90 in 53 | scan of the transcripts, and the script [count-rule-file-edits.mjs](https://jakobchristensen.com/case-files/write-corrections-down-once/count-rule-file-edits.mjs) with `--until 2026-12-07T20:16:21Z` |
| Tests with short tasks | 90 runs (3 file versions), 160 marks runs (4 file versions), size series 80 runs plus 16 replacement runs and 80 marks runs, place of the marks rule 80 runs, position of one rule 100 runs | `claude -p`, scripts and a blind second model |
| Real sessions | 46,439 answers from 22 October to 7 December, 4,124 transcripts | scan of the transcripts, one day recounted |

### Counting trap: check the tool you count with

My rules file said that I gave the line-break correction more than five times, and the copy of my messages showed three, so I trusted the copy. That was wrong: the copy had left out every message that the app had put a notice in front of, which was 15.5% of all my messages. With those recovered from the session logs the line-break count is six, and the link count went from five to eight. Test the tool you count with against a second source before you trust the number.

### Counting trap: the edits are dated, but they are not a curve

I scanned the transcripts for every write and edit of the global file and found 85, all with a date. The script counts every Edit, MultiEdit and Write call once and gives the same 85 in 51 transcripts when it stops at 20:16 UTC on 7 December. My first scan did not keep its time, so I found that moment by trying. The 5 edits after it (90 in 53 transcripts by the end of 7 December) are not in the 85, and the labels and sums on this page use the 85. The trims are whole-file writes without a size I could read, so the sizes come from the saved copies. The first scan read 2,941 transcripts and a later scan of hook texts 3,437, and I did not trace the difference.

### Method and limitations

- A search finds only the wording I searched for, so a correction in other words is not counted and the numbers are a floor.
- The yes answers were found by their wording and not read in context, so a few may answer another question. I give no rate per 100 messages for them, because the 39 come from the incomplete copy.
- The check run afterwards counts every file name with an extension, even when the file does not exist, so it counts somewhat too much, in both stretches alike.
- The two stretches differ in length and in the work I did, and the daily share moved (lowest on 30 November to 3 December, up again from 4 December). I did not check why. Zero link corrections in 903 messages is a hint and no proof, see above.
- The days of the rules and checks come from my notes and file dates, not from a log of when each one was active. I did not show that the rule or the check alone caused the drop in the agents' misses.
- Only some moments of the file size are known exactly, and the other sizes come from copies saved before a trim. The sizes right after the second and third trim were not saved. The sizes after the fourth and fifth trim were saved, and those of 9 December are bytes, so the 86 percent is a ratio of bytes.
- The 29.0 KB before the first trim is the saved long form in the detail file with its own heading. The rule text alone is 28.8 KB (28,766 bytes), and the 9,437 tokens were counted on that.
- Tokens are the model's own count, made with Claude Code on Claude Sonnet 5, minus a fixed baseline for the empty request (621 tokens on 7 December, 639 before), and each file was counted twice. Kilobytes are bytes divided by 1,000. Other models, Codex included, give other counts.
- I did not measure whether the agents followed the rules better or worse after a trim, only whether versions of the file differ in how often a short task gets the rules applied.
- The tests used Claude Sonnet 5 without tools and without the hooks of a real session, so they show only the first answer to a short task. I wrote the tasks myself, intervals are Wilson intervals at 95 percent, and the padding of the size series is text from my own detail file without marks, dashes or first-sentence lines. In the first test the red and orange results rest on 7 and 8 answers.
- The shares per day in my real sessions come from the main transcripts of all projects on this machine, without helper agents. A recount of 5 December (205 answers) with a second script agreed, and the German check was right on 19 of 20 answers by hand. The scripts are not published.
- The labels of the edits are Claude Sonnet 5's judgement checked on 10 of 85, and 14 of the 18 edits made while a retrospective skill was running are unclear. The public sizes are bytes of the first CLAUDE.md or AGENTS.md at the top of each repository on 7 December 2026, found through the GitHub search, and the second sample had 84 real files, 13 over 23.5 KB. Both samples are by stars and not representative.
- One person, one machine.

## Sources

- My own files: the copy of the messages I typed, the session logs, my rule notes and the check files, the rules files and their saved copies, the detail file and the transcripts, read-only
- [How Claude remembers your project](https://code.claude.com/docs/en/memory): CLAUDE.md, auto memory, `.claude/rules/` with `paths:` and the size guidance, read on 9 December 2026
- [Hooks reference](https://code.claude.com/docs/en/hooks): the Stop hook and its limit of eight blocks in a row, read on 9 December 2026
