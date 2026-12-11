// node .scratch/mockups-2026-12-11/build.mjs [mock-01 ...]   builds every mock-*.mjs (or the named ones) into this folder
import { readdirSync } from 'node:fs';
import { here } from './lib.mjs';
const want = process.argv.slice(2);
for (const f of readdirSync(here).filter(f => /^mock-.*\.mjs$/.test(f)).sort()) {
  if (want.length && !want.some(w => f.startsWith(w))) continue;
  await import('file:///' + here + '/' + f);
}
