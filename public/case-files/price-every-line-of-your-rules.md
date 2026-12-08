# 4 Rules + 2 Habits to price every line of your rules and hooks

Jakob Christensen · 2026-12-08

My setup: one person on Windows 10, about 40 to 100 Claude Code sessions a day, working alone, with changes going straight onto the main branch without a review.

Measured 7 and 8 December 2026 with Claude Sonnet 5.5 in Claude Code, plus the logs of my own sessions up to 7 December.

I never asked what my rules and hooks cost, so I ran the same five bug fixes with about 20,000 extra tokens of start text: both groups solved 10 of 10 and the longer start cost 0.41 dollars more per task, which I work out to about 2.1 cents per thousand tokens. My hooks wrote 6.86 million characters of text into my sessions.

I keep a global rules file of about 5,400 tokens and a set of hooks, and I had never asked what they cost. Every line you always load is sent again with every request, so a line costs something each time the agent works. A token costs little alone, and the sum is what I wanted to see. A hook that prints text adds to that sum without showing up in any rules file.

A proper study of rules would need many runs, so this case uses what I already had: one small experiment on the price of a longer start, and a count of what my hooks wrote into my own sessions. It gives a price per thousand tokens that you can try in a calculator, the hook numbers split by event, and a way to decide where each line should live. It does not tell you whether your rules work. [Case #010](https://jakobchristensen.com/case-files/write-corrections-down-once/) and [Case #001](https://jakobchristensen.com/case-files/a-study-in-tokens/) cover that.

Rule of thumb: **Every line you always load is paid for on every request.** In my experiment a thousand tokens of rules text cost about 2.1 cents per task, so a line has to prevent a real mistake to earn its place.

## What 20,000 extra tokens cost

I ran five bug fixes from my game project, each with hidden tests taken from the original fix, on Sonnet 5.5 in Claude Code, twice per task and start. One start was lean at 86,006 tokens, about the size of my real sessions. The other was long at 105,951 tokens, which is 19,945 more, filled with project documentation that had nothing to do with the task. Nothing else differed.

Both groups solved 10 of 10 runs. A run cost 1.63 dollars on average with the lean start and 2.04 with the long one, which is 0.41 dollars more per task (interval 0.11 to 0.67 dollars). The time hardly moved, a median of 199 against 210 seconds.

| Start | Tokens at the start | Runs solved | Average cost of a run | Median cost | Median time |
| --- | --- | --- | --- | --- | --- |
| Lean | 86,006 | 10 of 10 | 1.63 dollars | 1.60 dollars | 199 s |
| Long | 105,951 | 10 of 10 | 2.04 dollars | 2.07 dollars | 210 s |
| Long minus lean | 19,945 |  | plus 0.41 dollars (interval plus 0.11 to plus 0.67) | plus 0.47 dollars | plus 11 s |

Four of the five tasks cost more with the long start and one cost less, so the spread is wide and two runs per cell cannot narrow it.

| Task | Lean, average of 2 runs | Long, average of 2 runs | Long minus lean | Requests per run |
| --- | --- | --- | --- | --- |
| Task 1 | 0.96 dollars | 1.49 dollars | plus 0.53 dollars | 10.5 |
| Task 2 | 2.54 dollars | 2.99 dollars | plus 0.46 dollars | 20.5 |
| Task 3 | 1.40 dollars | 1.17 dollars | minus 0.23 dollars | 15.2 |
| Task 4 | 1.64 dollars | 2.42 dollars | plus 0.78 dollars | 25.5 |
| Task 5 | 1.60 dollars | 2.11 dollars | plus 0.51 dollars | 15.0 |

From this I get a price, and it is my own calculation: 0.41 dollars divided by the 19,945 extra tokens is about 2.1 cents per thousand tokens of rules text per task, and about 0.6 to 3.4 cents at the ends of the interval. The price list predicts less. Sonnet 5.5 costs 2 dollars per million input tokens, writing text to the cache for an hour costs twice that, and reading it back costs 0.05 times. For 19,945 tokens over the 17 requests of an average run that comes to about 0.11 dollars, or 0.6 cents per thousand tokens, which is the low end of my interval. I do not know why the measured difference is larger.

The formula behind the calculator on the page: cost per task = tokens of rules text / 1,000 x 2.06 cents (interval 0.55 to 3.36 cents, price list alone 0.56 cents), and cost per week = cost per task x tasks per week. At my 5,400 tokens and 100 tasks a week that is about 11.10 dollars a week (interval 2.98 to 18.14, price list alone 3.03). It assumes a task with about 17 requests, and that the cost grows in a straight line from 0 to 30,000 tokens, which I did not test. The dollars are API list prices as Claude Code reports them, and how much of a subscription limit this uses is not measured.

## What my hooks add

A hook is a script that Claude Code runs at fixed moments, for example when a session starts or before the agent stops. If it prints nothing it adds nothing to the conversation. If it prints text, that text goes into the context the same way a line of rules does, and a message that blocks the agent goes to the agent too. I counted what mine wrote in the session files of my own work.

The window is the 3,683 main sessions that started up to 7 December (helper agents not counted), 1,908 of them with hook text. I split the text into the part that was added as context and the part in blocking messages, per event.

| Hook event | Characters added as context | Attachments | Characters in blocking messages | Blocking messages | Tokens (about) |
| --- | --- | --- | --- | --- | --- |
| SessionStart | 5,381,368 | 2,236 | 0 | 0 | 1,345,000 |
| UserPromptSubmit | 921,013 | 3,052 | 0 | 0 | 230,000 |
| PostToolUse | 297,620 | 1,504 | 10,908 | 32 | 77,000 |
| PreToolUse | 259,457 | 1,138 | 0 | 0 | 65,000 |
| Stop | 0 | 0 | 1,000,644 | 1,808 | 250,000 |
| All events | 6,859,458 | 7,930 | 1,011,552 | 1,840 | 1,968,000 |

Per session that has a SessionStart hook, that hook adds about 5,140 characters, or about 1,285 tokens, before I type anything. Carried like rules text at my price, that is about 2.6 cents per task, which is my calculation and not a measurement. The blocking messages of my Stop hook average 553 characters (about 138 tokens) in 1,808 messages over 815 sessions.

The Stop hook costs time as well as text: it ran 19,481 times with an average of 0.28 seconds, 1.5 hours in all. Hooks that check something and stay silent do not appear in these counts, and by the docs they add no tokens. I did not measure a silent hook on its own.

## Where each line should live

Ask the questions from the top and stop at the first yes.

| If the line | then it lives in | and costs |
| --- | --- | --- |
| does not prevent a mistake that really happened | nowhere, delete it | nothing |
| must always hold and a script can check it | a hook, and the line leaves the rules file | time per run, no tokens while it stays silent (docs, not measured) |
| only matters for some folders or file types | a rules file with paths | tokens only when matching files are used (docs, not measured) |
| describes a procedure you need rarely | a skill | its description at the start, its full text after it is called (docs, not measured) |
| applies to everything you do | the rules file, with its cost written next to it | about 2.1 cents per thousand tokens per task (my calculation) |

## Rules for your agent (paste into CLAUDE.md or AGENTS.md)

Paste the rules into the file your agent reads at the start of every session: CLAUDE.md for Claude Code, AGENTS.md for Codex. Claude Code reads AGENTS.md only when there is no CLAUDE.md.

1. **Name the cost and the real mistake before a line goes into the rules file.** Before you add a line to CLAUDE.md or AGENTS.md, write down how many tokens it adds (characters divided by four) and the one real mistake it prevents. If you cannot name a mistake that happened, do not add the line.

   Why: In my experiment, 19,945 extra tokens of start text cost 0.41 dollars more per task (interval 0.11 to 0.67 dollars). That is about 2.1 cents per thousand tokens, and it is my own calculation from one small experiment, so treat it as an order of magnitude. One line of 200 characters is about 50 tokens and costs about 0.1 cent per task, which is nothing alone. My global rules file is about 5,400 tokens, which at this rate is about 11 cents per task, and every task pays it again. Both groups solved 10 of 10 runs, so the extra text bought nothing I could measure. The extra text was unrelated project documentation and not rules, so this says nothing about whether real rules help. [Case #010](https://jakobchristensen.com/case-files/write-corrections-down-once/) counts what my rules did.

   The cost is measured. What a line buys is not: this rule is untested, so it is a habit of asking and not a result.

2. **Turn a rule that must always hold and that a script can check into a hook.** If a rule has to hold every time and a script can check it, for example running the tests before a commit, let a hook do it and delete the line from the rules file.

   Why: The docs call CLAUDE.md context and not enforced configuration, and describe a hook as deterministic where the rules file is not. A hook that checks something and prints nothing adds no text to the conversation, so the line you delete costs you tokens on every task and the hook costs none, by the docs. I did not measure a silent hook on its own. A hook has a price in time instead. My Stop hook ran 19,481 times with an average of 0.28 seconds, which is 1.5 hours in total over the period I counted.

   Not measured: whether moving a line into a hook made my agent obey it more often. The time of the Stop hook is measured, the saving in tokens is a calculation from the docs.

3. **Keep hook output short: silent when it passes, one sentence when it blocks.** Let a hook print nothing on success. When it blocks, give one sentence that says what is wrong and what to do, because the agent reads that message and it counts as text in the context.

   Why: Per the hooks reference only exit code 2 blocks, and an exit code of 1 does not. Text that a hook returns as additional context becomes context, and a single string is capped at 10,000 characters. In my logs the hooks that returned context wrote 6,859,458 characters over 1,908 sessions, about 1.71 million tokens. 5,381,368 of those came from SessionStart hooks, about 5,140 characters or about 1,285 tokens per session that has such a hook. The Stop hook blocked with 1,000,644 characters in 1,808 messages, about 553 characters each. I do not know how much of that text the agent used. The counts show what I pay, not what I get.

   The amounts are measured. The effect of shorter output is not: I have not shortened them and rerun.

4. **Put text that only matters for some folders in a path rule, and rare procedures in a skill.** If a line only applies to one folder or file type, put it into a rules file that names those paths, and if it describes a procedure you need rarely, make it a skill, so it is not loaded on every task.

   Why: By the docs, a rule with a path is loaded when files that match it are used, and a skill loads only its description at the start and its full text when it is called. A skill that was called stays in the context for the rest of the session, so a long skill has a price too. Rules with paths are not read again after a compaction until the matching files are used again. I did not measure what this saves. I use path rules in my game project and skills for rare jobs, and I have no run with and without them.

   Not measured here. The saving follows from the docs and from the price per token in the experiment above.

### What these rules cost

Every line in a rules file is read on every request. The four rules above are 764 characters, which is about 190 tokens.

## Habits for you (an agent cannot do these)

1. **Read /context before your first prompt.** Open a fresh session in your project and run /context before you type anything, to see what is already loaded.

   Why: The docs say that before your first prompt the system prompt, the memory files, the names of tools, the descriptions of skills and your rules files are already in the context, and /context shows the real breakdown. The table in the docs with a small example is marked illustrative, so your numbers will differ. In my 2,017 sessions, my global rules file had a median of 21,605 characters, about 5,400 tokens, before any project file was added.

2. **Count what your own hooks put into your sessions.** Once, look through your session logs for text that your hooks added, split by hook event, and keep the hooks whose text you can name a reason for.

   Why: A hook that was written months ago keeps writing into every session whether or not anyone still reads it. My count came from the session files that Claude Code keeps on my disk: it found 6.86 million characters of hook context and 1.01 million characters of blocking messages. The counting is described under How the numbers were measured. It reads the session files and does not change anything.

## Claims checked

Here are four statements about the cost of rules and hooks that I read or heard, and a fifth that I could not check, with what the docs and my numbers say about each.

| Claim | Measured |
| --- | --- |
| "A long CLAUDE.md always hurts." | Partly. The docs aim for under 200 lines per file and say that longer files use more context and lower how well the agent follows them. I measured the cost of a longer start, 0.41 dollars more per task at 19,945 tokens, and did not measure how well the agent followed rules on this page. |
| "Hooks cost no tokens." | Partly. By the docs a hook that prints nothing adds nothing. Text a hook returns becomes context, and mine wrote 6,859,458 characters of context and 1,011,552 characters of blocking messages over 1,908 sessions. |
| "A hook that exits with code 1 blocks the agent." | False. By the hooks reference only exit code 2 blocks, and other non-zero codes do not. |
| "Rules the cache holds cost nothing." | No. By the price list a cache read costs 0.05 times the normal input price on Sonnet 5.5 and Opus 5.5, and writing it costs more than that. In my experiment the longer start still cost 0.41 dollars more per task. |
| "Files that an agent writes for itself make results worse and cost more." (a 2026 study, arXiv 2602.11988) | Not checked. I know the study only from a search result and a blog post that quotes it, I did not open the paper, and I took no numbers from it. |

## How the numbers were measured

### Summary

- The price comes from 20 runs: five bug fixes from my game project, each run twice with a lean and twice with a long start, on Sonnet 5.5 in Claude Code. A run counts as solved when the hidden tests of the original fix pass.
- The hook numbers come from my own session files up to 7 December: 3,683 main sessions, 1,908 with hook text.
- Unless a rule says Effect measured, its numbers show the problem, not whether the rule fixed it. None of the four rules has a measured effect.
- One check I planned is open: a second round of this experiment with my real rules file and my hooks switched on, which would cost about 36 dollars. I have not run it.

### Measurements

Median tokens at the first request of a real run were 77,960 for the lean start and 102,434 for the long one, a difference of 24,474. I use the 19,945 that I measured before the runs in small test runs, because the price is per token of text that I added.

The average number of requests per run was 17.6 for the lean start and 17.1 for the long one, and the median number of turns was 18 and 15.5. The long start did not cost more output: the median output per run, summed over all requests, was 12,679 tokens lean and 12,232 long.

One number of mine was wrong before this page. My first summary said the long start wrote less output (7,910 against 12,679 tokens). That median came from the output counter of the final result line, and one long run showed 343 there against 16,620 summed over its requests. With the sum over requests there is no difference in output.

### Method and limitations

- Each run started in a fresh folder with the code as it was just before the original fix. One headless run of Claude Code (claude -p) got the brief and could edit files, search and run the tests. My own settings, hooks and global rules file were switched off (--setting-sources project,local), so these runs have no hooks. The extra 19,945 tokens were project documentation, which is filler and not real rules.
- Two runs per task and start, five tasks, one repository. One failed run would have moved the solved share by 10 points, and none failed. The interval of the cost difference is wide because the tasks differ: four cost more with the long start and one cost less.
- Each task had about 10 to 25 requests (average per task 10.5, 20.5, 15.3, 25.5 and 15.0). The cost grows with the number of requests and I did not test how the price changes with it, so the price per thousand tokens fits tasks of this length.
- The cost is the figure Claude Code reports for each run at API list prices, not what a subscription charges. I did not measure how much of a weekly limit the runs used.
- The price list calculation uses 2 dollars per million input tokens for Sonnet 5.5, 2 times that for a one hour cache write and 0.05 times for a cache read. It assumes one cache write of the extra tokens and a read for each of the other 16 requests.
- The hook counts come from a script that reads the session files and adds up the length of text that hooks attached to a session or that a blocking hook returned. It covers sessions that started up to 7 December, counts main sessions only, and split the text by hook event and by whether it was context or a blocking message. Characters divided by four give the tokens and are an estimate.
- The Stop hook time comes from the same logs: 19,481 stops with an average of 0.28 seconds (interval 0.23 to 0.32), 1.5 hours in all.
- The median size of my global rules file, 21,605 characters (about 5,400 tokens), is the size at the start of 2,017 sessions. It changes as I edit the file.
- One person, one machine, five tasks from one project, Windows 10.

## Sources

- [Claude Code, memory](https://code.claude.com/docs/en/memory): the aim of under 200 lines per CLAUDE.md, rules with paths, what is read again after a compaction
- [Claude Code, hooks reference](https://code.claude.com/docs/en/hooks): exit code 2 blocks, added context, the cap of 10,000 characters per string
- [Claude Code, context window](https://code.claude.com/docs/en/context-window): what is loaded before the first prompt, and /context
- [Claude Code, best practices](https://code.claude.com/docs/en/best-practices): CLAUDE.md as guidance and hooks as a certain check
- [Claude Code, skills](https://code.claude.com/docs/en/skills): only the description is loaded at the start
- [Anthropic, prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching): the price of a write and of a read, 0.05 times for Sonnet 5.5 and Opus 5.5
- [Anthropic, pricing](https://platform.claude.com/docs/en/about-claude/pricing): the price per million tokens of Sonnet 5.5
- [Chroma, context rot](https://www.trychroma.com/research/context-rot): results fall as the input gets longer, measured on models up to mid 2025
