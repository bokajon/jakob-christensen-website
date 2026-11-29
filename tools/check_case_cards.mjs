// Checks that every Case File card on the start page names the same rule
// counts as its guide (HTML page and MD download). Run: node tools/check_case_cards.mjs
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const pub = join(dirname(fileURLToPath(import.meta.url)), "..", "public");
const home = readFileSync(join(pub, "index.html"), "utf8");
const groups = ["Rules for your agent (paste into CLAUDE.md or AGENTS.md)", "Habits for you (an agent cannot do these)"];
let errors = 0;
const fail = (msg) => { console.error("FAIL: " + msg); errors++; };

function htmlCounts(html) {
  const rules = html.match(/<h2[^>]*>Rules<\/h2>([\s\S]*?)(?=<h2|$)/);
  if (!rules) return null;
  return groups.map((g) => {
    const esc = g.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace("'", "(?:'|&#39;|&rsquo;|’)");
    const m = rules[1].match(new RegExp(`<h3[^>]*>${esc}</h3>([\\s\\S]*?)(?=<h3|$)`));
    return m ? (m[1].match(/<li/g) || []).length : null;
  });
}

function mdCounts(md) {
  return groups.map((g) => {
    const m = md.match(new RegExp(`^### ${g.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$([\\s\\S]*?)(?=^#{1,3} |$(?![\\s\\S]))`, "m"));
    return m ? (m[1].match(/^(?:- |\d+\. )/gm) || []).length : null;
  });
}

const cards = [...home.matchAll(/<p class="skill-desc">([\s\S]*?)<\/p>\s*<p class="skill-desc skill-more"><a href="case-files\/([^/"]+)\/"/g)];
if (cards.length === 0) fail("no Case File card found in public/index.html");

for (const [, desc, slug] of cards) {
  const text = desc.replace(/<[^>]+>/g, "");
  const claim = text.match(/(\d+) rules, (\d+) for your agent's rule file and (\d+) for you/);
  if (!claim) { fail(`${slug}: card names no "N rules, A for your agent's rule file and B for you"`); continue; }
  const [total, agent, you] = claim.slice(1).map(Number);
  if (agent + you !== total) fail(`${slug}: card says ${total} rules but ${agent} + ${you} = ${agent + you}`);

  const page = join(pub, "case-files", slug, "index.html");
  const h = existsSync(page) ? htmlCounts(readFileSync(page, "utf8")) : null;
  if (!h || h.includes(null)) fail(`${slug}: guide page has no Rules section with both groups`);
  else if (h[0] !== agent || h[1] !== you) fail(`${slug}: card says ${agent} + ${you}, guide page has ${h[0]} + ${h[1]}`);

  const mdFile = join(pub, "case-files", `${slug}.md`);
  if (existsSync(mdFile)) {
    const m = mdCounts(readFileSync(mdFile, "utf8"));
    if (m.includes(null)) fail(`${slug}: MD download has no Rules section with both groups`);
    else if (m[0] !== agent || m[1] !== you) fail(`${slug}: card says ${agent} + ${you}, MD download has ${m[0]} + ${m[1]}`);
  }
  if (!errors) console.log(`OK: ${slug} ${agent} + ${you} = ${total} rules`);
}
process.exit(errors ? 1 : 0);
