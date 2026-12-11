// Fails when the data-skills of a Case link on the homepage (used for the hover highlight of the role groups)
// differ from the skills of that Case in CASES of build_skill_pages.mjs.
import { readFileSync } from "node:fs";
const root = new URL("..", import.meta.url);
const build = readFileSync(new URL("tools/build_skill_pages.mjs", root), "utf8");
const html = readFileSync(new URL("public/index.html", root), "utf8");
const want = {};
for (const m of build.matchAll(/slug: "([^"]+)".*?skills: \[([^\]]*)\]/g)) {
  want[m[1]] = [...m[2].matchAll(/"([^"]+)"/g)].map((x) => x[1]).sort().join(" ");
}
let bad = 0, seen = 0;
for (const m of html.matchAll(/<a class="skill-head case-link" href="case-files\/([a-z0-9-]+)\/"([^>]*)>/g)) {
  seen++;
  const got = ((m[2].match(/data-skills="([^"]*)"/) || [])[1] || "").split(" ").filter(Boolean).sort().join(" ");
  if (want[m[1]] === undefined) continue;
  if (got !== want[m[1]]) { bad++; console.error(`${m[1]}: data-skills "${got}" but CASES has "${want[m[1]]}"`); }
}
for (const [slug, skills] of Object.entries(want)) {
  let page;
  try { page = readFileSync(new URL(`public/case-files/${slug}/index.html`, root), "utf8"); } catch { bad++; console.error(`${slug}: no Case page`); continue; }
  const line = (page.match(/<p class="skills">.*/) || [""])[0];
  const onPage = [...line.matchAll(/\/skills\/([a-z0-9-]+)\//g)].map((x) => x[1]).sort().join(" ");
  if (onPage !== skills) { bad++; console.error(`${slug}: CASES has "${skills}" but the page's Relevant skills are "${onPage}"`); }
}
if (!seen) { console.error("no case links found"); process.exit(1); }
if (bad) process.exit(1);
console.log(`check_case_hover: ${seen} case links match CASES`);
