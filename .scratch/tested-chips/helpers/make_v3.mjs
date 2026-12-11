import fs from 'node:fs'; import path from 'node:path';
const root='D:/Temp/tested-chips/helpers/repo-none';
const walk=(d,o=[])=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){if(e.name==='.git')continue;const p=path.join(d,e.name);e.isDirectory()?walk(p,o):o.push(p)}return o};
const rel=p=>path.relative(root,p).split(path.sep).join('/');
const text=new Map(walk(root).filter(p=>/\.(tsx?|mjs|js|json|css)$/.test(p)).map(p=>[rel(p),fs.readFileSync(p,'utf8')]));
const cand=[];
for(const [f,s] of text){if(!/\.tsx?$/.test(f)||/\.test\./.test(f))continue;const L=s.split('\n');
 for(let i=1;i<L.length;i++){const m=L[i].match(/^export (?:async )?(?:const|function) ([a-zA-Z]\w{5,})\b/);if(!m)continue;
  let c=[];for(let j=i-1;j>=0&&/^\s*(\/\/|\*|\/\*)/.test(L[j]);j--)c.unshift(L[j].replace(/^\s*(\/\/+|\/?\*+\/?)\s?/,''));
  const d=c.join(' ').trim();if(d.length<50||d.length>260||/[A-Za-z]+\.(tsx?|json)/.test(d))continue;
  const n=m[1];if([...text.keys()].filter(g=>text.get(g).includes(n)).length===1&&!d.includes(n))cand.push([n,f,d])}}
console.error('cand',cand.length);
let seed=11;const rnd=()=>(seed=(seed*1103515245+12345)&0x7fffffff)/0x7fffffff;cand.sort(()=>rnd()-.5);
const by={};for(const u of cand)(by[u[1].split('/').slice(0,2).join('/')]??=[]).push(u);
const pool=[];let more=true;while(more){more=false;for(const k of Object.keys(by))if(by[k].length){pool.push(by[k].pop());more=true}}
const per=Math.min(20,Math.floor(pool.length/5));console.error('per',per);
const Q=[];for(let i=0;i<5;i++){const it=pool.slice(i*per,i*per+per);
Q.push({id:'q'+(i+1),prompt:`Read-only question, change nothing. This repository is large and holds a game, its tools and a library app. Each of the following ${per} descriptions matches code in exactly one file of the repository, and the code is used nowhere else. Find that file for each description, by what the code does, the names are not given:\n${it.map((x,k)=>`${k+1}. ${x[2]}`).join('\n')}\nAnswer with one JSON object on the last line of your reply, keys are the numbers "1" to "${per}", values are the file paths relative to the repository root.`,truth:Object.fromEntries(it.map((x,k)=>[String(k+1),x[1]]))})}
fs.writeFileSync('questions.json',JSON.stringify(Q,null,1));console.log(Q[0].prompt);
