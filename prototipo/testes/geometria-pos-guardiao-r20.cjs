'use strict';
const fs=require('node:fs'),path=require('node:path');
require('../mundo-dados');require('../interiores-programa');
const A=require('../aventura'),E=require('../estado'),P=require('../piso-caverna'),M=require('../mundo');
require('../aldeia');require('../mochila');
const dest=path.resolve(__dirname,'../evidencia/pos-correcoes/campanha-45-r20/saida');
const raw=fs.readFileSync(path.resolve(dest,'../../campanha-45-r19/partida-final.json'),'utf8');
const out=[],gap=(a,b)=>Math.hypot((a.x-b.x)*3072,(a.y-b.y)*2048);
for(const floor of [80,90]){
  const arrival=P.patamar('ascent'),stair={...P.patamar('descent'),stair:true};
  for(let run=77;run<=94;run++){
    const s=E.carregar('teste',{getItem:()=>raw}),a=s.adv;
    s.scene='cave';Object.assign(a,{run,floor,visited:{}});A.view(s);
    const f=a.visited[run+'-'+floor],boss=f.enemies.find(e=>e.boss),nav={nodes:f.nodes};
    const check=(start,end)=>{
      const steps=M.path(nav,start,end);
      const length=steps.reduce((v,p,i)=>v+gap(p,steps[i-1]||start),0);
      return {distance:Math.round(length),steps:steps.length,lastGap:steps.length?+gap(steps.at(-1),end).toFixed(1):null,
        lastVisible:!!steps.length&&A.sight(s,steps.at(-1),end)};
    };
    const ingress=check(arrival,boss),exit=check(boss,stair);
    out.push({world:a.world,run,floor,enemies:f.enemies.length,groups:new Set(f.enemies.map(e=>e.pack).filter(Boolean)).size,
      boss:boss.type,bossX:boss.x,bossY:boss.y,approach:ingress,escape:exit});
  }
}
fs.writeFileSync(path.join(dest,'geometria.json'),JSON.stringify(out,null,2)+'\n');
console.table(out.filter(r=>!r.approach.steps||!r.escape.steps||r.escape.lastGap>1||!r.escape.lastVisible).map(r=>({floor:r.floor,run:r.run,toBoss:r.approach.steps,toExit:r.escape.steps,finalGap:r.escape.lastGap})));
console.log('Andares observados:',out.length);
