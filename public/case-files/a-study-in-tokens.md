# 7 Rules + 7 Habits to reduce Agent Usage

Jakob Christensen · 2026-11-27 · Online: https://jakobchristensen.com/case-files/a-study-in-tokens/

**Relevant skills:** [/cheap-agents](https://jakobchristensen.com/skills/cheap-agents/), [/fresh](https://jakobchristensen.com/skills/fresh/), [/lanes](https://jakobchristensen.com/skills/lanes/), [/measure-ui](https://jakobchristensen.com/skills/measure-ui/), [/lie-detector](https://jakobchristensen.com/skills/lie-detector/), [/blindfold](https://jakobchristensen.com/skills/blindfold/)

Coding agents use up a subscription limit fast. These 7 rules and 7 habits show where it goes and how to use less.

Rule of thumb: **Usage ≈ number of requests × average conversation length**, because every request re-reads the whole conversation.

**Terms**

- *Session*: one conversation with the agent, from your first message until you close it.
- *Context*: everything the agent re-reads with each message: the whole conversation so far.
- *Cache*: a temporary copy of the context that makes re-reading cheap, until it expires.
- *Helper agent*: a second agent the main one starts for a side job, with its own context.
- *Handoff file*: a short summary of the state, written so a fresh session can continue.
- *Worktree*: a second folder for the same project (repository), on its own branch (a separate line of changes), so parallel sessions do not collide.
- *MCP server*: a connection that gives the agent access to an external tool.
- *Request*: each time the agent sends the conversation to the model, for every reply and every tool step.
- *Token*: a small piece of text, about three quarters of a word. Usage is counted in tokens.
- *Effort*: a setting for how long the model thinks before it answers.
- *CLAUDE.md / AGENTS.md*: the file of standing instructions your agent reads at the start of every session.
- *Skill*: a file of instructions the agent follows when a task fits it, or when you type its name, for example /fresh.

## Rules for your agent (paste into CLAUDE.md or AGENTS.md)

1. When I tell you the context is large (about 150k tokens, shown by /context, a Claude Code command that shows what fills the context window, or by the status line, the bar at the bottom of Claude Code), or when a long task reaches a natural break, write a handoff file and suggest continuing in a fresh session.

   Why: Each request costs more the longer the conversation is. In my sessions, requests carrying more than 150k tokens made up 46 % of all usage.

   Skill: [/fresh](https://jakobchristensen.com/skills/fresh/) notices a long session, writes a handoff file and moves the work to a new session. Four of its summary rules come from Matt Pocock's fantastic [/handoff](https://www.aihero.dev/skills-handoff) skill.

2. Run only the tests that cover the changed files (for example `vitest related --run <files>`), and the project's full test and lint run before merging. Write long output to a log file and read only the relevant lines, not the whole file.

   Why: Whatever the agent reads is sent again with every later request. Tool results (command output and file contents) were about 21 % of everything sent in my sessions (an estimate). Test output was only about 1 % of those results.

3. When working on a web page's layout, check it with measured element sizes and positions (for example getBoundingClientRect) and take one screenshot at the end.

   Why: Images are large, about 5 % of everything sent in my sessions (an estimate), and once too many pile up Claude Code drops the oldest and re-reads the rest at full price.

   Skill: [/measure-ui](https://jakobchristensen.com/skills/measure-ui/) checks a page's layout with measured element sizes and positions instead of screenshots.

4. When you start a helper agent, set its model explicitly: Haiku (small) for search and reading, Sonnet (mid-size) at medium effort for building from a clear brief, the largest model only for design and coordination. Say the model and the number of helpers before starting them: each helper has its own context.

   Why: Each helper runs on its own model, so a big one costs on every request it makes. Across my sessions, a request by an Opus helper cost about 2.5 times as much as one by a Sonnet helper. All helpers together made 12 % of my usage.

   Skill: [/cheap-agents](https://jakobchristensen.com/skills/cheap-agents/) decides whether a helper is worth starting and picks the cheapest model that does its job.

5. Search yourself first. Start helpers only for what your search did not find, and have them report paths and line numbers.

   Why: Every helper adds requests of its own. A typical Sonnet or Opus helper in my sessions made 13 to 20 of them.

6. Never poll (check again and again). Run long commands in the background, end your reply, and let the notification wake the session when the command finishes.

   Why: Each "is it done yet?" is a new request with the whole conversation. The share is small: requests whose only action was a sleep command (a command that just waits) were 0.6 % of my usage, with other ways of waiting not counted.

7. If you run several sessions on one repository at the same time, give each its own worktree and branch (`claude --worktree <name>`), and merge one branch at a time into the main branch.

   Why: Parallel sessions in one repository break each other's work, and repairs cost requests.

   Skill: [/lanes](https://jakobchristensen.com/skills/lanes/) gives each parallel session its own worktree and branch.

## Habits for you (an agent cannot do these)

1. Pick model and effort at the start of a session. A model switch mid-session loses the cache. An effort change does not on current models (see Claims checked).

   Why: In my sessions, a request right after a switch wrote 70 % of its context into the cache again (a cache write costs more than a cache read), against 1 % otherwise. Requests right after a switch were rare: 0.5 % of usage.

2. When a task has several separate parts, give each part its own fresh session.

   Why: A new part rarely needs the old conversation, but every request would carry it along.

3. After a break of over an hour in a long conversation, start fresh from a handoff file. What counts as long is your call. I use about 100k tokens.

   Why: On a subscription the cache of the main conversation lasts one hour. Helpers and compaction get five minutes. In my sessions, a request after a pause of an hour or more wrote 71 % of its context again and cost about 13 times as much as one within five minutes. Such requests made up 4.5 % of usage.

   Skill: [/fresh](https://jakobchristensen.com/skills/fresh/) also resumes work from a handoff file after a long pause.

4. Compact (summarise the conversation) at natural breaks while the cache is still valid, never right after a long pause. Use /rewind to drop a dead end, /clear for an empty conversation.

   Why: Compacting reads the whole conversation: cheap while the cache is still valid, full price once it has expired.

5. Keep the rule files the agent loads at the start of every session short: a small index file that points to topic files, which are read only when needed.

   Why: Every line of an always-loaded file goes out with every request.

6. Turn off MCP servers you do not use.

   Why: On supported models their tools are loaded only when a task needs them, so unused servers cost little. Otherwise every tool definition goes out with each request.

7. Check the cache hit rate with /usage (Claude Code v2.1.251 or later, main conversation only).

   Why: A low rate means context is being written again instead of read from the cache, which costs more.

## Claims checked

| Claim | Documented or measured |
| --- | --- |
| Helper agents save usage. | Each helper has its own context. Across my sessions, helpers made 12 % of usage. Whether the same work without them would have cost less was not measured. |
| /compact always saves. | It reads the whole conversation: cheap while the cache is still valid, full price once it expired. |
| Changing effort costs the cache. | Not on Fable 5.1 and later (Fable is the Claude model line for the hardest and longest tasks), Opus 5.5, Sonnet 5.5 and Haiku 5.5. A model switch mid-session does. |
| More rules make a better agent. | Every line of an always-loaded file is sent with every request. |

## Settings worth knowing

| Setting | What it does |
| --- | --- |
| Cache lifetime | `promptCacheTtl` (main conversation) and `subagentPromptCacheTtl` (everything else), each `5m` or `1h`, Claude Code v2.1.242 or later. |
| Silent drop to 5 min | Once your plan's usage limit is used up and Claude Code draws on usage credits (extra usage billed beyond the plan limit), the main conversation drops from a 1-hour to a 5-minute cache. To keep 1 hour, set `promptCacheTtl` to `"1h"`. |
| Cache breakers that look free | Switching fast mode (a faster setting at a higher cost per token, with its own cache), reloading plugins (/reload-plugins), denying a whole tool, updating Claude Code. |
| /usage | Breaks usage down by skills, subagents, plugins and MCP servers. |

## How the numbers were measured

### Summary

- All my local Claude Code transcripts from 2026-10-07 to 2026-12-01 were read by script: 2,649 sessions with 167,649 requests. Each token is counted at what it would cost through the paid API (the API list price per model), so every share is an estimate.
- A single session can differ a lot from the whole. One long session made up an estimated 32 % of my usage in the 7 days before it ended, and helpers made 83 % of it, against 12 % across all sessions.

### Measurements

| Item | Value |
| --- | --- |
| Sessions | 2,649 |
| Requests | 167,649 (143,781 main conversation, 23,868 helpers) |
| Context per request (main conversation) | median (middle value) 139k tokens, one in ten above 329k |
| Requests over 150k tokens | 41 % of main-conversation requests, 46 % of all usage |
| Cache hit rate (main conversation) | 98 % |
| Requests after a pause of 1 h or more | 4.5 % of all usage |
| Largest tenth of sessions | 64 % of all usage |
| Rule of thumb | requests × average context matched 98 % of the differences in usage between 2,317 sessions with 5 or more requests (partly by construction) |

All numbers are estimated from the local transcripts (the .jsonl files Claude Code stores under ~/.claude/projects, one per conversation and per helper agent). Each token is counted at its API list price per model. Shares are not amounts paid. Claude Code writes some requests into the transcript more than once. Each was counted only once. Writing to the cache costs more when the cache is kept for one hour than for five minutes. I priced each write by the kind the transcript records. Uncached input is 0.0 % because nearly all input was served from or written to the cache. Where Claude Code records its own cost for a session (1,138 sessions), my estimate matched it at the median.

The sizes of tool results and images are rougher: four characters of text count as one token, images are counted by their pixel size, and each result counts again for every later request until the conversation is compacted. A script of mine shortens some long shell output, so those sizes may be low.

The 100k and 150k token marks are working values, not documented limits: 100k is my rule of thumb for "long", 150k the point to switch.

### Where the usage went, all sessions

By agent: Opus main conversation 61.1 %, Sonnet main conversation 22.2 %, helpers of all models 11.9 %, Fable and Haiku main conversation 4.8 %.

By token type: cache reads 47.3 %, cache writes 33.4 %, output 19.3 %, input 0.0 %.

Estimated at API list prices, not what the subscription counted.

### Notes

- Polling: only requests whose one action was a sleep in the foreground of the shell are counted. Such sleeps were 2.2 % of 98,753 shell calls. Waiting through other tools (monitors, listing sessions) is not counted.
- Always loaded: CLAUDE.md here and in the folders above, rule files without a paths filter, the first 200 lines or 25 KB of MEMORY.md. Codex caps its AGENTS.md chain with a size limit (`project_doc_max_bytes`), and Antigravity at 24,000 bytes per rule file and 20,000 tokens for all always-on rules.
- Loaded only when needed: CLAUDE.md files in subfolders, rule files with a `paths` filter, memory topic files. MCP tools (tools from external connectors) are by default loaded only when a task needs them, so toggling a server mid-session keeps the cache. With preloaded tools it does not. Plugin skills, commands, agents and hooks never invalidate the cache. MEMORY.md is the index of the memory folder.

### Method and limitations

- All shares on this page are estimates at API prices, not what the subscription limit counted. Anthropic does not document how the limit weighs each kind of token, so a share of usage here is not a share of a weekly limit.
- These are the sessions of one person, with my kind of work, my projects and my settings.
- The shares show where usage went, not what a rule would save. I did not measure savings: that would need the same work done twice, with and without a rule.
- The worktree rule was not measured.

## Sources

- How Claude Code uses prompt caching: https://code.claude.com/docs/en/prompt-caching
- How Claude remembers your project: https://code.claude.com/docs/en/memory
- Anthropic pricing page: https://platform.claude.com/docs/en/about-claude/pricing (API list prices per model)
- Manage costs effectively (/usage breakdown): https://code.claude.com/docs/en/costs
- Codex: AGENTS.md (size limit): https://learn.chatgpt.com/docs/agent-configuration/agents-md
- Antigravity: rules (size limits): https://antigravity.google/docs/rules.md
- Matt Pocock: /handoff: https://www.aihero.dev/skills-handoff
