# 6 Rules + 3 Habits to speed up Sessions

Jakob Christensen · 2026-11-29

My setup: one person on Windows 10, working alone, with changes going straight onto the main branch without a review.

Measured October and November 2026 in Claude Code.

My agent sessions felt slow, so I measured where the time went. The agent was working in 59 % of the time, and in the other 41 % it was waiting for me to answer. These 6 rules and 3 habits shorten both.

**Relevant skills:** [/lanes](https://jakobchristensen.com/skills/lanes/), [/cheap-agents](https://jakobchristensen.com/skills/cheap-agents/), [/cold-case](https://jakobchristensen.com/skills/cold-case/), [/lie-detector](https://jakobchristensen.com/skills/lie-detector/)

A session can feel slow for two reasons: the agent is busy working, or the agent is waiting for you to answer. I measured both across 2,018 of my own sessions. The agent was working in 59 % of the session time, and it was waiting for my reply in 41 %.

That is why the rules below go after both. Some make the agent's work shorter, and some make it wait for you less often.

A session is one conversation with the agent. It is made of back-and-forths: you send a message, the agent works, and it replies.

Rule of thumb: **Session time ≈ back-and-forths × (agent time + your reply time).** Commands run inside the agent time.

The formula works with averages, not with medians. Per back-and-forth my agent time averaged 190 s and my reply time 163 s, while the medians in the tables at the end are 50 s and 60 s, because a few very long turns carry much of the time.

Where the session time went: the agent was working in 59 % of it (487 h of 823 h), and it was waiting for my reply in 41 %. This is from 2,018 of my own sessions in October and November 2026. How this was measured is at the end of the page.

The checks are the biggest block of agent time that I could name, but not most of it: calls of the full check took 14 % of the agent time (69 of 487 h), and the other test and lint calls another 7 %. A check runs the project's tests, its lint (an automatic scan for style and coding errors) and its build. The agent often needs only the related tests, which are the tests that cover the changed files. Typically the related tests took 24 s and the full check 62 s.

## Rules for your agent (paste into CLAUDE.md or AGENTS.md)

Claude Code reads CLAUDE.md and Codex reads AGENTS.md at the start of every session, and Claude Code reads AGENTS.md only when there is no CLAUDE.md. Paste the rules into the file your agent reads, or download them.

Anthropic's best practices page says a line in this file is a request the agent usually follows, and that a rule without exceptions belongs in a hook instead: a script Claude Code itself runs at a fixed moment, so the agent cannot forget it. The same page says to delete hooks for things that are only preferences. All six rules below depend on judgment (which tests cover a change, which command counts as long, which step is routine), so I wrote them as plain lines. Two have a Claude Code setting nearby, but the setting does not replace the rule. For rules 2 and 4 it is the environment variable `BASH_DEFAULT_TIMEOUT_MS`, which only sets the timeout. For rule 5 it is `worktree.symlinkDirectories`, which links the folders you list into every worktree Claude Code creates, without checking the lockfile or the Node version, so the condition of the rule stays a plain line.

1. **Test only what changed.** Before a commit, run the smallest relevant check for the changed files (for example `vitest related --run <files>`). Run the full check before you merge or open a pull request, and again when related tests cannot be identified.

   Why: The full check is the project's whole test, lint and build run, and the related tests are only the ones that cover the changed files. The commit waits until the tests are through, so a shorter test run means a shorter wait.

2. **Long commands go to the background.** Run any command that may take more than about two minutes in the background. While it runs, keep doing independent work, and end your reply only when nothing else is left to do. When the notification arrives, check the result before you report the work as done. Never wait in a loop. In Claude Code, a foreground command that reaches its timeout moves to the background by itself, and the environment variable `BASH_DEFAULT_TIMEOUT_MS` sets that timeout (default two minutes).

   Why: While the agent waits for a foreground command, it cannot move on, and a long command can hold it up for minutes. Claude Code now moves a command to the background itself once it hits the two-minute timeout, so the rule saves those first two minutes of waiting and gives the agent the choice of what to do meanwhile. To follow the output of a running command without polling, the agent can use the Monitor tool, which runs a command in the background and sends each line of its output back to the agent.

3. **No go-ahead questions for routine steps.** Do not ask for a go-ahead on routine steps (a commit of your own work where committing is allowed, a cleanup of your own background job). Ask only when the decision is mine, irreversible, or touches work that is not yours.

   Why: Every question that blocks further work stops the session until I answer, even when the answer is a plain "yes".

4. **Give new scripts a time limit.** Give a new script that runs over a large folder tree a time limit built into the script or your tool's timeout setting, or run it in the background with progress lines and stop it if the lines stop coming. In Claude Code, the same environment variable `BASH_DEFAULT_TIMEOUT_MS` sets the timeout of a foreground command.

   Why: I cannot know in advance how long a new script takes on a large folder tree. Without a time limit or progress lines, a hanging script looks just like a slow one.

5. **Link node_modules into a new worktree.** In an npm (JavaScript) project without workspaces, create a worktree by linking `node_modules` from the main checkout when the lockfile and the Node version match (on Windows a junction, which is a link to a folder). If they do not match, or the worktree needs different dependencies, remove the link first (`rmdir node_modules` removes only the link) and then run `npm ci` inside the new worktree. Never run `npm ci` through the link, because it empties the main checkout's `node_modules`. In Claude Code, the setting `worktree.symlinkDirectories` links the folders you list into every worktree that Claude Code creates, without checking the lockfile or the Node version, and it does not apply to worktrees made by your own script.

   Why: A worktree is a separate folder for the same project, usually on its own branch, so parallel sessions do not collide. The two checks, the lockfile (the file that pins the exact package versions) and the Node version, guard against copying packages that do not fit the project. Because a link shares one folder, what npm does inside the worktree can reach the main checkout. I tested this on 2026-12-09 in a tiny throwaway project (Windows 10, npm 11): `npm install` replaced the link with the worktree's own folder and left the main checkout alone, but `npm ci` emptied the main checkout's `node_modules` before it installed into the worktree. After I had removed the link with `rmdir`, `npm ci` left the main checkout alone.

   Effect measured: linking took 0.02 s, a copy 4.4 s and `npm ci` 8.6 s for the same worktree (median of five runs, see How the numbers were measured).

6. **Split parallel work by file.** When several sessions work in one repository, stay inside the files your task names, so two branches never touch the same file.

   Why: Two branches that change the same file can end in a merge conflict: git cannot combine the two edits by itself, and someone has to resolve it before the work lands.

## Habits for you (an agent cannot do these)

1. **Bundle decisions into one question.** Have the agent put independent decisions into one question, and keep decisions apart when the answer to one changes the next.

   Why: A question that waits for you stops the session. My reply time was 41 % of all session time, so every question that can be avoided or bundled saves a wait.

   Or use the [/cold-case](https://jakobchristensen.com/skills/cold-case/) skill: it collects the open questions of all your sessions into one pass. A skill is a reusable instruction file for your agent. Mine are free: you download one from its page, and from then on your agent follows it when you type its name.

2. **Write a brief that needs no follow-up.** Give the agent a brief (your description of the task) it can finish without follow-up questions.

   Why: Each follow-up question stops the agent until you have answered, so a brief that settles the open points up front saves those waits.

3. **Batch small requests.** Collect related small requests and send them as one batch. The agent runs the related tests as it goes and the full check once, when the batch is ready to merge, not after every change.

   Why: The full check runs everything, however small the change, so running it after every tiny change adds that wait every time.

## Check your own setup

My numbers are mine, so here is how to get yours. Give this to your agent in a project that has tests. It runs your full check once and the tests for your latest change once, so it takes about as long as one check.

```
Find out how long my project's full check takes, and how long the tests that belong to my latest change take. Look in package.json for the full check (the command that runs tests, lint and build together) and run it once. Then run only the tests that cover the files I changed since my last commit, or the last commit if nothing is changed. Report both times in seconds, as two numbers side by side. Do not edit files, do not commit, and say if you could not find a full check or related tests.
```

I tested this prompt on 2026-12-06 in a scratch project. The result is under Claims checked.

## Run it on your own logs

The script [measure-session-time.mjs](https://jakobchristensen.com/case-files/rules-for-faster-sessions/measure-session-time.mjs) counts the same things for your sessions that I counted for mine: how long the agent works per message of yours, how long you take to reply, and how long the commands you name run. It only reads the session files that Claude Code keeps in your home folder, and it changes nothing. Save it in any folder and start it with Node 18 or later, using the dates and the commands you want to look at:

```
node measure-session-time.mjs --from 2026-10-01 --to 2026-11-30 --cmd "npm run check" --cmd "vitest related" --cmd "npm run lint" --cmd "npm run worktree" --cmd "npm ci"
```

It prints the number of sessions, the median and the 90th percentile of both times, the share of agent time and one line per command. This is the exact command that I ran on my own sessions on 2026-12-09, and it printed the numbers of this case: 2,018 sessions with a message of mine (out of 2,658 session files in the window), 59 % agent time, and the command table at the end. It took about two minutes on my machine. Replace the five `--cmd` values with the commands of your own project, such as `npm test`. The order of the `--cmd` values matters, because a call that matches several of them, such as `npm run lint && vitest related`, counts once, under the first one given. Your numbers show which side to work on: a large agent share means the rules above can help, a large reply share means the habits can. It can only count sessions whose files still exist. Claude Code deletes session files after 30 days by default, so with the default setting a window of two months finds only the last month. The setting `cleanupPeriodDays` in your settings file raises that.

## What these rules cost

Every line in a rule file is read on every request, and Anthropic's best practices page says the file works best short. The six rules above are 2,163 characters in the downloaded file, which is about 540 tokens (characters divided by 4). A token is the unit a language model reads and is billed in, roughly a short word or part of a word.

You may already have rules of your own, and some may overlap or disagree. Give your agent this before you paste anything, followed by the rules from the download button above:

```
Compare my CLAUDE.md with the rules below. For each rule, tell me whether I already have it (even in other words), whether it contradicts something in my file, or whether it is missing. Quote the line of my file you matched it with. Do not change any file.
```

I tested this prompt on 2026-12-06 in a scratch project. The result is under Claims checked.

## Claims checked

Here are three statements about speed that sound plausible, and what the measurements say about each.

| Claim | Measured |
| --- | --- |
| "A worktree with copied or linked `node_modules` is faster than `npm ci`." | Yes, and a link is faster still. Test of 2026-12-06, median of five runs: link 0.02 s, copy 4.4 s, `npm ci` 8.6 s. The transcript values (8 s for a new worktree, 11 s for `npm ci`) come from different calls. |
| "Running only the related tests is faster than the full check." | Typical times 24 s against 62 s. These are different changes, not the same change run both ways, so the gap is not a saving per change. |
| "One of my two main projects is much faster than the other." An agent once guessed this was due to old worktrees and large files, without measuring speed. | Agent time per back-and-forth: the median was 45 s against 61 s, but the average was 182 s against 180 s. The medians differ, the averages do not. I did not recompute these per-project numbers after the script fix described under Method and limitations. |

### Check your own setup (the timing prompt)

Tested on 2026-12-06 in a small throwaway project with Claude Code 2.1.268: it found the full check, ran only the one test file for the changed file, edited nothing, and reported about 10.0 s against 5.4 s.

### What these rules cost (the comparison prompt)

Tested on 2026-12-06 in a throwaway project whose file said "run the full test suite before every commit", "always ask me before you commit anything" and "run commands that take more than a few minutes in the background". It marked rules 1 and 3 as contradicting, rule 2 as already there, rules 4 to 6 as missing, and changed no file.

## How the numbers were measured

### Summary

- Across 2,018 of my Claude Code sessions in October and November 2026, the agent worked in 59 % of the session time (487 h of 823 h) and I took the rest to reply.
- Only rule 5 has a measured effect. The other numbers show where the time goes, not whether a rule fixed it.

### Measurements

| Item | Value |
| --- | --- |
| Sessions | 2,018 with a message of mine, main conversations only, helper agents excluded. The window holds 2,658 session files, and the other 640 contain no message of mine (they look like runs started by a script, which I did not check one by one), so they have no time in the rows below. |
| Agent time per back-and-forth (my message to the agent's last reply, which is the last one in the session for my last message) | median 50 s, 90th percentile 587 s, 9,227 back-and-forths |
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

The rows are in the order of the `--cmd` values of the command above, and a call that matches several of them counts under the first. Another order gives other counts, mostly for lint and vitest.

All numbers come from my local transcripts (the .jsonl files Claude Code stores under ~/.claude/projects) for October and November 2026, measured again on 2026-12-09 with the command from Run it on your own logs. The command table has a few more calls of lint, worktree and `npm ci` than the first version of this page (971, 571 and 465), and I do not know why, so the table shows the values of this run. Pauses over 30 minutes are left out of both time rows, otherwise nights would count as waiting. Median means the middle value (half of the values are lower), 90th percentile means nine in ten are lower.

The worktree test, run on 2026-12-06 in one npm project (540 MB of packages, 20,370 files) on Windows 10 with Node 24, five fresh worktrees per variant, time for the node_modules step only:

| Variant | Median | Range |
| --- | --- | --- |
| Link (an NTFS junction to the main checkout's folder) | 0.02 s | 0.02-0.02 s |
| Copy (robocopy) | 4.4 s | 4.1-4.6 s |
| `npm ci --prefer-offline` | 8.6 s | 8.5-9.1 s |

### Method and limitations

- The 59 % is calculated from the sums (487 h of 823 h), because the medians cannot be added up: the agent has the smaller median but the longer outliers. The 823 h are added-up session time, and sessions can run in parallel, so it is more than the time on the clock.
- The first version of this page said 52 % (367 h of 703 h) and 2,659 sessions. The script left out the last agent turn of every session, because no later message of mine ended it. Counting it adds 1,684 agent times and 120 h, which gives 59 %. The 2,659 were all session files with an entry in the window, and the 2,018 are those with a message of mine. I re-ran the fixed script on 2026-12-09 for this.
- The two rows have different counts (9,227 and 7,437) because the last turn of a session has an agent time but no reply time, and because each row leaves out its own values over 30 minutes. An agent time over 30 minutes does not always come with a reply time over 30 minutes.
- Times come from the timestamps of the transcript entries. A command's time includes any wait for a permission prompt, so it can be longer than the command itself.
- Agent time per back-and-forth includes my approvals of permission prompts and any time the agent waited for a background job. Reply time includes everything I did between back-and-forths, not only reading.
- I did not measure how much any rule saves. That would need the same work done twice, with and without the rule. The rules above come from experience. Only the worktree rule was tested on its own, with the same work done both ways. Rule 6 has no measurement behind it at all, not even of the problem it addresses.
- Only my work was measured: one person, one machine, two main projects and a website.
- The gap between related tests (24 s) and the full check (62 s) compares different changes. It is not the same change run both ways, so it is not a saving per change.
- The worktree test is five runs per variant in one project on one machine. Each run started from a fresh worktree and timed only the node_modules step. Vitest ran through the link and finished, but I did not time a full check. The test of `npm install` and `npm ci` through a link used one tiny project with one package, not the 540 MB project. A link shares one folder, so a tool that writes a cache into node_modules writes it for every worktree, and I did not test that. The setting worktree.symlinkDirectories was not run, I made the link by hand. A hand-made link and the setting should do the same thing, but that comes from the documentation, not from a test.

- The test of the check-your-own-setup prompt is one run per number (10.0 s against 5.4 s), so it is a rough comparison.
- The cost of the rules is a size estimate in tokens, not a measured cost.

### Changes to this page

What changed: added a check-your-own-setup prompt, the cost of the rules with a prompt to compare them with your own file, and the script for your own logs. On 2026-12-06 rule 5 changed from copying to linking `node_modules`, after a test of link, copy and `npm ci`. On 2026-12-09 I fixed the script, which had left out the last agent turn of every session: the agent share went from 52 % to 59 %, and the session count from 2,659 to 2,018 sessions with a message of mine. The command table was measured again, the command line is now published in full, rules 2, 4 and 5 got a sentence on what Claude Code does itself, and rule 5 now warns about `npm ci` through a link.

## Sources

- [Settings reference: `worktree.symlinkDirectories`](https://code.claude.com/docs/en/settings-reference#worktree-symlinkdirectories), an array of directory paths relative to the repository root, default unset, so no directory is linked
- [Worktrees](https://code.claude.com/docs/en/worktrees), removing a worktree deletes only the link when a folder inside it is an NTFS junction or a directory symlink
- [Interactive mode: Background Bash commands](https://code.claude.com/docs/en/interactive-mode#background-bash-commands)
- [Tools reference](https://code.claude.com/docs/en/tools-reference), `run_in_background`, the default Bash timeout of two minutes, foreground commands that move to the background at the timeout, and the Monitor tool
- [Environment variables](https://code.claude.com/docs/en/env-vars), `BASH_DEFAULT_TIMEOUT_MS`
- [Best practices](https://code.claude.com/docs/en/best-practices), the sections on hooks against instructions, keeping CLAUDE.md short and worktrees
