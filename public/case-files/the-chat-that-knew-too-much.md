*Case #005: The Chat That Knew Too Much*

# Start a fresh chat before the context gets long

Jakob Christensen · 2026-12-13 · Online: https://jakobchristensen.com/case-files/the-chat-that-knew-too-much/

**Relevant skills:** [/fresh](https://jakobchristensen.com/skills/fresh/)

My setup: one person on Windows 10, working alone, with changes going straight onto the main branch without a review.

Measured on 7 December 2026 in Claude Code, with two Haiku 5.5 models labeling the messages. The controlled test ran on 11 December 2026 with Sonnet 5.5.

**Short finding.** My agent seemed to get more things wrong late in long sessions, so I counted how often I had to correct it at different context sizes. Above about 150k tokens I corrected it more often (18 % of my messages against 14 % below 110k), but the rise is small and later messages may also be harder.

A controlled test of the same four tasks with a fresh and with a full context found no drop in quality, only a higher price per task (0.74 dollars more at 148k tokens).

So the handoff rule rests mainly on cost, and its point of about 150k tokens sits where my corrections began to rise.

Some blogs say the quality of a long conversation with an agent drops, and I wanted to know whether my own sessions show that.

I had two small models label 6,284 of my own messages as a correction or not, because a correction is the plainest sign that the agent's last step was wrong. The context is everything the agent holds in mind at that moment, counted in tokens.

When to hand off: **Hand off to a fresh chat at a natural break once the context reaches about 150k tokens.**

## Does the same task go worse with a full context?

The correction rate above compares different messages, and later ones may be harder. So on 11 December I ran a controlled test. Sonnet 5.5 did four tasks from my game repository, six times each, in three ways. In the first the agent got the task right away, a fresh start. In the other two it first read real files from another corner of the repository and summarized them, and only then got the task in the same session. That made the context about 59k tokens in the second setup and about 148k in the third, measured from the transcript (a fresh start was about 25k). Hidden tests that the agent never saw decided whether a task was solved. All 72 runs were valid.

| What I counted | Fresh (25k) | Full 59k | Full 148k | What it shows |
| --- | --- | --- | --- | --- |
| Tasks solved | 19 of 24 | 21 of 24 | 22 of 24 | No drop. A full context solved slightly more, but the difference from a fresh start is within chance (at 148k, 12.5 percentage points more of the tasks, interval -4 to 29 percentage points). |
| Share of hidden tests passed | 98.7 % | 99.0 % | 99.5 % | No difference beyond chance. |
| Turns per task | 31.9 | 31.0 | 30.8 | The agent did not need more steps. |
| Cost of the task call | 0.40 dollars | 0.66 dollars | 1.14 dollars | Higher, and the intervals exclude zero: 0.26 dollars more (interval 0.20-0.31) at 59k and 0.74 dollars more (0.68-0.79) at 148k. |
| Cost including the reading before | 0.40 dollars | 0.84 dollars | 1.69 dollars | Filling the context cost 0.18 and 0.55 dollars per run on top. |

So in this test a full context did not make the agent worse. It made the same work more expensive, because every step reads the whole context again. Per solved task the cost was 0.51 dollars fresh and 1.85 dollars at 148k with the reading included.

This does not contradict the 18 % against 14 % above. The test holds the task fixed and finds nothing at 148k, so what is left of the rise is either small or comes from something other than the size.

## Rules for your agent

*Paste into CLAUDE.md or AGENTS.md.*

Paste the rules into the file your agent reads at the start of every session: CLAUDE.md for Claude Code, AGENTS.md for Codex.

1. **Hand off at a natural break once the context is large.** *Evidence: Tested.* At a natural break, once the context reaches about 150k tokens and the current request is done, write a handoff file with the goal, what is done, what is open and the exact paths, then start the next part in a new session. After a break of over an hour, hand off from about 60k tokens. In Claude Code, the command `/context` shows the current size, and the setting `autoCompactWindow` sets how full the context gets before Claude Code summarizes it on its own, which is not a handoff.

   Why: Every message makes the agent read the whole session again, so a full context costs more. In a controlled test of the same four tasks, a context of 148k tokens solved no fewer tasks than a fresh start, but each task cost 0.74 dollars more (1.14 dollars against 0.40). I put the handoff at about 150k tokens because quality held up to that size in the test, and in my own sessions corrections rose only above it (18 % of my messages above 150k tokens against 14 % below 110k). A separate test of a break of over an hour found that a fresh session started from a handoff cost 0.045 dollars for its first request against 0.63 dollars for resuming the old one (see [Case #001, habit 2](https://jakobchristensen.com/case-files/cache-me-if-you-can/#habit-2)).

2. **Finish the current request first.** *Evidence: My preference.* Do not hand off in the middle of a task. Finish the request, commit, and only then write the handoff.

   Why: A handoff file is easiest to write when nothing is half done, and the next session does not inherit a task that stopped in the middle.

These two rules cost about 154 tokens on every request (618 characters as downloaded). The [/fresh](https://jakobchristensen.com/skills/fresh/) skill writes that handoff file in a fixed way.

## Claims checked

| Claim | Measured |
| --- | --- |
| "Quality drops sharply at about 150k tokens." One blog's observation with an older model. | Not clearly. My correction rate is flat up to about 130k tokens, and its largest jump between neighbouring context sizes is at 150k, but the size groups are too wide to tell a sharp step from a steady slope. Above 200k tokens the rate does not rise further. |

## How the numbers were measured

### Measurements

| Context size at the agent's previous step | Corrections | Rate | 95 % interval |
| --- | --- | --- | --- |
| Under 90k | 56 of 362 | 15.5 % | 12.1-19.6 % |
| 90-110k | 139 of 1,027 | 13.5 % | 11.6-15.8 % |
| 110-130k | 201 of 1,378 | 14.6 % | 12.8-16.5 % |
| 130-150k | 218 of 1,337 | 16.3 % | 14.4-18.4 % |
| 150-200k | 235 of 1,240 | 19.0 % | 16.9-21.2 % |
| Above 200k | 165 of 940 | 17.6 % | 15.3-20.1 % |

The table covers all 6,284 of my own messages that followed an agent step, from 593 Claude Code sessions in two projects (my game project with 4,971 messages and this website with 1,313). A message counts as a correction only when both helpers labeled it one. Pooled, the correction rate is 14.0 % below 110k (12.3-16.0 %) and 18.3 % above 150k (16.8-20.0 %), and these two intervals do not overlap.

### Same session, early against late

I also compared each session with itself, because sessions differ in how hard the work is. In the 207 sessions with messages both under 110k and above 150k, early messages (below 110k) needed a correction in 80 of 691 cases (11.6 %, 95 % interval 9.4-14.2 %) and late ones (above 150k) in 212 of 1,222 (17.3 %, 15.3-19.6 %). The late rate was higher in 75 sessions, lower in 45 and equal in 87. If early and late were alike, a split like 75 against 45 would come up by chance in less than one case in a hundred (sign test, p = 0.008).

### Method and limitations

- Two small models (Haiku) labeled every message blind, seeing the agent's last 400 characters and my message but not the context size, and chose "no correction" when unsure. They agreed on 96.3 % of the messages, and a repeat of the first 300 gave the same label for 280. Of 8 corrections I read myself, 6 were clear and 2 borderline. No person checked the other labels.
- A correction means I corrected, complained about, or repeated a demand about the agent's previous step. Messages over 1,500 characters and automatic hook messages are left out.
- Later messages often belong to harder tasks, which alone could raise the rate. The comparison inside one session removes the differences between sessions but not that one.
- The intervals treat every message as independent, but messages from one session resemble each other, so the true intervals are wider. The sign test under Same session, early against late counts whole sessions, so it does not need that assumption. Only 362 messages (6 %) fall under 90k tokens of context.
- I did not record which model or window size each session used. The Claude Code docs I read on 9 December 2026 say current models have a 1M window and compact on their own, by default near 400k, and call managing the context aggressively old advice, while still recommending `/clear` between tasks.
- The controlled test: Sonnet 5.5 only, four tasks from one game repository, 6 runs per task and setup, with intervals from a bootstrap over runs, split by task. Two tasks were solved in every run, so only the other two could show a difference.
- The handoff point of about 150k tokens counts the whole context, including the rules, tools and instructions a session starts with. When I measured, the median first request of my sessions carried 86k to 95k tokens (see [Case #001](https://jakobchristensen.com/case-files/cache-me-if-you-can/)), so 150k left about 60k tokens of work.
- The test compared 25k, 59k and 148k tokens, so the saving of a handoff at 150k rests on the measured 148k, and the cost of writing the handoff itself is not counted.
- The full context was built by letting the agent read and summarize 4-30 KB source files that had nothing to do with the task. It tests the size, not the mess of a long working session with dead ends, corrections and old decisions.
- Context sizes are the measured start context of the task, not the size during the run. The 16 runs of a first trial count as runs 1 and 2 of the fresh and the 148k cells. Runs that failed because of my machine (a full disk, a crash of the test program) were repeated: 2 trial runs and 5 study runs.

## Sources

- [Geoffrey Huntley, redlining](https://ghuntley.com/redlining/): observed a quality drop at about 147k-152k tokens with an older model
- [Drew Breunig, Context Inertia](https://www.dbreunig.com/2026/10/14/context-inertia.html): long-running research loops that were allowed to forget did better, not a coding session
- [Amp, 200k tokens is plenty](https://ampcode.com/200k-tokens-is-plenty): recommends short single-purpose threads

2026-12-13: Moved the handoff point from 30k tokens of growth to about 150k tokens in total, the size the test covered and where my corrections rose.
2026-12-11: Shortened the page, no rule or test result removed.
