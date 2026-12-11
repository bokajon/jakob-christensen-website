# Tested chip: compact while the cache is warm (Case #001, habit 3)

## Question

What does a compaction cost with a warm cache, compared with a cold one? Habit 3 of Case #001 says to compact while the cache is still valid. This test checks whether that saves money.

## Setup

- Model: Claude Sonnet 5.5, headless (`claude -p --model sonnet --output-format json`), logged in with the Team plan. Claude Code 2.1.337, default settings.
- Each session lived in its own folder with four generated JavaScript files of about 32 KB each, unique per session so that no session could reuse another one's cache. A session read one file per request ("Read modN.js fully, then reply only ok") until the context held about 99k tokens.
- Compaction: `--resume <session id>` with the prompt `/compact`. This works headless. The JSON result of that call reports zero tokens, so the token counts come from the `cost-state` entries in the session transcript, taken before and after each request.
- Warm group (3 sessions): `/compact` started within 10 seconds of the last request. The cache lifetime of the main conversation was one hour, shown by `ephemeral_1h_input_tokens` in the usage of every request.
- Cold group (2 sessions): `/compact` started 68.6 and 68.7 minutes after the last request, so the one-hour cache had expired. A background job did the waiting.
- After each compaction, one more request ("Reply with only the word ready.") measured the first request after it.
- Deviations: the cold group has 2 sessions, not 3, because a third would have pushed the spend over the 4 dollar cap. Warm session 1 was built in a first run whose follow-up request used a tool, so only its compaction is counted. The two cold compactions first failed because the app restarted during the wait, and I started them again by hand, which is why the wait is 69 and not 62 minutes. Every request ran with the Read tool only. I did not test the 5-minute cache.
- Spend: about 3.2 dollars for everything, including two aborted sessions and test calls.

## Results

Per request, from `compact/runs.csv`. Tokens are the tokens of that one request. Cost is in US dollars.

| Request | Group | Sessions | Uncached input (tokens) | Cache write (tokens) | Cache read (tokens) | Output (tokens) | Cost per request (USD) |
|---|---|---|---|---|---|---|---|
| Compaction | warm | 3 | 21,545 | 75-77 | 79,409-79,503 | 1,377-1,857 | 0.065-0.070 (mean 0.067) |
| Compaction | cold | 2 | 91,870 and 95,018 | 1,975 | 7,180 | 1,359 and 1,360 | 0.203 and 0.209 (mean 0.206) |
| Next request after it | warm | 2 | 2 | 12,296 and 12,570 | 9,156 | 4 | 0.050 and 0.051 (mean 0.051) |
| Next request after it | cold | 2 | 2 | 14,514 and 14,530 | 7,180 | 4 | 0.059 and 0.059 (mean 0.059) |
| Compaction plus next request | warm | 2 | | | | | mean 0.118 |
| Compaction plus next request | cold | 2 | | | | | mean 0.265 |

The context before the compaction was about 99,000 tokens (99,131 in the one session where Claude Code printed it).

## Result

A compaction after the cache had expired cost about three times as much as one right after the last request: 0.21 dollars against 0.07 dollars, for a context of about 99,000 tokens. The reason is visible in the token columns. With a warm cache the compaction read 79,000 tokens from the cache and billed only 21,500 tokens as ordinary input. With a cold cache it billed 92,000 to 95,000 tokens as ordinary input and read only 7,200 tokens, the part of the prompt that other sessions had kept warm. The first request after the compaction was also a little dearer in the cold group, 0.059 against 0.051 dollars, because it had to write more new cache. Taken together, compaction plus the next request cost 0.27 dollars when cold and 0.12 dollars when warm, so waiting cost about 0.15 dollars per compaction at this size. The ranges of the two groups do not overlap, but the cold group has only 2 sessions, and I measured one context size and one model.

## Proposed label

Tested.

Why: I ran a controlled test that covers this rule. Compacting while the cache was still valid cost about a third of compacting after it had expired (0.07 against 0.21 dollars at 99,000 tokens of context), in 3 warm and 2 cold sessions.
