import {spawnSync} from 'child_process';import fs from 'fs';
const dir='D:/Temp/tested-chips/mcp/';
const groups=['none','three','eight'], ts=['default','off'];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function one(g,t){
  const env={...process.env}; if(t==='off') env.ENABLE_TOOL_SEARCH='false'; else delete env.ENABLE_TOOL_SEARCH;
  const r=spawnSync('claude',['-p','say ok','--model','haiku','--output-format','json','--strict-mcp-config','--mcp-config',dir+g+'.json'],{cwd:dir+'sandbox',env,encoding:'utf8',input:'',shell:true,timeout:180000});
  try{return JSON.parse(r.stdout)}catch{return {is_error:true,result:(r.stdout||'')+(r.stderr||'')}}
}
// wait until limit lifted
for(;;){const j=one('none','default'); if(!j.is_error){console.log('probe ok');break} console.log(new Date().toISOString(),'blocked',String(j.result).slice(0,80)); await sleep(300000);}
const rows=['rep,group,tool_search,input_tokens,cache_write_tokens,cache_read_tokens,output_tokens,cost_usd,num_turns,is_error'];
let total=0;
for(let rep=1;rep<=5;rep++)for(const t of ts)for(const g of groups){
  if(total>1.8){console.log('cap');break}
  const j=one(g,t),u=j.usage||{};total+=j.total_cost_usd||0;
  rows.push([rep,g,t,u.input_tokens,u.cache_creation_input_tokens,u.cache_read_input_tokens,u.output_tokens,j.total_cost_usd,j.num_turns,!!j.is_error].join(','));
  fs.writeFileSync(dir+'runs.csv',rows.join('\n')+'\n');console.log(rows.at(-1));
}
console.log('total',total);
