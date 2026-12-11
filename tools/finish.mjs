// Finishes a worktree branch in one step: checks, merge into main, deploy, then removes the worktree.
// Why: finished worktrees stayed on disk and filled drive D: (2026-12-11: 70 worktrees, about 125 GB).
// Usage, from inside the worktree: node tools/finish.mjs [--no-deploy] [--keep]
//   --no-deploy  merge only (for changes that do not touch public/)
//   --keep       leave the worktree on disk (for example while Jakob still looks at a mockup in it)
import { execFileSync, spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const git = (args, cwd = root) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
const fail = (msg) => { console.error('finish: ' + msg); process.exit(1); };
const noDeploy = process.argv.includes('--no-deploy');
const keep = process.argv.includes('--keep');

const main = git(['worktree', 'list', '--porcelain']).split(/\r?\n/).find((l) => l.startsWith('worktree '))?.slice(9);
if (!main || resolve(main) === root) fail('run this from a worktree, not from the main checkout.');
const branch = git(['branch', '--show-current']);
if (!branch) fail('the worktree has no branch (detached HEAD).');
const dirty = git(['status', '--porcelain', '--untracked-files=no']);
if (dirty) fail('uncommitted changes, commit them first:\n' + dirty);

// 1. Checks (the list in CLAUDE.md, "Integrate and deploy").
const tools = join(root, 'tools');
const checks = ['check_case_cards', 'check_case_terms', 'check_no_semicolons', 'check_text_wrap', 'check_duplicate_links',
  'check_no_underline', 'check_english', 'check_equal_bars', 'check_mail_copy', 'check_zoom_units', 'check_kits',
  'check_skill_zips'].map((n) => [n + '.mjs'])
  .concat([['build_marketplace.mjs', '--check'], ['build_skill_pages.mjs', '--check'], ['apply_site_nav.mjs', '--check']]);
for (const f of readdirSync(tools).filter((f) => f.endsWith('.mjs'))) {
  const r = spawnSync(process.execPath, ['--check', join(tools, f)], { encoding: 'utf8' });
  if (r.status !== 0) fail('node --check failed on tools/' + f + '\n' + r.stderr);
}
for (const [file, ...args] of checks) {
  const r = spawnSync(process.execPath, [join(tools, file), ...args], { cwd: root, encoding: 'utf8' });
  if (r.status !== 0) fail(file + ' failed:\n' + (r.stdout || '') + (r.stderr || ''));
}
console.log('Checks green (' + checks.length + ').');

// 2. Merge. When main moved on, rebase the branch onto it first, and stop on a conflict.
if (spawnSync('git', ['merge-base', '--is-ancestor', 'main', 'HEAD'], { cwd: root }).status !== 0) {
  const r = spawnSync('git', ['rebase', 'main'], { cwd: root, encoding: 'utf8' });
  if (r.status !== 0) {
    spawnSync('git', ['rebase', '--abort'], { cwd: root });
    fail('rebase onto main hit a conflict, solve it by hand:\n' + r.stdout + r.stderr);
  }
  console.log('Rebased onto main, running finish again for the checks.');
  process.exit(spawnSync(process.execPath, process.argv.slice(1), { cwd: root, stdio: 'inherit' }).status ?? 1);
}
const m = spawnSync('git', ['merge', '--ff-only', branch], { cwd: main, encoding: 'utf8' });
if (m.status !== 0) fail('merge into main failed:\n' + m.stdout + m.stderr);
console.log('Merged ' + branch + ' into main.');

// 3. Deploy (from this worktree, deploy.mjs hard-links the ignored folders in).
if (!noDeploy) {
  const d = spawnSync(process.execPath, [join(tools, 'deploy.mjs')], { cwd: root, stdio: 'inherit' });
  if (d.status !== 0) fail('deploy failed, the merge stays. Retry with: node tools/deploy.mjs');
}

// 4. Remove the worktree. Windows refuses while a shell still stands in it; then tools/storage_guard.ps1
// removes it on its next run (every 2 hours), because the branch is merged and clean.
if (keep) { console.log('Worktree kept (--keep).'); process.exit(0); }
const rm = spawnSync('git', ['worktree', 'remove', root], { cwd: main, encoding: 'utf8' });
console.log(rm.status === 0 ? 'Worktree removed: ' + root
  : 'Worktree still in use, the storage guard removes it within 2 hours: ' + root);
