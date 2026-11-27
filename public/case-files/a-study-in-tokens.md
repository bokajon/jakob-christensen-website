# Claude Code usage: measurements from one session

Token cost breakdown of one long agent session, and rules to reduce usage.

2026-11-27 · Jakob Christensen · Related skills: /cheap-agents, /fresh, /lanes, /measure-ui · Online: https://jakobchristensen.com/case-files/a-study-in-tokens/

## Summary

- The session accounted for an estimated 32.4 % of total usage in the 7 days up to its end.
- Helper agents: 83 % of the session's estimated cost (Sonnet 47 %, Opus 36 %).
- Cache reads and writes: 77 % of the cost, output 23 %.

## Measurements

| Item | Value |
| --- | --- |
| Duration | 29.4 h |
| Main-conversation requests | 855 |
| Context per request | median 132k, max 167k tokens |
| Helper agents | 91 |
| Cost share by component | main Opus 16.8 %, helpers Sonnet 47.2 %, helpers Opus 36.0 %, helpers Haiku < 0.1 % |
| Cost share by token type | cache read 41.6 %, cache write 35.1 %, output 23.3 %, input 0.0 % |
| Estimated cost | $326.47 of $1,007.36 in the 7 days (32.4 %) |

Estimated from local transcripts at API list prices per model (5-minute and 1-hour cache writes counted separately), not subscription billing.

## Terms

- Context: everything sent with a request: the conversation so far plus the rules and tools loaded at the start.
- Cache write: storing a stretch of context in the prompt cache for the first time. Costs more than plain input.
- Cache read: a later request reusing that stretch. Costs a small fraction of plain input.
- Helper agent: a subagent started by the main session for one part of the task, with its own context.

## Causes and countermeasures

| Cause | Indicator | Countermeasure |
| --- | --- | --- |
| Large model for small tasks | Top model on searching and reading. Here: helpers on Opus, 36 % of cost. | /cheap-agents (https://jakobchristensen.com/skills/cheap-agents/): smallest model that does the job. |
| Long sessions | Median context above 100k tokens. Here: 132k. | /fresh (https://jakobchristensen.com/skills/fresh/): handoff file and new session at about 150k. |
| Cache expiry after pauses | /usage line "Prompt cache (main)" shows misses (v2.1.251 or later). | Fresh session after long pauses on large context. Compact only while the cache is warm. |
| Polling | Foreground sleep loops, turns that only say "still waiting". | Background commands and a rule against polling. A hook can block sleep loops. |
| Always-loaded context (rules, memory, tools) | Large always-loaded files. Every line is sent with every request. | Short index files, topic files read on demand, unused MCP servers off. |
| Many screenshots | Layout checks as a row of screenshots. | /measure-ui (https://jakobchristensen.com/skills/measure-ui/): measured numbers, one screenshot at the end. |
| Many parallel agents | More helpers than independent parts. Here: 91 helpers, 83 % of cost. | /cheap-agents, /lanes (https://jakobchristensen.com/skills/lanes/): one worktree and branch per session. |

## Rules

### For the agent's rule file

1. Use the cheapest model that does the job: Haiku for search and reading, Sonnet for building from a clear brief, the top model for design and coordination.
2. Name the model before starting a helper agent. Ask before starting more than two.
3. Search first. Use helpers only for the gaps, and have them report paths and line numbers.
4. At about 150k tokens of context, write a handoff file and continue in a fresh session.
5. Never poll. Run long commands in the background and end the turn.
6. Run only the tests that reach the changed files. Run the full check before the merge. Send long output to a log file.
7. Check layouts with measured numbers. Take one screenshot at the end.
8. One worktree and branch per parallel session. Integrate one branch at a time.
9. Decide routine matters and report. Ask only about taste, irreversible changes, others' work, and the helper-agent question in rule 2.

### For the user

1. Pick model and effort at the start. A model switch loses the cache. An effort change does not on the 5.5 models.
2. Give each package of a multi-package task its own fresh session.
3. After a break longer than the cache lifetime on a large context, start fresh from a handoff. The lifetime is one hour for the main conversation within plan usage, five minutes with usage credits.
4. Compact at natural breaks while the cache is warm. Use /rewind to drop a dead end.
5. Keep always-loaded rule files short.
6. Turn off unused MCP servers.
7. Check the cache hit rate with /usage. Report costs as estimates, not billing.

## Method and limitations

- One session. Estimates at API list prices, not the weekly limit.
- The 7-day window ends with the session. It is not the subscription week.
- The order of causes is a judgement. Savings are not measured.
- Hook count: the hook's own check would have blocked 1,194 of 75,680 shell calls over seven weeks. Not reviewed individually.
- Thresholds such as 150k tokens are working values, not documented limits.

## Sources

- How Claude Code uses prompt caching: https://code.claude.com/docs/en/prompt-caching (read 2026-11-27)
- How Claude remembers your project: https://code.claude.com/docs/en/memory (read 2026-11-27)
- Anthropic pricing page, API list prices per model (read 2026-11-27)
