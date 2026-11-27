# Claude Code usage: measurements from one long session

Token usage breakdown of one long agent session, and rules to reduce usage.

2026-11-27 · Jakob Christensen · Online: https://jakobchristensen.com/case-files/a-study-in-tokens/

This page breaks down where the usage of one long Claude Code session went: 29.4 hours and 91 helper agents, measured from the session's local transcripts. It lists seven common causes of high usage with countermeasures and ends with rules to copy into an agent's rule file. It is for anyone who uses Claude Code on a subscription and runs into the usage limits.

## Summary

- In the 7 days up to its end, the session made up an estimated 32.4 % of all usage on the account, weighted by API list prices. Whether the subscription limit weighs usage the same way is not documented.
- Helper agents: 83 % of the session's estimated usage (Sonnet 47 %, Opus 36 %).
- Cache reads and writes: 77 % of the usage, output 23 %.

## Recommended skills

Four skills by the author target the causes listed below. A skill is a file of instructions that Claude Code follows when a task fits it, or when you type its name (for example /fresh). Each link opens the skill's page with a download.

- /cheap-agents (https://jakobchristensen.com/skills/cheap-agents/): decides whether a helper agent is worth starting and picks the cheapest model that does its job well. Helps against: large model where a smaller one would do, many parallel agents.
- /fresh (https://jakobchristensen.com/skills/fresh/): notices when a session gets long or resumes after a long pause, writes a handoff file (a short summary of the state) and moves the work to a new session. Helps against: long sessions, cache expiry after pauses.
- /lanes (https://jakobchristensen.com/skills/lanes/): gives each parallel session its own copy of the repository and its own branch, so sessions do not overwrite each other's changes and spend usage fixing them. Helps against: many parallel agents.
- /measure-ui (https://jakobchristensen.com/skills/measure-ui/): checks a web page's layout by measuring element sizes and positions in the browser instead of taking many screenshots. Only for web UI work. Helps against: many screenshots.

## Measurements

| Item | Value |
| --- | --- |
| Duration | 29.4 h, first to last message, pauses included |
| Main-conversation requests | 855 |
| Context per request (main conversation) | median 132k, max 167k tokens |
| Helper agents | 91 (Sonnet 73, Opus 15, Haiku 3) |
| Usage share by component | main Opus 16.8 %, helpers Sonnet 47.2 %, helpers Opus 36.0 %, helpers Haiku < 0.1 % |
| Usage share by token type | cache read 41.6 %, cache write 35.1 %, output 23.3 %, input 0.0 % |

15 Opus helpers made up 36 % of the session's usage, 73 Sonnet helpers 47 %. Window: 2026-11-20 14:41 to 2026-11-21 20:05 UTC. Estimated from local transcripts (.jsonl per conversation and per helper agent). Shares are weighted by API list prices per model; they are not amounts paid. Each request counted once; 5-minute and 1-hour cache writes priced from the measured split. Input is 0.0 % because nearly all input was served from or written to the cache. Usage grows with requests times context size, since every request resends the whole conversation.

## Terms

- Context: everything sent with a request: the conversation so far plus the rules and tools loaded at the start.
- Cache write: storing a stretch of context in the prompt cache for the first time. Counts for more than plain input.
- Cache read: a later request reusing that stretch. Counts for a small fraction of plain input.
- Helper agent: a subagent started by the main session for one part of the task, with its own context.

## Causes and countermeasures

| Cause | Indicator | Countermeasure |
| --- | --- | --- |
| Large model where a smaller one would do | Helpers on Opus: 36 % of usage. How much of it was searching or reading: not checked. | /cheap-agents (https://jakobchristensen.com/skills/cheap-agents/): smallest model that does the job. |
| Long sessions | Median context above 100k tokens. Here: 132k. | /fresh (https://jakobchristensen.com/skills/fresh/): handoff file and new session at a natural break, at the latest around 150k. |
| Cache expiry after pauses | /usage line "Prompt cache (main)" shows misses (v2.1.251 or later). | [/fresh](https://jakobchristensen.com/skills/fresh/): fresh session after long pauses on large context. Compact only while the cache is warm. |
| Polling | Foreground sleep loops, turns that only say "still waiting". Not measured in this session. | Background commands and a rule against polling. A hook can block sleep loops. |
| Always-loaded context (rules, memory, tools) | Large always-loaded files. Every line is sent with every request. | Short index files, topic files read on demand, unused MCP servers off. |
| Many screenshots | Layout checks as a row of screenshots. Not measured in this session. | /measure-ui (https://jakobchristensen.com/skills/measure-ui/): measured numbers, one screenshot at the end. |
| Many parallel agents | Here: 91 helpers, 83 % of usage. Whether 91 was too many: not tested. | /cheap-agents, /lanes (https://jakobchristensen.com/skills/lanes/): one worktree and branch per session. |

### Notes on the causes

1. Long sessions: 100k is the rule of thumb for "long" and 150k the point to switch; both are working values, not documented limits. /fresh also runs at natural breaks.
2. Cache expiry (prompt-caching documentation): in plan usage the main cache lasts one hour; helper agents, workflows, forks and compaction five minutes (server-controlled helper requests one hour). With usage credits the main cache drops to five minutes too. A model switch means no cache hits on the next request; an effort change keeps the cache on the 5.5 models. /usage covers the main conversation only. /compact is cheap while the cache is warm, uncached after expiry, and costs the most on an old session. /rewind drops a dead end, /clear empties the conversation. A fresh session from a handoff ([/fresh](https://jakobchristensen.com/skills/fresh/)) avoids the full rewrite.
3. Polling: each check is a new request re-reading the whole context. The hook (the author's own, not published) blocks foreground sleep loops and single sleeps over five seconds. Run over the transcripts 2026-10-07 to 2026-11-27, its check would have blocked 1,194 of 75,680 shell calls; hits not reviewed individually, some probably harmless.
4. Always loaded (memory documentation): CLAUDE.md and CLAUDE.local.md above the working folder, rules without paths frontmatter, first 200 lines or 25 KB of MEMORY.md. On demand: subfolder CLAUDE.md, rules with a path, memory topic files. MCP tools are deferred by default (tool search), so toggling a server mid-session keeps the cache; with preloaded tools it does not. Plugin skills, commands, agents and hooks never invalidate the cache.
5. Screenshots: images are large. Past the image or PDF limit, Claude Code removes a batch of the oldest images and the next request reprocesses from the earliest of them.
6. Parallel agents: each helper has its own context. Parallel sessions in one repository can break each other's work; repairs cost more requests. [/lanes](https://jakobchristensen.com/skills/lanes/) keeps sessions apart; [/cheap-agents](https://jakobchristensen.com/skills/cheap-agents/) limits the helpers.

## Rules

### For the agent's rule file

1. Use the cheapest model that does the job: Haiku for search and reading, Sonnet at medium effort for building from a clear brief, the top model for design and coordination ([/cheap-agents](https://jakobchristensen.com/skills/cheap-agents/)).
2. Name the model before starting a helper agent and count the helpers: each one has its own context ([/cheap-agents](https://jakobchristensen.com/skills/cheap-agents/)).
3. Search first. Use helpers only for the gaps, and have them report paths and line numbers.
4. At about 150k tokens of context, write a handoff file and continue in a fresh session ([/fresh](https://jakobchristensen.com/skills/fresh/)).
5. Never poll. Run long commands in the background, end the turn, and let the notification wake the session (where your setup does that).
6. Run only tests that reach the changed files, the full check before the merge. Send long output to a log file.
7. Check layouts with measured numbers. Take one screenshot at the end ([/measure-ui](https://jakobchristensen.com/skills/measure-ui/)).
8. One worktree and branch per parallel session, so no session needs repair requests. Integrate one branch at a time ([/lanes](https://jakobchristensen.com/skills/lanes/)).

### For the user

1. Pick model and effort at the start. A model switch loses the cache. An effort change does not on the 5.5 models.
2. Give each package of a multi-package task its own fresh session ([/fresh](https://jakobchristensen.com/skills/fresh/)).
3. After a break longer than the cache lifetime (note 2) on a large context, start fresh from a handoff ([/fresh](https://jakobchristensen.com/skills/fresh/)). What counts as large is your call.
4. Compact at natural breaks while the cache is warm, never right after a long pause. Use /rewind to drop a dead end, /clear for an empty conversation.
5. Keep always-loaded rule files short: an index that is always loaded, topic files read when the topic comes up.
6. Turn off unused MCP servers (cache effect: note 4).
7. Check the cache hit rate with /usage (v2.1.251 or later, main conversation only).

## Method and limitations

- One session. The 32.4 % is a ratio of two estimates at API list prices. How the subscription limit weighs each token type is unknown.
- The 7-day window ends with the session. It is not the subscription week.
- The order of causes is a judgement. Savings are not measured: what the same work uses with these rules in place.

## Sources

- How Claude Code uses prompt caching: https://code.claude.com/docs/en/prompt-caching (read 2026-11-27)
- How Claude remembers your project: https://code.claude.com/docs/en/memory (read 2026-11-27)
- Anthropic pricing page (API list prices per model): https://platform.claude.com/docs/en/about-claude/pricing (read 2026-11-27)
