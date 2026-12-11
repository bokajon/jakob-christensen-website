import fs from 'node:fs'; import os from 'node:os';
const Q=Object.fromEntries(JSON.parse(fs.readFileSync('questions.json','utf8')).map(q=>[q.id,q]));
const rows=[['question','group','rep','helpers_started','helper_model_set','searches_before_first_helper','tool_calls','answer_correct','correct_parts','parts','input_tokens','cache_write_tokens','cache_read_tokens','output_tokens','total_tokens','cost_usd']];
const lastJson=t=>{const i=t.lastIndexOf('{"');for(let s=t.indexOf('{');s>=0;s=t.indexOf('{',s+1)){try{return JSON.parse(t.slice(s,t.lastIndexOf('}')+1))}catch(e){}}return null};
for(const f of fs.readdirSync('main').sort()){const r=JSON.parse(fs.readFileSync('main/'+f,'utf8'));const o=JSON.parse(r.stdout);
 const dir=os.homedir()+`/.claude/projects/D--Temp-tested-chips-helpers-repo-${r.group}/`;let calls=0,helpers=0,modelSet=0,pre=0;
 const tp=dir+o.session_id+'.jsonl';
 if(fs.existsSync(tp)){for(const l of fs.readFileSync(tp,'utf8').split('\n')){if(!l)continue;let e;try{e=JSON.parse(l)}catch{continue}
  const c=e.message?.content;if(e.type!=='assistant'||!Array.isArray(c))continue;for(const b of c)if(b.type==='tool_use'){calls++;if(b.name==='Agent'||b.name==='Task'){helpers++;if(b.input?.model)modelSet++}else if(!helpers)pre++}}}else console.error('no transcript',f);
 const ans=lastJson(o.result.slice(o.result.lastIndexOf('{')-0>=0?o.result.indexOf('{'):0).replace(/```/g,''));
 const truth=Q[r.qid].truth;let ok=0;const n=Object.keys(truth).length;if(ans)for(const k of Object.keys(truth))if(ans[k]===truth[k])ok++;
 const u=o.usage;const tot=u.input_tokens+u.cache_creation_input_tokens+u.cache_read_input_tokens+u.output_tokens;
 rows.push([r.qid,r.group,r.rep,helpers,modelSet,helpers?pre:'',calls,ok===n?1:0,ok,n,u.input_tokens,u.cache_creation_input_tokens,u.cache_read_input_tokens,u.output_tokens,tot,o.total_cost_usd.toFixed(4)])}
fs.writeFileSync('runs.csv',rows.map(r=>r.join(',')).join('\n')+'\n');
const d=rows.slice(1);for(const g of ['none','rules']){const x=d.filter(r=>r[1]===g);const cs=x.map(r=>+r[15]);const m=cs.reduce((a,b)=>a+b)/cs.length;
 console.log(g,'n',x.length,'helpers',x.reduce((a,r)=>a+r[3],0),'correct',x.filter(r=>r[7]).length,'parts',x.reduce((a,r)=>a+r[8],0)+'/'+x.reduce((a,r)=>a+r[9],0),'mean$',m.toFixed(4),'mean tokens',Math.round(x.reduce((a,r)=>a+r[14],0)/x.length),'mean calls',(x.reduce((a,r)=>a+r[6],0)/x.length).toFixed(1),'sum$',cs.reduce((a,b)=>a+b).toFixed(2))}
// bootstrap CI for cost diff (rules - none), paired by question x rep
const key=r=>r[0]+r[2];const A=Object.fromEntries(d.filter(r=>r[1]==='none').map(r=>[key(r),+r[15]])),B=Object.fromEntries(d.filter(r=>r[1]==='rules').map(r=>[key(r),+r[15]]));
const diffs=Object.keys(A).map(k=>B[k]-A[k]);const mean=a=>a.reduce((x,y)=>x+y)/a.length;let s=1;const rnd=()=>(s=(s*1103515245+12345)&0x7fffffff)/0x7fffffff;const bs=[];for(let i=0;i<10000;i++){const t=[];for(let j=0;j<diffs.length;j++)t.push(diffs[Math.floor(rnd()*diffs.length)]);bs.push(mean(t))}bs.sort((a,b)=>a-b);
console.log('diff mean',mean(diffs).toFixed(4),'95% CI',bs[250].toFixed(4),bs[9750].toFixed(4));
const dt=Object.keys(A).length;
