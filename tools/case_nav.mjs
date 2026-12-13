// Navigation of the Case File pages and the Cases introduction (Jakob, 2026-12-10): no topbar, a sidebar on the right with
// logo, name, mail icon, the three site links and the case list, a thin reading progress line at the very top, and the page
// scrolling in its own box so the scrollbar sits at the right window edge, right of the sidebar.
// Mockup it comes from: .scratch/case-topbar/topbar.js (variant 43) and .scratch/site-nav/. Used by tools/apply_site_nav.mjs.
// Skill pages keep tools/site_nav.mjs only.

import fs from "node:fs";
// The sidebar logo is inlined as a 64 px PNG instead of /icon-192_v4.png: the host serves images with max-age=0, so every page change asked the server again and the logo blinked (Jakob, 2026-12-11).
const LOGO = "data:image/png;base64," + fs.readFileSync(new URL("./logo-64_v4.png", import.meta.url)).toString("base64");

// fifth field: the tooltip of the case in the sidebar, taken from the page's meta description (Jakob, 2026-12-11: every sidebar entry explains itself on hover)
export const CASES = [
  ["001", "cache-me-if-you-can", "Cut token usage", "5 Rules + 5 Habits to reduce Agent Usage", "Rules and habits from my own use of coding agents for using fewer tokens, each with its reason."],
  ["002", "a-study-in-waiting", "Speed up slow sessions", "5 Rules + 3 Habits to speed up Agent Sessions", "Where the time in my Claude Code sessions went, measured from 2,018 of my own sessions, and rules for faster sessions with AI agents."],
  ["003", "unmerged-mysteries", "Finish sessions cleanly", "6 Rules + 3 Habits to finish Agent Sessions cleanly", "When an agent session is really done: committed, merged into main, pushed, and nothing waiting. Rules for your agent, counted in my own repositories."],
  ["004", "the-unusual-suspects", "Keep parallel sessions stable", "7 Rules to keep parallel Agent Sessions stable", "Why Claude Code on Windows hardly crashes any more with many parallel sessions: leftover dev servers, test workers and browsers filled the commit limit."],
  ["005", "the-chat-that-knew-too-much", "Start a fresh chat in time", "2 Rules to start a fresh chat before the context gets long", "How often I had to correct my agent at different context sizes, measured on 6,284 of my own messages, and two rules for when to hand off to a fresh chat."],
  ["006", "the-talented-mr-sonnet", "Pick the right model", "2 Rules + 2 Habits to pick the right model", "Twenty-two real coding jobs on Haiku, Sonnet, Sonnet with high effort and Opus, 320 runs: how many passed, what a finished job cost and how long it took."],
  ["007", "burn-after-rereading", "Price your rules and hooks", "4 Rules + 2 Habits to price every line of your rules and hooks", "What extra rules text costs per task, measured in a small experiment, and what my own hooks wrote into my sessions."],
  ["008", "strangers-in-a-repo", "Run three agents together", "3 Rules + 4 Habits to run three agents with one in charge", "What Claude Code, Codex and Antigravity each do in my own data over several weeks, and why one of them leads and starts the others headless."],
  ["009", "the-silence-of-the-agent", "Let the agent finish the job", "4 Rules + 1 Habit against stopping early", "How often my coding agents ended a job with work still left, what they had said just before, and what I would set up first."],
  ["010", "the-correction-always-rings-twice", "Make corrections stick", "7 Rules + 5 Habits to stop repeating corrections", "Why I gave my agents the same correction again and again, and how a correction gets written down once while the rules file stays short."],
];
// End of a Case File or skill page: one card for the next page, below it the previous page on the left and the overview on
// the right. Replaced the full list of other cases and skills once the sidebar carried that list (Jakob, 2026-12-11).
// kind = "case" or "skill", next/prev = { no, title, sub, href } or null, all = [label, href], id = anchor of the block.
export function nextCardHtml({ kind, next, prev, all, id }) {
  const noSpan = (no) => (no ? `<span class="nc-no">${no}</span>` : "");
  const card = next ? `<a class="nc-card" href="${next.href}"><span class="nc-kick">${next.kick || "Next " + kind}${noSpan(next.no)}</span><span class="nc-title">${next.title}</span>${next.sub ? `<span class="nc-sub">${next.sub}</span>` : ""}<span class="nc-arrow" aria-hidden="true">&rarr;</span></a>` : "";
  const back = prev ? `<a href="${prev.href}">&larr; ${noSpan(prev.no)}${prev.title}</a>` : "<span></span>";
  const over = all && (!next || next.href !== all[1]) ? `<a href="${all[1]}">${all[0]}</a>` : "";
  return `<nav class="nextcase"${id ? ` id="${id}"` : ""} aria-label="Next ${kind}">${card}<p class="nc-row">${back}${over}</p></nav>`;
}
// next and previous case of a slug; the last case leads to the introduction, the first one back to it
export function caseNeighbours(slug) {
  const i = CASES.findIndex((c) => c[1] === slug);
  const c = (k) => ({ no: CASES[k][0], title: CASES[k][2], sub: CASES[k][3], href: `/case-files/${CASES[k][1]}/` });
  const intro = { no: "000", title: "Introduction", sub: "All cases, the rules that recur and what surprised me", href: "/case-files/" };
  return { next: i < CASES.length - 1 ? c(i + 1) : { ...intro, kick: "Back to the start" }, prev: i > 0 ? c(i - 1) : intro };
}
export const nextCardCss = ` /* next card at the end of a page (nextCardHtml) */
.nextcase { margin: 3rem 0 0; }
.nc-card { position: relative; display: block; padding: 1.1rem 3rem 1.15rem 1.2rem; border: 1px solid var(--border); border-radius: 0.6rem; background: var(--surface); color: var(--fg); text-decoration: none; transition: border-color 0.15s ease; }
.nc-card:hover, .nc-card:focus-visible { border-color: color-mix(in srgb, var(--accent) 55%, var(--border)); }
.nc-kick { display: block; font-size: 0.75rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); }
.nc-kick .nc-no { margin-left: 0.35rem; }
.nc-no { font-family: var(--mono); color: var(--accent); letter-spacing: 0; }
.nc-row .nc-no { margin: 0 0.35rem 0 0.25rem; }
.nc-title { display: block; margin-top: 0.35rem; font-size: 1.15rem; font-weight: 700; color: var(--fg); }
.nc-sub { display: block; margin-top: 0.2rem; color: var(--muted); font-size: 0.875rem; }
.nc-arrow { position: absolute; right: 1.2rem; top: 50%; transform: translateY(-50%); color: var(--accent); font-size: 1.3rem; transition: transform 0.15s ease; }
.nc-card:hover .nc-arrow, .nc-card:focus-visible .nc-arrow { transform: translate(0.2rem, -50%); }
.nc-row { display: flex; justify-content: space-between; gap: 1rem; margin: 0.9rem 0 0; font-size: 0.875rem; }
.nc-row a { color: var(--muted); text-decoration: none; }
.nc-row a:hover, .nc-row a:focus-visible { color: var(--accent); }
@media (prefers-reduced-motion: reduce) { .nc-card, .nc-arrow { transition: none; } }
`;
const ADDR = "jak.christensen@gmail.com";
// the three site links of row 2 (Skills and Projects have their own pages since 2026-12-11)
export const SITE = [["Skills", "/skills/"], ["Cases", "/case-files/"], ["Projects", "/projects/"]];
// No tooltips on the name and on Skills, Cases, Projects (Jakob, 2026-12-11).
export const tipEsc = (t) => String(t || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
export const LINKEDIN = "https://www.linkedin.com/in/christensenjakob";
// Mail and LinkedIn icons for the icon-only buttons next to the accessibility button: same stroke (1.6) and scale (24 units = 1.2rem) as its icon (public/a11y.js),
// and their ink runs from y 1.2 to 22.8 like its circle, so all three icons line up at the top and bottom (Jakob, 2026-12-12).
// The envelope is flatter (y 3.2 to 20.8, centred on the same line): as tall as the others it read as a square (Jakob, 2026-12-12).
const MAIL_ICON = '<svg viewBox="0 0 28 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 4h24v16H2zM2 4.6l12 8.2 12-8.2"/></svg>';
export const LINKEDIN_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="4.5"/><circle cx="7.6" cy="7.2" r="1.15" fill="currentColor" stroke="none"/><path d="M7.6 10.6v6.6M11.6 17.2v-6.6M11.6 13.9c0-2.1 1.3-3.4 3-3.4s2.9 1.2 2.9 3.4v3.3"/></svg>';

// slug = the current case, null on the introduction
export function caseNavHtml(slug) {
  const ci = CASES.findIndex((c) => c[1] === slug);
  // the introduction is case 000: the first row of the same list
  const ALL = [["000", "", "Introduction", "", "Ten case studies from my work with Claude Code and Codex, the rules that come back across them and the findings that went against what I expected."], ...CASES];
  const items = ALL.map((c, i) => i === ci + 1 ? `<li><a href="/case-files/${c[1] ? c[1] + "/" : ""}" aria-current="page"><span class="cs-lab">${c[2].replace(/ (\S+)$/, "&nbsp;$1")}</span><span class="cs-no">${c[0]}</span></a><button type="button" class="cs-sections" aria-expanded="false" aria-controls="cs-chapters" hidden></button><div class="cs-chapters" id="cs-chapters" inert><div><ol class="cs-toc" aria-label="On this page"></ol></div></div></li>` : `<li><a href="/case-files/${c[1] ? c[1] + "/" : ""}"><span class="cs-lab">${c[2].replace(/ (\S+)$/, "&nbsp;$1")}</span><span class="cs-no">${c[0]}</span></a></li>`).join("");
  const bar = ci < 0 ? `<span><span class="cs-no">000</span>&nbsp; Introduction</span>` : `<span><span class="cs-no">${CASES[ci][0]}</span>&nbsp; ${CASES[ci][2]}</span>`;
  return navHtml({ on: "Cases", label: "Cases and site", bar, body: `<ol>${items}</ol>`, progress: true, toggle: "All cases" });
}

// Only Case articles have a chapter list. Leave the shared navigation on Skills and Projects alone.
export const caseSectionsCss = `
.cs-sections { align-items: center; gap: .55rem; max-width: 100%; padding: .12rem .45rem .42rem 1.38rem; background: none; border: 0; border-left: 2px solid var(--accent); color: var(--muted); font: inherit; font-size: .86rem; font-weight: 500; line-height: 1.55; cursor: pointer; }
.cs-sections:not([hidden]) { display: flex; }
.cs-sections:hover, .cs-sections:focus-visible { color: var(--fg); }
.cs-sections:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.cs-sections::after { content: ""; width: .44rem; height: .44rem; flex: none; border: solid currentColor; border-width: 0 1px 1px 0; transform: translateY(-.1rem) rotate(45deg); }
.cs-sections[aria-expanded=true]::after { transform: translateY(.12rem) rotate(225deg); }
.cs-chapters { display: grid; grid-template-rows: 0fr; }
.cs-chapters > div { overflow: hidden; }
.cs-chapters:not([inert]) { grid-template-rows: 1fr; }
@media (prefers-reduced-motion: no-preference) {
  .cs-chapters { transition: grid-template-rows .25s ease; }
  .cs-chapters:not([inert]) .cs-toc { animation: group-in .25s ease; }
}
@media (pointer: coarse) { .cs-sections { min-height: 2.75rem; } }`;

// The shared navigation script has populated the list from the actual chapter headings.
export const caseSectionsJs = `<script>
(function () {
  var button = document.querySelector(".cs-sections");
  var chapters = document.getElementById("cs-chapters");
  var count = chapters.querySelectorAll(".cs-toc a").length;
  if (!count) return;
  button.textContent = count + (count === 1 ? " section" : " sections");
  button.hidden = false;
  button.addEventListener("click", function () {
    var open = button.getAttribute("aria-expanded") !== "true";
    button.setAttribute("aria-expanded", String(open));
    chapters.toggleAttribute("inert", !open);
  });
})();
</script>`;

// The shared sidebar of every page with the new navigation. on = the current row-2 link, bar = what the closed bar shows on narrow
// screens, body = the list under the two rows (empty: no list and no bar, Projects page, Jakob 2026-12-11), progress = the reading line (Case articles only, Jakob 2026-12-11).
// Opens <div class="tb-scroll">: the caller closes it after the footer.
export function navHtml({ on, label, bar, body, progress, toggle }) {
  const who = `<div class="cs-who"><a class="tb-home" href="/"><img src="${LOGO}" alt="" width="26" height="26"><span class="tb-name">Jakob Christensen</span></a></div>`;
  // Mail, LinkedIn and accessibility as three icon-only buttons under the site links (Jakob, 2026-12-12, was a "Contact me" button with text).
  // Earlier: the mail icon next to the name looked like an orphan (Jakob, 2026-12-11).
  // Below the whole list since 2026-12-13 (Jakob picked mockup 17 of 20): the site links become the header of the list, the icons sit under it
  // in their own .cs-top (the copy script looks for closest(".cs-top")), so on narrow screens they stay visible under the closed bar.
  // A click copies the address (mailto was always annoying to him), then a small card offers "Open mail app" for those who want mailto (Jakob, 2026-12-11).
  // The href stays mailto, so right-click "Copy email address", middle or Ctrl click and pages without JS open the mail program.
  const contact = `<div class="cs-mail"><a class="cs-contact" href="mailto:${ADDR}" data-act="mail" aria-label="Contact me: copy email address ${ADDR}" data-tb-tip="Contact me:&#10;${ADDR}">${MAIL_ICON}</a><a class="cs-li" href="${LINKEDIN}" target="_blank" rel="noopener" aria-label="LinkedIn profile" data-tb-tip="LinkedIn">${LINKEDIN_ICON}</a><div class="cs-copied" role="status" aria-live="polite"><span>Email copied</span><a href="mailto:${ADDR}" target="_blank" rel="noopener">Open mail app</a></div><button type="button" class="a11y-open" data-a11y-open aria-label="Accessibility settings" data-tip="Accessibility settings"></button></div>`;
  const row = `<nav class="cs-site" aria-label="Site">${SITE.map(([t, h]) => `<a href="${h}"${t === on ? ' class="is-on"' : ""}>${t}</a>`).join("")}</nav>`;
  return `${progress ? '<div class="pg-prog" aria-hidden="true"><span></span></div>\n  ' : ""}<aside class="cs-side" aria-label="${label}"><div class="cs-top">${who}${row}</div>${body ? `<button class="cs-toggle" type="button" aria-expanded="false" aria-label="${toggle}" title="${toggle}">${bar}<span class="cs-chev" aria-hidden="true">&#9662;</span></button><div class="cs-body">${body}</div>` : ""}<div class="cs-top cs-foot">${contact}</div></aside>
  <div class="tb-scroll">`;
}

export const caseNavCss = ` /* case navigation (tools/case_nav.mjs) */
:root { --tb-h: 3px; --sb-w: 18rem; }
/* every jump to an anchor lands a little below the top edge, not glued to it (Jakob, 2026-12-11): wide screens scroll .tb-scroll, narrow ones the window */
html, .tb-scroll { scroll-padding-top: 1.25rem; }
html { scrollbar-width: thin; scrollbar-color: rgba(255, 255, 255, 0.1) transparent; }
body > .view-toggle { display: none !important; }
.shell { max-width: none; margin: 0; padding: 0 0.75rem 0 1rem; }
.layout-nav { grid-template-columns: minmax(0, 1fr) minmax(0, min(57rem, calc(100% - 2rem))); }
.layout-nav > * { grid-column: 2; }
.pg-prog { position: fixed; top: 0; left: 0; right: 0; height: var(--tb-h); z-index: 50; pointer-events: none; }
.pg-prog span { display: block; height: 100%; background: var(--accent); opacity: 0.8; transform-origin: 0 50%; transform: scaleX(0); }
.tb-ic { position: relative; display: inline-grid; place-items: center; flex: none; width: 2rem; height: 2rem; border-radius: 0.5rem; color: var(--muted); background: none; border: 0; padding: 0; cursor: pointer; transition: color 0.15s ease, background-color 0.15s ease; }
.tb-ic:hover, .tb-ic:focus-visible { color: var(--fg); background: var(--hover); }
.tb-ic::after { content: attr(data-tb-tip); position: absolute; top: calc(100% + 0.4rem); right: 0; white-space: nowrap; font-size: 0.75rem; color: var(--fg); background: var(--bg); border: 1px solid var(--border); border-radius: 0.4rem; padding: 0.2rem 0.5rem; opacity: 0; pointer-events: none; transition: opacity 0.15s ease; z-index: 5; }
.tb-ic:hover::after, .tb-ic:focus-visible::after, .tb-ic.is-tip::after { opacity: 1; }
.tb-ic.is-tip { color: var(--accent); }
.cs-side { font-family: system-ui, -apple-system, "Segoe UI", sans-serif; font-size: 1rem; line-height: 1.35; } /* same typeface on every page: the Case pages set Figtree on body, Skills and Projects do not (Jakob, 2026-12-11) */
.cs-side a { color: var(--muted); text-decoration: none; transition: color 0.15s ease; }
.cs-side a:hover, .cs-side a:focus-visible { color: var(--fg); }
.cs-side a[aria-current="page"], .cs-side a.is-on { color: var(--accent); }
/* logo + name and the three site links are exactly the same width (Jakob, 2026-12-11): the wrapper is as wide as the wider of the two, the links spread over it, "Contact me" below spans the same width */
/* --sb-x: one left edge for everything in the sidebar (Jakob, 2026-12-13): logo, site links, both lines, the icons, the group headings and the
   left edge of the case numbers 000-010, which hang 0.55rem + their own width left of the list line (1.9rem in). Measured: 0.6rem put the numbers 8 page px left of the rest. */
.cs-side { --sb-x: 0.1rem; }
.cs-top { display: grid; width: max-content; margin: 0 0 1.5rem var(--sb-x); }
.cs-who { display: flex; align-items: center; margin: 0 0 0.6rem; position: relative; }
.cs-side a.cs-contact, .cs-side a.cs-li { position: relative; display: inline-grid; place-items: center; flex: none; box-sizing: border-box; width: 2.1rem; height: 2.1rem; padding: 0; border: 1px solid var(--border); border-radius: 0.5rem; color: var(--muted); transition: color 0.15s ease, border-color 0.15s ease; } /* the size of the accessibility button */
.cs-side a.cs-contact:hover, .cs-side a.cs-contact:focus-visible, .cs-side a.cs-li:hover, .cs-side a.cs-li:focus-visible { color: var(--accent); border-color: var(--accent); }
.cs-contact svg { width: 1.4rem; height: 1.2rem; }
.cs-li svg { width: 1.2rem; height: 1.2rem; }
.cs-top.is-copied a.cs-contact { color: var(--accent); border-color: var(--accent); }
.cs-contact::after, .cs-li::after { content: attr(data-tb-tip); position: absolute; top: calc(100% + 0.4rem); left: 0; white-space: nowrap; font-size: 0.75rem; color: var(--fg); background: var(--bg); border: 1px solid var(--border); border-radius: 0.4rem; padding: 0.2rem 0.5rem; opacity: 0; pointer-events: none; transition: opacity 0.15s ease; z-index: 5; }
.cs-contact::after { white-space: pre; text-align: center; } /* two lines, "Contact me:" over the address, centred (Jakob, 2026-12-12) */
.cs-contact:hover::after, .cs-contact:focus-visible::after, .cs-li:hover::after, .cs-li:focus-visible::after { opacity: 1; }
.cs-mail { position: relative; margin: 0.85rem 0 0; display: flex; align-items: center; gap: 0.45rem; } /* mail, LinkedIn, then the accessibility button (public/a11y.js) (Jakob, 2026-12-12) */
.cs-mail .a11y-open::after { right: auto; left: 0; }
@media (pointer: coarse) { .cs-mail .a11y-open, .cs-side a.cs-contact, .cs-side a.cs-li { width: 2.75rem; height: 2.75rem; } }
.cs-top.is-copied .cs-contact::after { opacity: 0; }
/* after a click: the card under the button stays about 4 s, longer while the mouse or focus is on it */
.cs-copied span { user-select: all; }
.cs-copied span, .cs-copied a { display: inline; } /* one line: check mark, "Email copied", dot, "Open mail app" (Jakob, 2026-12-13) */
.cs-copied span::after { content: "\\00b7"; margin: 0 0.5em; color: var(--muted, #8a837c); }
/* a check mark before "Email copied" (Jakob, 2026-12-11), not before the address shown when copying failed */
.cs-copied span.is-ok::before { content: ""; display: inline-block; width: 0.85em; height: 0.85em; margin-right: 0.4em; vertical-align: -0.08em; background: #8fb58c; -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 12.5l5 5L20 6.5'/%3E%3C/svg%3E") center / contain no-repeat; mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 12.5l5 5L20 6.5'/%3E%3C/svg%3E") center / contain no-repeat; }
.cs-copied { position: absolute; top: calc(100% + 0.4rem); left: 50%; transform: translate(-50%, -3px); white-space: nowrap; text-align: center; line-height: 1.5; font-size: 0.8rem; color: var(--soft, var(--fg)); background: #262321; border: 1px solid #3d3936; border-radius: 0.5rem; box-shadow: 0 0.4rem 1.2rem rgba(0, 0, 0, 0.5); padding: 0.3rem 0.65rem; z-index: 6; visibility: hidden; opacity: 0; transition: opacity 0.15s ease, transform 0.15s ease, visibility 0s linear 0.15s; }
.cs-top.is-copied .cs-copied { visibility: visible; opacity: 1; transform: translate(-50%, 0); transition-delay: 0s; }
.cs-side .cs-copied a { color: var(--accent); }
.cs-side .cs-copied a:hover, .cs-side .cs-copied a:focus-visible { color: var(--fg); }
.cs-who .tb-home { display: flex; align-items: center; gap: 0.5rem; color: var(--fg); font-weight: 600; font-size: 1.05rem; letter-spacing: 0.01em; white-space: nowrap; }
.cs-who .tb-home img { width: 1.6rem; height: 1.6rem; border-radius: 0.35rem; display: block; filter: grayscale(1); transition: filter 0.15s ease; transform: translateY(1.5px) scale(0.93); transform-origin: right center; margin-left: calc(-0.07 * 1.6rem); } /* Enlarge the logo around its vertical center and keep the gap to the name. */
.cs-who .tb-home:hover img, .cs-who .tb-home:focus-visible img { filter: none; } /* hover shows the original logo colours (Jakob, 2026-12-11) */
.cs-who .tb-home:hover .tb-name { color: var(--accent); }
.cs-who .tb-name { color: var(--soft); transition: color 0.15s ease; position: relative; top: 0.04em; } /* top: the box was centred but the capitals sat 0.6 px above the logo centre (measured 2026-12-11), dimmed one step, full white read too bright (Jakob, 2026-12-11) */
.cs-site { display: flex; justify-content: space-between; gap: 1.1rem; margin: 0.9rem 0 0; padding-top: 0.9rem; border-top: 1px solid var(--border); } /* a line between the name and the site links, which head the list below (Jakob, 2026-12-13, mockup 12) */
.cs-top { margin-bottom: 0.9rem; }
/* mail, LinkedIn, accessibility under the list: a line as wide as the one above (--cs-top-w, set by the script), icons without frames (Jakob, 2026-12-13, mockup 17) */
.cs-side .cs-foot { display: block; width: var(--cs-top-w, max-content); margin: 1.6rem 0 0 var(--sb-x); padding-top: 0.8rem; border-top: 1px solid var(--border); }
.cs-foot .cs-mail { margin: 0 0 0 -0.41rem; gap: 0.15rem; } /* -0.41rem: the mail glyph starts 0.41rem inside its button (0.35rem centring + the stroke), so its left stroke sits on the edge */
.cs-side .cs-foot a.cs-contact, .cs-side .cs-foot a.cs-li, .cs-foot .a11y-open, .cs-side .cs-foot a.cs-contact:hover, .cs-side .cs-foot a.cs-li:hover, .cs-foot .a11y-open:hover, .cs-foot .a11y-open[aria-expanded=true], .cs-foot.is-copied a.cs-contact { border-color: transparent; }
.cs-site a { padding: 0.1rem 0; }
.cs-side ol { list-style: none; margin: 0; padding: 0 0 0 1.9rem; }
.cs-side li a { position: relative; display: block; padding: 0.32rem 0 0.32rem 0.75rem; border-left: 2px solid var(--border); }
.cs-side li a[aria-current="page"] { border-left-color: var(--accent); }
.cs-no { font-family: var(--f-names); font-size: 0.8rem; opacity: 0.75; }
.cs-side li .cs-no { position: absolute; right: calc(100% + 0.55rem); top: 0.5rem; opacity: 0.5; }
.cs-side li a[aria-current="page"] .cs-no { opacity: 0.9; }
.cs-side .cs-h { margin: 1.3rem 0 0.4rem var(--sb-x); font-size: 0.72rem; letter-spacing: 0.12em; text-transform: uppercase; color: var(--muted); opacity: 0.8; }
.cs-side ol.cs-flat { padding-left: var(--sb-x); }
.cs-side ol.cs-flat li a { padding: 0.2rem 0 0.2rem 0.75rem; }
.cs-side .cs-n { font-size: 0.74rem; opacity: 0.55; margin-left: 0.35rem; }
.cs-side .cs-first { margin-top: 0; }
.cs-side ol.cs-toc { margin: 0; padding: 0.1rem 0 0.4rem 0; border-left: 2px solid var(--accent); }
.cs-side ol.cs-toc:empty { display: none; }
.cs-side ol.cs-toc li a { border-left: 0; padding: 0.2rem 0 0.2rem 1.4rem; font-size: 0.86rem; line-height: 1.3; }
.cs-side ol.cs-toc li a.is-here { color: var(--fg); }
.cs-toggle { display: none; }
/* sidebar tooltips: one plain, neutral card for every entry with data-tip, shown on hover or keyboard focus. Simpler than the term cards, no coloured edge (Jakob, 2026-12-11: "simpler halten und neutraler") */
.cs-tip { position: fixed; z-index: 60; left: 0; top: 0; width: max-content; max-width: 17rem; box-sizing: border-box; padding: 0.35rem 0.6rem; background: #1f1d1c; color: var(--soft, var(--fg)); border: 1px solid var(--border, #3d3936); border-radius: 0.4rem; box-shadow: 0 0.25rem 0.8rem rgba(0, 0, 0, 0.35); font-size: 0.8rem; font-weight: 400; line-height: 1.4; letter-spacing: 0; text-transform: none; text-align: left; text-wrap: wrap; pointer-events: none; visibility: hidden; opacity: 0; transition: opacity 0.15s ease, visibility 0s linear 0.15s; }
.cs-tip.show { visibility: visible; opacity: 1; transition-delay: 0s; }
@media print { .cs-tip { display: none; } }
.cs-body { overflow: hidden; }
@keyframes group-in { from { opacity: 0; transform: translateY(-4px); } }
/* wide: the page scrolls in its own box that reaches the right window edge, so its scrollbar sits right of the sidebar (Jakob, 2026-12-13, reversing 2026-12-10) */
@media not all and (max-width: 60rem) {
  html, body { height: 100%; overflow: hidden; }
  /* the text column sits in the middle of the browser window (Jakob, 2026-12-11), the sidebar follows the text at a fixed gap, the scrollbar sits at the right window edge. Where the window is too narrow to centre the text, it moves left just enough to keep clear of the scrollbar. */
  /* --vw: the window width in page pixels. html has zoom 0.9, and 100vw inside it stays the unzoomed width, so without the division the page box ran 10% too wide and its scrollbar sat on top of the sidebar links (Jakob, 2026-12-11). */
  :root { --vw: calc(100vw / 0.9); --gap: 1.5rem; --col: min(57rem, calc(var(--vw) - var(--sb-w) - var(--gap) - 4rem)); --lft: max(0px, calc(min(calc((var(--vw) - var(--col)) / 2), calc(var(--vw) - var(--sb-w) - var(--gap) - var(--col) - 2rem)) - 1rem)); --sbl: min(calc(var(--lft) + 1rem + var(--col) + var(--gap)), calc(var(--vw) - var(--sb-w) - 0.75rem)); } /* one gap instead of two since the scrollbar left the space between text and sidebar (Jakob, 2026-12-13); 0.75rem keeps the scrollbar at the window edge free */ /* --sbl: the sidebar follows the text at a fixed gap instead of sticking to the window edge (Jakob, 2026-12-11) */
  .layout-nav { grid-template-columns: var(--lft) var(--col) minmax(0, 1fr); }
  .tb-scroll { position: fixed; top: var(--tb-h); left: 0; bottom: 0; right: 0; overflow-y: auto; scroll-behavior: smooth; scrollbar-width: thin; scrollbar-color: rgba(255, 255, 255, 0.1) transparent; }
  .cs-side { position: fixed; z-index: 2; top: var(--tb-h); left: var(--sbl); bottom: 0; width: var(--sb-w); box-sizing: border-box; overflow-y: auto; padding: 1.6rem 1rem 1.5rem 0.9rem; scrollbar-width: none; }
  .cs-side::-webkit-scrollbar { display: none; }
  .pg-prog { left: calc(var(--lft) + 1rem); right: calc(var(--vw) - var(--lft) - 1rem - var(--col)); } /* the reading line spans only the text column, not the empty margin left of it, the scrollbar or the sidebar (Jakob, 2026-12-11, twice) */
}
/* narrow: name and site links stay on top, the case list is a closed bar that glides open */
@media (max-width: 60rem) {
  .layout-nav { grid-template-columns: minmax(0, 1fr); }
  .layout-nav > * { grid-column: 1; }
  .cs-side { padding: 1rem 1rem 0; }
  .cs-top { margin-left: 0; }
  .cs-side .cs-foot { margin: 1rem 0; }
  .cs-toggle { display: flex; width: 100%; justify-content: space-between; align-items: center; gap: 0.8rem; font: inherit; color: var(--fg); background: var(--hover); border: 1px solid var(--border); border-radius: 0.6rem; padding: 0.6rem 0.9rem; cursor: pointer; text-align: left; }
  .cs-toggle .cs-chev { transition: transform 0.25s ease; color: var(--muted); }
  .cs-side.is-open .cs-toggle .cs-chev { transform: rotate(180deg); }
  .cs-body { padding: 0.8rem 0.3rem 0; }
  .cs-side:not(.is-open) .cs-body { display: none; }
  .cs-side.is-open .cs-body > * { animation: group-in 0.25s ease; }
  .layout-nav > main { padding-top: 0.5rem; }
}
/* touch: the sidebar links, the name in the byline and the previous/next row get a finger-sized tap area, the rows of the folded sidebar list get taller, everything else stays in place (mobile pass 2026-12-11) */
@media (pointer: coarse) {
  .cs-who .tb-home, .cs-site a { padding-block: 0.6rem; margin-block: -0.6rem; }
  a.mail-copy, .nc-row a { display: inline-block; padding-block: 0.6rem; margin-block: -0.6rem; }
  .cs-side li a, .cs-side ol.cs-flat li a, .cs-side ol.cs-toc li a { padding-block: 0.5rem; }
  .cs-side li .cs-no { top: 0.68rem; }
}
@media (prefers-reduced-motion: reduce) { .cs-tip { transition: none; } .cs-side *, .tb-scroll { transition: none !important; animation: none !important; scroll-behavior: auto !important; } }`;

export const caseNavJs = `<script>
(function () {
  var ADDR = "${ADDR}", side = document.querySelector(".cs-side"), box = document.querySelector(".tb-scroll"), line = document.querySelector(".pg-prog span");
  var narrow = window.matchMedia("(max-width: 60rem)"), calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  // The line over the icons at the bottom is as wide as the name block on top (Jakob, 2026-12-13). offsetWidth is in page pixels, like the CSS.
  var head = side && side.querySelector(".cs-top:not(.cs-foot)");
  function topWidth() { if (head) side.style.setProperty("--cs-top-w", head.offsetWidth + "px"); }
  topWidth(); if (document.fonts) document.fonts.ready.then(topWidth);
  // "Contact me" copies the address, then a card says so and offers "Open mail app". Ctrl, Shift or Cmd click behave like a normal mailto link.
  // Without clipboard access the card shows the address to select by hand instead of "Email copied".
  document.querySelectorAll('[data-act="mail"]').forEach(function (b) {
    var top = b.closest(".cs-top"), card = top && top.querySelector(".cs-copied"), timer = 0;
    function hide() { if (card && (card.matches(":hover") || card.contains(document.activeElement))) { timer = setTimeout(hide, 800); return; } top && top.classList.remove("is-copied"); }
    if (card) {
      card.addEventListener("mouseleave", function () { clearTimeout(timer); timer = setTimeout(hide, 1200); });
      card.addEventListener("focusout", function () { clearTimeout(timer); timer = setTimeout(hide, 1200); });
    }
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && top) { clearTimeout(timer); top.classList.remove("is-copied"); } });
    b.addEventListener("click", function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      function done(ok) { if (!top) return; var t = card && card.firstElementChild; if (t) { t.textContent = ok === false ? ADDR : "Email copied"; t.classList.toggle("is-ok", ok !== false); } top.classList.add("is-copied"); clearTimeout(timer); timer = setTimeout(hide, 4000); }
      function legacy() {
        var t = document.createElement("textarea"), ok = false;
        t.value = ADDR; t.setAttribute("readonly", ""); t.style.cssText = "position:fixed;top:0;left:0;opacity:0";
        document.body.appendChild(t); t.select();
        try { ok = document.execCommand("copy"); } catch (e) {}
        t.remove(); b.focus();
        done(ok);
      }
      if (!navigator.clipboard) { legacy(); return; }
      navigator.clipboard.writeText(ADDR).then(function () { done(true); }, legacy);
    });
  });
  // narrow screens: the case list opens with a height glide, 250 ms ease
  var btn = side.querySelector(".cs-toggle"), list = side.querySelector(".cs-body");
  if (btn) btn.addEventListener("click", function () {
    var open = !side.classList.contains("is-open");
    btn.setAttribute("aria-expanded", String(open));
    if (calm.matches) { side.classList.toggle("is-open", open); return; }
    var from = list.offsetHeight;
    side.classList.add("is-open");
    var to = open ? list.scrollHeight : 0;
    list.style.height = from + "px"; list.style.transition = "height 0.25s ease"; list.offsetHeight; list.style.height = to + "px";
    setTimeout(function () { list.style.height = ""; list.style.transition = ""; if (!open) side.classList.remove("is-open"); }, 260);
  });
  // sidebar tooltips: the list on wide screens shows the card 8 px left of the entry (left of its number on Case pages, so the number stays visible), not at the sidebar edge 34 px away (Jakob, 2026-12-11: "nur ne spur zu weit entfernt"), and always 10 px clear of the page box scrollbar (Jakob, 2026-12-11: it overlapped the scrollbar), the top row (name, site links) and narrow screens below the entry, so the card sits next to what it explains (Jakob, 2026-12-11: the home tooltip floated far left of the name). Hover waits 0.35 s, moving on to the next entry while a card shows switches at once.
  // getBoundingClientRect() gives screen pixels, style.left/top are page pixels: divide by the zoom of html (0.9).
  var tip = document.createElement("div"), tipFor = null, tipTimer = 0;
  tip.className = "cs-tip"; tip.id = "cs-tip"; tip.setAttribute("role", "tooltip"); document.body.appendChild(tip);
  function zoom() { return parseFloat(getComputedStyle(document.documentElement).zoom) || 1; }
  function showTip(a) {
    clearTimeout(tipTimer);
    if (tipFor && tipFor !== a) tipFor.removeAttribute("aria-describedby");
    tipFor = a; tip.textContent = a.getAttribute("data-tip"); a.setAttribute("aria-describedby", "cs-tip");
    var z = zoom(), r = a.getBoundingClientRect(), sr = side.getBoundingClientRect(), w = tip.offsetWidth * z, h = tip.offsetHeight * z, x, y;
    var no = a.querySelector(".cs-no"), br = box.getBoundingClientRect(), edge = Math.min(no ? Math.min(r.left, no.getBoundingClientRect().left) : r.left, br.left + box.clientWidth * z - 2);
    if (!narrow.matches && !a.closest(".cs-top") && edge - w - 8 > 4) { x = edge - w - 8; y = r.top + r.height / 2 - h / 2; }
    else { x = Math.min(r.left, window.innerWidth - w - 8); y = r.bottom + 6; if (y + h > window.innerHeight - 4) y = r.top - h - 6; }
    y = Math.max(6, Math.min(y, window.innerHeight - h - 6)); x = Math.max(6, x);
    tip.style.left = (x / z) + "px"; tip.style.top = (y / z) + "px"; tip.classList.add("show");
  }
  function hideTip() { clearTimeout(tipTimer); tip.classList.remove("show"); if (tipFor) tipFor.removeAttribute("aria-describedby"); tipFor = null; }
  var hover = window.matchMedia("(hover: hover)");
  side.querySelectorAll("[data-tip]:not(.a11y-open)").forEach(function (a) { // the accessibility button has its own instant tooltip (public/a11y.js), a second delayed one doubled it (Jakob, 2026-12-12)
    a.addEventListener("mouseenter", function () { if (!hover.matches) return; clearTimeout(tipTimer); if (tip.classList.contains("show")) showTip(a); else tipTimer = setTimeout(function () { showTip(a); }, 350); });
    a.addEventListener("mouseleave", hideTip);
    a.addEventListener("focus", function () { if (a.matches(":focus-visible")) showTip(a); });
    a.addEventListener("blur", hideTip);
    a.addEventListener("click", hideTip);
  });
  side.addEventListener("scroll", hideTip, { passive: true });
  window.addEventListener("keydown", function (e) { if (e.key === "Escape") hideTip(); });
  // table of contents of the current article, built from its h2 titles and detail chapters (Jakob, 2026-12-11). A closed chapter opens when its entry is clicked.
  var toc = side.querySelector(".cs-toc"), main = document.querySelector("main");
  if (toc && main) {
    var heads = [], used = {};
    function slug(t) { var b = "toc-" + t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), n = b, i = 2; while (used[n] || document.getElementById(n)) n = b + "-" + i++; used[n] = 1; return n; }
    Array.prototype.forEach.call(main.querySelectorAll("h2, details > summary"), function (h) {
      if (h.tagName === "H2" && h.closest("details")) return;
      var t = "";
      Array.prototype.forEach.call(h.childNodes, function (n) { if (n.nodeType === 3) t += n.nodeValue; });
      t = t.replace(/\\s+/g, " ").trim();
      if (!t || (h.tagName === "SUMMARY" && h.parentNode.classList.contains("terms"))) return;
      var target = h.tagName === "SUMMARY" ? h.parentNode : h;
      if (!target.id) target.id = slug(t);
      heads.push({ el: h, target: target, t: t });
    });
    toc.innerHTML = heads.map(function (x) { return '<li><a href="#' + x.target.id + '">' + x.t.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</a></li>"; }).join("");
    toc.addEventListener("click", function (e) {
      var a = e.target.closest("a"); if (!a) return;
      var x = heads[Array.prototype.indexOf.call(toc.querySelectorAll("a"), a)]; if (!x) return;
      e.preventDefault();
      var s = narrow.matches ? document.scrollingElement : box;
      // narrow screens: the open case list closes first, so the content does not move after the jump (mobile pass 2026-12-11)
      if (narrow.matches && side.classList.contains("is-open")) { side.classList.remove("is-open"); if (btn) btn.setAttribute("aria-expanded", "false"); }
      function go(smooth) {
        // the window scrolls in screen pixels like getBoundingClientRect(), only the .tb-scroll box needs the division by the zoom: with it the jump landed about 1000 px too low on a phone (mobile pass 2026-12-11)
        var z = narrow.matches ? 1 : zoom(), top = x.el.getBoundingClientRect().top - (narrow.matches ? 0 : box.getBoundingClientRect().top);
        s.scrollTo({ top: s.scrollTop + top / z - 20, behavior: smooth && !calm.matches ? "smooth" : "instant" });
      }
      // a folded chapter opens at once, without the fold glide, and the jump follows: scrolling first stopped short near the page end, where the page was still too short (mobile pass 2026-12-11); the chapter links in the text do the same
      if (x.target.tagName === "DETAILS" && !x.target.open) {
        Array.prototype.forEach.call(x.target.parentNode.children, function (o) {
          if (o.tagName !== "DETAILS" || o.classList.contains("terms")) return;
          if (o._anim) { var an = o._anim; o._anim = null; an.cancel(); }
          o._closing = false; o.classList.remove("is-closing"); o.style.overflow = ""; o.style.boxSizing = "";
          if (o !== x.target && o.open) o.open = false;
        });
        x.target.open = true;
      }
      go(true);
      if (history.replaceState) history.replaceState(null, "", "#" + x.target.id);
    });
    var links = toc.querySelectorAll("a");
    function spy() {
      var edge = (narrow.matches ? 0 : box.getBoundingClientRect().top) + 140 * zoom(), cur = -1;
      heads.forEach(function (x, i) { if (x.el.getBoundingClientRect().top <= edge) cur = i; });
      links.forEach(function (l, i) { l.classList.toggle("is-here", i === cur); });
    }
    box.addEventListener("scroll", spy, { passive: true }); window.addEventListener("scroll", spy, { passive: true }); spy();
  }
  // reading progress: wide screens scroll the box, narrow ones the window
  function onScroll() {
    if (!line) return;
    var s = narrow.matches ? document.scrollingElement : box, max = s.scrollHeight - s.clientHeight;
    line.style.transform = "scaleX(" + (max > 0 ? Math.min(1, s.scrollTop / max) : 0) + ")";
  }
  // wide screens: the mouse wheel scrolls the page box from anywhere in the window, also over the sidebar, the top bar and the empty margins (Jakob, 2026-12-11). The sidebar keeps the wheel only while its own list can still scroll that way.
  function canScroll(el, dy) { return el.scrollHeight > el.clientHeight + 1 && (dy < 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1); }
  // Every wheel step adds to one shared target that a frame loop eases towards. A smooth scrollBy per step restarted the glide each time and lost the rest of the last one, so ten quick steps moved 103 px instead of 1000 px (Jakob, 2026-12-11).
  var goal = null, frame = 0;
  function glideStep() {
    var d = goal - box.scrollTop;
    if (Math.abs(d) < 1) { box.scrollTo({ top: goal, behavior: "instant" }); goal = null; frame = 0; return; }
    var was = box.scrollTop;
    box.scrollTo({ top: was + d * 0.3, behavior: "instant" });
    if (box.scrollTop === was) { box.scrollTo({ top: goal, behavior: "instant" }); goal = null; frame = 0; return; }
    frame = requestAnimationFrame(glideStep);
  }
  window.addEventListener("wheel", function (e) {
    if (narrow.matches || e.ctrlKey || !e.deltaY) return;
    if (box.contains(e.target) || (side.contains(e.target) && canScroll(side, e.deltaY))) { goal = null; cancelAnimationFrame(frame); frame = 0; return; }
    var dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? box.clientHeight : 1), max = box.scrollHeight - box.clientHeight;
    e.preventDefault();
    goal = Math.max(0, Math.min(max, (goal === null ? box.scrollTop : goal) + dy));
    if (calm.matches) { box.scrollTo({ top: goal, behavior: "instant" }); goal = null; return; }
    if (!frame) frame = requestAnimationFrame(glideStep);
  }, { passive: false });
  box.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();
})();
</script>`;
