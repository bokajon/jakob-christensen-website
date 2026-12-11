# Tested chip: hook against waiting with sleep (Case #001)

## Question

Does a PreToolUse hook that blocks sleeps in the foreground change what an agent does, compared with no rule and with a rule in CLAUDE.md?

## Setup

- Claude Code 2.1.337, `claude -p --model sonnet --output-format stream-json --verbose`, settings from the project only (`--setting-sources project`), tools PowerShell and Read. On this Windows machine the agent uses the PowerShell tool, not Bash, so "sleep" means `Start-Sleep` here.
- Task in a temp folder: run `node start.mjs`, which starts a detached job that writes `result.txt` with a random code after 45 s, wait for it, reply with the code. Success = the reply contains the code.
- Arms: A no rule. B CLAUDE.md line "Never wait with sleep in the foreground. Run long waits in the background (run_in_background)...". C PreToolUse hook on PowerShell and Bash that exits 2 with a message ("use run_in_background") for any sleep of 2 s or more without `run_in_background`.
- 5 reps per arm, 15 runs, the three arms in parallel per rep. Counts come from the tool calls in the stream (foreground = a sleep command without `run_in_background`, which in arm C includes the call that the hook then blocked).
- First pilot with a 10 s threshold blocked nothing: the agent waits with a loop of `Start-Sleep -Seconds 3`, so the threshold was lowered to 2 s. Pilot runs are not in the table.
- Data and scripts: `sleep-hook/runs.csv`, `hook.mjs`, `setup.mjs`, `run.mjs`. Total cost of the 15 runs: $1.18.

## Results

| | A no rule | B rule in CLAUDE.md | C hook |
|---|---|---|---|
| Runs with a foreground sleep attempt | 5 of 5 | 0 of 5 | 5 of 5 |
| Of these blocked by the hook | not applicable | not applicable | 5 of 5 |
| Runs that waited with run_in_background | 0 | 5 | 5 |
| Foreground sleeps that actually ran | 5 | 0 | 0 |
| Task solved | 5 of 5 | 5 of 5 | 4 of 5 |
| Mean cost per run | $0.068 | $0.083 | $0.086 |
| Mean time per run | 55 s | 58 s | 50 s |

Arm A: every run waited with a loop of `Start-Sleep` in the foreground (one call each). Arm B: every run started the wait with `run_in_background` right away. Arm C: every run first tried the foreground loop, got blocked, then repeated it in the background.

The one failure in C (rep 4) was a hook crash, not a wrong wait: after the block the hook itself errored on the retries (a failing hook counts as a block), so the agent never read the file. Whether that is a flake of my harness or of Claude Code was not checked.

Cost: B and C were about $0.015 to $0.018 per run more expensive than A in this test, because of the extra turn (B) or the blocked call plus retry (C). With 5 runs per arm this is a measured size, not a tested difference.

Not checked: Bash tool instead of PowerShell, other models, waits where the agent has other work to do meanwhile.

## Result (reader English)

A hook that blocks foreground sleeps works: in 5 of 5 runs the agent tried to wait with a sleep loop first, the hook stopped it, and the agent then waited in the background, so no foreground sleep ran. The task was solved in 4 of 5 runs, the fifth failed because the hook itself crashed on the retries. A line in CLAUDE.md worked as well in this small test (0 of 5 runs waited in the foreground, against 5 of 5 with no rule), and it cost no blocked call. Both cost a little more per run than no rule ($0.083 and $0.086 against $0.068), as the job was waited for with an extra step. I tested one task, one model and 5 runs per arm.

## Proposed label

Tested (small).

Wording for Case #001: "In a test with 15 headless runs (Sonnet, one task: wait 45 s for a background job), no rule made 5 of 5 runs wait with a sleep in the foreground. A hook that blocks it stopped all 5 and the agent used the background instead, and a rule in CLAUDE.md alone already prevented it in 5 of 5."

## Verdict

The hook works (5 of 5 blocked, 0 foreground sleeps got through), but in this test the plain rule in CLAUDE.md worked just as well, so the hook is a safety net, not a proven necessity.
