# Claude Code usage: measurements from one session

Token usage breakdown of one long agent session, and rules to reduce usage.

2026-11-27 · Jakob Christensen · Related skills: /cheap-agents, /fresh, /lanes, /measure-ui · Online: https://jakobchristensen.com/case-files/a-study-in-tokens/

## Summary

- The session accounted for an estimated 32.4 % of total usage in the 7 days up to its end.
- Helper agents: 83 % of the session's estimated usage (Sonnet 47 %, Opus 36 %).
- Cache reads and writes: 77 % of the usage, output 23 %.

## Measurements

| Item | Value |
| --- | --- |
| Duration | 29.4 h |
| Main-conversation requests | 855 |
| Context per request | median 132k, max 167k tokens |
| Helper agents | 91 |
| Usage share by component | main Opus 16.8 %, helpers Sonnet 47.2 %, helpers Opus 36.0 %, helpers Haiku < 0.1 % |
| Usage share by token type | cache read 41.6 %, cache write 35.1 %, output 23.3 %, input 0.0 % |
| Share of weekly usage | 32.4 % in the 7 days up to the session's end |

Window: 2026-11-20 14:41 to 2026-11-21 20:05 UTC. Estimated from local transcripts (.jsonl per conversation and per helper agent). Shares are weighted by API list prices per model; they are not amounts paid. Each request counted once; 5-minute and 1-hour cache writes priced from the measured split. Usage grows with requests times context size, since every request resends the whole conversation.

## Terms

- Context: everything sent with a request: the conversation so far plus the rules and tools loaded at the start.
- Cache write: storing a stretch of context in the prompt cache for the first time. Costs more than plain input.
- Cache read: a later request reusing that stretch. Costs a small fraction of plain input.
- Helper agent: a subagent started by the main session for one part of the task, with its own context.

## Causes and countermeasures

| Cause | Indicator | Countermeasure |
| --- | --- | --- |
| Large model for small tasks | Top model on searching and reading. Here: helpers on Opus, 36 % of usage. | /cheap-agents (https://jakobchristensen.com/skills/cheap-agents/): smallest model that does the job. |
| Long sessions | Median context above 100k tokens. Here: 132k. | /fresh (https://jakobchristensen.com/skills/fresh/): handoff file and new session at about 150k. |
| Cache expiry after pauses | /usage line "Prompt cache (main)" shows misses (v2.1.251 or later). | Fresh session after long pauses on large context. Compact only while the cache is warm. |
| Polling | Foreground sleep loops, turns that only say "still waiting". | Background commands and a rule against polling. A hook can block sleep loops. |
| Always-loaded context (rules, memory, tools) | Large always-loaded files. Every line is sent with every request. | Short index files, topic files read on demand, unused MCP servers off. |
| Many screenshots | Layout checks as a row of screenshots. | /measure-ui (https://jakobchristensen.com/skills/measure-ui/): measured numbers, one screenshot at the end. |
| Many parallel agents | More helpers than independent parts. Here: 91 helpers, 83 % of usage. | /cheap-agents, /lanes (https://jakobchristensen.com/skills/lanes/): one worktree and branch per session. |

### Notes on the causes

1. Large model: Haiku for search, reading and log checks, Sonnet at medium effort for building from a clear brief, the top model for design and coordination.
2. Long sessions: 100k is a rule of thumb, not a documented limit. /fresh also runs at natural breaks.
3. Cache expiry: in plan usage the main cache lasts one hour; helper agents, workflows, forks and compaction five minutes (server-controlled helper requests one hour). With usage credits the main cache drops to five minutes too. A model switch means no cache hits on the next request; an effort change keeps the cache on the 5.5 models. /usage covers the main conversation only. /compact is cheap while warm, uncached after expiry, most expensive on an old session. /rewind drops a dead end, /clear empties the conversation.
4. Polling: each check is a new request re-reading the whole context. The hook blocks foreground sleep loops and single sleeps over five seconds. Its check would have blocked 1,194 of 75,680 shell calls (transcripts 2026-10-07 to 2026-11-27); hits not reviewed, some probably harmless.
5. Always loaded: CLAUDE.md and CLAUDE.local.md above the working folder, rules without paths frontmatter, first 200 lines or 25 KB of MEMORY.md. On demand: subfolder CLAUDE.md, rules with a path, memory topic files. MCP tools are deferred by default (tool search), so toggling a server mid-session keeps the cache; with preloaded tools it does not. Plugin skills, commands, agents and hooks never invalidate the cache.
6. Screenshots: images are large. Past the image or PDF limit, Claude Code removes a batch of the oldest images and the next request reprocesses from the earliest of them.
7. Parallel agents: each helper has its own context. Parallel sessions in one repository can break each other's work; repairs cost more requests. That 91 helpers were too many is an untested hypothesis.

## Rules

### For the agent's rule file

1. Use the cheapest model that does the job: Haiku for search and reading, Sonnet at medium effort for building from a clear brief, the top model for design and coordination.
2. Name the model before starting a helper agent. Before starting more than two, state count, model and reason and ask.
3. Search first. Use helpers only for the gaps, and have them report paths and line numbers.
4. At about 150k tokens of context, write a handoff file and continue in a fresh session.
5. Never poll. Run long commands in the background, end the turn, and let the notification wake the session (where your setup does that).
6. Run only tests that reach the changed files, the full check before the merge. Send long output to a log file.
7. Check layouts with measured numbers. Take one screenshot at the end.
8. One worktree and branch per parallel session. Integrate one branch at a time.
9. Decide routine matters and report. Ask only about taste, irreversible changes, others' work, and the helper-agent question in rule 2. Waiting for something that resolves on its own is never a question.

### For the user

1. Pick model and effort at the start. A model switch loses the cache. An effort change does not on the 5.5 models.
2. Give each package of a multi-package task its own fresh session.
3. After a break longer than the cache lifetime (note 3) on a large context, start fresh from a handoff. What counts as large is your call.
4. Compact at natural breaks while the cache is warm, never right after a long pause. Use /rewind to drop a dead end, /clear for an empty conversation.
5. Keep always-loaded rule files short: an index that is always loaded, topic files read when the topic comes up.
6. Turn off unused MCP servers (cache effect: note 5).
7. Check the cache hit rate with /usage (v2.1.251 or later, main conversation only). Report usage as estimates, not billing.

## Method and limitations

- One session. The 32.4 % is a ratio of two estimates at API list prices, not a reading of the weekly limit. How the limit weighs each token type is unknown.
- The 7-day window ends with the session. It is not the subscription week.
- The order of causes is a judgement. Savings are not measured.
- Hook count: the hook's own check would have blocked 1,194 of 75,680 shell calls over seven weeks. Not reviewed individually.
- Thresholds such as 100k and 150k tokens are working values, not documented limits. Not measured: what the same work uses with these rules in place.

## Sources

- How Claude Code uses prompt caching: https://code.claude.com/docs/en/prompt-caching (read 2026-11-27)
- How Claude remembers your project: https://code.claude.com/docs/en/memory (read 2026-11-27)
- Anthropic pricing page, API list prices per model (read 2026-11-27)
