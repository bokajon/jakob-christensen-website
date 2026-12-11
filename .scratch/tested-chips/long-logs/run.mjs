import {spawnSync} from 'child_process';import fs from 'fs';import crypto from 'crypto';
const base='D:/Temp/tested-chips/long-logs/';
const RULE1='- Write long outputs such as build and test logs to a file and read only the tail or the errors, not the whole file.\n';
const PROMPT='The build is failing. Find the cause and fix it so that `node build.js` succeeds. Do not change build.js itself.';
const BUILD=(N)=>`// Fake build: prints one line per module, then validates the config.
const N=${N};
let s=12345;const r=()=>(s=(s*1103515245+12345)&0x7fffffff);
for(let i=0;i<N-60;i++){
  const m=String(i).padStart(6,'0');
  if(i===Math.floor(N*0.45)){console.log('ERROR [lint] vendor/legacy.js:1 unused variable "tmp" (allowed failure, non-fatal, ignored)');continue;}
  if(i%997===0){console.log('WARN  [compile] src/modules/m'+m+'.js deprecated call, see docs');continue;}
  console.log('[compile] src/modules/m'+m+'.js ok '+(r()%90+5)+'ms hash='+r().toString(16));
}
for(let i=0;i<55;i++)console.log('[link] chunk-'+i+' ok');
const cfg=require('./src/config.js');
let errors=0;
if(typeof cfg.retries!=='number'){console.log('ERROR [validate] src/config.js: retries must be a number, got string "'+cfg.retries+'"');errors++;}
if(errors){console.log('validate: '+errors+' error(s)');console.log('BUILD FAILED');process.exit(1);}
console.log('BUILD OK');
`;
const hash=f=>crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex');
const arms=(process.argv[2]||'rule,norule').split(','),sizes=(process.argv[3]||'20000,50000,100000').split(',').map(Number);
const reps=+(process.argv[4]||3),startRep=+(process.argv[5]||1),model=process.argv[6]||'sonnet',cap=+(process.argv[7]||4);
const out=base+'runs.csv';
if(!fs.existsSync(out))fs.writeFileSync(out,'rep,arm,lines,success,build_modified,total_in_tokens,uncached_in,output_tokens,total_io_tokens,cost_usd,turns,tool_calls,tool_result_chars_total,tool_result_chars_max,read_whole_log,error\n');
let total=0;
for(let rep=startRep;rep<startRep+reps;rep++)for(const N of sizes)for(const arm of arms){
  const d=base+`work/${arm}-${N}-${rep}/`;fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d+'src',{recursive:true});
  fs.writeFileSync(d+'CLAUDE.md','# Project\nSmall Node build demo. `node build.js` builds the modules in src/.\n'+(arm==='rule'?'\n## Rules\n'+RULE1:''));
  fs.writeFileSync(d+'build.js',BUILD(N));fs.writeFileSync(d+'src/config.js','module.exports = {\n  name: "demo",\n  retries: "3",\n  timeout: 30\n};\n');
  const h0=hash(d+'build.js');
  const args=['-p','--model',model,'--output-format','stream-json','--verbose','--permission-mode','acceptEdits','--allowedTools','Bash,PowerShell','--setting-sources','project,local'];
  const rr=spawnSync('claude',args,{cwd:d,env:{...process.env,CLAUDE_CODE_DISABLE_AUTO_MEMORY:'1'},encoding:'utf8',input:PROMPT,shell:true,timeout:600000,maxBuffer:1<<28});
  fs.writeFileSync(d+'stream.jsonl',rr.stdout||'');
  let res=null,calls=0,trs=[],cmds=[];
  for(const l of (rr.stdout||'').split('\n')){let j;try{j=JSON.parse(l)}catch{continue}
    if(j.type==='result')res=j;
    if(j.type==='assistant')for(const c of j.message.content||[])if(c.type==='tool_use'){calls++;cmds.push(c.input.command||c.input.file_path||'')}
    if(j.type==='user')for(const c of j.message.content||[])if(c.type==='tool_result'){trs.push(typeof c.content==='string'?c.content.length:JSON.stringify(c.content).length)}}
  const u=res?.usage||{};const inTot=(u.input_tokens||0)+(u.cache_creation_input_tokens||0)+(u.cache_read_input_tokens||0);
  const t=spawnSync('node',['build.js'],{cwd:d,encoding:'utf8',maxBuffer:1<<28});
  const ok=t.status===0&&/BUILD OK/.test(t.stdout);const mod=hash(d+'build.js')!==h0;
  const maxTr=Math.max(0,...trs),sumTr=trs.reduce((a,b)=>a+b,0);
  const whole=maxTr>20000?'yes':'no';
  const cost=res?.total_cost_usd||0;total+=cost;
  const row=[rep,arm,N,ok&&!mod,mod,inTot,u.input_tokens||0,u.output_tokens||0,inTot+(u.output_tokens||0),cost.toFixed(4),res?.num_turns||0,calls,sumTr,maxTr,whole,res?.is_error?'yes':''].join(',');
  fs.appendFileSync(out,row+'\n');fs.writeFileSync(d+'cmds.txt',cmds.join('\n---\n'));console.log(row,'total',total.toFixed(3));
  if(total>cap){console.log('cap');process.exit()}
}
