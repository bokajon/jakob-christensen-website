// Counts the "silent stops" in your own Claude Code session files: sessions whose
// last agent turn left a task list with unfinished steps and that you never answered.
//
// Usage:  node count-silent-stops.mjs [--from 2026-10-31] [--to 2026-12-07] [--dir <projects folder>] [--list]
// Reads the session files in the projects folder of Claude Code in your home folder line by line, read-only. No dependencies.
// Prints the counts, and with --list one line per hit (file id, date, open steps) for a hand check.
//
// A session is in the window when its first message falls in the dates and it holds at
// least one message you typed. It counts as a silent stop when all of these hold:
//   1. the file ends with an agent reply (no typed message of yours after the last agent turn)
//   2. the agent kept a task list (the update_plan tool of the Claude desktop app) and its
//      last state, after applying every later "advance" / "done" / "start" update, still
//      has a step that is not completed
//   3. the agent did not close the list with a wrap_up call after that
// Subagent (sidechain) lines are ignored. A session that is still running when you run
// the script can look like a stop, so run it on finished days.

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
const LIST = args.includes('--list')
const TO = new Date(Date.parse(TO_INCLUSIVE + 'T00:00:00Z') + 86400000).toISOString().slice(0, 10)

const typedText = (c) => {
  if (typeof c === 'string') return c
  if (Array.isArray(c)) {
    if (c.some((b) => b && b.type === 'tool_result')) return null
    return c.filter((b) => b && b.type === 'text').map((b) => b.text || '').join('\n')
  }
  return ''
}
const isTyped = (d) => {
  if (d.type !== 'user' || d.isMeta || d.isSidechain) return false
  let s = typedText(d.message && d.message.content)
  if (s === null || s === undefined) return false
  s = s.trim().replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, '').trim()
  if (!s || s.startsWith('<') || s.startsWith('[Request interrupted') || s.startsWith('This session is being continued') || s.includes('continued from a previous conversation')) return false
  return true
}

// apply one update_plan input to a list of {content, status}
const applyPlan = (list, inp) => {
  if (!inp || typeof inp !== 'object') return list
  if (Array.isArray(inp.items)) list = inp.items.map((x) => ({ content: String(x.content || ''), status: x.status || 'pending' }))
  if (inp.advance) {
    const i = list.findIndex((x) => x.status === 'in_progress')
    if (i >= 0) list[i].status = 'completed'
    const j = list.findIndex((x) => x.status === 'pending')
    if (j >= 0) list[j].status = 'in_progress'
  }
  if (Array.isArray(inp.done)) for (const n of inp.done) if (list[n - 1]) list[n - 1].status = 'completed'
  if (typeof inp.start === 'number' && list[inp.start - 1]) list[inp.start - 1].status = 'in_progress'
  return list
}

const files = []
for (const proj of fs.existsSync(DIR) ? fs.readdirSync(DIR) : []) {
  const pd = path.join(DIR, proj)
  if (!fs.statSync(pd).isDirectory()) continue
  for (const f of fs.readdirSync(pd)) if (f.endsWith('.jsonl')) files.push(path.join(pd, f))
}

let sessions = 0
let withPlan = 0
let endedOnAgent = 0
let hits = 0
let closedByWrapUp = 0
const rows = []

for (const file of files) {
  let first = ''
  let typed = 0
  let lastKind = '' // 'typed' or 'agent'
  let plan = null
  let wrapped = false
  let bad = false
  const rlI = readline.createInterface({ input: fs.createReadStream(file), crlfDelay: Infinity })
  for await (const line of rlI) {
    if (!line.trim()) continue
    let d
    try { d = JSON.parse(line) } catch { bad = true; continue }
    if (d.isSidechain) continue
    if (!first && d.timestamp) first = d.timestamp
    if (isTyped(d)) { typed++; lastKind = 'typed'; continue }
    if (d.type === 'assistant') {
      lastKind = 'agent'
      const c = d.message && d.message.content
      if (Array.isArray(c)) for (const b of c) {
        if (b && b.type === 'tool_use' && /update_plan$/i.test(b.name || '')) { plan = applyPlan(plan || [], b.input); wrapped = false }
        if (b && b.type === 'tool_use' && /wrap_up$/i.test(b.name || '')) wrapped = true
      }
    }
  }
  const day = first.slice(0, 10)
  if (!(day >= FROM && day < TO) || typed === 0) continue
  sessions++
  if (plan && plan.length) withPlan++
  if (lastKind !== 'agent') continue
  endedOnAgent++
  if (!plan || !plan.length) continue
  const open = plan.filter((x) => x.status !== 'completed')
  if (!open.length) continue
  if (wrapped) { closedByWrapUp++; continue }
  hits++
  rows.push({ id: path.basename(file, '.jsonl'), day, open: open.length, total: plan.length })
}

const pct = (a, b) => (b ? ((100 * a) / b).toFixed(1) : '0.0') + ' %'
console.log(`Sessions with at least one typed message, first message ${FROM} to ${TO_INCLUSIVE}: ${sessions}`)
console.log(`Of those, with a task list: ${withPlan}, ending on an agent reply: ${endedOnAgent}`)
console.log(`Silent stops (last agent turn leaves an open step, no wrap_up, no later message of yours): ${hits} = ${pct(hits, sessions)} of all sessions, ${pct(hits, withPlan)} of sessions with a task list`)
console.log(`Left out: ${closedByWrapUp} with open steps but a wrap_up call after the last list update`)
if (LIST) for (const r of rows.sort((a, b) => a.id.localeCompare(b.id))) console.log(`${r.id} | ${r.day} | ${r.open} of ${r.total} open`)
