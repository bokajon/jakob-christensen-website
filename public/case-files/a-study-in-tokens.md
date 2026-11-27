# Case #001: A Study in Tokens

Where one agent session's usage went, and the standing orders that came out of it.

Jakob Christensen, filed 2026-11-27. Black bars mark details left out on purpose. Online: https://jakobchristensen.com/case-files/a-study-in-tokens/

## Briefing

Nobody broke in. The session did what it was told for 29 hours, and afterwards almost a third of a week's usage was gone.

I build games and tools with Claude Code and often run several sessions at once. In November one session coordinated a chain of building packages and started 91 helper agents along the way. Afterwards I went through its transcript files to see where the usage went. The numbers come from those local files. They are estimates: I weight the token counts by the API's price ratios, which is not how the subscription bills.

## Exhibit A: evidence.log

```
source    local Claude Code transcripts (.jsonl), measured 2026-11-27
scene     session ce78b46b-████, project ████████, 2026-11-20 14:41 to 2026-11-21 20:05 UTC (29.4 h)

requests in the main conversation       855
context per request, median         132,233 tokens
context per request, max            167,355 tokens
helper agents started                    91

estimated units*                       169.0 M
  main conversation (Opus)              17.4 M    10 %
  helpers on Sonnet                    109.8 M    65 %
  helpers on Opus                       41.4 M    24 %
  helpers on Haiku                       0.4 M    <1 %

  reading the cache                               60 %
  writing the cache                               24 %
  output                                          16 %

share of all my units in the 7 days up to the session's end   29.9 %

* units = input + 1.25 x cache write + 0.1 x cache read + 5 x output
```

What the evidence says: almost nothing went into writing answers. Three fifths went into reading the cache. Every request sends the whole conversation again, and the cache only makes that re-read cheaper, so the cost grows with the number of requests times the context size. The helpers took 90 % of the session, and more than a quarter of their share went to helpers running on the most expensive model.

## The suspects

### The Opus Habit

What it does: every job runs on the biggest model, including searching, reading files and checking logs.
How to spot it: the top model shows up on work a small model does just as well. In Exhibit A, helpers on Opus took 41.4 M units.
Arrested by: /cheap-agents (https://jakobchristensen.com/skills/cheap-agents/). Haiku for searching and reading, Sonnet at medium effort for building from a clear brief, the top model only for design and coordination.

### The Context Hog

What it does: the session keeps going long after the task has changed, so every request carries the whole old history.
How to spot it: a median context above 100k tokens. In Exhibit A it was 132k, on 855 requests.
Arrested by: /fresh (https://jakobchristensen.com/skills/fresh/). At about 150k tokens, or at a natural break, it writes a handoff file and the next part starts in a new session.

### The Cold Cache

What it does: you step away, come back, and the next request has to write the whole context into the cache again. On a Claude subscription within plan usage, Claude Code keeps the main conversation's cache for one hour; subagents, compaction and everything else get five minutes. A model switch mid-task re-reads the whole conversation without the cache.
How to spot it: /usage shows a "Prompt cache (main)" line with the hit ratio and misses.
Arrested by: /fresh after a long pause on a large context, the model picked at the start of a session, /compact only during work while the cache is warm. /rewind drops a dead end; /clear costs nothing.
Source: https://code.claude.com/docs/en/prompt-caching (read 2026-11-27).

### The Poller

What it does: the agent waits for a build or another session with sleep and a status check, again and again. Every check is a new request that re-reads the whole context.
How to spot it: sleep in foreground shell commands, turns that only say "still waiting".
Arrested by: a standing order. Long commands run in the background, the agent ends its turn, and the notification wakes it. I enforce this with a small hook that blocks foreground loops with a sleep in them and single sleeps over five seconds. Across seven weeks of my transcripts it would have blocked 1,194 of 75,680 shell calls.

### The Freeloaders

What it does: text that rides along in every single request. Long rule files, memory, the tool lists of every connected MCP server, plugins.
How to spot it: count the lines of your CLAUDE.md and memory files. Every line is sent with every request.
Arrested by: a standing order. Rule files stay short: a small index that is always loaded, and topic files read only when the topic comes up. Plugins and MCP servers you do not use stay off. Turning them on or off mid-task can invalidate the cache (same source as above).

### The Screenshot Hoarder

What it does: the agent checks a page with one screenshot after another. Images are large, and the docs list piling up images as one of the things that break the cache.
How to spot it: a layout check that is a row of screenshots.
Arrested by: /measure-ui (https://jakobchristensen.com/skills/measure-ui/). Sizes and positions as numbers from the running page, one screenshot at the end as proof.

### The Swarm

What it does: many agents or sessions at once. Each one carries its own context. Parallel sessions in one repository also break each other's work, and the repair loops cost more requests.
How to spot it: more helpers than independent parts of the task; sessions fixing each other's merges. In Exhibit A, 91 helpers took 90 % of the session.
Arrested by: /cheap-agents (https://jakobchristensen.com/skills/cheap-agents/), which hands out only independent parts and checks what comes back, and /lanes (https://jakobchristensen.com/skills/lanes/): one worktree and branch per session, one integration at a time.

## Standing orders

Copy these into your own rule file and change what does not fit your setup.

1. Give every job the cheapest model that does it well: Haiku for searching and reading, Sonnet at medium effort for building from a clear brief, the top model only for design and coordination.
2. Pick model and effort at the start of a session. A model switch mid-task re-reads the whole conversation without the cache.
3. Name the model before starting a helper agent, and ask before starting more than two.
4. Search yourself first. Send helpers only for the gaps, on the cheapest model, and have them report paths and line numbers instead of summaries.
5. At about 150k tokens of context, write a handoff file and continue in a fresh session.
6. Start each package of a task with several packages in its own fresh session.
7. After a break of more than an hour on a large context, start fresh from a handoff instead of resuming.
8. Compact only during work while the cache is warm, never right after a long pause. Use /rewind to drop a dead end. /clear costs nothing.
9. Never poll. Run long commands in the background, end the turn, and let the notification wake the session.
10. Keep rule files short: an index that is always loaded, topic files read only when the topic comes up.
11. Turn off plugins and MCP servers you do not use, and do not switch them mid-task.
12. Run only the tests that reach the changed files. Send long output to a log file and read the part you need.
13. Check layouts with measured numbers instead of screenshots.
14. Give every parallel session its own worktree and branch, and integrate one branch at a time.
15. Make routine decisions yourself. Every question costs another round trip with the whole context.
16. Check the cache hit rate with /usage, and report costs as estimates, never as billing.

## Forensics

The numbers come from the transcript files Claude Code keeps for every session in ~/.claude/projects: one .jsonl file for the main conversation and one per helper agent. Every answer there carries its token counts: input, cache write, cache read and output. A short script counts each request once, adds the counts per model and weights them by the price ratios in the footnote of Exhibit A. The hook count comes from running the hook's own check over every shell call in the main transcripts from 2026-10-07 to 2026-11-27.

## Unsolved

- I do not know how the weekly limit weighs each kind of token. The units use API price ratios as a stand-in.
- The weight 1.25 for cache writes is the five-minute rate. A one-hour cache write costs more, so the main conversation's share is probably a little too low.
- The 7-day window ends with the session. It is not the subscription's own week.
- This is one session. The order of the suspects is my judgement, not a measurement.
- I have not measured what the same work costs with the standing orders in place.
