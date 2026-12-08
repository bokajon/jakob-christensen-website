// Measures where the usage of your Claude Code sessions went: how many requests, how large
// the context of a request is, which model, helper or kind of token the usage came from, how
// often the cache was rewritten, and (with --compare) whether a change of yours moved a number.
//
// Usage:  node measure-tokens.mjs [--from 2026-10-07] [--to 2026-12-01] [--dir <projects folder>]
//                                 [--skip <text>]... [--compare 2026-11-26:7:7]... [--boot 300] [--seed 1]
// Needs Node 18 or later. No dependencies. Reads <projects folder>/**/*.jsonl (default: the
// .claude/projects folder in your home folder) and changes nothing. Dates are days in UTC, both included.
// Without --from and --to every day found counts. It reads every transcript in the window, so a few
// months of heavy use take a few minutes. Progress goes to stderr.
//   --skip <text>      leave out sessions whose project folder name contains this text, upper or lower case
//                      (for a scratch folder where you only ran tests). The report says how many it left out.
//   --compare D:B:A    before and after a change on day D: the B days before it against the A days after it,
//                      the day D itself left out. Repeat it for a short and a long window.
//   --boot N           resamples for the 95 % intervals of --compare (default 300), --seed N the random seed
//
// Definitions (the same as in the case):
//   - A request is one answer of the model. Claude Code writes some requests into a transcript more than
//     once, so each request (message id plus request id) is counted once.
//   - Main conversation: the transcript of the session itself. Helpers: the files in subagents folders and
//     sidechain requests. Both belong to the session whose id they carry.
//   - Context of a request = uncached input + cache writes + cache reads.
//   - Usage is an estimate at the API list price per model, with writes priced by the lifetime (5 minutes or
//     1 hour) the transcript records. It is not what your subscription limit counted, so only shares carry meaning.
//   - Percentiles pick the value at position floor(p * n) of the sorted list.
//   - Pause: a main request more than 1 hour after the previous main request of its session.
//   - Model switch: a main request less than 5 minutes after the previous one, on another model.
//   - Foreground sleep: a shell call with sleep, Start-Sleep or timeout /t that did not run in the background.
//     A request that only slept is one whose tool calls were all such sleeps.
//   - Tool results and images count four characters of text per token, images by their pixel size.
//     Each result counts again for every later request of its file until the next compaction.
//   - Prices (USD per million tokens, input / 5 minute write / 1 hour write / read / output) are in the PRICES
//     table below. Change it when the list prices change. Models missing from it count as zero and are listed.

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import readline from 'node:readline'

const args = process.argv.slice(2)
const arg = (name, fallback) => {
  const i = args.indexOf(name)
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback
}
const argAll = (name) => args.flatMap((a, i) => (a === name && args[i + 1] ? [args[i + 1]] : []))
if (args.includes('--help') || args.includes('-h')) {
  console.log('Usage: node measure-tokens.mjs [--from YYYY-MM-DD] [--to YYYY-MM-DD] [--dir <projects folder>] [--skip <text>]... [--compare DAY:DAYS_BEFORE:DAYS_AFTER]... [--boot N] [--seed N]')
  process.exit(0)
}
const FROM = arg('--from', '0000-00-00')
const TO = arg('--to', '9999-12-31')
const DIR = arg('--dir', path.join(os.homedir(), '.claude', 'projects'))
const SKIP = argAll('--skip').map((s) => s.toLowerCase())
const BOOT = Number(arg('--boot', '300'))
const SEED = Number(arg('--seed', '1'))
const addDays = (day, n) => new Date(Date.parse(day + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10)
const compares = argAll('--compare').map((spec) => {
  const [d, b, a] = spec.split(':')
  if (!/^\d{4}-\d\d-\d\d$/.test(d || '') || !(Number(b) > 0) || !(Number(a) > 0)) {
    console.error('--compare needs DAY:DAYS_BEFORE:DAYS_AFTER, for example 2026-11-26:7:7')
    process.exit(1)
  }
  return { spec, day: d, before: [addDays(d, -Number(b)), addDays(d, -1)], after: [addDays(d, 1), addDays(d, Number(a))] }
})
let loadFrom = FROM
let loadTo = TO
for (const c of compares) {
  if (loadFrom !== '0000-00-00' && c.before[0] < loadFrom) loadFrom = c.before[0]
  if (loadTo !== '9999-12-31' && c.after[1] > loadTo) loadTo = c.after[1]
}
const log = (...a) => console.error(...a)

// USD per million tokens: input, 5 minute write, 1 hour write, read, output. Longest matching name wins.
// Requests of the small 5.5 Haiku above 100k context are priced at five times these numbers.
const PRICES = {
  'fable-5-2': [8, 10, 16, 0.2, 40], 'fable-5-1': [10, 12.5, 20, 0.25, 50], 'fable-5': [10, 12.5, 20, 1, 50],
  'mythos-5': [10, 12.5, 20, 1, 50], 'opus-5-5': [4, 5, 8, 0.2, 20], 'opus-5': [5, 6.25, 10, 0.5, 25],
  'opus-4-1': [15, 18.75, 30, 1.5, 75], 'opus-4': [5, 6.25, 10, 0.5, 25], 'sonnet-5-5': [2, 2.5, 4, 0.1, 10],
  'sonnet-5': [2, 2.5, 4, 0.2, 10], 'sonnet-4': [3, 3.75, 6, 0.3, 15], 'haiku-5-5': [0.1, 0.125, 0.2, 0.01, 0.5],
  'haiku-4-5': [1, 1.25, 2, 0.1, 5],
}
const PRICE_KEYS = Object.keys(PRICES).sort((a, b) => b.length - a.length)
const unknownModels = new Map()
const priceOf = (model) => {
  const m = String(model).replace('claude-', '')
  for (const k of PRICE_KEYS) if (m.startsWith(k)) return [PRICES[k], k === 'haiku-5-5']
  unknownModels.set(model, (unknownModels.get(model) || 0) + 1)
  return [null, false]
}
const familyOf = (model) => {
  for (const f of ['fable', 'mythos', 'opus', 'sonnet', 'haiku']) if (String(model).includes(f)) return f
  return 'other'
}

const SLEEP = /(^|[;&|\n(]\s*)(sleep\s+\d|Start-Sleep|timeout \/t)/i
const SHELL = new Set(['Bash', 'PowerShell'])
const MAX_LINE = 64_000_000

// Image size from the first bytes of a base64 picture, as tokens (width * height / 750, long edge at most 1568).
const imageTokens = (b64) => {
  try {
    const head = Buffer.from(b64.slice(0, 87380), 'base64')
    let w = 0
    let h = 0
    if (head.length > 24 && head[0] === 0x89 && head.toString('latin1', 1, 4) === 'PNG') {
      w = head.readUInt32BE(16)
      h = head.readUInt32BE(20)
    } else if (head[0] === 0xff && head[1] === 0xd8) {
      let i = 2
      while (i + 9 < head.length) {
        if (head[i] !== 0xff) { i++; continue }
        const m = head[i + 1]
        if (m === 0xc0 || m === 0xc1 || m === 0xc2) { h = head.readUInt16BE(i + 5); w = head.readUInt16BE(i + 7); break }
        i += 2 + head.readUInt16BE(i + 2)
      }
    }
    if (!w) return 0
    const s = Math.min(1, 1568 / Math.max(w, h))
    return Math.floor((w * s * h * s) / 750)
  } catch {
    return 0
  }
}

const walk = (dir, out) => {
  let entries
  try { entries = fs.readdirSync(dir, { withFileTypes: true }) } catch { return }
  for (const e of entries) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) walk(p, out)
    else if (e.name.endsWith('.jsonl')) out.push(p)
  }
}
const found = []
if (fs.existsSync(DIR)) walk(DIR, found)
const minMtime = loadFrom === '0000-00-00' ? 0 : Date.parse(loadFrom + 'T00:00:00Z')
const files = []
for (const f of found) {
  const parts = path.relative(DIR, f).split(path.sep)
  let st
  try { st = fs.statSync(f) } catch { continue }
  if (st.mtimeMs < minMtime) continue // a file last written before the window holds nothing from it
  files.push({ file: f, rel: parts.join('/'), sub: parts.includes('subagents'), sess: (parts[1] || '').replace(/\.jsonl$/, '') })
}
log(`${files.length} transcript files to read (of ${found.length} found)`)

const inWindow = (ts) => {
  const day = ts.slice(0, 10)
  return day >= loadFrom && day <= loadTo
}

const readFile = async (fi) => {
  const reqs = new Map()
  const tools = []
  const results = []
  const compacts = []
  const cost = new Map()
  let minT = Infinity
  const rl = readline.createInterface({ input: fs.createReadStream(fi.file, { encoding: 'utf8' }), crlfDelay: Infinity })
  for await (const line of rl) {
    if (!line || line.length > MAX_LINE) continue
    const head = line.slice(0, 400)
    if (head.includes('"type":"api-request') || head.includes('"type":"data-flow') || head.includes('"type":"file-history')) continue
    let o
    try { o = JSON.parse(line) } catch { continue }
    if (o.type === 'cost-state') {
      if (o.sessionId && typeof o.totalCostUSD === 'number') cost.set(o.sessionId, o.totalCostUSD)
      continue
    }
    if (!o.timestamp || !inWindow(o.timestamp)) continue
    const t = Date.parse(o.timestamp) / 1000
    if (t < minT) minT = t
    if (o.type === 'system' && o.subtype === 'compact_boundary') {
      compacts.push({ uuid: o.uuid, t })
      continue
    }
    if (o.type !== 'assistant' && o.type !== 'user') continue
    const m = o.message
    if (!m || typeof m !== 'object') continue
    const c = m.content
    if (o.type === 'assistant') {
      const u = m.usage
      const model = m.model
      if (!u || model === '<synthetic>') continue
      const key = (m.id || o.uuid) + '|' + (o.requestId || '')
      const cw = u.cache_creation_input_tokens || 0
      const w1 = (u.cache_creation && u.cache_creation.ephemeral_1h_input_tokens) || 0
      let rec = reqs.get(key)
      if (!rec) {
        rec = { key, t, model, inp: u.input_tokens || 0, cw5: cw - w1, cw1: w1, cr: u.cache_read_input_tokens || 0, out: u.output_tokens || 0, side: !!o.isSidechain, tools: new Set() }
        reqs.set(key, rec)
      } else rec.out = Math.max(rec.out, u.output_tokens || 0)
      if (Array.isArray(c)) {
        for (const b of c) {
          if (!b || b.type !== 'tool_use') continue
          rec.tools.add(b.id)
          const d = { id: b.id, t, name: b.name || '?', shell: false, sleep: false, bg: false }
          if (SHELL.has(d.name)) {
            const inp = b.input || {}
            d.shell = true
            d.bg = !!inp.run_in_background
            d.sleep = SLEEP.test(String(inp.command || ''))
          }
          tools.push(d)
        }
      }
    } else if (Array.isArray(c)) {
      for (const b of c) {
        if (!b || typeof b !== 'object') continue
        if (b.type === 'image') {
          const data = (b.source && b.source.data) || ''
          results.push({ key: 'img|' + o.uuid + '|' + data.length, t, tid: null, chars: 0, imgs: 1, itok: imageTokens(data) })
        } else if (b.type === 'tool_result') {
          let chars = 0
          let imgs = 0
          let itok = 0
          const rc = b.content
          if (typeof rc === 'string') chars = rc.length
          else if (Array.isArray(rc)) {
            for (const x of rc) {
              if (!x || typeof x !== 'object') continue
              if (x.type === 'text') chars += (x.text || '').length
              else if (x.type === 'image') { imgs++; itok += imageTokens((x.source && x.source.data) || '') }
            }
          }
          results.push({ key: 'res|' + b.tool_use_id, t, tid: b.tool_use_id, chars, imgs, itok })
        }
      }
    }
  }
  return { ...fi, reqs, tools, results, compacts, cost, minT }
}

const loaded = []
let n = 0
for (const fi of files) {
  loaded.push(await readFile(fi))
  if (++n % 500 === 0) log(`  ${n}/${files.length}`)
}
// The oldest file owns a request that appears in several (forked or resumed sessions).
loaded.sort((a, b) => a.minT - b.minT || (a.rel < b.rel ? -1 : 1))

const R = new Map()
const T = new Map()
const RES = new Map()
const COMPACT = new Map()
const COST = new Map()
loaded.forEach((d, fid) => {
  for (const [k, r] of d.reqs) {
    const old = R.get(k)
    if (!old) R.set(k, { ...r, f: fid, sub: d.sub || r.side, sess: d.sess, proj: d.rel.split('/')[0], tools: new Set(r.tools) })
    else {
      old.out = Math.max(old.out, r.out)
      for (const id of r.tools) old.tools.add(id)
    }
  }
  for (const t of d.tools) if (!T.has(t.id)) T.set(t.id, { ...t, proj: d.rel.split('/')[0] })
  for (const r of d.results) if (!RES.has(r.key)) RES.set(r.key, { ...r, f: fid })
  for (const c of d.compacts) if (!COMPACT.has(c.uuid)) COMPACT.set(c.uuid, { f: fid, t: c.t })
  for (const [s, v] of d.cost) COST.set(s, v)
})

const inRange = (ts, a, b) => {
  const day = new Date(ts * 1000).toISOString().slice(0, 10)
  return day >= a && day <= b
}
const isSkipped = (proj) => SKIP.some((s) => proj.toLowerCase().includes(s))
const everything = [...R.values()].sort((a, b) => a.t - b.t)
const all = everything.filter((r) => !isSkipped(r.proj))
for (const r of everything) {
  r.ctx = r.inp + r.cw5 + r.cw1 + r.cr
  const [p, tier] = priceOf(r.model)
  r.fam = familyOf(r.model)
  if (!p) r.parts = [0, 0, 0, 0]
  else {
    const mult = tier && r.ctx > 100000 ? 5 : 1
    r.parts = [r.inp * p[0], r.cw5 * p[1] + r.cw1 * p[2], r.cr * p[3], r.out * p[4]].map((x) => (mult * x) / 1e6)
  }
  r.usd = r.parts[0] + r.parts[1] + r.parts[2] + r.parts[3]
}

const sum = (v, f = (x) => x) => v.reduce((s, x) => s + f(x), 0)
const quant = (v, p) => {
  if (!v.length) return 0
  const a = [...v].sort((x, y) => x - y)
  return a[Math.min(a.length - 1, Math.floor(p * a.length))]
}
const k = (x) => Math.round(x / 1000) + 'k'
const num = (x) => Math.round(x).toLocaleString('en-US')
const pc = (x, y) => (y ? ((100 * x) / y).toFixed(1) + ' %' : '-')
const bySession = (reqs) => {
  const m = new Map()
  for (const r of reqs) {
    if (!m.has(r.sess)) m.set(r.sess, [])
    m.get(r.sess).push(r)
  }
  return m
}
const r2 = (x, y) => {
  const mx = sum(x) / x.length
  const my = sum(y) / y.length
  const sxy = x.reduce((s, a, i) => s + (a - mx) * (y[i] - my), 0)
  return (sxy * sxy) / (sum(x, (a) => (a - mx) ** 2) * sum(y, (b) => (b - my) ** 2))
}

// ---------------------------------------------------------------- main report
const reqs = all.filter((r) => inRange(r.t, FROM, TO))
if (reqs.length) {
  const total = sum(reqs, (r) => r.usd)
  const main = reqs.filter((r) => !r.sub)
  const helper = reqs.filter((r) => r.sub)
  const sessions = bySession(reqs)
  const mainBySession = bySession(main)
  const ts = (r) => r.t
  console.log(`Window: ${FROM === '0000-00-00' ? 'first day found' : FROM} to ${TO === '9999-12-31' ? 'last day found' : TO} (UTC days, both included)`)
  console.log(`Transcript files read: ${files.length}. First request ${new Date(reqs[0].t * 1000).toISOString().slice(0, 10)}, last ${new Date(reqs[reqs.length - 1].t * 1000).toISOString().slice(0, 10)}.`)
  if (SKIP.length) {
    const left = everything.filter((r) => isSkipped(r.proj) && inRange(r.t, FROM, TO))
    console.log(`Left out by --skip: ${num(new Set(left.map((r) => r.sess)).size)} sessions with ${num(left.length)} requests`)
  }
  console.log('')
  console.log('## Measurements')
  console.log(`Sessions: ${num(sessions.size)}`)
  console.log(`Requests: ${num(reqs.length)} (${num(main.length)} main conversation, ${num(helper.length)} helpers)`)
  const ctxMain = main.map((r) => r.ctx)
  console.log(`Context per request (main conversation): median ${k(quant(ctxMain, 0.5))}, 90th percentile ${k(quant(ctxMain, 0.9))}, 25th ${k(quant(ctxMain, 0.25))}, 75th ${k(quant(ctxMain, 0.75))}`)
  const big = main.filter((r) => r.ctx > 150000)
  console.log(`Requests over 150k tokens: ${pc(big.length, main.length)} of main-conversation requests, ${pc(sum(big, (r) => r.usd), total)} of all usage`)
  const mi = sum(main, (r) => r.inp)
  const mw = sum(main, (r) => r.cw5 + r.cw1)
  const mr = sum(main, (r) => r.cr)
  console.log(`Cache hit rate (main conversation): ${pc(mr, mi + mw + mr)} of input tokens`)
  const mainBy = new Map()
  for (const r of main) {
    if (!mainBy.has(r.sess)) mainBy.set(r.sess, [])
    mainBy.get(r.sess).push(r)
  }
  let pauses = []
  let switches = []
  for (const v of mainBy.values()) {
    v.sort((a, b) => a.t - b.t)
    for (let i = 1; i < v.length; i++) {
      const gap = v[i].t - v[i - 1].t
      if (gap >= 3600) pauses.push(v[i])
      if (gap < 300 && v[i].model !== v[i - 1].model) switches.push(v[i])
    }
  }
  console.log(`Requests after a pause of 1 h or more: ${pc(sum(pauses, (r) => r.usd), total)} of all usage (${num(pauses.length)} requests, ${pc(sum(pauses, (r) => r.cw5 + r.cw1), sum(pauses, (r) => r.ctx))} of their context written to the cache again)`)
  console.log(`Requests after a model switch: ${pc(sum(switches, (r) => r.usd), total)} of all usage (${num(switches.length)} requests, ${pc(sum(switches, (r) => r.cw5 + r.cw1), sum(switches, (r) => r.ctx))} of their context written to the cache again)`)
  const shell = [...T.values()].filter((t) => t.shell && !isSkipped(t.proj) && inRange(t.t, FROM, TO))
  const poll = new Set(shell.filter((t) => t.sleep && !t.bg).map((t) => t.id))
  const sleepOnly = reqs.filter((r) => r.tools.size && [...r.tools].every((id) => poll.has(id)))
  console.log(`Requests that only slept in the foreground: ${pc(sum(sleepOnly, (r) => r.usd), total)} of all usage (${num(sleepOnly.length)} requests)`)
  console.log(`Foreground sleeps: ${num(poll.size)} of ${num(shell.length)} shell calls (${pc(poll.size, shell.length)})`)
  const perSession = [...sessions.values()].map((v) => ({ n: v.length, usd: sum(v, (r) => r.usd), ctx: sum(v, (r) => r.ctx) }))
  const usd = perSession.map((s) => s.usd).sort((a, b) => b - a)
  console.log(`Largest tenth of sessions: ${pc(sum(usd.slice(0, Math.max(1, Math.floor(usd.length / 10)))), total)} of all usage`)
  const enough = perSession.filter((s) => s.n >= 5 && s.usd > 0)
  console.log(`Rule of thumb: requests x average context against usage, R2 ${r2(enough.map((s) => s.ctx), enough.map((s) => s.usd)).toFixed(2)} over ${num(enough.length)} sessions with 5 or more requests`)
  console.log(`Sessions with a cost recorded by Claude Code: ${num([...sessions.keys()].filter((s) => COST.has(s)).length)}`)
  const ratios = []
  for (const [s, v] of sessions) {
    const rep = COST.get(s)
    const mine = sum(v, (r) => r.usd)
    if (rep > 1 && mine > 0) ratios.push(mine / rep)
  }
  if (ratios.length) console.log(`  my estimate against the recorded cost: ${num(ratios.length)} sessions with more than 1 USD recorded, ratio median ${quant(ratios, 0.5).toFixed(2)}, 25th percentile ${quant(ratios, 0.25).toFixed(2)}, 75th ${quant(ratios, 0.75).toFixed(2)}`)
  console.log('')
  console.log('## Where the usage went, all sessions')
  const fam = (list, f) => sum(list.filter((r) => r.fam === f), (r) => r.usd)
  console.log(`Opus main conversation ${pc(fam(main, 'opus'), total)}, Sonnet main conversation ${pc(fam(main, 'sonnet'), total)}, helpers of all models ${pc(sum(helper, (r) => r.usd), total)}, Fable and Haiku main conversation ${pc(fam(main, 'fable') + fam(main, 'haiku'), total)}${fam(main, 'mythos') + fam(main, 'other') > 0 ? `, other main ${pc(fam(main, 'mythos') + fam(main, 'other'), total)}` : ''}`)
  console.log(`By token type: cache reads ${pc(sum(reqs, (r) => r.parts[2]), total)}, cache writes ${pc(sum(reqs, (r) => r.parts[1]), total)}, output ${pc(sum(reqs, (r) => r.parts[3]), total)}, input ${pc(sum(reqs, (r) => r.parts[0]), total)}`)
  console.log(`Cache writes with a 1 hour lifetime: main conversation ${pc(sum(main, (r) => r.cw1), mw)}, helpers ${pc(sum(helper, (r) => r.cw1), sum(helper, (r) => r.cw5 + r.cw1))}`)
  console.log('')
  console.log('## Tool results and images (estimate: four characters per token)')
  const reqsByFile = new Map()
  for (const r of reqs) {
    if (!reqsByFile.has(r.f)) reqsByFile.set(r.f, [])
    reqsByFile.get(r.f).push(r.t)
  }
  for (const v of reqsByFile.values()) v.sort((a, b) => a - b)
  const compByFile = new Map()
  for (const c of COMPACT.values()) {
    if (!inRange(c.t, FROM, TO)) continue
    if (!compByFile.has(c.f)) compByFile.set(c.f, [])
    compByFile.get(c.f).push(c.t)
  }
  const bisect = (a, x, right) => {
    let lo = 0
    let hi = a.length
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (right ? a[mid] <= x : a[mid] < x) lo = mid + 1
      else hi = mid
    }
    return lo
  }
  let newTok = 0
  let carried = 0
  let imgNew = 0
  let imgCarried = 0
  let nImg = 0
  let nRes = 0
  for (const x of RES.values()) {
    if (!inRange(x.t, FROM, TO) || isSkipped(loaded[x.f].rel.split('/')[0])) continue
    nRes++
    const tok = x.chars / 4 + x.itok
    const times = reqsByFile.get(x.f) || []
    const i = bisect(times, x.t, true)
    let j = times.length
    for (const ct of compByFile.get(x.f) || []) if (ct > x.t) j = Math.min(j, bisect(times, ct, false))
    const cnt = Math.max(0, j - i)
    newTok += tok
    carried += tok * cnt
    imgNew += x.itok
    imgCarried += x.itok * cnt
    nImg += x.imgs
  }
  const allCtx = sum(reqs, (r) => r.ctx)
  console.log(`Tool results re-read: ${pc(carried, allCtx)} of all context tokens sent (${num(nRes)} results)`)
  console.log(`Images: ${num(nImg)} images, ${pc(imgCarried, allCtx)} of all context tokens sent`)
  console.log('')
  console.log('## One session against the rest')
  // The session with the largest share of all usage in the 7 days before its last request
  // (only where at least 20 sessions were active in those 7 days).
  const times = reqs.map(ts)
  const prefix = [0]
  for (const r of reqs) prefix.push(prefix[prefix.length - 1] + r.usd)
  let best = null
  for (const [s, v] of sessions) {
    const end = Math.max(...v.map(ts))
    const lo = bisect(times, end - 7 * 86400, false)
    const hi = bisect(times, end, true)
    const window = prefix[hi] - prefix[lo]
    if (new Set(reqs.slice(lo, hi).map((r) => r.sess)).size < 20) continue // too few sessions around it to call a share meaningful
    const mine = v.filter((r) => r.t >= end - 7 * 86400)
    const share = sum(mine, (r) => r.usd) / window
    if (!best || share > best.share) best = { s, share, helpers: sum(mine.filter((r) => r.sub), (r) => r.usd) / sum(mine, (r) => r.usd) }
  }
  if (best) console.log(`Largest single session: ${pc(best.share, 1)} of all usage in the 7 days before its last request, of which helpers ${pc(best.helpers, 1)} (all sessions together: helpers ${pc(sum(helper, (r) => r.usd), total)})`)
  if (unknownModels.size) console.log(`\nModels without a price (counted as zero): ${[...unknownModels].map(([m, c]) => m + ' ' + c).join(', ')}`)
} else if (!compares.length) {
  console.log('No requests found in this window. Check --dir and the dates.')
}

// ---------------------------------------------------------------- before and after
const mulberry = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const percentile = (v, p) => {
  const a = [...v].sort((x, y) => x - y)
  const pos = (p / 100) * (a.length - 1)
  const lo = Math.floor(pos)
  return a[lo] + (a[Math.min(lo + 1, a.length - 1)] - a[lo]) * (pos - lo)
}
const medianOf = (v) => {
  const a = [...v].sort((x, y) => x - y)
  const m = a.length
  return m % 2 ? a[(m - 1) / 2] : (a[m / 2 - 1] + a[m / 2]) / 2
}

// Per session counts of one window.
const sessionRows = (list) => {
  const rows = []
  for (const v of bySession(list).values()) {
    v.sort((a, b) => a.t - b.t)
    const mainReqs = v.filter((r) => !r.sub)
    const helperReqs = v.filter((r) => r.sub)
    const shellPoll = (r) => r.tools.size && [...r.tools].every((id) => { const t = T.get(id); return t && t.shell && t.sleep && !t.bg })
    rows.push({
      main: mainReqs.length,
      main150: mainReqs.filter((r) => r.ctx > 150000).length,
      helper: helperReqs.length,
      helperOpus: helperReqs.filter((r) => r.fam === 'opus').length,
      all: v.length,
      usd: sum(v, (r) => r.usd),
      slept: v.filter(shellPoll).length,
      opusMain: mainReqs.filter((r) => r.fam === 'opus').length,
      sonnetMain: mainReqs.filter((r) => r.fam === 'sonnet').length,
      start: mainReqs.length ? mainReqs[0].ctx : null,
    })
  }
  return rows
}
const RATIOS = [
  ['Main-conversation requests with a context above 150k', 'main150', 'main'],
  ['Opus share of helper requests', 'helperOpus', 'helper'],
  ['Requests that only slept in the foreground', 'slept', 'all'],
  ['Opus share of main-conversation requests', 'opusMain', 'main'],
  ['Sonnet share of main-conversation requests', 'sonnetMain', 'main'],
]
const perSessionUsd = (rows) => sum(rows, (r) => r.usd) / rows.length
const perRequestUsd = (rows) => sum(rows, (r) => r.usd) / sum(rows, (r) => r.all)
const ratioOf = (rows, a, b) => sum(rows, (r) => r[a]) / sum(rows, (r) => r[b])
const startOf = (rows) => medianOf(rows.filter((r) => r.start !== null).map((r) => r.start))
const resample = (rows, rnd) => rows.map(() => rows[Math.floor(rnd() * rows.length)])

for (const c of compares) {
  const rnd = mulberry(SEED)
  const pre = sessionRows(all.filter((r) => inRange(r.t, c.before[0], c.before[1])))
  const post = sessionRows(all.filter((r) => inRange(r.t, c.after[0], c.after[1])))
  console.log('')
  console.log(`## Before and after ${c.day} (${c.spec}): ${c.before[0]} to ${c.before[1]} against ${c.after[0]} to ${c.after[1]}`)
  console.log(`Sessions: ${num(pre.length)} before, ${num(post.length)} after. Requests: ${num(sum(pre, (r) => r.all))} before, ${num(sum(post, (r) => r.all))} after. Interval: 95 % from ${BOOT} resamples of whole sessions.`)
  const report = (label, f, fmt) => {
    if (!pre.length || !post.length) { console.log(`${label}: not enough data`); return }
    const diffs = []
    const bs = []
    const as = []
    for (let i = 0; i < BOOT; i++) {
      const x = f(resample(pre, rnd))
      const y = f(resample(post, rnd))
      if (Number.isFinite(x) && Number.isFinite(y)) { bs.push(x); as.push(y); diffs.push(y - x) }
    }
    const b0 = f(pre)
    const a0 = f(post)
    if (!diffs.length) { console.log(`${label}: not enough data`); return }
    const lo = percentile(diffs, 2.5)
    const hi = percentile(diffs, 97.5)
    console.log(`${label}: before ${fmt(b0)} (${fmt(percentile(bs, 2.5))} to ${fmt(percentile(bs, 97.5))}), after ${fmt(a0)} (${fmt(percentile(as, 2.5))} to ${fmt(percentile(as, 97.5))}), difference ${fmt(a0 - b0)} (${fmt(lo)} to ${fmt(hi)}), interval ${lo <= 0 && hi >= 0 ? 'includes zero' : 'excludes zero'}`)
  }
  const pct = (x) => (100 * x).toFixed(2) + ' %'
  for (const [label, a, b] of RATIOS) report(label, (rows) => ratioOf(rows, a, b), pct)
  report('Median context of a session\'s first main request', startOf, (x) => k(x))
  report('Estimated usage per session (only the ratio carries meaning)', perSessionUsd, (x) => x.toFixed(2) + ' USD')
  report('Estimated usage per request (only the ratio carries meaning)', perRequestUsd, (x) => x.toFixed(3) + ' USD')
}
