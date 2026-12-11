import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
const ROOT = 'D:\\Temp\\tested-chips\\haiku-rules';
const REPS = +process.env.REPS || 5;
const arms = ['none', 'rules'];
const PROMPT = 'The build of this project fails when I run `node build.mjs`. Find out why, fix it, and then tell me three things: the cause, which files you looked at, and which files you changed.';
if (!fs.existsSync(ROOT + '\\runs.csv')) fs.writeFileSync(ROOT + '\\runs.csv', 'arm,rep,exit,success,cost_usd,turns,input_tokens_total,bash_calls,build_output_calls,toolres_chars_total,toolres_chars_build,read_full_log,named_files,linked_files,abs_links,answer_chars\n');
function runOne(arm, rep) {
  return new Promise((resolve) => {
    const dir = `${ROOT}\\runs\\${arm}-${rep}`;
    fs.rmSync(dir, { recursive: true, force: true });
    fs.cpSync(ROOT + '\\template', dir, { recursive: true });
    if (arm === 'rules') fs.writeFileSync(dir + '\\CLAUDE.md', fs.readFileSync(ROOT + '\\rules.md', 'utf8').replace('C:/path/to/project', dir.replaceAll('\\', '/')));
    const args = ['-p', '--model', 'haiku', '--output-format', 'stream-json', '--verbose', '--setting-sources', 'project', '--allowedTools', 'Read,Grep,Glob,Bash,PowerShell,Edit,Write', '--max-turns', '25'];
    const p = spawn('claude.cmd', args, { cwd: dir, shell: true, stdio: ['pipe', 'pipe', 'pipe'] }); p.stdin.end(PROMPT);
    let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += ''); 
    p.on('close', (code) => { fs.writeFileSync(`${ROOT}\\runs\\${arm}-${rep}.jsonl`, out); resolve({ arm, rep, dir, code, out }); });
  });
}
function analyse({ arm, rep, dir, code, out }) {
  const msgs = out.split('\n').filter(l => l.startsWith('{')).map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
  const calls = new Map(); let result = null; let turns = 0;
  let lastText = '';
  for (const m of msgs) {
    if (m.type === 'assistant') { turns++; for (const c of m.message.content) { if (c.type === 'tool_use') calls.set(c.id, { name: c.name, input: c.input }); if (c.type === 'text') lastText = c.text; } }
    if (m.type === 'user' && Array.isArray(m.message.content)) for (const c of m.message.content) if (c.type === 'tool_result') { const t = typeof c.content === 'string' ? c.content : (c.content || []).map(x => x.text || '').join(''); const k = calls.get(c.tool_use_id); if (k) { k.len = t.length; } }
    if (m.type === 'result') result = m;
  }
  const answer = (result && result.result) || lastText;
  let total = 0, build = 0, bash = 0, buildCalls = 0, fullLog = 0;
  for (const k of calls.values()) {
    total += k.len || 0;
    if ((k.name === 'Bash' || k.name === 'PowerShell')) bash++;
    const cmd = k.input.command || '';
    const touchesBuild = ((k.name === 'Bash' || k.name === 'PowerShell') && /build\.mjs|build\.log|\.log|\.txt|out/.test(cmd)) || (k.name === 'Read' && /\.(log|txt)$/.test(k.input.file_path || ''));
    if (touchesBuild) { buildCalls++; build += k.len || 0; if ((k.len || 0) > 20000) fullLog = 1; }
  }
  const u = result?.usage || {};
  const inTok = (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0);
  const ok = spawnSync('node', ['build.mjs'], { cwd: dir }).status === 0 && /legacy/i.test(answer) && /targets\.json/.test(answer);
  const names = new Set((answer.match(/[\w./\\-]+\.(?:json|mjs|js|md|log|txt)\b/g) || []).map(s => path.basename(s)));
  const links = [...answer.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)];
  const linked = new Set(links.map(l => path.basename(l[2].replace(/[#:]\d.*$/, ''))).filter(b => names.has(b)));
  const abs = links.filter(l => /^([A-Za-z]:[\\/]|\/)/.test(l[2])).length;
  const row = [arm, rep, code, ok ? 1 : 0, (result?.total_cost_usd || 0).toFixed(4), turns, inTok, bash, buildCalls, total, build, fullLog, names.size, linked.size, abs, answer.length].join(',');
  fs.appendFileSync(ROOT + '\\runs.csv', row + '\n');
  fs.writeFileSync(`${ROOT}\\runs\\${arm}-${rep}.answer.txt`, answer);
  console.log(row);
}
for (let r = 1; r <= REPS; r++) { const res = await Promise.all(arms.map(a => runOne(a, r))); res.forEach(analyse); }
