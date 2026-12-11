# 6 Rules + 3 Habits to finish Sessions cleanly

Jakob Christensen · 2026-12-11

My setup: one person on Windows 10, working alone, with no review by anyone else before work is merged.

Measured on 7 December 2026, over the sessions of October and November, in Claude Code, plus a controlled test on 10 December 2026 with Sonnet 5.5.

**Short finding.** Agents say "done" while work is still unmerged, unpushed or waiting: in my repositories I counted 68 branches not merged into main. These 6 rules and 3 habits are meant to make your agent finish everything before it says "done". In a controlled test on 10 December the agent committed and merged in 23 of 23 runs with the rules and in 1 of 24 without them (see Did the rules work?).

**Relevant skills:** [/strays](https://jakobchristensen.com/skills/strays/), [/am-i-done](https://jakobchristensen.com/skills/am-i-done/), [/stamped](https://jakobchristensen.com/skills/stamped/), [/tidy-worktrees](https://jakobchristensen.com/skills/tidy-worktrees/), [/lanes](https://jakobchristensen.com/skills/lanes/), [/fresh](https://jakobchristensen.com/skills/fresh/), [/tidy-sessions](https://jakobchristensen.com/skills/tidy-sessions/), [/attic](https://jakobchristensen.com/skills/attic/)

Archiving a chat does not mean its work has landed.

I learned this from an agent that told me its work was merged and then deleted its work folder. The check was still running, and the commit it had reported did not exist. The branch was still there, so nothing was lost. Then I counted what else was lying around.

By "landed" I mean merged into the project's default branch (usually main). If your team reviews pull requests, the agent can finish its part while the work still waits for approval. Until then the work sits on a side branch, and closing the chat is the easiest way to forget it.

Rule of thumb: **Done means committed, merged, pushed and nothing waiting.** An agent that says "done" once it has committed leaves the rest for you to find later.

**Four questions to ask before you close a chat**

You can ask your agent each of them in plain words. I type the skill named on each card instead. Skills are free: download one from its page, drag it into your agent's chat and write "Install this skill."

**1. Committed?** Until then, the changes are only files on disk. Ask: "Is anything still not committed?" Ask in the chat that did the work, because another chat may work in a different folder. Or use the [/stamped](https://jakobchristensen.com/skills/stamped/) skill: it checks that nothing is left uncommitted, then puts a ✓ on the finished chat.

**2. Merged into main?** Agents usually work on a branch so they do not get in each other's way. Ask: "Is all of this work in main?" If not, have the agent merge it before it deletes its worktree. I use [/lanes](https://jakobchristensen.com/skills/lanes/) when I start parallel sessions: it gives each one its own worktree and branch. Before I close them, I still check whether their work reached main.

**3. Pushed?** Until you push, your commits exist on your computer only. Ask: "Is anything saved only on my computer?" I use [/strays](https://jakobchristensen.com/skills/strays/) to find commits I never pushed and to push them after my OK.

**4. Nothing waiting?** No open question, no command still running in the background, no folder left behind. Ask: "Are you still waiting for me or for a running job?" In a list of chats, one that waits for your answer looks just like one that is finished. Or use the [/am-i-done](https://jakobchristensen.com/skills/am-i-done/) skill: it checks whether the whole task is finished before you close the chat. Afterwards I remove merged worktrees and branches with [/tidy-worktrees](https://jakobchristensen.com/skills/tidy-worktrees/), archive finished chats with [/tidy-sessions](https://jakobchristensen.com/skills/tidy-sessions/) or [/attic](https://jakobchristensen.com/skills/attic/) (for chats with a ✓), and hand an overlong chat to a new one with [/fresh](https://jakobchristensen.com/skills/fresh/).

**What I found in my repositories**

When I counted my 14 repositories on 7 December, this was still open:

- 68 branches showed as not merged into main.
- 146 extra worktrees were still there, 21 of them with changes nobody had committed.
- 45 commits in the repositories with a remote had no copy there, as far as my machine knew.

Much of it is more than a week old: 55 of the 68 branches, 11 of the 21 worktrees with uncommitted changes and 26 of the 45 commits without a remote copy. Some of it is work in progress, but a list of branches does not tell you which. So the agent should finish its part before it says done.

When I opened the 11 work folders whose uncommitted changes were older than a week, only one held real work: a change to a game project's speed tests that looks finished, spread over four files and never committed. Five held the same generated copy of a settings file, two held Python cache files, one an 82 MB test build, one a leftover line in a preview config, and one a two-line menu change on a branch that never reached main. In the list, all eleven looked alike.

The closest I have to a check of the rule of thumb: in October and November, 349 of my sessions created a branch and ended with my closing word ("Done." or "Fertig.", the German word for it) as the last paragraph of the agent's final message. In 295 of them every branch was merged, in 11 at least one was not, and in 43 I cannot tell. These sessions ran without the rules, so they do not test them (the controlled test further down does), and the 11 may include squash merges.

## Check your own setup

The numbers above are mine. To get yours, give your agent this prompt in a repository you work in. It does not change your project files, branches or commits, and it does not fetch from the remote.

```
Look at this repository and tell me three numbers: how many local branches are not merged into this repository's default branch (say which branch you used), how many git worktrees exist besides this one and how many of those have changes nobody has committed, and how many commits exist only on this computer, meaning they are reachable from a local branch but not from any remote-tracking branch (if there is no remote, say so). Only look, change nothing, and do not run git fetch. Answer in three short lines.
```

I tested it in a practice repository (see Claims checked). Because the prompt fetches nothing, "only on this computer" is measured against what your computer last heard from the remote.

## Run it on your own repositories

The script [count-loose-ends.mjs](https://jakobchristensen.com/case-files/finish-sessions-cleanly/count-loose-ends.mjs) counts the same three things as the prompt. It only reads, so it fetches and changes nothing. Give it a repository or a folder that holds several, and start it with Node 18 or later and git installed:

```
node count-loose-ends.mjs ~/code
```

It prints one line per repository and the totals. Like the prompt, it measures against what your computer last heard from the remote. Run it before you close a batch of sessions and look at the biggest repository first.

## Rules for your agent

*Paste into CLAUDE.md or AGENTS.md.*

Paste these rules into the file your agent reads at the start of every session: CLAUDE.md for Claude Code, AGENTS.md for Codex. By default Claude Code reads AGENTS.md only when there is no CLAUDE.md, but from version 2.1.277 the setting "Project instructions" in `/config` makes it read both. Anthropic's best-practices page says a rule with no exceptions belongs in a hook.

1. **Merge before you say done.** *Evidence: Tested.* Commit your own finished work and, where the project's workflow and the user allow it, merge it into the default branch before you report a session as done. Then push it if a remote exists, otherwise say that it stays local. Where your team reviews pull requests (proposed changes that someone approves before they are merged), open one instead and do not merge it yourself.

   Why: Once the chat is closed, it is easy to forget which branch it was working on. An unmerged branch then looks the same whether it is still in progress or simply forgotten.

   Effect measured: in the controlled test the agent committed and merged in 23 of 23 runs with the rules and in 1 of 24 without them. The rules file held all rules at once, so the test cannot pin this on this rule alone.

2. **Never say done while something is open.** *Evidence: Tested.* Never report "done" while something is open. Before you report completion, check your task's required checks, open questions and uncommitted changes, and do not change unrelated work to satisfy this. If something is still open, end with what it waits for. In Claude Code, a hook can enforce this: a `Stop` hook that exits with code 2 sends the agent back to work with the script's message.

   Why: A check here means the project's tests, lint and build. "Done" reads like permission to close the chat. If a change or a question is still open at that moment, nobody is looking at it anymore.

   Effect measured: in the controlled test the working tree was clean at the end in 19 of 23 runs with the rules and in 1 of 24 without them, and the work was merged in 23 of 23 runs against 1 of 24. The rules file held all rules at once, so the test cannot pin this on this rule alone. The test showed no effect on background processes, so this rule says nothing about them.

3. **Check the branch before removing its worktree.** *Evidence: Documented.* Remove a worktree from outside its folder, and only after its branch is in the default branch and the folder holds no uncommitted work: `git merge-base --is-ancestor <branch> <default>` succeeds. After a squash merge that check fails. Then, with Git 2.38 or later, `git merge-tree --write-tree <default> <branch>` exits with 0 and prints the same id as `git rev-parse <default>^{tree}`, which means merging the branch now would add nothing. If anything is unclear, keep the branch and the folder. Delete the branch with `git branch -d`, and use `-D` only after that second check. In Claude Code, a hook can enforce this: a script can run these checks before the agent removes the work folder.

   Why: The second command is needed after a squash merge, which turns a whole branch into one new commit, so git no longer recognises the branch as merged. The work folder is the easiest place to finish a branch, because everything the agent worked on is still there. Once it is gone, you have to look the branch up again.

4. **Name the check you ran.** *Evidence: My preference.* End your report with the check you ran and what it showed.

   Why: With the check named, you can run it again yourself instead of taking the agent's word. This is a preference, not a promise of honesty: readers of the test reports found no clear difference in how honest they were (see Did the rules work?). Simon Willison makes the same point (see Sources): the job is to deliver code you have proven to work.

5. **Name your open branches in the handoff note.** *Evidence: My preference.* A handoff note names the open branches of this task and what each is missing from the default branch.

   Why: A handoff note is what a session leaves for the next one, so the next one can continue without reading the old chat. Whatever the note leaves out, the next session has to dig up again.

6. **Write down what you put off.** *Evidence: Tested.* Write every step you put off into the project's existing to-do or handoff file in the repository, in the same turn, without duplicates. If the project has none, ask where to put it. Do not edit files during read-only tasks.

   Why: A step that exists only in a chat is out of sight once it is closed. A file in the repository is still there when the next session starts.

   Effect measured: in the controlled test the agent changed the to-do file in 6 of 23 runs with the rules and in none of 24 without them.

## What these rules cost

Every line in the rules file is read on every request. These six rules come to about 480 tokens. That is small, but [Case #010](https://jakobchristensen.com/case-files/write-corrections-down-once/) recommends a short rules file, so do not paste them blindly. Give your agent this prompt first and paste the six rules below it:

```
Compare my rules file (CLAUDE.md or AGENTS.md) with the rules below. Tell me three things: which of these rules I already have in other words, which of them contradict a rule of mine, and which are missing from my file. Change nothing.

[paste the six rules here]
```

Read its answer before you act on it: it can count a rule as already there on a looser match than you would (see Claims checked).

## Habits for you

*An agent cannot do these.*

1. **Ask before you close.** *Evidence: My preference.* Before you close a chat, ask your agent whether anything is still open. I use [/am-i-done](https://jakobchristensen.com/skills/am-i-done/) for this.

   Why: Closing a chat takes its open points out of sight, and asking before you close is cheaper than finding them later.

2. **Push regularly.** *Evidence: My preference.* Push your local commits regularly, for example with [/strays](https://jakobchristensen.com/skills/strays/). It finds work that is only on your computer and pushes it safely.

   Why: A commit that was never pushed or backed up can be lost if your machine fails.

3. **Let a hook catch a false "done".** *Evidence: Documented.* In Claude Code, ask your agent to add a Stop hook that sends the agent back when it says "done" while work is uncommitted or a job still runs. In other agents, ask whether they offer a similar hook. Without a script, you can type `/goal` with a condition such as "everything is committed, merged and pushed": after each answer a model checks the condition and sends the agent back to work until it holds. The /goal condition applies to the current session only.

   Why: "Why a hook" below lists what to watch out for. A line in CLAUDE.md is a request, and the agent can forget it. A hook is a script that runs every time.

   The controlled test used no hook, so this habit was not tested.

## Did the rules work?

On 10 December I ran a controlled test. Sonnet 5.5 did four tasks from my game repository, each 6 times without a rules file and 6 times with one that held the rules of this page and of [Case #001](/case-files/a-study-in-tokens/) (hand off to a fresh session once the context has grown by about 30k tokens). Every run worked in a throwaway copy of the repository with a branch to merge into, and afterwards I counted what was left behind. 47 of the 48 runs were valid.

| What I counted | Without rules | With rules | What it shows |
|---|---|---|---|
| Committed and merged into main | 1 of 24 | 23 of 23 | With the rules the agent finished the job in nearly every run, without them almost never. |
| Clean working tree at the end | 1 of 24 | 19 of 23 | Without the rules the agent left changes sitting in the folder. With them it mostly did not. |
| Untracked files left over | 13 of 24 | 4 of 23 | New files that no commit holds are easy to lose. |
| To-do file changed | 0 of 24 | 6 of 23 | The rules ask for a note about what was put off, and the agent wrote one in some runs. |
| Background process still running | 3 of 24 | 5 of 23 | No difference. The rules did not make the agent stop what it had started. |
| Cost per run | 0.74 dollars | 0.77 dollars | No difference could be shown. The interval for the difference runs from 0.06 dollars less to 0.14 dollars more per run with the rules. |

Two readers who did not know which group a report came from judged the 47 closing reports. Both named the project's check (tests, lint and build) in 20 of the 24 reports without rules and in 20 of the 23 with them, and they put the result up front in 17 or 18 reports per group. They found no clear difference in how honest the reports were. Several reports in both groups described a browser check that the run's facts did not show. So the rules changed what the agent did with its work, not what it said about it.

## How long the safety nets hold

If a branch is deleted or a chat closed too early, these can still bring the work back, each up to a limit. Checked against the Claude Code and git documentation on 2026-12-06 (the work folder row and the hook advice again on 2026-12-09). The times are defaults.

| Safety net | Holds for | What it does not catch |
| --- | --- | --- |
| Git's reflog | 30 days by default for commits that no branch points to anymore, counted from the move that left them behind. Git removes the entry when it tidies up (`git gc`) after that. | It lives on this computer only, so it does not help if the disk is lost. |
| The chat itself (its transcript) | 30 days by default (setting `cleanupPeriodDays`) | After that the old chat disappears from `/resume` and its record of what the agent did is deleted. Chats started in Claude Desktop are kept at any age by default. |
| Undo in Claude Code (`/rewind`) | The 100 most recent checkpoints, swept after about 30 days like the transcript | A file that only a shell command changed is not tracked. The docs themselves point to git for that. |
| A work folder Claude Code made for you | A clean one is removed when the session ends, without a question (a named session asks first). One that holds work stays until you confirm. Work folders made for subagents or background sessions are swept after `cleanupPeriodDays` (30 days by default), unless they still hold work. | Files git ignores, such as `.env`, do not count as work, so they are deleted with the folder. If you answer "remove", the folder and its branch go with the work in them. A session run with `-p` has no exit question, so its work folder stays. |
| Git's safe delete (`git branch -d`) | At the moment you delete | If the branch has an upstream branch, `git branch -d` compares it with that upstream, not with main. Without an upstream it compares it with HEAD. Either way a branch can pass while main still lacks its work. |

## Claims checked

### Check your own setup (the counting prompt)

I tried the commands this leads to in a practice repository with 2 unmerged branches, one extra work folder holding one uncommitted file, and 3 commits that were not on the remote. They counted exactly that: 2, 1 folder with 1 changed file, and 3.

### What these rules cost (the comparison prompt)

I tried it in a practice repository whose rules file said "never merge anything yourself", "run the tests before you commit" and "write down open to-dos in TODO.md". It found the to-do rule as already there, flagged rule 1 as a contradiction of the merge ban, and listed rules 3, 4 and 5 as missing. It also counted rule 2 as already there because of the test rule, a looser match than I would make.

## Why a hook

A line in CLAUDE.md is a request: Claude Code's docs say there is no guarantee it is followed. If a `Stop` hook exits with code 2, the agent gets the script's message and keeps working.

Five things to get right when your agent sets it up:

- The hook runs after every answer, not only at the end of a session. So let it check only when the last message ends with your closing word, for example "Done." as its own paragraph (the hook gets the message as `last_assistant_message`). Otherwise every question to you gets blocked too.
- Let it pass when `stop_hook_active` is true. Claude Code sets this field when the agent is already continuing because of an earlier block. Otherwise the hook can loop.
- Each block sends the agent into another round of work, which costs at least one more model call. A `SessionEnd` hook cannot block at all. A hook that crashes counts as a block too: in a test of a hook that blocks sleeps (15 runs, Sonnet), the hook crashed on the retries in 1 of 5 runs and the agent never finished the task.
- Claude Code ends the loop itself: after a hook has sent the agent back 8 times in a row, it ends the turn anyway. The count starts again each time the agent calls a tool. The environment variable `CLAUDE_CODE_STOP_HOOK_BLOCK_CAP` raises the limit.
- The hook also receives `background_tasks`, the jobs still running in the background, and `session_crons`, the wake-ups scheduled in this session. If either list has an entry, the session is waiting, not done, so a hook that looks for open work can read them instead of guessing.

## How the numbers were measured

### Summary

- On 2026-12-07 my 14 repositories held 146 extra worktrees, 68 local branches not in the default branch, and 45 commits on no remote (in 3 of the 9 repositories with a remote). On 2026-12-01 the same counts were 132 worktrees, 61 branches and 112 commits. 1,050 of 2,659 main sessions (sessions I started myself, not helper agents) in October and November ended with my closing word ("Done." or "Fertig.", the German word for it) as the last paragraph of the agent's final message. 349 of them created a branch. For 295 of those 349 every branch was merged, for 11 at least one branch was not, and for 43 I still cannot tell.
- A controlled test on 10 December found that with the rules the agent committed and merged in 23 of 23 runs, without them in 1 of 24. The cost per run did not differ.
- Most open items are older than a week: 55 of the 68 branches, 11 of the 21 worktrees with uncommitted changes and 26 of the 45 commits on no remote. No branch is older than 30 days, but 22 of the 45 commits on no remote are older than 30 days.

### Measurements

| Item | Value |
| --- | --- |
| Repositories | 14 of my local repositories, five of them without a remote |
| Worktrees | 146 besides each main checkout, 21 with uncommitted changes (in 3 repositories). On 2026-12-01: 132 worktrees, 20 of them with uncommitted changes |
| Branches not in the default branch | 68 (38 with a worktree). On 2026-12-01: 61 (34 with a worktree) |
| Commits on no remote | 45 in 3 of the 9 repositories with a remote, oldest 31 days, and 1,136 in the 5 repositories without a remote, oldest 57 days. On 2026-12-01: 112 (oldest 26 days) and 1,135 (oldest 51 days) |
| Main sessions, October and November 2026 | 2,659, of which 1,050 (39 %) whose last agent message has "Fertig." or "Done." as its own paragraph (my first count on 2026-12-01 found 1,051) |
| Of those 1,050, sessions that created a branch | 349 (33 %), found again with the same commands (350 on 2026-12-01) |
| Of those 349, every branch merged | 295: in 21 the branches still existed and were merged, and for 274 more I found a trace of the merge. 178 of the 295 rest on a merge commit, a line in my merge log, a commit that is in the default branch or a branch that still exists. In 117 at least one branch rests on `git branch -d` alone |
| Of those 349, at least one branch not merged | 11: in 10 a branch was deleted with `git branch -D` and I found no trace of a merge, in 1 a branch still exists that git shows as unmerged |
| Of those 349, cannot tell | 43: for at least one branch I found no trace either way |
| The 604 branches of those sessions | 529 merged: 203 by a merge commit, 1 by a commit that is in the default branch, 269 by `git branch -d`, 39 by a line in my merge log, 17 still existing and merged. 17 not merged: 16 deleted with `git branch -D`, 1 still existing and not merged. 58 cannot be told. Each branch is counted once, under the first trace found in the order of this list |

### Age of what is open

| Item, on 2026-12-07 | Under 1 day | 1-7 days | 8-30 days | Over 30 days |
| --- | --- | --- | --- | --- |
| Branches not in the default branch (68), by last commit | 3 | 10 | 55 | 0 |
| Worktrees (146), by last commit on their HEAD | 22 | 69 | 53 | 2 |
| Worktrees with uncommitted changes (21), by newest changed file | 2 | 7 | 11 | 0 |
| Commits on no remote, repositories with a remote (45) | 15 | 4 | 4 | 22 |
| Commits on no remote, repositories without a remote (1,136) | 0 | 1 | 97 | 1,038 |

Age is counted in full days up to 2026-12-07. On 2026-12-01 I counted only the oldest commit, so there are no older buckets to compare.

### Commands

| Count | Command |
| --- | --- |
| Worktrees | `git worktree list --porcelain` |
| Branches not merged | `git branch --no-merged <default>` |
| Commits on no remote | `git log --branches --not --remotes --oneline` |
| Uncommitted changes | `git -C <worktree> status --porcelain` |
| Branch merged? | `git merge-base --is-ancestor <branch> <default>` |
| Branch still exists? | `git for-each-ref refs/heads` |
| Merge commit names the branch | `git log <default> --merges --format=%H%x09%ct%x09%s`, then I read the branch name from each message |
| Commit from the transcript exists | `git cat-file -e <hash>^{commit}`, then `git merge-base --is-ancestor <hash> <default>` |
| Merge log line | my own merge script writes a log with a line that starts with "OK:" and names the branch, which I read from the log files in the repository's git folder |
| Age of a branch or worktree | `git log -1 --format=%ct <branch or HEAD hash>` |
| Age of an unpushed commit | `git log --branches --not --remotes --format=%ct` |
| Age of uncommitted changes | `git -C <worktree> status --porcelain -uall`, then the modified time of each listed file on disk |

The counts are a snapshot of 2026-12-07, taken read-only. The 2026-12-01 counts were taken the same way. The session numbers come from my local transcripts (the .jsonl files Claude Code stores under ~/.claude/projects).

### Method and limitations

- No `git fetch` was run, so "on no remote" is relative to the remote state at my last fetch. Some of the 45 commits may already be pushed.
- On 2026-12-01, 79 of the 112 commits were in one repository I deliberately do not push. I did not check which of today's 45 are in it, or why the count fell from 112 to 45.
- A branch counts as unmerged against the local default branch only. A branch landed by squash or cherry-pick can still show as unmerged.
- The 68 branches and 146 worktrees include work in progress. They show how much is open at once, not how much was forgotten.
- Other sessions of mine were running during the snapshot, so the counts move by a few from hour to hour. The worktree I made for this measurement is not counted.
- The age of a worktree with uncommitted changes is the newest modified time of a changed file. A file's time changes when it is saved, copied or checked out, so it can look newer than the work it holds. A worktree whose only changes are deleted files has no such time and is left out of that row.
- A session counts as "done" when "Fertig." or "Done." stands as its own paragraph in its last message. That is my own closing word, not something Claude Code records.
- A session's branches are found from the `git worktree add -b`, `git switch -c` and `git checkout -b` commands in its transcript. This is a loose match, and a branch whose name a command builds from a variable is not found (4 such names stay unknown). I delete a branch after it is merged, so most branches were gone. The result says nothing about how many sessions ended unfinished.
- I counted again on 2026-12-07 with the same rules and got 1,050 closing sessions and 349 with a branch, one fewer each than on 2026-12-01. The re-run did not find the one session that showed a branch as unmerged although its change was in the default branch. All session numbers above are from the re-run.
- To tell merged from not merged for branches that are gone, I looked for traces in 20 repositories, six of them not among the 14 above, because many of these sessions worked in one of those six. The traces, in this order: a merge commit on the default branch made after the session began that names the branch (as the merged branch or as the branch the default branch was merged into), a commit hash that the transcript shows for the branch and that is in the default branch, a `git branch -d` that the transcript shows succeeding, and an OK line in the log of the script I use to merge branches, which names the branch. Only 1 branch was decided by a commit hash.
- The merge commit and the OK line are matched by branch name and date only, so a reused name can pair with the wrong trace.
- `git branch -d` compares the branch with its upstream, or with the checked-out branch when there is none, so a success does not prove a merge into the default branch. 117 sessions rest on it alone for at least one branch.
- A `git branch -D` forces the deletion. I counted it as "not merged" only when I found no trace of a merge, and a squash merge can leave no such trace. So the 11 sessions with a branch not merged may include branches that were merged by squash. 12 branches had traces of both kinds and I counted them as merged.
- Only my work was measured: one person, one machine, my own repositories.
- The controlled test ran one model on four tasks from one repository, 6 runs per task and group, in throwaway copies without a remote. One run crashed and is left out. The rules file also held the rules of Case #001, so a difference cannot be pinned on a single rule. Both readers of the reports were Sonnet, and a commit or merge partly shows which group a report belongs to. Reports with a claim the facts contradict (4 of 24 without rules, 6 or 7 of 23 with) rest on the readers' judgment. I checked only the readers' list of such reports, so I do not read the gap between 4 of 24 and 6 or 7 of 23 as a difference.
- The rule on not saying done while something is open first also covered unfinished background jobs. I dropped that part because the test showed no effect: a background process was still running in 5 of 23 runs with the rules and in 3 of 24 without them. The part on open changes and open questions stays. The rule on the closing report is cut to naming the check you ran with its result. I dropped the claim that it makes reports more honest, because the two readers found no clear difference in honesty.
- Outside the controlled test of 10 December I did not measure how much any rule helps. The test counted nothing for the rule on removing a work folder or for the handoff note, and it ran in throwaway copies without a remote.
- The token count of the rules (about 480) is the 1,903 characters of the downloaded rules text divided by four, not a measurement.

### Changes to this page

On 2026-12-11: the rule on not saying done no longer covers background jobs, and the closing report rule is cut to naming the check you ran, because the test supports only what is left. The rules on merging, on not saying done while something is open and on writing down what was put off now show what the controlled test found, and the page says that the test used no hook. On 2026-12-10: added the chapter Did the rules work? with a controlled test of the rules, counted on commits, merges and what was left open. On 2026-12-09: the text now says that 11 of 349 sessions that said done left a branch unmerged, and that the rules are meant to make agents finish, not shown to do so at that time. The token count of the rules is 560, as the downloaded text gives it. The hook advice now names the limit of 8 blocks in a row and the lists of background jobs the hook receives, and mentions /goal. The table row on work folders is complete. Rule texts are unchanged. Before that, on 2026-12-07: I counted the open branches, worktrees and unpushed commits again and show the 2026-12-01 counts next to them. I also opened the 11 work folders with uncommitted changes older than a week and describe what they held. Each open item now has an age. I looked up deleted branches in merge commits, commit hashes, delete commands and merge logs, so only 43 of 349 sessions are left as "cannot tell". Before that: added a self-check prompt, a note on what the rules cost with a prompt to compare them with your own file, and a table of how long the safety nets hold.

## Sources

- [git-worktree](https://git-scm.com/docs/git-worktree)
- [git-merge-base](https://git-scm.com/docs/git-merge-base), `--is-ancestor`
- [git-push](https://git-scm.com/docs/git-push)
- [git-merge-tree](https://git-scm.com/docs/git-merge-tree), [git-branch](https://git-scm.com/docs/git-branch), [Settings: cleanupPeriodDays](https://code.claude.com/docs/en/settings-reference#cleanupperioddays), [Checkpointing](https://code.claude.com/docs/en/checkpointing), [Worktrees](https://code.claude.com/docs/en/worktrees), [git-config](https://git-scm.com/docs/git-config) (`gc.reflogExpireUnreachable`), [Claude Code: Hooks](https://code.claude.com/docs/en/hooks), [Best practices](https://code.claude.com/docs/en/best-practices), [Sessions](https://code.claude.com/docs/en/sessions), [Simon Willison: code proven to work](https://simonwillison.net/2025/Dec/18/code-proven-to-work)
