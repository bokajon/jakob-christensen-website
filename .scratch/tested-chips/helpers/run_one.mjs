// usage: node run_one.mjs <qid> <group none|rules> <rep> <outdir>
import { spawnSync } from 'node:child_process'; import fs from 'node:fs';
const [qid, group, rep, outdir] = process.argv.slice(2);
const Q = JSON.parse(fs.readFileSync('D:/Temp/tested-chips/helpers/questions.json', 'utf8')).find(q => q.id === qid);
const file = `${outdir}/${qid}_${group}_${rep}.json`;
if (fs.existsSync(file)) process.exit(0);
const cwd = `D:/Temp/tested-chips/helpers/repo-${group}`;
const r = spawnSync('claude', ['-p', '--model', 'sonnet', '--output-format', 'json', '--setting-sources', 'project', '--disable-slash-commands', '--strict-mcp-config', '--permission-mode', 'acceptEdits', '--allowedTools', 'Read,Grep,Glob,Bash,Agent', '--max-budget-usd', '1.5'], { cwd, input: Q.prompt, encoding: 'utf8', timeout: 900000, maxBuffer: 1e8, shell: true });
fs.writeFileSync(file, JSON.stringify({ qid, group, rep, status: r.status, stdout: r.stdout, stderr: r.stderr?.slice(0, 2000) }));
