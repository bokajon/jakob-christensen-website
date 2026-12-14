// Casebook view of the whole site (Jakob, 2026-12-07, chose variant A "Casebook" from the mockups in temp/sherlock-site):
// leather desk, a page with a gold frame, IM Fell type, content 3/4 and a side section 1/4 (Toolkits, Cases, Projects).
// The "Classic" view (the page as it was before, no side section) stays one click away: the switch at the top right
// stores the choice in localStorage "sh-view", and the head script applies it before the first paint.
//
// Used by tools/apply_casebook.mjs (homepage and the four Cases) and tools/build_skill_pages.mjs (skill pages).
// Everything is idempotent: decorate() first removes what an earlier run added (blocks between <!--cb:...--> markers).
import fs from "node:fs";
import path from "node:path";

const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
export const CB_CSS = fs.readFileSync(path.join(here, "casebook.css"), "utf8").replace(/\r\n/g, "\n");

// IM Fell comes from this site (public/fonts/im-fell.css), not from Google Fonts: no visitor IP goes to Google (2026-12-09)
const FONT_LINKS = '<link href="/fonts/im-fell.css" rel="stylesheet">';

// Read before the first paint. Classic view is the default (Jakob, 2026-12-07: "bitte wieder normaler stil überall"). Sherlock view is dark only (the light switch is hidden there), so a stored light choice is ignored in it, not deleted.
const HEAD_JS =
  '<script>try{window.__classic=localStorage.getItem("sh-view")!=="sherlock"}catch(e){window.__classic=true}if(window.__classic)document.documentElement.setAttribute("data-view","classic");else{document.documentElement.removeAttribute("data-theme");document.write(' +
  JSON.stringify(FONT_LINKS).replace(/<\//g, "<\\/") +
  ")}</script>";

const VIEW_CSS = `<style>
  body { position: relative; }
  .view-toggle { position: absolute; top: 0.9rem; right: 4rem; z-index: 20; display: grid; place-items: center; width: 2.5rem; height: 2.5rem; padding: 0; border: 1px solid transparent; border-radius: 999px; background: transparent; color: #a29d98; cursor: pointer; }
  .view-toggle:hover, .view-toggle:focus-visible { color: #daae46; border-color: #423e3b; background: rgba(255, 255, 255, 0.045); }
  .view-toggle:focus-visible { outline: 2px solid #daae46; outline-offset: 2px; }
  .view-toggle svg { width: 1.15rem; height: 1.15rem; }
  .view-toggle::after { content: attr(data-tip); position: absolute; top: calc(100% + 6px); right: 0; padding: 0.3rem 0.6rem; border: 1px solid #423e3b; border-radius: 0.5rem; background: #1c1a19; color: #f0eeec; font: 500 0.75rem/1.2 system-ui, sans-serif; letter-spacing: 0; white-space: nowrap; opacity: 0; pointer-events: none; transition: opacity 0.15s; }
  .view-toggle:hover::after, .view-toggle:focus-visible::after { opacity: 1; }
  .view-toggle:hover::after { transition-delay: 0.5s; /* hover tooltips wait like native ones, keyboard focus shows at once (Jakob, 2026-12-10) */ }
  @media (prefers-reduced-motion: reduce) { .view-toggle::after { transition: none; } }
</style>`;

const VIEW_BTN = `<button class="view-toggle" type="button" aria-label="Classic view" title="Classic view" data-tip="Classic view"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="1.5"/><path d="M14.5 4.5v15M7 9h4M7 12.5h4"/></svg></button>
<script>(function () { var b = document.querySelector(".view-toggle"), c = !!window.__classic, t = c ? "Sherlock view" : "Classic view"; b.setAttribute("aria-label", t); b.title = t; b.dataset.tip = t; b.addEventListener("click", function () { try { localStorage.setItem("sh-view", c ? "sherlock" : "classic"); } catch (e) {} location.reload(); }); })();</script>`;

const SIDE_JS = `<script>
(function () {
  // Side section: one thing open at a time across the page. A skill group opening shuts an open toolkit, a toolkit opening shuts open groups.
  function openStep() { return document.querySelector('.side .kit-step[aria-expanded="true"]'); }
  document.querySelectorAll('details.group').forEach(function (g) {
    g.addEventListener('toggle', function () { if (g.open) { var s = openStep(); if (s) s.click(); } });
  });
  document.querySelectorAll('.side .kit-step').forEach(function (b) {
    b.addEventListener('click', function () {
      setTimeout(function () {
        if (b.getAttribute('aria-expanded') !== 'true') return;
        document.querySelectorAll('details.group[open]:not(.is-closing)').forEach(function (g) { g.querySelector('summary').click(); });
      }, 0);
    });
  });
})();
</script>`;

const SUB_JS = `<script>
(function () {
  // Side section on the skill page and the Case File: the toolkit steps open one panel at a time (250 ms ease), nothing is open at load.
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function glide(el, change) {
    var from = el.offsetHeight;
    if (el._glide) el._glide.cancel();
    change();
    var to = el.offsetHeight;
    if (calm || from === to) return;
    el.style.overflow = "hidden";
    var a = el._glide = el.animate({ height: [from + "px", to + "px"] }, { duration: 250, easing: "ease" });
    a.onfinish = a.oncancel = function () { if (el._glide !== a) return; el._glide = null; el.style.overflow = ""; };
  }
  var steps = document.querySelectorAll(".kit-step"), body = document.getElementById("kits-body");
  steps.forEach(function (b) {
    b.addEventListener("click", function () {
      var open = b.getAttribute("aria-expanded") === "true";
      glide(body, function () {
        steps.forEach(function (s) { s.setAttribute("aria-expanded", "false"); });
        document.querySelectorAll(".kit-panel").forEach(function (p) { p.hidden = true; });
        if (!open) { b.setAttribute("aria-expanded", "true"); document.getElementById("kit-" + b.dataset.kit).hidden = false; }
      });
    });
  });
})();
</script>`;

// ---------- markers ----------
const block = (name, body) => `<!--cb:${name}:start-->${body}<!--cb:${name}:end-->`;
const stripBlock = (s, name) => s.replace(new RegExp(`\\n?<!--cb:${name}:start-->[\\s\\S]*?<!--cb:${name}:end-->`, "g"), "");

// The classic blocks of the homepage live inside <template> elements once decorated (inert, so their ids and scripts are not in the DOM
// in the Sherlock view). In the Classic view a script puts them back in place while the page is parsed.
const classicSlot = (name, piece) =>
  block(name, `<template id="cb-${name}">${piece}</template><script>if(window.__classic){var t=document.currentScript.previousElementSibling;t.replaceWith(t.content)}</script>`);
const unwrapSlot = (s, name) =>
  s.replace(new RegExp(`<!--cb:${name}:start--><template id="cb-${name}">([\\s\\S]*?)</template><script>[\\s\\S]*?</script><!--cb:${name}:end-->`), "$1");

// Removes everything a former run added, so the page is the plain source again.
export function undecorate(s) {
  s = s.replace(/\r\n/g, "\n");
  for (const n of ["head", "view", "js", "aside"]) s = stripBlock(s, n);
  s = unwrapSlot(s, "piece");
  s = unwrapSlot(s, "piece2");
  s = unwrapSlot(s, "proj");
  s = s.replace(/<main class="page-card">/, "<main>");
  return s;
}

// ---------- the side section, built from the homepage ----------
export function readPieces(homeSrc) {
  const s = undecorate(homeSrc);
  const bundles = '<div class="group-divider" role="presentation"><span>Skill Bundles</span></div>';
  let i0 = s.indexOf(bundles);
  if (i0 < 0) throw new Error("homepage: Bundles divider not found");
  i0 = s.lastIndexOf("\n", i0) + 1;
  // Source order (Jakob, 2026-12-10): Skills (plain), Bundles (piece), Reading + Cases (piece2). The Bundles piece ends where Reading starts.
  let sk = s.indexOf('<div class="group-divider" role="presentation"><span>Skills</span></div>');
  if (sk < 0) throw new Error("homepage: Skills divider not found");
  sk = s.lastIndexOf("\n", sk) + 1;
  let j0 = s.indexOf('<div class="group-divider" role="presentation"><span>Reading</span></div>');
  if (j0 < 0) throw new Error("homepage: Reading divider not found");
  j0 = s.lastIndexOf("\n", j0) + 1;
  const i1 = j0;
  const ic = s.indexOf('id="cases"');
  const j1 = s.indexOf("</details>", ic) + "</details>".length;
  if (!(sk < i0 && i0 < j0 && j0 < j1)) throw new Error("homepage: order must be Skills, Bundles, Reading/Cases");
  const piece = s.slice(i0, i1);
  const piece2 = s.slice(j0, j1);
  const kits = piece.slice(piece.indexOf('<div class="kits')).trimEnd();
  let cases = piece2.slice(piece2.indexOf('<ul class="skills">'), piece2.lastIndexOf("</ul>") + 5);
  cases = cases.replace(/<h4>(Case #\d+):\s*/g, '<h4><span class="case-no">$1</span> ');
  // The Projects card (since 2026-12-12 its own card below the Agent Skills card, before that a divider plus tiles): projRaw is the whole card, projects only its list.
  let p0 = s.indexOf('<section class="card card-main proj-card"');
  p0 = s.lastIndexOf("\n", p0) + 1;
  const pu = s.indexOf('<ul class="projects pgrid">', p0);
  const pe = s.indexOf("        </ul>", pu) + "        </ul>".length;
  const p1 = s.indexOf("</section>", pe) + "</section>".length;
  // Icon and short line belong to the homepage rows only: the side lists keep name, address and the full text as before.
  let projects = s.slice(pu, pe).replace(/\s*<svg class="proj-ic[\s\S]*?<\/svg>/g, "").replace(/\s*<span class="proj-sum"[^>]*>[\s\S]*?<\/span>/g, "");
  projects = projects.replace(/<li>[\s\S]*?<\/li>/g, (b) => {
    const d = b.match(/<p class="desc">([\s\S]*?)<\/p>/);
    if (!d) return b;
    const t = d[1].replace(/<[^>]+>/g, "").replace(/"/g, "&quot;");
    return b.replace(/(<(?:a|div) class="card[^"]*")/, `$1 title="${t}"`);
  });
  // address line: break only after a slash
  projects = projects.replace(/(<span class="link">)([^<]*)(<\/span>)/g, (_, a, b, c) => a + b.replace(/\//g, "/<wbr>") + c);
  return { s, i0, i1, j0, j1, p0, p1, piece, piece2, projRaw: s.slice(p0, p1), kits, cases, projects };
}

export function asideHtml(pieces, page) {
  let { kits, cases } = pieces;
  if (page.skill) {
    for (const [, kid, body] of kits.matchAll(/id="kit-([a-z]+)"[^>]*>([\s\S]*?)(?=<div class="kit-panel"|$)/g)) {
      if (body.includes(`data-skill="${page.skill}"`)) kits = kits.replace(`data-kit="${kid}" aria-expanded`, `data-kit="${kid}" data-here="1" aria-expanded`);
    }
    kits = kits.replaceAll(`class="kit-member" data-skill="${page.skill}"`, `class="kit-member is-here" data-skill="${page.skill}"`);
  }
  if (page.caseSlug) {
    cases = cases.replace(`class="skill-head case-link" href="case-files/${page.caseSlug}/"`, `class="skill-head case-link is-here" aria-current="page" href="case-files/${page.caseSlug}/"`);
  }
  return `
      <aside class="side side-a" aria-label="Toolkits, cases and projects">
        <section class="side-sec" aria-labelledby="sh-kits">
          <h3 class="side-h" id="sh-kits">Toolkits</h3>
          ${kits}
        </section>
        <section class="side-sec" aria-labelledby="sh-cases">
          <h3 class="side-h" id="sh-cases">Cases</h3>
          <div class="side-cases" id="cases">${cases}</div>
        </section>
        <section class="side-sec" aria-labelledby="sh-projects">
          <h3 class="side-h" id="sh-projects">Projects</h3>
          <div id="projects">${pieces.projects}</div>
        </section>
      </aside>`;
}

// the homepage keeps relative links, the other pages need root-relative ones
const absolutize = (h) =>
  h.replace(/((?:href|src)=")(?!https?:|\/|mailto:|data:|javascript:)(#?)([^"]*")/g, (_, a, hash, rest) => `${a}/${hash}${rest}`);

// the kit rules of the homepage, for pages that do not carry the homepage style sheet
export function kitCss(homeSrc) {
  const css = [...undecorate(homeSrc).matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join("\n");
  return css
    .split("\n")
    .filter((l) => /^ {0,4}(:root )?\.(kit|km-|download|pack-dl)/.test(l) || /^ {0,4}@media[^{]*\{ \.kit-/.test(l) || l.includes("@keyframes group-in"))
    .join("\n");
}

// Cases and their introduction have no view switch since 2026-12-10 (Jakob: the Sherlock/Classic toggle is parked, the code stays): they always render Classic.
const CLASSIC_ONLY_JS = '<script>window.__classic=true;document.documentElement.setAttribute("data-view","classic")</script>';
const headBlock = (extraCss, classicOnly) => block("head", `\n${classicOnly ? CLASSIC_ONLY_JS : HEAD_JS}<style id="sk">${extraCss}${CB_CSS}</style><script>if(window.__classic)document.getElementById("sk").media="not all"</script>${VIEW_CSS}\n`);

function keepSlashCommandsTogether(html) {
  // Start with the unwrapped text so rebuilding authored pages is idempotent.
  const bare = html.replace(/<span class="slash-command">(\/[a-z][a-z0-9-]*)<\/span>/g, "$1");
  const parts = /<!--[\s\S]*?-->|<(script|style|pre|textarea)\b[^>]*>[\s\S]*?<\/\1>|<code(?: class="slash-command")?>\/[a-z][a-z0-9-]*<\/code>|<(?:[^<>"']|"[^"]*"|'[^']*')+>|[^<]+/gi;
  const command = /(^|[\s("'“‘;])(\/[a-z][a-z0-9-]*)(?=$|[\s,!?;:'"’”)\]]|&(?:quot|apos|rdquo|rsquo|#34|#39);|\.(?![\w/]))/g;
  return bare.replace(parts, (part) => {
    if (part.startsWith("<code>") && part.endsWith("</code>")) return part.replace("<code>", '<code class="slash-command">');
    if (part.startsWith("<")) return part;
    return part.replace(command, '$1<span class="slash-command">$2</span>');
  });
}

// Decorates a skill page or Case File (the page's own <main> plus footer inside .layout-nav). page = { skill?, caseSlug? }
export function decoratePage(html, homeSrc, page) {
  let s = undecorate(html);
  const pieces = readPieces(homeSrc);
  // skill pages and Cases have no header: leave room above the page for the view switch
  const classicOnly = true; // the view switch is parked everywhere since 2026-12-11 (Jakob: "sherlock view soll weg erstmal"), skill pages were `!page.skill`
  const hb = headBlock(kitCss(homeSrc) + (classicOnly ? "\n" : "\n  .shell { padding-top: 3.4rem; }\n  .view-toggle { right: 1rem; }\n"), classicOnly);
  s = s.replace("</head>", () => `${hb}\n</head>`);
  if (!classicOnly) s = s.replace("<body>", () => `<body>${block("view", VIEW_BTN)}`);
  s = s.replace("<main>", () => '<main class="page-card">');
  const e = s.indexOf("</main>") + "</main>".length;
  const aside = asideHtml(pieces, page);
  s = s.slice(0, e) + block("aside", absolutize(aside) + `<script>if(window.__classic)document.currentScript.previousElementSibling.remove()</script>`) + s.slice(e);
  const b = s.lastIndexOf("</body>");
  s = s.slice(0, b) + block("js", SUB_JS) + "\n" + s.slice(b);
  return s.replace(/<main\b[\s\S]*?<\/main>/, keepSlashCommandsTogether);
}

// The homepage marks with <!--cb:head-slot--> and <!--cb:js-slot--> where the head and js blocks go. Its own styles and scripts
// after those slots (rough touch, foldable dividers, 2026-12-09) live in the source, outside the generated blocks, and keep their
// place in the cascade and the script order. Never write into a <!--cb:...--> block: the next run deletes it.
const putBefore = (s, slot, fallback, text) => (s.includes(slot) ? s.replace(slot, () => text + slot) : s.replace(fallback, () => text + fallback));

// Decorates the homepage (source of the side section). Returns the new text with LF line ends.
export function decorateHome(html) {
  const pieces = readPieces(html);
  let s = pieces.s;
  const rawPiece = s.slice(pieces.i0, pieces.i1);
  const rawPiece2 = s.slice(pieces.j0, pieces.j1);
  s = s.slice(0, pieces.j0) + "@@PIECE2@@" + s.slice(pieces.j1);
  s = s.slice(0, pieces.i0) + "@@PIECE@@" + s.slice(pieces.i1);
  let p0 = s.indexOf('<section class="card card-main proj-card"');
  p0 = s.lastIndexOf("\n", p0) + 1;
  const pu = s.indexOf('<ul class="projects pgrid">', p0);
  const p1 = s.indexOf("</section>", pu) + "</section>".length;
  const rawProj = s.slice(p0, p1);
  s = s.slice(0, p0) + "@@PROJ@@" + s.slice(p1);
  const k = s.indexOf("\n    <footer>");
  const closeLayout = s.lastIndexOf("</div>", k);
  const closeContent = s.lastIndexOf("</div>", closeLayout - 1);
  const end = closeContent + "</div>".length;
  s = s.slice(0, end) + "@@ASIDE@@" + s.slice(end);
  const asideB = block("aside", asideHtml(pieces, {}) + `<script>if(window.__classic)document.currentScript.previousElementSibling.remove()</script>`);
  s = s.replace("@@ASIDE@@", () => asideB);
  s = s.replace("@@PIECE@@", () => classicSlot("piece", rawPiece)).replace("@@PIECE2@@", () => classicSlot("piece2", rawPiece2)).replace("@@PROJ@@", () => classicSlot("proj", rawProj));
  const hb = headBlock("\n", true); // always Classic, no view switch (parked 2026-12-11)
  s = putBefore(s, "<!--cb:head-slot-->", "</head>", `${hb}\n`);
  s = putBefore(s, "<!--cb:js-slot-->", "</body>", `${block("js", SIDE_JS)}\n`);
  return s;
}
