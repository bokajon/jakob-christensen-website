# 5 Rules + 3 Habits to speed up Sessions

Jakob Christensen · 2026-11-29

My setup: one person on Windows 10, with changes going straight onto the main branch without a review.

Measured 1 October to 30 November 2026 in Claude Code.

**Short finding.** My agent sessions felt slow, so I measured where the time went. The agent was working 59 % of the time and waiting for me to answer the other 41 %. These 5 rules and 3 habits shorten both.

**Relevant skills:** [/lanes](https://jakobchristensen.com/skills/lanes/), [/cheap-agents](https://jakobchristensen.com/skills/cheap-agents/), [/cold-case](https://jakobchristensen.com/skills/cold-case/), [/lie-detector](https://jakobchristensen.com/skills/lie-detector/)

Every session is made of back-and-forths: you send a message, the agent works, and it replies.

Rule of thumb: **Session time ≈ back-and-forths × (agent time + your reply time).** Commands run inside the agent time.

The formula needs averages, not medians, because a few very long turns carry much of the time (numbers under How the numbers were measured).

The agent was working 59 % of the session time (487 h of 823 h) and waiting for my reply the other 41 %. This is from 2,018 of my own sessions.

The checks are the biggest block of agent time that I could name, but not most of it: calls of the full check took 14 % of the agent time (69 of 487 h), and the other test and lint calls another 7 %. A check runs the project's tests, its lint and its build. The agent often needs only the related tests, which cover the changed files. The related tests typically took 24 s, the full check 62 s.

## Rules for your agent

*Paste into CLAUDE.md or AGENTS.md.*

Claude Code reads CLAUDE.md and Codex reads AGENTS.md at the start of every session, and Claude Code reads AGENTS.md only when there is no CLAUDE.md. Paste the rules into the file your agent reads, or download them.

Anthropic's best practices page says a line in this file is a request the agent usually follows, and that a rule without exceptions belongs in a hook instead. All five rules below depend on judgment (which tests cover a change, which command counts as long, which step is routine), so I wrote them as plain lines.

1. **Test only what changed.** *Evidence: Observed.* Before a commit, run the smallest relevant check for the changed files (for example `vitest related --run <files>`). Run the full check before you merge or open a pull request, and again when related tests cannot be identified.

   Why: The commit waits until the tests are done, so a shorter test run means a shorter wait.

2. **Long commands go to the background.** *Evidence: Tested.* Run any command that may take more than about two minutes in the background. While it runs, keep doing independent work. End your reply only when nothing else is left to do, or when the command will wake you as soon as it ends. When the notification arrives, check the result before you report the work as done. Never wait in a loop. In Claude Code, a foreground command that reaches its timeout moves to the background by itself, and the environment variable `BASH_DEFAULT_TIMEOUT_MS` sets that timeout (default two minutes).

   Why: While the agent waits for a foreground command, it cannot move on. Claude Code moves the command to the background only when the timeout hits (two minutes by default), so the rule saves those first two minutes and lets the agent choose what to do meanwhile.

   Effect measured: in a test with 15 headless runs (Sonnet, one task: wait 45 s for a background job), 5 of 5 runs without a rule waited with a sleep in the foreground. With a line against it in CLAUDE.md, 0 of 5 did. With a hook that blocks it, all 5 tried and were blocked, then waited in the background. The task was solved in 5 of 5 runs without a rule, 5 of 5 with the line and 4 of 5 with the hook, because in one run the hook itself crashed on the retries (a hook that crashes counts as a block). So here the plain line was enough and the hook was a safety net.

3. **No go-ahead questions for routine steps.** *Evidence: My preference.* Do not ask for a go-ahead on routine steps (a commit of your own work where committing is allowed, a cleanup of your own background job). Ask only when the decision is mine, irreversible, or touches work that is not yours.

   Why: Every question that blocks further work stops the session until I answer, even when the answer is a plain "yes".

4. **Give new scripts a time limit.** *Evidence: My preference.* Give a new script that runs over a large folder tree a time limit built into the script or your tool's timeout setting, or run it in the background with progress lines and stop it if the lines stop coming. In Claude Code, the same environment variable `BASH_DEFAULT_TIMEOUT_MS` sets the timeout of a foreground command.

   Why: I cannot know in advance how long a new script takes on a large folder tree. Without a time limit or progress lines, a hanging script looks just like a slow one.

5. **Link node_modules into a new worktree.** *Evidence: Tested.* In an npm project without workspaces, create a worktree by linking `node_modules` from the main checkout when the lockfile and the Node version match (on Windows a junction, which is a link to a folder). If they do not match, or the worktree needs different dependencies, remove the link first (`rmdir node_modules` removes only the link) and then run `npm ci` inside the new worktree. Never run `npm ci` through the link, because it empties the main checkout's `node_modules`. In Claude Code, the setting `worktree.symlinkDirectories` links the folders you list into every worktree that Claude Code creates. It does not check the lockfile or the Node version, and it does not apply to worktrees made by your own script.

   Why: The two checks, the lockfile and the Node version, guard against using packages that do not fit the project. Because a link shares one folder, what npm does inside the worktree can reach the main checkout. I tested this on 2026-12-09 in a tiny throwaway project (Windows 10, npm 11): `npm install` replaced the link with the worktree's own folder and left the main checkout alone, but `npm ci` emptied the main checkout's `node_modules` before it installed into the worktree. After I had removed the link with `rmdir`, `npm ci` left the main checkout alone.

   Effect measured: linking took 0.02 s, a copy 4.4 s and `npm ci` 8.6 s for the same worktree (median of five runs, see How the numbers were measured).

## Habits for you

*An agent cannot do these.*

1. **Answer decisions in one round.** *Evidence: Observed.* Have the agent put independent decisions into one question, and keep decisions apart when the answer to one changes the next.

   Why: My reply time was 41 % of all session time, so every question that can be avoided or bundled saves a wait.

   Or use the [/cold-case](https://jakobchristensen.com/skills/cold-case/) skill: it collects the open questions of all your sessions into one pass.

2. **Write a brief that needs no follow-up.** *Evidence: My preference.* Give the agent everything it needs to finish the task without asking you anything.

   Why: Each follow-up question stops the agent until you answer, so every point you settle in the brief saves a wait.

3. **Send small changes together.** *Evidence: My preference.* Collect related small requests and send them as one batch. The agent runs the related tests as it goes and the full check once, when the batch is ready to merge, not after every change.

   Why: The full check takes the same time however small the change, so running it after every tiny change repeats that wait each time.

## Check your own setup

To get your own numbers, give this to your agent in a project that has tests. It runs your full check once and the tests for your latest change once, so it takes about as long as one check.

```
Find out how long my project's full check takes, and how long the tests that belong to my latest change take. Look in package.json for the full check (the command that runs tests, lint and build together) and run it once. Then run only the tests that cover the files I changed since my last commit, or the last commit if nothing is changed. Report both times in seconds, as two numbers side by side. Do not edit files, do not commit, and say if you could not find a full check or related tests.
```

Tested on 2026-12-06 in a small throwaway project with Claude Code 2.1.268: it found the full check, ran only the one test file for the changed file, edited nothing, and reported about 10.0 s for the full check against 5.4 s for the related tests.

## Run it on your own logs

The script [measure-session-time.mjs](https://jakobchristensen.com/case-files/rules-for-faster-sessions/measure-session-time.mjs) counts for your sessions what I counted for mine: how long the agent works per message of yours, how long you take to reply, and how long the commands you name run. It only reads the session files that Claude Code keeps in your home folder, and it changes nothing. Save it in any folder and start it with Node 18 or later, using the dates and the commands you want to look at:

```
node measure-session-time.mjs --from 2026-10-01 --to 2026-11-30 --cmd "npm run check" --cmd "vitest related" --cmd "npm run lint" --cmd "npm run worktree" --cmd "npm ci"
```

It prints the number of sessions, the median and the 90th percentile of both times, the share of agent time and one line per command. Replace the five `--cmd` values with the commands of your own project, such as `npm test`. The order of the `--cmd` values matters, because a call that matches several of them, such as `npm run lint && vitest related`, counts once, under the first one given. It can only count session files that still exist, and Claude Code deletes them after 30 days by default, so a two-month window finds only the last month. You can raise that with the setting `cleanupPeriodDays` in your settings file.

## What these rules cost

Every line in a rule file is read on every request, and Anthropic's best practices page says the file works best short. The five rules above are 2,070 characters in the downloaded file, which is about 518 tokens (characters divided by 4).
Rules of your own may overlap or disagree with these. Before you paste anything, give your agent this, followed by the downloaded rules:

```
Compare my CLAUDE.md with the rules below. For each rule, tell me whether I already have it (even in other words), whether it contradicts something in my file, or whether it is missing. Quote the line of my file you matched it with. Do not change any file.
```

Tested on 2026-12-06 in a throwaway project whose file said "run the full test suite before every commit", "always ask me before you commit anything" and "run commands that take more than a few minutes in the background". The agent marked rules 1 and 3 of this page as contradicting the file, rule 2 as already there, rules 4 and 5 as missing (the page then had a sixth rule, which I have since cut), and changed no file.

## How the numbers were measured

### Measurements

| Item | Value |
| --- | --- |
| Sessions | 2,018 with a message of mine, main conversations only, helper agents excluded. The window holds 2,658 session files, and the other 640 contain no message of mine (they look like runs started by a script, which I did not check one by one), so they have no time in the rows below. |
| Agent time per back-and-forth (my message to the agent's last reply before my next message, or before the session ended) | median 50 s, 90th percentile 587 s, 9,227 back-and-forths |
| My reply time per back-and-forth (agent's last reply to my next message) | median 60 s, 90th percentile 430 s, 7,437 back-and-forths |
| Share of agent time in agent time + reply time | 59 % (487 h of 823 h) |

### Commands (time from the call to its result)

| Command | Calls | Median | 90th percentile |
| --- | --- | --- | --- |
| `npm run check` (a custom script of mine: lint, all tests, build) | 1,207 | 62.1 s | 151.3 s |
| `vitest related` | 406 | 24.3 s | 48.5 s |
| `npm run lint` (a custom script of mine) | 1,032 | 17.4 s | 87.5 s |
| `npm run worktree` (a custom script of mine that creates a worktree) | 579 | 8.2 s | 14.2 s |
| `npm ci` | 477 | 10.7 s | 19.6 s |

All numbers come from my local transcripts (the .jsonl files Claude Code stores under ~/.claude/projects) from 1 October to 30 November 2026, measured again on 2026-12-09 with the command from Run it on your own logs. Pauses over 30 minutes are left out of both time rows, otherwise nights would count as waiting. Median means the middle value (half of the values are lower), 90th percentile means nine in ten are lower.

The worktree test, run on 2026-12-06 in one npm project (540 MB of packages, 20,370 files) on Windows 10 with Node 24, five fresh worktrees per variant, time for the node_modules step only:

| Variant | Median | Range |
| --- | --- | --- |
| Link (an NTFS junction to the main checkout's folder) | 0.02 s | 0.02-0.02 s |
| Copy (robocopy) | 4.4 s | 4.1-4.6 s |
| `npm ci --prefer-offline` | 8.6 s | 8.5-9.1 s |

### Method and limitations

- The formula needs averages, not medians: per back-and-forth my agent time averaged 190 s and my reply time 163 s, but the medians are 50 s and 60 s, because a few very long turns carry much of the time.
- The 59 % is calculated from the sums, because the medians cannot be added up: the agent has the smaller median but the longer outliers. The 823 h are added-up session time, and sessions can run in parallel, so it can be more than the time on the clock.
- Times come from the timestamps of the transcript entries. A command's time includes any wait for a permission prompt, so it can be longer than the command itself.
- Agent time per back-and-forth includes my approvals of permission prompts and any time the agent waited for a background job. Reply time includes everything I did between back-and-forths, not only reading.
- Apart from rule 5 (time of link, copy and `npm ci`) and rule 2 (whether the agent waits in the foreground, not how much time that saves), I did not measure how much any rule saves, because that would need the same work done twice, with and without the rule. The other rules come from experience.
- The test of rule 2 is small: one task, one model, 5 runs per arm.
- The related tests (24 s) and the full check (62 s) ran on different changes, not the same change run both ways, so the gap is not a saving per change.
- Only my work was measured: one person, one machine, two main projects and a website.
- The worktree test ran in one project on one machine. Vitest ran through the link and finished, but I did not time a full check. The test of `npm install` and `npm ci` through a link used one tiny project with one package, not the 540 MB project. A link shares one folder, so a tool that writes a cache into node_modules writes it for every worktree, and I did not test that. The setting worktree.symlinkDirectories was not run: I made the link by hand. That the two should do the same thing comes from the documentation, not from a test.

- The check-your-own-setup prompt was tested with one run per number, so it is a rough comparison.
- The cost of the rules is a size estimate in tokens, not a measured cost.

### Changes to this page

On 2026-12-06 rule 5 changed from copying to linking `node_modules`, after a test of link, copy and `npm ci`. On 2026-12-09 I fixed the script, which had left out the last agent turn of every session (the first version of this page said 52 % instead of 59 %). The command table was measured again, the command line is now published in full, rules 2, 4 and 5 got a sentence on what Claude Code does itself, and rule 5 now warns about `npm ci` through a link. On 2026-12-11 rule 2 got a test of the sleep hook and changed from Documented to Tested, and I cut rule 6 (split parallel work by file), because I had no measurement for it.

2026-12-11: Shortened from 3,566 to 2,976 words, no rule or test result removed.

## Sources

- [Settings reference: `worktree.symlinkDirectories`](https://code.claude.com/docs/en/settings-reference#worktree-symlinkdirectories), an array of directory paths relative to the repository root, default unset, so no directory is linked
- [Worktrees](https://code.claude.com/docs/en/worktrees), removing a worktree deletes only the link when a folder inside it is an NTFS junction or a directory symlink
- [Interactive mode: Background Bash commands](https://code.claude.com/docs/en/interactive-mode#background-bash-commands)
- [Tools reference](https://code.claude.com/docs/en/tools-reference), `run_in_background`, the default Bash timeout of two minutes, foreground commands that move to the background at the timeout, and the Monitor tool
- [Environment variables](https://code.claude.com/docs/en/env-vars), `BASH_DEFAULT_TIMEOUT_MS`
- [Best practices](https://code.claude.com/docs/en/best-practices), the sections on hooks against instructions, keeping CLAUDE.md short and worktrees
