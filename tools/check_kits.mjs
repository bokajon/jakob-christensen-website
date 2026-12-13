#!/usr/bin/env node
// Fails when a skill card on the homepage is in no Toolkit (kit-member list) and is not on the exempt list,
// or when a kit ZIP lacks a skill that its Toolkit lists. Jakob, 2026-12-07: every new skill is sorted into the
// Toolkit it fits when it is published, without asking. Skills that fit no Toolkit go on EXEMPT, with the reason.
// Usage: node tools/check_kits.mjs
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { inflateRawSync } from 'node:zlib';

const root = join(import.meta.dirname, '..');
const home = readFileSync(join(root, 'public', 'index.html'), 'utf8');
const EXEMPT = { 'cleanup-crew': 'is itself a bundle of the Cleaners', 'attic': 'inside /cleanup-crew, which Clear Desk lists (Jakob, 2026-12-07)', 'tidy-sessions': 'inside /cleanup-crew, which Clear Desk lists (Jakob, 2026-12-07)', 'tidy-worktrees': 'inside /cleanup-crew, which Clear Desk lists (Jakob, 2026-12-07)', 'unrobot': 'WIP, greyed out and out of all Toolkits (Jakob, 2026-12-09)', 'sweep': 'WIP, greyed out and out of all Toolkits (Jakob, 2026-12-09)' };

const cards = [...home.matchAll(/<details id="s-([a-z0-9-]+)"[ >]/g)].map((m) => m[1]);
const kits = new Map();
const fails = [];
let linkCount = 0;
for (const m of home.matchAll(/<div class="kit-panel" id="kit-([a-z0-9-]+)"[\s\S]*?<ul class="kit-members">([\s\S]*?)<\/ul>/g)) {
  const members = [...m[2].matchAll(/<([^>]+)data-skill="([a-z0-9-]+)"([^>]*)>/g)];
  const skills = members.map((member) => member[2]);
  if (kits.has(m[1]) && kits.get(m[1]).join(' ') !== skills.join(' ')) {
    fails.push('kit ' + m[1] + ': homepage variants list different skills');
  }
  kits.set(m[1], skills);
  for (const [, tag, skill, attributes] of members) {
    const href = attributes.match(/\shref="([^"]+)"/)?.[1];
    if (!tag.startsWith('a ') || href !== '/skills/' + skill + '/' ||
        !existsSync(join(root, 'public', 'skills', skill, 'index.html'))) {
      fails.push('kit ' + m[1] + ': /' + skill + ' must link to its skill page');
    }
    linkCount++;
  }
}
const inKit = new Set([...kits.values()].flat());
for (const c of new Set(cards)) if (!inKit.has(c) && !EXEMPT[c]) fails.push(`/${c} is in no Toolkit: add it to the one it fits (or to EXEMPT with a reason)`);
const names = (zip) => {
  const buf = readFileSync(zip);
  let e = buf.length - 22;
  while (e >= 0 && buf.readUInt32LE(e) !== 0x06054b50) e--;
  const n = buf.readUInt16LE(e + 10);
  let p = buf.readUInt32LE(e + 16);
  const out = new Set();
  for (let i = 0; i < n; i++) {
    const len = buf.readUInt16LE(p + 28);
    out.add(buf.toString('utf8', p + 46, p + 46 + len).split('/')[0]);
    p += 46 + len + buf.readUInt16LE(p + 30) + buf.readUInt16LE(p + 32);
  }
  return out;
};
const zips = new Set(readdirSync(join(root, 'public', 'agent-skills')).filter((f) => f.startsWith('kit-') && f.endsWith('.zip')));
for (const [id, members] of kits) {
  const z = home.match(new RegExp('id="kit-' + id + '"[\\s\\S]*?href="agent-skills/(kit-[a-z0-9-]+\\.zip)"'));
  if (!z || !zips.has(z[1])) { fails.push(`kit ${id}: ZIP not found`); continue; }
  const have = names(join(root, 'public', 'agent-skills', z[1]));
  for (const s of members) if (!have.has(s)) fails.push(`${z[1]} lacks /${s}`);
}
// The "Toolkit ZIP · N" button count must equal the number of skills (top folders) in that kit ZIP.
for (const m of home.matchAll(/href="agent-skills\/(kit-[a-z0-9-]+\.zip)"[^\n]*?Toolkit ZIP · (\d+)/g)) {
  if (!zips.has(m[1])) continue;
  const n = names(join(root, 'public', 'agent-skills', m[1])).size;
  if (n !== Number(m[2])) fails.push(`${m[1]}: button says "Toolkit ZIP · ${m[2]}" but the ZIP holds ${n} skills`);
}
if (fails.length) { console.log(fails.join('\n')); console.log(`FAILED: ${fails.length} Toolkit problem(s)`); process.exit(1); }
console.log(`OK: ${new Set(cards).size} skills, ${kits.size} Toolkits, all sorted and zipped, ${linkCount} skill page links checked`);
