// Counts how often an agent wrote or edited one file (for example your global rules file)
// in your own Claude Code session files, and on which days.
//
// Usage:  node count-rule-file-edits.mjs <path to the file> [--until <date or time in UTC>] [--dir <projects folder>] [--list]
// Example: node count-rule-file-edits.mjs <path to your rules file> --until 2026-12-07
// --until counts only edits up to that moment (a date means the end of that day), so you can
// repeat a count you made earlier. Without it every edit up to now is counted.
// Needs Node 18 or later. No dependencies. Reads <projects folder>/**/*.jsonl (default: the projects folder of Claude Code in your home folder)
// and changes nothing. Without --list it prints the totals and a count per month.
//
// What counts: a tool call named Edit, MultiEdit or Write whose file path is the file you name,
// counted once per tool call id even when a session file repeats it. Edits made outside Claude Code,
// by a script, or by hand are not seen, and neither are sessions whose files were already deleted.

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import readline from 'node:readline'

const args = process.argv.slice(2)
const arg = (name, fallback) => {
  const i = args.indexOf(name)
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback
}
const target = args.find((a, i) => !a.startsWith('-') && args[i - 1] !== '--dir' && args[i - 1] !== '--until')
if (!target || args.includes('--help') || args.includes('-h')) {
  console.log('Usage: node count-rule-file-edits.mjs <path to the file> [--until <date or time in UTC>] [--dir <projects folder>] [--list]')
  process.exit(target ? 0 : 1)
}
const UNTIL_ARG = arg('--until', '')
// a bare date means the end of that day, a longer value is read as a time in UTC
const UNTIL = !UNTIL_ARG ? '' : UNTIL_ARG.length <= 10 ? new Date(Date.parse(UNTIL_ARG + 'T00:00:00Z') + 86400000).toISOString() : new Date(UNTIL_ARG).toISOString()
if (UNTIL_ARG && Number.isNaN(Date.parse(UNTIL))) { console.log('Cannot read --until ' + UNTIL_ARG); process.exit(1) }
const DIR = arg('--dir', path.join(os.homedir(), '.claude', 'projects'))
const expand = (p) => path.resolve(p.startsWith('~') ? path.join(os.homedir(), p.slice(1)) : p)
const norm = (p) => path.resolve(p).replace(/\\/g, '/').toLowerCase()
const want = norm(expand(target))

const walk = (d, out) => {
  let entries = []
  try { entries = fs.readdirSync(d, { withFileTypes: true }) } catch { return out }
  for (const e of entries) {
    const p = path.join(d, e.name)
    if (e.isDirectory()) walk(p, out)
    else if (e.name.endsWith('.jsonl')) out.push(p)
  }
  return out
}
const files = fs.existsSync(DIR) ? walk(DIR, []) : []

const seen = new Set()
const hits = []
const inFiles = new Set()
for (const file of files) {
  const rl = readline.createInterface({ input: fs.createReadStream(file, { encoding: 'utf8' }), crlfDelay: Infinity })
  for await (const line of rl) {
    if (!line.includes('"tool_use"')) continue
    let e
    try { e = JSON.parse(line) } catch { continue }
    if (e.type !== 'assistant' || !Array.isArray(e.message && e.message.content)) continue
    for (const b of e.message.content) {
      if (!b || b.type !== 'tool_use' || !['Edit', 'MultiEdit', 'Write'].includes(b.name)) continue
      const fp = b.input && b.input.file_path
      if (typeof fp !== 'string' || norm(fp) !== want) continue
      if (UNTIL && (e.timestamp || '') >= UNTIL) continue
      if (seen.has(b.id)) continue
      seen.add(b.id)
      inFiles.add(file)
      hits.push({ ts: e.timestamp || '', tool: b.name })
    }
  }
}

hits.sort((a, b) => a.ts.localeCompare(b.ts))
console.log(`File: ${target}`)
console.log(`Session files read: ${files.length}`)
console.log(`Edits and writes found: ${hits.length} in ${inFiles.size} session files`)
console.log(`With a date: ${hits.filter((h) => h.ts).length}`)
if (hits.length) console.log(`First: ${hits[0].ts.slice(0, 10)}, last: ${hits[hits.length - 1].ts.slice(0, 10)}`)
const perMonth = new Map()
for (const h of hits) {
  const k = h.ts.slice(0, 7) || 'undated'
  perMonth.set(k, (perMonth.get(k) || 0) + 1)
}
for (const k of [...perMonth.keys()].sort()) console.log(`${k} | ${perMonth.get(k)}`)
if (args.includes('--list')) for (const h of hits) console.log(`${h.ts} ${h.tool}`)
