// Combination C: the entry route: Start here (problems) plus the believed-vs-measured table on the case list page.
import { build } from './lib.mjs';
import p03 from './parts/p03-start-here.mjs';
import p02 from './parts/p02-believed-vs-measured.mjs';
build({ id: '12', out: '12-combo-start.html', base: 'case-files/index.html', title: 'Combination C: Start here + what I believed vs. what I measured', parts: [p03, p02] });
