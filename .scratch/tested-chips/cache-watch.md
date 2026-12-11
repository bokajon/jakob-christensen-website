# cache-watch: does the cache hit rate show the causes the page lists?

Status: run on 2026-12-11 (Team plan, Claude Code 2.1.337). Result: **partly yes**, and the habit itself is not covered. The label stays **My preference**. The causes table gets its own sentence of evidence.

## Question

Habit 5 says to watch the cache hit rate. A watcher only gains something if the named causes of a cache reset show up in that number. So: after each cause, does the next request have a lower hit rate and more cache write tokens than a request without it?

## Setup

- Folder `D:\Temp\tested-chips\cache-watch\w`, a one-line CLAUDE.md, `claude -p --model sonnet --output-format json`. One session, continued step by step with `--resume`, one request per step ("Repeat the word again."), so each step's `usage` is one request.
- Hit rate = cache read tokens / (read + write + uncached tokens), from the JSON `usage` of that step.
- Two runs. Run 1 started on cold caches, but only its first steps were valid (a flag swallowed the prompt in the later ones). Run 2 repeated everything with the same prefix, so the Sonnet and Haiku caches were still warm from run 1. That makes run 2 a clean test for causes that need a warm cache to start with, and a bad test for the model switch (see below).
- Causes: model switch (Sonnet to Haiku and back), a different tool list (`--tools=Read,Bash`), an added MCP server (`--mcp-config`, one dummy tool), CLAUDE.md edited between two resumes, a pause of 400 s (with the default lifetime, and again with `promptCacheTtl` set to `5m`).
- Cost: about 1.1 dollars in total, the cap was 3 dollars. Files: `cache-watch/runs.csv`, scripts `run.sh`, `run_break.sh` and `mcp.js` next to it.

## Results (hit rate in % of input tokens, tokens counted per request)

| Step | Hit rate (%) | Tokens read from cache | Tokens written to cache | Shown by the hit rate? |
| --- | --- | --- | --- | --- |
| Control, nothing changed (run 2, 6 requests) | 99.3 to 100.0 | about 20,000 to 32,000 | 0 to 64 | baseline |
| Switch to Haiku, run 1 (cold start) | 35.7 | 7,180 | 12,934 | yes, large drop |
| Switch to Haiku, run 2 (cache warm from run 1) | 99.3 | 20,013 | 141 | no, see below |
| Back to Sonnet | 98.2 to 98.3 | 19,973 to 20,013 | 342 to 373 | no, the Sonnet cache was still there |
| Different tool list (Read, Bash only) | 65.5 | 20,355 | 10,710 | yes, large drop |
| MCP server added (default tool loading) | 97.6 | 31,065 | 754 | barely, 2 percentage points of hit rate |
| CLAUDE.md edited between resumes | 99.4 | 31,860 | 179 | no |
| Pause of 400 s, default lifetime | 99.6 | 32,085 | 138 | no |
| Pause of 400 s, `promptCacheTtl` 5m | 99.9 | 32,223 | 46 | no |

The status line script and the `/usage` cache line are **not checked**: headless `-p` runs hand no `prompt_cache` object to a status line and have no `/usage`. Only the JSON numbers above were measured.

## Result paragraph (reader English)

I ran about 30 requests in a small scripted session on Sonnet 5.5 to see whether the causes my table lists as cache resets show up in the hit rate. Two of them did clearly. Switching the model made the next request write 12,934 tokens and read only 7,180, a hit rate of 36 % against 99 % to 100 % for requests where nothing changed. Giving the agent a different tool list made the next request write 10,710 tokens, a hit rate of 66 %. Adding an MCP server lowered the hit rate only from about 100 % to 98 %, which matches the table saying it keeps the cache. Editing CLAUDE.md between two resumes and a pause of 400 seconds changed nothing visible, but both are weak tests. A resumed headless request reads the rules file again, so it says nothing about an edit inside a running session, and 400 seconds is far below the one-hour lifetime of a subscription cache. A second run of the model switch hit a Haiku cache that the first run had already written, so it showed no drop, which is a reminder that the hit rate only shows what happened to the cache since it was last written. All of this is one machine, one short conversation of about 20,000 tokens and one run per cause, so read it as a check that the signal exists, not as proof that watching it saves usage. I did not test that.

## Does it cover the habit?

It covers the first half: the number moves when a model or tool change resets the cache. It does not cover the habit, which says that a person who watches the number ends up paying less. That needs people changing their behaviour on seeing it, and a scripted test cannot do that. The break test did not reproduce a miss within 400 seconds, and a real one needs a pause over one hour. The status line script was not run live.

## Proposed label and Why

Label: **My preference** (unchanged). Add the evidence to the section "What resets the cache" rather than to the habit.

Why: I ran a controlled test and the hit rate fell to 36 % after a model switch and to 66 % after a tool change, so the signal is real, but the test did not measure whether watching the number saves anything, so it does not cover the habit itself.

## Suggested edit for the page (not made, `public/` untouched)

In the table rows "Switch model" and "Connect or remove an MCP server": add "Measured on 2026-12-11: hit rate of the next request 36 % after a model switch, 66 % after changing the tool list, 98 % after adding an MCP server (one short test session)."
