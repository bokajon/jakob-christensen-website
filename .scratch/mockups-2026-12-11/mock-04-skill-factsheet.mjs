import { build } from './lib.mjs';
import p from './parts/p04-factsheet.mjs';
build({ id: '04', out: '04-skill-factsheet.html', base: 'skills/fresh/index.html', title: 'Skill page with a fact sheet', parts: [p] });
