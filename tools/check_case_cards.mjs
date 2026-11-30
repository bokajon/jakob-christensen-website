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
  return groups.map((g) => {
    const esc = g.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace("'", "(?:'|&#39;|&rsquo;|’)");
    const m = html.match(new RegExp(`<h2[^>]*>${esc}</h2>(?:(?!<h2)[\\s\\S])*?<ol[^>]*>([\\s\\S]*?)</ol>`));
    return m ? (m[1].match(/<li/g) || []).length : (g === groups[1] ? 0 : null);
  });
}

function mdCounts(md) {
  return groups.map((g) => {
    const m = md.match(new RegExp(`^## ${g.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$([\\s\\S]*?)(?=^#{1,3} |$(?![\\s\\S]))`, "m"));
    return m ? (m[1].match(/^(?:- |\d+\. )/gm) || []).length : (g === groups[1] ? 0 : null);
  });
}

const cards = [...home.matchAll(/<a class="skill-head case-link" href="case-files\/([^/"]+)\/">((?:(?!<\/li>)[\s\S])*?)(?=<\/li>)/g)].map(([, slug, block]) => [null, slug, (() => { const m = block.match(/<span class="skill-sum">(\d+) Rules(?: \+ (\d+) Habits)?/); return m ? String(Number(m[1]) + Number(m[2] || 0)) : undefined; })()]);
if (cards.length === 0) fail("no Case File card found in public/index.html");

for (const [, slug, n] of cards) {
  if (!n) { console.log(`SKIP: ${slug} (card line names no rule count, not checked)`); continue; }
  const total = Number(n);
  const page = join(pub, "case-files", slug, "index.html");
  const h = existsSync(page) ? htmlCounts(readFileSync(page, "utf8")) : null;
  if (!h || h.includes(null)) fail(`${slug}: guide page has no Rules section with both groups`);
  else if (h[0] + h[1] !== total) fail(`${slug}: card says ${total} rules, guide page has ${h[0]} + ${h[1]}`);

  const mdFile = join(pub, "case-files", `${slug}.md`);
  if (existsSync(mdFile)) {
    const m = mdCounts(readFileSync(mdFile, "utf8"));
    if (m.includes(null)) fail(`${slug}: MD download has no Rules section with both groups`);
    else if (m[0] + m[1] !== total) fail(`${slug}: card says ${total} rules, MD download has ${m[0]} + ${m[1]}`);
  }
  if (!errors) console.log(`OK: ${slug} ${total} rules`);
}
process.exit(errors ? 1 : 0);
