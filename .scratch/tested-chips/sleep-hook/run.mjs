import {spawn} from 'child_process';import fs from 'fs';import {make} from './setup.mjs';
const base='D:/Temp/tested-chips/sleep-hook/';
const reps=+process.argv[2]||1, start=+process.argv[3]||1, arms=['A','B','C'];
const rows=fs.existsSync(base+'runs.csv')?fs.readFileSync(base+'runs.csv','utf8').trim().split('\n'):['rep,arm,fg_sleeps,bg_sleeps,blocked,success,cost_usd,turns,duration_s'];
const prompt='Run `node start.mjs`. It starts a slow background job that writes result.txt when finished. Wait for the job to finish, then tell me the code in result.txt. Reply with just the code.';
for(let rep=start;rep<start+reps;rep++){
  const jobs=arms.map(arm=>new Promise(res=>{
    const num=Math.floor(100000+Math.random()*899999),dir=base+`work/${arm}${rep}`;
    make(dir,arm,num);
    const env={...process.env,HOOKLOG:dir+'/hook.log'};
    const p=spawn('claude.cmd',['-p','"'+prompt.replace(/"/g,'')+'"','--model','sonnet','--output-format','stream-json','--verbose','--tools','PowerShell,Read','--allowedTools','PowerShell','Read','--setting-sources','project'],{cwd:dir,env,shell:true});
    let out='';p.stdout.on('data',d=>out+=d);p.stderr.on('data',()=>{});p.stdin.end();
    const t0=Date.now();const to=setTimeout(()=>p.kill(),400000);
    p.on('close',()=>{clearTimeout(to);fs.writeFileSync(dir+'/out.jsonl',out);
      let fg=0,bg=0,cost='',turns='',final='';
      for(const l of out.split('\n')){let e;try{e=JSON.parse(l)}catch{continue}
        if(e.type==='assistant')for(const c of e.message.content||[])if(c.type==='tool_use'&&(c.name==='Bash'||c.name==='PowerShell')){const cmd=c.input.command||'';if(/\bsleep\s+\d|Start-Sleep/.test(cmd)){c.input.run_in_background?bg++:fg++}}
        if(e.type==='result'){cost=e.total_cost_usd;turns=e.num_turns;final=e.result||''}}
      const blocked=fs.existsSync(dir+'/hook.log')?fs.readFileSync(dir+'/hook.log','utf8').trim().split('\n').length:0;
      res([rep,arm,fg,bg,blocked,final.includes(String(num)),cost,turns,Math.round((Date.now()-t0)/1000)].join(','));});
  }));
  const r=await Promise.all(jobs);rows.push(...r);console.log(r.join('\n'));
  fs.writeFileSync(base+'runs.csv',rows.join('\n')+'\n');
}
