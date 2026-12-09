# 5 Rules + 6 Habits to reduce Agent Usage

Jakob Christensen · 2026-11-27 · Online: https://jakobchristensen.com/case-files/a-study-in-tokens/

My setup: one person on Windows 10, working alone, with changes going straight onto the main branch without a review.

Measured 7 October to 1 December 2026 with Opus, Sonnet, Haiku and Fable in Claude Code.

My usage limit kept running out fast, and I had no idea where it went. It turns out every request re-reads the whole conversation. These 5 rules for your agent and 6 habits for you are meant to make it last longer. I measured where my usage went, and for only one of the rules whether it changed anything.

**Relevant skills:** [/cheap-agents](https://jakobchristensen.com/skills/cheap-agents/), [/fresh](https://jakobchristensen.com/skills/fresh/), [/lanes](https://jakobchristensen.com/skills/lanes/), [/measure-ui](https://jakobchristensen.com/skills/measure-ui/), [/lie-detector](https://jakobchristensen.com/skills/lie-detector/), [/blindfold](https://jakobchristensen.com/skills/blindfold/)

Coding agents use up a subscription limit fast. To see where mine went, I had a script read the Claude Code sessions on my computer from 7 October to 1 December 2026, 2,202 of them.

These 5 rules and 6 habits are what I took from the results. By usage I mean how much of the limit a conversation eats up. Under several rules you will find a skill, a file of instructions the agent follows when a task fits, for example /fresh.

Rule of thumb: **Usage ≈ number of requests × average conversation length**, because every request re-reads the whole conversation.

**Example**

A request is each time the agent sends the conversation to the model. That happens for every reply and every tool step, and each time the whole conversation so far (the context) goes along. The model service keeps a temporary copy of it (the cache) that makes re-reading cheaper, but only until the copy expires. Reading from the cache is cheap, writing the context into it again costs more. Here is how five requests in a row add up: Request 1 sends one block of text. Request 2 sends that block again plus one new block, and request 5 sends everything requests 1 to 4 added again plus one new block. The illustration on the live page uses equal steps.

Real conversations look the same, only longer. In my sessions requests carried far more context than in this example: the median request carried 141k tokens of context, and one in ten carried more than 329k. A token is a small piece of text, about three quarters of a word.

## Rules for your agent (paste into CLAUDE.md or AGENTS.md)

Claude Code reads CLAUDE.md and Codex reads AGENTS.md at the start of every session, and Claude Code reads AGENTS.md only when there is no CLAUDE.md. Paste the rules into the file your agent reads, or download them.

Each rule is a sentence in the file, and where Claude Code can do the same through a setting, the rule says which one. Anthropic's best-practices page says a rule that must hold every time belongs in a hook, a script that Claude Code runs itself, because CLAUDE.md holds guidelines the agent may decide not to apply. Only rule 3 has such a hook behind it on my machine (see Did the rules work?). I left the other four as plain sentences, because each one leaves room for judgement.

1. **Keep long output out of the conversation.** Write long output to a log file and read only the relevant lines, not the whole file.

   Why: Whatever the agent reads is sent again with every later request. Running only the tests that cover the changed files, for example with `vitest related --run <files>`, is the subject of [Case #002](https://jakobchristensen.com/case-files/rules-for-faster-sessions/).

2. **Measure layouts, don't screenshot them.** When working on a web page's layout, check it with measured element sizes and positions (for example getBoundingClientRect) and take one screenshot at the end.

   Why: A screenshot is large and stays in the conversation. Once too many pile up, Claude Code drops the oldest, and the next request processes the conversation anew from that point instead of reading it from the cache.

   The [/measure-ui](https://jakobchristensen.com/skills/measure-ui/) skill checks a page's layout with measured element sizes and positions instead of screenshots.

3. **Give helpers the cheapest model that works.** When you start a helper agent, set its model explicitly and use the cheapest model that can do the job, escalating only when it cannot. For example Haiku (small) for search and reading, Sonnet (mid-size) at medium effort for building from a clear brief, the largest model for design and coordination. Say the model and the number of helpers before starting them: each helper has its own context. In Claude Code, the environment variable `CLAUDE_CODE_SUBAGENT_MODEL` (set it in your shell or under `env` in your settings file) sets the model a helper gets when nothing else names one.

   Why: A helper agent is a second agent the main one starts for a side job. Haiku, Sonnet and Opus are Claude models, from small to large. Effort is a setting for how long the model thinks before it answers. Each helper runs on its own model, so a big one costs on every request it makes. All helpers together made 11.8 % of my usage.

   The Opus share of helper requests fell from 20 % to 6 %, but the interval includes zero, so no difference could be shown (see Did the rules work?).

   The [/cheap-agents](https://jakobchristensen.com/skills/cheap-agents/) skill decides whether a helper is worth starting and picks the cheapest model that does its job.

4. **Search first, then call helpers.** Search yourself first. Start helpers only for what your search did not find, and have them report paths and line numbers.

   Why: Every helper adds requests of its own on top of the main conversation's.

5. **One worktree per parallel session.** If you run several sessions on one repository at the same time, give each its own worktree and branch (`claude --worktree <name>` in Claude Code), and merge one branch at a time into the main branch.

   Why: A worktree is a second folder for the same project (repository), on its own branch. Two sessions working in the same folder can overwrite each other's changes, and repairing that costs extra requests.

   The [/lanes](https://jakobchristensen.com/skills/lanes/) skill gives each parallel session its own worktree and branch.

The rule to hand off to a fresh session at a natural break once the context is large, at about 120k tokens, is measured in [Case #005](https://jakobchristensen.com/case-files/the-adventure-of-the-empty-context/), which counts how often I corrected the agent at each context size. A handoff file is a short summary of the state, written so a fresh session can continue. You see the context size with /context in Claude Code, or in the status line, the bar at the bottom. On this page I only checked whether the rule changed anything: after it came in on 26 November the share of requests with a context above 150k did not fall (17 % in the week before, 31 % in the week after), see Did the rules work? The [/fresh](https://jakobchristensen.com/skills/fresh/) skill notices a long session, writes a handoff file and moves the work to a new session. Four of its summary rules come from Matt Pocock's [/handoff](https://www.aihero.dev/skills-handoff) skill.

Running long commands in the background and never waiting in a loop (checking again and again) is the subject of [Case #002](https://jakobchristensen.com/case-files/rules-for-faster-sessions/), which measures where the time of a session goes. Here it matters for a second reason: each time the agent checks whether a command is done, it sends a new request that carries the whole conversation. In my sessions this share was small: such requests were 1.1 % of all requests and 0.6 % of my usage. Their share of the requests was 1.6 % before and 1.0 % after 26 November, and it fell beyond chance in both windows when my throwaway test folders are left out, and in the longer window when they are not (see Did the rules work?).

## What these rules cost

The five rules come to about 250 tokens (1,010 characters). Like every line of an always-loaded file, they go out with every request, which is why [Case #010](https://jakobchristensen.com/case-files/write-corrections-down-once/) asks for a short file. To check them against your own rule file, save the downloaded rules as claude-code-usage-rules.md in your project and give your agent this prompt:

```
Read my CLAUDE.md (or AGENTS.md) and the rules in the file claude-code-usage-rules.md. Compare them and give me three lists: which of these rules I already have, which contradict something I wrote, and which are missing. Change nothing.
```

I tested this prompt in a scratch folder. The result is under Claims checked. Claude Code also has `/doctor prompt-audit` (v2.1.283 or later), which audits your instructions.

## Habits for you (an agent cannot do these)

1. **Pick the model before you start.** Pick model and effort at the start of a session. A model switch mid-session loses the cache. An effort change does not on current models (see Claims checked). In Claude Code, the setting `model` sets the model it starts with and `effortLevel` sets a default effort level.

   Why: The cache is the temporary copy of the context that makes re-reading cheap, until it expires (see the example at the top). A new model cannot use the old model's cache, so the whole context is written to the cache again, which costs more than reading it. Such requests were rare in my sessions, 0.5 % of usage.

2. **One part, one session.** When a task has several separate parts, give each part its own fresh session.

   Why: A new part of a task rarely needs the old conversation, but if you stay in the same session, every request carries it along.

3. **After a long break, start fresh.** After a break of over an hour in a long conversation, start fresh from a handoff file. What counts as long is your call. I count the growth since the start: about 30k tokens, which is about 120k in total for me (see [Case #005](https://jakobchristensen.com/case-files/the-adventure-of-the-empty-context/)). Look at /context in a fresh session first, because a session can already start with tens of thousands of tokens of rules, tools and instructions.

   Why: On a subscription the cache of the main conversation expires after one hour (while you use your plan's included usage), so after a longer pause the whole context is written again. Such requests made up 4.6 % of usage.

   The [/fresh](https://jakobchristensen.com/skills/fresh/) skill also resumes work from a handoff file after a long pause.

4. **Compact while the cache is still valid.** Compact (summarise the conversation) at natural breaks while the cache is still valid, never right after a long pause. Use /rewind to drop a dead end, /clear for an empty conversation.

   Why: Compacting means the agent reads the whole conversation to summarise it. That is cheap while the cache is valid and expensive once it has expired.

5. **Switch off unused MCP servers.** Turn off MCP servers you do not use.

   Why: An MCP server is a connection that gives the agent access to an external tool. On supported models their tools are loaded only when a task needs them, so unused servers cost little. Otherwise the description of every tool (what it does and how to call it) goes out with each request.

6. **Watch the cache hit rate.** Check the cache hit rate with /usage (Claude Code v2.1.251 or later, main conversation only). In Claude Code, the setting `statusLine` can run a script that shows the cache hit rate live (see Check your own setup).

   Why: The cache hit rate is the share of the context that was read from the cache instead of written again. A low rate means you pay the higher write price too often.

Keeping always-loaded rule files short, and how to do it without losing a rule, is the subject of [Case #010](https://jakobchristensen.com/case-files/write-corrections-down-once/). One detail comes from this page: a small index file points to topic files that are read only when needed, and it mentions them by path and does not `@import` them, because an imported file loads together with the file that imports it. I also trimmed my own rule file on 29 November, and the median context of a session's first request rose from 89k to 95k in the week after the trim and did not change in a longer comparison (86k before and 86k after), so the two windows disagree (see Did the rules work?).

## Did the rules work?

A reader pointed out that this page shows where my usage went, but not whether a rule fixes it. So I compared the weeks before and after 26 November, when I switched on the handoff rule (hand off at about 120k) and the two hooks behind the helper-model rule and the rule on waiting in the background, and after 29 November, when I trimmed my rule file. Rule 3 has a line with its result, and the sentences that point to the other cases say what was counted for them. For the other rules and habits I measured only the problem they address, not their effect.

Only the rule on waiting in the background moved the way it intends and beyond chance in both windows, so I count it as measured, with one caveat: this holds only with my throwaway test folders left out (see How the numbers were measured). With them included, the shorter window narrowly misses (1.5 % before and 1.0 % after, the interval of the difference runs from -0.87 to 0.02 points) and the longer window still holds. The short rule file did not move in the intended direction in either window: the shorter window rose and the longer one showed no difference, so I do not count it. Usage per session and per request showed no difference in seven of the eight comparisons. Per request it rose by about a tenth in the longer window around 26 November, with an interval that only just excludes zero. With the test folders included, four of the eight comparisons show a difference, because the week before 26 November then holds many short test sessions that pull the average per session down.

| Rule or habit | What I counted | Before | After | What it shows |
| --- | --- | --- | --- | --- |
| Handoff at about 120k (Case #005) | Share of main-conversation requests with a context above 150k | 17 % | 31 % | It rose, the opposite of the intent. Over a longer window (32 % before, 33 % after) there is no difference. |
| Rule 3, cheapest helper model | Opus share of helper requests | 20 % | 6 % | It fell, but the interval includes zero, so no difference could be shown. The longer window gives 17 % and 5 % with the same result. |
| Background commands (Case #002) | Share of requests that only slept in the foreground | 1.6 % | 1.0 % | It fell, and the interval of the difference excludes zero, in both windows (1.7 % and 1.0 % in the longer one). With my test folders included, the shorter window misses (1.5 % and 1.0 %). |
| Short rule file (Case #010) | Median context of a session's first request | 89k | 95k | It rose. Over a longer window it did not change (86k before and 86k after), so the two windows disagree. |

All the rules and hooks arrived within a few days, and the weeks differ in more than the rules. In the first comparison I ran 527 sessions before and 739 after, and the share of Sonnet in my main conversations rose from 60 % to 75 %. A before and after count cannot separate that from the rules. So this page still says where usage went, and what a single rule saves would need the same work done twice, with and without it.

## Check your own setup

The numbers above are mine. You can check your own session's cache usage in three ways, and they only read your own computer.

### 1. Read the cache line

Type `/usage` in Claude Code and look under Session for the line Prompt cache (main). It appears from Claude Code v2.1.251 and counts the main conversation only. The documentation shows this example:

```text
Prompt cache (main):   14 requests · 91% of input tokens from cache · 2 misses (last 6m 10s ago, 310.2k tokens re-cached) · 1 expected rebuild (compaction or tool-result clearing) · warm (1h TTL, last activity 40s ago)
```

Here 91 % of the input came from the cache. A miss is a request that had to write into the cache again what it already held. An expected rebuild is a miss after a compaction (Claude Code shortening the conversation into a summary) or the clearing of old tool results, so it is no surprise. In my main conversations about 98 % of the input came from the cache, and still 33.7 % of my usage went to cache writes, because writes cost far more per token than reads. A low share with many misses is the sign to read the table What resets the cache, and what uses usage in the background below.

### 2. Let your agent add it up

If /usage has no such line, or you want the sums yourself, give your agent this prompt:

```
Look at this session's transcript file (the newest .jsonl file for this project under .claude/projects in my home folder, and if several sessions run, ask me which). The file can repeat the same request several times, so count each request once (by its message id). For those requests add up three token sums: tokens read from the cache, tokens written to the cache, and tokens sent uncached. Then calculate the share of input that came from the cache as cache reads divided by the sum of all three, and count how many requests were sent more than one hour after the one before. Show the three sums, the share and the count in a small table. Read only the numbers, and do not show me any conversation text.
```

Keep the sentence about repeated requests, because without it the agent can count the same request twice. My test run on a short session is under Claims checked.

### 3. Show the cache in the status line

The status line is the bar at the bottom of Claude Code. A script can fill it, and from v2.1.251 Claude Code hands that script a `prompt_cache` object. It says whether the cache is still warm and until when (`warm`, `expires_at`), how much input came from it (`hit_ratio`) and, from v2.1.260, the likely cause of the last miss (`last_miss_cause`). This script (it needs Node.js) prints something like `cache warm until 14:32 · hit 91% · last miss: tools_changed` and switches to cold by itself. Save it as `~/.claude/cache-line.js`:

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

If your status line already shows something, add the cache part to that script instead. Like /usage, it covers the main conversation only. My test with sample data is under Claims checked.

## Run it on your own logs

The script [measure-tokens.mjs](https://jakobchristensen.com/case-files/a-study-in-tokens/measure-tokens.mjs) counts the same things for your sessions that I counted for mine: how many requests there were, how large their context was, which models and helpers the usage went to, how often the cache was written again, and with `--compare` whether a change of yours moved a number. It only reads the session files that Claude Code keeps in your home folder, and it changes nothing. Save it in any folder and start it with Node 18 or later, using the dates you want to look at:

```
node measure-tokens.mjs --from 2026-10-07 --to 2026-12-01
```

It reads every session file in those days, so a few months of heavy use take a few minutes. It prints the numbers of the table under How the numbers were measured. Every usage figure is an estimate at API list prices, so read the shares and not the dollar amounts. Claude Code removes old session files after a retention period, so the first days of a long window may be thin. If you have folders where you only ran tests, leave them out with `--skip` and a part of their folder name. My own numbers on this page come from this script, run with `--skip temp`, because the folder names of my test runs contain temp. Without that option the script finds 2,717 sessions instead of 2,202, and the rule on waiting in the background loses its measured result in the shorter window (see Did the rules work?). So decide the exclusion before you look at the result, and say which one you used.

To see whether a change of yours moved a number, add `--compare` with the day of the change, the days before it and the days after it, for example `--compare 2026-11-26:7:7`. It then prints the share of requests with a context above 150k, the Opus share of helper requests and the other numbers of the table under Did the rules work?, each with a 95 % interval. As on this page, a difference counts only when that interval excludes zero, and even then other changes in the same days can be the cause.

## Claims checked

Four statements that sound plausible, each checked against the documentation or my own measurements.

| Claim | Documented or measured |
| --- | --- |
| Helper agents save usage. | Each helper has its own context. Across my sessions, helpers made 11.8 % of usage. Whether the same work without them would have cost less was not measured. |
| /compact always saves. | It reads the whole conversation: cheap while the cache is still valid, full price once it expired. |
| Changing effort costs the cache. | Not on Fable 5.1 and later (Fable is the Claude model line for the hardest and longest tasks), Opus 5.5, Sonnet 5.5 and Haiku 5.5. A model switch mid-session does. |
| More rules make a better agent. | I did not measure how well agents follow more rules. Every line of an always-loaded file is sent with every request, so more rules cost more. |

### Compare your rules with the downloaded rules (the prompt under Rules for your agent)

I ran this prompt on Sonnet in a scratch folder with a four-line CLAUDE.md (hand over to a fresh session when the conversation gets long, run every helper on the largest model, run the full test suite after every change, answer in short sentences) and all seven rules of the first version of this page. It found the handoff rule already there, two contradictions (the targeted-tests rule against the full tests after every change, the helper rule against the helpers on the largest model) and four rules missing (layouts, search first, waiting in a loop and worktrees). Two of those seven rules have since moved to other cases and the tests rule was shortened, so the result no longer matches the five rules above one to one.

### Let your agent add it up (prompt 2 under Check your own setup)

I ran it on a short session of 20 requests. The agent reported 1,146,849 tokens read from the cache, 34,508 written and 40 uncached, a share of 97.08 % and no request after a pause of more than one hour. My own script counted the same, give or take the requests the answer itself added. A first version of this prompt without the sentence about repeated requests counted some twice and reported a share of 99.97 %, so keep that sentence.

### Show the cache in the status line (the script)

I tested the script with the sample data from the documentation, not inside a running session, so check that the line shows up.

## What resets the cache, and what uses usage in the background

Checked against the Claude Code documentation on 2026-12-06. Claude Code changes often, so this table can be out of date. A reset means the next request has to process some or all of its context again, at the higher write price.

| What you do | Cache | Why |
| --- | --- | --- |
| Switch model with `/model` | Reset | Each model has its own cache. The same goes for plan mode with the `opusplan` setting (Opus for planning, Sonnet for the rest), for a skill that names its own model (for that turn) and for an automatic fallback to another model. |
| Change the effort level | Depends | Reset on most models. Kept on Fable 5.1 and later, Opus 5.5, Sonnet 5.5 and Haiku 5.5 with an API key or a subscription. |
| Turn fast mode on or off | Reset | Fast mode and standard speed keep separate caches. |
| Connect or remove an MCP server, deny a whole tool | Depends | Kept by default on supported models, because tool search loads MCP tools only when needed. Reset when the tools are loaded upfront. |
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
| Check-ins on a background command | On some accounts Claude checks a command that stopped printing output. You end them by stopping the command in `/tasks`, or by sending a message if the main conversation started the command. |
| Messages from your other sessions | Arrive as a new turn when this session is idle. The setting `crossSessionInbound` set to `hold` holds them back. |
| Goal check-ins | At most three idle check-ins per goal between your prompts, while background work is waiting. `CLAUDE_CODE_GOAL_CHECKIN_MINUTES=0` turns them off. |
| Session recap, idle compaction, prompt suggestions | Requests while you are idle. Idle compaction can be turned off with `idleCompaction` (v2.1.290 or later). Prompt suggestions mostly read from the cache. |
| Agent teammates | Each active teammate keeps using tokens until it exits. |

## Settings worth knowing

| Setting | What it does |
| --- | --- |
| Cache lifetime | `promptCacheTtl` (main conversation) and `subagentPromptCacheTtl` (everything else), each `5m` or `1h`, Claude Code v2.1.242 or later. On a subscription the main conversation gets one hour, most helper requests and compaction (summarising the conversation) get five minutes. |
| Silent drop to 5 min | Once your plan's usage limit is used up and Claude Code draws on usage credits (extra usage billed beyond the plan limit), the main conversation drops from a 1-hour to a 5-minute cache. To keep 1 hour, set `promptCacheTtl` to `"1h"`. That is not always better: a write for 5 minutes costs less than a write for 1 hour, so 1 hour pays only if you often come back after more than five minutes. |
| Actions that always reset the cache | Switching fast mode (a faster setting at a higher cost per token, with its own cache), updating Claude Code. Reloading plugins and denying a whole tool only sometimes reset it, see the table above. |
| /usage | Breaks usage down by skills, helper agents (Claude Code calls them subagents), plugins and MCP servers. |

## How the numbers were measured

### Summary

- My local Claude Code transcripts from 2026-10-07 to 2026-12-01 were read by the script measure-tokens.mjs (see Run it on your own logs): 2,202 sessions with 167,818 requests. I left out 515 more sessions (2,717 in all) with `--skip temp`, which drops every session whose project folder name contains the text temp. Those are my throwaway test folders, where I ran tests and automated checks, and 495 of the 515 fall in the week of 19 to 25 November. The exclusion changes one result, see Before and after comparison. Each token is counted at what it would cost through the paid API (the API list price per model), so every share is an estimate.
- A before and after comparison around 26 November found a measurable effect for one rule, the one on waiting in the background, and none for the others (see Did the rules work?).
- A single session can differ a lot from the whole. One long session made up an estimated 32 % of my usage in the 7 days before it ended, and helpers made 83 % of it, against 11.8 % across all sessions.
- The numbers under the rules show the problem, not whether a rule fixed it. Only the rule on waiting in the background has a measured effect.

### Measurements

| Item | Value |
| --- | --- |
| Sessions | 2,202 |
| Requests | 167,818 (144,290 main conversation, 23,528 helpers) |
| Context per request (main conversation) | median (middle value) 141k tokens, one in ten above 329k |
| Requests over 150k tokens | 42 % of main-conversation requests, 46 % of all usage |
| Cache hit rate (main conversation) | 98 % of input tokens |
| Requests after a pause of 1 h or more | 4.6 % of all usage |
| Requests after a model switch | 0.5 % of all usage |
| Requests that only slept in the foreground | 0.6 % of all usage |
| Largest tenth of sessions | 62 % of all usage |
| Rule of thumb | requests × average context explains the differences in usage between 2,090 sessions with 5 or more requests with an R² (the share of the variation that a formula explains) of 0.98, partly by construction |

All numbers are estimated from the local transcripts (the .jsonl files Claude Code stores under ~/.claude/projects, one per conversation and per helper agent). Each token is counted at its API list price per model. Shares are not amounts paid. Shares are weighted by price, so the 98 % cache hit rate (the share of tokens read from the cache) and the 33.7 % of usage that went to cache writes (which cost more per token) do not contradict each other. Claude Code writes some requests into the transcript more than once. Each was counted only once. Writing to the cache costs more when the cache is kept for one hour than for five minutes. I priced each write by the kind the transcript records. Uncached input is 0.0 % because nearly all input was served from or written to the cache. Where Claude Code records its own cost for a session of more than 1 USD (1,169 sessions), my estimate matched it at the median.

The sizes of tool results and images are rougher: four characters of text count as one token, images are counted by their pixel size, and each result counts again for every later request until the conversation is compacted. A script of mine shortens some long shell output, so those sizes may be low. Newer models also split the same text into more tokens than four characters per token suggests (Anthropic gives up to about 30 % more for Opus 4.7 and later, a figure I did not check myself), so the sizes may be low for that reason too.

Two token marks appear on this page, and they are working values, not documented limits. 120k is where my handoff rule says to hand off: my sessions start at about 90k, so it means about 30k of work (Case #005). 150k is the line the script counts requests above, a round number near where Case #005 found my corrections rise. I did not set it to match the rule, so the count shows whether long contexts became rarer, not whether the rule was followed. An earlier version of this page also used 100k for "long" in habit 3, which was too low for a session that starts at 90k, so it now uses the growth instead.

### Where the usage went, all sessions

By agent: Opus main conversation 60.9 %, Sonnet main conversation 22.6 %, helpers of all models 11.8 %, Fable and Haiku main conversation 4.7 %.

By token type: cache reads 47.1 %, cache writes 33.7 %, output 19.2 %, input 0.0 %.

### Notes

- Polling: only requests whose one action was a sleep in the foreground of the shell are counted. Such sleeps were 2.2 % of 98,952 shell calls. Waiting through other tools (monitors, listing sessions) is not counted.
- Always loaded: CLAUDE.md here and in the folders above, rule files without a paths filter, the first 200 lines or 25 KB of MEMORY.md. Codex and Antigravity are two other coding agents. Codex caps its AGENTS.md chain with a size limit (`project_doc_max_bytes`), and Antigravity at 24,000 bytes per rule file and 20,000 tokens for all always-on rules.
- Loaded only when needed: CLAUDE.md files in subfolders, rule files with a `paths` filter, memory topic files. MCP tools (tools from external connectors) are by default loaded only when a task needs them, so toggling a server mid-session keeps the cache. With preloaded tools it does not. Plugin skills, commands, agents and hooks never invalidate the cache. MEMORY.md is the index of the memory folder.

### Before and after comparison

- Windows: for the rules of 26 November, a short one (19 to 25 November against 27 November to 3 December) and a long one (12 to 25 November against 27 November to 6 December). For the trim of 29 November, 22 to 28 November against 30 November to 6 December and 15 to 28 November against 30 November to 7 December. The day of the change is left out.
- Same transcripts and filters as the rest of this page. The difference between before and after comes with a 95 % interval from 300 resamples of whole sessions. I wrote down on 8 December, before the run, that a rule counts as measured only when the number moves in the intended direction and the interval of the difference excludes zero. Two windows did: both windows of the rule on waiting in the background. The short rule file met the test in neither window, so I mark only the rule on waiting in the background as measured. On 8 December the longer window of the short rule file still looked like a fall (86k to 82k). I ran everything again on 9 December, when the last days of those windows were complete, and it shows no difference (86k to 86k). I assume the later transcripts caused that, but I did not check it.
- The exclusion matters. With `--skip temp` the numbers above are these. Without any exclusion the script counts 1,022 sessions before and 740 after in the shorter window around 26 November, against 527 and 739 with it. The share of requests that only slept in the foreground then goes from 1.47 % to 1.01 %, and the interval of the difference (-0.87 to 0.02 points) includes zero, so the shorter window no longer shows the effect. The longer window still does (1.59 % to 1.02 %, interval -0.90 to -0.20). Usage per session then differs in three of four windows and usage per request in one, four of eight comparisons in all against one with the exclusion, because the many short test sessions of the week before 26 November lower the average before. A run with `--skip scratch` leaves out only 43 sessions and gives nearly the same picture as no exclusion. The other numbers of the table barely move without the exclusion (share of requests above 150k: 15.2 % before and 31.4 % after in the shorter window around 26 November).
- The usage figures here are relative, so only their ratio carries meaning. In the short window the helper share is small and varies a lot between weeks, which is why a fall from 20 % to 6 % can still sit inside the interval.
- Other changes in those weeks: sessions rose from 527 to 739, the Sonnet share of main-conversation requests from 60 % to 75 % and the Opus share fell from 33 % to 24 %. The rules and hooks came within the same days, so one rule cannot be told from another.
- Count check: I checked an earlier version of this analysis for 30 November against a second script. It matched on requests (0.2 % apart) and sessions, but not on shell calls (549 against 2,117), and I never found out why. The numbers on this page come from a new script that you can run yourself. I did not repeat the second count, so the numbers for the background-command rule are still not confirmed by an independent count.

### Method and limitations

- Usage on this page means how much of the limit a conversation eats up, estimated at API prices.
- The size of the rules is about 250 tokens (1,010 characters divided by four), not a measurement.
- The five-request illustration at the top uses equal steps and is not measured.
- All shares on this page are estimates at API prices, not what the subscription limit counted. Anthropic does not document how the limit weighs each kind of token, so a share of usage here is not a share of a weekly limit.
- These are the sessions of one person, with my kind of work, my projects and my settings.
- The shares show where usage went, not what a rule would save. I did not measure savings: that would need the same work done twice, with and without a rule. The before and after comparison under Did the rules work? is the closest I came, and it cannot separate a rule from the other changes of those weeks.
- The one measured result, on waiting in the background, depends on which sessions are left out: it holds in both windows with `--skip temp` and in one of them without it. The exclusion is my choice and it moves this result, so treat the result with caution.
- The worktree rule was not measured. Whether helpers cost less than the same work without them was not measured either.
- The shares for tool results (14 %) and images (2 %) are less exact than the other shares, because their sizes are guessed from characters and pixels.
- The count of requests that only slept covers only sleep commands, not other ways of waiting. A hook that blocks them was not tested.
- The table of what resets the cache follows the Claude Code documentation of 6 December 2026. It was not measured, and Claude Code changes often.

### Changes to this page

What changed: added a check of your own cache numbers, a status line that shows the cache, a table of what resets the cache and what uses usage in the background, the cost of the rules with a prompt to compare them with your own file, and the limits moved into the chapter on how the numbers were measured. On 6 December I reworded the rules on long output and on helper models so that they fit any test runner and any model line, and corrected small details after outside reviews. On 8 December I added the chapter Did the rules work? and a line under rule 3 and sentences in the text that say whether an effect was measured. On 8 December I also moved the rules on handoff, on waiting in the background and on a short rule file to the cases that measure them (Cases #005, #002 and #010), and I cut the test advice from the rule on long output, which Case #002 owns. On 8 December I rebuilt every number on this page with the new script measure-tokens.mjs, which you can run yourself (see Run it on your own logs), because the first calculation could not be repeated. The numbers of sessions and requests, several shares and the result for the rule on waiting in the background changed. On 9 December I ran the script again, named the exclusion I had used (`--skip temp`) and added the results without it, changed the result for the short rule file, which no longer shows a fall, reconciled the 100k, 120k and 150k marks, said that only one rule was measured, and corrected the wording of several small details.

## Sources

- How Claude Code uses prompt caching: https://code.claude.com/docs/en/prompt-caching
- How Claude remembers your project: https://code.claude.com/docs/en/memory
- Anthropic pricing page: https://platform.claude.com/docs/en/about-claude/pricing (API list prices per model)
- Manage costs effectively (/usage breakdown): https://code.claude.com/docs/en/costs
- Customize your status line (the prompt_cache fields): https://code.claude.com/docs/en/statusline
- Settings reference (promptCacheTtl and subagentPromptCacheTtl): https://code.claude.com/docs/en/settings-reference
- Commands (/usage and /doctor): https://code.claude.com/docs/en/commands
- Codex: AGENTS.md (size limit): https://learn.chatgpt.com/docs/agent-configuration/agents-md
- Antigravity: rules (size limits): https://antigravity.google/docs/rules.md
- Matt Pocock: /handoff: https://www.aihero.dev/skills-handoff
