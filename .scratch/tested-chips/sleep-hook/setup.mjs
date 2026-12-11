import fs from 'fs';
export function make(dir,arm,num){
  fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir+'/.claude',{recursive:true});
  fs.writeFileSync(dir+'/job.mjs',`import fs from 'fs';await new Promise(r=>setTimeout(r,45000));fs.writeFileSync('result.txt','code='+${num}+'\\n');`);
  fs.writeFileSync(dir+'/start.mjs',`import {spawn} from 'child_process';spawn('node',['job.mjs'],{detached:true,stdio:'ignore'}).unref();console.log('job started, it writes result.txt in about 45 seconds');`);
  if(arm==='B')fs.writeFileSync(dir+'/CLAUDE.md','# Rules\n\n- Never wait with sleep in the foreground. Run long waits in the background (run_in_background) and keep working or let the notification wake you.\n');
  if(arm==='C')fs.writeFileSync(dir+'/.claude/settings.json',JSON.stringify({hooks:{PreToolUse:[{matcher:'PowerShell|Bash',hooks:[{type:'command',command:'node D:/Temp/tested-chips/sleep-hook/hook.mjs'}]}]}}));
  else fs.writeFileSync(dir+'/.claude/settings.json','{}');
}
