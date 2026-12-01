# 9 Rules to finish Agent Sessions cleanly

2026-11-29 · Jakob Christensen

**Relevant skills:** [/strays](https://jakobchristensen.com/skills/strays/), [/am-i-done](https://jakobchristensen.com/skills/am-i-done/), [/case-closed](https://jakobchristensen.com/skills/case-closed/), [/tidy-worktrees](https://jakobchristensen.com/skills/tidy-worktrees/), [/lanes](https://jakobchristensen.com/skills/lanes/), [/fresh](https://jakobchristensen.com/skills/fresh/), [/tidy-sessions](https://jakobchristensen.com/skills/tidy-sessions/), [/attic](https://jakobchristensen.com/skills/attic/)

Archiving a chat does not mean its work has landed.

Rule of thumb: **Done means committed, merged, pushed where you push, and nothing left waiting.** All four count. An agent that says "done" after the first one leaves the rest for you to find later.

**Terms**

- *Session*: one conversation with the agent, from your first message until you close it.
- *Commit*: a saved snapshot of your changes in git. Uncommitted work is not saved there yet.
- *Merge*: bring a branch's commits into another branch, here main.
- *Push*: send your local commits to the remote.
- *Default branch*: main, or whatever your repository calls it.
- *Check*: the project's test, lint and build run.
- *Background job*: a command that keeps running after the agent has replied.
- *Worktree*: a second folder of the same repository with its own branch, so parallel sessions do not collide.
- *Squash merge*: a merge that turns the whole branch into one new commit, so git no longer sees the branch as merged.
- *Handoff note*: a note the session leaves for the next one.
- *Remote*: the server copy, for example on GitHub.
- *Stop hook*: a script Claude Code runs each time the agent finishes responding.

## Rules for your agent (paste into CLAUDE.md or AGENTS.md)

1. Commit your own finished work and merge it into the default branch before you report a session as done. Where your team reviews pull requests, open one instead and do not merge it yourself.
2. Never report "done" while a check is red, a question is open, work is uncommitted, or a background job still runs. A job counts as finished only when its own output shows it ended. If something is still open, end with what it waits for.
3. Remove a worktree only after its branch is in main: `git merge-base --is-ancestor <branch> main` succeeds. After a squash merge that check fails. Then, with Git 2.38 or later, the branch is in main when `git merge-tree --write-tree main <branch>` prints the same id as `git rev-parse main^{tree}`. Delete the branch with `git branch -d`. Use `-D` only after that second check.
4. End with a short report: what is not pushed, what is not deployed, and for the rest the command you ran and its result, one line each.
5. A handoff note names every open branch and what it is missing from main.
6. Write every step you put off into a to-do file in the repository, in the same turn.

## Habits for you (an agent cannot do these)

1. Before you close a chat, run /am-i-done (a skill, linked above).
2. Push your local commits regularly, for example with /strays.
3. Add a Stop hook that sends the agent back when it says "done" while work is uncommitted or a job still runs.

## Why a hook, and its catch

A line in CLAUDE.md is a request: Claude Code's docs say there is no guarantee it is followed. A `Stop` hook is a script Claude Code runs every time the agent finishes responding. If it exits with code 2, the agent gets the script's message and keeps working.

It runs after every answer, not only at the end of a session. Check only when the last message ends with your closing word, for example "Done." as its own paragraph (the hook gets the message as `last_assistant_message`), or every question to you gets blocked too. Let it pass when `stop_hook_active` is true, or it can loop. Each block costs one more model call. A `SessionEnd` hook cannot block at all.

## The four checks

The rule of thumb above has four parts. For the first three there is a command that answers it, and for each a skill that does the work for you.

- **Committed?** Run `git status --porcelain` in the session's folder. Any output means uncommitted work, and a session in another folder cannot see it. Skill: [/case-closed](https://jakobchristensen.com/skills/case-closed/)
- **Merged into main?** Run `git branch --no-merged main`. Every branch it lists is not merged into main yet (a squash-merged branch shows up too, see rule 3): integrate it first, then remove its worktree. Skill: [/lanes](https://jakobchristensen.com/skills/lanes/)
- **Pushed?** Run `git log --branches --not --remotes --oneline`. Every line is a commit that no remote had at your last fetch. Skill: [/strays](https://jakobchristensen.com/skills/strays/)
- **Nothing waiting?** No single command covers this: look for an open question, a running background job or a leftover worktree. Skills: [/am-i-done](https://jakobchristensen.com/skills/am-i-done/) looks for them before you close a chat, [/fresh](https://jakobchristensen.com/skills/fresh/) hands open work to the next session, [/tidy-worktrees](https://jakobchristensen.com/skills/tidy-worktrees/), [/tidy-sessions](https://jakobchristensen.com/skills/tidy-sessions/) and [/attic](https://jakobchristensen.com/skills/attic/) clean up afterwards

## How the numbers were measured

### Summary

- On 2026-11-29 my 14 repositories held 101 extra worktrees, 61 local branches not in the default branch, and 129 commits on no remote (in 3 of the 9 repositories with a remote). 973 of 2,497 main sessions in October and November ended with "Fertig." or "Done.". For the branches those sessions created, I cannot say how many were never merged.

### Measurements

| Item | Value |
| --- | --- |
| Repositories | 14 of my local repositories, five of them without a remote |
| Worktrees | 101 besides each main checkout, 11 with uncommitted changes (in 3 repositories) |
| Branches not in the default branch | 61 (34 with a worktree) |
| Commits on no remote | 129 in 3 of the 9 repositories with a remote, oldest 23 days, and 1,135 in the 5 repositories without a remote, oldest 49 days |
| Main sessions, October and November 2026 | 2,497, of which 973 (39 %) whose last agent message has "Fertig." or "Done." as its own paragraph |
| Of those 973, sessions that created a branch | 329 (34 %): 19 had every branch merged into the default branch, 0 had a branch still unmerged, 310 had a branch that no longer exists, so I cannot tell |

### Commands

| Count | Command |
| --- | --- |
| Worktrees | `git worktree list --porcelain` |
| Branches not merged | `git branch --no-merged <default>` |
| Commits on no remote | `git log --branches --not --remotes --oneline` |
| Uncommitted changes | `git -C <worktree> status --porcelain` |
| Branch merged? | `git merge-base --is-ancestor <branch> <default>` |

The counts are a snapshot of 2026-11-29, taken read-only. The session numbers come from my local transcripts (the .jsonl files Claude Code stores under ~/.claude/projects).

### Method and limitations

- No `git fetch` was run, so "on no remote" is relative to the remote state at my last fetch. Some of the 129 commits may already be pushed.
- A branch counts as unmerged against the local default branch only. A branch landed by squash or cherry-pick can still show as unmerged.
- The 61 branches and 101 worktrees include work in progress that is not meant to be finished yet. They show how much is open at once, not how much was forgotten.
- A session counts as "done" when "Fertig." or "Done." stands as its own paragraph in its last message. That is my own closing word, not something Claude Code records.
- A session's branches are found from the `git worktree add -b`, `git switch -c` and `git checkout -b` commands in its transcript. This is a loose match. I delete a branch after it is integrated, so most branches were gone and I could not check them. The result says nothing about how many sessions ended unfinished.
- Only my work was measured: one person, one machine, my own repositories.
- I did not measure how much any rule helps. The rules come from experience.

## Sources

- [git-worktree](https://git-scm.com/docs/git-worktree)
- [git-merge-base](https://git-scm.com/docs/git-merge-base), `--is-ancestor`
- [git-push](https://git-scm.com/docs/git-push)
- [git-merge-tree](https://git-scm.com/docs/git-merge-tree), [git-branch](https://git-scm.com/docs/git-branch), [Claude Code: Hooks](https://code.claude.com/docs/en/hooks), [Best practices](https://code.claude.com/docs/en/best-practices), [Sessions](https://code.claude.com/docs/en/sessions), [Simon Willison: code proven to work](https://simonwillison.net/2025/Dec/18/code-proven-to-work)
