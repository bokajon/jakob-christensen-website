# Case Files

Jakob Christensen · 2026-12-11 · Online: https://jakobchristensen.com/case-files/

My setup: one person on Windows 10, working alone, with no review by anyone else before work is merged.

Compiled on 11 December 2026 from the ten cases below.

Rules for coding agents are easy to write and hard to check. So I measured which of my own rules and habits for Claude Code and Codex actually help, and turned what I found into ten cases you can learn from and copy.

Each case ends in rules you can paste into your rules file, and some also end in habits for you. Under every rule a Why line says what I counted or why I think it works, so you can judge whether it fits your setup. Each case also has a chapter, How the numbers were measured, that shows how I counted. In [Case #005](https://jakobchristensen.com/case-files/the-adventure-of-the-empty-context/), for example, two small models sorted 6,284 of my messages into corrections and everything else.

## Start here

Pick the problem that sounds like yours. Each one leads to the case that measured it, a skill that does the work for you, and a rule you can paste into your rules file.

### My agent stops too early

It ends a job with work still left, and I have to type "continue" to get it going again.

- Case: [Case #009](https://jakobchristensen.com/case-files/keep-an-agent-from-stopping-too-early/) - The Half-Eaten Dinner
- Skill: [/am-i-done](https://jakobchristensen.com/skills/am-i-done/) - Checks whether the whole task is finished before you close the chat

Rule for your agent: Wait only for what will wake you, and check everything else yourself. You may end your turn to wait for something that reports back and wakes you, such as a background command, a timer or a helper agent. If nothing will report back, for example a run in another window or a file that nobody announces, check it yourself with short checks until the result is there. Report only after you have read the result.

### My usage limit runs out

Every helper agent has its own context and costs on every request it makes.

- Case: [Case #001](https://jakobchristensen.com/case-files/a-study-in-tokens/) - The Empty Wallet
- Skill: [/cheap-agents](https://jakobchristensen.com/skills/cheap-agents/) - Decides if a helper agent is worth it, and which model is good enough

Rule for your agent: When you hand a job to a helper agent and the job has a clear brief and a test or check that says whether it worked, start the helper on the smaller model.

### I repeat the same corrections

A correction I gave last week is gone in the next session, so I give it again.

- Case: [Case #010](https://jakobchristensen.com/case-files/write-corrections-down-once/) - The Broken Record
- Skill: [/now-and-then](https://jakobchristensen.com/skills/now-and-then/) - Remembers decisions and open points, so every session knows them

Rule for your agent: When your human gives you the same correction a second time, write it into the rules file in that turn as one short line that says what you do and when. First search the file for a line that already covers the topic, and sharpen that line without making it longer if its trigger fits the moment. Then add a check that runs when you finish, for example a Stop hook that sends you back when a reply names a file without a link.

### Parallel sessions overwrite each other

Two sessions working in the same folder could overwrite each other's changes. In my test of 12 pairs of sessions nothing was lost, with or without the rule, but the tasks were short.

- Case: [Case #001](https://jakobchristensen.com/case-files/a-study-in-tokens/) - The Empty Wallet
- Skill: [/lanes](https://jakobchristensen.com/skills/lanes/) - Keeps agent sessions from overwriting each other's work in one repo

Rule for your agent: If you run several sessions on one repository at the same time, give each its own worktree and branch, and merge one branch at a time into the main branch.

### I never know when a session is really finished

The agent says "done" while work is still unmerged, unpushed or waiting.

- Case: [Case #003](https://jakobchristensen.com/case-files/finish-sessions-cleanly/) - The Unsigned Letter
- Skill: [/stamped](https://jakobchristensen.com/skills/stamped/) - Puts a ✓ check mark on finished sessions in Claude Code Desktop

Rule for your agent: Never report "done" while something is open. Before you report completion, check your task's required checks, open questions and uncommitted changes, and do not change unrelated work to satisfy this.

## 5 skills for almost everyone

If none of the problems above fits, these five help in most setups.

- [/fresh](https://jakobchristensen.com/skills/fresh/) - This skill moves your work to a fresh agent session at a natural break, such as after a long conversation, a long pause, a change of topic or a finished task.
- [/lie-detector](https://jakobchristensen.com/skills/lie-detector/) - This skill has the agent measure every claim about speed, size, share, ranking or unused code in your software, and mark what it could not measure as "not checked".
- [/am-i-done](https://jakobchristensen.com/skills/am-i-done/) - This skill goes through everything the chat set in motion and lists what is still open: requests you made that were never done, sessions that still run or wait for you, and work that is uncommitted, merged into the main branch or deployed.
- [/now-and-then](https://jakobchristensen.com/skills/now-and-then/) - This skill writes down what you decide about a project in a dated log (DECISIONS.md) and keeps the current state and the open points in a short second file (STATE.md).
- [/cheap-agents](https://jakobchristensen.com/skills/cheap-agents/) - This skill makes the agent decide first whether a helper is worth it at all, and then pick the cheapest model that still does the job well.

## The cases

- [Case #001: The Empty Wallet](https://jakobchristensen.com/case-files/a-study-in-tokens/): 4 Rules + 5 Habits to reduce Agent Usage
- [Case #002: The Stopwatch](https://jakobchristensen.com/case-files/rules-for-faster-sessions/): 5 Rules + 3 Habits to speed up Sessions
- [Case #003: The Unsigned Letter](https://jakobchristensen.com/case-files/finish-sessions-cleanly/): 6 Rules + 3 Habits to finish Sessions cleanly
- [Case #004: The Overturned Chairs](https://jakobchristensen.com/case-files/keep-many-sessions-stable/): 7 Rules to keep parallel Sessions stable
- [Case #005: The Overflowing Notebook](https://jakobchristensen.com/case-files/the-adventure-of-the-empty-context/): 2 Rules to hand off to a fresh chat before the context gets long
- [Case #006: The Two Business Cards](https://jakobchristensen.com/case-files/choose-the-smaller-model-first/): 2 Rules + 2 Habits to choose between the bigger and the smaller model
- [Case #007: The Itemised Receipt](https://jakobchristensen.com/case-files/price-every-line-of-your-rules/): 4 Rules + 2 Habits to price every line of your rules and hooks
- [Case #008: The Three Hats](https://jakobchristensen.com/case-files/run-claude-code-and-codex-side-by-side/): 3 Rules + 4 Habits to run three coding agents with one in charge
- [Case #009: The Half-Eaten Dinner](https://jakobchristensen.com/case-files/keep-an-agent-from-stopping-too-early/): 4 Rules + 1 Habit to keep an agent from stopping too early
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


## What I believed vs. what I measured

Before each case I held a belief about how coding agents behave. Here it stands next to what I measured, one row per case. Each result is quoted in short from its case, where the counting is explained.

| Case | Belief | Test | Result |
| --- | --- | --- | --- |
| [Case #001: The Empty Wallet](https://jakobchristensen.com/case-files/a-study-in-tokens/) | My rules for the agent lower my usage. | I compared the weeks before and after I added them, ran a controlled test of the rules, and later tested single rules and habits in short runs. | Only the rule on running long commands in the background moved the way it should, and only with my throwaway test folders left out. The controlled test found no difference in cost or in solved tasks. The short tests agreed in part: two sessions in one folder lost nothing with or without the worktree rule (12 pairs), and three small tasks cost less in one session than in three fresh ones (0.145 against 0.204 dollars per run). After a break of 73 minutes the first request cost 0.62 to 0.63 dollars in the old session and 0.045 dollars in a fresh one with a handoff, and compacting after the cache had expired cost 0.21 dollars against 0.07 when warm. |
| [Case #002: The Stopwatch](https://jakobchristensen.com/case-files/rules-for-faster-sessions/) | My agent sessions feel slow. | I measured where the time of my sessions went in October and November. | The agent was working 59 % of the time and waiting for my answer the other 41 %. |
| [Case #003: The Unsigned Letter](https://jakobchristensen.com/case-files/finish-sessions-cleanly/) | When an agent says "done", its work is merged. | I counted the branches in my repositories that were not merged into main, and ran a controlled test with and without the rules. | 68 branches were not merged. In the test the agent committed and merged in 23 of 23 runs with the rules and in 1 of 24 without them. |
| [Case #004: The Overturned Chairs](https://jakobchristensen.com/case-files/keep-many-sessions-stable/) | Running many sessions side by side crashes my Claude app. | I counted the Windows low-memory warnings before and after I cleaned up leftover programs, and compared the crashes with the warnings. | About 24 warnings a day before the cleanup and about 2 a day after it. 19 of 20 crash or hang events lay within 30 minutes of a warning, which is a match in time and no proof of cause. |
| [Case #005: The Overflowing Notebook](https://jakobchristensen.com/case-files/the-adventure-of-the-empty-context/) | The agent gets worse as the context grows. | I sorted my own messages by the context size at that moment and counted corrections, then ran a controlled test of the same four tasks at a fresh and at a full context. | In real sessions the share of my messages that corrected the agent rose from 14.0 % below 110k tokens of context to 18.3 % above 150k tokens, then stayed flat. In the controlled test a context of 148k tokens solved as many tasks as a fresh start (22 of 24 against 19 of 24), but each task call cost 0.74 dollars more (1.14 against 0.40 dollars). |
| [Case #006: The Two Business Cards](https://jakobchristensen.com/case-files/choose-the-smaller-model-first/) | The bigger model saves tokens because it needs fewer attempts. | I ran 22 real coding jobs on four setups, 240 runs first and 80 more on larger jobs. | Opus wrote more output per run than Sonnet (median 11,316 against 8,222 tokens) and sent more requests (median 17 against 11). |
| [Case #007: The Itemised Receipt](https://jakobchristensen.com/case-files/price-every-line-of-your-rules/) | Rules that the cache holds cost nothing. | I read the price list and ran five bug fixes at four start sizes, from no extra text to about 43,000 extra tokens. | They cost something. A cache read costs a twentieth of the input price on Sonnet 5.5, and each thousand extra tokens cost about 0.55 cents per task. |
| [Case #008: The Three Hats](https://jakobchristensen.com/case-files/run-claude-code-and-codex-side-by-side/) | Claude Code does not read AGENTS.md. | I read the documentation of the agents on 9 December 2026 and ran a marker-word test of 6 runs on Haiku. | Wrong, with a condition. From version 2.1.277 Claude Code reads AGENTS.md, but only when there is no CLAUDE.md. The test agreed: with both files Claude Code gave only the CLAUDE.md word (2 of 2 runs), with only AGENTS.md the AGENTS.md word (2 of 2). |
| [Case #009: The Half-Eaten Dinner](https://jakobchristensen.com/case-files/keep-an-agent-from-stopping-too-early/) | A hook that blocks the end of a turn fixes early stopping. | I read the log of my stop hook for a week and ran a controlled test of 10 runs. | The hook blocked a stop 331 times. In only 43 of the 175 cases where the agent kept working were the open items gone at its next stop. In the test every run solved every part, so it could not show an effect. |
| [Case #010: The Broken Record](https://jakobchristensen.com/case-files/write-corrections-down-once/) | A rule in the rules file is enough to stop a repeated correction. | I ran a controlled test of 80 runs with a link rule, a link check, both, and neither. | The rule helps with the first reply but is not enough. In the last reply 9 of 20 runs were fully linked with the rule alone, 12 with the check alone and 15 with both. |

## Where the skills run

Which agents and systems each skill has been used with. Anything I have not tried is shown as not tested.

| Skill | Claude Code CLI | Claude Code Desktop | Codex | Windows | macOS | Linux |
|---|---|---|---|---|---|---|
| [/mission-brief](https://jakobchristensen.com/skills/mission-brief/) | yes | yes | yes | my system | not tested | not tested |
| [/cheap-agents](https://jakobchristensen.com/skills/cheap-agents/) | yes | yes | yes | my system | not tested | not tested |
| [/lanes](https://jakobchristensen.com/skills/lanes/) | yes | yes | commit failed | needs Windows | no | no |
| [/fresh](https://jakobchristensen.com/skills/fresh/) | yes | yes | yes | my system | not tested | not tested |
| [/now-and-then](https://jakobchristensen.com/skills/now-and-then/) | yes | yes | yes | my system | not tested | not tested |
| [/touch-grass](https://jakobchristensen.com/skills/touch-grass/) | yes | yes | yes | my system | not tested | not tested |
| [/cold-case](https://jakobchristensen.com/skills/cold-case/) | not tested | yes | not tested | my system | not tested | not tested |
| [/chop-shop](https://jakobchristensen.com/skills/chop-shop/) | yes | yes | yes | my system | not tested | not tested |
| [/sprite-shop](https://jakobchristensen.com/skills/sprite-shop/) | yes | yes | yes | my system | not tested | not tested |
| [/kiln](https://jakobchristensen.com/skills/kiln/) | yes | yes | yes | my system | not tested | not tested |
| [/workaround](https://jakobchristensen.com/skills/workaround/) | yes | yes | yes | my system | not tested | not tested |
| [/reroll](https://jakobchristensen.com/skills/reroll/) | yes | yes | yes | my system | not tested | not tested |
| [/cleanup-crew](https://jakobchristensen.com/skills/cleanup-crew/) | not tested | yes | not tested | my system | not tested | not tested |
| [/strays](https://jakobchristensen.com/skills/strays/) | yes | yes | yes | my system | not tested | not tested |
| [/tidy-sessions](https://jakobchristensen.com/skills/tidy-sessions/) | not tested | yes | not tested | my system | not tested | not tested |
| [/tidy-worktrees](https://jakobchristensen.com/skills/tidy-worktrees/) | yes | yes | yes | my system | not tested | not tested |
| [/stamped](https://jakobchristensen.com/skills/stamped/) | not tested | yes | not tested | my system | not tested | not tested |
| [/attic](https://jakobchristensen.com/skills/attic/) | not tested | yes | not tested | my system | not tested | not tested |
| [/morning-paper](https://jakobchristensen.com/skills/morning-paper/) | not tested | yes | not tested | needs Windows | no | no |
| [/lost-and-found](https://jakobchristensen.com/skills/lost-and-found/) | yes | yes | not tested | my system | not tested | not tested |
| [/fingerprints](https://jakobchristensen.com/skills/fingerprints/) | yes | yes | yes | my system | not tested | not tested |
| [/nothing-lost](https://jakobchristensen.com/skills/nothing-lost/) | yes | yes | yes | my system | not tested | not tested |
| [/lie-detector](https://jakobchristensen.com/skills/lie-detector/) | yes | yes | yes | my system | not tested | not tested |
| [/blindfold](https://jakobchristensen.com/skills/blindfold/) | yes | yes | yes | my system | not tested | not tested |
| [/measure-ui](https://jakobchristensen.com/skills/measure-ui/) | yes | yes | yes | my system | not tested | not tested |
| [/media-review](https://jakobchristensen.com/skills/media-review/) | yes | yes | yes | my system | not tested | not tested |
| [/am-i-done](https://jakobchristensen.com/skills/am-i-done/) | not tested | yes | not tested | my system | not tested | not tested |
| [/sweep](https://jakobchristensen.com/skills/sweep/) | yes | yes | yes | needs Windows | no | no |
| [/unrobot](https://jakobchristensen.com/skills/unrobot/) | yes | yes | yes | my system | not tested | not tested |

I tested every skill in Claude Code Desktop on Windows 10, which is the only system I have tried. The CLI and Codex columns show yes where the Skills page tags the skill for those agents. A skill tagged for Claude Code Desktop only is shown as not tested in the CLI and in Codex. For /lanes I ran it in Codex: it created the worktree and the branch, but the sandbox blocked the commit, so the integration script was not run.

## New since

Changes you can see.

- 2026-12-11: Case #005 now has a controlled test: the same four tasks with a fresh and with a full context, 72 runs on Sonnet 5.5.
- 2026-12-11: The Case Files list starts with five common problems, each with the case that measured it, a skill and a rule to paste.
- 2026-12-11: Every skill page has a fact sheet that says what the skill reads, writes and deletes.
- 2026-12-11: Case #006 opens with a short finding box, and its chart titles state the result.
- 2026-12-11: Skill pages got process diagrams, for example for /mission-brief, /morning-paper, /reroll, /workaround, /stamped, /sweep and /sprite-shop.

## Check your own sessions

Four cases come with the script that produced their numbers. Run one on your own computer and you get the same numbers for your own work with Claude Code, so you can see whether that case's problem shows up for you too. Each script only reads your session logs or git repositories and changes nothing. The case page has the command to copy.

- [Case #001](https://jakobchristensen.com/case-files/a-study-in-tokens/#run-on-your-logs): Where do your tokens go? Requests, context size, which models used them, and whether a rule you added changed anything.
- [Case #002](https://jakobchristensen.com/case-files/rules-for-faster-sessions/#run-on-your-logs): Where does the time go? How long the agent works, how long it waits for you, and which commands take longest.
- [Case #003](https://jakobchristensen.com/case-files/finish-sessions-cleanly/#run-on-your-logs): What did your agents leave behind? Extra worktrees, branches that were never merged and commits that were never pushed.
- [Case #010](https://jakobchristensen.com/case-files/write-corrections-down-once/#run-on-your-logs): How often did an agent change your rules file, and on which days?

