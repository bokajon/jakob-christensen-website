// One-off: puts the "Reproduce it on your repo" block (part 08) onto Case #006 before "Rules for your agent".
import { readFileSync, writeFileSync } from 'node:fs';
import p from '../mockups-2026-12-11/parts/p08-repro-kit.mjs';
const f = 'public/case-files/choose-the-smaller-model-first/index.html';
const raw = readFileSync(f, 'utf8'); const crlf = raw.includes('\r\n');
let h = raw.replace(/\r\n/g, '\n');
const e = p.edits[0];
if (!h.includes(e.find)) throw new Error('anchor missing');
h = h.replace(e.find, e.before + e.find);
h = h.replace('</head>', `<style id="kit-box">${p.css}</style>\n</head>`);
writeFileSync(f, crlf ? h.replace(/\n/g, '\r\n') : h);
