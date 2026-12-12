// Fails when a link to another site (http or https) on a published page opens in the same tab: every external link carries target="_blank",
// and so does every "Open mail app" (mailto) link. Why: Jakob, 2026-12-12, "sollte seite in neuem tab öffnen, wie alle externen links auf der website (auch open mailprogram)";
// a pass that day found 107 such links on Case Files (76), the legal page (2) and skill pages (29).
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
const root = new URL("../public/", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const skip = new Set(["niagara-workshop", "art", "little-lights", "tinkerlodge"]); // build output of other repos or ignored folders
const fails = [];
(function walk(dir) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) { if (!skip.has(e)) walk(p); continue; }
    if (!e.endsWith(".html")) continue;
    const s = readFileSync(p, "utf8");
    for (const m of s.matchAll(/<a\s[^>]*>(?:Open mail app<\/a>)?/g)) {
      const tag = m[0];
      const ext = /\bhref="https?:\/\//.test(tag) || /Open mail app<\/a>$/.test(tag);
      if (ext && !/\btarget="_blank"/.test(tag)) fails.push(p.slice(root.length) + ": " + tag.slice(0, 120));
    }
  }
})(root);
if (fails.length) { console.error(fails.length + " external link(s) open in the same tab:\n" + fails.slice(0, 30).join("\n")); process.exit(1); }
console.log("ok: every external link and every Open mail app link opens a new tab");
