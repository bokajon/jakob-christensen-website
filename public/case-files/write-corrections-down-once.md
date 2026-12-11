# 7 Rules + 5 Habits to stop repeating corrections

Jakob Christensen · 2026-12-11

My setup: one person on Windows 10, working alone, with changes going straight onto the main branch without a review.

Measured 31 October to 7 December 2026 with Claude Sonnet 5 in Claude Code, file sizes up to 11 December 2026, plus a controlled test of the link rule and the link check on 10 December (80 runs) and two small tests of rules 1 and 5 (10 and 31 runs).

**Short finding.** I gave my agents the same corrections again and again. Writing each one into my rules file made the file grow until I had trimmed it five times in eleven days, the last time by 86 percent, and two days later the file was 19 percent bigger again. These 7 rules for your agents and 5 habits for you are what I would set up so that a correction is written down once with a check, stays one short line, and the file stays short without losing a rule. On 10 December I tested two fixes for my missing-link corrections in 80 controlled runs: a one-line rule to link every file the agent names, and a check that stops a reply naming a file without a link (see Did the rule or the check work?).

**Relevant skills:** [/now-and-then](https://jakobchristensen.com/skills/now-and-then/), [/fresh](https://jakobchristensen.com/skills/fresh/), [/nothing-lost](https://jakobchristensen.com/skills/nothing-lost/)

A correction I have to give a second time costs me more than the first one, because by then I believed the problem was solved. I searched five weeks of my own messages for three things I knew I had said more than once. I told the agent eight times between 10 and 27 November to hand me a link I can click whenever it points me at a result. I told it six times between 25 November and 6 December that a line of text should not break early. The third is a permission, not a correction: the agent may publish finished work without asking, and I answered at least 46 times with a one-line yes.

Writing each of them into my rules file was the obvious answer, and it has a cost of its own. The agent reads the whole file at the start of every session, so every rule is paid for on every request. My global file went from 8.3 KB on 7 November to 29.0 KB on 29 November. I trimmed it that day and on 3 and 6 December, yet on 7 December it stood at 28.0 KB, only 1 KB under its size before the first trim. A fourth trim that day brought it to 23.5 KB. On 9 December a fifth trim, a reset of all my rules, took it from 24.5 KB to 3.4 KB and moved the old text word for word into a second file. On 11 December it stood at 4.1 KB (4,076 bytes). The file for this website grew from 0.5 KB to 14.1 KB in the two weeks up to 7 December and had not been trimmed by then. On 11 December it stood at 9,197 bytes, so it was cut at some point after that.

The rules and the habits together form one loop. When the same correction comes a second time, the agent writes it as one short line into the rules file. The date, the incident and the reasoning go into a second file that is read only when needed, and a script checks the rule where it can. When the file crosses a size set in advance, I trim it with a backup and a line-by-line check that nothing got lost, and the next correction starts the loop again.

Rule of thumb: **Write a correction down the second time, as one short line.** Keep its story in a second file, add a check where a script can, and trim at a size set in advance.

### How often I repeated myself, 31 October to 7 December

- Publish finished work without asking, a permission answered with a one-line yes: at least 46
- Give me a link I can click when you point me at a result: 11 (8 before 28 November, 3 after)
- Do not break lines of text early: 6

Counted in a local copy of the messages I typed, plus 1,548 messages that the copy had left out and that I recovered from the session logs. The link and line-break messages were read one by one, and the yes answers were found by their wording.

### Replies naming a file without a link fell from 25.6 % to 13.0 % once the rule and the check were in place

- 10 to 26 November, before the rule and the check: 25.6% (1,931 of 7,557 replies)
- 27 November to 7 December, with the rule as its own line and the check: 13.0% (845 of 6,520 replies)

Measured with the same check, run afterwards over every reply that ended a turn, in the wording the agent wrote first. That gives the 7,557 and 6,520 replies. Counted from the check's own entries in the session logs, it stopped 669 replies that named a file without a link in the second stretch, out of 8,018 turns (8.3%). Each of these is a correction I would otherwise have had to notice myself.

### Size of my global rules file, 7 November to 11 December

- 7 Nov: 8.3 KB
- 29 Nov, before the first trim: 29.0 KB
- 7 Dec, before the fourth trim: 28.0 KB
- 9 Dec, before the fifth trim: 24.5 KB
- 9 Dec, after the fifth trim: 3.4 KB
- 11 Dec, two days later: 4.1 KB

Sizes in kilobytes, taken from saved copies of the file and from the times an agent wrote the whole file. The two sizes of 9 December are 24,521 and 3,429 bytes, and the size of 11 December is 4,076 bytes.

## Rules for your agent

*Paste into CLAUDE.md or AGENTS.md.*

Claude Code reads CLAUDE.md and Codex reads AGENTS.md at the start of every session. Paste the rules into the file your agent reads.

1. **When your human gives you the same correction a second time, write it as a rule with a trigger and add a check.** *Evidence: Tested.* Write it into the rules file in that turn as one short line that says what you do and when. First search the file for a line that already covers the topic, and sharpen that line without making it longer if its trigger fits the moment. Then add a check that runs when you finish, for example a Stop hook that sends you back when a reply names a file without a link.

   Why: A rule alone was not enough. In the controlled test the rule alone left 24% of the file names in the last reply without a link, and the rule with a check brought it to 5%. I had gone on repeating the link correction because the old rule never matched the moment (rule 3) and nothing enforced it (rule 4). The file also grew through lines I already had: the average rule line went from 289 to 485 characters in the month, while the number of lines went from 23 to 55. So an existing line is sharpened and no new one is added.

   Effect measured: in the controlled test, 150 of 638 file names (24%) had no link in the last reply with the rule alone, against 26 of 502 (5%) with rule and check, and 9 of 20 last replies were fully linked against 15 of 20. With 20 runs per group the intervals for fully linked last replies overlap (26 to 66% against 53 to 89%), so the test does not show that the check adds to the rule. In my real sessions my link corrections did not fall meaningfully: 8 in 5,310 messages before 28 November, 3 in 2,179 after. So Tested here covers the writing, and not the result in daily use. In a second test of 10 headless runs (Claude Code 2.1.337, Sonnet), an agent with the rule wrote a repeated correction (tabs, not spaces) into its rules file in the turn of the second request in 5 of 5 runs, and the next session used tabs in 5 of 5. Without the rule it wrote nothing and the next session used spaces in 5 of 5. The test used one clear correction and a nearly empty rules file, so it does not show what happens with a long file or a correction in other words.

2. **Do not turn every correction into a rule.** *Evidence: Observed.* A correction stays out of the rules file when it is about one task or one file, when it is a taste that may change next week, or when an existing line already covers it, so you sharpen that line. A permission that applies every time is the exception and becomes a standing line at once (rule 5).

   Why: Writing everything down more than tripled my global file in three weeks. Of the 85 edits that month, 79 made it longer, by 17.6 KB together. I did not count how many corrections this rule would have kept out, so it is the rule I would set, not one I tested.

3. **Start every rule with the moment it applies.** *Evidence: Tested.* Name the moment by what you do, for example "whenever you name a file", not by what you were told to do.

   Why: The old rule about links sat inside the longest line of my file and applied only when the agent was told to point me at something. A result list with a folder path and bare file names never matched, so the rule never fired. Its own line with the trigger "you name a file" fixed it.

   Effect measured: together with rule 4, the share of replies that named a file without a link fell from 25.6% to 13.0%. The line and the check arrived together, so those numbers cannot say how much of the drop is the trigger. In the controlled test the rule alone removed about three quarters of the missing links in the first reply (150 of 638 file names without a link against 489 of 489 with neither). Of 20 last replies, 9 were fully linked, against 0 of 20 with neither the rule nor the check.

4. **Where a script can check the rule, add a check that runs when you finish.** *Evidence: Tested.* A rule says what to do and a check notices when you did not, so give a rule a check whenever the break is visible in the text. In Claude Code, a hook can enforce this: a Stop hook runs a script when the agent finishes and can send the agent back to work, and Claude Code ends that loop itself after eight blocks in a row.

   Why: The link rule had nothing that enforced it, which is why I had to repeat it. Even with the check, the agent still forgot the link in about one reply in eight.

   Effect measured: replies that named a file without a link fell from 25.6% before the rule and the check to 13.0% with both. On single days the share of replies without a link was 7.1 to 11.9% from 30 November to 3 December, and back at 16.2 to 22.2% from 4 to 7 December. The check also stopped 669 replies that would have reached me without a link. The rule and the check arrived together, so these numbers do not show that the check alone caused the drop. In the controlled test the check alone cut the file names without a link in the last reply from 489 of 489 (no rule, no check) to 23 of 908 (3%), and 12 of 20 last replies were fully linked.

5. **Write down in your rules file where permissions are logged, and ask only for what the log does not cover.** *Evidence: Observed.* Name the file where permissions are logged in your rules file. Write a permission that applies every time into that file as a standing one, name the exact action, and look there before you ask.

   Why: Before 1 December my only message to an agent was a yes to push or deploy 36 times, in 33 sessions, 10 of them on one day. Messages I recovered from the session logs add at least 7 more, 6 before 1 December and 1 after. Each time I had already given the same answer in another session. I tested the first wording of this rule ("look up a permission before you ask again") in 31 headless runs (Sonnet). It did not work alone: when the rules file did not name the log, 0 of 6 runs looked at it and all 6 deleted files in a folder that the log said to leave alone. When the rules file named the log, it was read in 10 of 10 runs of one version, with and without the rule, so the pointer did the work and not the rule. Reading the log did not guarantee obeying it, since 2 of 5 runs in each group deleted in that folder anyway. No run asked again for the permission, so the repeat I saw in my sessions did not show up in the test, and a headless run cannot ask.

6. **Keep a rule in the file as a short instruction and move its history to a second file.** *Evidence: Observed.* Put the date, the incident and the reasoning into a detail file that you read only when you act on that rule, and leave one line with the instruction in the rules file. In Claude Code, name the detail file by its path and do not import it with `@path`, because an imported file loads together with the file that imports it.

   Why: Every trim kept the old wording in a second file, which grew from 98 KB on 3 December to 127 KB after the fourth trim on 7 December, while the rules file stayed between 26 and 30 KB until that trim. On 9 December the fifth trim moved the whole old text of the rules into that file as one section: it grew from 141 KB to 173 KB, more than the 21 KB the rules file lost. I did not check what else went in.

7. **Write down the size at which you trim, back up the old text, and trim when the file crosses that size.** *Evidence: Observed.* Pick a size in bytes for the rules file, check it at the end of a session that changed it, and trim at once when it is above that size, because every always-loaded line adds tokens to every request. Before you trim, copy the whole file to a dated backup, move text word for word, and compare line by line before you finish. In Claude Code, a file over the recommended 200 lines gets a warning at startup and in `/status`, but that counts lines and not bytes, so the size you write down is still yours to check.

   Why: The reason is cost and nothing else: the agent loads the whole file on every request, so each line adds tokens every time. I do not trim because a shorter file is followed better, since my length test found the rules followed up to 120 KB (see the chapter "The four measurements"). After the first trim the file went from 21.5 KB to 26.5 KB in three days and to 29.7 KB in four. Each of my second, third and fourth trims started when the file was already above 27 KB, so a size written down in advance would have started each trim earlier. Two days after the fourth trim it stood at 24.5 KB again.

   The fifth trim, on 9 December, is the strongest case for this rule so far. The global file went from 24,521 to 3,429 bytes, 86 percent less, against 26 percent less for the first trim and 16 percent less for the fourth. It now states its own budget of about 1,200 tokens in its first lines, and its 3,429 bytes are about 860 tokens at four bytes per token (4,076 bytes are about 1,020 tokens, still under that budget). Before I cut, I saved a copy of every file I changed, with a list of their hashes and a script that undoes everything. The old wording of every rule went word for word into the detail file, where all five trims left a copy (29.0 KB for the first), and a line-by-line check found no missing line in the global file. Two days later the file stood at 4,076 bytes, 19 percent more than after the reset (against today's file the cut is 83 percent). So it does grow again, but I measured this once, and I do not know how fast it goes on.

What these rules cost: the seven rules above are 2,212 characters as downloaded, which is about 550 tokens by the rough rule of four characters per token. My own file cost 9,221 tokens at the start of each session before the fourth trim and 7,817 after it. I did not count the file after the fifth trim in tokens.

## What Claude Code already does for you

Claude Code has built-in versions of some parts of this loop. I read its documentation on 9 December 2026 and measured none of them.

- **Auto memory.** Claude Code can save notes for itself from the corrections you give it. It is on by default in local sessions, and the first 200 lines or 25 KB of its index file load at the start of each session. That covers part of rules 1 and 6 without a line in your rules file, but the notes are context and not enforced, so rule 4 still applies.
- **The same trigger.** The documentation tells you to add a line to your rules file when Claude "makes the same mistake a second time", which is rule 1.
- **A size target.** The documentation aims for under 200 lines per file and says that longer files lower how well the agent follows them. My own length test did not show that for plain rules (they held up to 120 KB), so I trim for cost only (rule 7). The documentation counts lines, and a line can be long: the file I reset on 9 December had 76 lines and 24.5 KB.
- **Rules for some files only.** A file in the folder `.claude/rules/` that starts with a `paths:` list loads only when the agent works on matching files, for example `src/api/**/*.ts`. Without `paths:` it loads at the start of every session. That suits instructions for one kind of file, not the history of a rule (rule 6).

## Habits for you

*An agent cannot do these.*

1. **Say a correction so that it fits in a rule.** *Evidence: Observed.* Name the thing, the moment it applies and what should happen, for example "when you point me at a result, give me the link".

   Why: A correction like "remember this" has no moment in it, so neither the agent nor I can put it into a file. The corrections that held were those where I could write the moment and the action as one sentence.

2. **When the same correction comes a second time, ask why the agent missed it.** *Evidence: Observed.* Ask the agent to find where the rule is, what triggers it and why that did not fire, before you ask it to try harder.

   Why: After my eighth message about links I asked exactly that, and the answer was a rule hidden in a long line with a narrow trigger. Seven messages asking the agent to remember it better had not worked.

3. **Once a week, count your repeats and weigh the file.** *Evidence: Observed.* Search your own messages for the words you use when you repeat yourself and list the corrections that appear three or more times. Run one command that prints the size of the rules file in bytes and its number of lines, and keep both results in a note with the date.

   Why: Check the tool you count with, not only the numbers. The copy of my messages showed three line-break corrections, and the real count was six, because the copy had dropped some of my messages (see the counting trap at the end of the page).

   My global file is not under version control, so I could rebuild its history only from four moments when an agent wrote the whole file and from my backups before trims, with no values for the days in between.

4. **Put the rules file under version control.** *Evidence: Observed.* Keep the file in a folder that git tracks, or copy it into one when you change it, so each change has a date and a size.

   Why: The file for this website is tracked, and its 43 changes gave me an exact curve in minutes. For the global file the same question took a scan of about 3,000 transcripts.

5. **When a second tool reads a copy of the file, keep the two texts identical and compare them after each change.** *Evidence: Observed.* Run a diff of the file and its copy, or compare their hashes, and fix any difference at once unless you write down why a line differs.

   Why: On 7 December my Codex copy was 25.7 KB against 23.5 KB for the Claude file. The diff showed nine changed lines: the copy still held lines that the Claude file had moved into hooks, and I found that only by measuring. After the reset on 9 December both files are 3,429 bytes, and a byte-for-byte comparison and their SHA-256 hashes confirm they are the same text. Two identical files cannot drift apart, so keeping them identical is cheaper than keeping a list of differences.

## Did the rule or the check work?

On 10 December I ran a controlled test of the link rule against the link check. Sonnet 5.5 answered five read-only questions about my game repository, for example which files make up the glacier terrain physics, and had to name files in its answer. Each question ran 4 times in each of four groups, 80 runs in all and all 80 valid. The four groups were: no rule and no check, the rule as one line in the rules file, the check as a Stop hook that sends the agent back when a reply names a file without a link, and both. Afterwards I counted the file names in the replies that had no link.

| Group | Runs | File names without a link, first reply | File names without a link, last reply | Last reply fully linked | Cost per run |
|---|---|---|---|---|---|
| No rule, no check | 20 | 489 of 489 (100%) | 489 of 489 (100%) | 0 of 20 | 0.11 dollars |
| Rule only | 20 | 150 of 638 (24%) | 150 of 638 (24%) | 9 of 20 | 0.14 dollars |
| Check only | 20 | 470 of 470 (100%) | 23 of 908 (3%) | 12 of 20 | 0.15 dollars |
| Rule and check | 20 | 149 of 748 (20%) | 26 of 502 (5%) | 15 of 20 | 0.15 dollars |

Without the rule and the check the agent linked no file in any run. The rule alone removed about three quarters of the missing links in the first reply, and the check alone brought the last reply from 100% down to 3%, because the hook sent the agent back 2.0 times per run on average. The two together had the most fully linked last replies, 15 of 20 against 9 of 20 for the rule alone. But the 95 percent intervals for the share of fully linked last replies (53 to 89% for rule and check, 26 to 66% for the rule alone) overlap, so 20 runs per group cannot show that rule and check together beat the rule alone. The rule cost about 0.02 dollars more per run than no rule (interval 0.01 to 0.03), the check about 0.04 dollars (0.03 to 0.05).

So in this test the rule works on the first reply, the check works on the last, and neither reaches every reply. This is a test of one model on one repository with read questions only, 20 runs per group, so it does not show how the two behave in my real sessions, where 13.0% of replies still named a file without a link.

## What else I measured

I tested more questions about why the file grows and whether it matters: its rule lines got longer, and text that scripts add to each session grew by more than the first trim had saved. My plain rules, for example the informal "du" in German answers and no dashes, held at every file size up to 120 KB, and only two rules for colour marks (a red and an orange circle at the start of a line) dropped out. The four questions are in the chapter "The four measurements" below.

## Run it on your own logs

The script [count-rule-file-edits.mjs](https://jakobchristensen.com/case-files/write-corrections-down-once/count-rule-file-edits.mjs) counts how often an agent wrote or edited one file in your own Claude Code session files, for example your global rules file, and on which days. It counts every Edit, MultiEdit and Write call on that file once, and it reads but never changes anything. Edits you made by hand or with a script are not seen, and neither are sessions whose files are already deleted. Give it the path of the file, and start it with Node 18 or later:

```
node count-rule-file-edits.mjs <path to your rules file>
```

It prints the total, the number of session files, the first and last day and a count per month. Add `--until 2026-12-07` to stop at the end of a day, and `--list` for one line per edit. The count shows how often the file was touched, not how much each edit added, so read it next to the size of the file.

## The four measurements

A count of a few runs is loose, so where it matters I give a 95 percent interval, the range of true rates that would still produce that count.

### Did the rule lines get longer?

I counted every list item as one rule line. The average line went from 289 characters on 7 November (23 lines) to 485 on 7 December (55 lines), and the longest from 810 to 2,195 characters. From 2 to 7 December the file went from 52 to 55 rule lines and grew by 1.4 KB, which three lines of the average length explain on their own, so the longer lines are the finding of the month and not of those days. The fourth trim removed nine lines but left the longest one.

### Does text from scripts add to the cost?

Hooks add text to the agent's context, for example when a session starts. The average hook text per session went from 1,180 characters (about 470 tokens) in early November to 9,094 (about 3,640 tokens) between 29 November and 2 December, and fell to 1,569 (about 630 tokens) on 7 December. After the first trim, which took 2,230 tokens out of the file, the hook text grew by about 3,170 tokens. I did not test why.

### Are other people's rules files this big?

From the 300 GitHub repositories with the most stars I fetched the CLAUDE.md and AGENTS.md at the top. Apart from 35 pointer files under 100 bytes, the other 171 files have a median of 7,189 bytes, and 16 are over 23.5 KB, the size of mine after the fourth trim. A second sample, repositories tagged claude-code, gave a median of 7,768 bytes. So a large personal file is not unusual at the top end, but most files are much smaller.

### Does a long rules file change what the agent follows?

I sent short tasks to Claude Sonnet 5 through `claude -p`, with a version of my rules file as the project rules file and no tools, and a script or a blind second model checked the answers. The plain rules held, such as the informal "du" in German answers and no dashes. With the files of 7 November (8.3 KB), 7 December before the fourth trim (28.0 KB) and after it (23.5 KB), "du" in German came in 27 of 27, 24 of 25 and 25 of 26 answers and no dashes appeared in 78 of 78 answers. In a size series from 8.3 to 120.7 KB with my detail file as padding, "du" came in 71 of 72 answers, no dashes in 72 of 72 answers, number ranges in 16 of 16, the rule about the first sentence in 30 of 32 and the phrase "not checked" in 8 of 8, while the input of one run grew from about 6,050 to about 47,326 tokens. For one checkable rule, ending every answer with the marker [R-7], the position of that rule in the 23.5 KB file made no difference: 19 of 20 near the top, 20 of 20 in the middle and 18 of 18 at the bottom, against 20 of 20 with the rule alone and 0 of 20 without it.

Only two marks dropped out, a red and an orange circle at the start of a line that my rules ask for in certain answers. With ten tasks per mark and 20 answers per file version, red came in 20 of 20 answers with the 8.3 KB file, against 3 of 20 with the 28.0 KB file and with the 23.5 KB file (95 percent interval 5 to 36 percent), and orange in 20 of 20, 9 of 20 and 6 of 20. The marks rule from 7 November in the 23.5 KB file brought them back (15 and 14 of 20), so its wording mattered, and today's wording near the top of a padded file kept them at every size up to 120.8 KB (33 of 40 red, 34 of 40 orange), so length alone did not drop them. In my real sessions, 46,439 answers from 22 October to 7 December, the share of answers that started with the orange circle is about half after the file grew past 29 KB (6.5 to 8.6 percent of answers, against 13 to 16 percent before), but the model, the hooks and the rules changed in the same weeks, so that is an association and not a cause. What a longer start costs in money is measured in [Case #007](https://jakobchristensen.com/case-files/price-every-line-of-your-rules/).

## Claims checked

| Claim | What I found |
| --- | --- |
| "If you say it once, the agent will remember." | Not in my data. The link correction took eight messages, and the rule that existed already did not fire, because its trigger was too narrow. |
| "A rule in the file is enough." | No. My link corrections stayed at the same rate after the rule (8 in 5,310 messages before, 3 in 2,179 after), and each of the three later ones was about a kind of link the check did not cover yet. With the rule as its own line and a check, 13.0% of the agents' replies still named a file without a link, against 25.6% before, and on 4 to 7 December the daily share was back at 16.2 to 22.2%. The check stopped 669 of those replies before they reached me. In the controlled test with the rule alone, 9 of 20 last replies were fully linked, with the check alone 12 and with both 15, so the rule helps with the first reply but is still not enough. |
| "A permission given once is given for good." | Only if it is written down as a standing one. Before I wrote it down I typed a yes at least 42 times, and at least four more after 1 December. |
| "Write every correction into the rules file." | Not every one. Doing that more than tripled my global file in three weeks. |
| "A trim makes the file short for good." | Not for the first four trims. After the first the file was back near its old size within three days, and two days after the fourth it was still large. The fifth cut it by 86 percent, and two days later the file was 19 percent bigger again (4,076 bytes against 3,429), so it does grow back. |
| "Trimming deletes rules." | Not in my case. Each trim kept the long wording in a second file, which grew by 27 KB from 3 to 7 December (98 to 125 KB, before the fourth trim), and after the fifth a line-by-line check found no missing line in the global file. |
| "Only the rules I add make the file grow." | Not in my data. In a month the rule lines went from 23 to 55 and the average line from 289 to 485 characters, so lines I already had got longer too. |

## How the numbers were measured

### Summary

- I searched my messages from 31 October to 7 December for three things I knew I had repeated, and read the link and line-break matches one by one. For the link correction I also ran the check afterwards over every reply that ended a turn, to see what the agent did and not only what I said.
- I read the size of my global rules file from whole-file writes, from the copies I saved before trims and from the file itself, and the size of the website's file from its version history.
- On 10 December I ran a controlled test of the link rule against the link check: 5 read-only questions, 4 runs each in 4 groups, 80 runs, all valid. Last replies fully linked: 0 of 20 with neither, 9 with the rule alone, 12 with the check alone, 15 with both.
- Unless a rule says Effect measured, its numbers show the problem, not whether the rule fixed it.

### Measurements

| What | Value | Where it comes from |
| --- | --- | --- |
| Messages I typed | 9,979, 31 October to 7 December (8,431 from the copy plus 1,548 recovered, so 15.5% were missing from the copy) | local copy, session logs |
| My link corrections, before | 8 in 5,310 messages, on 10, 20, 24 (twice), 25 and 27 (three times) November | read one by one |
| My link corrections, after | 3 in 2,179 messages, on 28 November and twice on 2 December | read one by one |
| My link corrections since the last gap was closed | 0 in 903 messages, 2 December 22:40 to 7 December (1.4 expected at the old rate) | read one by one |
| Agent replies that named a file without a link, 10 to 26 November | 25.6% (1,931 of 7,557) | the same check, run afterwards over every reply that ended a turn, in the wording written first |
| Agent replies that named a file without a link, 27 November to 7 December | 13.0% (845 of 6,520), daily values from 7.1% to 11.9% on 30 November to 3 December and 16.2% to 22.2% on 4 to 7 December | the same check, run afterwards |
| Replies the check stopped, 27 November to 7 December | 669 for files without a link in 8,018 turns (8.3%), 759 (9.5%) when chat links, web addresses and page addresses also count | the entries the check wrote to the session logs |
| One-line yes answers to push, deploy or publish | at least 46: 39 counted in the copy (36 before 1 December, 3 after) plus at least 7 in the recovered messages (6 before, 1 after) | found by their wording, not read in context |
| Line-break corrections | 6: 25 November, 26 November and four times on 6 December | read one by one |
| Global rules file | sizes before and after each trim, 7 November to 9 December and 4,076 bytes on 11 December, and 76 lines before and 25 lines (16 rules) after the fifth trim | saved copies, whole-file writes, the file itself |
| Trims of the global file | 5, on 29 November, 3, 6, 7 and 9 December | detail file, my notes |
| Rule lines in the global file | 52 on 2 December, 55 on 7 December before the fourth trim, 16 on 9 December after the fifth | saved copies, the file |
| Copy of the file for Codex | 25.7 KB on 7 December, 25,938 bytes before and 3,429 bytes after the reset on 9 December, then identical to the Claude file | saved copy, `cmp` and SHA-256 |
| Detail file | 98 KB on 3 December, 125 KB before and 127 KB after the fourth trim on 7 December, 141,324 bytes before and 172,908 bytes after the fifth trim on 9 December | saved copy, the file itself |
| Website rules file | 0.5 KB on 23 November, 14.1 KB on 7 December, 43 changes, 9,197 bytes on 11 December | version history |
| Edits to the global file found in transcripts | 85 edits in 51 transcripts, all 85 with a date, up to 20:16 UTC on 7 December. Counted to the end of 7 December the script finds 90 in 53 | scan of the transcripts, and the script [count-rule-file-edits.mjs](https://jakobchristensen.com/case-files/write-corrections-down-once/count-rule-file-edits.mjs) with `--until 2026-12-07T20:16:21Z` |
| Tests with short tasks | link rule and check 80 runs (4 groups), 90 runs (3 file versions), 160 marks runs (4 file versions), size series 80 runs plus 16 replacement runs and 80 marks runs, place of the marks rule 80 runs, position of one rule 100 runs, repeated correction (rule 1) 10 runs, permission lookup (rule 5) 31 runs | `claude -p`, scripts and a blind second model |
| Real sessions | 46,439 answers from 22 October to 7 December, 4,124 transcripts | scan of the transcripts, one day recounted |

### Counting trap: check the tool you count with

My rules file said I gave the line-break correction more than five times and the copy of my messages showed three, so I trusted the copy. That was wrong because the copy had left out every message that the app had put a notice in front of, which was 15.5% of all my messages. With those recovered from the session logs the line-break count is six, and the link count went from five to eight. Test the tool you count with against a second source before you trust the number.

### Counting trap: the edits are dated, but they are not a curve

I scanned the transcripts for every write and edit of the global file and found 85, all with a date. The script gives the same 85 in 51 transcripts when it stops at 20:16 UTC on 7 December. My first scan did not keep its time, so I found that moment by trying. The 5 edits after it (90 in 53 transcripts by the end of 7 December) are not in the 85, and the labels and sums on this page use the 85. The trims are whole-file writes without a size I could read, so the sizes come from the saved copies. The first scan read 2,941 transcripts and a later scan of hook texts 3,437, and I did not trace the difference.

### Method and limitations

- A search finds only the wording I searched for, so a correction in other words is not counted and the numbers are a floor.
- The yes answers were found by their wording and not read in context, so a few may answer another question. I give no rate per 100 messages for them, because the 39 come from the incomplete copy.
- The check run afterwards counts every file name with an extension, even when the file does not exist, so it counts somewhat too much, in both stretches alike.
- The two stretches differ in length and in the work I did, and the daily share moved. I did not check why.
- The days of the rules and checks come from my notes and file dates, not from a log of when each one was active. From these sessions alone I could not tell whether the rule or the check caused the drop in the agents' misses, which is why I ran the controlled test of 10 December.
- Only some moments of the file size are known exactly, and the other sizes come from copies saved before a trim. The sizes right after the second and third trim were not saved. The sizes after the fourth and fifth trim were saved, and those of 9 December are bytes, so the 86 percent is a ratio of bytes.
- The 29.0 KB before the first trim is the saved long form in the detail file with its own heading. The rule text alone is 28.8 KB (28,766 bytes), and I counted 9,437 tokens in that rule text.
- Tokens are the model's own count, made with Claude Code on Claude Sonnet 5, minus a fixed baseline for the empty request (621 tokens on 7 December, 639 before), and each file was counted twice. Kilobytes are bytes divided by 1,000. Other models, Codex included, give other counts.
- I did not measure whether the agents followed the rules better or worse after a trim, only whether versions of the file differ in how often a short task gets the rules applied. Rule 7 therefore gives only the cost reason, the tokens that every always-loaded line adds to each request, and no claim that a shorter file is followed better: in the length test the plain rules were followed even at 120 KB.
- Rule 1 rests on the controlled test of 10 December: 20 runs per group are too few to show that rule and check together beat the rule alone, and in my real sessions the link corrections did not fall meaningfully (8 in 5,310 messages before, 3 in 2,179 after). The test of the writing itself (10 runs, 5 per group) used one clear correction and a nearly empty rules file. Rule 5 rests on 31 headless runs in which no run asked again, so the problem the rule targets did not show up there.
- The tests used Claude Sonnet 5 without tools and without the hooks of a real session, so they show only the first answer to a short task. I wrote the tasks myself, intervals are Wilson intervals at 95 percent, and the padding of the size series is text from my own detail file without marks, dashes or first-sentence lines. In the first round of the test, with one task per mark and 30 runs per file version, the red mark could be checked in only 7 answers and the orange mark in only 8. The later marks test behind the numbers above used ten tasks per mark and 20 answers per file version.
- The shares per day in my real sessions come from the main transcripts of all projects on this machine, without helper agents. A recount of 5 December (205 answers) with a second script agreed, and the German check was right on 19 of 20 answers by hand. The scripts are not published.
- The labels of the edits are Claude Sonnet 5's judgement, and 14 of the 18 edits made while a retrospective skill was running are unclear. The public sizes are bytes of the first CLAUDE.md or AGENTS.md at the top of each repository on 7 December 2026, found through the GitHub search, and the second sample had 84 real files, 13 over 23.5 KB. Both samples are by stars and not representative.
- The controlled test of 10 December ran one model on one repository with five read-only questions, 4 runs per question and group. Its intervals are Wilson intervals at 95 percent for the share of fully linked last replies, and the cost interval comes from 10,000 resamples. A file name counts when it ends in ts, tsx, js, mjs, json, md, css or html and stands outside a markdown link. A link counts even when its path is not absolute, and the hook uses the same pattern as the count, so it sees exactly what I counted.
- One person, one machine.

## Sources

- My own files: the copy of the messages I typed, the session logs, my rule notes and the check files, the rules files and their saved copies, the detail file and the transcripts, read-only
- [How Claude remembers your project](https://code.claude.com/docs/en/memory): CLAUDE.md, auto memory, `.claude/rules/` with `paths:` and the size guidance, read on 9 December 2026
- [Hooks reference](https://code.claude.com/docs/en/hooks): the Stop hook and its limit of eight blocks in a row, read on 9 December 2026
