'use strict';
const fs=require('node:fs'),path=require('node:path'),E=require('../estado'),A=require('../aventura'),P=require('../piso-caverna');
require('../aldeia');require('../mochila');
const dir=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r26/duelos'),rows=[];
// Cada chamada usa uma cópia construída no próprio seed. Isolamos resolução, geometria e ocupação.
for(const seed of [1492271417,713,2026,...Array.from({length:64},(_,i)=>4096+i)])for(const congested of [false,true]){
  const s=E.novo(),a=s.adv;s.scene='cave';a.world=seed;a.run=128;a.floor=70;A.view(s);
  const f=a.visited['128-70'],e=f.enemies.find(o=>o.type==='enemy_draconic_guardian'),count=f.enemies.length;
  const start=Array.from({length:32},(_,i)=>({x:e.x+Math.cos(i*Math.PI/16)*92/3072,y:e.y+Math.sin(i*Math.PI/16)*92/2048})).find(p=>P.clear(p.x,p.y,f.nodes)&&f.enemies.every(o=>!o.hp||P.separado(p,o))&&A.sight(s,p,e));
  if(!start)throw Error('Sem aproximação '+seed);
  Object.assign(s,start);a.grace=100;
  let moved=0;
  if(congested){
    const reserves=f.enemies.filter(o=>o!==e&&Math.hypot((o.x-e.x)*3072,(o.y-e.y)*2048)>240);
    for(const radius of [56,80,108])for(let i=0;i<24&&moved<24;i++){
      const mob=reserves[moved],angle=(i*7%24)*Math.PI/12;
      if(!mob)break;
      const p={type:mob.type,x:e.x+radius*Math.cos(angle)/3072,y:e.y+radius*Math.sin(angle)/2048};
      if(P.clear(p.x,p.y,f.nodes)&&P.separado(p,s)&&f.enemies.every(o=>o===mob||!o.hp||P.separado(o,p))){
        Object.assign(mob,{x:p.x,y:p.y});moved++;
      }
    }
  }
  e.hp=Math.floor(e.maxHp*.30);e.phase=3;
  e.pending={id:'guardianBrood',form:10,element:'fire',duration:1,at:a.clock,x:e.x,y:e.y};
  A.tick(s,0);
  const brood=f.enemies.filter(o=>o.id.startsWith(e.id+'-guardian-brood-'));
  const free=brood.every(o=>P.clear(o.x,o.y,f.nodes)&&P.separado(o,s)&&f.enemies.every(other=>other===o||!other.hp||P.separado(o,other)));
  rows.push({seed,congested,moved,count,spawned:brood.length,free,called:e.broodCalled||false,nearest:f.enemies.slice(0,count).filter(o=>o!==e&&Math.hypot((o.x-e.x)*3072,(o.y-e.y)*2048)<160).length});
}
fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'salas-'+(process.argv[2]||'controle')+'.json'),JSON.stringify(rows,null,2));
const failures=rows.filter(r=>r.spawned!==2||!r.free);console.log(rows.length,'salas;',failures.length,'falhas',failures.slice(0,10));
