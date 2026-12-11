// Prints the results table: solved runs and cost per finished job for each setup. Usage: node report.mjs [results.csv]
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const file = process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), 'results.csv')
const rows = fs.readFileSync(file, 'utf8').trim().split('\n').slice(1).filter(Boolean).map(l => l.split(','))
const by = {}
for (const [job, setup, , solved, cost, seconds] of rows) {
  const s = (by[setup] ||= { runs: 0, solved: 0, cost: 0, seconds: 0 })
  s.runs++; s.solved += Number(solved); s.cost += Number(cost); s.seconds += Number(seconds)
}
console.log('| Setup | Solved runs | Cost per finished job (USD, list price) | Seconds per run |')
console.log('|---|---|---|---|')
for (const [name, s] of Object.entries(by)) {
  const per = s.solved ? (s.cost / s.solved).toFixed(2) : 'none solved'
  console.log(`| ${name} | ${s.solved} of ${s.runs} | ${per} | ${Math.round(s.seconds / s.runs)} |`)
}
console.log('\nCost per finished job = all costs of the setup (failed runs included) divided by its solved runs.')
