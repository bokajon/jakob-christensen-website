# Rules to reduce Claude Code usage

With one long measured session as an example.

2026-11-27 · Jakob Christensen · Online: https://jakobchristensen.com/case-files/a-study-in-tokens/

Claude Code eats a subscription limit fast, and most of it goes to a handful of habits. Below: the rules I use against it, then why each one works, with numbers from one session of mine (29.4 hours, 91 helper agents, an estimated third of everything I used that week).

**Usage grows with requests times context size**, since every request resends the whole conversation.

## Rules

Two groups: the first is written for your coding agent, so paste it into its rule file (CLAUDE.md, or AGENTS.md for Codex). The second is things only you can do, so no agent can follow them for you.

### Rules for your agent (paste into CLAUDE.md or AGENTS.md)

1. When you start a helper agent, set its model explicitly: Haiku for search and reading, Sonnet at medium effort for building from a clear brief, the top model only for design and coordination. Say the model and the number of helpers before starting them: each helper has its own context.
2. Search first. Use helpers only for the gaps, and have them report paths and line numbers.
3. When I tell you the context is large (about 150k tokens, shown by /context or the status line), or when a long task reaches a natural break, write a handoff file (a short summary of the state) and suggest continuing in a fresh session.
4. Never poll. Run long commands in the background, end the turn, and let the notification wake the session (Claude Code wakes the session when a background command finishes).
5. Run only the tests that cover the changed files (for example `vitest related`), and the project's full test and lint run before merging. Write long output to a log file and read only the relevant lines (grep), not the whole file.
6. When working on a web page's layout, check it with measured element sizes and positions (for example getBoundingClientRect) and take one screenshot at the end.
7. If you run several sessions on one repository at the same time, give each its own worktree and branch (`claude --worktree <name>`), and merge one branch at a time into the main branch.

### Habits for you (an agent cannot do these)

1. Pick model and effort at the start. A model switch loses the cache. An effort change does not on Opus 5.5, Sonnet 5.5 and Haiku 5.5.
2. Give each package of a multi-package task its own fresh session.
3. After a break longer than the cache lifetime (see fix 3) on a large context, start fresh from a handoff file. What counts as large is your call.
4. Compact (summarise the conversation) at natural breaks while the cache is warm, never right after a long pause. Use /rewind to drop a dead end, /clear for an empty conversation.
5. Keep always-loaded rule files short: an index that is always loaded, topic files read when the topic comes up.
6. Turn off unused MCP servers (connections to external tools; see fix 5).
7. Check the cache hit rate with /usage (Claude Code v2.1.251 or later, main conversation only).

## What people assume

| Assumption | Documented or measured |
| --- | --- |
| Helper agents save usage. | Each helper has its own context. In my session, 91 helpers made 83 % of the usage. |
| /compact always saves. | It reads the whole conversation: cheap while the cache is warm, full price once it expired. |
| Changing effort costs the cache. | Not on Opus 5.5, Sonnet 5.5 and Haiku 5.5. A model switch does. |
| More rules make a better agent. | Every line of an always-loaded file is sent with every request. |

## Where that session's usage went

By who: helpers on Sonnet (73) 47.2 %, helpers on Opus (15) 36.0 %, main conversation (Opus) 16.8 %, helpers on Haiku (3) < 0.1 %.

By token type: cache reads 41.6 %, cache writes 35.1 %, output 23.3 %, input 0.0 %.

Estimated at API list prices, not what the subscription counted.

## Why the rules work

### 1. Use the smallest model that does the job.

Every helper runs on its own model with its own context. Helpers on Opus took 36 % of my session; I did not check how much of that was searching a smaller model could do.

Skill: /cheap-agents (https://jakobchristensen.com/skills/cheap-agents/) decides whether a helper is worth starting and picks the cheapest model that does its job.

### 2. Start fresh before a session gets long.

Each request costs more the longer the conversation is. Half of all requests send over 100k tokens; my session's median was 132k.

Skill: /fresh (https://jakobchristensen.com/skills/fresh/) notices a long session, writes a handoff file and moves the work to a new session. Four of its summary rules come from Matt Pocock's /handoff (https://www.aihero.dev/skills-handoff).

### 3. Don't come back to a cold cache.

On a subscription the main cache lasts one hour; helpers and compaction get five minutes. After a longer pause the whole context is written again, at the higher write price.

Skill: /fresh (https://jakobchristensen.com/skills/fresh/) also resumes work from a handoff file after a long pause.

### 4. Never poll.

Each "is it done yet?" is a new request with the whole conversation. Over seven weeks a hook of mine would have blocked 1,194 of my 75,680 shell commands (1.6 %), some probably harmless.

### 5. Load less into every request.

Every line of an always-loaded file goes out with every request: CLAUDE.md here and in the folders above, rule files without a paths filter, the first 200 lines or 25 KB of MEMORY.md. Codex caps its AGENTS.md chain at 32 KiB; Antigravity at 24,000 bytes per rule file and 20,000 tokens for all always-on rules.

### 6. Measure layouts instead of screenshotting them.

Images are large, and once too many pile up Claude Code drops the oldest and reprocesses the rest without cache.

Skill: /measure-ui (https://jakobchristensen.com/skills/measure-ui/) checks a page's layout with measured element sizes and positions instead of screenshots.

### 7. Fewer parallel agents, each in its own lane.

91 helpers made 83 % of my session; I did not test whether fewer would have done. Parallel sessions in one repository also break each other's work, and repairs cost requests.

Skills: /lanes (https://jakobchristensen.com/skills/lanes/) gives each parallel session its own worktree and branch; /cheap-agents (https://jakobchristensen.com/skills/cheap-agents/) keeps the number and size of helpers down.

Sorted by how much I think each one matters, not by measurement.

## Settings most people miss

| Setting | What it does |
| --- | --- |
| Cache lifetime | `promptCacheTtl` (main conversation) and `subagentPromptCacheTtl` (everything else), each `5m` or `1h`, Claude Code v2.1.242 or later. |
| Silent drop to 5 min | Once usage credits are drawn, the main conversation drops to 5 minutes unless `promptCacheTtl` is `"1h"`. |
| Cache breakers that look free | Switching fast mode, enabling or disabling a plugin, denying a whole tool, updating Claude Code. |
| /usage | Breaks usage down by skills, subagents, plugins and MCP servers. |
| Idle usage | Messages from other sessions (`crossSessionInbound` set to `"hold"`) and goal check-ins (at most 3 per goal). |
| Agent teams | In plan mode they use about 7x the tokens. |

### Cache countdown in your status line

Claude Code (v2.1.251 or later) passes a `prompt_cache` object to your status line command. `expires_at` says when the cache goes cold, in epoch seconds. Save this as `~/.claude/cache_status.py`:

```python
import json, sys, time
c = json.load(sys.stdin).get("prompt_cache") or {}
exp = c.get("expires_at")
if not c:
    print("cache: -")
elif not c.get("warm") or not exp:
    print("cache: COLD")
else:
    left = max(0, int(exp - time.time()))
    print(f"cache: {left // 60}m {left % 60:02d}s ({c.get('ttl')})")
```

and add to `~/.claude/settings.json`:

```json
"statusLine": {
  "type": "command",
  "command": "python ~/.claude/cache_status.py",
  "refreshInterval": 1
}
```

`refreshInterval: 1` re-runs it every second so the countdown ticks; without it the line still updates on events and when the cache reaches `expires_at`. On Windows use forward slashes in the command path. Source: https://code.claude.com/docs/en/statusline. I tested the script on sample inputs, not inside a live status line.

## How I measured

### Summary

- Of all my Claude Code usage in the 7 days before this session ended, the session alone made up an estimated 32.4 %. Each token is counted at what it would cost through the paid API (the API list price per model).
- Helper agents: 83 % of the session's estimated usage (Sonnet 47 %, Opus 36 %).
- Cache reads and writes: 77 % of the usage, output 23 %.

### Measurements

| Item | Value |
| --- | --- |
| Duration | 29.4 h, first to last message, pauses included |
| Main-conversation requests | 855 |
| Context per request (main conversation) | median 132k, max 167k tokens |
| Helper agents | 91 (Sonnet 73, Opus 15, Haiku 3) |
| Usage share by component | main conversation (Opus) 16.8 %, helpers Sonnet 47.2 %, helpers Opus 36.0 %, helpers Haiku < 0.1 % |
| Usage share by token type | cache read 41.6 %, cache write 35.1 %, output 23.3 %, input 0.0 % |

The session ran from 2026-11-20 14:41 to 2026-11-21 20:05 UTC. All numbers are estimated from its local transcripts (the .jsonl files Claude Code stores under ~/.claude/projects, one per conversation and per helper agent). Each token is counted at its API list price per model; shares are not amounts paid. Claude Code writes some requests into the transcript more than once; each was counted only once. Writing to the cache costs more when the cache is kept for one hour than for five minutes; I priced each write by the kind the transcript records. Input is 0.0 % because nearly all input was served from or written to the cache.

The 100k and 150k token marks are working values, not documented limits: 100k is my rule of thumb for "long", 150k the point to switch.

### Notes

- Polling: the hook is a small script Claude Code runs before each shell command; it is not published. It blocks waiting loops and single waits over five seconds. It ran over my transcripts from 2026-10-07 to 2026-11-27; I did not review its hits one by one. Signs of polling are foreground sleep loops and turns that only say "still waiting". Not measured in this session.
- Loaded only when needed: CLAUDE.md files in subfolders, rule files with a `paths` filter, memory topic files. MCP tools (tools from external connectors) are by default loaded only when a task needs them, so toggling a server mid-session keeps the cache; with preloaded tools it does not. Plugin skills, commands, agents and hooks never invalidate the cache. CLAUDE.md files are instruction files Claude Code loads at the start of every session; MEMORY.md is the index of the memory folder.
- A model switch means no cache hits on the next request. /rewind drops a dead end, /clear empties the conversation.
- The /usage line "Prompt cache (main)" shows cache misses, in Claude Code v2.1.251 or later. /usage covers the main conversation only.
- Screenshots: layout checks as a row of screenshots are not measured in this session. When a conversation holds too many images or PDFs, Claude Code removes the oldest ones, and the next request has to process the conversation again without cache from the point of the first removed image.
- "Not measured in this session" means the measured session's transcripts give no number for that cause.

### The skills named in the fixes

A skill is a file of instructions that Claude Code follows when a task fits it, or when you type its name (for example /fresh).

- /cheap-agents (https://jakobchristensen.com/skills/cheap-agents/): decides whether a helper agent is worth starting and picks the cheapest model that does its job well.
- /fresh (https://jakobchristensen.com/skills/fresh/): notices when a session gets long or resumes after a long pause, writes a handoff file (a short summary of the state) and moves the work to a new session.
- /lanes (https://jakobchristensen.com/skills/lanes/): gives each parallel session its own copy of the repository and its own branch, so sessions do not overwrite each other's changes and spend usage fixing them.
- /measure-ui (https://jakobchristensen.com/skills/measure-ui/): checks a web page's layout by measuring element sizes and positions in the browser instead of taking many screenshots. Only for web UI work.

### Method and limitations

- Only one session was measured, as an example. The rules come from experience across many sessions, not from this measurement.
- All shares on this page are estimates at API prices, not what the subscription limit counted. Anthropic does not document how the limit weighs each kind of token, and my 7 days do not line up with the week of the subscription's weekly limit. So the 32.4 % does not say how much of my weekly limit the session used.
- The fixes are sorted by how much I think each one matters, not by measurement. I did not measure how much the rules save: that would need the same work done twice, with and without them.

## Sources

- How Claude Code uses prompt caching: https://code.claude.com/docs/en/prompt-caching
- How Claude remembers your project: https://code.claude.com/docs/en/memory
- Anthropic pricing page: https://platform.claude.com/docs/en/about-claude/pricing (API list prices per model)
- Manage costs effectively (/usage breakdown, idle usage, agent teams): https://code.claude.com/docs/en/costs
- Status line documentation (the `prompt_cache` field): https://code.claude.com/docs/en/statusline
- Codex: AGENTS.md (32 KiB limit): https://learn.chatgpt.com/docs/agent-configuration/agents-md
- Antigravity: rules (size limits): https://antigravity.google/docs/rules.md
- Matt Pocock: /handoff: https://www.aihero.dev/skills-handoff
