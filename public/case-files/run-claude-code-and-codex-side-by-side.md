# Run Claude Code and Codex side by side on one project

Jakob Christensen · 2026-12-07

My setup: one person on Windows 10, about 40 to 100 Claude Code sessions a day, working alone, with changes going straight onto the main branch without a review.

Measured 7 October to 7 December 2026 in Claude Code and 6 November to 3 December 2026 in Codex.

If you use Claude Code and Codex in the same projects, the numbers you read from Codex's files are inflated by your Claude Code work, because Codex Desktop copies Claude Code sessions into its own files. On my machine Codex's database lists 1,918 sessions and only 177 of them I started in Codex, so my first count of Codex use was far too high. Apart from that, I use Claude Code for almost everything and Codex for a few jobs, and in one week that was 897 Claude Code sessions against 30 Codex sessions. Keeping the two in step took real work. These 2 rules for your agents and 4 habits for you are what I would set up first.

**Before you count anything:** Codex copies your Claude Code sessions into its own files, so count only the sessions you started in Codex. For me that was 177 of 1,918 database rows.

**Relevant skills:** [/lanes](https://jakobchristensen.com/skills/lanes/), [/cheap-agents](https://jakobchristensen.com/skills/cheap-agents/)

I run two coding agents next to each other: Claude Code for most of my work and Codex for a few jobs, in the same projects on one Windows 10 machine. The comparisons I found online were mostly about which one is better, and none counted what a person does with both over weeks, so I counted my own use and what it costs to keep the two in step.

Rule of thumb: **Give each agent its own job, its own worktree and one shared set of rules.** That is how I run them: Claude Code for almost everything, Codex for images and a few side jobs.

## What each agent does for me

These are the differences I measured in my own folders. They are not a ranking.

| | Claude Code | Codex |
| --- | --- | --- |
| Sessions in the week (26 Nov to 3 Dec) | 897 | 30 |
| Typical job | Building, skills, documents and coordination, not counted by type | Images (261 image calls in 57 sessions) and checking which Claude branches are not pushed yet |
| Rules enforced by hooks | 34 hook entries | 1 hook |
| Commits | 1,026 of 1,505 carry its co-author line | Adds no co-author line (0 in 171 commit commands) |
| Branches and worktrees | 218 branches start with claude/, 39 worktrees under .claude/worktrees | 34 branches start with codex/, 114 folders in its own worktree folder |

## Rules for your agent (paste into CLAUDE.md or AGENTS.md)

Claude Code reads CLAUDE.md and Codex reads AGENTS.md at the start of every session. Paste the rules into the file your agent reads.

1. **Work in your own worktree on a branch with your own prefix.** Never work in the main checkout. Create a worktree for your task and a branch whose name starts with your own prefix, for example claude/<topic> or codex/<topic>, and never touch a branch with the other agent's prefix.

   Why: Git lets a branch be checked out in only one place, so two agents working in one folder get in each other's way. Both tools can create worktrees, and in my game repository 34 branches start with codex/ and 218 with claude/. Codex mostly works in its own worktrees, and I have no measured case of a conflict between the two prefixes. I did not search for one.

2. **Name yourself in every commit.** End every commit message with a line that names the agent that made the change, for example "Agent: codex" or "Agent: claude".

   Why: Codex adds no co-author line: none of the 171 git commit commands in its session files contains one. In my game repository 479 of the 1,505 commits since 26 November carry no Claude line, and the author is me in 1,485 of them, so git cannot tell me how many of the 479 are Codex's.

The two rules are 434 characters, which is about 109 tokens, and they go into both files.

## Habits for you (an agent cannot do these)

1. **Give each agent its own job.** Decide which jobs go to which agent and write it down, instead of letting both do everything. For me Codex makes images and checks which Claude branches are not pushed yet, and Claude Code does the rest.

   Why: In the week from 26 November to 3 December I started 897 Claude Code sessions and 30 Codex sessions. Codex called its image tool 261 times in 57 sessions, and 466 image files sit in its folder, while Claude Code's documentation lists no image generation. In Codex a turn with an image uses up the allowance about 3-5 times faster, so it pays to keep that work in one place.

2. **Keep one rules file and let the other import it.** Keep your rules in one file, for example AGENTS.md, and let CLAUDE.md pull it in with an import line. Check the size now and then, because Codex stops reading rules files after 32 KiB in total.

   Why: My two files are 86 and 85 lines and differ in only 4 places, and I keep them in step by hand. AGENTS.md has 30,076 of the 32,768 bytes that Codex reads (91.8 %) and grew by 3.5 KB in five days. Claude Code reads AGENTS.md on its own only when there is no CLAUDE.md, which is why the import line is needed. I have not set up the import myself yet. How to keep that shared file short and write each correction into it only once is the subject of [Case #010](https://jakobchristensen.com/case-files/write-corrections-down-once/).

3. **Write down which rules only a hook enforces.** List the rules that depend on a hook, so you know that the other agent sees only text for them.

   Why: A hook is a small script that runs at a fixed moment, for example before every shell command, and it enforces a rule even when the agent forgets it. Claude Code runs 34 hook entries for me, Codex runs 1, so the rest of my 86 Codex rules is text that the agent may forget.

4. **Compare the cost per finished task, not per subscription.** Run the same task in both agents and note what it used up, with image turns counted separately.

   Why: The two limits are counted in different units: Claude Code in percent of a time window, Codex in a range of messages per 5 hours for each model plus credits. In 101 of my Claude Code sessions I mention Codex, for example when I reached its limit. I have no measured cost per task for either agent, so I cannot say which is cheaper.

## Claims checked

| Claim | What I found |
| --- | --- |
| "Claude Code does not read AGENTS.md." | Wrong, with a condition. Claude Code reads AGENTS.md only when there is no CLAUDE.md in the folder or above it, and a CLAUDE.md can import AGENTS.md (its documentation, read on 2026-12-07). |
| "Codex has no MCP support." | Out of date. Its documentation describes MCP servers, and my own Codex configuration has one. |
| "Codex is cheaper." | I cannot check it. The limits use different units, no vendor states a cost per task, and I have not measured one. |
| "One AGENTS.md is enough for both agents." | Partly. It works while no CLAUDE.md exists or the CLAUDE.md imports it, but hooks do not carry over, so the rules that depend on them stay text in the other agent. |

## How the numbers were measured

### Summary

- I read the files that Claude Code and Codex keep on my machine, read-only, with small scripts, and counted sessions, commands, images, hooks and commits. The Claude Code files cover 2026-10-07 to 2026-12-07 and the Codex files 2026-11-06 to 2026-12-03, so day-by-day comparisons stop at 12-03.
- The numbers under each rule show the problem, not whether the rule fixed it.

### Measurements

| What | Value | Where it comes from |
| --- | --- | --- |
| Claude Code sessions, 26 Nov to 3 Dec | 897 | session files of Claude Code |
| Codex sessions I started, same week | 30 | Codex's session database, imports and automatic threads left out |
| Codex sessions I started, 6 Nov to 3 Dec | 177 (54 archived) | Codex's session database |
| Image calls | 261 in 57 sessions (220 in 23 of 95 desktop sessions, 41 in headless runs) | the Codex session files that still exist |
| Image files | 466 in 75 folders | Codex's image folder |
| Rule files | AGENTS.md 86 lines and 30,076 bytes, CLAUDE.md 85 lines and 27,898 bytes, 4 differing blocks | diff of the two files on 2026-12-07 |
| Hooks | 34 entries in Claude Code, 1 in Codex | both settings files |
| Commits in the game repository since 26 Nov | 1,505 without merges, 1,026 with a Claude line, 479 without | git log over all branches |
| Commit commands in Codex files | 171, none with a co-author line | text of the commands |
| Claude Code sessions that mention Codex | 101 of 1,921 | my messages in the game and website projects |

### Counting trap: Codex copies Claude Code sessions

Codex Desktop imports Claude Code sessions into its own files, so a count of Codex files grows with my Claude Code work. In my folder 690 Codex session files exist and 507 of them are imported Claude Code sessions, marked by an import entry on their first line. Codex's database has 1,918 session rows: 1,371 imports, 297 automatic review threads, 70 headless runs, 3 helper agents and 177 sessions I started in Codex itself. Only the last group is counted as Codex use on this page, and anyone who compares two tools should first check whether one imports the other.

### Method and limitations

- Only 95 of the 177 Codex sessions I started still have a session file, so counts of messages, commands and images cover those 95. Why the others are gone, I did not check.
- Claude Code message counts come from a filter that leaves out system blocks and helper sessions, so they are approximate. The numbers on this page are session counts, and I did not label Claude Code sessions by type.
- That the headless Codex runs (`codex exec`) were started by Claude Code is concluded from their working folders, which lie in Claude Code's scratch folders. I did not see the command itself.
- I did not search for real conflicts between codex/ and claude/ branches, so I cannot say whether they happen.
- Codex's sandbox on Windows 10 is documented as best effort and its newer sandbox needs Windows 11. Whether that caused problems for me, I did not check.
- I did not find a script that creates AGENTS.md from CLAUDE.md, and I did not check whether one exists.
- Token use is not compared, because Codex's token counter is cumulative and Claude Code's was not computed. There is no measured cost per task for either.
- That the two agents are used for different jobs comes from first messages, tool calls and working folders, not from labelling each session. One person, one machine, two main projects.

## Sources

- [Claude Code: Memory](https://code.claude.com/docs/en/memory.md): when Claude Code reads AGENTS.md, imports, size guidance (read 2026-12-07)
- [Codex: AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md): reading order and the 32 KiB limit (read 2026-12-07)
- [Codex: Worktrees](https://learn.chatgpt.com/docs/environments/git-worktrees.md): managed worktrees, one branch in one place (read 2026-12-07)
- [Codex: Image generation](https://learn.chatgpt.com/docs/image-generation.md): image turns use the allowance about 3-5 times faster (read 2026-12-07)
- [Codex: Pricing](https://learn.chatgpt.com/docs/pricing): message ranges per 5 hours and credits (read 2026-12-07)
- [Codex: Windows sandbox](https://learn.chatgpt.com/docs/windows/windows-sandbox.md): Windows 10 is best effort (read 2026-12-07)
- [Pablo Stafforini, how I keep Claude Code and Codex in sync](https://stafforini.com/notes/how-i-keep-claude-code-and-codex-in-sync/): a personal setup with one shared config folder, a blog post and not a measurement
