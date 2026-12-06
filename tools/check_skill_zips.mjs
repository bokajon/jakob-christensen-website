#!/usr/bin/env node
// Fails when a SKILL.md inside a published skill ZIP differs from the folder copy
// public/agent-skills/<skill>/SKILL.md (compared after CRLF -> LF).
// Usage: node tools/check_skill_zips.mjs
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { inflateRawSync } from 'node:zlib';

const dir = join(import.meta.dirname, '..', 'public', 'agent-skills');
const lf = (b) => b.toString('utf8').replace(/\r\n/g, '\n');

function entries(buf) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('no end-of-central-directory record');
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const out = [];
  for (let n = 0; n < count; n++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error('bad central directory');
    const method = buf.readUInt16LE(p + 10);
    const csize = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28);
    const extraLen = buf.readUInt16LE(p + 30);
    const commentLen = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nameLen);
    const dataStart = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const raw = buf.subarray(dataStart, dataStart + csize);
    out.push({ name, data: () => (method === 0 ? raw : inflateRawSync(raw)) });
    p += 46 + nameLen + extraLen + commentLen;
  }
  return out;
}

const stale = [];
let checked = 0;
const zips = readdirSync(dir).filter((f) => f.endsWith('.zip')).sort();
for (const z of zips) {
  for (const e of entries(readFileSync(join(dir, z)))) {
    const m = e.name.replaceAll(String.fromCharCode(92), '/').match(/(?:^|\/)([^/]+)\/SKILL\.md$/);
    if (!m) continue;
    checked++;
    const ref = join(dir, m[1], 'SKILL.md');
    if (!existsSync(ref)) { stale.push(`${z}: ${e.name} (no folder copy public/agent-skills/${m[1]}/SKILL.md)`); continue; }
    if (lf(e.data()) !== lf(readFileSync(ref))) stale.push(`${z}: ${e.name} differs from public/agent-skills/${m[1]}/SKILL.md`);
  }
}
if (stale.length) {
  console.error(`FAILED: ${stale.length} stale SKILL.md entr${stale.length === 1 ? 'y' : 'ies'} in ZIPs:\n- ` + stale.join('\n- '));
  process.exit(1);
}
console.log(`OK: ${checked} SKILL.md entries in ${zips.length} ZIPs equal their folder copies`);
