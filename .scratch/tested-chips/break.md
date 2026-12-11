# Tested chip: "After a long break, start fresh" (Case #001, habit 2)

## Question

After a break longer than the cache lifetime, what does the first request cost when the old long session continues, compared with a fresh session that starts from a short handoff?

## Setup

- Headless Claude Code 2.1.337, `claude -p --model sonnet --output-format json` (Sonnet 5.5, team plan), in a throwaway repo of 12 JavaScript files of about 11 KB each (`D:\Temp\tested-chips\break\repo`, generator and runner scripts in `break/`).
- Build: each session read all 12 files with the Read tool in one request chain. That left a context of about 86k tokens (77k cache write plus 9k cache read on the later request, including about 9k of base system prompt).
- Cache lifetime: the JSON reported the whole write as `ephemeral_1h`, so the lifetime was 1 hour, not 5 minutes. The runner waited 65 minutes in a background job. The resumed requests then started 72.8, 73.2 and 73.2 minutes after the build ended.
- Follow-up question, asked once per session: "Without using any tools: what are the access codes of modules 3, 7 and 11?" The answer counts as correct only if a script finds all three codes.
- Conditions: (a) resume the old session after expiry, (b) fresh session whose first message holds a handoff of 12 lines (module number and code) plus the question, (c) control: resume the old session 3.1 minutes after the build, before expiry.
- 3 repetitions of (a) and (b), 1 control. Every run used its own session.

## Results (first request after the break)

| Condition | Idle time (minutes) | Cache write (tokens) | Cache read (tokens) | Uncached input (tokens) | Cost per request (USD) | Correct |
|---|---|---|---|---|---|---|
| Control: resume before expiry (1 run) | 3.1 | 72 | 84,199 | 4 | 0.32 | yes |
| Resume after expiry, rep 1 | 72.8 | 77,479 | 9,153 | 2 | 0.63 | yes |
| Resume after expiry, rep 2 | 73.2 | 77,457 | 9,153 | 2 | 0.63 | yes |
| Resume after expiry, rep 3 | 73.2 | 76,783 | 9,153 | 2 | 0.62 | yes |
| Fresh with handoff, rep 1 | - | 11,044 | 9,153 | 2 | 0.045 | yes |
| Fresh with handoff, rep 2 | - | 11,044 | 9,153 | 2 | 0.045 | yes |
| Fresh with handoff, rep 3 | - | 0 | 20,197 | 2 | 0.002 | yes |

Raw numbers: `break/runs.csv`. Spend of this test: about 3.9 USD including two small pilot calls (0.31 USD).

## Result

After more than an hour the old session had to write about 77,000 tokens into the cache again, and the first request cost 0.62-0.63 USD. The same request 3 minutes after the build cost 0.32 USD, because 84,000 tokens came from the cache. A fresh session with a 12-line handoff cost 0.045 USD at most, which is about 14 times less than resuming. Rep 3 of the fresh session cost only 0.002 USD because the base prompt was still cached by then. All 7 answers were correct, so this test shows a cost difference and no quality difference.

## Limits

- One question, a pure lookup of facts the handoff could hold. A task that needs the details of the old conversation was not tested.
- The handoff was written by a script. Writing a real one costs a request, and it was not counted.
- The 1-hour lifetime applied to this account. With a 5-minute lifetime, the same break would be reached much sooner.
- Fresh reps 1 and 2 ran in parallel and wrote the base prompt (11k tokens) once each, rep 3 found it cached.
- A first batch of the 6 post-break requests failed on the API side at 14:16 (no tokens billed, `runs_failed_attempt.csv` in the scratch folder of the run). They were rerun once at 14:25, which is why the idle times are 73 minutes.

## Proposed label

Tested.

Why: I ran a controlled test that covers this rule. After a break of 73 minutes, continuing the 86k-token session cost 0.63 USD for the first request, compared with 0.32 USD before the cache expired and 0.045 USD for a fresh session with a handoff, and all answers were correct.
