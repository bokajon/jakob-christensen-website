# Tested chip: Switch off unused MCP servers (habit 4, Case #001)

## Question

Do MCP servers that are configured but never used make a Claude Code request bigger today, and does the answer change when Claude Code defers MCP tool definitions (tool search)?

## Setup

- Claude Code 2.1.337, model Haiku (`--model haiku`), Windows 10, Node 24.19.0. The CLI was logged in with a Team account.
- Command: `claude -p "say ok" --output-format json --strict-mcp-config --mcp-config <file>`, run from an empty folder so no project files or CLAUDE.md add context. The prompt never touches an MCP tool.
- Three groups: no servers, 3 servers (memory, filesystem, sequential-thinking), 8 servers. The 8 are those 3 plus the everything server and a second copy of each of the four under another name. The copies make the count 8 and add the same tool definitions again, so this group is not 8 different tool sets. All servers are the official reference servers, installed locally, no accounts, no secrets.
- Second factor: tool search at its default (on) versus `ENABLE_TOOL_SEARCH=false`.
- 5 runs per cell, 30 runs in total, groups alternating inside each repetition. The size of a request is the sum of the three input counters in the JSON (`input_tokens` + `cache_creation_input_tokens` + `cache_read_input_tokens`) of the one request each run makes.
- Raw data: `.scratch/tested-chips/mcp/runs.csv`. Scripts: `mcp/gen.mjs` (configs), `mcp/run.mjs` (runs).

## Results

Size of the first request, in tokens. The five runs of each cell gave the identical number, so there is no spread to report.

| Group | Tool search on (default) | Extra tokens vs. no servers | Tool search off | Extra tokens vs. no servers |
|---|---|---|---|---|
| No servers | 17,777 tokens | 0 | 35,464 tokens | 0 |
| 3 servers | 18,185 tokens | +408 tokens (+2 %) | 44,978 tokens | +9,514 tokens (+27 %) |
| 8 servers | 22,185 tokens | +4,408 tokens (+25 %) | 67,183 tokens | +31,719 tokens (+89 %) |

Cost per run in US dollars. Run 1 of each cell is shown separately because it had to write the prompt cache. Runs 2 to 5 read it from the cache, so I give their median.

| Group | On, run 1 | On, median of runs 2-5 | Off, run 1 | Off, median of runs 2-5 |
|---|---|---|---|---|
| No servers | $0.0003 | $0.0003 | $0.0072 | $0.0004 |
| 3 servers | $0.0015 | $0.0003 | $0.0091 | $0.0006 |
| 8 servers | $0.0023 | $0.0003 | $0.0135 | $0.0008 |

Spent in total: $0.045. One caveat: the tool-search-off numbers also mean that without deferral Claude Code puts the full definition of every tool into each request.

## Result (reader English)

Unused MCP servers do make each request bigger, but with tool search at its default the effect is small. With 3 servers the first request grew by 408 tokens (2 %) compared with no servers, and with 8 servers by 4,408 tokens (25 %). When I switched tool search off, the same servers added 9,514 tokens with 3 servers and 31,719 tokens with 8 servers, which is more than the whole request without servers (35,464 tokens) in the 8 server case. Almost all of that cost sits in the cache after the first request, so in dollars the difference was tiny: a cache-reading request cost between $0.0003 and $0.0008. The first request with a new server set was the expensive one, $0.0003 without servers against $0.0023 with 8 servers (tool search on). The 8 server group repeats 4 tool sets twice, so a real set of 8 different servers could be smaller or larger. I tested one small model and one empty prompt, so treat the numbers as sizes of the overhead, not as a typical bill.

## Proposed label

Tested.

The habit is confirmed in direction but weaker than its wording suggests: with tool search on, 3 idle servers cost 408 tokens, 8 cost 4,408 tokens.

## Proposed "Why:" sentence

Why: I measured it in 30 headless runs (Claude Code 2.1.337, Haiku). With tool search on, 3 unused servers added 408 tokens (2 %) and 8 added 4,408 tokens (25 %) to the first request, and with tool search off they added 9,514 and 31,719 tokens.
