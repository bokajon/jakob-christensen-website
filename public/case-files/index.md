# Case Files

Jakob Christensen · 2026-12-08 · Online: https://jakobchristensen.com/case-files/

My setup: one person on Windows 10, about 40 to 100 Claude Code sessions a day, working alone, with changes going straight onto the main branch without a review.

Compiled on 8 December 2026 from the nine cases below.

I use coding agents all day, and I kept wondering which of my habits and rules actually help. So I measured them, and the Case Files are nine case studies from that work with Claude Code and Codex. All numbers are mine, from one person on Windows with many sessions running in parallel.

Each case ends in rules you can paste into the file your agent reads at the start of every session, the rules file, and sometimes in habits for you. Under every rule a Why line says what I counted or why I think the rule works, so you can judge whether it fits your own setup before you copy it. The chapter How the numbers were measured at the bottom of a case says how I counted, for example in [Case #005](https://jakobchristensen.com/case-files/the-adventure-of-the-empty-context/), where two small models labelled 6,284 of my messages as a correction or not.

## Rules that come back

Seven rules show up in more than one case. Each line names the case that sets the rule out and the cases that use or mention it.

1. **Test only what changed before a commit.** [Case #002](https://jakobchristensen.com/case-files/rules-for-faster-sessions/) sets the rule out. [Case #004](https://jakobchristensen.com/case-files/keep-many-sessions-stable/) repeats it because full test runs on every commit stack up when several sessions commit at the same time, and [Case #001](https://jakobchristensen.com/case-files/a-study-in-tokens/) mentions it because everything the agent reads is sent again with every later request.

2. **Run long commands in the background.** [Case #002](https://jakobchristensen.com/case-files/rules-for-faster-sessions/) sets the rule out. [Case #001](https://jakobchristensen.com/case-files/a-study-in-tokens/) shows a second reason, because each time the agent checks whether a command is done, it sends a new request that carries the whole conversation. [Case #009](https://jakobchristensen.com/case-files/keep-an-agent-from-stopping-too-early/) adds the other half: the agent must not end its turn while a job it started is still running.

3. **Hand off to a fresh session at a natural break once the context is large.** [Case #005](https://jakobchristensen.com/case-files/the-adventure-of-the-empty-context/) sets the rule out, and [Case #001](https://jakobchristensen.com/case-files/a-study-in-tokens/) links to it and adds the habit of starting fresh from a handoff file after a long break.

4. **Keep the rules file short.** [Case #010](https://jakobchristensen.com/case-files/write-corrections-down-once/) sets the rule out. [Case #001](https://jakobchristensen.com/case-files/a-study-in-tokens/) links to it because every line goes out with every request, [Case #003](https://jakobchristensen.com/case-files/finish-sessions-cleanly/) because six pasted rules cost space in every session, and [Case #008](https://jakobchristensen.com/case-files/run-claude-code-and-codex-side-by-side/) because Codex stops reading rules files after 32 KiB in total.

5. **Give each parallel session its own worktree.** [Case #001](https://jakobchristensen.com/case-files/a-study-in-tokens/) sets the rule out, and [Case #008](https://jakobchristensen.com/case-files/run-claude-code-and-codex-side-by-side/) applies it to Claude Code and Codex side by side with a branch prefix per agent. Three more cases cover what a worktree needs afterwards: [Case #002](https://jakobchristensen.com/case-files/rules-for-faster-sessions/) links node_modules into a new one, [Case #003](https://jakobchristensen.com/case-files/finish-sessions-cleanly/) checks the branch before one is removed, and [Case #004](https://jakobchristensen.com/case-files/keep-many-sessions-stable/) gives each dev server its own fixed port.

6. **Never report done while something is open.** [Case #003](https://jakobchristensen.com/case-files/finish-sessions-cleanly/) sets the rule out. [Case #009](https://jakobchristensen.com/case-files/keep-an-agent-from-stopping-too-early/) asks for the same in two other forms, a checklist file that the agent ticks off and a closing report that names what is still open and why.

7. **Do not ask for a go-ahead on a routine step.** [Case #009](https://jakobchristensen.com/case-files/keep-an-agent-from-stopping-too-early/) sets the rule out and counts that 21 of the 104 stops ended on a question or an offer. [Case #002](https://jakobchristensen.com/case-files/rules-for-faster-sessions/) has the same rule for routine steps such as a commit of your own work.

## Findings that contradicted my assumptions

In four cases the numbers did not match what a rule, a hook or a popular claim promised. Each number below is quoted from its case, where the counting is explained.

1. **Quality does not break at 150k tokens.** One blog reports a sharp drop in quality at about 150k tokens of context. In my messages the share that corrected the agent rises gradually instead: 14.0 % below 110k, 16.3 % at 130-150k and 18.3 % above 150k, and it does not jump at 150k. [Case #005](https://jakobchristensen.com/case-files/the-adventure-of-the-empty-context/) has the full count.

2. **Most of my own rules showed no measurable effect.** I switched on the handoff rule to keep contexts short, and the share of requests with a context above 150k went from 17 % in the week before to 31 % in the week after, the opposite of the intent. Of the rules I compared, only the one on waiting in the background moved the way it intends. Usage per session and per request showed no difference in six of eight comparisons. [Case #001](https://jakobchristensen.com/case-files/a-study-in-tokens/) shows the comparison.

3. **The bigger model does not save tokens.** One claim says the bigger model saves tokens because it needs fewer attempts. In my 240 runs Opus wrote more output per run than Sonnet (median 11,316 against 8,222 tokens) and sent more requests (median 17 against 11). [Case #006](https://jakobchristensen.com/case-files/choose-the-smaller-model-first/) has the runs.

4. **A stop hook closes few stops for good.** A stop hook blocks the agent from ending its turn while open items remain. In the week of 1 to 7 December mine blocked a stop 331 times. The agent kept working 175 times (53 %), stopped again at once 156 times and was closed for good only 43 times, which is 13 % of the blocks. [Case #009](https://jakobchristensen.com/case-files/keep-an-agent-from-stopping-too-early/) says why the hook is a safety net and not the cure.

## The nine cases

- [Case #001: A Study in Tokens](https://jakobchristensen.com/case-files/a-study-in-tokens/): 5 Rules + 6 Habits to reduce Agent Usage
- [Case #002: A Scandal in Slow Motion](https://jakobchristensen.com/case-files/rules-for-faster-sessions/): 6 Rules + 3 Habits to speed up Agent Sessions
- [Case #003: His Last Commit](https://jakobchristensen.com/case-files/finish-sessions-cleanly/): 6 Rules + 3 Habits to finish Agent Sessions cleanly
- [Case #004: The Sign of the Many](https://jakobchristensen.com/case-files/keep-many-sessions-stable/): 7 Rules to keep parallel Agent Sessions stable
- [Case #005: The Adventure of the Empty Context](https://jakobchristensen.com/case-files/the-adventure-of-the-empty-context/): 2 Rules to hand off to a fresh chat before the context gets long
- [Case #006: The Adventure of the Two Consultants](https://jakobchristensen.com/case-files/choose-the-smaller-model-first/): 2 Rules + 2 Habits to choose between the bigger and the smaller model
- [Case #007: The Adventure of the Blue Carbuncle](https://jakobchristensen.com/case-files/price-every-line-of-your-rules/): 4 Rules + 2 Habits to price every line of your rules and hooks
- [Case #008: A Case of Identity](https://jakobchristensen.com/case-files/run-claude-code-and-codex-side-by-side/): 2 Rules + 4 Habits to run Claude Code and Codex side by side
- [Case #009: The Adventure of Silver Blaze](https://jakobchristensen.com/case-files/keep-an-agent-from-stopping-too-early/): 4 Rules + 3 Habits to keep an agent from stopping too early
- [Case #010: The Adventure of the Second Stain](https://jakobchristensen.com/case-files/write-corrections-down-once/): 7 Rules + 5 Habits to write each correction down once and keep your rules file short

## Measure it yourself

For these cases a script of mine produced a number that the case quotes, and it runs on your own Claude Code session files or repositories. Each one only reads and changes nothing. The page of the case says how to start it.

- [Case #001](https://jakobchristensen.com/case-files/a-study-in-tokens/#run-on-your-logs): measure-tokens.mjs: requests, context size, where the usage went and a before and after check
- [Case #002](https://jakobchristensen.com/case-files/rules-for-faster-sessions/#run-on-your-logs): measure-session-time.mjs: agent time, your reply time and command times
- [Case #003](https://jakobchristensen.com/case-files/finish-sessions-cleanly/#run-on-your-logs): count-loose-ends.mjs: extra worktrees, unmerged branches and commits on no remote
- [Case #010](https://jakobchristensen.com/case-files/write-corrections-down-once/#run-on-your-logs): count-rule-file-edits.mjs: how often an agent edited your rules file, and on which days

## How this page was compiled

Every number on this page is copied word for word from the case it links to, and none was measured again for this page. I found the seven recurring rules by reading the rule titles of all nine cases and keeping only those that I could find in at least two of them. The four findings are results where a case says that its own numbers did not match a rule, a hook or a claim.
