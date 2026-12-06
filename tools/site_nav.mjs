// The right-hand navigation and the card width of the homepage, taken from public/index.html so that the
// skill pages and the four Case Files cannot drift away from it (Jakob, 2026-12-07: separate pages, but "konsistente
// sidebar rechts" and "konsistente breite ... nur lieber die der startpage"). Pages keep their own look.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const home = fs.readFileSync(path.join(root, "public", "index.html"), "utf8").replace(/\r\n/g, "\n");

const navHtml = (home.match(/<nav class="gnav"[\s\S]*?<\/nav>/) || [""])[0];
const rules = [...home.matchAll(/^ {2}(\.layout-nav[^\n]*|\.gnav[^\n]*|\.gn-[^\n]*)$/gm)].map((x) => "  " + x[1]);
const media = (home.match(/ {2}@media \(max-width: 60rem\) \{\n( {4}\.layout-nav[^\n]*\n| {4}\.gnav[^\n]*\n)+/) || [""])[0] + "  }";
if (!navHtml || rules.length < 15 || !media.includes(".gnav")) throw new Error("site_nav: could not read the navigation from public/index.html");

// Page-specific glue: the page's own <main> becomes the card cell, no cap of its own, same grid as the homepage.
const glue = `  .shell { margin: 0 auto; max-width: 83rem; padding: 0 1rem; }
  .layout-nav > main, .layout-nav > footer { max-width: none; margin-left: 0; margin-right: 0; }
  :root { --border-strong: #423e3b; --f-names: ui-monospace, "Cascadia Mono", Consolas, monospace; --f-body: system-ui, -apple-system, "Segoe UI", sans-serif; }
  @media (max-width: 60rem) { .layout-nav > main, .layout-nav > footer { padding-left: 0; padding-right: 0; } }
  @media (max-width: 30rem) { .shell { padding-inline: 0.75rem; } }
  html { scroll-behavior: smooth; }
  @media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } .gnav .gn-group > ul { transition: none; } }`;

export const navCss = [...rules, media, glue].join("\n");

// current: { skill: "fresh" } or { caseSlug: "a-study-in-tokens" }
export function navFor(current) {
  let h = navHtml.replace(/ data-(?:jump|spy)(?:="[^"]*")?/g, "").replace(/ data-kit="[^"]*"/g, "");
  h = h.replace(/href="#s-([a-z0-9-]+)"/g, (_, s) => `href="/skills/${s}/"`);
  h = h.replace(/href="(case-files\/[a-z0-9-]+\/)"/g, 'href="/$1"');
  h = h.replace(/href="#([^"]+)"/g, 'href="/#$1"');
  const here = current.skill ? `/skills/${current.skill}/` : `/case-files/${current.caseSlug}/`;
  // the group that holds the current page starts open, and the page's own link is marked
  const parts = h.split('<div class="gn-group">');
  const link = `href="${here}"`;
  const i = parts.findIndex((p, k) => k > 0 && p.includes(link));
  if (i < 0) throw new Error("site_nav: " + here + " is not in the homepage navigation");
  parts[i] = parts[i].replace('<a class="gn-head"', '<a class="gn-head is-open"');
  parts[i] = parts[i].replace(`class="gn-text" ${link}`, `class="gn-text is-here" ${link} aria-current="page"`);
  if (!parts[i].includes("is-here")) parts[i] = parts[i].replace(link, `${link} class="is-here" aria-current="page"`);
  return parts.join('<div class="gn-group">');
}

export const navJs = `<script>
(function () {
  var heads = [].slice.call(document.querySelectorAll(".gnav a.gn-head"));
  heads.forEach(function (h) {
    h.addEventListener("click", function (e) {
      e.preventDefault();
      heads.forEach(function (o) { o.classList.toggle("is-open", o === h); });
    });
  });
})();
</script>`;
