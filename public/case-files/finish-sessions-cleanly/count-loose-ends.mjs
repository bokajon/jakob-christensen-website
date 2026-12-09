// Counts what agent sessions leave lying around in your git repositories:
// extra worktrees (and how many have uncommitted changes), local branches that are not in the
// default branch, and commits that exist on no remote.
//
// Usage:  node count-loose-ends.mjs <repository or folder of repositories> [<more>...]
// Example: node count-loose-ends.mjs ~/code
// Needs Node 18 or later and git on the PATH. No dependencies. Read-only: it never fetches,
// never switches a branch and never changes a file.
// A folder that is itself a repository is counted as one. Any other folder is searched one level down.
//
// How it counts (the same as in the case):
//   - Default branch: main if the repository has it, else master, else the branch that is checked out.
//   - Extra worktrees: every worktree except the main checkout.
//   - Branches not in the default branch: git branch --no-merged <default>.
//   - Commits on no remote: git log --branches --not --remotes. Only meaningful when the
//     repository has a remote, so repositories without one are listed apart.

import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const inputs = process.argv.slice(2).filter((a) => !a.startsWith('-'))
if (!inputs.length || process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log('Usage: node count-loose-ends.mjs <repository or folder of repositories> [<more>...]')
  process.exit(inputs.length ? 0 : 1)
}

const git = (repo, ...a) => {
  try {
    return execFileSync('git', ['--no-optional-locks', '-C', repo, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 256 * 1024 * 1024 }).trim()
  } catch {
    return null
  }
}
const lines = (s) => (s ? s.split('\n').map((l) => l.trim()).filter(Boolean) : [])
const isRepo = (d) => { try { return fs.statSync(path.join(d, '.git')).isDirectory() } catch { return false } }
const expand = (p) => path.resolve(p.startsWith('~') ? path.join(os.homedir(), p.slice(1)) : p)

const repos = []
for (const input of inputs) {
  const d = expand(input)
  if (!fs.existsSync(d)) { console.error(`Not found: ${input}`); continue }
  if (isRepo(d)) { repos.push(d); continue }
  for (const name of fs.readdirSync(d).sort()) {
    const sub = path.join(d, name)
    try { if (fs.statSync(sub).isDirectory() && isRepo(sub)) repos.push(sub) } catch { /* unreadable folder */ }
  }
}

const rows = []
for (const repo of repos) {
  if (git(repo, 'rev-parse', '--git-dir') === null) continue
  let def = git(repo, 'symbolic-ref', '--short', 'HEAD')
  for (const c of ['main', 'master']) {
    if (git(repo, 'rev-parse', '--verify', '-q', c) !== null) { def = c; break }
  }
  if (!def) continue
  const worktrees = lines(git(repo, 'worktree', 'list', '--porcelain'))
    .filter((l) => l.startsWith('worktree '))
    .map((l) => l.slice(9))
    .slice(1)
  const branchOf = new Set(lines(git(repo, 'worktree', 'list', '--porcelain')).filter((l) => l.startsWith('branch refs/heads/')).map((l) => l.slice(18)))
  const notMerged = lines(git(repo, 'branch', '--no-merged', def, '--format=%(refname:short)'))
  const hasRemote = lines(git(repo, 'remote')).length > 0
  const noRemote = lines(git(repo, 'log', '--branches', '--not', '--remotes', '--format=%ct'))
  const dirty = worktrees.filter((w) => fs.existsSync(w) && (git(w, 'status', '--porcelain') || '').length > 0).length
  const oldest = noRemote.length ? Math.floor((Date.now() / 1000 - Math.min(...noRemote.map(Number))) / 86400) : null
  rows.push({
    name: path.basename(repo),
    def,
    hasRemote,
    worktrees: worktrees.length,
    dirty,
    notMerged: notMerged.length,
    notMergedWithWorktree: notMerged.filter((b) => branchOf.has(b)).length,
    noRemote: noRemote.length,
    oldest,
  })
}

const pad = (s, n) => String(s).padEnd(n)
console.log(`${pad('Repository', 28)} ${pad('Default', 8)} ${pad('Remote', 7)} ${pad('Worktrees', 10)} ${pad('Dirty', 6)} ${pad('Branches not in default (with worktree)', 40)} Commits on no remote (oldest, days)`)
for (const r of rows) {
  console.log(`${pad(r.name.slice(0, 27), 28)} ${pad(r.def, 8)} ${pad(r.hasRemote ? 'yes' : 'no', 7)} ${pad(r.worktrees, 10)} ${pad(r.dirty, 6)} ${pad(`${r.notMerged} (${r.notMergedWithWorktree})`, 40)} ${r.noRemote}${r.oldest === null ? '' : ` (${r.oldest})`}`)
}
const sum = (f) => rows.reduce((a, r) => a + f(r), 0)
const withRemote = rows.filter((r) => r.hasRemote)
const withoutRemote = rows.filter((r) => !r.hasRemote)
console.log('')
console.log(`Repositories: ${rows.length} (${withRemote.length} with a remote, ${withoutRemote.length} without)`)
console.log(`Extra worktrees: ${sum((r) => r.worktrees)}, of them with uncommitted changes: ${sum((r) => r.dirty)} (in ${rows.filter((r) => r.dirty).length} repositories)`)
console.log(`Branches not in the default branch: ${sum((r) => r.notMerged)} (${sum((r) => r.notMergedWithWorktree)} with a worktree)`)
console.log(`Commits on no remote, repositories with a remote: ${withRemote.reduce((a, r) => a + r.noRemote, 0)} (in ${withRemote.filter((r) => r.noRemote).length} repositories)`)
console.log(`Commits on no remote, repositories without a remote: ${withoutRemote.reduce((a, r) => a + r.noRemote, 0)} (in ${withoutRemote.filter((r) => r.noRemote).length} repositories)`)
