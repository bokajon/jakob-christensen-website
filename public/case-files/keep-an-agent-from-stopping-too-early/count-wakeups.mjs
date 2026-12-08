// Counts the one-word wake-ups in your own Claude Code session files.
// A wake-up is a message that is only "continue" (or "weiter" and a few other
// one-word forms), typed after the agent had really ended its turn.
//
// Usage:  node count-wakeups.mjs [--from 2026-10-31] [--to 2026-12-07] [--dir <projects folder>]
// Reads the session files in the projects folder of Claude Code in your home folder, read-only. No dependencies. Prints a count per week.
//
// What does NOT count:
//   - a message sent while the agent was still working (the file marks the
//     agent's last reply with stop_reason end_turn only when it really ended)
//   - a message sent less than 2 seconds after that end (typed while it worked)
//   - a message sent after the app was restarted (the agent's last line then is
//     "No response requested.")
//   - a message into a session that had been silent for about a week (6 days or more)

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import readline from 'node:readline'

const args = process.argv.slice(2)
const arg = (name, fallback) => {
  const i = args.indexOf(name)
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback
}
const FROM = arg('--from', '2026-10-31')
const TO_INCLUSIVE = arg('--to', '2026-12-07')
const DIR = arg('--dir', path.join(os.homedir(), '.claude', 'projects'))
const TO = new Date(Date.parse(TO_INCLUSIVE + 'T00:00:00Z') + 86400000).toISOString().slice(0, 10)

const ONE = /^\s*(weiter|continue|weitermachen|fortfahren|go|los|next|mach weiter)\s*[.!]*\s*$/i
const MIN_GAP_S = 2
const WEEK_PAUSE_S = 6 * 86400

const textOf = (c) => {
  if (typeof c === 'string') return c
  if (Array.isArray(c)) {
    if (c.some((b) => b && b.type === 'tool_result')) return null
    return c.filter((b) => b && b.type === 'text').map((b) => b.text || '').join('\n')
  }
  return ''
}
const seconds = (a, b) => (Date.parse(a) - Date.parse(b)) / 1000
const weekOf = (ts) => {
  const d = new Date(Date.parse(ts.slice(0, 10) + 'T00:00:00Z'))
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7))
  return d.toISOString().slice(0, 10)
}

const files = []
for (const proj of fs.existsSync(DIR) ? fs.readdirSync(DIR) : []) {
  const pd = path.join(DIR, proj)
  if (!fs.statSync(pd).isDirectory()) continue
  for (const f of fs.readdirSync(pd)) if (f.endsWith('.jsonl')) files.push(path.join(pd, f))
}

const perWeek = new Map()
let total = 0
let typed = 0
const dropped = { queued: 0, tooFast: 0, restart: 0, weekPause: 0 }
const seen = new Set()

for (const file of files) {
  // Read line by line. A session file can be several hundred MB, and reading one whole
  // file into a string fails or exhausts memory, so only the current line is held.
  const enq = new Map()
  let prev = null
  const rl = readline.createInterface({ input: fs.createReadStream(file, { encoding: 'utf8' }), crlfDelay: Infinity })
  for await (const line of rl) {
    if (!line.trim()) continue
    let d
    try { d = JSON.parse(line) } catch { continue }
    // a queued copy is written before the message it belongs to, so one pass is enough
    if (d.type === 'queue-operation' && d.operation === 'enqueue' && typeof d.content === 'string' && !d.content.startsWith('<')) {
      const k = d.content.trim()
      if (!enq.has(k)) enq.set(k, [])
      enq.get(k).push(d.timestamp || '')
      continue
    }
    if (d.type === 'assistant') {
      // keep only what the checks below need, not the whole record
      prev = { timestamp: d.timestamp, message: { stop_reason: d.message && d.message.stop_reason, content: d.message && d.message.content } }
      continue
    }
    if (d.type !== 'user' || d.isMeta || d.isSidechain) continue
    let s = textOf(d.message && d.message.content)
    if (s === null || s === undefined) continue
    s = s.trim()
    if (s.startsWith('<system-reminder>')) s = s.replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, '').trim()
    if (!s || s.startsWith('<') || s.startsWith('[Request interrupted') || s.startsWith('This session is being continued') || s.includes('continued from a previous conversation')) continue
    const ts = d.timestamp || ''
    if (!(ts.slice(0, 10) >= FROM && ts.slice(0, 10) < TO)) continue
    const key = ts + '\u0000' + s
    if (seen.has(key)) continue
    seen.add(key)
    typed++
    // time the message was typed: the earliest queued copy of this text, else its own time
    const list = enq.get(s) || []
    const q = list.filter((x) => x <= ts).sort()
    const qts = q.length ? q[0] : ts
    if (q.length) list.splice(list.indexOf(qts), 1)
    if (!ONE.test(s)) continue
    const ended = prev && ['end_turn', 'stop_sequence'].includes(prev.message && prev.message.stop_reason) && (prev.timestamp || '') <= qts
    if (!ended) { dropped.queued++; continue }
    const gap = seconds(qts, prev.timestamp)
    if (gap < MIN_GAP_S) { dropped.tooFast++; continue }
    const pc = (prev.message && prev.message.content) || []
    const ptxt = Array.isArray(pc) ? pc.filter((b) => b && b.type === 'text').map((b) => b.text || '').join(' ').trim() : String(pc)
    if (ptxt === 'No response requested.') { dropped.restart++; continue }
    if (gap >= WEEK_PAUSE_S) { dropped.weekPause++; continue }
    total++
    const w = weekOf(ts)
    perWeek.set(w, (perWeek.get(w) || 0) + 1)
  }
}

console.log(`Messages typed ${FROM} to ${TO_INCLUSIVE}: ${typed}`)
console.log('Week starting (Monday) | wake-ups')
for (const w of [...perWeek.keys()].sort()) console.log(`${w} | ${perWeek.get(w)}`)
console.log(`Wake-ups: ${total}`)
console.log(`Left out: ${dropped.queued} typed while the agent worked, ${dropped.tooFast} within 2 s, ${dropped.restart} after an app restart, ${dropped.weekPause} into a session silent for 6 days or more`)
