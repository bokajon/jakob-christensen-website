import { build } from './lib.mjs';
import p from './parts/p02-believed-vs-measured.mjs';
build({ id: '02', out: '02-believed-vs-measured.html', base: 'case-files/index.html', title: 'What I believed vs. what I measured', parts: [p] });
