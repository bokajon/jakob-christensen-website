---
name: skill-image
description: Makes the explanatory process image for one skill page - plans it from the skill text, has Codex CLI paint variants in rounds, lets a blind subagent check them, files every variant, places a faultless one on the page and builds a comparison page. Use with /skill-image <skill name> [variants], for example /skill-image fresh 5. Private to this website repo.
argument-hint: <skill name> [variants per round, default 3]
---

# skill-image

Makes `workflow_rN_vM.png` for one skill page: round N, variant M. Codex paints, never Claude: no SVG, no HTML render, no hand-drawn path. Claude plans, drives Codex CLI, lets a blind checker read the images and files the result.

Style and visual grammar live only in [`docs/agents/skill-page-illustrations.md`](../../../docs/agents/skill-page-illustrations.md). Read it first and open the approved references listed in `docs/agents/skill-image-refs/approved.txt`. This skill copies none of it. The fixed text that goes to Codex is [`style-prompt.md`](style-prompt.md).

Arguments: `<name> [K]`. `<name>` = the skill, no name: stop and ask. `K` = variants per round, default 3. Cost: each round spends Codex credits for every variant plus one subagent run, at most 3 rounds. Work in your own worktree of this repo, never in the main checkout. Variables: `W` = `temp/skill-image/<name>` (create it), `SKILLPNG` = `public/skills/<name>`.

## Steps

1. **Read.** The whole skill text: the published `public/agent-skills/<name>/SKILL.md`, else `C:\Users\fhs30332\.claude\skills\<name>\SKILL.md`, plus every file it points at that changes the flow. Also the page `tools/skill-pages/<name>.html`. Done when you can name every step, condition, input, output and failure path without looking back.

2. **Plan.** Write `W/plan.md` with these sections, nothing painted yet:
   - `Canvas`: 3:1, 2172 x 724, or two plans when the process is too big for one image (see the guide).
   - `Nodes`: one line each, `id | kind (box, circle, frame) | LABEL`. Frames list the ids they hold.
   - `Arrows`: in execution order, `id -> id | outcome word or none`. A fan-out or fan-in is one line per arrow.
   - `Decisions`: per decision circle, both outcomes with the word set on each arrow.
   - `Return paths`: every failure and retry path, from where to where.
   - `Labels`: every text of the image in final wording, uppercase, aim for 3 words per box, at most 5 (frame titles at most 5), no other text except the title `/<SKILL NAME>` in the top left corner, which the style prompt adds on its own (do not list it as a node, but expect it when you compare).
   - `Caption`: two plain sentences for the page, no semicolons, no dashes.
   Show only what the skill does. Skip a detail rather than imply a wrong process.

3. **Check the plan.** Go through the plan line by line against the skill text. For each node, arrow, decision and return path find the sentence in the skill that justifies it, and for each skill step that matters find its node. Fix the plan until every line has its source and no important step is missing. Strict rules, each broken one is a fault of the plan: every decision and every question or wait for the user has one arrow per outcome the skill names (a No, a failure, "too long to repeat", "different result" included, never only the happy exit); the condition that makes a decision go one way stands in the arrow word or the frame title where it applies, not shortened away; a step the skill describes as conditional ("if any", "only when") carries that condition in its label or sits behind a decision; every failure or retry path of the main line is drawn, or named in the caption as left out. Write the result as a `Checked` section at the end of the plan (line, source quote, ok). Paint only after this section has no open line.

4. **Paint a round.** Round `R` = the next free number (look at `SKILLPNG/workflow_rR_v*.png`).
   - Build one prompt per variant, `W/prompt_rR_vM.md`: the text of `style-prompt.md`, a line `Save the PNG at: <W>\rR_vM\rR_vM.png`, then the `plan.md` sections `Canvas` to `Labels` (not `Caption`, not `Checked`). From round 2 add a `Correction:` paragraph with the notes of step 6.
   - References: the at most 3 last lines of `docs/agents/skill-image-refs/approved.txt` (files in that folder). Never scan the folder.
   - Paint the `K` variants through the kiln runner, in PowerShell, one call per variant, all started with `-NoWait`:
     `& 'C:\Users\fhs30332\.claude\skills\kiln\scripts\codex_run.ps1' -Prompt <W>\prompt_rR_vM.md -OutDir <W>\rR_vM -Expect <W>\rR_vM\rR_vM.png -Style '<ref1>','<ref2>' -NoWait`
     Every variant gets its own `-OutDir`: the runner names its log after the second, so variants started together in one folder write into one shared log. Use absolute paths, and write the prompt files in a separate command before the runs (a hook of this repo blocks one command that both writes files and names a reference image). Then wait with ONE background loop that ends when all PNGs exist or no `codex` process is left (a hook blocks foreground polling), and end the turn (plan 3 to 5 minutes). Pass the refs as separate quoted strings, not one comma string through `-File`. The runner starts `codex exec -m <model> -s workspace-write -C <W> -i <ref> ... --skip-git-repo-check -` with the prompt on stdin. A variant without a PNG: read its log in `W`. No Codex found: stop and report.
   - Copy every variant from `<W>\rR_vM\rR_vM.png` to `SKILLPNG/workflow_rR_vM.png`, never onto an existing file.

5. **Blind check.** Start one fresh subagent with the Agent tool, model Sonnet. Its brief is [`blind-check-brief.md`](blind-check-brief.md) with the two blanks filled: the path of the skill's SKILL.md and the paths of this round's variants. Nothing else goes in: never the plan, never the painter's prompt, never an earlier round. Save its answer as `W/blind_rR.md`.

6. **Compare with the plan.** Read each description of the checker against `plan.md`. Every missing or wrong node, arrow, outcome word, return path or label is a fault of that variant. An omission is never "only an omission": a decision or user question without one of its outcomes, a conditional step that looks unconditional and a failure path of the main line that is absent are errors, not remarks. A variant is "without error" only when the checker's list of such omissions is empty, or when the caption names each one as left out on purpose. Where the checker's two lists differ (what it saw against what the skill says), the difference is a fault until you have traced it yourself. Also check what the checker cannot know: style, canvas and palette against the references. Write `W/check_rR.md` (variant, faults, the checker's two rankings). Turn the faults of the top-ranked variant into concrete correction notes, for example "draw the FAIL arrow from FULL CHECK back to FIX BRANCH".

7. **Stop or go on.** Stop when the top-ranked variant has no correctness error, or after round 3. Otherwise go to step 4 with the notes.

8. **Place and compare.** Only a variant without open fault goes on the page `tools/skill-pages/<name>.html`, with the figure pattern of `tools/skill-pages/lanes.html` (class `shot`, `width="2172" height="724"`, `loading="lazy"`, a plain alt text, `<figcaption>` = the plan's caption), after the bold first paragraph and one line of context, then `node tools/build_skill_pages.mjs`. With faults left, place nothing as correct. Build `W/compare.html` for TinkerLodge: the winners, their remaining faults and the rankings on top, every existing process diagram (files named `workflow*` under `public/skills/*/`) below, each with its skill name, never screenshots, parts sheets or other art. Nothing from this page ever goes to Codex as a reference: only the last 3 lines of `approved.txt` do (step 4). It is one self-contained page (images as `data:` URIs, inline style, a `<title>`), filed with the `tl` skill (`D:\NiagaraUI\.claude\skills\tl\SKILL.md`) as a `prototype` (a `vorschlag` takes only images, and the scan skips html under a `temp` folder, so copy the page to `.scratch/` and send it with SendUserFile first). TinkerLodge does not show website pages by itself.

9. **Ship.** Follow `CLAUDE.md` section "Integrate" (commit named files, run every listed check, merge `--ff-only`, remove the worktree) and section "Deploy" (`public/` changed, so deploy after a green check). Report in German, short: first sentence is the result, then the image links, the faults still open, rounds used.

10. **Approval.** Only after Jakob approves an image, copy it to `docs/agents/skill-image-refs/<name>-workflow.png` (never onto an existing file), append that file name as a new last line to `approved.txt` and commit both. An unapproved image never becomes a reference.
