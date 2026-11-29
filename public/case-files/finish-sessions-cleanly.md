# 7 Rules to finish Claude Code sessions cleanly

2026-11-29 · Jakob Christensen

**Relevant skills:** [/strays](https://jakobchristensen.com/skills/strays/), [/am-i-done](https://jakobchristensen.com/skills/am-i-done/), [/case-closed](https://jakobchristensen.com/skills/case-closed/), [/tidy-worktrees](https://jakobchristensen.com/skills/tidy-worktrees/), [/lanes](https://jakobchristensen.com/skills/lanes/), [/fresh](https://jakobchristensen.com/skills/fresh/), [/tidy-sessions](https://jakobchristensen.com/skills/tidy-sessions/), [/attic](https://jakobchristensen.com/skills/attic/)

**A session is done when its work is committed, merged, pushed, and nothing waits for me.** "Done" means all four. An agent that says "done" after the first one leaves the rest for you to find later.

## Rules

### Rules for your agent (paste into CLAUDE.md or AGENTS.md)

1. Commit your own finished work and integrate it into the default branch before you report a session as done.
2. Never report "done" while a check is red, a question is open, or work is uncommitted. Say what your last sentence waits for instead.
3. Remove a worktree only after `git merge-base --is-ancestor <branch> main` succeeds.
4. End with a short report that names what is not pushed and not deployed.
5. A handoff note names every open branch and what it is missing from main.

### Habits for you (an agent cannot do these)

1. Before you close a chat, run /am-i-done.
2. Push your local commits regularly, for example with /strays.

## The four checks

- **Committed?** 11 of 101 worktrees have uncommitted changes today. Commit before you say done; the next session cannot see your files. Skill: [/case-closed](https://jakobchristensen.com/skills/case-closed/)
- **Merged into main?** 61 local branches are not in the default branch today, 34 of them still with a worktree. Integrate first, then remove the worktree. Skill: [/lanes](https://jakobchristensen.com/skills/lanes/)
- **Pushed?** 129 commits are on no remote in the three repositories that have one, the oldest 23 days old. Five more repositories have no remote at all. Skill: [/strays](https://jakobchristensen.com/skills/strays/)
- **Nothing waiting?** 39 % of my sessions ended with "Fertig." or "Done." (973 of 2,497). An open question, a running job or a leftover worktree still makes that "done" wrong. Skills: [/am-i-done](https://jakobchristensen.com/skills/am-i-done/), [/fresh](https://jakobchristensen.com/skills/fresh/), [/tidy-worktrees](https://jakobchristensen.com/skills/tidy-worktrees/), [/tidy-sessions](https://jakobchristensen.com/skills/tidy-sessions/), [/attic](https://jakobchristensen.com/skills/attic/)

## How the numbers were measured

### Summary

- On 2026-11-29 my 14 repositories held 101 extra worktrees, 61 local branches not in the default branch, and 129 commits on no remote (three repositories with a remote). 973 of 2,497 main sessions in October and November ended with "Fertig." or "Done."; for the branches those sessions created, I cannot say how many were never merged.

### Measurements

| Item | Value |
| --- | --- |
| Repositories | 14 of my local repositories, five of them without a remote |
| Worktrees | 101 besides each main checkout; 11 with uncommitted changes (in 3 repositories) |
| Branches not in the default branch | 61 (34 with a worktree) |
| Commits on no remote | 129 in the 3 repositories with a remote, oldest 23 days; 1,135 in the 5 repositories without a remote, oldest 49 days |
| Main sessions, October and November 2026 | 2,497; 973 (39 %) whose last agent message has "Fertig." or "Done." as its own paragraph |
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
- A session's branches are found from the `git worktree add -b`, `git switch -c` and `git checkout -b` commands in its transcript. This is a loose match. I delete a branch after it is integrated, so most branches were gone and I could not check them; the result says nothing about how many sessions ended unfinished.
- Only my work was measured: one person, one machine, my own repositories.
- I did not measure how much any rule helps. The rules come from experience.

## Sources

- [git-worktree](https://git-scm.com/docs/git-worktree)
- [git-merge-base](https://git-scm.com/docs/git-merge-base), `--is-ancestor`
- [git-push](https://git-scm.com/docs/git-push)
