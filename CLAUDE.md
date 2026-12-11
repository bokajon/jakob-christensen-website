# jakob-christensen-website - Operating Guide

Short version since 2026-12-09. The full old text with every date and Jakob quote is in `docs/agents/claude-md-vor-kuerzung-2026-12-09.md` (read the matching section only when a rule here is unclear). Undo: `git revert` the commit that added this file.

## Where things are

- Issues and specs: `.scratch/` (`docs/agents/issue-tracker.md`, status labels in `docs/agents/triage-labels.md`). Domain words: `GLOSSARY.md` and `docs/adr/`, created only when a term or decision is settled (`docs/agents/domain.md`).
- Skill page image: read `docs/agents/skill-page-illustrations.md` first. Every question shows all its outcomes and every conditional step its condition, or the caption names what is left out.
- `public/niagara-workshop/` is build output of `D:\Niagara-Werkstatt`: change it there, then `node scripts/publish.mjs <website worktree>`, stage with `git add -A -- public/niagara-workshop`.
- Skill pages, `public/llms.txt`, `public/sitemap.xml` are build output of `node tools/build_skill_pages.mjs` (from the cards in `public/index.html`, `tools/skill-pages/<name>.html` and its `CASES` list). After changing a card or skill page file, build and commit the output.

## Reader text (Case Files, skill cards)

- Write for a colleague who knows coding agents but not this setup: open with what went wrong and why it matters to the reader, then what to do. Full sentences with a subject ("It writes"), keep the connecting words. Every sentence must make sense read alone, without the tables: a comparison names what it compares with ("later" than what), a number names its unit and what it counts ("150k tokens", "18 % of my messages", never bare "four points"). Why: Jakob could not understand "My corrections rose a little later, by about four points above 150k" (2026-12-11), and a pass over all cases found more than 100 such sentences. `check_english.mjs` fails on bare "N points".
- A term the target reader already knows gets no inline explanation: 3D terms on 3D skills (pivot, skeleton, palette, Blender), git and agent terms for coding agent readers (commit, worktree, branch, push, token, effort). Explain once, where it first appears, only a term that reader may not know. Why: Jakob, 2026-12-10, a gloss like "pivot (the point a piece turns around)" reads as naive to someone who works in 3D and costs the reader's trust. On Case File pages a common term gets a tooltip: `<span class="term" data-term="...">` once per page, text in `public/case-files/terms.js` (plain first sentence, everyday image, where the reader sees it, an example, 45-80 words; `[[key]]` links a nested term).
- Correct English, not German in English words ("working 59 % of the time", not "in 59 % of the time", "I have used X since", not "I use X since"). Why: Jakob found "was working in 59 % of the time" on Case #002 (2026-12-11), and a full proofread found about 30 more slips. `tools/check_english.mjs` holds every pattern found so far, add one with each new kind of slip.
- Name only what a reader has (a to-do file, not OFFEN.md). Case numbers cover all sessions of the measured window. Hedges go in "How the numbers were measured". No "The catch:" labels. No semicolons in sentences.
- Every rule and habit has its own "Why:" line under it. Rules carry no kind label; a rule with a Claude Code setting or hook ends with one sentence naming it.
- Structure may differ per case. A layout change to one Case File page applies to all of them and their MD copies, unless Jakob limits it.
- Colours: second colour `--learn` `#7b8ec6` (dove blue) marks what teaches (Why label and bar, tooltip underline and card edge, tag pill) and the statistics. Gold stays on links, buttons, rule numbers, Skill label, rule-of-thumb box. The homepage keeps gold.
- Homepage card: bold first paragraph is a full sentence saying how the skill works in other words than the summary line, 45-120 words, no separate problem line.

## Layout and motion

- No link is underlined anywhere, not at rest and not on hover: hover only changes the colour. Why: Jakob said it many times (2026-11-28, again 2026-12-11), an underline slipped back in through a single class. `tools/check_no_underline.mjs` fails on any underline except the dotted `.term` tooltip marker.
- A Case page ends with the changelog line and the footer: no Next card, no back link, no "All cases" link, the sidebar carries the list (Jakob, 2026-12-11). The reading progress line spans only the page box up to its scrollbar, never the sidebar.
- The whole site has `html { zoom: 0.9 }`. Inside it `100vw`/`vh` and `getBoundingClientRect()` are screen pixels, `style.left/top` and `offsetWidth` page pixels: divide by the zoom. Why: on 2026-12-11 the page box ran 10% too wide, its scrollbar sat on the sidebar and Jakob could not click the sidebar links. `tools/check_zoom_units.mjs` fails on a bare `100vw` in the wide nav layout or a px position without the division.
- Body text wraps greedily: `text-wrap: wrap`, never `pretty`, `balance` only on headings, no `max-width` on paragraphs inside cards. `noOrphans()` glues the last two words once.
- All bars of a chart look the same: no bar brighter, dimmer or in another colour to point at it (Jakob, 2026-12-11). `tools/check_equal_bars.mjs` fails on a `-hi` row or a `mark` bar.
- Everything that opens, closes or switches glides: height 250 ms `ease` via `glide()`/`run()`, new content `group-in`, off under `prefers-reduced-motion`. Only one section open at a time (Toolkits included). A jump across the page says where the reader landed and offers the way back.
- Before showing a page or mockup to Jakob: `tools/one-open-check.js` returns `[]` and `tools/one-line-wrap-check.js` returns `fails: []` with `checked` above 0, at 1280 and 650 px (paste into `javascript_tool`); then `/measure-ui`. The message carries both results as numbers or says "not checked". A mockup of an existing page first passes `node tools/diff_interactive.mjs <mockup.html>`.

## Integrate and deploy

- No package.json. Work on a worktree branch, then run: `node --check` on changed `tools/*.mjs`, and `node tools/check_case_cards.mjs`, `check_case_terms.mjs`, `check_no_semicolons.mjs`, `check_text_wrap.mjs`, `check_duplicate_links.mjs`, `check_no_underline.mjs`, `check_english.mjs`, `check_equal_bars.mjs`, `check_mail_copy.mjs`, `check_zoom_units.mjs`, `check_kits.mjs`, `check_skill_zips.mjs`, `build_marketplace.mjs --check`, `build_skill_pages.mjs --check`, `apply_site_nav.mjs --check` (all in `tools/`). Then `git merge --ff-only <branch>` in the main checkout.
- A new published skill goes into the Toolkit it fits without asking (`kit-members` in both Toolkit blocks of `public/index.html`, the kit ZIP), or onto `EXEMPT` in `check_kits.mjs` with a reason. A changed published SKILL.md is replaced in every ZIP that holds it; a marketplace mismatch is rebuilt and pushed in `D:\Projects\agent-skills`.
- Deploy every finished change at once after a green check, without asking: `node tools/deploy.mjs` (refuses with uncommitted `public/`, log in `D:\Temp`). Compare the live hash in one background loop, never wait in the foreground.
- Gotchas: `code 10001` means Jakob runs `npx wrangler login` (never `--temporary`). A wrangler crash in `hashFile` (exit 134) gets one retry with a new log name. Commit a file on the branch instead of keeping an untracked copy in main (the merge aborts). CRLF in worktrees vs LF in main is no content difference.
