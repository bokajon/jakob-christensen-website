---
name: lost-and-found
license: MIT
description: Finds the user's own questions and ideas again in old Claude Code chats. Keeps a growing copy of the user's own short messages (Claude Code deletes session logs after about 30 days), searches it by words and period, picks out the interesting questions of a period, and lists ideas the user said they would note down but never did. Use when the user asks where they asked or said something, wants an old question, idea or chat back, or asks what ideas or questions they had in a period. Not for searching the code or the project, and not for open questions that sessions asked the user.
compatibility: Needs Python 3 and nothing else (standard library). Reads the session logs under the Claude Code config folder. Ranking in steps 3 and 4 uses a cheap subagent where the tool has one, otherwise the main model.
metadata:
  author: "Jakob Christensen"
  source: "https://jakobchristensen.com"
---

# Lost and found

Goal: the user gets back a question or idea they once typed into a chat, with the date and the session it came from, even when the original log is gone.

Why a copy: Claude Code deletes old session logs after a retention period (default about 30 days, setting `cleanupPeriodDays`). The app's own search is weak on short messages. So the bundled script `scripts/lostfound.py` keeps a store that only grows: one line per message the user typed, no assistant text. Long messages (over 1,500 characters) are left out because they are almost always orders or handovers, not quick thoughts. The store lives in a folder `lost-and-found` inside the Claude Code config folder unless `--store <folder>` or the environment variable `LOSTFOUND_DIR` says otherwise. Run all commands as `python -I scripts/lostfound.py --store <folder> <command>`.

## Steps

1. **Update the store first, every run.** `collect` adds new messages and skips known ones. The first run over a few thousand logs takes about 30 seconds, later runs are shorter. Say so before the first run. If `stats` shows the oldest message is younger than the user expects, tell them that older chats were deleted before the first collect and cannot come back.
2. **Pick the mode from the request.**
   - A word or topic ("where did I ask about the camera") means mode A.
   - "Interesting questions of last week" means mode B.
   - "What ideas did I forget" or "did I ever write that down" means mode C.
   - If the request fits none, ask once which of the three.
3. **Mode A, word search.** Run `search <words> [--since D] [--until D] [--project P]`. All words must appear (substring, any case). Show the best hits as date, session id and the message. If there are no hits, try one shorter or alternative word before saying so, and say what was tried. For many hits, let a cheap subagent pick the five that best match the user's request, from the printed list, never from memory.
4. **Mode B, interesting questions.** Run `questions --since D --until D` (default: the last 7 days). It prints numbered question-like messages. Hand the list to a cheap subagent with the instruction: keep the questions a person would want to find again (a real decision, a surprising observation, a question about how something works), drop commands, confirmations and project chores. Show 10 at most, grouped by day, each with date and session id. Say how many candidates there were.
5. **Mode C, forgotten ideas.** Run `ideas --since D --against <the user's notes files>`. Ask which files are the user's idea or to-do lists if you cannot find them in the project (look for files such as `IDEAS.md`, `TODO.md`). A message is marked `LOST?` when at most one of its four longest words appears in those files, `noted` otherwise. The marking is a word match, not understanding: let a cheap subagent read the `LOST?` lines and keep only real ideas the user meant to keep. Report those, and say that the rest were dropped as noise.
6. **Link the session.** Say the session id and the working folder. To open it: where the tool has a session search (the Claude Code desktop app: `search_session_transcripts`), search for a distinctive phrase of the message once and give the link of the matching session; if it finds nothing, or the tool is not there, give `claude --resume <session id>`. If the log was deleted, resuming does not work: say that the message is only in the store.
7. **Report short.** First line: the answer (the hit or "nothing found"). Then the list. Never invent a hit, never guess which chat from memory.

## Keeping it current (optional)

The store only helps if `collect` runs more often than the retention period. Offer once to schedule it daily (a scheduled task or the system scheduler running `python -I scripts/lostfound.py collect`). Do not install a hook for it, because a hook adds work to every session. Create the schedule only after the user agrees.

## Limits

- Only Claude Code session logs are read. Other tools' chats are not collected.
- Only messages the user typed are searchable. What the assistant answered is not stored, so "which chat explained X" is out of scope.
- Word search matches letters, not meaning. A question about "cameras" is not found by "lens" unless you try both.
