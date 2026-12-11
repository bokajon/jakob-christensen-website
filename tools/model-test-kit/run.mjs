// Runs every job in jobs/ on every setup in setups.json and appends one row per run to results.csv.
// Usage: node run.mjs [--repo <path to your git repo>] [--runs 2] [--only <job id>] [--dry-run]
// Needs: Node 20+, git, and the `claude` command (Claude Code) on your PATH (set CLAUDE_BIN to use another name).
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : (process.argv[i + 1]?.startsWith('--') || i + 1 >= process.argv.length ? true : process.argv[i + 1]) }
const repo = arg('repo', null)
const runs = Number(arg('runs', 2))
const only = arg('only', null)
const dry = arg('dry-run', false) === true
const claude = process.env.CLAUDE_BIN || 'claude'
const setups = JSON.parse(fs.readFileSync(path.join(here, 'setups.json'), 'utf8'))
const resultsFile = path.join(here, 'results.csv')
if (!fs.existsSync(resultsFile)) fs.copyFileSync(path.join(here, 'results-template.csv'), resultsFile)

const jobDirs = fs.readdirSync(path.join(here, 'jobs')).filter(d => fs.existsSync(path.join(here, 'jobs', d, 'job.json')))
for (const jobId of jobDirs) {
  if (only && only !== jobId) continue
  const jobDir = path.join(here, 'jobs', jobId)
  const job = JSON.parse(fs.readFileSync(path.join(jobDir, 'job.json'), 'utf8'))
  const brief = fs.readFileSync(path.join(jobDir, 'brief.md'), 'utf8')
  for (const setup of setups) {
    for (let n = 1; n <= runs; n++) {
      const work = path.join(here, 'runs', `${jobId}__${setup.name}__${n}`)
      if (fs.existsSync(work)) { console.log('skip (exists):', path.basename(work)); continue }
      fs.mkdirSync(work, { recursive: true })
      // 1. Fresh folder with the code as it was before your change (no .git, so the agent cannot look up the answer).
      if (job.base_dir) fs.cpSync(path.join(here, job.base_dir), work, { recursive: true })
      else {
        if (!repo) throw new Error(`job ${jobId} uses base_commit, pass --repo <path>`)
        const tar = path.join(work, '..', `${path.basename(work)}.tar`)
        spawnSync('git', ['-C', repo, 'archive', '-o', tar, job.base_commit], { stdio: 'inherit' })
        spawnSync('tar', ['-xf', tar, '-C', work], { stdio: 'inherit' })
        fs.rmSync(tar)
      }
      // 2. One headless Claude Code run with the brief. The hidden tests are NOT in the folder yet.
      const t0 = Date.now()
      let info = { total_cost_usd: 0, num_turns: 0 }
      if (!dry) {
        const r = spawnSync(claude, ['-p', '--output-format', 'json', '--max-turns', '80', '--permission-mode', 'acceptEdits', ...setup.args],
          { cwd: work, input: brief, encoding: 'utf8', timeout: (job.timeout_minutes || 60) * 60000, shell: process.platform === 'win32' })
        fs.writeFileSync(path.join(work, '..', path.basename(work) + '.agent.json'), r.stdout || '')
        try { info = JSON.parse(r.stdout) } catch { /* run failed to report: counted as unsolved, cost 0 */ }
      }
      const seconds = Math.round((Date.now() - t0) / 1000)
      // 3. Only now copy the hidden tests in, then run them.
      fs.cpSync(path.join(jobDir, job.hidden_dir || 'hidden'), work, { recursive: true })
      const t = spawnSync(job.test_command, { cwd: work, shell: true, encoding: 'utf8', timeout: 10 * 60000 })
      const outFile = path.join(work, '..', path.basename(work) + '.tests.txt')
      fs.writeFileSync(outFile, (t.stdout || '') + (t.stderr || ''))
      const solved = t.status === 0 ? 1 : 0
      fs.appendFileSync(resultsFile, [jobId, setup.name, n, solved, (info.total_cost_usd || 0).toFixed(4), seconds, info.num_turns || 0, path.basename(outFile)].join(',') + '\n')
      console.log(`${jobId} ${setup.name} #${n}: ${solved ? 'solved' : 'failed'}`)
    }
  }
}
