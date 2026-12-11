import {spawn} from 'child_process'; import fs from 'fs';
const codes=JSON.parse(fs.readFileSync('codes.json','utf8'));
const N=12, ASK=[3,7,11], IDLE_MIN=+(process.env.IDLE_MIN||65), CTRL_MIN=3;
const log=(...a)=>fs.appendFileSync('run.log',new Date().toISOString()+' '+a.join(' ')+'\n');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function cl(prompt,extra=[]){return new Promise(res=>{
  const p=spawn('claude.cmd',['-p','--model','sonnet','--output-format','json','--allowedTools','Read','--max-turns','20',...extra],{cwd:'repo',shell:true});
  let o='';p.stdout.on('data',d=>o+=d);p.stderr.on('data',()=>{});p.on('close',()=>{try{res(JSON.parse(o))}catch(e){res({is_error:true,result:o})}});
  p.stdin.end(prompt);});}
const files=Array.from({length:N},(_,i)=>`src/mod${String(i+1).padStart(2,'0')}.js`).join(', ');
const BUILD=`Read every one of these files with the Read tool, one by one: ${files}. Pay attention to the MODULE_n_ACCESS_CODE constant in each. When done, answer only 'done'.`;
const Q=`Without using any tools: what are the MODULE_n_ACCESS_CODE values of modules ${ASK.join(', ')}? Answer with exactly one line per module in the form 'N: CODE' and nothing else.`;
const handoff=`Handoff from a previous session: it read src/mod01.js to src/mod12.js of this repo. Each file defines one constant MODULE_n_ACCESS_CODE. The values it found were:\n`+Array.from({length:N},(_,i)=>`module ${i+1}: ${codes[i+1]}`).join('\n')+`\n\n`;
const rows=[];
function rec(rep,cond,idle,j,build){
  const u=j.usage||{},c=u.cache_creation||{};
  const ok=ASK.every(k=>new RegExp(`${k}\\s*:\\s*${codes[k]}`).test(j.result||''))&&!j.is_error;
  const r=[rep,cond,idle,u.input_tokens,u.cache_creation_input_tokens,c.ephemeral_1h_input_tokens,c.ephemeral_5m_input_tokens,u.cache_read_input_tokens,u.output_tokens,(j.total_cost_usd||0).toFixed(4),ok,j.is_error?'ERROR':''];
  rows.push(r);log('ROW',r.join(','));
  fs.writeFileSync('runs.csv','rep,condition,idle_minutes,uncached_input_tokens,cache_write_tokens,cache_write_1h,cache_write_5m,cache_read_tokens,output_tokens,cost_usd,correct,note\n'+rows.map(x=>x.join(',')).join('\n')+'\n');}
const sessions={};
async function build(name){const j=await cl(BUILD);sessions[name]={id:j.session_id,t:Date.now()};
  log('BUILD',name,j.session_id,j.total_cost_usd,JSON.stringify(j.usage),j.is_error?j.result:'');
  fs.appendFileSync('build.csv',`${name},${j.session_id},${j.total_cost_usd},${j.usage?.cache_creation_input_tokens},${j.usage?.cache_read_input_tokens}\n`);}
await Promise.all(['rep1','rep2','rep3','control'].map(build));
const ctx=Object.values(sessions).length; 
// control
async function ctrl(){const s=sessions.control;await sleep(Math.max(0,s.t+CTRL_MIN*60e3-Date.now()));
  const j=await cl(Q,['--resume',s.id]);rec('control','resume_before_expiry',((Date.now()-s.t)/60e3).toFixed(1),j);}
async function rep(n){const s=sessions['rep'+n];await sleep(Math.max(0,s.t+IDLE_MIN*60e3-Date.now()));
  const idle=((Date.now()-s.t)/60e3).toFixed(1);
  const a=await cl(Q,['--resume',s.id]);rec(n,'resume_after_expiry',idle,a);
  const b=await cl(handoff+Q);rec(n,'fresh_with_handoff','',b);}
await Promise.all([ctrl(),rep(1),rep(2),rep(3)]);
log('ALLDONE');
