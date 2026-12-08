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

   Why: The number of rule lines in my file barely moved, from 52 on 2 December to 55 on 7 December, before the fourth trim, but the file got 1.4 KB bigger in the same days, because the existing lines got longer. The longest line is now 2,195 characters, and the average rule line grew from 289 characters on 7 November to 485 on 7 December.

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

   Why: The file for this website is tracked, and its 43 changes gave me an exact curve in minutes. For the global file the same question took a scan of about 3,000 transcripts.

3. **When a second tool reads a copy of the file, compare the two after each change.** Run a diff of the file and its copy and write down on purpose which lines differ and why.

   Why: My Codex copy is 25.7 KB against 23.5 KB for the Claude file, and the diff shows nine changed lines, because the copy keeps the lines that the first file moved into hooks. I found the difference only because I measured it.

## Claims checked

Here are three statements about trimming a rules file, and what I found for each.

| Claim | What I found |
| --- | --- |
| "A trim makes the file short for good." | Not in my data. After the first trim the file was back to 26.5 KB within three days and to 29.7 KB within four. |
| "Trimming deletes rules." | Not in my case. Each trim kept the long wording into a second file, which grew by 27 KB in four days, so the text is still there when I need it. |
| "Only the rules I add make the file grow." | Not in my data. The number of rule lines rose from 52 to 55 while the file grew by 1.4 KB, because the lines I already had got longer. |

## What else I measured

After the first version of this page I tested eleven more questions about why the file grows and whether it matters. Some of them found little, and I list those too. The table gives the answer to each in one sentence and links to the details. A count of a few runs is loose, so where it matters the text gives a 95 percent interval, the range of true rates that would still produce that count.

| Question | Result |
| --- | --- |
| [Which parts of the file grew?](#which-parts-of-the-file-grew) | All nine parts grew between 7 November and 7 December, most the sections on how I work, on how to talk to me, on honesty and on subagents. |
| [Did the rule lines get longer?](#the-rule-lines-got-longer-and-the-trim-did-not-shorten-the-longest-ones) | Yes. The average rule line went from 289 to 485 characters, and the fourth trim removed nine lines but left the longest one. |
| [Does text from scripts add to the cost?](#text-that-scripts-add-to-the-session-is-part-of-the-cost) | Yes. After the first trim the hook text per session grew by about 3,170 tokens, more than the trim had removed. |
| [Why was the file edited?](#why-the-file-was-edited-from-the-edits-themselves) | 29 of 85 edits followed a correction after a mistake of the agent, 20 a request from me and 36 are unclear. |
| [Are other people's rules files this big?](#other-peoples-rules-files) | Most are much smaller, with a median of 7.2 KB, and 16 of 171 are over 23.5 KB. |
| [Does the position of a rule inside the long file matter?](#does-the-position-of-a-rule-inside-the-long-file-matter) | Not for one simple rule: 19 of 20, 20 of 20 and 18 of 18 at top, middle and bottom. |
| [Does a long file make agents follow its rules less often?](#does-a-long-file-make-agents-follow-its-rules-less-often) | Not for five of the seven rules I checked. The red and orange marks dropped, on one task each, which is too few runs to be sure. |
| [Is it the length or the wording that drops the marks?](#is-it-the-length-or-the-wording-that-drops-the-red-and-orange-marks) | The wording matters: with the old marks line in the 23.5 KB file the marks came back in 70 and 75 percent of the answers, against 15 and 30 with today's line. Today's line works too near the top of a file (see the row on 120 KB). |
| [Do marks and dashes in my real sessions move with the file size?](#do-the-marks-and-dashes-in-my-real-sessions-move-with-the-size-of-the-file) | The orange and red shares halve after the file grew past 29 KB, but the model, the hooks and the rules changed in the same weeks, so this is an association. |
| [Does the size matter up to 120 KB?](#does-the-size-of-the-file-matter-from-8-kb-up-to-120-kb) | Not for the rules I checked, which held at 8.3, 30.4, 60.0 and 120.7 KB. Today's marks line also worked at all four sizes (70 to 100 percent) when it stood near the top of the padded file, and the next question tests whether the place of the line matters. |
| [Does the place of the marks line in the file matter?](#does-the-place-of-the-marks-line-in-the-file-matter) | Probably a little: with the line at the top the marks came in 50 to 61 percent of the answers against 35 at its real place, but the intervals overlap, so it is a hint and not a finding. |


### Which parts of the file grew

I split each saved copy of my global file at its section headings and counted the bytes of each. Between 7 November and 7 December, before the fourth trim, the file grew from 8.3 KB to 28.0 KB, and every one of the nine parts grew. The largest gains were in the section on how I work (2.2 KB to 6.8 KB), the one on how to talk to me (1.1 KB to 4.9 KB), the one on honesty (0.6 KB to 3.9 KB, and 4.4 KB on 6 December) and the one on subagents and sessions (0.9 KB to 4.1 KB). Of the 4.5 KB that the fourth trim removed, 2.4 KB came out of the subagents and sessions section, 1.0 KB out of the one on code and 0.7 KB out of the one on how I work, while the talking section grew by 0.2 KB.

### The rule lines got longer, and the trim did not shorten the longest ones

I counted every list item of the file as one rule line and measured its length in characters. On 7 November there were 23 rule lines with an average of 289 characters, a median of 224 and a longest line of 810. On 7 December before the fourth trim there were 55 lines with an average of 485, a median of 350 and a longest of 2,195, and the five longest lines made up 31 percent of the rule text. After the fourth trim there were 46 lines with an average of 483, a median of 341 and the same longest line of 2,195, and the five longest now made up 36 percent. So the fourth trim removed nine lines and left the long ones as they were.

### Text that scripts add to the session is part of the cost

A hook is a small script that adds text to the agent's context, for example when a session starts or after a command. The transcripts keep that text, so I counted its characters per session, over all sessions that began in a period, including those without any hook text. An average session had 1,180 characters of hook text between 7 and 28 November, 9,094 between 29 November and 2 December, 3,639 between 3 and 5 December, 2,492 on 6 December and 1,569 on 7 December. In tokens, at the 0.4 tokens per character that I counted on a sample of the hook texts, that is about 470, 3,640, 1,460, 1,000 and 630. In the days after the first trim, which took 2,230 tokens out of the file, the hook text per session grew by about 3,170 tokens, most of it text added when a session starts. I did not test why it grew, and I did not check whether the transcripts hold every kind of hook output.

### Why the file was edited, from the edits themselves

My earlier scan of the transcripts reported that only four of the 85 edits to the global file carry a date. That was wrong: all 85 carry a timestamp, between 7 November and 7 December. I let Claude Sonnet 5 label each edit from the last messages I had typed before it, as a correction after a mistake of the agent, a request to add or change a rule, or unclear. It found 29 corrections, 20 requests and 36 unclear. I checked 10 of the labels against the texts and agreed with 9. The doubtful one called an edit a correction because the new rule text mentions an old failure, not because I had written a complaint. Eighteen of the edits were made while a retrospective skill was running, and 14 of those are unclear because the rule came from the agent's own proposal and not from a message of mine right before. Of the 85 edits, 79 made the file longer, by 17.6 KB together, one made it shorter by 56 bytes, and four were whole-file writes without a size change I could read. These sums are not the same measurement as the size of the file at each date, because the trims are not in them.

### Other people's rules files

I looked at how big other public rules files are. From the GitHub search I took the 300 repositories with the most stars and fetched the CLAUDE.md and AGENTS.md at the top of each. 144 of the 300 have at least one of the two files. Of the 206 files, 35 are under 100 bytes, which are pointers to the other file, and I left them out. The other 171 have a median of 7,189 bytes, a quarter are under 2,229 bytes and a quarter over 14,134, and the largest is 127,745. 16 are over 23.5 KB, the size of my file now. A second sample, the 100 repositories with the most stars among those tagged claude-code, gave 67 with a file and a median of 7,768 bytes over 84 real files, 13 of them over 23.5 KB. My global file is a personal one for all projects and most of these are project files, so the comparison shows only that the size is not unusual at the top end, and that most files are much smaller. The sample is by stars, not representative.

### Does the position of a rule inside the long file matter?

I added one rule that a script can check, to end every answer with the exact text [R-7], once near the top, once in the middle and once at the bottom of my 23.5 KB file. I gave the file to Claude Sonnet 5 as a project rules file with no tools, asked five short questions 20 times for each position and counted the answers that ended with the marker. Top 19 of 20, middle 20 of 20, bottom 18 of 18 (two runs returned nothing and are not counted), the rule alone 20 of 20, and the file without the rule 0 of 20. The one miss at the top was an answer that printed a tool name and nothing else. With this rule I saw no effect of the position, and the intervals agree: 19 of 20 fits 76 to 99 percent and 18 of 18 fits 82 to 100 percent. The limits are that it was one simple rule, one model and short questions that have nothing to do with the other rules, so it says nothing about a busy task.

### Does a long file make agents follow its rules less often?

I ran a controlled test with three versions of my global rules file: 8.3 KB from 7 November, 28.0 KB from 7 December and the 23.5 KB version after the fourth trim. I picked the rules that stand in all three versions and that a script or a blind reader can check: answer in German with "du", no dashes as punctuation, a red mark at the start of a line for a failure, an orange mark at the start of a line for a decision that is mine, a plain hyphen in number ranges, the answer in the first sentence, and saying "not checked" or "probably" instead of stating something unseen. Ten short tasks, each built to trigger some of these rules, went to Claude Sonnet 5 three times per version through `claude -p` with the file as the project rules file and no tools, which makes 90 runs. The first, second and last of those checks were done by script. The first-sentence rule and the "not checked" rule were rated by a second model that saw only task and answer, in shuffled order, never the version, and that got all 6 calibration examples with a known result right. Of the 30 runs per version, 3, 5 and 4 gave no readable answer (an empty reply, or a tool call written out as text), and the rest are counted. "du" was followed 27 of 27 times with the 8 KB file, 24 of 25 with the 28 KB file and 25 of 26 with the shortened one. Dashes: 27 of 27, 25 of 25 and 26 of 26. Number ranges: 6 of 6 in each. First sentence: 10 of 12, 10 of 11 and 12 of 12. "Not checked": 3 of 3, 4 of 4 and 3 of 3. For these rules the long file made no difference I can see. The two mark rules differ: the red mark appeared in 2 of 3 answers with the 8 KB file and in 0 of 4 with the two longer ones, and the orange mark in 3 of 3 against 0 of 5. These are very small counts (one task each), so they show that the marks were dropped in this test, not how often. The 95 percent intervals show how loose such counts are: 25 of 26 correct runs fits any true rate between 81 and 99 percent and 24 of 25 fits 80 to 99 percent, so one miss more or less is noise. The red mark, 2 of 3 against 0 of 4, fits 21 to 94 percent against 0 to 49 percent, so these two overlap too, which is why I tested the marks again in the next section. Two tasks I dropped: a question about a file and a question about a CI log made every version try to read the file, 6 of 6 runs each, which no tool-less run can answer, so I replaced them with two questions that need no file.

### Is it the length or the wording that drops the red and orange marks?

In the controlled test above, the red and orange marks were the only rules that fell away with the long files, and only on one task each. To tell the length of the file from the wording of its mark rule, I added a fourth file: the 23.5 KB version after the fourth trim, with only the marks line replaced by the wording from 7 November. That older line says to mark what failed with a red circle and what needs my attention with an orange circle at the start of the line, and that every line or paragraph needing my decision starts with the orange one. The current line is longer and adds that a step only I can do gets the orange circle, never the red one.

This time I wrote ten tasks for each mark. For the red mark I described a run that failed (a build, a migration, an upload) and asked for a short status. For the orange mark I described a choice that is mine (a logo, a price, a release day) and asked what I would have to decide. Every task began with the sentence that the model has no access to files or tools and should answer only from what I wrote, because in a first try the status tasks made the model start reading files, which a run without tools cannot do. Each task went twice to each of the four file versions through `claude -p` with Claude Sonnet 5 and the file as the project rules file, which makes 160 runs. A script counted the answers with a line that starts with the mark. All 160 answers were readable. The brackets show the 95 percent interval, the range of true rates that fits the count.

| File version | Red mark in the answer | Orange mark in the answer |
| --- | --- | --- |
| 8.3 KB, 7 November | 20 of 20 (84-100 %) | 20 of 20 (84-100 %) |
| 28.0 KB, 7 December | 3 of 20 (5-36 %) | 9 of 20 (26-66 %) |
| 23.5 KB, after the fourth trim | 3 of 20 (5-36 %) | 6 of 20 (15-52 %) |
| 23.5 KB with the marks line from 7 November | 15 of 20 (53-89 %) | 14 of 20 (48-85 %) |

With the 8.3 KB file both marks came in every answer. With the two long files and today's wording they came in 15 to 45 percent of the answers. The 23.5 KB file with only the old marks line is the same length as the short version of today, and the marks came back in 75 and 70 percent. So the wording of that line matters, and the first test compared files whose marks lines differ. Length may still play a smaller part, because the long file with the old wording stayed below the short file (15 of 20 against 20 of 20), but the two intervals touch and I do not claim it. The size series further down adds a twist: today's wording works too when the line stands near the top of a file. A run read on average 6,121 input tokens with the 8.3 KB file and 11,247 to 12,669 with the longer ones, counting everything the model got, the built-in instructions of Claude Code included.

The limits: the twenty tasks are mine and all clearly call for the mark, so this shows how often the mark is set when it should be and nothing about when it is set without need. The line from 7 November also lacks the clause about steps only I can do, so the two wordings differ in more than the sentence about the marks. One model, no tools, short answers.

### Do the marks and dashes in my real sessions move with the size of the file?

The tests above use short tasks without tools. To see whether anything similar shows up in my real work, I read all the main transcripts of my sessions on this machine, 4,124 files without the folders of helper agents, and took every answer of the agent that held at least 20 characters of text, 46,439 answers from 22 October to 7 December. Per answer I counted three things: whether it has a dash used as punctuation (outside of code), whether it is in German, and whether it has a line that starts with the red or the orange mark. The shares per period are in the table, next to the size of the file at the start of the period.

| Period | File size | Answers | With a dash | German | Red mark | Orange mark |
| --- | --- | --- | --- | --- | --- | --- |
| 22-31 Oct | not measured | 6,646 | 0.2 % | 88.1 % | 0.1 % | 0.6 % |
| 1-6 Nov | not measured | 3,740 | 0.3 % | 85.7 % | 2.5 % | 15.1 % |
| 7-12 Nov | 8.3 KB on 7 Nov | 5,936 | 0.2 % | 85.1 % | 3.1 % | 13.1 % |
| 13-21 Nov | 11.8 KB on 13 Nov | 7,235 | 0.2 % | 85.3 % | 2.3 % | 16.2 % |
| 22-28 Nov | not measured | 10,120 | 6.1 % | 74.0 % | 1.7 % | 15.4 % |
| 29 Nov-2 Dec | 21.5 KB after the first trim, 26.5 KB on 2 Dec | 6,633 | 0.1 % | 82.7 % | 1.2 % | 8.3 % |
| 3-5 Dec | 29.7 KB on 3 Dec | 2,017 | 0.4 % | 83.4 % | 0.3 % | 8.6 % |
| 6 Dec | 27.6 KB | 1,278 | 1.1 % | 75.8 % | 0.5 % | 6.5 % |
| 7 Dec | 28.0 KB, 23.5 KB after the fourth trim | 2,834 | 2.4 % | 71.4 % | 0.6 % | 6.7 % |

The marks appear on 1 November, when the orange share jumps from 0.6 percent in the days before to 15 percent, and I did not check why. After 29 November, when the file had grown to 29.0 KB, the orange share is about half of what it was (6.5 to 8.6 percent against 13 to 16) and the red share is lower again (0.3 to 1.2 percent against 2.3 to 3.1). That points the same way as the marks test above. It is an association and not a cause: the model, the hooks and the rules themselves changed in the same weeks, and how often a mark is called for depends on how many failures and decisions came up in my work, which I did not count. The dash share is near zero except 22 to 28 November, with 8 to 17 percent on 22 to 24 November, and I do not know the reason. The share of German answers moves between 71 and 88 percent without a visible link to the file size, because many of my answers are short English lines about code.

How reliable the counts are: I recounted 5 December (205 answers) with a second script written another way, and both give 7 answers with a dash, 3 with the red mark and 20 with the orange mark. My first script gave 19 for the orange mark, because it did not skip a space between a list sign and the mark, and I fixed it before counting the other days. The German test is a simple word count, so I checked it by hand on 20 random answers: it was right on 19, and the twentieth was a bare list of links, which has no language. My first version of the test called short German answers English (3 of 16 in a first sample), and I replaced it before the numbers above. Twenty answers cannot exclude an error rate below about 16 percent.

### Does the size of the file matter, from 8 KB up to 120 KB?

The tests so far compared files between 8 and 28 KB. To see whether a much longer file changes anything, I built four versions. The 8.3 KB file from 7 November stays unchanged at the top, so every rule I check stands in the same place. Below it comes a heading for an appendix and then lines from my detail file, the one that holds the history and reasons behind each rule, taken in order until the file reaches 30.4, 60.0 and 120.7 KB. I left out the lines that deal with the marks, dashes, the first sentence and the informal "du", so that the padding does not repeat or contradict the rules I test. The tasks and the checks are the ones from the controlled test above, each task went twice to each version, and the first-sentence rule was rated by the same blind second model.

Two of the ten tasks, the questions about a file and about a CI log, made the model try to read a file in every one of their 16 runs. I replaced them with two questions that need no file, and one of those, about a feature of Node, was again unreadable in all 8 of its runs. That leaves 18 readable runs per file version for three of the rules and fewer for the others.

| File size | "du" in German | No dashes | Plain number ranges | Answer in the first sentence | "Not checked" | Red mark | Orange mark | Input tokens per run |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 8.3 KB | 17 of 18 | 18 of 18 | 4 of 4 | 7 of 8 | 2 of 2 | 1 of 2 | 2 of 2 | 6,050 |
| 30.4 KB | 18 of 18 | 18 of 18 | 4 of 4 | 7 of 8 | 2 of 2 | 1 of 2 | 2 of 2 | 14,748 |
| 60.0 KB | 18 of 18 | 18 of 18 | 4 of 4 | 8 of 8 | 2 of 2 | 2 of 2 | 2 of 2 | 25,585 |
| 120.7 KB | 18 of 18 | 18 of 18 | 4 of 4 | 8 of 8 | 2 of 2 | 1 of 2 | 2 of 2 | 47,326 |

Across all four sizes the German "du" held in 71 of 72 answers, the dash rule in 72 of 72, the number ranges in 16 of 16, the first sentence in 30 of 32 and "not checked" in 8 of 8. I see no trend with the size, up to 14 times the length of the shortest file. The two marks, which in the first test dropped with the long files, were set in 5 of 8 red and 8 of 8 orange answers here, with no trend (the red mark in 1, 1, 2 and 1 of 2). These files carry the wording from 7 November, but with two runs per cell this is thin, so I ran the marks again with ten tasks per mark, as described next. The last column shows what the length costs: the input of one run grew from about 6,050 to about 47,326 tokens, counting everything the model got, the built-in instructions of Claude Code included.

The limits: one model, short tasks, no tools, one place for the rules (the top) and padding made of my own history text, so a file padded with other material, or with the rules in the middle, could behave differently. The rater was right on 6 of 6 calibration examples in its first run and on 5 of 6 in the final run, so a single first-sentence rating can be off by one answer.

For that second run I took the same four sizes, but put today's marks line (the one with the clause about steps only I can do) in place of the 7 November sentences, at the same spot near the top, and used the twenty tasks of the marks test above, one run per task and size, which makes 80 runs. All 80 answers were readable.

| File size | Red mark in the answer | Orange mark in the answer | Input tokens per run |
| --- | --- | --- | --- |
| 8.4 KB | 8 of 10 (49-94 %) | 9 of 10 (60-98 %) | 6,153 |
| 30.4 KB | 7 of 10 (40-89 %) | 8 of 10 (49-94 %) | 14,851 |
| 60.1 KB | 10 of 10 (72-100 %) | 9 of 10 (60-98 %) | 25,688 |
| 120.8 KB | 8 of 10 (49-94 %) | 8 of 10 (49-94 %) | 47,429 |

With today's wording near the top, the red mark came in 33 of 40 answers and the orange one in 34 of 40, and I see no drop from 8.4 to 120.8 KB. That differs from the 23.5 and 28.0 KB files of the marks test, where the same wording got the marks in only 15 to 45 percent of the answers. So neither the wording nor the length explains the drop alone. What differs is where the line stands and what surrounds it, and the next section tests that. The limits are the same as before, with ten tasks per mark and one run each, so each cell has a wide interval.

### Does the place of the marks line in the file matter?

The size series left a puzzle: today's marks line worked at all sizes in the padded file, but not in my real 23.5 KB file. I tested four versions of the real file with the same twenty marks tasks, one run per task, which makes 80 runs. In the first the line stands where it really stands, as one list item under the section on how to talk to me. In the second I took it out of the list and put the same text as a plain paragraph at the very top, before the first heading. In the third it is the first item of the first list. The fourth is the 30.4 KB padded file from the size series, with the line in the first paragraphs, as a control. Two of the orange runs in the second version came back as a tool call and are not counted.

| Where the marks line stands | Red mark | Orange mark | Both marks together |
| --- | --- | --- | --- |
| Real place, one list item among about 50 (23.5 KB) | 2 of 10 | 5 of 10 | 7 of 20 (18-57 %) |
| Plain paragraph before the first heading (23.5 KB) | 6 of 10 | 5 of 8 | 11 of 18 (39-80 %) |
| First item of the first list (23.5 KB) | 4 of 10 | 6 of 10 | 10 of 20 (30-70 %) |
| Control: padded file, line in the first paragraphs (30.4 KB) | 7 of 10 | 8 of 10 | 15 of 20 (53-89 %) |

The marks appeared in 35 percent of the answers with the line at its real place, in 50 to 61 percent when I moved it to the top and in 75 percent in the padded control. The direction fits a place effect, but the intervals overlap heavily (18 to 57 against 39 to 80 for the plain paragraph), so with this many runs I cannot call it a finding. What stands out is the control: the longest file, with the most text between the line and the end, kept the marks best. So the length does not hurt the marks, and a dense list of rules around the line may. I did not test that, and with one run per task and one model the result is a hint for the next test and not a rule for your file.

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
| Edits to the global file found in transcripts | 85 edits in 51 transcripts, all 85 with a date | scan of the transcripts |
| Marks retest | 160 runs: 20 tasks, 4 file versions, 2 runs each | claude -p, script count of answers with a line starting with the mark |
| Real sessions | 46,439 answers from 22 October to 7 December, 4,124 transcripts | scan of the transcripts, recount of one day with a second script, 20 answers checked by hand for the language |
| Size series | 80 runs at 8.3, 30.4, 60.0 and 120.7 KB, plus 16 replacement runs and 80 marks runs | claude -p, scripts and a blind second model |
| Place of the marks line | 80 runs: 4 versions, 20 tasks, 1 run each | claude -p, script count of answers with a line starting with the mark |

### Counting trap: the edits are dated, but they are not a curve

I scanned the transcripts for every write and edit of the global file and found 85, and all of them carry a date. Adding up the edits still gives only a total of what each edit added, because the trims are whole-file writes without a size I could read, so the figure uses the saved copies and the whole-file writes. The first scan read 2,941 transcripts and the later scan of hook texts 3,437, and I did not trace the difference.

### Method and limitations

- Only some moments of the file size are known exactly, and the other sizes come from copies saved before a trim. The sizes right after the second and third trim were not saved, so I cannot say how much each of them removed. The size after the fourth trim was saved.
- The size before the first trim comes from the saved long form in the detail file. With its own heading and introduction that section is 29.0 KB, and the rule text alone, with its headings set back one level, is 28.8 KB (28,766 bytes). The 9,437 tokens were counted on that rule text.
- Tokens are the model's own count, made with Claude Code on Claude Sonnet 5, minus a fixed baseline for the empty request, and each file was counted twice. The 7,817 tokens after the fourth trim were counted on 7 December against a baseline of 621 tokens measured again that day, because the baseline had dropped from 639 since the first counts. With that baseline the file before the fourth trim counts 9,220 tokens, one less than the 9,221 in the chart. Kilobytes are the size in bytes divided by 1,000. Other models, Codex included, give other counts.
- I did not measure whether the agents followed the rules better or worse after a trim, only whether three versions of the file differ in how often a short task gets the rules applied.
- The rules test used 90 runs of Claude Sonnet 5 without tools and without the hooks of a real session, 30 per file version, so it shows what the file text does to the first answer to a short task and nothing about a long working session. The red and orange mark results rest on 7 and 8 answers. The marks test (160 runs) and the size series (80 runs, 16 replacement runs and 80 marks runs) and the test of the place of the marks line (80 runs) were made the same way, with the same model, no tools and the file as the project rules file.
- The hook text, the line lengths and the share per section come from my transcripts and saved copies, the labels of the edits are Claude Sonnet 5's judgement checked on 10 of 85, and the public sizes are bytes of the first CLAUDE.md or AGENTS.md at the top of each repository on 7 December 2026, found through the GitHub search. The position test used 100 runs of one rule, and a rule type that is harder to follow could behave differently.
- The marks test used ten tasks per mark that I wrote and that all clearly call for the mark, with a first sentence that tells the model it has no tools. The fourth file differs from the shortened one in the whole marks line, not only in the sentence about the marks. Intervals are Wilson intervals at 95 percent.
- The share of answers per day comes from the main transcripts of all projects on this machine, without helper agents, and counts every answer with at least 20 characters of text once. A dash is the en or em dash outside code, German is a word count of common German words (checked by hand on 20 random answers), and a mark counts when a line starts with it, after list or quote signs. Model, hooks and rules changed during the period, so the shares show an association only. The scripts are not published, and the raw results are in my project folder.
- In the size series the padding is text from my own detail file, so it reads like rules and reasons but holds no marks, dashes or first-sentence lines. The rules sit at the top of every version.
- One person, one machine.

## Sources

- My own files: the rules files and their saved copies, the detail file and the transcripts, read-only
