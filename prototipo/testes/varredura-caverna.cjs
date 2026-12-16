'use strict';
const {source}=require('./artifice-r22.cjs'),{setup,tracker}=require('./vistoria-caverna.cjs');
const A=require('../aventura'),P=require('../piso-caverna'),fs=require('node:fs'),path=require('node:path');
const rows=[];
for(const world of [1492271417,713,20261216])for(let floor=1;floor<=101;floor++){
 const s=JSON.parse(source);s.adv.world=world;
 const sim={...A},q=setup(s,floor===101?'101a':String(floor),sim,P);
 const f=s.adv.visited[q.key],active=f.enemies.filter(e=>!e.sealed&&e.hp);
 const blocked=active.filter(e=>!P.clear(e.x,e.y,f.nodes)).map(e=>e.type);
 tracker(q,sim,{});
 for(let i=0;i<160&&s.scene==='cave'&&!s.adv.dead;i++)sim.tick(s,.05);
 const still=Object.entries(q.actors).filter(([id,r])=>r.still>=3&&!r.casts&&!q.events.some(ev=>ev[1]===id)).map(([id,r])=>[id,r.type,r.path,r.still]);
 const review=[];
 const suspects=still.filter(([,type,path])=>path<1&&!/guard_stationary|ambush|protect_anchor/.test(require('../aventura-dados').enemies[type].move));
 if(suspects.length){
  // Segunda execução sem KO para distinguir espera pela vez de paralisação persistente.
  const copy=JSON.parse(source),loop={...A};copy.adv.world=world;
  const check=setup(copy,floor===101?'101a':String(floor),loop,P);
  tracker(check,loop,{});
  for(let j=0;j<300;j++){copy.hp=100;loop.tick(copy,.05);}
  for(const [id,type] of suspects){
   const r=check.actors[id],events=check.events.filter(ev=>ev[1]===id);
   const result={id,type,path:r?.path,casts:r?.casts,events:events.length,near:r?.near};
   review.push(result);
   if(!r||r.path>=1||r.casts||events.length)continue;
   const room=copy.adv.visited[q.key],enemy=room.enemies.find(o=>o.id===id);
   result.distance=Math.hypot((enemy.x-copy.x)*3072,(enemy.y-copy.y)*2048);
   result.visible=A.sight(copy,copy,enemy);
   // Aproximação controlada, com ponto de teste livre no mesmo salão.
   for(let k=0;k<16;k++){
    const p={x:enemy.x+.018*Math.cos(k*.4),y:enemy.y+.027*Math.sin(k*.4)};
    if(!P.clear(p.x,p.y,room.nodes)||!A.sight(copy,enemy,p))continue;
    Object.assign(copy,p);
    for(let step=1;step<=100;step++){
     copy.hp=100;loop.tick(copy,.05);
     if(r.path>=1||r.casts){result.reaction={seconds:step*.05,action:enemy.pending?.id||'movimento'};break;}
    }
    break;
   }
  }
 }
 rows.push({world,floor,count:active.length,blocked,still,review,time:q.time,near:Object.keys(q.actors).length,overlap:q.overlap,pair:q.pair,at:q.at,type:q.type});
}
const dir=path.join(__dirname,'../evidencia/vistoria-caverna/depois');fs.mkdirSync(dir,{recursive:true});
fs.writeFileSync(path.join(dir,'varredura.json'),JSON.stringify(rows));
console.log(rows.length);
