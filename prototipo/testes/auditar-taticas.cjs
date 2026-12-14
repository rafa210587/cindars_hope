'use strict';
// Bancada sem paredes ou equipamento. Não estima a dificuldade de uma campanha.
const A=require('../aventura'),D=require('../aventura-dados'),T=require('../taticas-inimigos');
const fs=require('node:fs'),path=require('node:path');
function run(type,level,offset){
 const s={scene:'cave',day:1,hour:8,hp:100,energy:100,mana:100,x:.5,y:.5,level:1,bag:{}};
 A.init(s);const a=s.adv;
 const d=D.enemies[type],e={level,id:'unit0',type,phase:1,x:s.x+offset/3072,y:s.y,hp:100,maxHp:100,next:0,boss:!!d.boss};
 a.floor=level;a.grace=0;a.world=713;
 a.visited[a.run+'-'+level]={depth:level,enemies:[e],nodes:[],sites:[],trap:false,
  terrain:{mine:{rows:Array(64).fill('.'.repeat(96)),cell:16,encounter:{}},formations:[]}};
 const r={level,offset,profile:T.role(e,d.move),side:0,actions:[]};
 for(let i=1;i<=160&&!a.dead;i++){
   const before=s.hp,prev=e.pending;
   A.tick(s,.05);
   r.side=Math.max(r.side,Math.round(Math.abs(e.y-.5)*2048));
   if(e.pending&&prev!==e.pending){
     r.actions.push(e.pending.id);
     if(!r.first)Object.assign(r,{first:i/20,range:Math.round(Math.hypot((e.x-.5)*3072,(e.y-.5)*2048)),windup:e.pending.duration});
   }
   if(prev&&!e.pending&&r.cd===undefined)r.cd=+(e.next-a.clock).toFixed(3);
   if(before>s.hp&&!r.damage)r.damage=before-s.hp;
 }
 return r;
}
const report={},waiting=[];
for(const id of Object.keys(D.enemies)){
 const near=run(id,1,65),far=run(id,1,200),deep=run(id,100,65);
 report[id]={near,far,deep};
 if(!near.first)waiting.push(id);
}
fs.writeFileSync(path.resolve(__dirname,'../evidencia/especiais/taticas.json'),JSON.stringify(report,null,2));
console.log(Object.keys(report).length,'espécies. Sem preparo em 8 s a 65 px:',waiting);
for(const id of ['enemy_orc_grunt','enemy_thorn_archer','enemy_goblin_shredder'])console.log(id,report[id]);
