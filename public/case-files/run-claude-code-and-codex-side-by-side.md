# Run three agents with one in charge

Jakob Christensen · 2026-12-11

My setup: one person on Windows 10, working alone, with changes going straight onto the main branch without a review.

Measured 6 November to 9 December 2026 in the files of Claude Code, Codex and Antigravity, with their documentation read on 9 December one marker test of AGENTS.md on 11 December and a test of 6 Haiku runs on how Claude Code reads AGENTS.md.

**Short finding.** Several coding agents on one machine are easy to mix up, and the numbers you read from their files mislead you about who did what. In my setup Claude Code, Codex (OpenAI's coding agent, not the ChatGPT chat app) and Antigravity (Google's coding agent, which runs Gemini models) work side by side. Claude Code leads, and Codex and Antigravity mostly run headless. From 6 November to 3 December I started 177 Codex sessions myself and Claude started 59 headless ones. From 4 to 9 December it was 5 sessions by me against 211 headless runs, 192 of them on 8 December, a day after I built launchers (small scripts through which one agent starts another), so I do not yet know whether that is the new normal. If you add a second or third agent, count the way this page does. A test of 6 Haiku runs confirmed that Claude Code reads AGENTS.md only when there is no CLAUDE.md. These 3 rules for your agents and 4 habits for you are what I would set up first.

**Relevant skills:** [/lanes](https://jakobchristensen.com/skills/lanes/), [/cheap-agents](https://jakobchristensen.com/skills/cheap-agents/)

The comparisons I found online asked which agent is better, and none counted what a person does with several agents over weeks. So I counted my own use: Claude starts nearly all Codex runs and every Antigravity run I found, and my own typing goes into Claude Code.

Rule of thumb: **One agent leads, the others work as tools whose results it checks.**

## What each agent does for me

These are differences I measured in my own folders, not a ranking. The time windows differ: Codex since 6 November, Antigravity and commits since 26 November.

|  | Claude Code | Codex | Antigravity |
| --- | --- | --- | --- |
| Who starts it | Me | Me until 3 Dec (177 sessions since 6 Nov), since then mostly Claude (211 headless runs from 4 to 9 Dec, 192 of them on 8 Dec) | Claude: all 82 prompts since 26 Nov are briefs written by an agent, none typed by me |
| Typical job | Leading, building, skills, documents, not counted by type | Images (452 image calls in 266 threads since 6 Nov) and code runs in separate worktrees | Images (86 image calls in 43 conversations, none since 4 Dec) and art polish |
| Co-author line | 1,320 of 1,876 commits since 26 Nov in the game repository carry its co-author line, a closing line of the commit message that names the agent | Adds no co-author line (0 in 339 commit commands) | Adds none, no commit is attributed to it |

## Rules for your agent

*Paste into CLAUDE.md or AGENTS.md.*

Claude Code reads CLAUDE.md, Codex reads AGENTS.md, and Antigravity reads AGENTS.md or GEMINI.md at the start of every session. Paste the rules into the file your agent reads.

1. **Work in your own worktree on a branch with your own prefix.** *Evidence: Observed.* Never work in the main checkout. Create a worktree for your task and a branch whose name starts with your own prefix, for example claude/<topic> or codex/<topic>. Never touch a branch with another agent's prefix. When one agent starts another, the starter first brings the helper's worktree up to date with the main branch and afterwards commits the helper's result itself. In Claude Code, `claude --worktree <name>` creates the worktree under `.claude/worktrees/` on a branch named `worktree-<name>`, so to get your own prefix create the worktree with `git worktree add` instead.

   Why: Git lets a branch be checked out in only one place, so agents sharing a folder can get in each other's way. In a test of 12 pairs of Claude Code sessions that worked on one repository at the same time, nothing was lost with or without a worktree, so I did not reproduce that harm, and I tested neither Codex nor Antigravity. Among the 36 codex/ and 227 claude/ branches in my game repository I found no clash.

   The part about the starter comes from 8 December, when a headless Codex run built nothing: its worktree was behind the main branch, its sandbox could not write git's own data for the worktree and its approval requests were turned down at once. Since then my two code-run launchers merge the main branch into the helper's branch right before the start, and the starting Claude session commits and integrates the result. Codex now documents `--approve-for-me` for `codex exec`, which sends approval requests to an automatic review under the workspace-write sandbox, and says the older `--full-auto` is no longer supported. I tested neither.

   I run Antigravity on purpose with the flag that approves every tool request. Its sandbox does not block git (tested on 8 December), so only this rule and a launcher warning on a changed branch protect it. The warning appears in none of my 8 launcher logs.

2. **Check the result file, not the return value.** *Evidence: Documented.* Have every headless run write its answer into a named file, and let the agent that started it read that file. Never take a finished run, an exit code of 0 or an empty screen as proof that the work was done. In Codex, `codex exec -o <file>` (long form `--output-last-message`) writes the final message to a file and still prints it.

   Why: Antigravity's documentation says that in headless mode an action that needs approval is turned down quietly: the run goes on, exits with 0 and leaves only a note in the error output. Two reports on its GitHub page describe exit 0 with empty output, or a hang on Windows, when another program starts it. Both were closed by September, but reports kept coming until late October, so a closed report does not mean fixed.

   The Codex run of 8 December that built nothing (rule 1) is the same kind of failure, but I have not counted how often it happened in my own runs.

3. **Give every headless run a budget, a lock, a time limit and its own output folder.** *Evidence: Observed.* The launcher that one agent uses to start another must cap the number of runs, allow only one painting or editing run at a time, stop a run after a set time and send its output to a folder that no other run writes to.

   Why: None of my five launchers sets all four limits itself. The one for skill images allows at most 7 runs per image and one painting session at a time but sets no time limit. The one for art stops a run after 900 seconds and never overwrites a picture but has no budget or lock. The two for code runs have no time limit, budget or lock, and the Antigravity one sets its print timeout to 0 seconds, which means none.

   It matters because of the volume: on 8 December alone Claude started 192 headless Codex runs, and on 1 December Antigravity started 58 conversations in one burst and hit a quota error in 10 of its 71 log files.

   Headless runs also draw from your plan. The official Codex plugin for Claude Code hands a task to Codex with `/codex:rescue`, so that route needs no launcher, and the plugin says its usage counts toward Codex limits. I did not test it. Anthropic's help page says that `claude -p` draws from subscription limits, and Antigravity's plans page says nothing about it.

Every line in a rule file is read on every request. The three rules above are 1,200 characters, about 300 tokens, and they go into all rule files.

## Habits for you

*An agent cannot do these.*

1. **Give each agent its own job and note who made what.** *Evidence: Observed.* Decide which jobs go to which agent and write it down. When the agents' results differ in style, put the agent's name into the name of each result or style, because git will not tell you who made it.

   Why: In Codex a turn with an image uses the allowance about 3-5 times faster than a turn without one, so it pays to keep that work in one place. Because the styles differ, I name each texture style after the agent that painted it.

   Git cannot tell the makers apart, and a commit line did not fix that: in 2,785 commits not one co-author line from Codex or Antigravity appeared, so a name in the file or style is the only mark I rely on.

2. **Keep one rules file that all three read.** *Evidence: Tested.* Keep your rules in AGENTS.md and let CLAUDE.md pull it in with an import line. Check the size against the smallest limit, Antigravity's 24,000 bytes per file. Alternatively, in Claude Code the setting Project instructions in `/config`, set to `claude-md-and-agents-md`, makes it read both files.

   Why: Claude Code reads AGENTS.md on its own only when no CLAUDE.md exists in the folder or above it (from version 2.1.277), so with a CLAUDE.md it needs an import line or the setting. Codex stops adding rule files after 32 KiB in total. Antigravity cuts every rule file at 24,000 bytes and shares a 20,000-token budget between all active rules, above which it replaces the largest files with a pointer. In a test of 6 Haiku runs, Claude Code read AGENTS.md only when no CLAUDE.md was there: with both files only the CLAUDE.md word came back, 2 of 2 runs. On 11 December a marker test, one run each in an empty folder, had Antigravity and Codex begin their answers with a made-up word from an AGENTS.md, but I did not keep its raw output, so for those two I rely on their documentation (see Claims checked).

   [Case #010](https://jakobchristensen.com/case-files/write-corrections-down-once/) shows how to keep that file short and write each correction into it only once.

3. **Write down which rules only a hook enforces.** *Evidence: Observed.* List the rules that depend on a hook, so you know the other agents see only text for them.

   Why: A hook enforces a rule even when the agent forgets it. My Claude Code settings hold 25 hook commands, my Codex settings 2, and Antigravity has none.

   That is a gap in my setup, not a limit of the tools: Codex documents 14 hook events and Antigravity 6. Importing does not close the gap, because Antigravity's import from Claude Code skips hooks and Codex's converts only some.

4. **Compare the cost per finished task, not per subscription.** *Evidence: Documented.* Run the same task in each agent and note what it used up, with image turns and headless runs counted separately.

   Why: The three limits are counted in different units, so they cannot be compared directly: Claude Code in percent of a time window, Codex in credits and a range of messages per 5 hours for each model, Antigravity in a quota that refreshes every five hours plus weekly limits. In 137 of my Claude Code sessions a message of mine mentions Codex (for example on reaching its limit), and in 73 sessions one mentions Antigravity.

## Claims checked

| Claim | What I found |
| --- | --- |
| "Claude Code does not read AGENTS.md." | Wrong, with a condition. Claude Code reads AGENTS.md directly from version 2.1.277, but only when there is no CLAUDE.md or CLAUDE.local.md in the folder or above it, and a CLAUDE.md can import AGENTS.md. The setting Project instructions in `/config` can make it read both files (its documentation, read on 2026-12-09). A test of 6 Haiku runs (2 per folder) agreed: with only AGENTS.md the AGENTS.md word came back in 2 of 2 runs, and with both files only the CLAUDE.md word in 2 of 2. |
| "Codex has no hooks and no MCP support." | Wrong on hooks and out of date on MCP. Its documentation lists 14 hook events, supports Windows and describes MCP servers. My own setup has 2 hook entries and several MCP servers, but that describes my configuration, not a limit of Codex. |
| "Gemini CLI is Google's coding agent." | Out of date for private users. Google stopped serving them with Gemini CLI on 2026-06-18, and its successor is the Antigravity command line tool `agy` (Google's announcement of 2026-05-19). |
| "Antigravity reads AGENTS.md." | Yes. Its documentation says so, with up to 24,000 bytes per file and a 20,000-token budget for all active rules together, and it reads GEMINI.md too. I tested it on 11 December 2026 with `agy` 1.5.27: in an empty folder, `agy -p` was asked for the capital of France, and with an AGENTS.md saying to begin every answer with KIWI-7 the answer began with KIWI-7, while the same line in a CLAUDE.md changed nothing. It was one run each, so it shows that the file is read, not how reliably. Codex 0.174.0 (alpha) did the same in the same test. I did not keep the raw output of this marker test. |
| "Headless runs started by another agent are free." | Wrong for Codex, whose Claude Code plugin states that usage counts toward Codex limits, and for `claude -p`, which draws from subscription limits according to the help page of 2026-10-30. For `agy -p` the plans page does not say. |
| "Codex is cheaper." | I cannot check it. The limits use different units, no vendor states a cost per task, and I have not measured one. One outside benchmark with two runs per agent calculated 0.14-0.17 dollars at list price for Codex against 0.28-0.30 dollars for Claude Code on one small task. |
| "One AGENTS.md is enough for all three." | Partly. The text carries over, but the limits differ and hooks do not carry over, so rules that depend on a hook stay plain text for the other agents. |

## Four counting traps

Each of these traps inflated my first numbers.

1. **Codex copies Claude Code sessions.** Codex's database now has 2,272 rows: 1,516 imported Claude Code sessions, 301 automatic review threads, 270 headless runs, 182 sessions I started myself and 3 helper agents. Codex documents an import of Claude Code chats, so a count of Codex files always needs a filter. I did not check which of my 1,516 imports came from that documented import and which the Codex desktop app copied on its own.
2. **Headless runs look like use.** 270 of the rows are runs that a script started, not me. Added to my own 182 sessions they would make my Codex use look 2.5 times larger than it is.
3. **Antigravity counts helper agents as conversations.** Its folder holds 130 conversations, of which 82 have a prompt and 48 are helper agents of one launch.
4. **Claude Code counts test sessions.** For 26 November to 3 December I count 914 session files, and many of the 1,989 files of 7 and 8 December are sessions of blind raters (agents that rate results without knowing who made them) and tests in scratch folders, more than 450 of them. I did not separate them, so this page counts launch calls and my typed messages instead of Claude Code sessions.

## How the numbers were measured

### Summary

- I read the files that Claude Code, Codex and Antigravity keep on my machine, read-only, with small scripts, and counted sessions, runs, commands, images, hooks and commits. The Codex files cover 2026-11-06 to 2026-12-09, the Antigravity files 2026-11-26 to 2026-12-09, and the Claude Code launch counts 2026-11-01 to 2026-12-09. Nothing from the documentation was run, except one marker test on 11 December (see Claims checked).
- The numbers under each rule show the problem, not whether the rule fixed it.
- Hooks are counted as commands (25 in 14 entries), because the entry count depends on how matchers are grouped.
### Measurements

| What | Value | Where it comes from |
| --- | --- | --- |
| Codex sessions I started, by period | 125 (6-19 Nov), 25 (20-26 Nov), 27 (27 Nov-3 Dec), 5 (4-9 Dec, only six days) | Codex's session database, imports and automatic threads left out |
| Headless `codex exec` runs, same periods | 0, 16, 43 and 211, together 270 since 6 Nov, 192 of the 211 on 8 Dec | Codex's session database |
| Database rows | 2,272 (1,516 imports, 301 review threads, 270 headless, 182 mine, 3 helpers) | Codex's session database |
| Image calls in Codex | 452 in 266 threads (227 in my sessions, 225 in headless runs) | the Codex session files, all 452 now readable |
| Antigravity conversations | 130 (82 with a prompt, 48 helper agents) | its conversation database files |
| Antigravity image calls | 86 in 43 conversations | its tool-call records |
| Launch calls in Claude Code's logs | 5 `codex exec`, 18 of my launcher script for Codex code runs, 2 of my launcher script for painting, 13 of my `npm run codex` shortcut, 40 `agy` | tool calls of Claude Code, one call can start several runs |
| Rule files | Now CLAUDE.md and AGENTS.md both have 25 lines and 4,076 bytes and are identical. Before I cut both files on 9 December: CLAUDE.md had 76 lines and 24,521 bytes, AGENTS.md had 77 lines and 25,938 bytes, and 3 blocks differed | line and byte count and a byte comparison of the two files on 2026-12-09 after the cut, the byte count taken again on 2026-12-11. The earlier numbers come from a diff of the two files on the same day before the cut |
| Hooks | 25 commands in 14 entries in Claude Code, 2 in Codex, none in Antigravity | the settings files of the three |
| Commits since 26 Nov | 1,876 in the game repository (1,320 with a Claude line, 556 without) and 909 in the website repository (694 with a Claude line, 215 without), none with a Codex or Antigravity co-author line | git log over all branches, merges left out |
| Commit commands in Codex files | 339, none with a co-author line | text of the commands, which also counts commands that only mention it |
| Branches in the game repository | 227 contain claude/, 36 contain codex/ | local and remote branches |
| Claude Code sessions that mention Codex or Antigravity | 137 mention Codex, 73 mention Antigravity | my own typed messages since 1 Nov, system text filtered out |

### Method and limitations

- I concluded that Claude started the headless runs from their working folders and first messages, which are briefs written by an agent, and from the launch calls in Claude Code's logs. The launch calls are a lower bound, because one call can start several runs.
- My own use of Antigravity's desktop app, for example the 6 conversations of the evening of 8 December, and chats in the Gemini web app cannot be classified from the files.
- I have used Antigravity since 26 November. Since 4 December it has run only 5 top-level conversations, so its numbers are thin and may age quickly. These 5 and the 6 of the evening of 8 December come from two different readings of its files. I did not check whether they overlap, so do not add them up.
- Claude Code message counts come from a filter that leaves out system blocks and helper sessions, so they are approximate.
- The job of each agent comes from first messages, tool calls and working folders, not from labelling each session. One person, one machine, two main projects.
- Who wrote the 556 commits without a co-author line cannot be read from git. Branch counts include remote branches, and deleted branches are not visible.
- Codex's sandbox on Windows 10 is documented as best effort and its newer sandbox needs Windows 11. I took the sandbox problems of 8 December from my own rule notes, not from a test.
- Counts are a snapshot of 9 December. I did not read whether the run records of my launcher script for painting show runs that stopped on a quota error.
- The marker test of 11 December ran each agent once, in an empty folder, and I did not keep its raw output. It shows that AGENTS.md is read, not how reliably, and not whether the agent keeps to what it says over a long session.
- Token use is not compared, and there is no measured cost per task for any of the three.

## Sources

- [Claude Code: Memory](https://code.claude.com/docs/en/memory.md): when Claude Code reads AGENTS.md, imports, the setting (read 2026-12-09)
- [Claude Code: Run programmatically](https://code.claude.com/docs/en/headless.md): `claude -p` and its flags (read 2026-12-09)
- [Anthropic help: Use the Agent SDK with your Claude plan](https://support.claude.com/en/articles/15036540-use-the-agent-sdk-with-your-claude-plan): headless runs draw from subscription limits (page of 2026-10-30)
- [Codex: AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md): reading order and the 32 KiB limit (read 2026-12-09)
- [Codex: Hooks](https://learn.chatgpt.com/docs/hooks): 14 events, Windows supported (read 2026-12-09)
- [Codex: Non-interactive mode](https://learn.chatgpt.com/docs/non-interactive-mode): `codex exec` (read 2026-12-09)
- [Codex: Command line options](https://learn.chatgpt.com/docs/cli/reference): `codex exec -o` and `--approve-for-me`, `--full-auto` no longer supported (read 2026-12-09)
- [Claude Code: Run parallel sessions with worktrees](https://code.claude.com/docs/en/worktrees.md): `--worktree` and its branch name (read 2026-12-09)
- [Codex: Import](https://learn.chatgpt.com/docs/import): import of Claude Code chats (read 2026-12-09)
- [Codex: Image generation](https://learn.chatgpt.com/docs/image-generation.md): image turns use the allowance about 3-5 times faster on average (read 2026-12-09)
- [Codex: Windows sandbox](https://learn.chatgpt.com/docs/windows/windows-sandbox.md): Windows 10 is best effort (read 2026-12-09)
- [Antigravity: Headless mode](https://antigravity.google/docs/cli/headless.md): `agy -p`, quiet denial of approvals, exit codes (read 2026-12-09)
- [Antigravity: Rules](https://antigravity.google/docs/rules.md): AGENTS.md and GEMINI.md, 24,000 bytes per file, a 20,000-token budget for all active rules (read 2026-12-09)
- [Antigravity: Hooks](https://antigravity.google/docs/hooks.md): 6 events (read 2026-12-09)
- [Google Developers Blog: Transitioning Gemini CLI to Antigravity CLI](https://developers.googleblog.com/an-important-update-transitioning-gemini-cli-to-antigravity-cli/): Gemini CLI stops serving private users on 2026-06-18 (2026-05-19)
- [antigravity-cli issue 76](https://github.com/google-antigravity/antigravity-cli/issues/76) and [issue 318](https://github.com/google-antigravity/antigravity-cli/issues/318): exit 0 with empty output or a hang on Windows (read 2026-12-09)
- [openai/codex-plugin-cc](https://github.com/openai/codex-plugin-cc): the official Codex plugin for Claude Code with `/codex:rescue`, its README says usage counts toward Codex limits (read 2026-12-09)
- [Digital Applied: headless agent cost per task](https://www.digitalapplied.com/blog/headless-agent-cost-per-task-benchmark): one small task, two runs per agent, calculated list prices, a blog post, not my measurement
