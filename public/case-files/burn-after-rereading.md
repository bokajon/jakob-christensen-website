*Case #007: Burn After Rereading*

# 4 Rules + 2 Habits to price every line of your rules and hooks

Jakob Christensen · 2026-12-09

My setup: one person on Windows 10, working alone, with changes going straight onto the main branch without a review.

Measured 11 December 2026 with Claude Sonnet 5.5 in Claude Code, plus the logs of my own sessions up to 7 December.

**Short finding.** I never asked what my rules and hooks cost, so I ran the same five bug fixes from my game project at four start sizes, from no extra text to about 43,000 extra tokens. Nearly every run was solved at every size, but the cost per task rose almost in a straight line with the extra text. My hooks added text of their own, most of it at session start.

Up to 7 December I kept a global rules file of about 5,400 tokens and a set of hooks. Since a reset on 9 December the file has been about 1,020 tokens (4,076 bytes divided by four). Every line you always load is sent again with every request, so it costs something each time the agent works. A hook that prints text adds to that cost without appearing in any rules file.

This case measures what extra text costs, not whether your rules work: [Case #010](https://jakobchristensen.com/case-files/the-correction-always-rings-twice/) and [Case #001](https://jakobchristensen.com/case-files/cache-me-if-you-can/) cover that.

What a line costs: **Every line you always load is paid for on every request.** A line has to prevent a real mistake to earn its place.

## What extra start text costs

I ran five bug fixes from my game project on Claude Sonnet 5.5 in Claude Code, each with hidden tests taken from the original fix. Each task ran four times at each of four start sizes, so 5 tasks x 4 start sizes x 4 repeats make 80 runs, 20 per start size, in shuffled order. One start had no extra text. The other three added project documentation unrelated to the task to the project's CLAUDE.md. I name the stages after the extra tokens at the first request, rounded: none, +11k, +23k and +43k. Everything else was the same: the five tasks, the brief and the settings.

79 of 80 runs were solved, and the one failure (task 1 at +11k) shows no pattern with start size. The cost per task rose with every stage, while the median time of a run hardly moved.

| Start | Tokens at the start | Runs solved | Average cost of a run | Median cost | Median time |
| --- | --- | --- | --- | --- | --- |
| None | 39,246 | 20 of 20 | 0.169 dollars | 0.198 dollars | 43 s |
| +11k | 50,347 | 19 of 20 | 0.215 dollars | 0.239 dollars | 42 s |
| +23k | 61,957 | 20 of 20 | 0.286 dollars | 0.291 dollars | 42 s |
| +43k | 82,186 | 20 of 20 | 0.401 dollars | 0.377 dollars | 46 s |
| +11k minus none | 11,101 |  | plus 0.047 dollars (interval plus 0.039 to plus 0.057) |  | minus 2.6 s (mean of task means) |
| +23k minus none | 22,711 |  | plus 0.118 dollars (interval plus 0.092 to plus 0.160) |  | plus 12.3 s (mean of task means) |
| +43k minus none | 42,940 |  | plus 0.233 dollars (interval plus 0.178 to plus 0.332) |  | plus 23.5 s (mean of task means) |

At +43k all five tasks cost more than with no extra text, by 0.175 to 0.430 dollars each, so the average rise does not come from a single task.

The extra cost per task grows almost in a straight line with the extra tokens, slightly flatter at the small end. A straight-line fit through all four sizes gives 0.55 cents per thousand tokens (interval 0.42 to 0.79). The price list predicts a little less. One extra token is written once and read again by each of the other requests, so at 6.7 to 8.7 requests per run the price list gives about 0.46 to 0.48 cents per thousand tokens.

The price list explains about 85 percent of the measured price. The rest comes from the runs themselves: with more start text the agent made more requests and wrote more output (see Measurements).

As a worked example, the cost per task is the tokens of rules text / 1,000 x 0.55 cents. For my global rules file of about 1,020 tokens since the reset, that is about 0.56 cents per task (price list alone 0.47 cents), or about 0.56 dollars a week at 100 tasks.

## What my hooks add

Hooks run at fixed moments such as session start or before the agent stops. A hook that prints nothing adds nothing to the conversation. One that prints text adds it to the context just as a line of rules does, and so does the message of a hook that blocks the agent. I counted what mine wrote into my own session files.

The count covers the 3,683 main sessions that started up to 7 December (subagents not counted), 1,908 of them with hook text.

| Hook event | Characters added as context | Characters in blocking messages |
| --- | --- | --- |
| SessionStart | 5,381,368 | 0 |
| UserPromptSubmit | 921,013 | 0 |
| PostToolUse | 297,620 | 10,908 |
| PreToolUse | 259,457 | 0 |
| Stop | 0 | 1,000,644 |
| All events | 6,859,458 | 1,011,552 |

SessionStart hooks wrote more than all other hook events together, about 1.35 million tokens (characters divided by four).

A SessionStart hook runs not only when a session starts but also when it is resumed, cleared with /clear or compacted. In my logs it ran about 2.1 times in each session that has one (2,236 runs with hook text in 1,047 sessions). One run adds about 2,400 characters, or about 600 tokens, so per session the hook adds about 5,140 characters, or about 1,285 tokens. If all of that were carried on every request like rules text, it would cost about 0.7 cents per task at the price measured above.

The Stop hook costs time as well as text: it ran 19,481 times at an average of 0.28 seconds, 1.5 hours in all. Case #009 no longer recommends a stop hook after its own test.

## Where each line should live

Ask the questions from the top and stop at the first yes.

| If the line | then it lives in | and costs |
| --- | --- | --- |
| does not prevent a mistake that really happened | nowhere, delete it | nothing |
| must always hold and a script can check it | a hook, and the line leaves the rules file | time per run, no tokens while it stays silent (docs, not measured) |
| only matters for some folders or file types | a rules file with paths | tokens only when matching files are used (docs, not measured) |
| describes a procedure you need rarely | a skill | its description at the start, its full text after it is called (docs, not measured) |
| applies to everything you do | the rules file, with its cost written next to it | about 0.55 cents per thousand tokens per task (my calculation) |

## Rules for your agent

*Paste into CLAUDE.md or AGENTS.md.*

Paste the rules into the file your agent reads at the start of every session: CLAUDE.md for Claude Code, AGENTS.md for Codex. Claude Code reads AGENTS.md only when there is no CLAUDE.md.

1. **Name the cost and the real mistake before a line goes into the rules file.** *Evidence: Tested.* Before you add a line to CLAUDE.md or AGENTS.md, write down how many tokens it adds (characters divided by four) and the one real mistake it prevents. If you cannot name a mistake that happened, do not add the line.

   Why: In my experiment, every thousand extra start tokens cost about 0.55 cents per task. At that rate a line of 200 characters, about 50 tokens, costs about 0.03 cents per task. The extra text bought no extra solved runs. Separate research ([Chroma, context rot](https://www.trychroma.com/research/context-rot)) found that results fall as the input gets longer, on models up to mid 2025, so long text may cost quality as well as money. [Case #010](https://jakobchristensen.com/case-files/the-correction-always-rings-twice/) counts what my rules did.

2. **Turn a rule that must always hold and that a script can check into a hook.** *Evidence: Tested.* If a rule has to hold every time and a script can check it, such as running the tests before a commit, and one line is not enough or you want to save the tokens, move it into a hook, and check that the hook itself does not fail. In Claude Code, a PreToolUse hook on the Bash tool can run the tests before a commit and block it with exit code 2 when they fail.

   Why: The docs call CLAUDE.md context, not enforced configuration, and describe a hook as deterministic. A hook that checks something and prints nothing adds no text to the conversation, so by the docs the deleted line cost tokens on every task and the hook costs none. A hook costs time instead (see What my hooks add).

   Effect measured: In a small test (Case #001, 15 headless runs on Sonnet, one task: wait 45 s for a background job), a hook that blocks sleeping in the foreground stopped all 5 attempts, and no foreground sleep ran. A plain line in CLAUDE.md worked just as well there: 0 of 5 runs with the line tried a foreground sleep, against 5 of 5 runs with no rule. So the line worked as well as the hook, but in 1 of the 5 runs the hook itself crashed when the agent retried, so the task failed. A hook is code that can fail too. The gain from moving a line into a hook is the saved line, and that gain is computed from the documentation, not measured.

3. **Keep hook output short: silent when it passes, one sentence when it blocks.** *Evidence: Documented.* Let a hook print nothing on success. When it blocks, give one sentence that says what is wrong and what to do, because the agent reads that message and it adds to the context.

   Why: Text a hook returns as additional context is added to the conversation, capped at 10,000 characters per string. The message of a hook that blocks goes to the agent too, so it is paid for the same way. In my logs, hooks returned 6.86 million characters of context over 1,908 sessions, about 1.71 million tokens. The Stop hook blocked 1,808 times, with messages of about 553 characters each.

4. **Put text that only matters for some folders in a path rule, and rare procedures in a skill.** *Evidence: Documented.* If a line only applies to one folder or file type, put it into a rules file that names those paths. If it describes a procedure you need rarely, make it a skill. Neither is then loaded on every task. In Claude Code, a rules file in the folder .claude/rules with a `paths:` list at its top loads only when matching files are used, and a skill is a folder with a SKILL.md file of which only the description is loaded at the start.

   Why: By the docs, a rule with a path loads when matching files are used, and a skill loads its full text only when it is called. A called skill stays in the context for the rest of the session, so a long skill has a price too.

### What these rules cost

The four rules above are 1,167 characters as you download them, which is about 290 tokens (characters divided by four).

## Habits for you

*An agent cannot do these.*

1. **Read /context before your first prompt.** *Evidence: Documented.* Open a fresh session in your project and run /context before you type anything, to see what is already loaded.

   Why: By the docs, the system prompt, memory files, tool names, skill descriptions and your rules files are in the context before your first prompt, and /context shows the real breakdown. The example table in the docs is marked illustrative, so your numbers will differ.

2. **Count what your own hooks put into your sessions.** *Evidence: Observed.* Look through your session logs once for the text your hooks added, split by hook event, and keep only the hooks whose text you can give a reason for.

   Why: A hook written months ago keeps writing into every session, whether or not anyone still reads it.

## Claims checked

These are four statements about rules and hooks that I read or heard, checked against the docs, a study and my numbers.

| Claim | Measured |
| --- | --- |
| "A long CLAUDE.md always hurts." | Partly. The docs aim for under 200 lines per file and say that longer files use more context and make the agent follow them less well. |
| "A hook that exits with code 1 blocks the agent." | False. By the hooks reference, exit code 2 blocks and other non-zero codes do not. A hook can also block by exiting with 0 and printing a JSON decision of block. |
| "Rules the cache holds cost nothing." | No. By the price list a cache read costs 0.05 times the normal input price on Sonnet 5.5 (which I used) and on Opus 5.5, and 0.1 times on other models such as Sonnet 5. A cached line costs a twentieth of the input price per read, plus one write. |
| "Context files like AGENTS.md help coding agents solve more tasks." (a 2026 study, arXiv 2602.11988) | Not in general. I read only the abstract of the study: context files, whether a model wrote them or developers committed them, did not generally raise the share of solved tasks and raised the cost by over 20 percent on average. The study found that instructions in them are followed, and that overviews of the repository did not help. |

## How the numbers were measured

### Measurements

The average number of requests per run was 7.2, 6.7, 7.5 and 8.7 for the four stages (7.5 over all 80 runs). The mean output per run was 3,778, 3,672, 4,319 and 5,224 tokens.

In all 80 runs the cost Claude Code reported equals the sum of the logged tokens at list prices (largest deviation 0.00 dollars): 2 dollars per million input tokens, 10 for output, 4 for a one-hour cache write and 0.10 for a cache read. I confirmed these prices by fitting the reported cost of all 80 runs.

### Method and limitations

- Each run started in a fresh folder with the code as it was just before the original fix. The model was pinned as claude-sonnet-5-5, and every run's log names only that model. One headless run of Claude Code (`claude -p`) got the brief and could edit files, search and run the tests. My own settings, hooks and global rules file were switched off (`--setting-sources project,local`), so these runs have no hooks. A run counts as solved when the hidden tests of the original fix pass. The extra text was unrelated documentation, not rules, so the experiment says nothing about whether real rules help.
- Four runs per task and start size, five tasks, one repository. Each interval comes from redrawing the five tasks at random 1,000 times and cutting off the lowest and highest 2.5 percent of the cost differences. It is wide because the tasks differ.
- The cost of an extra token grows with the number of requests, and I did not test how the price changes with it, so the price per thousand tokens fits tasks of 7 to 9 requests, with extra text up to 43,000 tokens.
- The cost is the figure Claude Code reports for each run at API list prices, not what a subscription charges.
- The price list calculation assumes one cache write of the extra tokens at the one-hour price and a read for each of the other requests. This fits because the runs wrote no five-minute cache. With an API key instead of a subscription the cache lasts 5 minutes by default.
- A script reads the session files and adds up the text that hooks attached to a session or that a blocking hook returned, split by hook event. The Stop hook time comes from the same logs. Tokens are estimated as characters divided by four, and the hook cost per task is calculated from these counts, not measured.
- My global rules file before the reset is given as the median of its size at session start, because I kept editing it. I counted its size after the reset with `wc -c` on 2026-12-11.
- Not checked: whether every run executed the tests itself before finishing, the price with a 5-minute cache, how much of a subscription limit the runs used, how much of the hook text the agent used, a round with my real rules file and hooks switched on, and whether long input lowers quality (the Chroma study is only a pointer).

### Changes to this page

On 2026-12-11: measured again with Sonnet 5.5 (before: Sonnet 5) and shortened the page.

## Sources

- [Claude Code, memory](https://code.claude.com/docs/en/memory): the aim of under 200 lines per CLAUDE.md, rules with paths
- [Claude Code, hooks reference](https://code.claude.com/docs/en/hooks): exit code 2 blocks, added context, the cap of 10,000 characters per string
- [Claude Code, context window](https://code.claude.com/docs/en/context-window): what is loaded before the first prompt, and /context
- [Claude Code, best practices](https://code.claude.com/docs/en/best-practices): CLAUDE.md as guidance and hooks as a certain check
- [Claude Code, skills](https://code.claude.com/docs/en/skills): only the description is loaded at the start
- [Anthropic, prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching): the price of a write and of a read, 0.05 times for Sonnet 5.5 and Opus 5.5 and 0.1 times for other models such as Sonnet 5
- [Anthropic, pricing](https://platform.claude.com/docs/en/about-claude/pricing): the price per million tokens of Sonnet 5.5, and the cache read multipliers per model
- [Chroma, context rot](https://www.trychroma.com/research/context-rot): results fall as the input gets longer, measured on models up to mid 2025
