# 4 Rules + 3 Habits to keep your rules file short

Jakob Christensen · 2026-12-07

My rules file kept growing, and I trimmed it four times in nine days. The first three trims left it about where it started, and only the fourth brought it clearly lower. These 4 rules for your agents and 3 habits for you are what I would set up so that a rules file stays short without losing a rule.

**Relevant skills:** [/nothing-lost](https://jakobchristensen.com/skills/nothing-lost/), [/now-and-then](https://jakobchristensen.com/skills/now-and-then/)

A rules file that only grows costs me on every request, because the agent reads all of it at the start of every session. My global file went from 8.3 KB on 7 November to 29.0 KB on 29 November, and I trimmed it that day to 21.5 KB. Four days later it was 26.5 KB again. I trimmed it twice more, on 3 and 6 December, and on 7 December it stood at 28.0 KB, about 1 KB under the size it had before the first trim. A fourth trim later that day brought it to 23.5 KB, about 5 KB under the size before the first trim. The file for this website grew from 0.5 KB to 14.1 KB in two weeks and was never trimmed at all.

Rule of thumb: **A trim without a size limit only buys you a few days.** Keep each rule short, move its history into a second file, and decide in advance at what size you trim again.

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

1. **When you add a rule, first change the line that already covers the topic.** Search the file for the topic, extend or sharpen the line you find, and add a new line only when none fits.

   Why: The number of rule lines in my file barely moved, from 52 on 2 December to 55 on 7 December, before the fourth trim, but the file got 1.4 KB bigger in the same days, because the existing lines got longer. The longest line is now 2,195 characters, and the average is 329.

2. **Keep a rule in the file as a short instruction and move its history to a second file.** Put the date, the incident and the reasoning into a detail file that you read only when you act on that rule, and leave one line with the instruction in the rules file.

   Why: Every trim I made kept the old wording in a second file: it grew from 98 KB on 3 December to 125 KB on 7 December and to 127 KB after the fourth trim, while the rules file stayed between 26 and 30 KB until that fourth trim brought it to 23.5 KB. The agent reads the first one every time and the second only when it needs it.

3. **Before you trim, save the old text and check that every old line is still somewhere.** Copy the whole file to a dated backup, move text word for word, and compare line by line before you finish.

   Why: I made four trims in nine days, and each left a copy of the old wording in the detail file, 29.0 KB for the first one. That is why I could look up what a rule said before it was shortened, and why a rule I regretted cutting could come back unchanged.

4. **Write down the size at which you trim, and trim when the file crosses it.** Pick a size in bytes for the rules file, check it at the end of a session that changed it, and trim at once when it is above.

   Why: After the first trim the file went from 21.5 KB to 29.7 KB in four days. Each of my last three trims started when the file was already above 27 KB, so a size written down in advance would have caught them earlier.

Every line in a rules file is read on every request. The four rules above are 826 characters. Claude Sonnet 5 counts them as 238 tokens. My own file is 23.5 KB after the fourth trim, which is 7,817 tokens at the start of each session. Before that trim it was 28.0 KB and 9,221 tokens.

## Habits for you (an agent cannot do these)

1. **Weigh the file once a week and write the number down.** Run one command that prints the size in bytes and the number of lines, and keep the result in a note with the date.

   Why: My global file is not under version control. I could rebuild its history only from four moments when an agent wrote the whole file and from the backups I had made before trims, so I have no value for the days in between.

2. **Put the rules file under version control.** Keep the file in a folder that git tracks, or copy it into one when you change it, so each change has a date and a size.

   Why: The file for this website is tracked, and its 43 changes gave me an exact curve in minutes. For the global file the same question took a scan of 2,941 transcripts.

3. **When a second tool reads a copy of the file, compare the two after each change.** Run a diff of the file and its copy and write down on purpose which lines differ and why.

   Why: My Codex copy is 25.7 KB against 23.5 KB for the Claude file, and the diff shows nine changed lines, because the copy keeps the lines that the first file moved into hooks. I found the difference only because I measured it.

## Claims checked

Here are three statements about trimming a rules file, and what I found for each.

| Claim | What I found |
| --- | --- |
| "A trim makes the file short for good." | Not in my data. After the first trim the file was back to 26.5 KB within three days and to 29.7 KB within four. |
| "Trimming deletes rules." | Not in my case. Each trim kept the long wording into a second file, which grew by 27 KB in four days, so the text is still there when I need it. |
| "Only the rules I add make the file grow." | Not in my data. The number of rule lines rose from 52 to 55 while the file grew by 1.4 KB, because the lines I already had got longer. |

## How the numbers were measured

### Summary

- I read the size of my global rules file from the times an agent wrote the whole file, from the copies I saved before trims and from the file itself, and the size of the website's file from its version history. I counted rule lines and named checks in each saved copy.

### Measurements

| What | Value | Where it comes from |
| --- | --- | --- |
| Global rules file | 8.3 KB on 7 November, 29.0 KB on 29 November, 28.0 KB before and 23.5 KB after the fourth trim on 7 December | saved copies and whole-file writes |
| Trims of the global file | 4, on 29 November, 3, 6 and 7 December | from the detail file and my notes |
| Rule lines in the global file | 52 on 2 December, 55 on 7 December, before the fourth trim | counted in the saved copies |
| Detail file | 98 KB on 3 December, 125 KB before and 127 KB after the fourth trim on 7 December | saved copy and the file itself |
| Website rules file | 0.5 KB on 23 November, 14.1 KB on 7 December, 43 changes | version history |
| Edits to the global file found in transcripts | 85 edits in 51 transcripts, 4 with a date | scan of the transcripts |

### Counting trap: I could not date most edits

I scanned 2,941 transcripts for every write and edit of the global file and found 85, but only four carry a date. Adding up the edits would have given a total, not a curve, so the figure uses the saved copies and the whole-file writes instead.

### Method and limitations

- Only four moments have an exact date, and the other sizes come from copies saved before a trim. The sizes right after the second and third trim were not saved, so I cannot say how much each of them removed. The size after the fourth trim was saved.
- The size before the first trim comes from the saved long form in the detail file. With its own heading and introduction that section is 29.0 KB, and the rule text alone, with its headings set back one level, is 28.8 KB (28,766 bytes). The 9,437 tokens were counted on that rule text.
- Tokens are the model's own count, made with Claude Code on Claude Sonnet 5, minus a fixed baseline for the empty request, and each file was counted twice. The 7,817 tokens after the fourth trim were counted on 7 December against a baseline of 621 tokens measured again that day, because the baseline had dropped from 639 since the first counts. With that baseline the file before the fourth trim counts 9,220 tokens, one less than the 9,221 in the chart. Kilobytes are the size in bytes divided by 1,000. Other models, Codex included, give other counts.
- I did not measure whether the agents followed the rules better or worse after a trim.
- One person, one machine.

## Sources

- My own files: the rules files and their saved copies, the detail file and the transcripts, read-only
