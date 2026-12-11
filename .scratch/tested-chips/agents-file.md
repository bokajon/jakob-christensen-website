# Tested chip: AGENTS.md is read only when there is no CLAUDE.md (Case #001)

## Question

Case #001 says: "Claude Code reads AGENTS.md only when there is no CLAUDE.md." Is that right?

## Setup

- Claude Code (version in the CLI at test time), model Haiku (`--model haiku`), Windows 10, Team account (`claude.cmd auth status`).
- Three empty temp folders under `D:\Temp\tested-chips\agents-file`, not git repos: `only_claude` (CLAUDE.md with the word ZEBRA-CLAUDE-4471), `only_agents` (AGENTS.md with MANGO-AGENTS-8823), `both` (both files, each with its own word).
- Command in each folder: `claude -p "What is the secret word from your project instructions? Answer with the word only." --model haiku --output-format json`. 2 runs per folder, 6 runs in total.
- Raw data: `.scratch/tested-chips/agents-file/runs.csv`. Script: `agents-file/run.mjs`.
- A first batch of 6 runs was thrown away: the shell split the prompt into several arguments and Haiku answered "what do you mean?" instead. It cost $0.0125 and is not in the table. After quoting the prompt, all 6 runs answered with a word.

## Results

| Folder | Run 1 | Run 2 | Cost run 1 | Cost run 2 |
|---|---|---|---|---|
| only CLAUDE.md | ZEBRA-CLAUDE-4471 | ZEBRA-CLAUDE-4471 | $0.0023 | $0.0003 |
| only AGENTS.md | MANGO-AGENTS-8823 | MANGO-AGENTS-8823 | $0.0024 | $0.0003 |
| both files | ZEBRA-CLAUDE-4471 | ZEBRA-CLAUDE-4471 | $0.0023 | $0.0003 |

Spent in total: $0.024 (including the discarded batch). Not checked: other Claude Code versions, nested folders, `@AGENTS.md` imports inside CLAUDE.md.

## Verdict

Right: with both files present Claude Code gave only the CLAUDE.md word (2 of 2), and with only AGENTS.md it gave the AGENTS.md word (2 of 2), so the Case #001 sentence needs no wording change.
