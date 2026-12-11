import fs from 'fs';
const base='D:/Temp/tested-chips/mcp/node_modules/@modelcontextprotocol/';
const s={
 everything:['server-everything','stdio'],memory:['server-memory'],filesystem:['server-filesystem','D:/Temp/tested-chips/mcp/sandbox'],seqthink:['server-sequential-thinking']};
const mk=(name,key)=>{const [pkg,...a]=s[key];return [name,{command:'node',args:[base+pkg+'/dist/index.js',...a]}]};
const three=['memory','filesystem','seqthink'].map(k=>mk(k,k));
const eight=[...three,mk('everything','everything'),mk('memory2','memory'),mk('filesystem2','filesystem'),mk('seqthink2','seqthink'),mk('everything2','everything')];
fs.writeFileSync('none.json',JSON.stringify({mcpServers:{}}));
fs.writeFileSync('three.json',JSON.stringify({mcpServers:Object.fromEntries(three)}));
fs.writeFileSync('eight.json',JSON.stringify({mcpServers:Object.fromEntries(eight)}));
