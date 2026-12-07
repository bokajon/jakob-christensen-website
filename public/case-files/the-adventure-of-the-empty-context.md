# Start a fresh chat before the context gets long

Jakob Christensen · 2026-12-07

My agent seemed to get more things wrong late in long sessions, so I counted how often I had to correct it at different context sizes. Above about 150k tokens I corrected it more often, but the gap is small enough that it could be chance.

**Relevant skills:** [/fresh](https://jakobchristensen.com/skills/fresh/)

Every message you send makes the agent read the whole session again, so a long conversation is slower to run. Some blogs also say it gets worse in quality, and I wanted to know whether that shows up in my own sessions.

I looked at 300 of my own messages and labelled each one as a correction or not, because a correction is the plainest sign that the agent's last step was wrong. The context is everything the agent holds in mind at that moment, counted in tokens.

Rule of thumb: **Hand off to a fresh chat at a natural break once the context passes about 150k tokens.** This is where my corrections rose, and the rise is a tendency, not a proven break.

## Rules for your agent (paste into CLAUDE.md or AGENTS.md)

Claude Code reads CLAUDE.md and Codex reads AGENTS.md at the start of every session, and Claude Code reads AGENTS.md only when there is no CLAUDE.md. Paste the rules into the file your agent reads.

1. **Hand off at a natural break once the context is large.** When the context reaches about 150k tokens and the current request is done, write a handoff file with the goal, what is done, what is open and the exact paths, then start the next part in a new session.

   Why: In my sample the share of my messages that corrected the agent was 21 % above 150k tokens, against 15 % below 110k and 11 % between 110k and 130k. The gap is small, so treat it as a tendency and not as a proven break.

2. **Finish the current request first.** Do not hand off in the middle of a task. Finish the request, commit, and only then write the handoff.

   Why: A handoff file is easiest to write when nothing is half done, and the next session then does not inherit a task that stopped in the middle. I did not measure handoffs in the middle of a task, so this rule rests on that reasoning and not on a number.

## What these rules cost

Every line in a rule file is read on every request. The two rules above are 388 characters, which is about 97 tokens. Both rules ask the agent to write a handoff file, and the [/fresh](https://jakobchristensen.com/skills/fresh/) skill does that in a fixed way.

## Claims checked

| Claim | Measured |
| --- | --- |
| "Quality drops sharply at about 150k tokens." One blog's observation with an older model. | In my sample the correction rate rose from 11-16 % to 21 % above 150k, but the intervals overlap (13.6-31.9 % against 5.5-24.4 %), so this is a tendency and not a proven break. |
| "A fresh chat needs fewer corrections than a long one." | Not tested the way the claim reads. I compared messages at different context sizes, not the same task fresh against long. |

## How the numbers were measured

### Summary

- I drew 75 of my own messages for each of four context sizes (under 110k, 110-130k, 130-150k and above 150k tokens) from 588 Claude Code sessions in two projects, 300 in total.

### Measurements

| Context size at the agent's previous step | Corrections | Rate | 95 % interval |
| --- | --- | --- | --- |
| Under 110k | 11 of 75 | 14.7 % | 8.4-24.4 % |
| 110-130k | 8 of 75 | 10.7 % | 5.5-19.7 % |
| 130-150k | 12 of 75 | 16.0 % | 9.4-25.9 % |
| Above 150k | 16 of 75 | 21.3 % | 13.6-31.9 % |

A message counts as a correction here only when both helpers labelled it one. If one helper is enough, the rates are 17.3 %, 10.7 %, 18.7 % and 28.0 %.

### Method and limitations

- Two small models (Haiku) labelled the 300 messages blind: they saw the agent's last 400 characters and my message, not the context size. They agreed on 97 % of messages. I read 8 of the corrections myself: 6 were clear and 2 borderline. The other labels are not checked by a person.
- A correction means I corrected, complained about, or repeated a demand about the agent's previous step. Messages over 1,500 characters and automatic hook messages are left out.
- I compared messages at different context sizes, not the same work fresh against long. Later messages often belong to harder tasks, which alone could raise the rate.
- The first sessions start at about 90k tokens, so there is no group under 90k.
- One person, one machine, two projects.

## Sources

- [Geoffrey Huntley, redlining](https://ghuntley.com/redlining/): observed a quality drop at about 147k-152k tokens with an older model, his observation and not a measurement
- [Drew Breunig, Context Inertia](https://www.dbreunig.com/2026/10/14/context-inertia.html): long-running research loops that were allowed to forget did better, not a coding session
- [Amp, 200k tokens is plenty](https://ampcode.com/200k-tokens-is-plenty): recommends short single-purpose threads
