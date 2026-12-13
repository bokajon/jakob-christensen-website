# Cases

Jakob Christensen · 2026-12-11 · Online: https://jakobchristensen.com/case-files/

My setup: one person on Windows 10, with no review by anyone else before work is merged.

Rules for coding agents are easy to write and hard to check. So I measured which of my own rules and habits for Claude Code and Codex actually help, and turned what I found into ten cases you can learn from and copy.

Each case ends in rules you can paste into your rules file, and some also end in habits for you. Under every rule a Why line says what I counted or why I think it works, so you can judge whether it fits your setup.

## Start here

Pick the problem that sounds like yours. Each one leads to the case that measured it, a skill and a rule to paste.

### My agent stops too early

It ends a job with work still left, and I have to type "continue" to get it going again.

- Case: [Case #009](https://jakobchristensen.com/case-files/the-silence-of-the-agent/) - The Silence of the Agent
- Skill: [/am-i-done](https://jakobchristensen.com/skills/am-i-done/) - Checks whether the whole task is finished before you close the chat

Rule for your agent: Wait only for what will wake you, and check everything else yourself. You may end your turn to wait for something that reports back and wakes you, such as a background command, a timer or a helper agent. If nothing will report back, for example a run in another window or a file that nobody announces, check it yourself with one check per tool call and never in a sleep loop, or start the wait with `run_in_background` or follow it with the Monitor tool so that it reports back. Report only after you have read the result.

### My usage limit runs out

Every helper agent has its own context and uses tokens on every request it makes.

- Case: [Case #001](https://jakobchristensen.com/case-files/cache-me-if-you-can/) - Cache Me If You Can
- Skill: [/cheap-agents](https://jakobchristensen.com/skills/cheap-agents/) - Decides if a helper agent is worth it, and which model is good enough

Rule for your agent: When you hand a job to a helper agent and the job has a clear brief and a test or check that says whether it worked, start the helper on Sonnet with high effort. Keep open questions, planning and design on Opus, because no test here measured them.

### I repeat the same corrections

A correction I gave last week is gone in the next session, so I give it again.

- Case: [Case #010](https://jakobchristensen.com/case-files/the-correction-always-rings-twice/) - The Correction Always Rings Twice
- Skill: [/now-and-then](https://jakobchristensen.com/skills/now-and-then/) - Remembers decisions and open points, so every session knows them

Rule for your agent: When your human gives you the same correction a second time, write it into the rules file in that turn as one short line that says what you do and when. First search the file for a line that already covers the topic, and sharpen that line without making it longer if its trigger fits the moment. Then add a check that runs when you finish, for example a Stop hook that sends you back when a reply names a file without a link.

### Parallel sessions overwrite each other

Two sessions working in the same folder could overwrite each other's changes. In my test of 12 pairs of sessions nothing was lost, with or without the rule.

- Case: [Case #001](https://jakobchristensen.com/case-files/cache-me-if-you-can/) - Cache Me If You Can
- Skill: [/lanes](https://jakobchristensen.com/skills/lanes/) - Keeps agent sessions from overwriting each other's work in one repo

Rule for your agent: If you run several sessions on one repository at the same time, give each its own worktree and branch, and merge one branch at a time into the main branch.

### I never know when a session is really finished

The agent says "done" while work is still unmerged, unpushed or waiting.

- Case: [Case #003](https://jakobchristensen.com/case-files/unmerged-mysteries/) - Unmerged Mysteries
- Skill: [/stamped](https://jakobchristensen.com/skills/stamped/) - Puts a ✓ check mark on finished sessions in Claude Code Desktop

Rule for your agent: Never report "done" while something is open. Before you report completion, check your task's required checks, open questions and uncommitted changes, and do not change unrelated work to satisfy this.

## The cases

- [Case #001: Cache Me If You Can](https://jakobchristensen.com/case-files/cache-me-if-you-can/): 5 Rules + 5 Habits to reduce Agent Usage
- [Case #002: A Study in Waiting](https://jakobchristensen.com/case-files/a-study-in-waiting/): 5 Rules + 3 Habits to speed up Agent Sessions
- [Case #003: Unmerged Mysteries](https://jakobchristensen.com/case-files/unmerged-mysteries/): 6 Rules + 3 Habits to finish Agent Sessions cleanly
- [Case #004: The Unusual Suspects](https://jakobchristensen.com/case-files/the-unusual-suspects/): 7 Rules to keep parallel Agent Sessions stable
- [Case #005: The Chat That Knew Too Much](https://jakobchristensen.com/case-files/the-chat-that-knew-too-much/): 2 Rules to start a fresh chat before the context gets long
- [Case #006: The Talented Mr. Sonnet](https://jakobchristensen.com/case-files/the-talented-mr-sonnet/): 2 Rules + 2 Habits to pick the right model
- [Case #007: Burn After Rereading](https://jakobchristensen.com/case-files/burn-after-rereading/): 4 Rules + 2 Habits to price every line of your rules and hooks
- [Case #008: Strangers in a Repo](https://jakobchristensen.com/case-files/strangers-in-a-repo/): 3 Rules + 4 Habits to run three agents with one in charge
- [Case #009: The Silence of the Agent](https://jakobchristensen.com/case-files/the-silence-of-the-agent/): 4 Rules + 1 Habit against stopping early
- [Case #010: The Correction Always Rings Twice](https://jakobchristensen.com/case-files/the-correction-always-rings-twice/): 7 Rules + 5 Habits to stop repeating corrections

## Rules that come back

Seven recurring rules, with the case that explains each one and where else it appears.

1. **Test only what changed before a commit.** [Case #002](https://jakobchristensen.com/case-files/a-study-in-waiting/) sets the rule out. [Case #004](https://jakobchristensen.com/case-files/the-unusual-suspects/) points to it because full test runs on every commit stack up when several sessions commit at once.

2. **Run long commands in the background.** [Case #002](https://jakobchristensen.com/case-files/a-study-in-waiting/) sets the rule out. [Case #009](https://jakobchristensen.com/case-files/the-silence-of-the-agent/) adds the other half: the agent must itself check anything that will not wake it when it is done.

3. **Hand off to a fresh session at a natural break once the context is large.** [Case #005](https://jakobchristensen.com/case-files/the-chat-that-knew-too-much/) sets the rule out, and [Case #001](https://jakobchristensen.com/case-files/cache-me-if-you-can/) links to it and adds the habit of starting fresh from a handoff file after a long break.

4. **Keep the rules file short.** [Case #010](https://jakobchristensen.com/case-files/the-correction-always-rings-twice/) sets the rule out. [Case #001](https://jakobchristensen.com/case-files/cache-me-if-you-can/) links to it because every line goes out with every request, [Case #003](https://jakobchristensen.com/case-files/unmerged-mysteries/) because six pasted rules cost space in every session, and [Case #008](https://jakobchristensen.com/case-files/strangers-in-a-repo/) because Codex stops reading rules files after 32 KiB in total.

5. **Give each parallel session its own worktree.** [Case #001](https://jakobchristensen.com/case-files/cache-me-if-you-can/) sets the rule out, and [Case #008](https://jakobchristensen.com/case-files/strangers-in-a-repo/) applies it to Claude Code, Codex and Antigravity side by side with a branch prefix per agent.

6. **Never report done while something is open.** [Case #003](https://jakobchristensen.com/case-files/unmerged-mysteries/) sets the rule out. [Case #009](https://jakobchristensen.com/case-files/the-silence-of-the-agent/) asks for the same in two other forms: a checklist file that the agent ticks off, and a closing report that names what is still open and why.

7. **Do not ask for a go-ahead on a routine step.** [Case #009](https://jakobchristensen.com/case-files/the-silence-of-the-agent/) sets the rule out. [Case #002](https://jakobchristensen.com/case-files/a-study-in-waiting/) has the same rule for routine steps such as committing your own work.


## Check your own sessions

Five cases include six scripts you can run on your own computer. They read your Claude Code session logs or Git repositories without changing anything. Each case includes the commands to copy.

- [Case #001](https://jakobchristensen.com/case-files/cache-me-if-you-can/#run-on-your-logs): Where do your tokens go? Requests, context size, which models used them, and whether a rule you added changed anything.
- [Case #002](https://jakobchristensen.com/case-files/a-study-in-waiting/#run-on-your-logs): Where does the time go? How long the agent works, how long it waits for you, and which commands take longest.
- [Case #003](https://jakobchristensen.com/case-files/unmerged-mysteries/#run-on-your-logs): What did your agents leave behind? Extra worktrees, branches that were never merged and commits that were never pushed.
- [Case #009](https://jakobchristensen.com/case-files/the-silence-of-the-agent/#run-on-your-logs): How often did you type “continue” to get the agent moving again? How often did a session end with tasks still open?
- [Case #010](https://jakobchristensen.com/case-files/the-correction-always-rings-twice/#run-on-your-logs): How often did an agent change your rules file, and on which days?

[Case #006](https://jakobchristensen.com/case-files/the-talented-mr-sonnet/#reproduce) also offers a test kit to compare models on your own code. It starts new Claude Code runs that count toward your usage.

2026-12-11: Shortened, no rule or test result removed.
