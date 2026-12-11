// Deploys the site with wrangler, but only from a clean public/ folder.
// Why: everything under public/ goes live, also another session's uncommitted file.
// Usage: node tools/deploy.mjs [--dry]   (--dry runs only the clean check and the version lookup)
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, linkSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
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

// Skill pages carry the date of the last SKILL.md change in their byline ("Updated: ..."). A skill changed and
// committed without a page build would go live with an old date, so the deploy refuses until the pages match
// (Jakob, 2026-12-11: the Updated date must follow every skill update).
const pages = spawnSync(process.execPath, [join(root, 'tools', 'build_skill_pages.mjs'), '--check'], { cwd: root, encoding: 'utf8' });
if (pages.status !== 0) {
  console.error('Refusing to deploy: the skill pages are out of date (for example an Updated date after a SKILL.md change).');
  console.error((pages.stdout || '') + (pages.stderr || ''));
  console.error('Run node tools/build_skill_pages.mjs, commit public/, then deploy again.');
  process.exit(1);
}

// Folders git ignores (public/art, public/little-lights, public/tinkerlodge) exist only in the main
// checkout. A deploy without them takes them off the live site (2026-11-25, and 2026-12-07 with 519
// files read instead of 14278), so a worktree deploy brings them in from the main checkout first.
// They come in as hard links, never as copies. Why: a copy put 2.3 GB into every worktree, and about
// 30 deploys in 3 hours filled drive D: on 2026-12-11. A hard link is the same file, it costs no space,
// and wrangler reads it like any other file. Worktrees and the main checkout are both on D:.
function linkTree(from, to) {
  mkdirSync(to, { recursive: true });
  for (const e of readdirSync(from, { withFileTypes: true })) {
    const a = join(from, e.name);
    const b = join(to, e.name);
    if (e.isDirectory()) linkTree(a, b);
    else if (e.isFile() && !existsSync(b)) linkSync(a, b);
  }
}
const main = execFileSync('git', ['worktree', 'list', '--porcelain'], { cwd: root, encoding: 'utf8' })
  .split(/\r?\n/).find((l) => l.startsWith('worktree '))?.slice(9);
if (main && resolve(main) !== root) {
  const ignored = execFileSync('git', ['ls-files', '--others', '--ignored', '--exclude-standard', '--directory', 'public'],
    { cwd: main, encoding: 'utf8' }).split(/\r?\n/).filter((l) => l.endsWith('/'));
  for (const dir of ignored) {
    if (existsSync(join(root, dir))) continue;
    console.log('Hard-linking ignored folder from the main checkout: ' + dir);
    if (!dry) linkTree(join(main, dir), join(root, dir));
  }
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

// Largest read count of the last ten deploy logs: a deploy that reads far fewer files dropped a folder.
function recentReadCount() {
  try {
    const logs = readdirSync('D:\\Temp').filter((f) => /^deploy-\d{4}-.*\.log$/.test(f)).sort().slice(-10);
    let best = 0;
    for (const f of logs) {
      const hit = readFileSync(join('D:\\Temp', f), 'utf8').match(/Read (\d+) files/);
      if (hit) best = Math.max(best, Number(hit[1]));
    }
    return best;
  } catch {
    return 0;
  }
}
const expected = recentReadCount();

const r = spawnSync('npx', ['wrangler', 'deploy'], { cwd: root, encoding: 'utf8', shell });
const output = (r.stdout || '') + (r.stderr || '');
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
mkdirSync('D:\\Temp', { recursive: true });
const log = join('D:\\Temp', `deploy-${stamp}.log`);
writeFileSync(log, output);
const m = output.match(/Current Version ID:\s*([0-9a-f-]{36})/i);
console.log('Log: ' + log);
console.log('New version: ' + (m ? m[1] : 'not found in output'));
// The read count is the only sign that a folder is missing live (the gated folders answer 401 either way).
const read = output.match(/Read (\d+) files/);
console.log('Files read: ' + (read ? read[1] : 'not found in output'));
if (r.status !== 0) {
  console.error('wrangler deploy failed with exit code ' + r.status + ', see the log.');
  process.exit(r.status || 1);
}
if (read && expected && Number(read[1]) < expected * 0.9) {
  console.error(`Files read (${read[1]}) is far below the recent deploys (${expected}): a folder is probably missing live.`);
  console.error('Check which folder of public/ is missing here, then deploy again' + (before ? ', or undo: npx wrangler rollback ' + before : '') + '.');
  process.exit(1);
}
