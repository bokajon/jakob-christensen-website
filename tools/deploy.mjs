// Deploys the site with wrangler, but only from a clean public/ folder.
// Why: everything under public/ goes live, also another session's uncommitted file.
// Usage: node tools/deploy.mjs [--dry]   (--dry runs only the clean check and the version lookup)
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const shell = process.platform === 'win32';
const dry = process.argv.includes('--dry');

const status = execFileSync('git', ['status', '--short', '--', 'public'], { cwd: root, encoding: 'utf8' }).trim();
if (status) {
  console.error('Refusing to deploy: public/ holds uncommitted changes, and they would go live.');
  console.error(status);
  console.error('Commit them (if they are yours), or deploy from a worktree that does not hold them.');
  process.exit(1);
}

function currentVersion() {
  const r = spawnSync('npx', ['wrangler', 'deployments', 'list', '--json'], { cwd: root, encoding: 'utf8', shell });
  const out = r.stdout || '';
  const i = out.indexOf('[');
  if (r.status !== 0 || i < 0) return null;
  try {
    const list = JSON.parse(out.slice(i));
    const last = list[list.length - 1];
    return last?.versions?.[0]?.version_id ?? null;
  } catch {
    return null;
  }
}

const before = currentVersion();
console.log('Current version (undo target): ' + (before ?? 'not found'));
if (before) console.log('Undo: npx wrangler rollback ' + before);
if (dry) {
  console.log('Dry run: public/ is clean, nothing deployed.');
  process.exit(0);
}

const r = spawnSync('npx', ['wrangler', 'deploy'], { cwd: root, encoding: 'utf8', shell });
const output = (r.stdout || '') + (r.stderr || '');
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
mkdirSync('D:\\Temp', { recursive: true });
const log = join('D:\\Temp', `deploy-${stamp}.log`);
writeFileSync(log, output);
const m = output.match(/Current Version ID:\s*([0-9a-f-]{36})/i);
console.log('Log: ' + log);
console.log('New version: ' + (m ? m[1] : 'not found in output'));
if (r.status !== 0) {
  console.error('wrangler deploy failed with exit code ' + r.status + ', see the log.');
  process.exit(r.status || 1);
}
