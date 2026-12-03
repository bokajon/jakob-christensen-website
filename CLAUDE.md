## Agent skills

### Issue tracker

Issues and specs live as local markdown files under `.scratch/`. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default roles (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`), written as a `Status:` line in each issue file. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root, created only when a term or decision gets settled. See `docs/agents/domain.md`.

## Voice of reader text (Case Files and skill cards)

Jakob, 2026-12-03: the texts read "unmenschlich und abrupt und kontext-los"; first applied to Case #003 as a probe, the other cases and the skill cards follow once he accepts it. Every sentence outside the agent rule text is written for a person who knows coding agents but not my setup, the way I would explain it to a colleague. Open with what went wrong for me and why it matters to the reader, then what to do about it. Write full sentences with a subject ("It writes", not "Writes") and keep the small words that connect them (because, so, until then). Explain a term once, in the sentence where it first appears: no glossary block, no "Note:" line that repeats a definition. Hedges and method limits belong in "How the numbers were measured", the body says plainly what a number shows. Rule text in the copy block stays an instruction to an agent, and the page says so before the rules. Structure may differ from article to article and from card to card where that makes the text clearer and less robotic (Jakob, 2026-12-03: "es ist egal wenn die struktur ... nicht perfekt konsistent ist"); the checks in `tools/` keep only what the reader needs (rule counts, a reason per rule), never a uniform template.

## Case Files

Reader text names only what a reader has: describe Jakob's own files, hooks and terms generically (a to-do file, not OFFEN.md). No sentence is labelled "The catch:" (Jakob, 2026-12-01); a rule carries a cost only where the reader needs it to act, worded as part of the rule. A reader check (own or delegated) lists every name a newcomer would not know and says whether, after the first paragraph, the reader knows why the page concerns them. Case numbers describe my experience across all sessions of the measured window, never one session ("In my session ..." is out). Every rule and habit carries its own "Why:" line directly under it (`tools/check_case_cards.mjs` fails without it). A review of a Case File also questions its structure: each list is numbered once and every cross-reference points at something that exists. A layout or behaviour change to a Case File page (navigation, buttons, collapsed chapters) applies to all Case Files and their MD copies without Jakob saying so; wording and the order of blocks may differ per case (see Voice above); a change he explicitly limits to one case stays on one. Layout rules that stay (Jakob, 2026-11-30): never `text-wrap: balance` on body text, boxes or captions (it ends lines early and leaves empty space on the right; headings only, body text uses `pretty`); the collapsed chapters (Claims checked, Settings, How the numbers were measured, Sources) form one list with a shared line between neighbours and no gaps; after a layout change measure the line ends (`getClientRects`) on all four pages.

## Niagara Workshop

`public/niagara-workshop/` is build output of `D:\Niagara-Werkstatt`: change it there, then run `node scripts/publish.mjs <website worktree>`, stage with `git add -A -- public/niagara-workshop` (asset names change), commit and integrate as below.

## Deploy

Small changes to the site (CSS, text, one page) that land on `main` are deployed at once after integration with `npx wrangler deploy`, without asking. Save the log to `D:\Temp`. Larger changes are deployed the same way: Jakob's standing permission (2026-12-01) is to publish finished work without asking, after a green check. This also holds when Jakob is away (touch-grass): after a green check, with the undo command (previous version redeploy) in the log and the live file's SHA-256 compared with the repo file; push and publishing stay skipped.

Gotchas: on `Unable to authenticate (code 10001)` ask Jakob to run `npx wrangler login`, never `--temporary` (that deploys to a temporary account). Before `git merge --ff-only` in the main checkout it holds no untracked copy of a file the branch adds (the merge aborts): commit the file on the branch instead. Worktree files are CRLF and main is LF, so a size difference of one file is no content difference. A wrangler crash `Assertion failed ... node::Realloc` in `hashFile` (exit 134) is transient: run the same deploy once more with a new log name; only a second crash is a blocker. The live hash matches the repo only after up to a few minutes: start one comparison loop with `run_in_background` and end the turn, never wait in the foreground.

Integrate: this repo has no package.json and no integrate script. Commit on a worktree branch, check changed `tools/*.mjs` with `node --check` and run `node tools/check_case_cards.mjs` (Case File card rule counts against the guide and its MD), run `node tools/build_skill_pages.mjs --check` (fails when skill pages, `public/llms.txt` or `public/sitemap.xml` are older than the cards, or when a card breaks the card text rule below), then `git merge --ff-only <branch>` in the main checkout. Skill pages, `public/llms.txt` and `public/sitemap.xml` are build output of `tools/build_skill_pages.mjs`, made from the skill cards in `public/index.html` (summary line, order), the long page text in `tools/skill-pages/<name>.html` (one `<p>` per line) and its `CASES` list (Case titles and summaries). Homepage card text stays short (Jakob, 2026-12-02: "die kurzbeschreibungen sollten gelesen, nicht ignoriert, werden"): no problem line (Jakob, 2026-12-02: it reads as if the skill caused the problem), the bold first line starts with a verb and says how the skill works in other words than the summary line above it, then the key details and how to start, 45-120 words (upper limit raised from 85 on 2026-12-03, Jakob: "lieber etwas länger falls es sonst unverständlich ist"; the build checks bold, "This skill", summary overlap and word count); further details go into the skill page file. After changing a card, its position or a skill page file, run the build and commit its output.
