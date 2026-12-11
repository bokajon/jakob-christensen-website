# cache-watch: can habit 5 ("Watch the cache hit rate") earn Tested?

Status: **not run**. The test was blocked, no result exists, the label should stay "My preference" for now.

## Question

Habit 5 says to watch the cache hit rate. A watcher only gains something if the causes the page lists as resetting the cache really show up in the numbers `/usage` and the status line script report. So the question is: after each named cause, does the next request show a lower hit rate and more cache write tokens than a request without that cause?

## Setup (planned, not executed)

- Folder `D:\Temp\tested-chips\cache-watch\w` with a one-line CLAUDE.md, Claude Code 2.1.337, `claude -p --model sonnet --output-format json`, one session continued with `--resume <id>` for every step.
- Steps, each one request after the same base conversation: control (nothing changed, twice), switch to `haiku` (cheapest other model), different `--tools` list, a trivial MCP server added, CLAUDE.md edited between two resumes, a pause of 6 minutes with `promptCacheTtl` set to `5m`.
- Measured per step from the JSON `usage`: `cache_read_input_tokens`, `cache_creation_input_tokens`, `input_tokens`, hit rate = reads / (reads + writes + uncached).
- Known limit: every `--resume` starts a new process, so an edited CLAUDE.md is read again. That would not show the "kept" behaviour of an interactive session, so this row could only be reported as headless.
- The status line script receives `prompt_cache` only in an interactive session, so `-p` cannot check it. That part needs a live session and stays "not checked".
- Budget: about 10 requests on Sonnet or Haiku, estimated well under 1 dollar of the 3 dollar cap.

## What happened

The very first request (`claude -p --model sonnet`, new session) returned `api_error_status 429`, `usage_limit_reached`: "You've hit your 5-hour limit, resets 4:40pm (Europe/Vienna), out of usage credits". No tokens were counted, no dollars spent. No API key is set in this environment, only the subscription, so there was no other way to run. Eight sessions ran in parallel, which probably used the window up.

## Results table

| Step | Hit rate (% of input tokens) | Cache write tokens | Cache read tokens |
| --- | --- | --- | --- |
| all | not run | not run | not run |

`runs.csv` was not created because no run produced numbers.

## Result paragraph (draft, only valid if the runs happen)

Not available. I could not run the test because my plan's usage limit was reached before the first request. Nothing on this page was measured for the cache hit rate habit.

## Even with a run: does it cover the habit?

Partly. A run would show that a model switch or a break lowers the number a watcher sees. It would not show that watching changes what a person does, or that a person ends up cheaper. That second part is the habit itself, and a cheap controlled test cannot cover it. So even a clean run would at best support "the signal is real", which fits a narrower rule sentence, not the claim that watching pays off.

## Proposed label and Why

Label: **My preference** (unchanged).

Why: I planned a test of whether the named causes show up in the hit rate, but my plan's usage limit was reached before the first request, so nothing was measured. Even a clean result would show only that the signal exists, not that watching it saves usage.

## To run later (after the limit resets, about 16:40 Vienna time)

Repeat the setup above in a fresh session of this task. Keep the cap at 3 dollars.
