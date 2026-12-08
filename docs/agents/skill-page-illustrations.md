# Skill page illustrations

Use this guide when creating explanatory images for an individual skill page. The approved visual reference is `public/skills/lanes/workflow-v2.png`. Open the actual image before designing; match its visual treatment rather than copying its subject or exact flow.

## Visual direction

- Use a dark, almost black background and a restrained, warm palette. The reference has soft warm beige lettering and outlines, dark slate fills, and a subtle hand-painted, slightly weathered texture.
- Keep the drawing simple, neutral, elegant and professional. Use clear boxes, circles, arrows, generous spacing and readable short labels. Use an overall wide composition when the content needs it.
- Represent the process itself. The reference images of painted people were style references only: do not add characters, people, animals, workshop scenes or decoration.
- Do not give colour an unexplained meaning. The approved reference uses the warm neutral treatment; gold and olive experiments were not chosen for the published image. Use colour to distinguish a meaningful thing only when it is explained.

## Explain the actual skill

1. Read the entire current skill and its page before designing. Derive the steps, conditions, inputs and outputs from those sources, not from another skill's diagram.
2. Select the most useful explanation for that skill. A flowchart, number of steps or recovery paths need not match /lanes. Include the important failure and retry paths when omitting them would mislead.
3. Draw arrows in execution order and label decisions and both outcomes. Do not imply that a check can be skipped or that a step happens for all cases when it is conditional. A question to the user is a decision too: it needs an arrow for every answer the skill names, including No.
4. Open the finished image and trace every label, connection, arrowhead and return path against the skill. Report every error or ambiguity. A missing outcome, a missing condition or a missing failure path is an error, not a harmless omission: the image counts as faultless only when none is open or the caption names each one as left out on purpose. Do not publish a misleading image as correct. Check text legibility at the size used on the page and in the enlarged view.
5. Keep all generated versions. Place the chosen image on the skill page using its existing figure, caption and enlarged-view pattern. Make it available in TinkerLodge as requested, and follow the project's integration, checks and deploy rules.

The /lanes image is a visual reference, not a template for another skill's behaviour. When the diagram is too dense to read, use more than one explanatory image or leave detail to the surrounding text without implying an incorrect process.

Codex paints every final image, never Claude: the final image is never an SVG, an HTML render or a hand-drawn path. The one exception is a plain layout template (`.claude/skills/skill-image/scripts/layout.py`): a script draws it from the plan's grid cells only as an input image for Codex, so every arrow sits where the plan says. The template never goes on a page and never counts as a variant.

## Visual grammar

Taken from the approved /lanes image. Every explanatory image uses the same shapes with the same meaning, so a reader learns them once.

- A box is a step.
- A circle is a check.
- A large rounded frame is a place or a group. Its title sits above or inside its top edge.
- A word on an arrow is the outcome of a decision (PASS, FAIL, CHANGED and the like). Every outcome of a check has its own arrow.
- All labels are uppercase. Aim for 3 words per box, at most 5. Frame titles are at most 5 words.
- The canvas is 3:1 at 2172 x 724 pixels like the reference, with the same margins.
- One image holds at most 15 nodes (boxes and circles) and at most 4 decisions (circles). A bigger process becomes two images, A and B, each with its own plan and canvas and each readable at the width of the skill page, or it is simplified, and the caption names every detail left out. Measured 2026-12-08: plans of 10-16 nodes finished in 1-2 rounds, plans of 21-29 nodes needed 4-8.

Approved images are kept in `docs/agents/skill-image-refs/` and listed in `approved.txt`, one file name per line. Only the listed files are the style references for new images, at most the last 3 lines. An image enters the list only after Jakob approved it. The old `lanes-workflow.png` stays in the folder unused.
