# 6 Rules + 3 Habits to speed up Agent Sessions

Jakob Christensen · 2026-11-29

My setup: one person on Windows 10, about 40 to 100 Claude Code sessions a day, working alone, with changes going straight onto the main branch without a review.

Measured October and November 2026 in Claude Code.

My agent sessions felt slow, so I measured where the time went. Half of it the agent was working, and the other half it was waiting for me to answer. These 6 rules and 3 habits shorten both.

**Relevant skills:** [/lanes](https://jakobchristensen.com/skills/lanes/), [/cheap-agents](https://jakobchristensen.com/skills/cheap-agents/), [/cold-case](https://jakobchristensen.com/skills/cold-case/), [/lie-detector](https://jakobchristensen.com/skills/lie-detector/)

A session can feel slow for two reasons: the agent is busy working, or the agent is waiting for you to answer. I measured both across 2,659 of my own sessions, and they came out almost equal.

That is why the rules below go after both. Some make the agent's work shorter, and some make it wait for you less often.

A session is one conversation with the agent. It is made of back-and-forths: you send a message, the agent works, and it replies.

Rule of thumb: **Session time ≈ back-and-forths × (agent time + your reply time).** Commands run inside the agent time.

Where the session time went: the agent was working in 52 % of it (367 h of 703 h), and it was waiting for my reply in 48 %.

Speed rules mostly come down to cutting the checks. A check runs the project's tests, its lint (an automatic scan for style and coding errors) and its build. The agent often needs only the related tests, which are the tests that cover the changed files. Typically the related tests took 24 s and the full check 62 s.

## Rules for your agent (paste into CLAUDE.md or AGENTS.md)

Claude Code reads CLAUDE.md and Codex reads AGENTS.md at the start of every session, and Claude Code reads AGENTS.md only when there is no CLAUDE.md. Paste the rules into the file your agent reads, or download them.

1. **Test only what changed.** Before a commit, run the smallest relevant check for the changed files (for example `vitest related --run <files>`). Run the full check before you merge or open a pull request, and again when related tests cannot be identified.

   Why: The full check is the project's whole test, lint and build run, and the related tests are only the ones that cover the changed files. The commit has to wait until the tests are through, so a shorter test run means a shorter wait.

2. **Long commands go to the background.** Run any command that may take more than about two minutes in the background. While it runs, keep doing independent work, and end your reply only when nothing else is left to do. When the notification arrives, check the result before you report the work as done. Never wait in a loop.

   Why: While the agent waits for a foreground command to finish, it cannot move on to its next step, and a long command can hold it up for minutes.

3. **No go-ahead questions for routine steps.** Do not ask for a go-ahead on routine steps (a commit of your own work where committing is allowed, a cleanup of your own background job). Ask only when the decision is mine, irreversible, or touches work that is not yours.

   Why: Every question that blocks further work stops the session until I answer, even when the answer is a plain "yes".

4. **Give new scripts a time limit.** Give a new script that runs over a large folder tree a time limit built into the script or your tool's timeout setting, or run it in the background with progress lines and stop it if the lines stop coming.

   Why: I cannot know in advance how long a new script takes on a large folder tree. Without a time limit or progress lines, a script that hangs looks just like one that is working slowly.

5. **Link node_modules into a new worktree.** In an npm (JavaScript) project without workspaces, create a worktree by linking `node_modules` from the main checkout when the lockfile and the Node version match (on Windows a junction, in Claude Code the setting `worktree.symlinkDirectories`). If they do not match, or the worktree needs different dependencies, run `npm ci` inside the new worktree.

   Why: A worktree is a separate folder for the same project, usually on its own branch, so parallel sessions do not collide. The two checks, the lockfile (the file that pins the exact package versions) and the Node version, guard against copying packages that do not fit the project. A link is also quicker: in my test it took 0.02 s, against 4.4 s for a copy and 8.6 s for `npm ci`. Because a link shares one folder, an `npm install` in the worktree replaces the link with the worktree's own folder and leaves the main checkout alone.

   Effect measured: linking took 0.02 s, a copy 4.4 s and `npm ci` 8.6 s for the same worktree (median of five runs, see How the numbers were measured).

6. **Split parallel work by file.** When several sessions work in one repository, stay inside the files your task names, so two branches never touch the same file.

   Why: Two branches that change the same file can end in a merge conflict, which means git cannot combine the two edits by itself and someone has to resolve it before the work lands.

## Habits for you (an agent cannot do these)

1. **Bundle decisions into one question.** Have the agent put independent decisions into one question, and keep decisions apart when the answer to one changes the next.

   Why: A question that waits for you stops the session. My reply time was about half of all session time, so every question that can be avoided or bundled saves a wait.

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
node measure-session-time.mjs --from 2026-10-01 --to 2026-11-30 --cmd "npm run check" --cmd "npm ci"
```

It prints the number of sessions, the median and the 90th percentile of both times, the share of agent time and one line per command. I ran it on my own sessions of October and November and it printed the numbers of this case. Your numbers show which side to work on: a large agent share means the rules above can help, a large reply share means the habits can. It can only count sessions whose files still exist, so a short window gives a short list.

## What these rules cost

Every line in a rule file is read on every request, and Anthropic's best practices page says the file works best short. The six rules above are 1,556 characters, which is about 390 tokens. All 24 rules of the first four cases together come to about 1,420 tokens by the same count.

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
| "One of my two main projects is much faster than the other." An agent once guessed this was due to old worktrees and large files, without measuring speed. | Agent time per back-and-forth: the median was 45 s against 61 s, but the average was 182 s against 180 s. The medians differ, the averages do not. |

## How the numbers were measured

### Summary

- Across 2,659 of my Claude Code sessions in October and November 2026, the agent worked in 52 % of the session time (367 h of 703 h) and I took the rest to reply.
- Unless a rule says Effect measured, its numbers show the problem, not whether the rule fixed it.

### Measurements

| Item | Value |
| --- | --- |
| Sessions | 2,659, main conversations only, helper agents excluded |
| Agent time per back-and-forth (my message to the agent's last reply) | median 48 s, 90th percentile 516 s, 7,543 back-and-forths |
| My reply time per back-and-forth (agent's last reply to my next message) | median 60 s, 90th percentile 430 s, 7,437 back-and-forths |
| Share of agent time in agent time + reply time | 52 % (367 h of 703 h) |

### Commands (time from the call to its result)

| Command | Calls | Median | 90th percentile |
| --- | --- | --- | --- |
| `npm run check` (a custom script of mine: lint, all tests, build) | 1,207 | 62 s | 151 s |
| `npm run lint` (a custom script of mine) | 971 | 16 s | 66 s |
| `vitest related` | 406 | 24 s | 48 s |
| `npm run worktree` (a custom script of mine that creates a worktree) | 571 | 8 s | 14 s |
| `npm ci` | 465 | 11 s | 19 s |

All numbers come from my local transcripts (the .jsonl files Claude Code stores under ~/.claude/projects) for October and November 2026. Pauses over 30 minutes are left out of both time rows, otherwise nights would count as waiting. Median means the middle value (half of the values are lower), 90th percentile means nine in ten are lower.

The worktree test, run on 2026-12-06 in one npm project (540 MB of packages, 20,370 files) on Windows 10 with Node 24, five fresh worktrees per variant, time for the node_modules step only:

| Variant | Median | Range |
| --- | --- | --- |
| Link (an NTFS junction to the main checkout's folder) | 0.02 s | 0.02-0.02 s |
| Copy (robocopy) | 4.4 s | 4.1-4.6 s |
| `npm ci --prefer-offline` | 8.6 s | 8.5-9.1 s |

### Method and limitations

- The 52 % is calculated from the sums (367 h of 703 h), because the medians cannot be added up: the agent has the smaller median but the longer outliers. The 703 h are added-up session time, and sessions can run in parallel, so it is more than the time on the clock.
- The two rows have different counts (7,543 and 7,437) because each row leaves out its own values over 30 minutes, and an agent time over 30 minutes does not always come with a reply time over 30 minutes.
- Times come from the timestamps of the transcript entries. A command's time includes any wait for a permission prompt, so it can be longer than the command itself.
- Agent time per back-and-forth includes my approvals of permission prompts and any time the agent waited for a background job. Reply time includes everything I did between back-and-forths, not only reading.
- I did not measure how much any rule saves. That would need the same work done twice, with and without the rule. The rules above come from experience. Only the worktree rule was tested on its own, with the same work done both ways.
- Only my work was measured: one person, one machine, two main projects and a website.
- The gap between related tests (24 s) and the full check (62 s) compares different changes. It is not the same change run both ways, so it is not a saving per change.
- The worktree test is five runs per variant in one project on one machine. Each run started from a fresh worktree and timed only the node_modules step. Vitest ran through the link and finished, but I did not time a full check. A link shares one folder, so a tool that writes a cache into node_modules writes it for every worktree, and I did not test that. The setting worktree.symlinkDirectories was not run, I made the link by hand. A hand-made link and the setting should do the same thing, but that comes from the documentation, not from a test.

## Sources

- [Settings reference: `worktree.symlinkDirectories`](https://code.claude.com/docs/en/settings-reference#worktree-symlinkdirectories), an array of directory paths relative to the repository root, default unset, so no directory is linked
- [Worktrees](https://code.claude.com/docs/en/worktrees), removing a worktree deletes only the link when a folder inside it is an NTFS junction or a directory symlink
- [Interactive mode: Background Bash commands](https://code.claude.com/docs/en/interactive-mode#background-bash-commands)
- [Tools reference](https://code.claude.com/docs/en/tools-reference), `run_in_background` and the default Bash timeout of two minutes
