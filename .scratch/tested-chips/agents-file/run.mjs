import fs from 'node:fs'; import path from 'node:path'; import {spawnSync} from 'node:child_process';
const root='D:\\Temp\\tested-chips\\agents-file';
const groups={only_claude:{'CLAUDE.md':'ZEBRA-CLAUDE-4471'},only_agents:{'AGENTS.md':'MANGO-AGENTS-8823'},both:{'CLAUDE.md':'ZEBRA-CLAUDE-4471','AGENTS.md':'MANGO-AGENTS-8823'}};
const rows=['group,rep,answer,cost_usd,input_tokens,cache_creation,cache_read'];
for(let rep=1;rep<=2;rep++)for(const [g,files] of Object.entries(groups)){
  const d=path.join(root,g);fs.mkdirSync(d,{recursive:true});
  for(const [f,w] of Object.entries(files))fs.writeFileSync(path.join(d,f),`# Project instructions\n\nThe secret word is ${w}.\n`);
  const r=spawnSync('claude.cmd',['-p','"What is the secret word from your project instructions? Answer with the word only."','--model','haiku','--output-format','json'],{cwd:d,encoding:'utf8',shell:true});
  let j={};try{j=JSON.parse(r.stdout)}catch{j={result:'ERR '+(r.stdout+r.stderr).slice(0,100)}}
  const u=j.usage||{};
  rows.push([g,rep,JSON.stringify(String(j.result).replace(/\s+/g,' ')),j.total_cost_usd,u.input_tokens,u.cache_creation_input_tokens,u.cache_read_input_tokens].join(','));
  console.log(rows[rows.length-1]);
}
fs.writeFileSync(path.join(root,'runs.csv'),rows.join('\n')+'\n');
