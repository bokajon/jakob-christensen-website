# 6 Rules + 3 Habits to finish Agent Sessions cleanly

Jakob Christensen · 2026-11-29

An agent once told me its work was merged when it was not, and then I found more loose ends in my repositories. These 6 rules and 3 habits make your agent finish everything before it says it is done.

**Relevant skills:** [/strays](https://jakobchristensen.com/skills/strays/), [/am-i-done](https://jakobchristensen.com/skills/am-i-done/), [/stamped](https://jakobchristensen.com/skills/stamped/), [/tidy-worktrees](https://jakobchristensen.com/skills/tidy-worktrees/), [/lanes](https://jakobchristensen.com/skills/lanes/), [/fresh](https://jakobchristensen.com/skills/fresh/), [/tidy-sessions](https://jakobchristensen.com/skills/tidy-sessions/), [/attic](https://jakobchristensen.com/skills/attic/)

Archiving a chat does not mean its work has landed.

I learned this from an agent that told me its work was merged and then deleted its work folder. The check was still running, and the commit it had reported did not exist. The branch was still there, so nothing was lost. After that I counted what else was lying around in my repositories.

By landed I mean merged into main, the branch of the project that everything else builds on. Until then the work sits on a side branch, and closing the chat is the easiest way to forget it. The rules below make an agent finish all of it before it says "done". The habits after them are the part only you can do.

Rule of thumb: **Done means committed, merged, pushed and nothing waiting.** All four count. An agent that says "done" after the first one leaves the rest for you to find later.

**Four questions to ask before you close a chat**

You can ask your agent each of them in plain words. I don't ask any more: I type a skill instead, a ready-made instruction file my agent follows when I type its name. Each card names the one I use. They are free: download one from its page, drag it into your agent's chat and write "Install this skill."

**1. Committed?** A commit is a saved snapshot of your changes in git, the tool that keeps the project's history. Until then, the changes are only files on disk. Ask: "Is anything still not committed?" Ask in the chat that did the work, because a chat in another folder cannot see its changes. Or use the [/stamped](https://jakobchristensen.com/skills/stamped/) skill: it checks that nothing is left uncommitted, then puts a ✓ on the finished chat.

**2. Merged into main?** Agents usually work on a branch, a separate line of changes, so they do not get in each other's way. Merging brings that branch back into main, the project's main line (also called the default branch). Ask: "Is all of this work in main?" If not, have the agent merge it before it deletes its extra work folder (a worktree). Or use the [/lanes](https://jakobchristensen.com/skills/lanes/) skill: it gives each parallel session its own worktree and branch, so they do not overwrite each other's work.

**3. Pushed?** Pushing sends your commits to the remote, the copy on a server such as GitHub. Until then they exist on your computer only. Ask: "Is anything saved only on my computer?" Or use the [/strays](https://jakobchristensen.com/skills/strays/) skill: it finds commits you never pushed and pushes them after your OK.

**4. Nothing waiting?** No open question, no command still running in the background, no folder left behind. Ask: "Are you still waiting for me or for a running job?" In a list of chats, one that waits for your answer looks just like one that is finished. Or use the [/am-i-done](https://jakobchristensen.com/skills/am-i-done/) skill: it checks whether the whole task is finished before you close the chat. For tidying up afterwards there are [/fresh](https://jakobchristensen.com/skills/fresh/), [/tidy-worktrees](https://jakobchristensen.com/skills/tidy-worktrees/), [/tidy-sessions](https://jakobchristensen.com/skills/tidy-sessions/) and [/attic](https://jakobchristensen.com/skills/attic/).

**Example**

When I counted my 14 repositories on 1 December, this was still open:

- 61 branches showed as not merged into main.
- 132 extra work folders (worktrees) were still there, 20 of them with changes nobody had committed.
- 112 commits had no copy on a remote, as far as my machine knew.

Not all of this was forgotten. Some of it was work in progress, some was on purpose. But a list of branches does not tell you which is which, and that is why the agent should finish its part before it says done.

**Check your own setup**

The numbers above are mine. To get yours, give your agent this prompt in a repository you work in. It only looks and changes nothing.

```
Look at this repository and tell me three numbers: how many local branches are not merged into the main branch, how many extra work folders (git worktrees) exist besides this one and how many of those have changes nobody has committed, and how many commits exist only on this computer and not on the remote. Only look, change nothing, and do not run git fetch. Answer in three short lines.
```

I tested this prompt in a practice repository. The result is under Claims checked. Because the prompt fetches nothing, "only on this computer" is measured against what your computer last heard from the remote.

## Rules for your agent (paste into CLAUDE.md or AGENTS.md)

These rules are written for your agent, not for you, which is why they read like orders. Paste them into the file your agent reads at the start of every session: CLAUDE.md for Claude Code, AGENTS.md for Codex. Claude Code reads AGENTS.md only when there is no CLAUDE.md. You can also download them.

**What these rules cost, and how to add them without doubling up.** Your agent reads its rules file at the start of every session, so every line in it costs space each time. These six rules come to about 300 tokens (the units a model reads). That is small, but case #001 recommends a short rules file, so do not paste blindly. Give your agent this prompt first and paste the six rules below it:

```
Compare my rules file (CLAUDE.md or AGENTS.md) with the rules below. Tell me three things: which of these rules I already have in other words, which of them contradict a rule of mine, and which are missing from my file. Change nothing.

[paste the six rules here]
```

I tested this prompt in a practice repository. The result is under Claims checked. Read its answer before you act on it, because it can count a rule as already there on a looser match than you would make.

1. **Merge before you say done.** Commit your own finished work and merge it into the default branch before you report a session as done. Where your team reviews pull requests (proposed changes that someone approves before they are merged), open one instead and do not merge it yourself.

   Why: Once the chat is closed, nobody remembers the branch. An unmerged branch then looks the same whether it is still in progress or simply forgotten.

2. **Never say done while something is open.** Never report "done" while a check is red, a question is open, work is uncommitted, or a background job still runs. A job counts as finished only when its own output shows it ended. If something is still open, end with what it waits for.

   Why: A check here means the project's tests, lint and build. "Done" reads like permission to close the chat. If something is still running at that moment, nobody is watching it anymore.

3. **Check the branch before removing its worktree.** Remove a worktree only after its branch is in main: `git merge-base --is-ancestor <branch> main` succeeds. After a squash merge that check fails. Then, with Git 2.38 or later, the branch is in main when `git merge-tree --write-tree main <branch>` prints the same id as `git rev-parse main^{tree}`. Delete the branch with `git branch -d`. Use `-D` only after that second check.

   Why: In short: before the agent deletes a work folder, it proves that the folder's branch is already in main. The commands are for the agent. The second one is needed after a squash merge, which turns a whole branch into one new commit, so git no longer recognises the branch as merged. The work folder is the easiest place to finish a branch from, because everything the agent was working on is still there. Once the folder is gone, an unmerged branch is only a name in a list.

4. **Close with a report that can be checked.** End with a short report: what is not pushed, what is not deployed (not live yet), and for each finished step the command you ran and its result, one line each.

   Why: With a report like that you see what is left without scrolling through the whole chat, and you can rerun any command to check what the agent claims.

5. **Name every open branch in the handoff note.** A handoff note names every open branch and what it is missing from main.

   Why: A handoff note is what a session leaves for the next one, so the next one can continue without reading the old chat. The next session has not seen this conversation. Whatever the note leaves out, it has to dig up again on its own.

6. **Write down what you put off.** Write every step you put off into a to-do file in the repository, in the same turn (one reply of the agent).

   Why: A step that exists only in a chat is out of sight once the chat is closed, and nobody reads an old chat to find it. A file in the repository is still there when the next session starts.

## Habits for you (an agent cannot do these)

1. **Ask before you close.** Before you close a chat, run [/am-i-done](https://jakobchristensen.com/skills/am-i-done/). It checks whether the whole task is finished and lists what is still open.

   Why: Closing a chat takes its open points out of sight, and asking before you close is cheaper than finding them later.

2. **Push regularly.** Push your local commits regularly, for example with [/strays](https://jakobchristensen.com/skills/strays/). It finds work that is only on your computer and pushes it safely.

   Why: A commit that was never pushed exists on one machine only. If that machine breaks, the work is gone with it.

3. **Let a hook catch a false "done".** Ask your agent to add a Stop hook that sends the agent back when it says "done" while work is uncommitted or a job still runs.

   Why: A Stop hook is a small script Claude Code runs every time the agent finishes a reply. "Why a hook" further down lists what to watch out for when you set one up. A line in CLAUDE.md is a request, and the agent can forget it. A hook is a script that runs every time.

## How long the safety nets hold

If a branch is deleted or a chat closed too early, a few things can still bring the work back. Each of them runs out, and each has a gap. I checked these against the Claude Code and git documentation on 2026-12-06. The times are defaults, yours may differ.

| Safety net | Holds for | What it does not catch |
| --- | --- | --- |
| Git's log of recent moves (the reflog) | 30 days by default for commits that no branch points to anymore | It lives on this computer only, so it does not help if the disk is lost. |
| The chat itself (its transcript) | 30 days by default (setting `cleanupPeriodDays`) | After that the old chat disappears from `/resume` and its record of what the agent did is deleted. Chats started in Claude Desktop are kept longer by default. |
| Undo in Claude Code (`/rewind`) | The 100 most recent checkpoints, swept after about 30 days like the transcript | A file that only a shell command changed is not tracked. The docs themselves point to git for that. |
| A work folder Claude Code removes for you | Until the session ends | Files git ignores, such as `.env`, do not count as work, so they are deleted with the folder. |
| Git's safe delete (`git branch -d`) | At the moment you delete | If the branch has an upstream branch, `git branch -d` compares it with that upstream, not with main. Without an upstream it compares it with HEAD. Either way a branch can pass while main still lacks its work. |

## Claims checked

### Check your own setup (the counting prompt)

I tried the commands this leads to in a practice repository with 2 unmerged branches, one extra work folder holding one uncommitted file, and 3 commits that were not on the remote. They counted exactly that: 2, 1 folder with 1 changed file, and 3.

### What these rules cost (the comparison prompt)

I tried it in a practice repository whose rules file said "never merge anything yourself", "run the tests before you commit" and "write down open to-dos in TODO.md". It found the to-do rule as already there, flagged rule 1 as a contradiction of the merge ban, and listed rules 3, 4 and 5 as missing. It also counted rule 2 as already there because of the test rule, which is a looser match than I would make, so read its answer before you act on it.

## Why a hook

A line in CLAUDE.md is a request: Claude Code's docs say there is no guarantee it is followed. A `Stop` hook is a script Claude Code runs every time the agent finishes responding. If it exits with code 2, the agent gets the script's message and keeps working.

Three things to get right when your agent sets it up:

- The hook runs after every answer, not only at the end of a session. So let it check only when the last message ends with your closing word, for example "Done." as its own paragraph (the hook gets the message as `last_assistant_message`). Otherwise every question to you gets blocked too.
- Let it pass when `stop_hook_active` is true. Claude Code sets this field when the agent is already continuing because of an earlier block. Otherwise the hook can loop.
- Each block sends the agent into another round of work, which costs one more model call. A `SessionEnd` hook cannot block at all.

## How the numbers were measured

### Summary

- On 2026-12-01 my 14 repositories held 132 extra worktrees, 61 local branches not in the default branch, and 112 commits on no remote (in 3 of the 9 repositories with a remote). 1,051 of 2,659 main sessions in October and November ended with my closing word, "Fertig." (German for "Done.") or "Done.". For the branches those sessions created, I cannot say how many were never merged.

### Measurements

| Item | Value |
| --- | --- |
| Repositories | 14 of my local repositories, five of them without a remote |
| Worktrees | 132 besides each main checkout, 20 with uncommitted changes (in 3 repositories) |
| Branches not in the default branch | 61 (34 with a worktree) |
| Commits on no remote | 112 in 3 of the 9 repositories with a remote, oldest 26 days, and 1,135 in the 5 repositories without a remote, oldest 51 days |
| Main sessions, October and November 2026 | 2,659, of which 1,051 (40 %) whose last agent message has "Fertig." or "Done." as its own paragraph |
| Of those 1,051, sessions that created a branch | 350 (33 %): 21 had every branch merged into the default branch, 1 had a branch that git still shows as unmerged although its change is in the default branch, 328 had a branch that no longer exists, so I cannot tell |

### Commands

| Count | Command |
| --- | --- |
| Worktrees | `git worktree list --porcelain` |
| Branches not merged | `git branch --no-merged <default>` |
| Commits on no remote | `git log --branches --not --remotes --oneline` |
| Uncommitted changes | `git -C <worktree> status --porcelain` |
| Branch merged? | `git merge-base --is-ancestor <branch> <default>` |

The counts are a snapshot of 2026-12-01, taken read-only. The session numbers come from my local transcripts (the .jsonl files Claude Code stores under ~/.claude/projects).

### Method and limitations

- No `git fetch` was run, so "on no remote" is relative to the remote state at my last fetch. Some of the 112 commits may already be pushed. The 112 count only the nine repositories that have a remote. My five repositories without one held 1,135 more.
- 79 of the 112 commits are in one repository I deliberately do not push.
- A branch counts as unmerged against the local default branch only. A branch landed by squash or cherry-pick can still show as unmerged.
- The 61 branches and 132 worktrees include work in progress that is not meant to be finished yet. They show how much is open at once, not how much was forgotten.
- A session counts as "done" when "Fertig." or "Done." stands as its own paragraph in its last message. That is my own closing word, not something Claude Code records.
- A session's branches are found from the `git worktree add -b`, `git switch -c` and `git checkout -b` commands in its transcript. This is a loose match. I delete a branch after it is merged, so most branches were gone and I could not check them. The result says nothing about how many sessions ended unfinished.
- Only my work was measured: one person, one machine, my own repositories.
- I did not measure how much any rule helps. The rules come from experience.
- The token count of the rules (about 300) is estimated as the number of characters divided by four, not a measurement.

### Changes to this page

What changed: added a self-check prompt, a tag on each rule, a note on what the rules cost with a prompt to compare them with your own file, and a table of how long the safety nets hold. Rule texts and numbers are unchanged.

## Sources

- [git-worktree](https://git-scm.com/docs/git-worktree)
- [git-merge-base](https://git-scm.com/docs/git-merge-base), `--is-ancestor`
- [git-push](https://git-scm.com/docs/git-push)
- [git-merge-tree](https://git-scm.com/docs/git-merge-tree), [git-branch](https://git-scm.com/docs/git-branch), [Settings: cleanupPeriodDays](https://code.claude.com/docs/en/settings-reference#cleanupperioddays), [Checkpointing](https://code.claude.com/docs/en/checkpointing), [Worktrees](https://code.claude.com/docs/en/worktrees), [git-config](https://git-scm.com/docs/git-config) (`gc.reflogExpireUnreachable`), [Claude Code: Hooks](https://code.claude.com/docs/en/hooks), [Best practices](https://code.claude.com/docs/en/best-practices), [Sessions](https://code.claude.com/docs/en/sessions), [Simon Willison: code proven to work](https://simonwillison.net/2025/Dec/18/code-proven-to-work)
