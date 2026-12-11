// One-off: puts mockup part 06 onto the real Case #006 page (replaces tldr by the short finding box).
import { readFileSync, writeFileSync } from 'node:fs';
import { applyEdits } from '../mockups-2026-12-11/lib.mjs';
import p from '../mockups-2026-12-11/parts/p06-readability.mjs';
const f = 'public/case-files/choose-the-smaller-model-first/index.html';
const raw = readFileSync(f, 'utf8'); const crlf = raw.includes('\r\n');
let h = raw.replace(/\r\n/g, '\n');
const edits = p.edits.map(e => ({ ...e }));
// the box replaces the tldr: put the box edit in place of the tldr paragraph
edits[0] = { find: /<p class="tldr">[^\n]*<\/p>/, replace: edits[0].before.replace(/\n\s*$/, '') };
h = applyEdits(h, edits, '006');
h = h.replace('</head>', `<style id="sf-box">${p.css}</style>\n</head>`);
writeFileSync(f, crlf ? h.replace(/\n/g, '\r\n') : h);
