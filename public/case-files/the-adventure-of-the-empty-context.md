# Start a fresh chat before context gets long

Jakob Christensen · 2026-12-11 · Online: https://jakobchristensen.com/case-files/the-adventure-of-the-empty-context/

My setup: one person on Windows 10, working alone, with changes going straight onto the main branch without a review.

Measured on 7 December 2026 in Claude Code, with two Haiku 5.5 models labelling the messages. The controlled test ran on 11 December 2026 with Sonnet 5.5.

**Short finding.** My agent seemed to get more things wrong late in long sessions, so I counted how often I had to correct it at different context sizes. Above about 150k tokens I corrected it more often (18 % of my messages against 14 % below 110k), and the same pattern shows up inside single sessions, but the rise is small and later messages may also be harder. A controlled test of the same four tasks with a fresh and with a full context found no drop in quality, only a higher price per task (0.74 dollars more at 148k tokens). So the hand-off rule rests on cost, not on quality.

**Relevant skills:** [/fresh](https://jakobchristensen.com/skills/fresh/)

Every message you send makes the agent read the whole session again, so a long conversation is slower to run. Some blogs also say its quality drops, and I wanted to know whether my own sessions show that.

I labelled 6,284 of my own messages as a correction or not, because a correction is the plainest sign that the agent's last step was wrong. The context is everything the agent holds in mind at that moment, counted in tokens.

Rule of thumb: **Hand off to a fresh chat at a natural break once the context has grown by about 30k tokens.** My sessions start at about 90k tokens, so that means handing off at about 120k tokens in total. The reason is cost only: in a controlled test a full context did not make the agent worse, but each task call cost 0.74 dollars more (1.14 dollars against 0.40 at 148k tokens).

## Does the same task go worse with a full context?

The correction rate above compares different messages, and later ones may be harder. So on 11 December I ran a controlled test. Sonnet 5.5 did four tasks from my game repository, six times each, in three ways. In the first the agent got the task right away, a fresh start. In the other two it first read real files from another corner of the repository and summarised them, and only then got the task in the same session. That made the context about 59k tokens in the second way and about 148k in the third, measured from the transcript (a fresh start was about 25k). Hidden tests that the agent never saw decided whether a task was solved. All 72 runs were valid.

| What I counted | Fresh (25k) | Full 59k | Full 148k | What it shows |
| --- | --- | --- | --- | --- |
| Tasks solved | 19 of 24 | 21 of 24 | 22 of 24 | No drop. A full context solved slightly more, but the difference from a fresh start is within chance (at 148k, 12 % more of the tasks, interval -4 % to 29 %). Two tasks were solved in every run, so only the other two could show a difference. |
| Share of hidden tests passed | 98.7 % | 99.0 % | 99.5 % | No difference beyond chance. |
| Turns per task | 31.9 | 31.0 | 30.8 | The agent did not need more steps. |
| Cost of the task call | 0.40 dollars | 0.66 dollars | 1.14 dollars | Higher, and the intervals exclude zero: 0.26 dollars more (interval 0.20-0.31) at 59k and 0.74 dollars more (0.68-0.79) at 148k. |
| Cost including the reading before | 0.40 dollars | 0.84 dollars | 1.69 dollars | Filling the context cost 0.18 and 0.55 dollars per run on top. |

So in this test a full context did not make the agent worse, it made the same work more expensive, because every step reads the whole context again. Per solved task the cost was 0.51 dollars fresh and 1.85 dollars at 148k with the reading included. On the hardest task a fresh start solved 2 of 6 and the two fuller contexts 5 and 4, which I read as chance with six runs per cell.

This does not contradict the 18 % against 14 % above. Those are my real sessions, where a long context also means later and harder work, and where some corrections may come from my own impatience. The test holds the task fixed and finds nothing at 148k, so what is left of the rise is either small or comes from something other than the size.

## Rules for your agent

*Paste into CLAUDE.md or AGENTS.md.*

Claude Code reads CLAUDE.md and Codex reads AGENTS.md at the start of every session, and Claude Code reads AGENTS.md only when there is no CLAUDE.md. Paste the rules into the file your agent reads.

1. **Hand off at a natural break once the context has grown.** *Evidence: Tested.* Note the context size at the start of the session. At a natural break, once the context has grown by about 30k tokens since then and the current request is done, write a handoff file with the goal, what is done, what is open and the exact paths, then start the next part in a new session. In Claude Code, the command `/context` shows the current size, and the setting `autoCompactWindow` sets how full the context gets before Claude Code summarises it on its own, which is not a handoff.

   Why: Every message makes the agent read the whole session again, so a full context costs more. In a controlled test of the same four tasks, a context of 148k tokens solved as many tasks as a fresh start, but each task call cost 0.74 dollars more (1.14 dollars against 0.40). My sessions already start at about 90k tokens, so 120k in total means about 30k of real work. I did not measure that this beats waiting longer, and I no longer claim that the agent gets worse.

2. **Finish the current request first.** *Evidence: My preference.* Do not hand off in the middle of a task. Finish the request, commit, and only then write the handoff.

   Why: A handoff file is easiest to write when nothing is half done, and the next session does not inherit a task that stopped in the middle. I did not measure handoffs in the middle of a task, so this rule rests on that reasoning, not on a number.

## What these rules cost

Every line in a rule file is read on every request. The two rules above, as you download them, are 617 characters, which is roughly 154 tokens. The [/fresh](https://jakobchristensen.com/skills/fresh/) skill writes that handoff file in a fixed way.

## Claims checked

| Claim | Measured |
| --- | --- |
| "Quality drops sharply at about 150k tokens." One blog's observation with an older model. | Not clearly. The correction rate is flat up to about 130k (13.5-15.5 %), then rises to 19.0 % at 150-200k, and the largest jump from one context size to the next, from 16.3 % to 19.0 %, is at 150k. The size groups in the table are too wide to tell a sharp step from a steady slope, and above 200k the rate does not rise further. Within the same sessions, the rate was 11.6 % for messages below 110k and 17.3 % for messages above 150k. The rise is small, and I cannot tell whether the long context or the harder late tasks cause it. |
| "A fresh chat needs fewer corrections than a long one." | Not on the same task up to about 150k tokens. Sonnet 5.5 solved 19 of 24 tasks from a fresh start, 21 of 24 at about 59k and 22 of 24 at about 148k, so no drop showed. A full context made each task call more expensive, 0.40 dollars fresh and 1.14 dollars at 148k. See the section on the controlled test. |

## How the numbers were measured

### Summary

- I labelled all 6,284 of my own messages that followed an agent step, from 593 Claude Code sessions in two projects (my game project with 4,971 messages and this website with 1,313), and sorted them into six context sizes. A first round of 300 messages gave similar numbers, and this larger one replaces it.
- The numbers show the problem, not whether the rule fixed it.

### Measurements

| Context size at the agent's previous step | Corrections | Rate | 95 % interval |
| --- | --- | --- | --- |
| Under 90k | 56 of 362 | 15.5 % | 12.1-19.6 % |
| 90-110k | 139 of 1,027 | 13.5 % | 11.6-15.8 % |
| 110-130k | 201 of 1,378 | 14.6 % | 12.8-16.5 % |
| 130-150k | 218 of 1,337 | 16.3 % | 14.4-18.4 % |
| 150-200k | 235 of 1,240 | 19.0 % | 16.9-21.2 % |
| Above 200k | 165 of 940 | 17.6 % | 15.3-20.1 % |

A message counts as a correction here only when both helpers labelled it one. If one helper is enough, the rates for the same six context sizes, in the same order, are 20.2 %, 17.1 %, 18.4 %, 20.1 %, 22.8 % and 20.7 %. Pooled, the correction rate is 14.0 % below 110k (12.3-16.0 %) and 18.3 % above 150k (16.8-20.0 %), and these two intervals do not overlap.

### Same session, early against late

I also compared each session with itself, because sessions differ in how hard the work is. In the 207 sessions with messages both under 110k and above 150k, early messages (below 110k) needed a correction in 80 of 691 cases (11.6 %, 95 % interval 9.4-14.2 %) and late ones (above 150k) in 212 of 1,222 (17.3 %, 15.3-19.6 %). The late rate was higher in 75 sessions, lower in 45 and equal in 87. If early and late were alike, a split like 75 against 45 would come up by chance in less than one case in a hundred (sign test, p = 0.008). The odds of a correction were 1.54 times as high late as early (Mantel-Haenszel odds ratio). Per project, the correction rate went from early to late from 12.9 % to 17.4 % in the game and from 16.5 % to 25.9 % on this website.

### Method and limitations

- Two small models (Haiku) labelled every message blind: they saw the agent's last 400 characters and my message, not the context size, and chose "no correction" when unsure. They agreed on 96.3 % of the 6,284 messages. When the first 300 were labelled again, 280 got the same result. In that first round I read 8 of the corrections myself: 6 were clear and 2 borderline. The other labels are not checked by a person.
- A correction means I corrected, complained about, or repeated a demand about the agent's previous step. Messages over 1,500 characters and automatic hook messages are left out.
- Later messages often belong to harder tasks, which alone could raise the rate. The comparison inside one session removes the differences between sessions but not that one.
- The intervals treat every message as independent, but messages from one session resemble each other, so the true intervals are wider. The comparison across sessions does not need that assumption. Most sessions start at about 90k tokens, so only 362 messages (6 %) fall under 90k.
- Later in a session there is more the agent can get wrong or that I can repeat, and I may get more impatient myself. Both could raise the rate without the context size being the cause, and I did not separate them.
- I did not record which model or window size each session used. Sessions above 200k tokens exist in the data, so those ran with a larger window. The Claude Code docs I read on 9 December 2026 say current models have a 1M window and compact on their own, by default near 400k, and call managing the context aggressively old advice, while still recommending `/clear` between tasks. This page asks not whether you run out of space but whether the agent gets worse as the context grows.
- The controlled test: Sonnet 5.5 only, four tasks from one game repository, 6 runs per task and way, so 24 per way, and only tasks that the model solves in some but not all runs can show a difference. Two of the four tasks were solved in every run. The intervals come from a bootstrap over runs, split by task.
- The full context was built by letting the agent read and summarise 4-30 KB source files that had nothing to do with the task. That is realistic in size but not the same as a long working session with dead ends, corrections and old decisions. It tests the size, not the mess.
- Context sizes are the measured start context of the task, not the size during the run. The 16 runs of a first trial with 2 runs per task for the fresh start and the 148k way count as runs 1 and 2 of those cells. Runs that failed for reasons of my machine (a full disk, a crash of the test program) were removed and repeated: 2 of the 16 trial runs and 5 of the study runs. An even earlier attempt was thrown away entirely because the test program was not installed, and the test runs use their own installation of the packages from the lock file.
- The first version of the hand-off rule also gave a quality reason, the rise in corrections above 150k tokens. The controlled test found no drop in solved tasks at 148k tokens, so I dropped that reason. The rule stays, with the cost of 0.74 dollars more per task as its only reason.
- One person, one machine, two projects.

## Sources

- [Geoffrey Huntley, redlining](https://ghuntley.com/redlining/): observed a quality drop at about 147k-152k tokens with an older model, his observation and not a measurement
- [Drew Breunig, Context Inertia](https://www.dbreunig.com/2026/10/14/context-inertia.html): long-running research loops that were allowed to forget did better, not a coding session
- [Amp, 200k tokens is plenty](https://ampcode.com/200k-tokens-is-plenty): recommends short single-purpose threads
