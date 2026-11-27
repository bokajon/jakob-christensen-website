# Case #001: A Study in Tokens

Where one agent session's usage went, and the rules that came out of it.

Jakob Christensen, 2026-11-27. Online: https://jakobchristensen.com/case-files/a-study-in-tokens/

- Date: 2026-11-27, Jakob Christensen
- Session: one Claude Code session, one of my projects
- Share of my weekly usage: 32.4 % in the 7 days up to its end, by my estimate at API list prices
- Skills: /cheap-agents, /fresh, /lanes, /measure-ui

## Summary

The session did what it was told for 29 hours. By my estimate it accounted for 32.4 % of my usage in the seven days ending with it.

I build games and tools with Claude Code and often run several sessions at once. In November one session coordinated a chain of building packages and started 91 helper agents along the way. Afterwards I went through its transcript files to see where the usage went.

The numbers come from those local files. They are estimates: I price the token counts at the API list price of each model ($326 of $1,007 in that window), which is not how the subscription bills.

## Four terms

- Context: everything the model is sent with a request, which is the whole conversation so far plus the rules and tools loaded at the start.
- Cache write: the first time a stretch of context is stored in the prompt cache. It costs more than plain input.
- Cache read: a later request finds the same stretch in the cache. It costs a small fraction of plain input.
- Helper agent: a subagent that the main session starts for one part of the task. It has its own context.

## The numbers

```
source    local Claude Code transcripts (.jsonl), measured 2026-11-27
scene     one of my projects, 2026-11-20 14:41 to 2026-11-21 20:05 UTC (29.4 h)

requests in the main conversation       855
context per request, median         132,233 tokens
context per request, max            167,355 tokens
helper agents started                    91

estimated cost at API list prices*   $326.47
  main conversation (Opus 5.5)          16.8 %
  helper agents on Sonnet 5.5           47.2 %
  helper agents on Opus 5.5             36.0 %
  helper agents on Haiku 5.5           < 0.1 %
  all helper agents together            83.2 %

  reading the cache                     41.6 %
  writing the cache                     35.1 %
  output                                23.3 %
  plain input                            0.0 %

cache-write tokens, 1 hour             2,476,049
cache-write tokens, 5 minutes         30,026,256

share of my estimated cost in the 7 days up to the session's end
  $326.47 of $1,007.36                  32.4 %

* API list prices per model from the pricing page, 5-minute and 1-hour
  cache writes counted separately, read 2026-11-27
```

What the numbers say: output was 23 % of the estimated cost, so writing answers is not free. But more than three quarters went into carrying the conversation: 41.6 % reading the cache and 35.1 % writing it. The cache is a discount, not a loss. Every request sends the whole conversation again, and without the cache that would cost more. The cost grows with the number of requests times the context size.

The helper agents were 83 % of the estimated cost, and the helpers on Opus alone were 36 %.

## Seven causes

The order of the causes is my judgement. I have not measured what the fixes save.

### 1. Every job on the biggest model

What happens: every job runs on the biggest model, including searching, reading files and checking logs.
How to spot it: the top model shows up on work a small model does just as well. In the numbers above, helper agents on Opus were 36.0 % of the estimated cost.
What helps: /cheap-agents (https://jakobchristensen.com/skills/cheap-agents/). Haiku for searching and reading, Sonnet at medium effort for building from a clear brief, the top model only for design and coordination.

### 2. Long sessions

What happens: the session keeps going long after the task has changed, so every request carries the whole old history.
How to spot it: a median context above 100k tokens (my rule of thumb, not a documented limit). Here it was 132k, on 855 requests.
What helps: /fresh (https://jakobchristensen.com/skills/fresh/). At about 150k tokens, or at a natural break, it writes a handoff file and the next part starts in a new session.

### 3. Resuming after a pause

What happens: you step away, come back, and the next request has to write the whole context into the cache again. On a Claude subscription within plan usage, Claude Code keeps the main conversation's cache for one hour. Helper agents, workflows, forks and compaction get five minutes, except server-controlled helper requests, which get one hour. With usage credits the main conversation drops to five minutes too. After a model switch the next request reads the whole conversation without cache hits. Changing only the effort keeps the cache on the 5.5 models.
How to spot it: /usage shows a "Prompt cache (main)" line with the hit ratio and misses. It exists from v2.1.251 and covers the main conversation only.
What helps: /fresh after a long pause on a large context, and the model picked at the start of a session. The docs recommend compacting at natural breaks: /compact is cheap while the cache is warm and runs uncached after the cache lifetime, most expensively when you resume an old session. /rewind drops a dead end. /clear starts an empty conversation.
Source: https://code.claude.com/docs/en/prompt-caching (read 2026-11-27).

### 4. Waiting by polling

What happens: the agent waits for a build or another session with sleep and a status check, again and again. Every check is a new request that re-reads the whole context.
How to spot it: sleep in foreground shell commands, turns that only say "still waiting".
What helps: a rule for your agent. Long commands run in the background, the agent ends its turn, and the notification wakes it. I enforce this with a small hook that blocks foreground loops with a sleep in them and single sleeps over five seconds. Across seven weeks of my transcripts the hook's own check would have blocked 1,194 of 75,680 shell calls. I did not review those calls one by one, and some hits were probably harmless.

### 5. Rules and memory loaded every time

What happens: text that is loaded at the start of every session and rides along in every request. Always loaded: CLAUDE.md and CLAUDE.local.md in the folders above your working folder, rules without a paths frontmatter, and the first 200 lines or 25 KB of MEMORY.md. Loaded only when needed: CLAUDE.md files in subfolders, rules with a path, memory topic files. MCP tools are deferred by default (tool search), so switching a server on or off mid-session does not disturb the cache. With preloaded tools it does. Plugin skills, commands, agents and hooks never invalidate the cache.
How to spot it: count the lines and kilobytes of the files that are always loaded. Every line is sent with every request.
What helps: a rule for your agent. Rule files stay short: a small index that is always loaded, and topic files read only when the topic comes up. MCP servers you do not use stay off.
Source: https://code.claude.com/docs/en/memory and the prompt caching page above (read 2026-11-27).

### 6. Screenshots instead of measurements

What happens: the agent checks a page with one screenshot after another. Images are large. When the image or PDF limit is exceeded, Claude Code removes a batch of the oldest images, and the next request processes everything again from the earliest of those messages.
How to spot it: a layout check that is a row of screenshots.
What helps: /measure-ui (https://jakobchristensen.com/skills/measure-ui/). Sizes and positions as numbers from the running page while iterating, one screenshot at the end as proof.

### 7. Too many helper agents at once

What happens: many helper agents or sessions at once. Each one carries its own context. Parallel sessions in one repository can break each other's work, and repairing that costs more requests.
How to spot it: more helper agents than independent parts of the task; sessions fixing each other's merges. Here, 91 helper agents accounted for 83 % of the estimated cost. That 91 was too many is my hypothesis; I have not tested it.
What helps: /cheap-agents (https://jakobchristensen.com/skills/cheap-agents/), which hands out only independent parts and checks what comes back, and /lanes (https://jakobchristensen.com/skills/lanes/): one worktree and branch per session, one integration at a time.

## Rules to copy

Two lists. The first is for your agent: copy it into your own rule file and change what does not fit your setup. The second is for you. Thresholds such as 150k tokens are my own numbers, not documented limits.

### For your agent's rule file

1. Give every job the cheapest model that does it well: Haiku for searching and reading, Sonnet at medium effort for building from a clear brief, the top model only for design and coordination.
2. Name the model before starting a helper agent. Before starting more than two, tell me the count, the model and why, and ask: this is the one routine question I want.
3. Search yourself first. Send helper agents only for the gaps, on the cheapest model, and have them report paths and line numbers instead of summaries.
4. At about 150k tokens of context (my threshold), write a handoff file and continue in a fresh session.
5. Never poll. Run long commands in the background, end the turn, and let the notification wake the session where your setup wakes the session when a background command ends.
6. While working, run only the tests that reach the changed files, and the full check before the merge. Send long output to a log file and read the part you need.
7. While iterating, check layouts with measured numbers. Take one screenshot at the end.
8. Give every parallel session its own worktree and branch, and integrate one branch at a time.
9. Decide routine matters yourself and report. Ask only when the choice is a matter of taste, cannot be undone, touches work that is not yours, or is the helper-agent question in rule 2. Waiting for something that resolves on its own is never a question.

### For you

1. Pick model and effort at the start of a session. After a model switch the next request reads the whole conversation without cache hits. Changing only the effort keeps the cache on the 5.5 models.
2. Start each package of a task with several packages in its own fresh session (my rule).
3. After a break longer than the cache lifetime on a large context, start fresh from a handoff instead of resuming. The lifetime is one hour for the main conversation within plan usage, five minutes with usage credits. What counts as large is my call.
4. Compact at natural breaks while the cache is warm, never right after a long pause. Use /rewind to drop a dead end. /clear starts an empty conversation.
5. Keep rule files short: an index that is always loaded, topic files read only when the topic comes up.
6. Turn off MCP servers you do not use. With tool search, which is the default, switching them mid-session does not hurt the cache. With preloaded tools it does.
7. Check the cache hit rate with /usage (v2.1.251 or later, main conversation only), and report costs as estimates, never as billing.

## How I measured

The numbers come from the transcript files Claude Code keeps for every session in ~/.claude/projects: one .jsonl file for the main conversation and one per helper agent. Every answer there carries its token counts: input, cache write (split into 5-minute and 1-hour), cache read and output.

A short script counts each request once, adds the counts per model and prices each model at its API list price from the pricing page (read 2026-11-27). The split of cache writes is measured, not assumed. The hook count comes from running the hook's own check over every shell call in the main transcripts from 2026-10-07 to 2026-11-27.

## Open questions

- I do not know how the weekly limit weighs each kind of token. The 32.4 % is a ratio of two estimates at API list prices, not a reading of the limit.
- The 7-day window ends with the session. It is not the subscription's own week.
- This is one session.
- I did not check the 1,194 hook hits one by one.
- I have not measured what the same work costs with the rules in place.
