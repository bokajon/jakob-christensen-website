*Case #001: Cache Me If You Can*

# 5 Rules + 5 Habits to reduce Agent Usage

Jakob Christensen · 2026-12-13 · Online: https://jakobchristensen.com/case-files/cache-me-if-you-can/

My setup: one person on Windows 10, working alone, with changes going straight onto the main branch without a review.

Measured 7 October to 11 December 2026 with Opus 5.5, Sonnet 5.5, Haiku 5.5 and Fable 5.2 in Claude Code (older models under 2 % of the messages), plus a controlled test on 10 December 2026 with Sonnet 5.5.

**Short finding.** My usage limit ran out faster than I expected, so I measured where it went. The main driver is the conversation itself: every request sends the whole conversation to the model again, so each request costs more the longer a session runs. These 5 rules for your agent and 5 habits for you are meant to make the limit last longer. I compared the weeks before and after some of them, and a controlled test of the rules found no difference in cost or in solved tasks. In small tests of single rules the agent followed them, but only the rules on a smaller helper model and on long logs saved anything I could measure. The others may pay off in long sessions, which none of my tests reached.

**Relevant skills:** [/cheap-agents](https://jakobchristensen.com/skills/cheap-agents/), [/fresh](https://jakobchristensen.com/skills/fresh/), [/lanes](https://jakobchristensen.com/skills/lanes/), [/measure-ui](https://jakobchristensen.com/skills/measure-ui/), [/lie-detector](https://jakobchristensen.com/skills/lie-detector/), [/blindfold](https://jakobchristensen.com/skills/blindfold/)

To see where my subscription limit went, I had a script read the 3,290 Claude Code sessions on my computer from 7 October to 11 December 2026. By usage I mean how much of the limit a conversation uses up.

Simplified formula: **Usage ≈ number of requests × average conversation length**, because every request re-reads the whole conversation.

**Example**

Each time the agent sends the whole conversation so far to the model, that is one request. It happens for every reply and every tool step. The model service keeps the conversation in a cache, which makes re-reading cheaper until the cache expires. Five requests in a row add up like this, with equal steps: each request sends everything before it again plus one new block.

Real conversations look the same, only longer: the median request carried 140k tokens of context, and one in ten carried more than 294k.

## Rules for your agent

*Paste into CLAUDE.md or AGENTS.md.*

Claude Code reads CLAUDE.md and Codex reads AGENTS.md at the start of every session. Claude Code reads AGENTS.md only when there is no CLAUDE.md (a marker-word test in 6 runs agreed). Paste the rules into the file your agent reads, or download them.

Each rule is one sentence in the file, and where a Claude Code setting can do the same, the rule names it. Anthropic's best-practices page says a rule that must hold every time belongs in a hook, because the agent may decide not to apply a guideline in CLAUDE.md. Only rule 2 has such a hook behind it on my machine. The other four stay plain sentences, because each leaves room for judgment.

**What the evidence labels mean.**

- **Tested:** I ran a controlled test that covers this rule. The result is on this page, whichever way it went.
- **Observed:** I saw it in my own session logs, but no controlled test shows that the rule caused it.
- **Documented:** The official documentation or price list says so, and I did not measure it myself.
- **My preference:** It is how I like to work, and I have no data showing that it pays off for you.

1. **Measure layouts, don't screenshot them.** *Evidence: My preference.* In a long session of layout work on a web page, check it with measured element sizes and positions (for example getBoundingClientRect) and take one screenshot at the end.

   Why: A screenshot is large and stays in the conversation. Once too many pile up, Claude Code drops the oldest, and the next request processes the conversation anew from that point instead of reading it from the cache.

   In a controlled test of 24 runs on three small pages, the agent followed the earlier, broader wording (it measured 3.3 times per run against 1.3 and took a screenshot in 1 of 12 runs against 8 of 12), but a run cost 0.096 dollars against 0.088 dollars without it (interval of the difference 0.003 to 0.013 dollars more). No run in either group ever looked at a screenshot it had taken, so I narrowed the rule to long sessions.

   The [/measure-ui](https://jakobchristensen.com/skills/measure-ui/) skill takes these measurements for you.

2. **Give a helper agent the smaller model when a test decides whether it worked.** *Evidence: Tested.* When you hand a job to a helper agent and the job has a clear brief and a test or check that says whether it worked, start the helper on the smaller model. In Claude Code, the `model` field in a subagent's definition sets its model, and the `effort` field its effort level.

   Why: In [Case #006](https://jakobchristensen.com/case-files/the-talented-mr-sonnet/), 320 runs on 22 real coding jobs showed that Sonnet at high effort cost about half of Opus per finished job or less (0.59 dollars against 1.14 on the first 18 jobs and 1.42 against 3.21 on the four larger jobs), and it solved every run, like Opus. Each helper runs on its own model, so a big one costs more on every request it makes. All helpers together made up 11.9 % of my usage.

   The [/cheap-agents](https://jakobchristensen.com/skills/cheap-agents/) skill decides whether a helper is worth starting and picks the cheapest model that does its job.

3. **Search first, then call helpers.** *Evidence: My preference.* Search yourself first. Start helpers only for what your search did not find, and have them report paths and line numbers.

   Why: Every helper adds requests of its own on top of the main conversation's.

   Two controlled tests, one with 47 valid runs (see Did the rules work?) and one with 40 runs of 20 code lookups each, never saw an agent start a helper, with or without the rule, so they say nothing about it.

4. **One worktree per parallel session.** *Evidence: Tested.* If you run several sessions on one repository at the same time, give each its own worktree and branch, and merge one branch at a time into the main branch. In Claude Code, `claude --worktree <name>` starts a session in its own worktree.

   Why: Two sessions working in the same folder could overwrite each other's changes. That is a precaution, because the test did not reproduce it. What the test did show is the reason to merge one branch at a time: 1 of 12 commits failed the tests because it held the other session's unfinished work.

   In a controlled test of 12 pairs of sessions, nothing was lost with or without the rule: both changes ended on the main branch in all 12 pairs and the tests passed there. Without the rule, 3 of 12 sessions made a worktree on their own, and 1 of 12 commits failed the tests because it held the other session's unfinished work.

   The [/lanes](https://jakobchristensen.com/skills/lanes/) skill gives each parallel session its own worktree and branch.

5. **Write long output to a file and read only the end or the errors.** *Evidence: Tested.* Write long outputs such as build and test logs to a file and read only the tail or the errors.

   Why: In a controlled test of 18 runs with Sonnet and build logs of 20,000, 50,000 and 100,000 lines, the agent used 156k tokens per run with the rule against 218k without it, cost 0.058 dollars against 0.080 dollars, and needed 5 turns against 6 to 7. The saving was the same at all three log sizes.

   Without the rule, the agent first ran the build bare or read the first 30 lines of the log, which did not contain the error.

Handing off to a fresh session at a natural break once the context reaches about 150k tokens is the subject of [Case #005](https://jakobchristensen.com/case-files/the-chat-that-knew-too-much/). The [/fresh](https://jakobchristensen.com/skills/fresh/) skill notices a long session, writes a handoff file and moves the work to a new session. Four of its summary rules come from Matt Pocock's [/handoff](https://www.aihero.dev/skills-handoff) skill.

Running long commands in the background and never waiting in a loop is the subject of [Case #002](https://jakobchristensen.com/case-files/a-study-in-waiting/). It matters here because each check on whether a command has finished sends a new request that carries the whole conversation. Requests whose only action was a sleep in the foreground were 1.2 % of all requests and 0.6 % of my usage.

The five rules come to about 240 tokens (945 characters). Like every line of an always-loaded file, they go out with every request, which is why [Case #010](https://jakobchristensen.com/case-files/the-correction-always-rings-twice/) asks for a short file. To compare them with your own rules file, save the downloaded rules as claude-code-usage-rules.md in your project and give your agent this prompt:

```
Read my CLAUDE.md (or AGENTS.md) and the rules in the file claude-code-usage-rules.md. Compare them and give me three lists: which of these rules I already have, which contradict something I wrote, and which are missing. Change nothing.
```

My test run in a scratch folder is under Claims checked. Claude Code also has `/doctor prompt-audit` (v2.1.283 or later), which audits your instructions.

## Habits for you

*An agent cannot do these.*

1. **Keep small parts in one session.** *Evidence: Tested.* When a task has several small, separate parts, do them in one session. Give a part its own fresh session only when the conversation has grown large (see [Case #005](https://jakobchristensen.com/case-files/the-chat-that-knew-too-much/)).

   Why: In a large conversation every request carries the old parts along, but a fresh session has to write its own start into the cache again.

   In a controlled test of three small independent tasks (5 runs per group), doing them in one session cost 0.145 dollars per run against 0.204 dollars with a fresh session for each, 29 % less, with the interval of the difference from 0.007 to 0.094 dollars less. All 15 tasks were solved in both groups. A fresh session writes its start of about 10,000 tokens into the cache again, and the context stayed under 50,000 tokens, so a fresh session for each small part did not pay off.

2. **After a long break, start fresh.** *Evidence: Tested.* After a break of over an hour in a long conversation, start fresh from a handoff file. What counts as long is your call. I count a context of 60k tokens or more as long after a break, much lower than the handoff point of about 150k tokens without a break (see [Case #005](https://jakobchristensen.com/case-files/the-chat-that-knew-too-much/)), because after a break the whole context is written to the cache again, which costs more than reading it. Check /context in a fresh session first, because a session can already start with tens of thousands of tokens of rules, tools and instructions.

   Why: On a subscription the cache of the main conversation expires after one hour (while you use your plan's included usage), so after a longer pause the whole context is written again. Requests after a pause of an hour or more made up 4.9 % of my usage.

   In a controlled test with a context of about 86k tokens, the first request after a pause of 73 minutes cost 0.62 to 0.63 dollars in 3 runs. The same request 3 minutes after the build cost 0.32 dollars (1 run), and a fresh session with a 12-line handoff cost at most 0.045 dollars (3 runs). All 7 answers were correct.

   The [/fresh](https://jakobchristensen.com/skills/fresh/) skill also resumes work from a handoff file after a long pause.

3. **Compact while the cache is still valid.** *Evidence: Tested.* Compact at natural breaks while the cache is still valid, never right after a long pause. Use /rewind to drop a dead end and /clear for an empty conversation.

   Why: Compacting makes the agent read the whole conversation to summarize it, which is cheap while the cache is valid and expensive once it has expired.

   In a controlled test with a context of about 99k tokens, compacting right after the last request cost 0.07 dollars (3 sessions) and compacting after the one-hour cache had expired cost 0.21 dollars (2 sessions). Together with the next request it was 0.12 against 0.27 dollars.

4. **Switch off unused MCP servers.** *Evidence: Tested.* Turn off MCP servers you do not use. It matters most with many servers or with tool search off.

   Why: On supported models their tools are loaded only when a task needs them, so unused servers cost little. Otherwise the description of every tool goes out with each request.

   In 30 runs with Haiku, tool search on, 3 unused servers added 408 tokens (2 %) to the first request and 8 added 4,408 tokens (25 %). With tool search off they added 9,514 and 31,719 tokens.

5. **Watch the cache hit rate.** *Evidence: My preference.* Check the cache hit rate with /usage (Claude Code v2.1.251 or later, main conversation only). The Claude Code setting `statusLine` can run a script that shows it live (see Check your own setup).

   Why: The cache hit rate is the share of the context read from the cache instead of written again. A low rate means you pay the higher write price too often.

Keeping always-loaded rule files short, and how to do it without losing a rule, is the subject of [Case #010](https://jakobchristensen.com/case-files/the-correction-always-rings-twice/).

## Did the rules work?

This page shows where my usage went, not whether a rule fixes it. So I compared the weeks before and after two changes. On 26 November I switched on a rule that tells the agent to hand off to a fresh session at about 120k tokens of context (Case #005) and two hooks, one behind helper-model rule 2 and one against waiting in a loop for background commands (Case #002). On 29 November I trimmed my own rules file (Case #010). I did not compare weeks for the habits.

Only the rule on waiting in the background (Case #002) moved in the intended direction beyond chance in both windows (a shorter and a longer span of weeks around 26 November), and only with my throwaway test folders left out. Usage per session and per request showed no difference in seven of the eight comparisons. In the eighth, usage per request rose by about a tenth between the weeks before and after 26 November in the longer window, and the interval of that difference only just excludes zero.

| Rule or habit | What I counted | Before | After | What it shows |
| --- | --- | --- | --- | --- |
| Handoff at about 120k (Case #005) | Share of main-conversation requests with a context above 150k | 17 % | 31 % | It rose, which shows I did not follow the rule, not that the rule does harm. The longer window (32 % before, 33 % after) shows no difference. |
| Rule 2, smaller helper model | Opus share of helper requests | 20 % | 6 % | It fell, but the interval includes zero, so no difference could be shown. The longer window gives 17 % and 5 % with the same result. |
| Background commands (Case #002) | Share of requests that only waited with a sleep in the foreground | 1.6 % | 1.0 % | It fell, and the interval of the difference excludes zero, in both windows (1.7 % before and 1.0 % after in the longer one). |
| Short rules file (Case #010) | Median context of a session's first request | 89k | 95k | It rose. Over a longer window it did not change (86k before and 86k after), so the two windows disagree. |

The rules and hooks all arrived within a few days, and the weeks differ in more than the rules, for example in the number of sessions and the share of Sonnet. A before-and-after count can neither separate those changes from the rules nor rule out chance, so on 10 December I ran a controlled test. Sonnet 5.5 did four tasks from my game repository, each 6 times without a rules file and 6 times with one that held the rules of this page and of [Case #003](https://jakobchristensen.com/case-files/unmerged-mysteries/). Hidden tests the agent never saw decided whether a task was solved. 47 of the 48 runs were valid.

| Rule | What I counted | Without rules | With rules | What it shows |
|---|---|---|---|---|
| Rules 2 and 3, helpers | Runs that started a helper | 0 of 24 | 0 of 23 | No run started a helper, so the test says nothing about these two rules. |
| All rules together | Cost per run | 0.74 dollars | 0.77 dollars | No difference could be shown. The interval of the difference runs from 0.06 dollars less to 0.14 dollars more. |
| All rules together | Tasks solved | 20 of 24 | 18 of 23 | No difference. Three tasks were solved in every run, and on the hardest one both groups failed the same hidden test. |

Rules 1 and 4 were not part of this test, because no task had a web page and every run worked alone. Separate small tests under each rule cover them.

## Check your own setup

You can check your own session's cache usage in three ways, and all of them only read your own computer.

### 1. Read the cache line

Type `/usage` in Claude Code and look under Session for the line Prompt cache (main). It appears from Claude Code v2.1.251 and counts the main conversation only. The documentation shows this example:

```text
Prompt cache (main):   14 requests · 91% of input tokens from cache · 2 misses (last 6m 10s ago, 310.2k tokens re-cached) · 1 expected rebuild (compaction or tool-result clearing) · warm (1h TTL, last activity 40s ago)
```

Here 91 % of the input came from the cache. A miss is a request that had to write again what the cache already held. An expected rebuild is a miss after a compaction or the clearing of old tool results. In my main conversations about 98 % of the input came from the cache, and still 35.1 % of my usage went to cache writes, because writes cost far more per token than reads.

### 2. Let your agent add it up

If /usage has no such line, or you want the sums yourself, give your agent this prompt:

```
Look at this session's transcript file (the newest .jsonl file for this project under .claude/projects in my home folder, and if several sessions run, ask me which). The file can repeat the same request several times, so count each request once (by its message id). For those requests add up three token sums: tokens read from the cache, tokens written to the cache, and tokens sent uncached. Then calculate the share of input that came from the cache as cache reads divided by the sum of all three, and count how many requests were sent more than one hour after the one before. Show the three sums, the share and the count in a small table. Read only the numbers, and do not show me any conversation text.
```

Keep the sentence about repeated requests, or the agent can count a request twice. My test run is under Claims checked.

### 3. Show the cache in the status line

A script can fill the status line, and from v2.1.251 Claude Code hands that script a `prompt_cache` object. The object says whether the cache is still warm and until when (`warm`, `expires_at`), how much input came from it (`hit_ratio`) and, from v2.1.260, the likely cause of the last miss (`last_miss_cause`). This script (it needs Node.js) prints something like `cache warm until 14:32 · hit 91% · last miss: tools_changed` and switches to cold by itself. Save it as `~/.claude/cache-line.js`:

```js
let s = "";
process.stdin.on("data", d => s += d).on("end", () => {
  const c = JSON.parse(s).prompt_cache;
  if (!c) return console.log("cache: no data yet");
  if (c.caching_observed === false) return console.log("cache: not reported");
  const until = c.warm && c.expires_at ? "warm until " + new Date(c.expires_at * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "cold";
  const hit = c.hit_ratio == null ? "?" : Math.round(c.hit_ratio * 100) + "%";
  const miss = c.last_miss_cause ? " · last miss: " + c.last_miss_cause.causes.join(", ") : "";
  console.log("cache " + until + " · hit " + hit + miss);
});
```

Then add this to your settings file (`~/.claude/settings.json`):

```json
{
  "statusLine": {
    "type": "command",
    "command": "node ~/.claude/cache-line.js"
  }
}
```

If your status line already shows something, add the cache part to that script instead. Like /usage, this line covers the main conversation only. My test with sample data is under Claims checked.

## Run it on your own logs

The script [measure-tokens.mjs](https://jakobchristensen.com/case-files/cache-me-if-you-can/measure-tokens.mjs) counts for your sessions what I counted for mine: requests, context size, which models and helpers the usage went to, and how often the cache was written again. It only reads the session files Claude Code keeps in your home folder and changes nothing. Save it in any folder and start it with Node 18 or later, using the dates you want to look at:

```
node measure-tokens.mjs --from 2026-10-07 --to 2026-12-01
```

It prints the numbers of the table under How the numbers were measured. Every usage figure is an estimate at API list prices, so read the shares, not the dollar amounts. Claude Code removes old session files after a while, so the first days of a long window may be thin. Folders where you only ran tests can be left out with `--skip` and a part of their folder name. My numbers use `--skip temp`, because my test folders contain temp. Without it, the result for the rule on waiting in the background disappears in the shorter window. So decide the exclusion before you look at the result, and say which one you used.

To see whether a change of yours moved a number, add `--compare` with the day of the change, the days before and the days after, for example `--compare 2026-11-26:7:7`. It then prints the numbers of the table under Did the rules work?, each with a 95 % interval. As on this page, a difference counts only when that interval excludes zero, and other changes in the same days can still be the cause.

## Claims checked

| Claim | What I found |
| --- | --- |
| "The prompt compares your rules with the downloaded rules." | I ran it on Sonnet in a scratch folder with a four-line CLAUDE.md (among others: run every helper on the largest model, run the full test suite after every change) and the seven rules of this page's first version. It found the handoff rule already there, two contradictions and four missing rules. |
| "Prompt 2 lets your agent add up cache share and pauses." | I ran it on a short session of 20 requests. The agent reported a cache share of 97.08 % and no request after a pause of more than one hour, and my own script counted the same, give or take the requests the answer itself added. A first version of the prompt without the sentence about repeated requests counted some requests twice and reported 99.97 %. |
| "The status line script shows the cache." | I tested the script with the sample data from the documentation, not inside a running session, so check that the line shows up. |

## What resets the cache, and what uses tokens in the background

Checked against the Claude Code documentation on 2026-12-06. A reset means the next request has to process some or all of its context again, at the higher write price.

| What you do | Cache | Why |
| --- | --- | --- |
| Switch model with `/model` | Reset | Each model has its own cache. In a short test the next request after a switch wrote 12,934 tokens and read 7,180 (a hit rate of 36 %, against 99 % to 100 % without a change). The same goes for plan mode with the `opusplan` setting (Opus for planning, Sonnet for the rest), for a skill that names its own model (for that turn) and for an automatic fallback to another model. |
| Change the effort level | Depends | Reset on most models. Kept on Fable 5.1 and later, Opus 5.5, Sonnet 5.5 and Haiku 5.5 with an API key or a subscription. |
| Turn fast mode on or off | Reset | Fast mode and standard speed keep separate caches. |
| Connect or remove an MCP server, deny a whole tool | Depends | Kept by default on supported models, because tool search loads MCP tools only when needed (in the same test the hit rate fell only from about 100 % to 98 %). Reset when the tools are loaded upfront. |
| Change the list of tools the agent may use | Reset | The tool list is part of the start of every request. In the same test the hit rate fell to 66 % (10,710 tokens written). |
| Enable or disable a plugin | Depends | Skills, commands, agents, hooks, monitors and themes keep it. A plugin that brings MCP servers follows the MCP rule above. When a reload would force a full re-read, Claude Code warns first. |
| Compact the conversation | Partial | The history is replaced by a summary. Cheap while the cache is warm. |
| Many screenshots pile up | Partial | At the size limit Claude Code drops a batch of the oldest images, and the next request reprocesses the conversation from the earliest of them. |
| Update Claude Code | Reset | The first conversation after the restart builds its cache from the top. |
| Edit a file the agent already read, change the permission mode, switch the output style, run a skill, `/recap` | Kept | These append to the conversation or do not touch the request. Plan mode with `opusplan` and a skill with its own model are the exceptions. |
| Edit CLAUDE.md mid-session | Kept | Claude Code reads it at the start and keeps it in memory, so the edit only applies after `/clear`, `/compact` or a restart. |
| `/rewind` | Kept | It goes back to a prefix that is already cached. |
| Start a helper agent | Kept | Your cache stays. The helper builds its own, and its cache lasts five minutes unless you choose longer. |

Claude Code can also send requests while you are away. The documentation lists these cases:

| What runs | What it does |
| --- | --- |
| Scheduled task in the session | Fires on its interval even while you are away and sends the whole conversation each time. |
| Check-ins on a background command | On some accounts Claude checks a command that stopped printing output. You end these check-ins by stopping the command in `/tasks`, or by sending a message if the main conversation started the command. |
| Messages from your other sessions | Arrive as a new turn when this session is idle. The setting `crossSessionInbound` set to `hold` holds them back. |
| Goal check-ins | At most three idle check-ins per goal between your prompts, while background work is waiting. `CLAUDE_CODE_GOAL_CHECKIN_MINUTES=0` turns them off. |
| Session recap, idle compaction, prompt suggestions | Requests while you are idle. Idle compaction can be turned off with `idleCompaction` (v2.1.290 or later). Prompt suggestions mostly read from the cache. |
| Agent teammates | Each active teammate keeps using tokens until it exits. |

## Settings worth knowing

| Setting | What it does |
| --- | --- |
| Cache lifetime | `promptCacheTtl` (main conversation) and `subagentPromptCacheTtl` (everything else), each `5m` or `1h`, Claude Code v2.1.242 or later. On a subscription the main conversation gets one hour, most helper requests and compaction get five minutes. |
| Silent drop to 5 min | Once your plan's usage limit is used up and Claude Code draws on usage credits (extra usage billed beyond the plan limit), the main conversation drops from a 1-hour to a 5-minute cache. To keep 1 hour, set `promptCacheTtl` to `"1h"`. That is not always better: a write for 5 minutes costs less than a write for 1 hour, so 1 hour pays off only if you often come back after more than five minutes. |
| Model and effort | `model` sets the model Claude Code starts with, `effortLevel` sets a default effort level. |
| /usage | Breaks usage down by skills, helper agents, plugins and MCP servers. |

## How the numbers were measured

### Measurements

| Item | Value |
| --- | --- |
| Sessions | 3,290 |
| Requests | 227,427 (192,871 main conversation, 34,556 helpers) |
| Context per request (main conversation) | median 140k tokens, one in ten above 294k |
| Requests over 150k tokens | 41 % of main-conversation requests, 45 % of all usage |
| Cache hit rate (main conversation) | 98 % of input tokens |
| Requests after a pause of 1 h or more | 4.9 % of all usage |
| Requests after a model switch | 0.6 % of all usage |
| Requests that only slept in the foreground | 0.6 % of all usage |
| Largest tenth of sessions | 58 % of all usage |
| Simplified formula | requests × average context explains the differences in usage between 3,127 sessions with 5 or more requests with an R² (the share of the variation that a formula explains) of 0.98, partly by construction |

All numbers are estimated by measure-tokens.mjs from the local transcripts of 2026-10-07 to 2026-12-11 (the .jsonl files Claude Code stores under ~/.claude/projects, one per conversation and per helper agent), with each token priced at the API list price of its model. Shares are not amounts paid. Claude Code writes some requests into the transcript more than once, so I counted each once. Writing to the cache costs more when the cache is kept for one hour than for five minutes, so I priced each write by the kind the transcript records. Uncached input is 0.0 % because nearly all input was served from or written to the cache. For the 1,584 sessions where Claude Code records its own cost above 1 dollar, my estimate matched it at the median.

Two token thresholds on this page are working values, not documented limits: 120k, where the handoff rule from Case #005 said to hand off during the measured weeks (about 150k since 13 December), and 150k, the line above which the script counts requests, a round number near where Case #005 found my corrections rise.

### Where the usage went, all sessions

By agent: Opus main conversation 55.9 %, Sonnet main conversation 27.2 %, helpers of all models 11.9 %, Fable and Haiku main conversation 4.9 %.

By token type: cache reads 45.7 %, cache writes 35.1 %, output 19.2 %, input 0.0 %.

### Notes

- Polling: only requests whose one action was a sleep in the foreground of the shell are counted. Such sleeps were 2.4 % of 129,766 shell calls. Waiting through other tools (monitors, listing sessions) is not counted.

### Before and after comparison

- Comparison windows: for the rules of 26 November, a short one (19 to 25 November against 27 November to 3 December) and a long one (12 to 25 November against 27 November to 6 December). For the trim of 29 November, 22 to 28 November against 30 November to 6 December and 15 to 28 November against 30 November to 7 December. The day of the change is left out.
- Each difference comes with a 95 % interval from 300 resamples of whole sessions. On 8 December, before I ran the comparison, I wrote down that a rule counts as measured only when the number moves in the intended direction and the interval excludes zero.
- The exclusion matters. With `--skip temp` I left out the 2,362 of my 5,652 sessions that came from my throwaway test folders, where I ran tests and automated checks. Without any exclusion the script counts 1,022 sessions before and 740 after in the shorter window, against 527 and 739 with it, and the Sonnet share of my main conversations rose from 60 % to 75 % between those weeks. The share of requests that only slept in the foreground then goes from 1.47 % to 1.01 %, and the interval of the difference (-0.87 to 0.02 percentage points) includes zero, so the shorter window no longer shows the effect. The longer window still does (1.59 % to 1.02 %, interval -0.90 to -0.20 percentage points).

### Method and limitations

- The size of the rules is about 240 tokens (945 characters divided by four), not a measurement.
- Anthropic does not document how the subscription limit weighs each kind of token, so a share of usage here is not a share of a weekly limit.
- Whether helpers cost less than the same work without them was not measured. The worktree test used one model, three small task designs and 6 pairs per group, so one commit that failed the tests, among 30 commits on main in both groups together, cannot be told apart from chance.
- The small tests under the rules and habits used short work. The worktree tasks took 15 to 100 seconds, so that test did not reproduce the overwriting. The layout test never reached a long session. The log test used one model and one task with the error at the end of the log, and no log under 20,000 lines. The habit 1 test did not cover long tasks. In the habit 2 test the question was one lookup that the handoff could hold, and a script wrote the handoff. The 8 MCP servers of the habit 4 test repeat 4 tool sets, so a real set of 8 could differ.
- The controlled test ran one model on four tasks from one repository, 6 runs per task and group, in throwaway copies without a remote, with intervals from 10,000 resamples within each task. One run crashed and is left out. The rules file also held the rules of Case #003 and rule 5, so a difference could not be pinned on a single rule. Rule 5 is covered there only together with the others (2.3 million tokens per run with the rules against 2.1 million without, interval includes zero), and the separate test under rule 5 measured it alone.
- Tool results (14 % of all context tokens sent) and images (2 %) are rougher estimates than the token counts the API reports: four characters of text count as one token, images count by their pixel size, and a script of mine shortens some long shell output.
- In a test of 15 headless runs (Sonnet 5.5, waiting 45 seconds for a background job), the agent waited with a foreground sleep in 5 of 5 runs without a rule. A hook that blocks sleeps and a plain line in CLAUDE.md each stopped it in 5 of 5 runs, so the test does not separate the hook from the line. The hook crashed in one run, and that task failed.

### Changes to this page

2026-12-08: Added the chapter Did the rules work? and moved the rules on handoff, waiting in the background and a short rules file to Cases #005, #002 and #010.

2026-12-09: Rebuilt every number with measure-tokens.mjs, so that the calculation can be repeated.

2026-12-13: Case #005 moved the handoff point to about 150k tokens, habit 2 now names 60k tokens after a break.

2026-12-11: Rewrote rule 2 from Case #006 and habit 2 from Case #005, added the small tests of the rules and habits, narrowed rule 1 and habit 1 to long work, added rule 5 on long output, extended the window to 11 December and shortened the page.

## Sources

- How Claude Code uses prompt caching: https://code.claude.com/docs/en/prompt-caching
- How Claude remembers your project: https://code.claude.com/docs/en/memory
- Anthropic pricing page: https://platform.claude.com/docs/en/about-claude/pricing (API list prices per model)
- Manage costs effectively (/usage breakdown): https://code.claude.com/docs/en/costs
- Customize your status line (the prompt_cache fields): https://code.claude.com/docs/en/statusline
- Settings reference (promptCacheTtl and subagentPromptCacheTtl): https://code.claude.com/docs/en/settings-reference
- Commands (/usage and /doctor): https://code.claude.com/docs/en/commands
- Matt Pocock: /handoff: https://www.aihero.dev/skills-handoff
