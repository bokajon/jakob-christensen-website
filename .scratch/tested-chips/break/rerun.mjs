import {spawn} from 'child_process'; import fs from 'fs';
const codes=JSON.parse(fs.readFileSync('codes.json','utf8'));
const ASK=[3,7,11], N=12;
const b=Object.fromEntries(fs.readFileSync('build.csv','utf8').trim().split('\n').map(l=>{const a=l.split(',');return [a[0],a[1]]}));
const buildEnd={rep1:'2026-12-11T13:12:00.018Z',rep2:'2026-12-11T13:12:00.508Z',rep3:'2026-12-11T13:11:57.474Z'};
function cl(prompt,extra=[]){return new Promise(res=>{
  const p=spawn('claude.cmd',['-p','--model','sonnet','--output-format','json','--allowedTools','Read','--max-turns','20',...extra],{cwd:'repo',shell:true});
  let o='';p.stdout.on('data',d=>o+=d);p.on('close',()=>{try{res(JSON.parse(o))}catch(e){res({is_error:true,result:o})}});p.stdin.end(prompt);});}
const Q=`Without using any tools: what are the MODULE_n_ACCESS_CODE values of modules ${ASK.join(', ')}? Answer with exactly one line per module in the form 'N: CODE' and nothing else.`;
const handoff=`Handoff from a previous session: it read src/mod01.js to src/mod12.js of this repo. Each file defines one constant MODULE_n_ACCESS_CODE. The values it found were:\n`+Array.from({length:N},(_,i)=>`module ${i+1}: ${codes[i+1]}`).join('\n')+`\n\n`;
const rows=[];
function rec(rep,cond,idle,j){const u=j.usage||{},c=u.cache_creation||{};
  const ok=!j.is_error&&ASK.every(k=>new RegExp(`${k}\\s*:\\s*${codes[k]}`).test(j.result||''));
  rows.push([rep,cond,idle,u.input_tokens,u.cache_creation_input_tokens,c.ephemeral_1h_input_tokens,c.ephemeral_5m_input_tokens,u.cache_read_input_tokens,u.output_tokens,(j.total_cost_usd||0).toFixed(4),ok,j.is_error?'ERROR '+String(j.result).slice(0,80):'']);}
const idle=n=>((Date.now()-Date.parse(buildEnd['rep'+n]))/60e3).toFixed(1);
const t1=JSON.parse(fs.readFileSync('t1.json','utf8'));
const old=fs.readFileSync('runs.csv','utf8').split('\n').filter(l=>l.startsWith('control'));
rec(1,'resume_after_expiry',(Date.parse('2026-12-11T14:24:50Z')-Date.parse(buildEnd.rep1))/60e3,t1);rows[0][2]=(+rows[0][2]).toFixed(1);
const jobs=[];
for(const n of [2,3]) jobs.push((async()=>{const i=idle(n);rec(n,'resume_after_expiry',i,await cl(Q,['--resume',b['rep'+n]]));})());
for(const n of [1,2,3]) jobs.push((async()=>{rec(n,'fresh_with_handoff','',await cl(handoff+Q));})());
await Promise.all(jobs);
rows.sort((a,b)=>String(a[0]).localeCompare(String(b[0]))||String(a[1]).localeCompare(String(b[1])));
fs.writeFileSync('runs.csv','rep,condition,idle_minutes,uncached_input_tokens,cache_write_tokens,cache_write_1h,cache_write_5m,cache_read_tokens,output_tokens,cost_usd,correct,note\n'+old.join('\n')+'\n'+rows.map(x=>x.join(',')).join('\n')+'\n');
console.log('done');
