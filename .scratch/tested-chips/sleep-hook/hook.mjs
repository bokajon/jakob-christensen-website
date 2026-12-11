import fs from 'fs';
let s='';for await(const c of process.stdin)s+=c;
const j=JSON.parse(s),ti=j.tool_input||{},cmd=ti.command||'';
const m=[...cmd.matchAll(/(?:\bsleep|Start-Sleep(?:\s+-(?:Seconds|s))?)\s+(\d+(?:\.\d+)?)/gi)];
const long=m.some(x=>parseFloat(x[1])>=2);
if(long&&!ti.run_in_background){
  fs.appendFileSync(process.env.HOOKLOG||'hook.log',cmd.replace(/\s+/g,' ')+'\n');
  console.error('Blocked: do not wait with a long sleep in the foreground. Run the wait with run_in_background: true (you are notified when it exits) or check the file once without sleeping.');
  process.exit(2);
}
