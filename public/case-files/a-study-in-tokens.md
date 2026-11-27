# Claude Code usage: measurements from one long session

Rules to reduce Claude Code usage, and one measured session as an example.

2026-11-27 · Jakob Christensen · Online: https://jakobchristensen.com/case-files/a-study-in-tokens/

This page collects rules that reduce Claude Code usage: seven for your agent's rule file and seven for you. They come from my own work across thousands of Claude Code sessions. As an example I measured one long session, 29.4 hours with 91 helper agents, from its local transcripts. The page also lists seven common causes of high usage and their countermeasures. The page is for anyone who uses Claude Code on a subscription and runs into the usage limits.

## Recommended skills

Four of my skills address the causes listed below. A skill is a file of instructions that Claude Code follows when a task fits it, or when you type its name (for example /fresh).

- /cheap-agents (https://jakobchristensen.com/skills/cheap-agents/): decides whether a helper agent is worth starting and picks the cheapest model that does its job well. Addresses: large model where a smaller one would do, many parallel agents.
- /fresh (https://jakobchristensen.com/skills/fresh/): notices when a session gets long or resumes after a long pause, writes a handoff file (a short summary of the state) and moves the work to a new session. Four of its rules for the summary come from Matt Pocock's awesome /handoff skill (https://www.aihero.dev/skills-handoff). Addresses: long sessions, cache expiry after pauses.
- /lanes (https://jakobchristensen.com/skills/lanes/): gives each parallel session its own copy of the repository and its own branch, so sessions do not overwrite each other's changes and spend usage fixing them. Addresses: many parallel agents.
- /measure-ui (https://jakobchristensen.com/skills/measure-ui/): checks a web page's layout by measuring element sizes and positions in the browser instead of taking many screenshots. Only for web UI work. Addresses: many screenshots.

## Rules

### For the agent's rule file

1. When you start a helper agent, set its model explicitly: Haiku for search and reading, Sonnet at medium effort for building from a clear brief, the top model only for design and coordination. Say the model and the number of helpers before starting them: each helper has its own context.
2. Search first. Use helpers only for the gaps, and have them report paths and line numbers.
3. When I tell you the context is large (about 150k tokens, shown by /context or the status line), or when a long task reaches a natural break, write a handoff file (a short summary of the state) and suggest continuing in a fresh session.
4. Never poll. Run long commands in the background, end the turn, and let the notification wake the session (Claude Code wakes the session when a background command finishes).
5. Run only the tests that cover the changed files (for example `vitest related`), and the project's full test and lint run before merging. Write long output to a log file and read only the relevant lines (grep), not the whole file.
6. When working on a web page's layout, check it with measured element sizes and positions (for example getBoundingClientRect) and take one screenshot at the end.
7. If you run several sessions on one repository at the same time, give each its own worktree and branch (`claude --worktree <name>`), and merge one branch at a time into the main branch.

### For you

1. Pick model and effort at the start. A model switch loses the cache. An effort change does not on Opus 5.5, Sonnet 5.5 and Haiku 5.5.
2. Give each package of a multi-package task its own fresh session.
3. After a break longer than the cache lifetime (see Notes on the causes, 2) on a large context, start fresh from a handoff file. What counts as large is your call.
4. Compact (summarise the conversation) at natural breaks while the cache is warm, never right after a long pause. Use /rewind to drop a dead end, /clear for an empty conversation.
5. Keep always-loaded rule files short: an index that is always loaded, topic files read when the topic comes up.
6. Turn off unused MCP servers (connections to external tools; cache effect: see Notes on the causes, 4).
7. Check the cache hit rate with /usage (Claude Code v2.1.251 or later, main conversation only).

## One measured session

### Summary

- Of all my Claude Code usage in the 7 days before this session ended, the session alone made up an estimated 32.4 %. Each token is counted at what it would cost through the paid API (the API list price per model).
- Helper agents: 83 % of the session's estimated usage (Sonnet 47 %, Opus 36 %).
- Cache reads and writes: 77 % of the usage, output 23 %.

### Measurements

| Item | Value |
| --- | --- |
| Duration | 29.4 h, first to last message, pauses included |
| Main-conversation requests | 855 |
| Context per request (main conversation) | median 132k, max 167k tokens |
| Helper agents | 91 (Sonnet 73, Opus 15, Haiku 3) |
| Usage share by component | main conversation (Opus) 16.8 %, helpers Sonnet 47.2 %, helpers Opus 36.0 %, helpers Haiku < 0.1 % |
| Usage share by token type | cache read 41.6 %, cache write 35.1 %, output 23.3 %, input 0.0 % |

The session ran from 2026-11-20 14:41 to 2026-11-21 20:05 UTC. All numbers are estimated from its local transcripts (the .jsonl files Claude Code stores under ~/.claude/projects, one per conversation and per helper agent). Each token is counted at its API list price per model; shares are not amounts paid. Claude Code writes some requests into the transcript more than once; each was counted only once. Writing to the cache costs more when the cache is kept for one hour than for five minutes; I priced each write by the kind the transcript records. Input is 0.0 % because nearly all input was served from or written to the cache. Usage grows with requests times context size, since every request resends the whole conversation.

## Causes and countermeasures

| Cause | Indicator | Countermeasure |
| --- | --- | --- |
| Large model where a smaller one would do | Helpers on Opus: 36 % of the session's estimated usage. I did not check how much of their work was searching or reading, which a smaller model could have done. | (skill: /cheap-agents) smallest model that does the job. |
| Long sessions | Half of all requests send more than 100k tokens of conversation. In this session: 132k. | (skill: /fresh) handoff file and new session at a natural break, at the latest around 150k. |
| Cache expiry after pauses | /usage line "Prompt cache (main)" shows cache misses, in Claude Code v2.1.251 or later. | (skill: /fresh) fresh session after long pauses on large context. Compact only while the cache is warm. |
| Polling | Foreground sleep loops, turns that only say "still waiting". Not measured in this session. | Background commands and a rule against polling. A hook can block sleep loops. |
| Always-loaded context (rules, memory, tools) | Large always-loaded files. Every line is sent with every request. | Short index files, topic files read on demand, unused MCP servers off. |
| Many screenshots | Layout checks as a row of screenshots. Not measured in this session. | (skill: /measure-ui) measured numbers, one screenshot at the end. |
| Many parallel agents | Here: 91 helpers, 83 % of the session's estimated usage. I did not test whether fewer helpers could have done the same work. | (skills: /cheap-agents, /lanes) one worktree and branch per session. |

"Not measured in this session" means the measured session's transcripts give no number for that cause.

### Notes on the causes

1. Long sessions: 100k tokens is the rule of thumb for "long" and 150k tokens the point to switch; both are working values, not documented limits.
2. Cache expiry (prompt-caching documentation): on a subscription the main conversation's cache lasts one hour. Helper agents and compaction get five minutes. A model switch means no cache hits on the next request; an effort change keeps the cache on Opus 5.5, Sonnet 5.5 and Haiku 5.5. /usage covers the main conversation only. /compact reads the whole conversation: cheaply while the cache is warm, at full price once it has expired. /rewind drops a dead end, /clear empties the conversation.
3. Polling: each check is a new request that sends the whole conversation again. I use a hook for this (a small script Claude Code runs before each shell command); it is not published. It blocks waiting loops and single waits over five seconds. Run over my transcripts from 2026-10-07 to 2026-11-27, it would have blocked 1,194 of my 75,680 shell commands (1.6 %). I did not review these one by one; some were probably harmless.
4. Always loaded (memory documentation): CLAUDE.md files (instruction files Claude Code loads at the start of every session) in the working folder and the folders above it, rule files that do not name a paths filter, and the first 200 lines or 25 KB of MEMORY.md (the index of the memory folder). Loaded only when needed: CLAUDE.md files in subfolders, rule files with a paths filter, memory topic files. MCP tools (tools from external connectors) are by default loaded only when a task needs them, so toggling a server mid-session keeps the cache; with preloaded tools it does not. Plugin skills, commands, agents and hooks never invalidate the cache.
5. Screenshots: images are large. When a conversation holds too many images or PDFs, Claude Code removes the oldest ones, and the next request has to process the conversation again without cache from the point of the first removed image.
6. Parallel agents: each helper has its own context. Parallel sessions in one repository can break each other's work; repairs cost more requests.

## Method and limitations

- Only one session was measured, as an example. The rules come from experience across many sessions, not from this measurement.
- All shares on this page are estimates at API prices, not what the subscription limit counted. Anthropic does not document how the limit weighs each kind of token, and my 7 days do not line up with the week of the subscription's weekly limit. So the 32.4 % does not say how much of my weekly limit the session used.
- The causes are sorted by how much I think each one matters, not by measurement. I did not measure how much the rules save: that would need the same work done twice, with and without them.

## Sources

- How Claude Code uses prompt caching: https://code.claude.com/docs/en/prompt-caching
- How Claude remembers your project: https://code.claude.com/docs/en/memory
- Anthropic pricing page: https://platform.claude.com/docs/en/about-claude/pricing (API list prices per model)
