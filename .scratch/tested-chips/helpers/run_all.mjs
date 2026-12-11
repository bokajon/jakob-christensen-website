// usage: node run_all.mjs <outdir> <reps> [qids...]   runs both groups of a question in parallel, alternating who is started first
import { spawn } from 'node:child_process'; import fs from 'node:fs';
const [outdir, reps, ...qs] = process.argv.slice(2); fs.mkdirSync(outdir, { recursive: true });
const run = (q, g, r) => new Promise(res => spawn('node', ['D:/Temp/tested-chips/helpers/run_one.mjs', q, g, String(r), outdir], { stdio: 'inherit' }).on('close', res));
for (let r = 1; r <= +reps; r++) for (const q of qs) {
  const rate = () => fs.readdirSync(outdir).filter(f => f.startsWith(`${q}_`) && f.endsWith(`_${r}.json`)).some(f => /usage_limit_reached/.test(fs.readFileSync(`${outdir}/${f}`, 'utf8')));
  await Promise.all([run(q, 'none', r), run(q, 'rules', r)]);
  if (rate()) { console.log('RATE LIMIT at', q, r); for (const f of fs.readdirSync(outdir)) if (/usage_limit_reached/.test(fs.readFileSync(`${outdir}/${f}`, 'utf8'))) fs.unlinkSync(`${outdir}/${f}`); process.exit(3); }
}
