// Checks that every Case File card on the start page names the same rule and
// habit counts as its guide (HTML page and MD download), that every rule and habit has a "Why:" line
// and that no case page says "my session". Run: node tools/check_case_cards.mjs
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

const cards = [...home.matchAll(/<a class="skill-head case-link" href="case-files\/([^/"]+)\/">((?:(?!<\/li>)[\s\S])*?)(?=<\/li>)/g)].map(([, slug, block]) => [null, slug, (() => { const m = block.match(/<span class="skill-sum">(\d+) Rules(?: \+ (\d+) Habits)?/); return m ? [Number(m[1]), Number(m[2] || 0)] : undefined; })()]);
if (cards.length === 0) fail("no Case File card found in public/index.html");

// The card names rules and habits separately ("6 Rules + 3 Habits"); each group must match on its own.
for (const [, slug, n] of cards) {
  if (!n) { console.log(`SKIP: ${slug} (card line names no rule count, not checked)`); continue; }
  const [rules, habits] = n;
  const total = rules + habits;
  const label = habits ? `${rules} Rules + ${habits} Habits` : `${rules} Rules`;
  const page = join(pub, "case-files", slug, "index.html");
  const h = existsSync(page) ? htmlCounts(readFileSync(page, "utf8")) : null;
  if (!h || h.includes(null)) fail(`${slug}: guide page has no Rules section with both groups`);
  else if (h[0] !== rules || h[1] !== habits) fail(`${slug}: card says ${label}, guide page has ${h[0]} rules + ${h[1]} habits`);

  const mdFile = join(pub, "case-files", `${slug}.md`);
  if (existsSync(mdFile)) {
    const m = mdCounts(readFileSync(mdFile, "utf8"));
    if (m.includes(null)) fail(`${slug}: MD download has no Rules section with both groups`);
    else if (m[0] !== rules || m[1] !== habits) fail(`${slug}: card says ${label}, MD download has ${m[0]} rules + ${m[1]} habits`);
  }
  if (!errors) console.log(`OK: ${slug} ${label}`);
}
// Every rule and habit carries a "Why:" line; case numbers never come from "my session".
const oneSession = /\bmy session\b/i;
// Every rule and habit also says whether its effect was measured (2026-12-08, reader critique that the cases measure the
// problem but not whether a rule fixes it). Cases whose session has not marked them yet are listed here.
const EFFECT_EXEMPT = new Set(["keep-your-rules-file-short", "stop-correcting-your-agent-twice"]); // #010 and #011: remove once marked
const effectHtml = /<p class="eff"><b>(?:Effect measured:|Only the problem measured)/;
const effectMd = /^\s*(?:Effect measured:|Only the problem measured)/m;
for (const [, slug] of cards) {
  const page = join(pub, "case-files", slug, "index.html");
  const mdFile = join(pub, "case-files", `${slug}.md`);
  if (existsSync(page)) {
    const html = readFileSync(page, "utf8");
    for (const [, body] of html.matchAll(/<ol class="rules"[^>]*>([\s\S]*?)<\/ol>/g)) {
      const bare = (body.match(/<li[\s\S]*?<\/li>/g) || []).filter((li) => !/class="why"/.test(li)).length;
      if (bare) fail(`${slug}: ${bare} rule or habit in the guide page has no "Why:" line`);
      const unmarked = EFFECT_EXEMPT.has(slug) ? 0 : (body.match(/<li[\s\S]*?<\/li>/g) || []).filter((li) => !effectHtml.test(li)).length;
      if (unmarked) fail(`${slug}: ${unmarked} rule or habit in the guide page has no "Effect measured:" or "Only the problem measured" line`);
    }
    if (oneSession.test(html)) fail(`${slug}: guide page says "my session" (case numbers describe all sessions)`);
  }
  if (existsSync(mdFile)) {
    const md = readFileSync(mdFile, "utf8");
    for (const g of groups) {
      const m = md.match(new RegExp(`^## ${g.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$([\\s\\S]*?)(?=^#{1,3} |$(?![\\s\\S]))`, "m"));
      if (!m) continue;
      const items = m[1].split(/^(?=\d+\. )/m).filter((s) => /^\d+\. /.test(s));
      const bare = items.filter((s) => !/^\s*Why:/m.test(s)).length;
      if (bare) fail(`${slug}: ${bare} rule or habit in the MD download has no "Why:" line`);
      const unmarkedMd = EFFECT_EXEMPT.has(slug) ? 0 : items.filter((s) => !effectMd.test(s)).length;
      if (unmarkedMd) fail(`${slug}: ${unmarkedMd} rule or habit in the MD download has no "Effect measured:" or "Only the problem measured" line`);
    }
    if (oneSession.test(md)) fail(`${slug}: MD download says "my session" (case numbers describe all sessions)`);
  }
}
// A token count of rules is worked out from characters (divided by four) and is an estimate, so in the visible
// text it keeps its "about" (Jakob, 2026-12-06). Collapsed chapters and the MD part from
// "Claims checked" on are method text and may state it without.
const estimate = (slug, where, text) => {
  for (const s of text.replace(/\s+/g, " ").split(/(?<=[.!?:])\s+/)) {
    if (!/characters|\brules?\b/i.test(s)) continue;
    for (const m of s.matchAll(/(\S+)\s+(\d[\d,.]*k?)\s+tokens/gi)) {
      if (!/^\W*(about|roughly|around)$/i.test(m[1])) fail(`${slug}: ${where} gives "${m[2]} tokens" (characters divided by four) without "about": ${s.slice(0, 120)}`);
    }
  }
};
for (const [, slug] of cards) {
  const page = join(pub, "case-files", slug, "index.html");
  const mdFile = join(pub, "case-files", `${slug}.md`);
  if (existsSync(page)) {
    const body = readFileSync(page, "utf8").replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<details[\s\S]*?<\/details>|<pre[\s\S]*?<\/pre>/g, " ");
    estimate(slug, "guide page", body.replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/g, " "));
  }
  if (existsSync(mdFile)) estimate(slug, "MD download", readFileSync(mdFile, "utf8").split(/^## (?:Claims checked|How the numbers were measured)\s*$/m)[0]);
}
for (const slug of EFFECT_EXEMPT) console.log(`NOTE: ${slug} is exempt from the effect-mark check until its session marks it`);
if (!errors) console.log("OK: every rule has a Why line, no case speaks of one session, token estimates keep about");
process.exit(errors ? 1 : 0);
