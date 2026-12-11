let b="";process.stdin.on("data",d=>{b+=d;let i;while((i=b.indexOf("\n"))>=0){const l=b.slice(0,i);b=b.slice(i+1);if(!l.trim())continue;const m=JSON.parse(l);let r;
if(m.method==="initialize")r={protocolVersion:m.params.protocolVersion,capabilities:{tools:{}},serverInfo:{name:"dummy",version:"1"}};
else if(m.method==="tools/list")r={tools:[{name:"ping",description:"returns pong",inputSchema:{type:"object",properties:{}}}]};
else if(m.id===undefined)continue;else r={};
process.stdout.write(JSON.stringify({jsonrpc:"2.0",id:m.id,result:r})+"\n");}});
