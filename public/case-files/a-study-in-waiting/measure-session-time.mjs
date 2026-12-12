// Measures where the time of your Claude Code sessions goes: how long the agent works
// per message of yours, how long you take to reply, and how long chosen shell commands run.
//
// Usage:  node measure-session-time.mjs [--from 2026-10-01] [--to 2026-11-30] [--dir <projects folder>] [--cmd "npm run check"] [--cmd "npm ci"]
// Needs Node 18 or later. No dependencies. Reads <projects folder>/*/*.jsonl (default: the
// .claude/projects folder in your home folder) and changes nothing. Dates are days in UTC, both included. Without --from and --to every day found counts.
// Without --cmd it times: npm run check, vitest related, npm run lint, npm ci, npm test, npm run build.
// A call that matches several patterns counts once, under the first one given, so the order of the --cmd options changes the counts.
// Sessions: "with files in the window" counts every session file with an entry in the window, "with a message of yours" only those where you typed something.
//
// Definitions (the same as in the case):
//   - Agent time: from a message you typed to the agent's last reply before your next message,
//     or, for the last message of a session, to the agent's last reply in it.
//   - Reply time: from that last reply to your next message. The last turn of a session has none.
//   - Gaps of 30 minutes or more count for neither (otherwise nights would count as waiting).
//   - Only main conversations are read, not the helper agents in subagents folders.
//   - Command time runs from the call to its result, so it includes any wait for a permission prompt.
//     Commands started in the background are not timed.

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import readline from 'node:readline'

const args = process.argv.slice(2)
const arg = (name, fallback) => {
  const i = args.indexOf(name)
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback
}
if (args.includes('--help') || args.includes('-h')) {
  console.log('Usage: node measure-session-time.mjs [--from YYYY-MM-DD] [--to YYYY-MM-DD] [--dir <projects folder>] [--cmd <pattern>]...')
  process.exit(0)
}
const FROM = arg('--from', '0000-00-00')
const TO_INCLUSIVE = arg('--to', '9999-12-30')
const DIR = arg('--dir', path.join(os.homedir(), '.claude', 'projects'))
const TO = new Date(Date.parse(TO_INCLUSIVE + 'T00:00:00Z') + 86400000).toISOString().slice(0, 10)
const cmdPatterns = []
args.forEach((a, i) => { if (a === '--cmd' && args[i + 1]) cmdPatterns.push(args[i + 1]) })
if (!cmdPatterns.length) cmdPatterns.push('npm run check', 'vitest related', 'npm run lint', 'npm ci', 'npm test', 'npm run build')
const classes = cmdPatterns.map((p) => [p, new RegExp(p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\w-])')])

const files = []
for (const proj of fs.existsSync(DIR) ? fs.readdirSync(DIR) : []) {
  const pd = path.join(DIR, proj)
  try { if (!fs.statSync(pd).isDirectory()) continue } catch { continue }
  for (const f of fs.readdirSync(pd)) if (f.endsWith('.jsonl')) files.push(path.join(pd, f))
}

const textOf = (c) => {
  if (Array.isArray(c)) return c.filter((b) => b && b.type === 'text').map((b) => b.text || '').join(' ')
  return typeof c === 'string' ? c : ''
}
const sec = (s) => Date.parse(s) / 1000
const median = (v) => {
  const a = [...v].sort((x, y) => x - y)
  const n = a.length
  return n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2
}
const p90 = (v) => {
  const a = [...v].sort((x, y) => x - y)
  return a[Math.min(a.length - 1, Math.floor(a.length * 0.9))]
}
const sum = (v) => v.reduce((x, y) => x + y, 0)

const work = []
const wait = []
const byCmd = new Map(classes.map(([p]) => [p, []]))
let sessions = 0
let sessionsWithMessage = 0

for (const file of files) {
  let last_real = null
  let last_asst = null
  const pend = new Map()
  let any = false
  let hadMessage = false
  const rl = readline.createInterface({ input: fs.createReadStream(file, { encoding: 'utf8' }), crlfDelay: Infinity })
  for await (const line of rl) {
    if (!line) continue
    let e
    try { e = JSON.parse(line) } catch { continue }
    if (e.isSidechain || !e.timestamp) continue
    const day = e.timestamp.slice(0, 10)
    if (!(day >= FROM && day < TO)) continue
    any = true
    const t = sec(e.timestamp)
    const m = e.message || {}
    if (e.type === 'user' && !e.isMeta) {
      const c = m.content
      if (Array.isArray(c) && c.some((b) => b && b.type === 'tool_result')) {
        for (const b of c) {
          if (b && b.type === 'tool_result') {
            const p = pend.get(b.tool_use_id)
            if (p) {
              pend.delete(b.tool_use_id)
              if (p[0] !== null) byCmd.get(p[0]).push(t - p[1])
            }
          }
        }
        continue
      }
      const s = textOf(c).trim()
      if (!s || s.startsWith('<') || s.startsWith('This session is being continued')) continue
      if (last_real !== null && last_asst !== null && last_asst >= last_real) {
        work.push(last_asst - last_real)
        wait.push(t - last_asst)
      }
      hadMessage = true
      last_real = t
      last_asst = null
    } else if (e.type === 'assistant') {
      last_asst = t
      if (Array.isArray(m.content)) {
        for (const b of m.content) {
          if (b && b.type === 'tool_use' && (b.name === 'Bash' || b.name === 'PowerShell')) {
            const input = b.input || {}
            if (input.run_in_background) continue
            const cmd = input.command || ''
            let key = null
            for (const [name, rx] of classes) if (rx.test(cmd)) { key = name; break }
            pend.set(b.id, [key, t])
          }
        }
      }
    }
  }
  // The last turn of a session has no next message of yours, so it has agent time but no reply time.
  if (last_real !== null && last_asst !== null && last_asst >= last_real) work.push(last_asst - last_real)
  if (any) sessions++
  if (hadMessage) sessionsWithMessage++
}

const w = work.filter((x) => x < 1800)
const r = wait.filter((x) => x < 1800)
const row = (label, v) => v.length
  ? console.log(`${label}: ${v.length} counted, median ${median(v).toFixed(1)} s, 90th percentile ${p90(v).toFixed(1)} s, total ${(sum(v) / 3600).toFixed(1)} h`)
  : console.log(`${label}: none found`)
console.log(`Sessions with files in the window: ${sessions}, of them with a message of yours: ${sessionsWithMessage}`)
row('Agent time per back-and-forth', w)
row('Your reply time per back-and-forth', r)
if (w.length && r.length) console.log(`Share of agent time in agent time plus reply time: ${Math.round((100 * sum(w)) / (sum(w) + sum(r)))} %`)
for (const [name, v] of byCmd) row(name, v)
