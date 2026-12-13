// Sidebar content and page bodies for the Skills pages, the new /skills/ and /projects/ pages (Jakob, 2026-12-11).
// The sidebar frame and all its CSS come from tools/case_nav.mjs (shared, not copied). Used by tools/build_skill_pages.mjs.
// Skills and Projects read like the article pages, not like the homepage: big left-aligned title with a line below, no cards.
import { readFileSync } from "node:fs";
import { readPieces } from "./casebook.mjs";
import { tipEsc } from "./case_nav.mjs";

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const unesc = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const text = (s) => unesc(s.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, "\u00a0")).replace(/[ \t\r\n]+/g, " ").trim();
const abs = (h) => (/^(https?:|\/|#|mailto:)/.test(h) ? h : "/" + h);

// Crews (homepage order), toolkits and projects, read from the homepage. skills = the list from build_skill_pages.mjs.
export function readSiteData(home, skills) {
  const by = Object.fromEntries(skills.map((s) => [s.name, s]));
  const src = readPieces(home).s;
  const starts = [...src.matchAll(/<details class="group" id="(g-[a-z0-9-]+)">/g)];
  const crews = starts.map((m, i) => {
    const chunk = src.slice(m.index, i + 1 < starts.length ? starts[i + 1].index : src.length);
    const name = text(chunk.match(/<span class="group-text"><span>([\s\S]*?)<\/span>/)[1]);
    const zip = (chunk.match(/class="crew-label" href="([^"]+)"/) || [])[1];
    const slugs = [...new Set([...chunk.matchAll(/<details[^>]*\sid="s-([a-z0-9-]+)"/g)].map((x) => x[1]))];
    // the crew's icon from the homepage, reused as is on the Skills page timeline (Jakob, 2026-12-11: icons instead of 1 2 3 4)
    const icon = (chunk.match(/<svg class="group-icon"[\s\S]*?<\/svg>/) || [""])[0];
    return { id: m[1], name, zip, icon, skills: slugs.map((n) => by[n]).filter((s) => s && !s.off) };
  });
  const { kits: kitHtml, projRaw } = readPieces(home);
  const kits = [...kitHtml.matchAll(/<button class="kit-step"[^>]*data-kit="([a-z0-9-]+)"[\s\S]*?<span class="kit-name">([^<]*)<\/span>/g)].map(([, id, name]) => {
    const panel = kitHtml.match(new RegExp(`id="kit-${id}"[^>]*>([\\s\\S]*?)(?=<div class="kit-panel"|$)`))[1];
    return {
      id, name,
      when: text(panel.match(/<p class="kit-when">([\s\S]*?)<\/p>/)[1]),
      zip: (panel.match(/class="download pack-dl" href="([^"]+)"/) || [])[1],
      // The ZIP may hold more skills than the panel lists (Clear Desk: /cleanup-crew plus the six it conducts), so the
      // button count comes from the homepage button, which check_kits.mjs compares with the ZIP (polish pass 2026-12-12).
      zipCount: Number((panel.match(/Toolkit ZIP · (\d+)/) || [])[1]) || 0,
      members: [...panel.matchAll(/class="kit-member" data-skill="([a-z0-9-]+)"/g)].map((x) => x[1]).filter((n) => by[n] && !by[n].off),
    };
  });
  const projects = [...projRaw.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(([, b]) => ({
    id: b.match(/id="(p-[^"]+)"/)[1],
    name: text(b.match(/<h2>([\s\S]*?)<\/h2>/)[1]),
    desc: text(b.match(/<p class="desc">([\s\S]*?)<\/p>/)[1]),
    // Bold words in the homepage text stay bold on the Projects page (Jakob, 2026-12-11: Inca and Pict).
    descHtml: esc(text(b.match(/<p class="desc">([\s\S]*?)<\/p>/)[1].replace(/<(\/?)b>/g, "\u0001$1\u0002"))).replace(/\u0001(\/?)\u0002/g, "<$1b>"),
    href: (b.match(/<a class="card"[^>]*href="([^"]+)"/) || [])[1],
    link: ((b.match(/<span class="link">([\s\S]*?)<\/span>/) || [])[1] || "").trim(),
    soon: b.includes('class="coming"'),
  }));
  if (crews.length < 4 || !kits.length || !projects.length) throw new Error("site data: crews, toolkits or projects not found on the homepage");
  // Mark of every skill (dot, square, star; gold = Jakob's favorite), taken from the homepage rows (Jakob, 2026-12-11).
  const marks = {};
  for (const m of home.matchAll(/<h4>((?:<span class="fav [^>]*><\/span>)+)\/([a-z0-9-]+)/g)) {
    marks[m[2]] = [...m[1].matchAll(/<span class="fav fav-(dot|square|diamond|codex)( fav-off)?"[^>]*title="([^"]*)"><\/span>/g)].map((x) => ({ kind: x[1], gold: !x[2], title: x[3] }));
  }
  return { crews, kits, projects, by, marks };
}

// ---------- sidebar bodies ----------
const li = (href, label, extra = "", cur = false, tip = "") => `<li><a href="${href}"${cur ? ' aria-current="page"' : ""}${tip ? ` data-tip="${tipEsc(tip)}"` : ""}><span class="cs-lab">${label}</span>${extra}</a></li>`;
const group = (title, items) => `<p class="cs-h">${title}</p><ol class="cs-flat">${items}</ol>`;

// single skill page: every skill grouped by crew, the current one gold. No On this page group, skill pages are short (Jakob, 2026-12-11)
export function skillSideBody(data, cur) {
  return data.crews.map((c) => group(c.name, c.skills.map((s) => li(`/skills/${s.name}/`, "/" + s.name, "", s.name === cur, s.sum)).join(""))).join("");
}
// tooltips of the crews in the sidebar of the Skills page (Jakob, 2026-12-11: every sidebar entry explains itself on hover)
const CREW_TIPS = {
  Handlers: "Skills that organise the work: batching small tasks, picking helpers and models, parallel sessions, hand-offs and open questions.",
  Fixers: "Skills that make or repair a result: 3D models in moving parts, sprites, game props, another route when one is blocked, and a second answer from a fresh chat.",
  Cleaners: "Skills that tidy up after the work: unpushed commits, finished sessions, merged worktrees and disk space.",
  Detectives: "Skills that check and find: where your work stands, old ideas, private data before sharing, lost lines, claims, prompts, pages, media and whether a task is done.",
};
export const skillsSideBody = (data) =>
  group("Skills", data.crews.map((c) => li("#" + c.id, esc(c.name), `<span class="cs-n">${c.skills.length}</span>`, false, CREW_TIPS[c.name] || "")).join("") + li("#toolkits", "Toolkits", `<span class="cs-n">${data.kits.length}</span>`, false, "Sets of skills for one stage of work, each as one ZIP."));
// The Projects page fits on one screen, so its sidebar holds no list (Jakob, 2026-12-11).
export const projectsSideBody = () => "";

// ---------- page bodies ----------
const mark1 = (k) => (k ? `<span class="fav fav-${k.kind}${k.gold ? "" : " fav-off"}" role="img" aria-label="${esc(k.title)}" title="${esc(k.title)}"></span>` : "");
const mark = (ks) => (ks || []).map(mark1).join("");
const skillRow = (s, marks = {}) => `<div class="id-sk"><b>${mark(marks[s.name])}<a href="/skills/${s.name}/">/${s.name}</a></b><span>${esc(s.sum)}</span></div>`;
// The homepage legend as a bar above the list, showing only the marks the list uses (Jakob, 2026-12-11: mockup D).
const LEGEND_ROWS = [["dot", "for any coding agent"], ["square", "for Claude Code"], ["diamond", "for Claude Code Desktop"], ["codex", "for Codex Desktop"]];
function legendBar(data) {
  const all = {}, gold = {};
  for (const c of data.crews) for (const s of c.skills) { for (const k of data.marks[s.name] || []) { all[k.kind] = true; if (k.gold) gold[k.kind] = true; } }
  const rows = LEGEND_ROWS.filter(([k]) => all[k]).map(([k, t]) => `<span><span class="fav fav-${k} fav-off" aria-hidden="true"${k === "codex" ? ` title="${esc(t)}"` : ""}></span>${t}</span>`);
  const golds = LEGEND_ROWS.filter(([k]) => gold[k]).map(([k]) => `<span class="fav fav-${k}" aria-hidden="true"></span>`).join("");
  if (golds) rows.push(`<span>${golds}Jakob's favorites</span>`);
  return rows.length ? `<p class="fav-legend">${rows.join("")}</p>` : "";
}
// The Skills page: three collapsible sections, only one open at a time. Which skill when? starts open (Jakob, 2026-12-13). Inside each, a box with groups on the left and the rows of the chosen group on the right (mockup v8, Jakob 2026-12-12).
// Why: the page was one very long list, "Which skill when?" and the toolkits sat far apart, and the guide now greets readers before the longer lists.
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
// "Which skill when?": situations, each with questions as people type them, each leading to one skill. Jakob 2026-12-12.
const WHICH = [
  ["While you work", [
    ["I have many small tasks and want them built in one go.", "mission-brief"],
    ["Should a helper agent do this, and on which model?", "cheap-agents"],
    ["Two sessions in one repo overwrite each other's work.", "lanes"],
    ["I'm away for a while. Finish the plan without me.", "touch-grass"],
    ["The agent gives up because the direct way is blocked.", "workaround"]]],
  ["Before you trust a result", [
    ["I'm about to rewrite many files and nothing may get lost.", "nothing-lost"],
    ["The agent says 'faster' or 'unused'. Did it measure that?", "lie-detector"],
    ["Does this web page really fit, or does it only look fine?", "measure-ui"],
    ["Does this generated image, sound or model match my brief?", "media-review"],
    ["I want a second answer from a chat that never saw the first.", "reroll"],
    ["Is my changed prompt really better, or do I only think so?", "blindfold"],
    ["Are my name, paths or keys still in this folder I want to share?", "fingerprints"]]],
  ["Before you close a chat", [
    ["Is the whole task done, so I can close this chat?", "am-i-done"],
    ["Did I forget to push a commit?", "strays"],
    ["This chat is getting long. Time for a fresh one?", "fresh"]]],
  ["Across sessions", [
    ["I'm back from a break. Where does my work stand?", "morning-paper"],
    ["Which of my sessions wait for an answer from me?", "cold-case"],
    ["Every new chat forgets what we decided.", "now-and-then"],
    ["I once typed an idea into some chat. Where is it?", "lost-and-found"],
    ["How can I tell Codex chats with the same title apart?", "badge"]]],
  ["Tidying up", [
    ["My session list is full of finished chats. Clear them out.", "tidy-sessions"],
    ["Mark my finished sessions with a ✓.", "stamped"],
    ["Archive every session that has a ✓.", "attic"],
    ["Push, archive and remove old branches in one go.", "cleanup-crew"]]],
  ["3D and game art", [
    ["My 3D model is one solid piece. I want to split it into parts and make those parts move.", "chop-shop"],
    ["I want pixel sprites from a moving 3D model.", "sprite-shop"],
    ["I need a batch of finished game props.", "kiln"]]],
];
// one split box: tabs on the left (icon or number, name, count), the panel of the chosen tab on the right
function splitBox(label, tabs) {
  const nav = tabs.map((t, i) => `<button type="button" class="as-tab" role="tab" id="t-${t.id}" aria-controls="${t.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${t.lead || ""}<span class="as-nm">${esc(t.name)}</span><span class="as-n">${t.n}</span></button>`).join("");
  const panels = tabs.map((t, i) => `<section class="as-panel" role="tabpanel" id="${t.id}" aria-labelledby="t-${t.id}"${i ? " hidden" : ""}>${t.body}</section>`).join("");
  return `<div class="as-box as-split"><div class="as-nav" role="tablist" aria-orientation="vertical" aria-label="${esc(label)}">${nav}</div><div class="as-detail">${panels}</div></div>`;
}
const skillSection = (id, title, sub, inner, { className = "", open = false } = {}) =>
  `<header class="id-sec${className ? " " + className : ""}" id="${id}"><h2><button type="button" class="sec-fold" aria-expanded="${open}" aria-controls="${id}-body"><span class="sec-t">${title}</span><span class="sec-chev" aria-hidden="true">&#9662;</span></button></h2><p>${sub}</p></header><div class="sec-body" id="${id}-body"${open ? "" : " hidden"}>${inner}</div>`;
const skillCompatibility = readFileSync(new URL("./skill-compatibility.html", import.meta.url), "utf8").trim();

export function skillsMain(data) {
  const total = WHICH.reduce((n, [, r]) => n + r.length, 0);
  const which = splitBox("Situations", WHICH.map(([name, rows]) => ({
    id: "ws-" + slug(name), name, n: rows.length,
    body: `<div class="as-rows">${rows.map(([q, n]) => `<div class="as-row as-qrow"><b><a href="/skills/${n}/">${esc(q)}</a></b><span>/${n}</span></div>`).join("")}</div>`,
  })));
  const sums = {};
  for (const c of data.crews) for (const s of c.skills) sums[s.name] = s.sum;
  const crews = splitBox("Skill groups", data.crews.map((c) => ({
    id: c.id, name: c.name, n: c.skills.length, lead: c.icon ? `<span class="as-ic" aria-hidden="true">${c.icon}</span>` : "",
    body: `<div class="as-rows">${c.skills.map((s) => skillRow(s, data.marks).replace('class="id-sk"', 'class="as-row"')).join("")}</div>${c.zip ? `<p class="id-zip"><a class="pj-go" href="${abs(c.zip)}" download>Hire all ${esc(c.name)} · ZIP</a></p>` : ""}`,
  })));
  const kits = splitBox("Toolkits", data.kits.map((k, i) => ({
    id: "kit-" + k.id, name: k.name, n: k.members.length, lead: `<span class="as-num">${k.id === "3d" ? "3D" : i + 1}</span>`,
    body: `<p class="as-lead">${esc(k.when)}</p><div class="as-rows">${k.members.map((m) => `<div class="as-row"><b><a href="/skills/${m}/">/${m}</a></b><span>${esc(sums[m] || "")}</span></div>`).join("")}</div>${k.zip ? `<p class="id-zip"><a class="pj-go" href="${abs(k.zip)}" download>Toolkit ZIP · ${k.zipCount || k.members.length}</a></p>` : ""}`,
  })));
  return `<header class="sn-head"><h1>Skills</h1><p>Tools for coding agents, built for my workflow. Take what fits and make it yours.</p></header>
    ${skillSection("which-skill", "Which skill when?", `${total} everyday problems, each with the skill that solves it.`, which, { open: true })}
    ${skillSection("all-skills", "All skills", "Grouped by the kind of job they do.", legendBar(data) + crews, { className: "id-sec-all" })}
    ${skillSection("toolkits", "Toolkits", "One set for each stage of work.", kits)}
    ${skillSection("compat", "Where the skills run", "Which agents and systems each skill has been used with. Anything I have not tried is shown as not tested.", skillCompatibility)}`;
}

export function projectsMain(data) {
  const rows = data.projects.map((p) => {
    const name = p.href ? `<a href="${abs(p.href)}" target="_blank" rel="noopener">${esc(p.name)}</a>` : esc(p.name);
    return `<li id="${p.id}"><h2>${name}${p.soon ? ' <span class="pj-soon">Coming soon</span>' : ""}</h2><p>${p.descHtml}</p>${p.soon ? "" : `<span class="pj-link">${esc(p.link)}</span>`}</li>`;
  }).join("");
  return `<header class="sn-head"><h1>Projects</h1><p>Things I make.</p></header>
    <ul class="pj-list">${rows}</ul>`;
}

const sitePagesCss = ` /* Skills and Projects pages (tools/site_pages.mjs) */
@font-face { font-family: "Plus Jakarta Sans"; font-style: normal; font-weight: 200 800; font-display: swap; src: url("/fonts/plus-jakarta-sans-latin.woff2") format("woff2"); unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD; }
@font-face { font-family: "Figtree"; font-style: normal; font-weight: 300 900; font-display: swap; src: url("/fonts/figtree-latin.woff2") format("woff2"); unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD; }
.sn-head { padding: 0 0 1.2rem; margin: 0 0 2rem; border-bottom: 1px solid var(--border); }
.sn-head h1 { margin: 0 0 .25rem; font-size: clamp(1.6rem, 6vw, 2rem); font-weight: 700; letter-spacing: 0; word-spacing: .12em; font-family: "Plus Jakarta Sans", Figtree, system-ui, sans-serif; }
.sn-head p { margin: 0 0 1.25rem; color: var(--fg); font-size: 1.2rem; line-height: 1.55; font-family: Figtree, system-ui, -apple-system, "Segoe UI", sans-serif; } /* same size, weight and colour as the lede of the Cases page (Jakob, 2026-12-13) */
.muted { color: var(--muted); }
main h2.big, main > h2 { font-size: 0.72rem; letter-spacing: 0.14em; text-transform: uppercase; color: var(--muted); font-weight: 600; margin: 2.6rem 0 1.2rem; }
.id-sk { display: flex; gap: 0.8rem; align-items: baseline; padding: 0.38rem 0; border-top: 1px solid var(--border); }
.id-sk b { font-weight: 500; font-family: var(--f-names); font-size: 0.9rem; min-width: 11rem; flex: none; }
.id-sk b a { color: var(--fg); text-decoration: none; }
@media (pointer: coarse) { .id-sk b a { display: inline-block; padding-block: 0.5rem; margin-block: -0.5rem; } } /* touch: finger-sized tap area on the skill names (mobile pass 2026-12-11) */
.id-sk b a:hover, .id-sk b a:focus-visible { color: var(--accent); }
.id-sk span { color: var(--muted); }
@media (max-width: 40rem) { .id-sk { flex-direction: column; gap: 0.1rem; } .id-sk b { min-width: 0; } }
.id-tl { position: relative; margin-left: 0.5rem; border-left: 2px solid var(--border); padding-left: 1.6rem; }
/* Toolkits: a real heading with a subheader, built like the page head at a smaller size (Jakob, 2026-12-11: "toolkits sollte überschrift sein"). */
.id-sec { margin: 1.4rem 0 1.6rem; padding: 0 0 0.9rem; border-bottom: 1px solid var(--border); }
.id-sec h2 { margin: 0; font-size: 1.75rem; font-weight: 700; letter-spacing: -0.01em; }
.id-sec p { margin: 0.45rem 0 0; color: var(--muted); font-size: 1.05rem; }
.id-tl > section { position: relative; padding-bottom: 1.8rem; }
.id-tl > section::before { content: attr(data-n); position: absolute; left: calc(-1.6rem - 0.95rem); top: 0; width: 1.5rem; height: 1.5rem; border-radius: 50%; background: var(--bg); border: 1px solid var(--border-strong); color: var(--muted); font-size: 0.75rem; display: grid; place-items: center; font-family: var(--f-names); }
/* Crew sections show the homepage icon instead of a number (Jakob, 2026-12-11), centred where the circle was. Its extras stay hidden as on the homepage. */
.id-ic { position: absolute; left: calc(-1.6rem - 0.95rem); top: 0; width: 1.5rem; height: 1.5rem; display: grid; place-items: center; background: var(--bg); border: 1px solid transparent; box-sizing: content-box; }
.id-ic .group-icon { width: 1.5rem; height: 1.5rem; color: var(--accent); stroke-width: 1.13; overflow: visible; }
.id-ic .ex { display: none; }
.id-tl h3 { margin: 0 0 0.5rem; font-size: 1.15rem; } .id-tl h3 .muted { font-weight: 400; font-size: 0.9rem; margin-left: 0.3rem; }
.id-tl p { margin: 0 0 0.6rem; color: var(--muted); }
.id-fold { display: flex; align-items: baseline; width: 100%; margin: 0; padding: 0; border: 0; background: none; font: inherit; color: inherit; text-align: left; cursor: pointer; }
.id-fold .id-chev { margin-left: auto; padding-left: 0.8rem; color: var(--muted); font-size: 0.8rem; font-weight: 400; transition: transform 0.25s ease, color 0.15s ease; }
.id-fold:hover .id-chev, .id-fold:focus-visible .id-chev { color: var(--accent); }
.id-fold[aria-expanded="false"] .id-chev { transform: rotate(-90deg); }
.id-body.is-in { animation: group-in 0.25s ease; }
@media (prefers-reduced-motion: reduce) { .id-fold .id-chev { transition: none; } .id-body.is-in { animation: none; } }
.id-members a { color: var(--muted); text-decoration: none; font-family: var(--f-names); font-size: 0.9rem; } .id-members a:hover { color: var(--accent); }
.id-zip { margin: 0.8rem 0 0 !important; }
/* Marks and legend as on the homepage: dot = any agent, square = Claude Code, star = Claude Code Desktop, gold = Jakob's favorite (Jakob, 2026-12-11). */
.fav { display: inline-block; width: 0.4125rem; height: 0.4125rem; vertical-align: middle; position: relative; top: -0.055em; background: var(--accent); }
.fav-dot { border-radius: 50%; }
.fav-square { border-radius: 0.07rem; }
.fav-codex { width: 0.75rem; height: 0.75rem; clip-path: polygon(50% 8%, 92% 82%, 8% 82%); }
.fav-diamond { width: 0.75rem; height: 0.75rem; clip-path: polygon(50% 0, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0 50%, 40% 40%); }
.fav-off { background: color-mix(in srgb, var(--muted) 60%, transparent); }
.id-sk b .fav { margin: 0 0.45rem 0 0; }
.id-sk b .fav-dot, .id-sk b .fav-square { margin: 0 calc(0.45rem + 0.16875rem) 0 0.16875rem; }
.fav-legend { display: flex; flex-wrap: wrap; align-items: center; column-gap: 1.6rem; row-gap: 0.3rem; margin: -1.2rem 0 1.6rem; padding: 0.55rem 0.9rem; border: 1px solid var(--border); border-radius: 0.6rem; background: color-mix(in srgb, var(--surface) 60%, transparent); font-size: 0.77rem; line-height: 1.4; color: color-mix(in srgb, var(--muted) 75%, transparent); }
/* Quiet header between Which skill when? and the legend, with more room above it (Jakob 2026-12-12) */

.fav-legend > span { display: flex; align-items: center; }
.fav-legend .fav { margin: 0 0.35rem 0 0; flex: none; top: 0; }
.fav-legend .fav-dot, .fav-legend .fav-square { margin: 0 0.35rem 0 0.16875rem; }
.fav-legend .fav-dot + .fav, .fav-legend .fav-square + .fav { margin-left: 0; }
.fav-legend .fav-square + .fav-diamond { margin-left: -0.16875rem; margin-right: 0.51875rem; }
.id-sk b .fav-diamond + .fav-codex { margin-left: -0.2rem; }
.pj-go { display: inline-block; white-space: nowrap; border: 1px solid var(--border-strong); color: var(--muted); border-radius: 999px; padding: 0.3rem 0.9rem; font-size: 0.85rem; text-decoration: none; transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease; }
.pj-go:hover, .pj-go:focus-visible { color: var(--accent); border-color: var(--accent); background: rgba(218, 174, 70, 0.1); }
.pj-list { list-style: none; margin: 0; padding: 0; }
.pj-list li { border-top: 1px solid var(--border); padding: 1.3rem 0; }
.pj-list li:first-child { border-top: 0; padding-top: 0; }
.pj-list li:last-child { border-bottom: 1px solid var(--border); }
.pj-list h2 { margin: 0 0 0.35rem; font-size: 1.5rem; }
.pj-list h2 a { color: var(--fg); text-decoration: none; } .pj-list h2 a:hover, .pj-list h2 a:focus-visible { color: var(--accent); }
.pj-list p { margin: 0 0 0.5rem; color: var(--muted); }
.pj-link, .pj-soon { font-family: var(--f-names); font-size: 0.8rem; color: var(--muted); overflow-wrap: anywhere; }
.pj-soon { border: 1px solid var(--border); border-radius: 0.3rem; padding: 0 0.5rem; text-transform: uppercase; letter-spacing: 0.08em; font-size: 0.875rem; } /* 25 % larger than 0.7rem (Jakob, 2026-12-11) */
.pj-list h2 .pj-soon { display: inline-block; margin-left: 0.6rem; vertical-align: 0.3em; font-weight: 400; line-height: 1.5; } /* the chip sits right of the title, so the row needs one line fewer (Jakob, 2026-12-11) */
.pj-list p:last-child { margin-bottom: 0; }`;

export const siteSkillDetailCss = `${sitePagesCss}
.layout-nav > main { padding: 2.6rem 0.5rem 2rem; } /* 0.5rem keeps the one-line-wrap check green on all skill pages at 650 and 1280 px */`;

export const siteIndexCss = `
.sm-scroll{overflow:auto;max-height:24rem;border:1px solid var(--border);border-radius:8px}
.sm-tab{border-collapse:collapse;width:100%;font-size:.9rem}
.sm-tab th,.sm-tab td{padding:.35rem .6rem;border-bottom:1px solid var(--border);text-align:left;white-space:nowrap}
.sm-tab thead th{position:sticky;top:0;background:#1c1a19;color:var(--muted);font-weight:600;z-index:1}
.sm-tab tbody th a{color:var(--accent);text-decoration:none;font-weight:500}
@media (pointer:coarse){.sm-tab tbody th a{display:inline-block;padding-block:.6rem;margin-block:-.6rem}} /* touch: finger-sized tap area on the skill links (mobile pass 2026-12-11) */
.sm-yes{color:var(--fg)}
.sm-nt{color:var(--muted);opacity:.7}
.sm-no{color:var(--fg);font-weight:600}
.sm-note{margin:.7rem 0 0;font-size:.85rem;color:var(--muted)}
${sitePagesCss}
.layout-nav > main { padding: 3rem 1rem 2rem; } /* Match the main column on Cases. */
@media (max-width: 60rem) {
  .layout-nav > main { padding: 0.5rem 0 2rem; }
  /* Reserve the mobile disclosure space when the Projects sidebar has no disclosure. */
  .cs-side:not(:has(.cs-toggle)) { padding-bottom: 3.6rem; }
}`;


// Skills page: a click on a crew or toolkit heading folds that section (height 250 ms ease). Which skill when? starts open.
// A jump from the sidebar to a folded section opens it first.
export const sitePagesJs = `
<script>
(function () {
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  function glide(el, change) { var from = el.offsetHeight; if (el._glide) el._glide.cancel(); change(); var to = el.offsetHeight; if (calm.matches || from === to) return; el.style.overflow = "hidden"; var a = el._glide = el.animate({ height: [from + "px", to + "px"] }, { duration: 250, easing: "ease" }); a.onfinish = a.oncancel = function () { if (el._glide !== a) return; el._glide = null; el.style.overflow = ""; }; }
  function pick(t) { if (!t || t.getAttribute("aria-selected") === "true") return; var box = t.closest(".as-box"), ts = box.querySelectorAll(".as-tab");
    glide(box, function () { ts.forEach(function (o) { o.setAttribute("aria-selected", "false"); o.tabIndex = -1; }); box.querySelectorAll(".as-panel").forEach(function (p) { p.hidden = true; p.classList.remove("as-in"); }); t.setAttribute("aria-selected", "true"); t.tabIndex = 0; var p = document.getElementById(t.getAttribute("aria-controls")); p.hidden = false; p.classList.add("as-in"); }); }
  document.querySelectorAll(".as-tab").forEach(function (t) { t.addEventListener("click", function () { pick(t); }); });
  document.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest('a[href^="#"]'); if (a) pick(document.getElementById("t-" + a.getAttribute("href").slice(1))); }, true);
  if (location.hash.length > 1) pick(document.getElementById("t-" + location.hash.slice(1)));
})();
</script>
<script>
(function () {
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  var folds = document.querySelectorAll(".sec-fold");
  function slide(el, open) {
    if (el._g) { el._g.cancel(); el._g = null; }
    if (calm.matches) { el.hidden = !open; return; }
    el.hidden = false; var h = el.scrollHeight; el.style.overflow = "hidden";
    var a = el._g = el.animate({ height: open ? ["0px", h + "px"] : [h + "px", "0px"] }, { duration: 250, easing: "ease" });
    a.onfinish = function () { if (el._g !== a) return; el._g = null; el.style.overflow = ""; if (!open) el.hidden = true; };
  }
  function set(btn, open) {
    folds.forEach(function (o) { var b = document.getElementById(o.getAttribute("aria-controls")); var want = open && o === btn; if ((o.getAttribute("aria-expanded") === "true") === want) return; o.setAttribute("aria-expanded", want ? "true" : "false"); b.classList.toggle("as-in", want); slide(b, want); });
  }
  folds.forEach(function (b) { b.addEventListener("click", function () { set(b, b.getAttribute("aria-expanded") !== "true"); }); });
  // a link to a group or toolkit (sidebar, hash) opens its section first, the tab script then picks the tab
  function openFor(id) { var el = id && document.getElementById(id); var body = el && (el.classList.contains("sec-body") ? el : el.closest(".sec-body")); var head = el && el.matches && el.matches("header.id-sec") ? el : null; var btn = body ? document.querySelector('[aria-controls="' + body.id + '"]') : head ? head.querySelector(".sec-fold") : null; if (btn && btn.getAttribute("aria-expanded") !== "true") set(btn, true); }
  document.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest('a[href^="#"]'); if (a) openFor(a.getAttribute("href").slice(1)); }, true);
  if (location.hash.length > 1) openFor(location.hash.slice(1));
})();
</script>`;
