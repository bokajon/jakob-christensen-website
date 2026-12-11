// Combination B: a skill page (/fresh) with fact sheet and a Measured block (placeholder numbers).
import { build } from './lib.mjs';
import p04 from './parts/p04-factsheet.mjs';
import p05 from './parts/p05-measured.mjs';
let block = p05.edits[0].after
  .replace('Placeholder: the same 20 tasks, each with one claim to check, run once without the skill and once with it. Blind readers then judged each answer without knowing which run it came from.', 'Placeholder: the same 20 long sessions, each continued once without the skill and once with it. Blind readers then judged how much the next session knew.')
  .replace('Claims stated as fact without a measurement (of 20)', 'Open items lost in the handoff (of 20)')
  .replace('Claims marked "not checked" correctly (of 20)', 'Sessions that continued without a question (of 20)')
  .replace('<a href="/skills/blindfold/">', '<a href="/skills/blindfold/">');
const m = { name: 'p05-on-fresh', css: p05.css, edits: [{ find: '<h2 id="install">Install</h2>', before: block + '\n    ' }] };
build({ id: '11', out: '11-combo-skill.html', base: 'skills/fresh/index.html', title: 'Combination B: fact sheet + measured block (placeholder numbers) on a skill page', parts: [p04, m] });
