'use strict';
const A=require('../aventura'),D=require('../aventura-dados'),T=require('../taticas-inimigos'),E=require('../estado'),assert=require('node:assert/strict');
const rows=Array.from({length:102},()=>({hp:[],hit:[],gates:new Map(),count:0}));
for(const seed of [713,192,441,1001,8812]){
 const s=E.novo();s.scene='cave';const a=s.adv;a.world=seed;
 for(let i=1;i<=101;i++){
   a.floor=i;A.arrive(s);
   const f=a.visited['1-'+i],r=rows[i];
   for(const e of f.enemies){
     const d=D.enemies[e.type],hit=(e.boss?d.damage:Math.max(2,Math.min(20,d.damage)))+T.power(e);
     if(e.boss){r.gates.set(e.type,e.hp);continue}
     if(d.elite||d.mini||e.eliteAffix)continue;
     r.hp.push(e.hp);r.hit.push(hit);
   }
 }
}
const median=list=>list.sort((a,b)=>a-b)[Math.floor(list.length/2)];
for(let i=1;i<=101;i++){
 const r=rows[i];
 if(i<=100)assert.ok(median(r.hp)>0&&median(r.hit)>0);
 if(i===1||i%5===0||r.gates.size)console.log(i,r.hp.length/5,median(r.hp),Math.round(median(r.hit)),[...r.gates]);
}

for(const i of [10,50,75,100]){
 assert.ok(median(rows[i].hp)>median(rows[i-9].hp));
 assert.ok(median(rows[i].hit)>median(rows[i-9].hit));
}
for(const i of [9,49,74,99]){
 const s=E.novo(),a=s.adv;s.scene='cave';a.world=713;a.floor=i;A.arrive(s);
 const f=a.visited['1-'+i];f.enemies[0].hp--;
 const snapshot=f=>JSON.stringify([f.layout,f.nodes,f.enemies.map(e=>[e.id,e.hp,e.level,e.x,e.y])]);
 const before=snapshot(f);
 A.act(s,'av:down');assert.equal(a.floor,i+1);
 const copy=JSON.parse(JSON.stringify(s));copy.level=80;
 A.act(copy,'av:up');assert.equal(copy.adv.floor,i);
 assert.equal(snapshot(copy.adv.visited['1-'+i]),before);
}
// Mesma exposição por 12 s, sem desviar. Isola o guardião dos outros inimigos.
function duel(depth,ratio){
 const s=E.novo(),a=s.adv;s.scene='cave';a.world=713;a.floor=depth;A.arrive(s);
 const f=a.visited['1-'+depth],e=f.enemies.find(x=>x.boss);
 for(const o of f.enemies)if(o!==e)o.sealed=true;
 e.hp=Math.floor(e.maxHp*ratio);
 s.x=e.x-.01;s.y=e.y;a.grace=0;s.hp=10000;let hits=[],moves=[],last=0;
 for(let j=0;j<240;j++){
  const prev=s.hp;
  A.tick(s,.05);
  if(e.pending?.id&&e.pending.at!==last){last=e.pending.at;moves.push(e.pending.id)}
  if(s.hp!==prev)hits.push(prev-s.hp);
  if(a.dead)break;
 }
 assert.ok(hits.length>0);
 if(depth===10||depth===15)assert.equal(Math.max(...hits),depth===10?40:43);
 console.log(depth,ratio,10000-s.hp,hits.join('/'),[...new Set(moves)].join(','));
}
for(const d of [10,15,20,30,40,50,60,70,75,80,90,100,101])for(const r of d===75?[1,.6,.29]:[1])duel(d,r)
