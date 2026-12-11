# Case Files

Jakob Christensen · 2026-12-09 · Online: https://jakobchristensen.com/case-files/

My setup: one person on Windows 10, working alone, with no review by anyone else before work is merged.

Compiled on 11 December 2026 from the ten cases below.

Rules for coding agents are easy to write and hard to check. So I measured which of my own rules and habits for Claude Code and Codex actually help, and turned what I found into ten cases you can learn from and copy.

Each case ends in rules you can paste into your rules file, and some also end in habits for you. Under every rule a Why line says what I counted or why I think it works, so you can judge whether it fits your setup. Each case also has a chapter, How the numbers were measured, that shows how I counted. In [Case #005](https://jakobchristensen.com/case-files/the-adventure-of-the-empty-context/), for example, two small models sorted 6,284 of my messages into corrections and everything else.

## The cases

- [Case #001: The Bottomless Budget](https://jakobchristensen.com/case-files/a-study-in-tokens/): 5 Rules + 5 Habits to reduce Agent Usage
- [Case #002: The Dawdling Session](https://jakobchristensen.com/case-files/rules-for-faster-sessions/): 6 Rules + 3 Habits to speed up Sessions
- [Case #003: The Unfinished Business](https://jakobchristensen.com/case-files/finish-sessions-cleanly/): 6 Rules + 3 Habits to finish Sessions cleanly
- [Case #004: The Crowded Desk](https://jakobchristensen.com/case-files/keep-many-sessions-stable/): 7 Rules to keep parallel Sessions stable
- [Case #005: The Forgetful Partner](https://jakobchristensen.com/case-files/the-adventure-of-the-empty-context/): 2 Rules to hand off to a fresh chat before the context gets long
- [Case #006: The Second Opinion](https://jakobchristensen.com/case-files/choose-the-smaller-model-first/): 2 Rules + 2 Habits to choose between the bigger and the smaller model
- [Case #007: The Expensive Sentence](https://jakobchristensen.com/case-files/price-every-line-of-your-rules/): 4 Rules + 2 Habits to price every line of your rules and hooks
- [Case #008: The Three Detectives](https://jakobchristensen.com/case-files/run-claude-code-and-codex-side-by-side/): 3 Rules + 4 Habits to run three coding agents with one in charge
- [Case #009: The Early Leaver](https://jakobchristensen.com/case-files/keep-an-agent-from-stopping-too-early/): 4 Rules + 3 Habits to keep an agent from stopping too early
- [Case #010: The Broken Record](https://jakobchristensen.com/case-files/write-corrections-down-once/): 7 Rules + 5 Habits to stop repeating corrections and keep your rules file short

## Rules that come back

Seven rules show up in more than one case. Each entry names the case that sets the rule out and the cases that use or mention it.

1. **Test only what changed before a commit.** [Case #002](https://jakobchristensen.com/case-files/rules-for-faster-sessions/) sets the rule out. [Case #004](https://jakobchristensen.com/case-files/keep-many-sessions-stable/) points to it because full test runs on every commit stack up when several sessions commit at once, and [Case #001](https://jakobchristensen.com/case-files/a-study-in-tokens/) mentions it because everything the agent reads is sent again with every later request.

2. **Run long commands in the background.** [Case #002](https://jakobchristensen.com/case-files/rules-for-faster-sessions/) sets the rule out. [Case #001](https://jakobchristensen.com/case-files/a-study-in-tokens/) gives a second reason: each time the agent checks whether a command is done, it sends a new request that carries the whole conversation. [Case #009](https://jakobchristensen.com/case-files/keep-an-agent-from-stopping-too-early/) adds the other half: the agent may end its turn to wait only for something that wakes it when it is done, such as a background command or a subagent, and must check anything else itself, such as a run in another window.

3. **Hand off to a fresh session at a natural break once the context is large.** [Case #005](https://jakobchristensen.com/case-files/the-adventure-of-the-empty-context/) sets the rule out, and [Case #001](https://jakobchristensen.com/case-files/a-study-in-tokens/) links to it and adds the habit of starting fresh from a handoff file after a long break.

4. **Keep the rules file short.** [Case #010](https://jakobchristensen.com/case-files/write-corrections-down-once/) sets the rule out. [Case #001](https://jakobchristensen.com/case-files/a-study-in-tokens/) links to it because every line goes out with every request, [Case #003](https://jakobchristensen.com/case-files/finish-sessions-cleanly/) because six pasted rules cost space in every session, and [Case #008](https://jakobchristensen.com/case-files/run-claude-code-and-codex-side-by-side/) because Codex stops reading rules files after 32 KiB in total.

5. **Give each parallel session its own worktree.** [Case #001](https://jakobchristensen.com/case-files/a-study-in-tokens/) sets the rule out, and [Case #008](https://jakobchristensen.com/case-files/run-claude-code-and-codex-side-by-side/) applies it to Claude Code, Codex and Antigravity side by side with a branch prefix per agent. Three more cases cover what a worktree needs afterwards: [Case #002](https://jakobchristensen.com/case-files/rules-for-faster-sessions/) links node_modules into a new one, [Case #003](https://jakobchristensen.com/case-files/finish-sessions-cleanly/) checks the branch before one is removed, and [Case #004](https://jakobchristensen.com/case-files/keep-many-sessions-stable/) gives each dev server its own fixed port.

6. **Never report done while something is open.** [Case #003](https://jakobchristensen.com/case-files/finish-sessions-cleanly/) sets the rule out. [Case #009](https://jakobchristensen.com/case-files/keep-an-agent-from-stopping-too-early/) asks for the same in two other forms: a checklist file that the agent ticks off, and a closing report that names what is still open and why.

7. **Do not ask for a go-ahead on a routine step.** [Case #009](https://jakobchristensen.com/case-files/keep-an-agent-from-stopping-too-early/) sets the rule out. Of the 104 times I had to wake an agent that had stopped too early, 21 stops ended on a question or an offer. [Case #002](https://jakobchristensen.com/case-files/rules-for-faster-sessions/) has the same rule for routine steps such as committing your own work.


## Findings that contradicted my assumptions

In these four findings the numbers did not match what a rule, a hook or a popular claim promised. Each number below is quoted from its case, where the counting is explained.

1. **Quality does not clearly break at 150k tokens.** One blog reports a sharp drop in quality at about 150k tokens of context. I sorted my messages by the size of the context at that moment and counted how many of them corrected the agent. The share of corrections stays flat up to about 130k tokens and then climbs: 14.0 % of my messages below 110k tokens, 16.3 % at 130-150k tokens and 18.3 % above 150k tokens. My size groups are 20k to 50k tokens wide, too wide to tell a sharp step at 150k from a steady slope. Above 200k tokens the share is 17.6 %, no higher than at 150-200k tokens. [Case #005](https://jakobchristensen.com/case-files/the-adventure-of-the-empty-context/) has the full count.

2. **Most of my own rules showed no measurable effect.** On 26 November I added a rule that tells the agent to hand off to a fresh session at about 120k tokens of context. It was meant to keep contexts short, yet the share of requests with a context above 150k tokens went from 17 % in the week before to 31 % in the week after. I compared several rules this way. Only the rule to run long commands in the background instead of waiting for them moved the way it intends, and even that held only when I left out the folders where I ran throwaway tests. Comparing token use per session and per request in the week before a rule with the week after it, only one of eight comparisons showed a difference. A controlled test then ran the same four tasks with and without my rules and found no difference in cost or solved tasks. [Case #001](https://jakobchristensen.com/case-files/a-study-in-tokens/) has both. The exception is [Case #003](https://jakobchristensen.com/case-files/finish-sessions-cleanly/): with its rules the agent committed and merged in 23 of 23 runs, without them in 1 of 24. A controlled test of the link rule in [Case #010](https://jakobchristensen.com/case-files/write-corrections-down-once/) found an effect too: the agent had to name files in its answers, and the rule asks it to write each file name as a clickable link. With the rule alone, 9 of 20 final answers had every file name linked. With only a hook that sends the agent back when a file name has no link, 12 of 20 did. With rule and hook together it was 15 of 20, and with neither 0 of 20.

3. **The bigger model does not save tokens.** One claim says the bigger model saves tokens because it needs fewer attempts. In my first 240 runs Opus wrote more output per run than Sonnet (median 11,316 against 8,222 tokens) and sent more requests (median 17 against 11), and in 80 more runs on larger jobs Opus again wrote more output than Sonnet (about 29,500 against 18,600 tokens per run). [Case #006](https://jakobchristensen.com/case-files/choose-the-smaller-model-first/) has the runs.

4. **A stop hook settles few stops.** A stop hook blocks the agent from ending its turn while open items remain. In the week of 1 to 7 December mine blocked a stop 331 times. After a block the agent kept working 175 times (53 %) and tried to stop again at once 156 times. In only 43 of those 175 cases were the open items that caused the block gone by the agent's next stop. That is 13 % of all blocks, and even that is no proof that the work was done. In a controlled test on small invented jobs all 10 runs solved every part with the hook and without it, so that test could not show an effect. [Case #009](https://jakobchristensen.com/case-files/keep-an-agent-from-stopping-too-early/) says why the hook is a safety net, not the cure.


## Check your own sessions

Four cases come with the script that produced their numbers. Run one on your own computer and you get the same numbers for your own work with Claude Code, so you can see whether that case's problem shows up for you too. Each script only reads your session logs or git repositories and changes nothing. The case page has the command to copy.

- [Case #001](https://jakobchristensen.com/case-files/a-study-in-tokens/#run-on-your-logs): Where do your tokens go? Requests, context size, which models used them, and whether a rule you added changed anything.
- [Case #002](https://jakobchristensen.com/case-files/rules-for-faster-sessions/#run-on-your-logs): Where does the time go? How long the agent works, how long it waits for you, and which commands take longest.
- [Case #003](https://jakobchristensen.com/case-files/finish-sessions-cleanly/#run-on-your-logs): What did your agents leave behind? Extra worktrees, branches that were never merged and commits that were never pushed.
- [Case #010](https://jakobchristensen.com/case-files/write-corrections-down-once/#run-on-your-logs): How often did an agent change your rules file, and on which days?

