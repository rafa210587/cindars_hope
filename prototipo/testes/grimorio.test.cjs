'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const av=require('../aventura.js'),g=require('../grimorio.js'),D=require('../aventura-dados.js');
const setup=require('./grimorio-arena.cjs')(av,g);
function simulate(s,seconds=2){for(let i=0;i<seconds*10;i++)av.tick(s,.1)}
test('120 talentos, distribuição, rotas mínimas e transações sem compra duplicada',()=>{
 assert.equal(Object.keys(g.catalog).length,120);
 for(const code of 'CDMSO'){
  const {s,p}=setup();p.ranks={};p.points=17;
  assert.equal(Object.values(g.catalog).filter(d=>d.id[0]===code&&d.fx).length,15);
  av.act(s,'av:grim:'+code+'24:0');assert.equal(p.points,17);
  for(let i of [1,2,3,6,10,17,20,22,24]){
   const id=code+String(i).padStart(2,'0');
   for(let j=0;j<(i===24?1:2);j++){
    const before=p.points;av.act(s,'av:grim:'+id+':'+j);av.act(s,'av:grim:'+id+':'+j);
    assert.equal(p.points,before-1,id);
   }
  }
  assert.equal(p.points,0);
 }
});
test('75 ativas nas duas patentes, oito direções, relógio real de combate e snapshot em voo',()=>{
 for(const d of Object.values(g.actions))for(const r of [1,2])for(let dir=0;dir<8;dir++){
   const {s,p}=setup(d.id,r,dir);
   assert.equal(av.act(s,'av:slot:0'),d.name,d.id+' '+dir);
   const energy=s.energy,mana=s.mana;
   av.act(s,'av:slot:0');assert.deepEqual([s.energy,s.mana],[energy,mana]);
   const copy=JSON.parse(JSON.stringify(s));simulate(copy,8);
   assert.ok(!copy.adv.grimCasts?.length,d.id);
   assert.ok(Number.isFinite(copy.adv.visited['1-1'].enemies[0].hp),d.id);
   assert.ok(av.effects(copy).some(e=>e.kind==='grimPulse'),d.id+' '+dir);
 }
});
test('30 kits fixos, níveis individuais e sinergia sem aprendizado antecipado',()=>{
 const sets=new Set();
 for(const [key,kit] of g.kits){
   const {s,e,p}=setup();s.village.party=[key];
   assert.deepEqual(g.unlocked(s,key),[kit.ids[0]]);
   av.rewardXp(s,35000);
   assert.deepEqual(g.unlocked(s,key),kit.ids);
   assert.equal(new Set(kit.ids).size,9);
   sets.add([...kit.ids].sort().join());
   assert.equal(kit.ids.filter(id=>g.catalog[id].fx).length,6);
   const copy=JSON.parse(JSON.stringify(s));assert.deepEqual(g.unlocked(copy,key),kit.ids);
 }
 assert.equal(sets.size,30);
});
test('crescimento medido, equipamento íntegro, recurso e reações',()=>{
 for(const [id,attr,weapon] of [['C01','strength','weapon_sword_mithril'],['D03','dexterity','weapon_bow_meteoric'],['M05','intelligence','weapon_staff_meteoric'],['O03','intelligence','weapon_hammer_bromecian']]){
   const {s,p,d}=setup(id);const get=()=>av.grimProfile(s,id,1).power;
   const base=get();p.attributes={[attr]:18};const trained=get();assert.ok(trained>base,id);
   p.right=weapon;p.durability[weapon]=80;const armed=get();assert.ok(armed>trained,id+' '+[base,trained,armed]);
   p.durability[weapon]=0;assert.ok(get()<armed);
 }
 const {s,p}=setup('D03');p.right='weapon_sword_iron';av.act(s,'av:slot:0');assert.equal(s.energy,100);
});
test('efeitos agendados não atravessam a saída da caverna',()=>{
 const {s}=setup('M24',2);av.act(s,'av:slot:0');s.scene='farm';simulate(s);assert.equal(s.adv.grimCasts,undefined);
});
test('30 companheiros executam suas seis técnicas em combate e abrem janela de dupla',()=>{
 for(const [key,kit] of g.kits){
   const {s,p,e}=setup();s.village.party=[key];s.village.companionXp={[key]:35000};
   e.postureStun=100;
   const techniques=new Set();
   for(let i=0;i<420;i++){
     av.tick(s,.1);
     if(p.grimPair?.until>p.clock)techniques.add(p.grimPair.id);
   }
   assert.deepEqual([...techniques],kit.ids.filter(id=>g.catalog[id].fx),key);
   assert.ok(e.hp<10000,key);
 }
});

test('30 sequências preferenciais exigem o companheiro, a ordem e a janela no mesmo andar',()=>{
 for(const [key,k] of g.kits){
   const {s,p}=setup();s.village.party=[key];
   assert.ok(k.ids.includes(k.start)&&g.catalog[k.start].fx&&g.catalog[k.finish].damage,key);
   p.grimPair={key,id:k.start,run:p.run,floor:p.floor,until:p.clock+4};
   const q={id:k.finish};
   assert.equal(g.linkBonus(s,q),1.35);
   assert.equal(g.linkBonus(s,{id:'S24'}),1.15);
   assert.equal(g.linkBonus(s,{...q,ally:key}),1);
   s.village.party=[];assert.equal(g.linkBonus(s,q),1);s.village.party=[key];
   p.floor++;assert.equal(g.linkBonus(s,q),1);p.floor--;
   p.clock+=4;assert.equal(g.linkBonus(s,q),1);
 }
});
test('o dano recebido cresce com atributo, arma, patente e sinergia de breu',()=>{
 function damage(intelligence,weapon,r=1,duo=false){
   const {s,p,e}=setup('M05',r);e.postureStun=99;
   p.attributes={intelligence};p.right=weapon;p.durability[weapon]=50;
   if(duo){
     e.pitchUntil=p.clock+5;
     s.village.party=['npc_ozzra'];p.grimPair={key:'npc_ozzra',id:'O11',run:p.run,floor:p.floor,until:p.clock+4};
   }
   av.act(s,'av:slot:0');simulate(s,.4);return 10000-e.hp;
 }
 const low='weapon_staff_apprentice',high='weapon_staff_meteoric';
 const results=[damage(0,low),damage(20,low),damage(20,high),damage(20,high,2),damage(20,high,2,true)];
 assert.ok(results.every((n,i)=>n>(results[i-1]||0)),String(results));
});
