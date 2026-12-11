import { build } from './lib.mjs';
import p from './parts/p05-measured.mjs';
build({ id: '05', out: '05-skill-measured.html', base: 'skills/lie-detector/index.html', title: 'Skill page with a measured block (placeholder numbers)', parts: [p] });
