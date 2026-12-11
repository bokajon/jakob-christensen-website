import fs from 'fs';
let s=12345; const r=()=> (s=(s*1103515245+12345)&0x7fffffff)/0x7fffffff;
const words=['alpha','beta','gamma','delta','orbit','lumen','quartz','ember','fjord','cinder','vector','mosaic','harbor','nimbus','sprout','tundra'];
const w=()=>words[Math.floor(r()*words.length)];
fs.mkdirSync('repo/src',{recursive:true});
const codes={};
for(let i=1;i<=24;i++){
  let out=`// module ${i}\n`;
  const code=`${w().toUpperCase()}-${Math.floor(r()*9000+1000)}`;
  codes[i]=code;
  for(let j=0;j<110;j++){
    out+=`export function ${w()}_${i}_${j}(${w()}, ${w()}) { return (${w()} * ${Math.floor(r()*997)}) + ${Math.floor(r()*99999)} - "${w()}-${Math.floor(r()*99999)}".length; }\n`;
    if(j===55) out+=`export const MODULE_${i}_ACCESS_CODE = "${code}";\n`;
  }
  fs.writeFileSync(`repo/src/mod${String(i).padStart(2,'0')}.js`,out);
}
fs.writeFileSync('codes.json',JSON.stringify(codes));
