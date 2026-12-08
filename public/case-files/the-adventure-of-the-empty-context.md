# Start a fresh chat before the context gets long

Jakob Christensen · 2026-12-07

My setup: one person on Windows 10, about 40 to 100 Claude Code sessions a day, working alone, with changes going straight onto the main branch without a review.

Measured on 7 December 2026 in Claude Code, with two Haiku models labelling the messages.

My agent seemed to get more things wrong late in long sessions, so I counted how often I had to correct it at different context sizes. Above about 150k tokens I corrected it more often (18 % of my messages against 14 % below 110k), and the same pattern shows up inside single sessions, but the rise is small and later messages may also be harder.

**Relevant skills:** [/fresh](https://jakobchristensen.com/skills/fresh/)

Every message you send makes the agent read the whole session again, so a long conversation is slower to run. Some blogs also say it gets worse in quality, and I wanted to know whether that shows up in my own sessions.

I labelled 6,284 of my own messages as a correction or not, because a correction is the plainest sign that the agent's last step was wrong. The context is everything the agent holds in mind at that moment, counted in tokens.

Rule of thumb: **Hand off to a fresh chat at a natural break once the context passes about 120k tokens.** My corrections rose a little later, by about four points above 150k, as a gradual rise and not a cliff.

## Rules for your agent (paste into CLAUDE.md or AGENTS.md)

Claude Code reads CLAUDE.md and Codex reads AGENTS.md at the start of every session, and Claude Code reads AGENTS.md only when there is no CLAUDE.md. Paste the rules into the file your agent reads.

1. **Hand off at a natural break once the context is large.** When the context reaches about 120k tokens and the current request is done, write a handoff file with the goal, what is done, what is open and the exact paths, then start the next part in a new session.

   Why: Across 6,284 of my messages the share that corrected the agent was 18 % above 150k tokens, against 14 % below 110k. In the 207 sessions that reached both sizes, the later messages needed a correction more often in 75 sessions and less often in 45. The rise is about four percentage points and later messages may belong to harder tasks, so treat it as a gradual tendency and not as a proven break. I hand off at about 120k, a little before the rise in my corrections (16.3 % at 130-150k, 18.3 % above 150k), because every message also makes the agent read the whole session again. That choice is mine and was not measured as better than waiting until 150k.

2. **Finish the current request first.** Do not hand off in the middle of a task. Finish the request, commit, and only then write the handoff.

   Why: A handoff file is easiest to write when nothing is half done, and the next session then does not inherit a task that stopped in the middle. I did not measure handoffs in the middle of a task, so this rule rests on that reasoning and not on a number.

## What these rules cost

Every line in a rule file is read on every request. The two rules above are 388 characters, which is about 97 tokens. Both rules ask the agent to write a handoff file, and the [/fresh](https://jakobchristensen.com/skills/fresh/) skill does that in a fixed way.

## Claims checked

| Claim | Measured |
| --- | --- |
| "Quality drops sharply at about 150k tokens." One blog's observation with an older model. | Not what I found. The correction rate rises gradually (14.0 % below 110k, 16.3 % at 130-150k, 18.3 % above 150k) and does not jump at 150k. Within the same session it was 11.6 % early and 17.3 % late. The rise is there in my data but small, and I cannot tell whether the long context or the harder late tasks cause it. |
| "A fresh chat needs fewer corrections than a long one." | Not tested the way the claim reads. I compared messages at different context sizes, not the same task fresh against long. |

## How the numbers were measured

### Summary

- I labelled all 6,284 of my own messages that followed an agent step, from 593 Claude Code sessions in two projects (the game with 4,971 messages and this website with 1,313), and sorted them into six context sizes. A first round of 300 messages gave similar numbers, and this larger one replaces it.
- The numbers under each rule show the problem, not whether the rule fixed it.

### Measurements

| Context size at the agent's previous step | Corrections | Rate | 95 % interval |
| --- | --- | --- | --- |
| Under 90k | 56 of 362 | 15.5 % | 12.1-19.6 % |
| 90-110k | 139 of 1,027 | 13.5 % | 11.6-15.8 % |
| 110-130k | 201 of 1,378 | 14.6 % | 12.8-16.5 % |
| 130-150k | 218 of 1,337 | 16.3 % | 14.4-18.4 % |
| 150-200k | 235 of 1,240 | 19.0 % | 16.9-21.2 % |
| Above 200k | 165 of 940 | 17.6 % | 15.3-20.1 % |

A message counts as a correction here only when both helpers labelled it one. If one helper is enough, the rates are 20.2 %, 17.1 %, 18.4 %, 20.1 %, 22.8 % and 20.7 %. Pooled, the correction rate is 14.0 % below 110k (12.3-16.0 %) and 18.3 % above 150k (16.8-20.0 %), and these two intervals do not overlap. Above 200k it is no higher than at 150-200k, so the data show no further rise there.

### Same session, early against late

I also compared each session with itself, because sessions differ in how hard the work is. In the 207 sessions that had messages both under 110k and above 150k, early messages needed a correction in 80 of 691 cases (11.6 %, 95 % interval 9.4-14.2 %) and late ones in 212 of 1,222 (17.3 %, 15.3-19.6 %). The late rate was higher in 75 sessions, lower in 45 and equal in 87. If early and late were alike, a split like 75 against 45 would come up by chance in less than one case in a hundred (sign test, p = 0.008). The odds of a correction were about 1.5 times as high late as early (Mantel-Haenszel odds ratio 1.54). Per project, the rate went from 12.9 % to 17.4 % in the game and from 16.5 % to 25.9 % on this website.

### Method and limitations

- Two small models (Haiku) labelled every message blind: they saw the agent's last 400 characters and my message, not the context size, and chose "no correction" when unsure. They agreed on 96.3 % of the 6,284 messages. When the first 300 were labelled again, 280 got the same result as in the first round. In that first round I read 8 of the corrections myself: 6 were clear and 2 borderline. The other labels are not checked by a person.
- A correction means I corrected, complained about, or repeated a demand about the agent's previous step. Messages over 1,500 characters and automatic hook messages are left out.
- I compared messages at different context sizes, not the same work fresh against long. Later messages often belong to harder tasks, which alone could raise the rate. The comparison inside one session removes the differences between sessions but not that one.
- The intervals treat every message as independent, but messages from one session resemble each other, so the true intervals are wider. The comparison across sessions does not need that assumption. Most sessions start at about 90k tokens, so only 362 messages (6 %) fall under 90k.
- One person, one machine, two projects.

## Sources

- [Geoffrey Huntley, redlining](https://ghuntley.com/redlining/): observed a quality drop at about 147k-152k tokens with an older model, his observation and not a measurement
- [Drew Breunig, Context Inertia](https://www.dbreunig.com/2026/10/14/context-inertia.html): long-running research loops that were allowed to forget did better, not a coding session
- [Amp, 200k tokens is plenty](https://ampcode.com/200k-tokens-is-plenty): recommends short single-purpose threads
