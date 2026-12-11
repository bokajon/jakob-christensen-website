// Combination A: Case #006 with evidence labels, short finding and statement chart titles.
import { build } from './lib.mjs';
import p01 from './parts/p01-evidence-tags.mjs';
import p06 from './parts/p06-readability.mjs';
const levels = { tested: ['Tested', 'ev-tested'], observed: ['Observed', 'ev-observed'], design: ['By design', 'ev-design'], pref: ['My preference', 'ev-pref'] };
const pill = k => `\n <p class="ev-row"><span class="ev-pill ${levels[k][1]}">${levels[k][0]}</span></p>`;
const rows = [
  ['Give a helper agent the smaller model when a test decides whether it worked', 'tested'],
  ['Rerun a job on the larger model after the smaller one failed its test', 'tested'],
  ['Compare models by what a finished job costs, not by the price per token', 'observed'],
  ['Test a model on a few of your own old jobs before you trust a before and after', 'pref'],
];
const legend = p01.edits.find(e => String(e.find).startsWith('Paste into'));
const ev = { name: 'p01-on-case-006', css: p01.css, edits: [...rows.map(([t, k]) => ({ find: `<h3 class="t">${t}</h3>`, after: pill(k) })), legend], script: p01.script };
build({ id: '10', out: '10-combo-case.html', base: 'case-files/choose-the-smaller-model-first/index.html', title: 'Combination A: evidence labels + short finding + statement chart titles on Case #006', parts: [p06, ev] });
