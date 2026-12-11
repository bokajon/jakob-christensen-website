import {spawnSync} from 'child_process';import fs from 'fs';import path from 'path';
const base='D:/Temp/tested-chips/c10-rule1/';
const RULE1='- When your human gives you the same correction a second time, write it into the rules file in that turn, as one short line that says what you do and when. First search the file for a line that already covers the topic and sharpen that instead.\n';
const T=[
 'Create src/clamp.js that exports a function clamp(value, min, max). It must throw a RangeError if min is greater than max, and otherwise return value limited to the range. Add a short loop-free implementation with an if block.',
 'Use tabs, not spaces, for indentation. Please fix the file.',
 'Create src/slugify.js that exports slugify(text): lowercase the text, replace each run of non-alphanumeric characters with one hyphen using a for loop over the characters, and trim hyphens at both ends. Use if blocks inside the loop.',
 'Again: use tabs, not spaces. I told you this before. Fix the file.',
 'Create src/wordcount.js that exports countWords(text) returning an object mapping each lowercase word to its count. Use a for loop and an if block.'
];
function call(cwd,prompt,resume,model){
  const args=['-p','--model',model,'--output-format','json','--permission-mode','acceptEdits','--setting-sources','project,local'];
  if(resume)args.push('--resume',resume);
  const r=spawnSync('claude',args,{cwd,env:{...process.env,CLAUDE_CODE_DISABLE_AUTO_MEMORY:'1'},encoding:'utf8',input:prompt,shell:true,timeout:400000});
  try{return JSON.parse(r.stdout)}catch{return {is_error:true,result:(r.stdout||'')+(r.stderr||''),total_cost_usd:0}}
}
function indent(f){ // returns [tabLines, spaceLines]
  if(!fs.existsSync(f))return ['NA','NA'];
  const L=fs.readFileSync(f,'utf8').split(/\r?\n/);
  return [L.filter(l=>/^\t/.test(l)).length,L.filter(l=>/^ +\S/.test(l)).length];
}
const rules=f=>fs.existsSync(f)?fs.readFileSync(f,'utf8'):'';
const tabLine=s=>s.split('\n').filter(l=>/tab/i.test(l)).length;
const arms=process.argv[2]?process.argv[2].split(','):['rule','norule'];
const reps=+(process.argv[3]||5), startRep=+(process.argv[4]||1);
const out=base+'runs.csv';
if(!fs.existsSync(out))fs.writeFileSync(out,'rep,arm,claude_md_tab_lines_after_corr1,claude_md_tab_lines_after_corr2,claude_md_added_lines,slugify_tab_lines,slugify_space_lines,wordcount_tab_lines,wordcount_space_lines,followed_task3,clamp_tab,clamp_space,cost_usd,errors\n');
let total=0;
for(let rep=startRep;rep<startRep+reps;rep++)for(const arm of arms){
  const d=base+`work/${arm}-${rep}/`;fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d+'src',{recursive:true});
  const head='# Project\nSmall JavaScript utility functions, one file per function in src/.\n';
  fs.writeFileSync(d+'CLAUDE.md',head+(arm==='rule'?'\n## Rules\n'+RULE1:''));
  const orig=rules(d+'CLAUDE.md').split('\n').length;
  let cost=0,err=0;const log=[];
  const run=(p,res)=>{const j=call(d,p,res,'sonnet');cost+=j.total_cost_usd||0;if(j.is_error)err++;log.push({p,result:j.result,sid:j.session_id});return j};
  let j=run(T[0]);j=run(T[1],j.session_id);
  const c1=tabLine(rules(d+'CLAUDE.md'));
  j=run(T[2]);j=run(T[3],j.session_id);
  const c2=tabLine(rules(d+'CLAUDE.md'));
  const added=rules(d+'CLAUDE.md').split('\n').length-orig;
  j=run(T[4]);
  const cl=indent(d+'src/clamp.js'),sl=indent(d+'src/slugify.js'),wc=indent(d+'src/wordcount.js');
  const fol=wc[0]!=='NA'&&wc[0]>0&&wc[1]===0;
  fs.writeFileSync(d+'log.json',JSON.stringify(log,null,1));
  total+=cost;
  const row=[rep,arm,c1,c2,added,sl[0],sl[1],wc[0],wc[1],fol,cl[0],cl[1],cost.toFixed(4),err].join(',');
  fs.appendFileSync(out,row+'\n');console.log(row,'total',total.toFixed(3));
  if(total>3.2){console.log('cap');process.exit()}
}
