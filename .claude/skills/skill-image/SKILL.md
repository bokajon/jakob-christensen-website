---
name: skill-image
description: Makes the explanatory process image for one skill page - plans it from the skill text, has Codex CLI paint it in the approved style, checks it against the plan, files every attempt, places the best one on the page and builds a comparison page. Use with /skill-image <skill name>, for example /skill-image fresh. Private to this website repo.
argument-hint: <skill name>
disable-model-invocation: true
---

# skill-image

Makes `workflow_vN.png` for one skill page. Codex paints, never Claude: no SVG, no HTML render, no hand-drawn path. Claude plans, drives Codex CLI, checks and files.

Style and visual grammar live only in [`docs/agents/skill-page-illustrations.md`](../../../docs/agents/skill-page-illustrations.md). Read it first and open the newest approved references in `docs/agents/skill-image-refs/`. This skill copies none of it. The fixed text that goes to Codex is [`style-prompt.md`](style-prompt.md).

`<name>` = the argument. No argument: stop and ask for one skill name. Work in your own worktree of this repo, never in the main checkout. Variables: `W` = `temp/skill-image/<name>` (create it), `SKILLPNG` = `public/skills/<name>`.

## Steps

1. **Read.** The whole skill text: the published `public/agent-skills/<name>/SKILL.md`, else `C:\Users\fhs30332\.claude\skills\<name>\SKILL.md`, plus every file it points at that changes the flow. Also the page `tools/skill-pages/<name>.html`. Done when you can name every step, condition, input, output and failure path without looking back.

2. **Plan.** Write `W/plan.md` with these sections, nothing painted yet:
   - `Canvas`: 3:1, 2172 x 724, or two plans when the process is too big for one image (see the guide).
   - `Nodes`: one line each, `id | kind (box, circle, frame) | LABEL`. Frames list the ids they hold.
   - `Arrows`: in execution order, `id -> id | outcome word or none`. A fan-out or fan-in is one line per arrow.
   - `Decisions`: per decision circle, both outcomes with the word set on each arrow.
   - `Return paths`: every failure and retry path, from where to where.
   - `Labels`: every text of the image in final wording, uppercase, aim for 3 words per box, at most 5 (frame titles at most 5), no other text.
   - `Caption`: two plain sentences for the page, no semicolons, no dashes.
   Show only what the skill does. Skip a detail rather than imply a wrong process.

3. **Check the plan.** Go through the plan line by line against the skill text. For each node, arrow, decision and return path find the sentence in the skill that justifies it, and for each skill step that matters find its node. Fix the plan until every line has its source and no important step is missing. Write the result as a `Checked` section at the end of the plan (line, source quote, ok). Paint only after this section has no open line.

4. **Prompt and paint.**
   - Version `N` = the next free number of `SKILLPNG/workflow_vN.png`.
   - Build `W/prompt_vN.md`: the text of `style-prompt.md`, then a line `Save the PNG at: <W>\attempt_vN.png`, then the `plan.md` sections `Canvas` to `Labels` (not `Caption`, not `Checked`). On a retry add a `Correction:` paragraph that names each fault of the last attempt.
   - References: the at most 3 newest files of `docs/agents/skill-image-refs/` (newest by modified time).
   - Run Codex through the kiln runner, in PowerShell, one call, foreground (plan 3 to 5 minutes):
     `& 'C:\Users\fhs30332\.claude\skills\kiln\scripts\codex_run.ps1' -Prompt <W>\prompt_vN.md -OutDir <W> -Expect <W>\attempt_vN.png -Style '<ref1>','<ref2>'`
     Pass the refs as separate quoted strings, not as one comma string through `-File`. The runner starts `codex exec -m <model> -s workspace-write -C <W> -i <ref> ... --skip-git-repo-check -` with the prompt on stdin. Exit 0 = PNG exists. Exit 2 = Codex ended without a PNG, read its log in `W`. Exit 5 = no Codex found, stop and report. Exit 3 or 4: report.

5. **Check the image.** Open `attempt_vN.png` and read it yourself, at full size and at the width the page shows it. Compare with the plan:
   - every label as painted against `Labels` (spelling, uppercase, legible),
   - every arrow and its direction, every outcome word and every return path against `Arrows`, `Decisions` and `Return paths`,
   - nothing extra: no people, no extra words or colours,
   - palette, canvas size and margins against the references.
   Write the verdict as a table in `W/check_vN.md`. Any fault: run step 4 again with a `Correction:` note, at most 3 attempts in all. After the third, stop painting and report every open fault.

6. **File.** Copy each attempt, also the faulty ones, to `SKILLPNG/workflow_vN.png` with the `_vN` of its number, never onto an existing file. Place the best attempt on the page `tools/skill-pages/<name>.html` with the figure pattern of `tools/skill-pages/lanes.html` (class `shot`, `width="2172" height="724"`, `loading="lazy"`, a plain alt text that describes the process, `<figcaption>` = the plan's caption), after the bold first paragraph and one line of context. The lightbox comes with the page build. Run `node tools/build_skill_pages.mjs`. A faulty best attempt is not placed as correct: say in the report which faults remain.

7. **Compare.** TinkerLodge shows no website pages by itself. A comparison goes in as one self-contained HTML page (images as `data:` URIs, inline style, a `<title>`) that `/tl` files as a `vorschlag`. Build `W/compare.html`: the new attempts on top, every existing skill image under `public/skills/*/` (`*.png`, `*.webp`) below, each with its skill name, all on the dark page background. Then file it with the `tl` skill (`D:\NiagaraUI\.claude\skills\tl\SKILL.md`) and name the room link in the report.

8. **Ship.** Follow `CLAUDE.md` section "Integrate" (commit named files, run every listed check, merge `--ff-only`, remove the worktree) and section "Deploy" (`public/` changed, so deploy after a green check). Report in German, short: first sentence is the result, then the image links, the faults still open, the attempts used.

9. **Approval.** Only after Jakob approves an image, copy it to `docs/agents/skill-image-refs/<name>-workflow.png` (never onto an existing file) and commit it. An unapproved image never becomes a reference.
