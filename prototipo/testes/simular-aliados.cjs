'use strict';
const assert=require('node:assert/strict');
const av=require('../aventura'),g=require('../grimorio'),group=require('../grupo-campanha');
const setup=require('./grimorio-arena.cjs')(av,g);
function scene(key,id){
 const {s,p,e}=setup.stationary('C01',1,0,50);
 s.village.party=[key];s.village.companionXp={[key]:120000};
 s.hp=id==='S18'?10:48;
 p.rites={floor:p.floor,run:p.run,buffs:{},summons:{},zones:[],echoes:{[key]:3}};
 p.allyTactics={[key]:{run:p.run,floor:p.floor,ready:0,charges:6,arrows:12,last:{}}};
 const m=group.members(s)[0];Object.assign(m,{arriving:false,x:s.x+32/3072,y:s.y});
 e.x=s.x+50/3072;
 return {s,p,m,e,r:p.allyTactics[key]};
}
function simulate(){
 let count=0;
 for(const [key,kit] of g.kits)for(const id of kit.ids.filter(id=>g.catalog[id].fx)){
   const {s,p,m,r}=scene(key,id);
   for(const other of kit.ids)if(other!==id)r.last[other]=p.clock+40;
   const supplies=JSON.stringify(s.bag);
   for(let j=0;j<20&&!m.lastTechnique;j++)av.tick(s,.1);
   assert.equal(m.lastTechnique,id,key+' / '+id+' / '+p.allyReason);
   assert.equal(g.allyRank(s,key,id),2);
   assert.ok(av.effects(s).some(f=>f.kind==='grim'&&f.ally===key&&f.art===g.catalog[id].action));
   for(let j=0;j<18;j++)av.tick(s,.1);
   assert.equal(JSON.stringify(s.bag),supplies);
   assert.equal(g.practice(p,id),0);assert.equal(p.points,0);assert.ok(r.ready>p.clock);
   assert.equal(s.mana,100);count++;
 }
 assert.equal(count,360);

 let reloads=0,heavy=0;

 for(const [key,kit] of g.kits){
   const {s,p,m}=scene(key);
   for(let j=0;j<20&&!m.lastTechnique;j++)av.tick(s,.1);
   assert.ok(m.lastTechnique,key);
   const ready=p.allyTactics[key].ready;
   assert.ok(ready>p.clock);
   const copy=JSON.parse(JSON.stringify(s));av.init(copy);const after=group.members(copy)[0];
   for(let i=0;i<20;i++)av.tick(copy,.1);
   assert.equal(after.lastTechnique,undefined,key);
   assert.equal(copy.adv.allyTactics[key].ready,ready,key);
   reloads++;
   if(kit.previous){
     assert.ok(kit.ids.includes(kit.previous.start));
     p.grimPair={key,id:kit.previous.start,until:p.clock+4,run:p.run,floor:p.floor};
     assert.equal(g.linkBonus(s,{id:kit.previous.finish}),1.35);
   }
 }
 // Reproduz a postura quebrada dos cenários antigos com a barra livre.
 for(const [key] of g.kits){
   const {s,p,m,e}=scene(key);
   s.hp=100;
   delete e.breathRestUntil;
   e.postureStun=p.clock+100;
   av.tick(s,.1);
   assert.equal(m.attack?.intent,'heavy',key);
   heavy++;
 }
 return {ativacoes:count,recargas:reloads,posturas:heavy};
}
module.exports={scene,simulate};
if(require.main===module)console.log(simulate());
