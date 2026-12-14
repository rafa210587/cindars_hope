'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura'),P=require('../piso-caverna');require('../aldeia');require('../mochila');
const directory='prototipo/evidencia/pos-correcoes/campanha-45-r15/';
const raw=fs.readFileSync(directory+'partida-final.json','utf8'),load=()=>E.carregar('campanha',{getItem:()=>raw});
const simBase=load(),av=simBase.adv,savedFloor=av.visited[av.run+'-'+av.floor];
const packs=[...new Set(savedFloor.enemies.map(e=>e.pack).filter(Boolean))].map(id=>{
 const members=savedFloor.enemies.filter(e=>e.pack===id);return {id,type:members[0].type,original:members.length,alive:members.filter(e=>e.hp>0).length};
});
const px=(p,q)=>Math.hypot((p.x-q.x)*3072,(p.y-q.y)*2048),dt=.1;
function trial(id,solo){
 const s=load(),a=s.adv,f=a.visited[a.run+'-'+a.floor],group=f.enemies.filter(e=>e.pack===id&&e.hp>0);
 const lead=group[0],fighters=solo?[lead]:group.slice();
 for(const foe of f.enemies)if(!fighters.includes(foe))foe.sealed=true;
 f.trap=false;f.shots=[];s.scene='cave';const limits=A.limits(s);s.hp=limits.hp;s.energy=limits.energy;s.mana=limits.mana;a.cooldowns={};a.grace=a.clock;a.guard=0;a.barrier=0;a.conflict=null;
 const start=Array.from({length:32},(_,n)=>({x:lead.x+Math.cos(n*Math.PI/16)*48/3072,y:lead.y+Math.sin(n*Math.PI/16)*48/2048})).find(p=>P.clear(p.x,p.y,f.nodes)&&A.sight(s,p,lead));
 assert.ok(start);Object.assign(s,start);
 const origin=a.clock;let low=s.hp,firstHit=null,received=0,maxThreats=0,heals=0;
 for(let i=0;i<300&&!a.dead;i++){
   const living=fighters.filter(e=>e.hp>0).sort((l,r)=>px(l,s)-px(r,s));if(!living.length)break;
   const target=living[0];a.target=target.id;
   const dist=px(s,target),step=Math.min(110*dt,Math.max(0,dist-25));
   if(step&&A.sight(s,s,target))P.move(s,s.x+(target.x-s.x)*step/dist,s.y+(target.y-s.y)*step/dist,f.nodes);
   if(i%5===0){
     if(s.hp<=limits.hp*.55){const mana=s.mana;A.act(s,'av:magic');if(s.mana<mana)heals++;}
     A.act(s,'av:light');
   }
   const hp=s.hp;A.tick(s,dt);const loss=Math.max(0,hp-s.hp);
   if(loss>0){firstHit??=a.clock-origin;received+=loss;}
   low=Math.min(low,s.hp);maxThreats=Math.max(maxThreats,fighters.filter(e=>e.hp>0&&e.pending).length);
 }
 return {pack:id,type:lead.type,startingFoes:fighters.length,elapsed:+(a.clock-origin).toFixed(2),firstDamageToPlayer:firstHit!==null?+firstHit.toFixed(2):null,lowestHp:+low.toFixed(1),damageReceived:+received.toFixed(1),maxSimultaneousPreparations:maxThreats,heals,killed:fighters.filter(e=>e.hp===0).length,defeated:a.dead};
}
const groups=packs.filter(p=>p.alive>=3),trials=groups.map(p=>({solo:trial(p.id,true),pack:trial(p.id,false)}));
function observedGaps(){
 const events=fs.readFileSync(directory+'eventos.jsonl','utf8').trim().split('\n').map(JSON.parse);
 const rows=events.filter(x=>x.scene&&Number.isFinite(x.gameClock)),gaps=[];
 let previous=null,quiet=null,enteredFight=false;
 for(const x of rows){
   const span=previous?x.gameClock-previous.gameClock:Infinity;
   const continuity=previous&&previous.scene==='cave'&&x.scene==='cave'&&x.floor===previous.floor&&x.run===previous.run&&x.floor>=86&&!previous.panel&&!x.panel&&!previous.dead&&!x.dead&&span>=0&&span<=8;
   const danger=Number.isFinite(x.distance)&&x.distance<=384;
   if(!continuity){quiet=null;enteredFight=false;}
   if(x.scene==='cave'&&x.floor>=86&&!x.panel&&!x.dead){
     if(danger&&quiet){
       gaps.push({floor:x.floor,seconds:+(x.gameClock-quiet.gameClock).toFixed(2),deltaHp:+(x.hp-quiet.hp).toFixed(1),deltaMana:+(x.mana-quiet.mana).toFixed(1),deltaEnergy:+(x.energy-quiet.energy).toFixed(1)});quiet=null;
     }
     if(danger)enteredFight=true;
     else if(enteredFight&&!quiet)quiet=x;
   }
   previous=x;
 }
 const sorted=gaps.map(e=>e.seconds).sort((a,b)=>a-b);
 const midpoint=(sorted.length-1)*.5;
 return {observations:rows.filter(x=>x.scene==='cave'&&x.floor>=86).length,completeGaps:gaps.length,medianSeconds:sorted.length?+(0.5*(sorted[Math.floor(midpoint)]+sorted[Math.ceil(midpoint)])).toFixed(2):null,longestSeconds:sorted.at(-1)??null,gaps};
}
console.log(JSON.stringify({method:'Cópia do final R15, run 24, andar 95. Combate pareado em posições da geração original, entrada preparada a 48 px do primeiro sobrevivente. Uma espada de aço e Cura do grimório, recursos cheios. Mesmos comandos sem esquiva ou guarda. Outras criaturas e a armadilha isoladas. Medição até 30s simulados ou fim do combate. No log real, intervalo entre primeira amostra sem hostil visível a 384 px e nova amostra com contato, mesmo andar e run, sem modal, morte ou salto de relógio acima de 8s. Intervalos interrompidos não entram.',save:{floor:av.floor,run:av.run,level:simBase.level,weapon:av.right,spell:av.spell},packs,trials,observed:observedGaps()},null,2));
