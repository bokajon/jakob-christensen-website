# Run three agents with one in charge

Jakob Christensen · 2026-12-09

My setup: one person on Windows 10, working alone, with changes going straight onto the main branch without a review.

Measured 6 November to 9 December 2026 in the files of Claude Code, Codex and Antigravity, with their documentation read on 9 December.

In my setup Claude Code leads, and Codex and Antigravity mostly run headless, which means a command starts them and nobody types into them. From 6 November to 3 December I started 177 Codex sessions myself and Claude started 59 headless ones. On 8 December alone Claude started 192, and from 4 to 9 December it was 5 sessions by me against 211 headless runs. That is one day after I built launchers, so I do not yet know whether it stays the normal. If you add a second or third agent, the numbers you read from their files will mislead you unless you count the way this page does. These 3 rules for your agents and 4 habits for you are what I would set up first.

**Before you count anything:** Codex copies your Claude Code sessions into its own files, and most of what it holds is headless runs and review threads. On my machine Codex's database lists 2,272 rows and only 182 of them I started myself. The other counting traps are in the chapter below.

**Relevant skills:** [/lanes](https://jakobchristensen.com/skills/lanes/), [/cheap-agents](https://jakobchristensen.com/skills/cheap-agents/)

I run three coding agents on one Windows 10 machine: Claude Code, Codex (OpenAI's coding agent, not the ChatGPT chat app) and Antigravity (Google's coding agent, which runs Gemini models and replaced the Gemini command line tool for private users in June). The comparisons I found online asked which one is better. None counted what a person does with several agents over weeks, so I counted my own use, and it turned out that Claude starts nearly all Codex runs and every Antigravity run I found, so my own typing went into Claude Code.

Rule of thumb: **One agent leads, the others work as tools whose results it checks.** That is how I run them: Claude Code leads, Codex and Antigravity run headless, and each run ends in a file that the leader reads.

## Codex runs per week

- 6-19 Nov: 125 by me, 0 headless
- 20-26 Nov: 25 by me, 16 headless
- 27 Nov-3 Dec: 27 by me, 43 headless
- 4-9 Dec (six days): 5 by me, 211 headless

Imported Claude Code sessions and Codex's automatic review threads are not counted.

## What each agent does for me

These are the differences I measured in my own folders. They are not a ranking. The windows differ: Codex since 6 November, Antigravity and commits since 26 November, hooks and rule files as of 9 December.

|  | Claude Code | Codex | Antigravity |
| --- | --- | --- | --- |
| Who starts it | Me | Me until 3 Dec (177 sessions since 6 Nov), since then mostly Claude (211 headless runs from 4 to 9 Dec, 192 of them on 8 Dec) | Claude: all 82 prompts since 26 Nov are briefs written by an agent, none typed by me |
| Typical job | Leading, building, skills, documents, not counted by type | Images (452 image calls in 266 threads since 6 Nov) and code runs in separate worktrees | Images (86 image calls in 43 conversations, none since 4 Dec) and art polish |
| Hooks I set up | 25 hook commands in 14 entries | 2 | None |
| Rules file | CLAUDE.md, 24,521 bytes | AGENTS.md, 25,938 of 32,768 bytes | Reads AGENTS.md up to 24,000 bytes per file, my own global file is empty |
| Commits | 1,320 of 1,876 commits since 26 Nov in the game repository carry its co-author line | Adds no co-author line (0 in 339 commit commands) | Adds none, no commit is attributed to it |
| Branches | 227 branches contain claude/ | 36 branches contain codex/, 116 folders in its own worktree folder | No branch prefix of its own |

## Rules for your agent (paste into CLAUDE.md or AGENTS.md)

Claude Code reads CLAUDE.md, Codex reads AGENTS.md, and Antigravity reads AGENTS.md or GEMINI.md at the start of every session. Paste the rules into the file your agent reads.

1. **Work in your own worktree on a branch with your own prefix.** Never work in the main checkout. Create a worktree for your task and a branch whose name starts with your own prefix, for example claude/<topic> or codex/<topic>, and never touch a branch with another agent's prefix. When one agent starts another, the starter first brings the helper's worktree up to date with master and afterwards commits the helper's result itself.

   Why: Git lets a branch be checked out in only one place, so agents working in one folder get in each other's way. In my game repository 36 branches contain codex/ and 227 contain claude/, no branch carries an Antigravity prefix, and I found no clash between the prefixes.

   The part about the starter comes from one failed run on 8 December. The first headless Codex run built nothing, because its worktree was behind master, its sandbox could not write git's own data for the worktree and its approval requests were turned down at once. Since then both launchers merge master into the helper's branch right before the start, and the Claude session that started the run commits and integrates afterwards. I did not measure a before and after. Eight commits sit unmerged on codex/ branches, and 4 of them carry a Claude co-author line, which means Claude finished that work.

   The Antigravity launcher runs with the flag that approves every tool request, which I allowed on purpose. Its sandbox does not block git, as a test on 8 December showed, so for that agent only this rule and a warning protect the branch, which the launcher prints when the branch changed during the run. The warning did not appear in any of the 8 launcher logs I have.

2. **Check the result file, not the return value.** Have every headless run write its answer into a named file, and let the agent that started it read that file. Never take a finished run, an exit code of 0 or an empty screen as proof that the work was done.

   Why: Antigravity's documentation says that in headless mode an action that needs approval is turned down quietly: the run goes on, exits with 0 and leaves only a note in the error output. Two reports on its GitHub page describe exit 0 with empty output or a hang on Windows when another program starts it. One was closed in July and the other in September as obsolete, although reports kept coming until late October, so closed does not mean fixed.

   I have not counted how often this happened in my own runs. The first Codex run on 8 December shows the same kind of failure, because it ended without building anything.

3. **Give every headless run a budget, a lock, a time limit and its own output folder.** The launcher that one agent uses to start another must cap the number of runs, allow only one painting or editing run at a time, stop a run after a set time and send its output to a folder that no other run writes to.

   Why: Only one of my four launchers has all four limits. The one for skill images allows at most 7 runs per image and one painting session at a time, and it marks runs that hit a usage limit as quota runs without counting them. The one for art sets stops a run after 900 seconds and refuses to overwrite a picture that exists. The two launchers for code runs have no time limit, no budget and no lock, and the Antigravity one sets its print timeout to 0 seconds, which means no limit.

   The volume is why it matters. From 6 November to 3 December there were 59 headless Codex runs together, and then 211 in the six days from 4 to 9 December, 192 of them on 8 December alone. On 1 December Antigravity started 58 conversations in one burst and answered with a quota error (HTTP 429, reset in about four hours) in 10 of its 71 log files.

   Headless runs also draw from your plan. The Codex plugin for Claude Code states that its usage counts toward Codex limits, and Anthropic's help page says that `claude -p` still draws from subscription limits. For Antigravity the plans page says nothing.

Every line in a rule file is read on every request. The three rules above are 802 characters, which is about 201 tokens, and they go into all rule files.

## Habits for you (an agent cannot do these)

1. **Give each agent its own job and note who made what.** Decide which jobs go to which agent and write it down. When results differ in style between the agents, note which agent made each one, because git will not tell you.

   Why: Since 6 November Codex made 452 image calls in 266 threads, and 219 of its 270 headless runs painted at least one image. Antigravity made 86 image calls, and since 8 December it also polishes art and runs code. In Codex a turn with an image uses up the allowance about 3-5 times faster on average, so it pays to keep that work in one place. I name each texture style after the agent that painted it, because the styles differ.

   Git cannot tell the makers apart. None of the 339 commit commands in Codex's files contains a co-author line, and 556 of the 1,876 commits in my game repository carry no agent line, partly mine and partly Codex or Antigravity work that Claude committed. How many of each, I cannot tell. I tried a rule that every agent names itself in its commit message, but not one of the 2,785 commits in my two repositories carries such a line, so I dropped it.

2. **Keep one rules file that all three read.** Keep your rules in AGENTS.md and let CLAUDE.md pull it in with an import line. Check the size against the smallest limit, which is Antigravity's 24,000 bytes per file.

   Why: Claude Code reads AGENTS.md on its own only when no CLAUDE.md exists in the folder or above it (from version 2.1.277), so with a CLAUDE.md it needs an import line or a setting. Codex stops adding rule files after 32 KiB in total and Antigravity cuts every rule file at 24,000 bytes, so the smallest limit decides.

   My two files are 24,521 bytes (CLAUDE.md) and 25,938 bytes (AGENTS.md, 79.2 % of Codex's limit) and differ in 3 blocks, 7 lines. I still keep them in step by hand, so the import is not set up. My own global rules file for Antigravity is empty (0 bytes), so my rules reach it only through the brief that its launcher prepends. Whether it reads AGENTS.md by itself in my folders, I did not test. How to keep that shared file short and write each correction into it only once is the subject of [Case #010](https://jakobchristensen.com/case-files/write-corrections-down-once/).

3. **Write down which rules only a hook enforces.** List the rules that depend on a hook, so you know that the other agents see only text for them.

   Why: A hook is a small script that runs at a fixed moment, for example before every shell command, and it enforces a rule even when the agent forgets it. My Claude Code settings hold 25 hook commands in 14 entries, my Codex settings 2 and for Antigravity I set up none.

   That is a gap in my setup and not a limit of the tools. Codex documents 14 hook events and Antigravity 6, so my own count of 2 is no limit of Codex. Importing does not carry hooks over reliably: Antigravity's import from Claude Code skips them and Codex's import converts only some. A rule that a hook enforces in Claude Code is therefore only text for the other two.

4. **Compare the cost per finished task, not per subscription.** Run the same task in each agent and note what it used up, with image turns and headless runs counted separately.

   Why: The three limits are counted in different units: Claude Code in percent of a time window, Codex in credits and a range of messages per 5 hours for each model, Antigravity in a quota that refreshes every five hours plus weekly limits. In 137 of my Claude Code sessions I wrote a message that mentions Codex, for example when I reached its limit, and in 73 one that mentions Antigravity or Gemini.

   I have no measured cost per task for any of the three, so I cannot say which is cheaper. The budget file of the painting launcher counts runs per image but not their cost, so it could give a first number.

## Claims checked

Here are eight statements about using several agents together, and what I found for each.

| Claim | What I found |
| --- | --- |
| "Claude Code does not read AGENTS.md." | Wrong, with a condition. Claude Code reads AGENTS.md directly from version 2.1.277, but only when there is no CLAUDE.md or CLAUDE.local.md in the folder or above it, and a CLAUDE.md can import AGENTS.md (its documentation, read on 2026-12-09). |
| "Codex has no hooks." | Wrong. Its documentation lists 14 hook events and supports Windows. My own setup has 2 entries, which is a count of my configuration and no limit of Codex. |
| "Codex has no MCP support." | Out of date. Its documentation describes MCP servers, and my own Codex configuration has several. |
| "Gemini CLI is Google's coding agent." | Out of date for private users. Google stopped serving them with Gemini CLI on 2026-06-18, and its successor is the Antigravity command line tool `agy` (Google's announcement of 2026-05-19). |
| "Antigravity reads AGENTS.md." | Yes according to its documentation, up to 24,000 bytes per file, also GEMINI.md. I did not test it on my machine. |
| "Headless runs started by another agent are free." | Wrong for Codex, whose Claude Code plugin states that usage counts toward Codex limits, and for `claude -p`, which draws from subscription limits on the help page of 2026-10-30. For `agy -p` the plans page does not say. |
| "Codex is cheaper." | I cannot check it. The limits use different units, no vendor states a cost per task, and I have not measured one. One outside benchmark with two runs per agent calculated 0.14-0.17 dollars at list price for Codex against 0.28-0.30 for Claude Code on one small task. |
| "One AGENTS.md is enough for all three." | Partly. The text carries over, but the limits differ and hooks do not carry over, so the rules that depend on them stay text in the other agents. |

## Four counting traps

Counting several agents goes wrong in four ways. Each of them inflated my first numbers.

1. **Codex copies Claude Code sessions.** Codex's database now has 2,272 rows: 1,516 imported Claude Code sessions, 301 automatic review threads, 270 headless runs, 182 sessions I started myself and 3 helper agents. Codex documents an import of Claude Code chats, so a count of Codex files always needs a filter. Which of my 1,516 imports came from that import and which from the desktop sync, I did not check.
2. **Headless runs look like use.** 270 of the rows are runs that a script started, and I typed none of them. Added to my own 182 sessions they would make my Codex use look 2.5 times larger than it is.
3. **Antigravity counts helper agents as conversations.** Its folder holds 130 conversations, of which 82 have a prompt and 48 are helper agents of one launch.
4. **Claude Code counts test sessions.** For the week of 26 November to 3 December I count 914 session files, and many of the 1,989 files of 7 and 8 December are blind-rater and test sessions in scratch folders, more than 450 of them. I did not separate them for the weekly number.

## How the numbers were measured

### Summary

- I read the files that Claude Code, Codex and Antigravity keep on my machine, read-only, with small scripts, and counted sessions, runs, commands, images, hooks and commits. The Codex files cover 2026-11-06 to 2026-12-09, the Antigravity files 2026-11-26 to 2026-12-09, and the Claude Code launch counts 2026-11-01 to 2026-12-09. The documentation facts were read on 2026-12-09 and nothing in them was run.
- The numbers under each rule show the problem, not whether the rule fixed it.
- Hooks are counted as commands (25 in 14 entries), because the entry count depends on how matchers are grouped. Sessions are main session files of Claude Code by their first timestamp, which includes blind-rater and test sessions.

### Measurements

| What | Value | Where it comes from |
| --- | --- | --- |
| Codex sessions I started, 6-19 Nov and then by week | 125, 25, 27, 5 (the last one six days) | Codex's session database, imports and automatic threads left out |
| Headless `codex exec` runs, same weeks | 0, 16, 43, 211, together 270 since 6 Nov, 192 of the 211 on 8 Dec | Codex's session database |
| Database rows | 2,272 (1,516 imports, 301 review threads, 270 headless, 182 mine, 3 helpers) | Codex's session database |
| Image calls in Codex | 452 in 266 threads (227 in my sessions, 225 in headless runs) | the Codex session files, all 452 now readable |
| Image files in Codex's folder | 725 in 263 folders | Codex's image folder |
| Antigravity conversations | 130 (82 with a prompt, 48 helper agents) | its conversation database files |
| Antigravity image calls | 86 in 43 conversations | its tool-call records |
| Launch calls in Claude Code's logs | 5 `codex exec`, 18 `codex_run.ps1`, 2 `paint.ps1`, 13 `npm run codex`, 40 `agy` | tool calls of Claude Code, one call can start several runs |
| Rule files | CLAUDE.md 76 lines and 24,521 bytes, AGENTS.md 77 lines and 25,938 bytes, 3 differing blocks | diff of the two files on 2026-12-09 |
| Hooks | 25 commands in 14 entries in Claude Code, 2 in Codex, none in Antigravity | the settings files of the three |
| Commits since 26 Nov | 1,876 in the game repository (1,320 with a Claude line, 556 without) and 909 in the website repository (694 and 215), none with an agent line | git log over all branches, merges left out |
| Commit commands in Codex files | 339, none with a co-author line | text of the commands, which also counts commands that only mention it |
| Branches in the game repository | 227 contain claude/, 36 contain codex/ | local and remote branches |
| Claude Code sessions that mention Codex or Antigravity | 137 and 73 | my own typed messages since 1 Nov, system text filtered out |

### Method and limitations

- That the headless runs were started by Claude is concluded from their working folders and first messages, which are briefs written by an agent, and from the launch calls in Claude Code's logs. The launch calls are fewer than the runs, because one call can start several, so they are a lower bound.
- Antigravity's 82 prompts are all briefs written by an agent. A use of its desktop app by me, for example the 6 conversations of the evening of 8 December, and chats in the Gemini web app cannot be classified from the files.
- I use Antigravity since 26 November, and since 4 December it ran only 5 top-level conversations, so its numbers are thin and may age quickly.
- Claude Code message counts come from a filter that leaves out system blocks and helper sessions, so they are approximate. I did not label Claude Code sessions by type.
- The job of each agent comes from first messages, tool calls and working folders, not from labelling each session. One person, one machine, two main projects.
- Who wrote the 556 commits without an agent line cannot be read from git. Branch counts include remote branches, and deleted branches are not visible.
- Codex's sandbox on Windows 10 is documented as best effort and its newer sandbox needs Windows 11. The sandbox problems of 8 December are from the text of my own rule notes, not from a test.
- Counts are a snapshot of 9 December, runs that started later are not in them. Whether the painting launcher's ledgers hold quota runs, I did not read.
- Token use is not compared, and there is no measured cost per task for any of the three.

## Sources

- [Claude Code: Memory](https://code.claude.com/docs/en/memory.md): when Claude Code reads AGENTS.md, imports, the setting (read 2026-12-09)
- [Claude Code: Run programmatically](https://code.claude.com/docs/en/headless.md): `claude -p` and its flags (read 2026-12-09)
- [Anthropic help: Use the Agent SDK with your Claude plan](https://support.claude.com/en/articles/15036540-use-the-agent-sdk-with-your-claude-plan): headless runs draw from subscription limits (page of 2026-10-30)
- [Codex: AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md): reading order and the 32 KiB limit (read 2026-12-09)
- [Codex: Hooks](https://learn.chatgpt.com/docs/hooks): 14 events, Windows supported (read 2026-12-09)
- [Codex: Non-interactive mode](https://learn.chatgpt.com/docs/non-interactive-mode): `codex exec` (read 2026-12-09)
- [Codex: Import](https://learn.chatgpt.com/docs/import): import of Claude Code chats (read 2026-12-09)
- [Codex: Image generation](https://learn.chatgpt.com/docs/image-generation.md): image turns use the allowance about 3-5 times faster on average (read 2026-12-09)
- [Codex: Windows sandbox](https://learn.chatgpt.com/docs/windows/windows-sandbox.md): Windows 10 is best effort (read 2026-12-09)
- [Antigravity: Headless mode](https://antigravity.google/docs/cli/headless.md): `agy -p`, quiet denial of approvals, exit codes (read 2026-12-09)
- [Antigravity: Rules](https://antigravity.google/docs/rules.md): AGENTS.md and GEMINI.md, 24,000 bytes per file (read 2026-12-09)
- [Antigravity: Hooks](https://antigravity.google/docs/hooks.md): 6 events (read 2026-12-09)
- [Google Developers Blog: Transitioning Gemini CLI to Antigravity CLI](https://developers.googleblog.com/an-important-update-transitioning-gemini-cli-to-antigravity-cli/): Gemini CLI stops serving private users on 2026-06-18 (2026-05-19)
- [antigravity-cli issue 76](https://github.com/google-antigravity/antigravity-cli/issues/76) and [issue 318](https://github.com/google-antigravity/antigravity-cli/issues/318): exit 0 with empty output or a hang on Windows (read 2026-12-09)
- [openai/codex-plugin-cc](https://github.com/openai/codex-plugin-cc): the official Codex plugin for Claude Code, its README says usage counts toward Codex limits (read 2026-12-09)
- [Digital Applied: headless agent cost per task](https://www.digitalapplied.com/blog/headless-agent-cost-per-task-benchmark): one small task, two runs per agent, calculated list prices, a blog post and not my measurement
- [Pablo Stafforini, how I keep Claude Code and Codex in sync](https://stafforini.com/notes/how-i-keep-claude-code-and-codex-in-sync/): a personal setup with one shared config folder, a blog post and not a measurement
