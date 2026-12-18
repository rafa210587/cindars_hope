'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const av=require('../aventura'),g=require('../grimorio'),evo=require('../evolucoes');
const setup=require('./grimorio-arena.cjs')(av,g);
const ids=Object.values(g.actions).map(d=>d.id);
function play(id,choice){
 const {s,p,d,e}=setup(id,3);
 e.postureStun=100;e.x=s.x+32/3072;
 p.visited['1-1'].enemies.push({...e,id:'other',y:e.y+.009});
 if(choice)p.evolutions={[id]:choice};
 av.act(s,'av:target:'+e.id);
 assert.equal(av.act(s,'av:slot:0'),d.name,id);
 const q=p.grimCasts[0];
 assert.equal(q.p.evolution,choice,id);
 for(let i=0;i<6;i++)av.tick(s,.1);
 return {s,p,q,e};
}
test('cada uma das 97 técnicas possui duas alternativas distintas e opcionais',()=>{
 assert.deepEqual(Object.keys(evo.options).sort(),ids.slice().sort());
 const names=new Set();
 for(const id of ids){
   const pair=evo.options[id];
   assert.deepEqual(pair.map(row=>row.id),['a','b']);
   assert.notEqual(pair[0].key,pair[1].key);
   for(const row of pair){
     assert(row.desc&&row.name);names.add(row.name);
     for(const rank of [1,2]){
       const {s,p,d}=setup(id,rank);p.evolutions={[id]:row.id};
       const before=av.grimProfile(s,id,rank);
       assert(!before.evolution);assert.deepEqual(evo.apply(s,d,{...before}),before);
     }
   }
 }
 assert.equal(names.size,194);
});
test('194 ativações passam pela campanha e persistem apenas IDs de escolha',()=>{
 for(const id of ids)for(const choice of ['a','b']){
   const {s,p,q}=play(id,choice);
   assert(Number.isFinite(s.mana)&&s.mana>=0&&Number.isFinite(s.energy)&&s.energy>=0);
   assert(q.p.cd>0&&q.p.radius>0&&Number.isFinite(q.p.power));
   const copy=JSON.parse(JSON.stringify(s));av.init(copy);
   assert.equal(copy.adv.evolutions[id],choice);
 }
});
test('a Supernova amplia o primeiro impacto e Inferno prolonga as brasas sem multiplicar a prática',()=>{
 const base=play('M05'),nova=play('M05','a'),fire=play('M05','b');
 assert(nova.q.p.radius>base.q.p.radius);
 assert(nova.e.hp<base.e.hp);
 assert(fire.p.rites.zones[0].until>base.p.rites.zones[0].until);
 assert(fire.p.visited['1-1'].enemies[1].hp<base.p.visited['1-1'].enemies[1].hp);
 for(let j=0;j<35;j++)av.tick(fire.s,.1);
 assert.equal(g.practice(fire.p,'M05'),1);
});
test('as escolhas alteram a defesa, trabalho, invocações e utilidade',()=>{
 for(const [id,choice,get] of [
   ['L1','a',a=>a.rites.buffs.L1.until],['A1','b',a=>a.rites.buffs.A1.until],
   ['J2','a',a=>a.rites.summons.hero.hits],['N4','b',a=>a.rites.summons.hero.until],
   ['S01','a',a=>a.revealUntil],['O15','a',a=>a.efficiencyUntil],['O15','b',a=>a.efficiency],
   ['C03','a',a=>a.barrier],['O01','a',a=>a.durability[a.right]],['M23','a',a=>a.rites.zones[0].hits]
 ]){
   const inspect=opt=>{
     const {s,p}=setup(id,3);
     if(id==='O01')p.durability[p.right]=1;
     if(opt)p.evolutions={[id]:opt};
     av.act(s,'av:slot:0');
     return get(p);
   };
   assert(inspect(choice)>inspect(),id);
 }
});
test('um projétil em voo mantém a evolução, sem repeti-la a cada salto ou herdá-la no aliado',()=>{
 const {s,p,d}=setup('M10',3);p.evolutions={M10:'a'};
 const q={id:'M10',rank:3,p:evo.apply(s,d,{rank:3,power:30})};
 p.evolutions.M10='b';
 let hits=0;
 const api={distance:()=>20,sight:()=>true},rites={damage:()=>hits++},units=[{hp:1},{hp:1}];
 for(const ally of ['npc_pip','']){
   const copy={...q,ally};
   for(const e of units)evo.contact(s,copy,api,rites,e,0,units,e);
   assert.equal(hits,ally?0:1);
 }
});

test('cada uma das 194 opções altera estado de combate ou alcance sem depender da etiqueta visual',()=>{
 // Imobilizar um alvo anula dano de postura. Para esses ensaios usamos um alvo de postura alta, ainda de pé.
 // Observamos a riposta antes que expire e a isca antes que a primeira presa a consuma.
 function outcome(id,choice,key){
 const {s,p,d,e}=setup(id,3);
 e.next=90;e.postureStun=key==='posture'?0:100;if(key==='posture'){e.distracted=90;e.type='enemy_draconic_elder';}e.x=s.x+32/3072;
 p.visited['1-1'].enemies.push({...e,id:'other',y:e.y+.009});
 p.rootUntil=0;p.chillUntil=5;s.energy=60;s.hp=20;
 p.durability[p.right]=1;
 if(choice)p.evolutions={[id]:choice};
 av.act(s,'av:target:'+e.id);
 assert.equal(av.act(s,'av:slot:0'),d.name,id);
 const q=p.grimCasts[0],radius=q.p.radius;
 for(let i=0;i<(id==='S03'&&key==='zone'||id==='L1'?0:6);i++)av.tick(s,.1);

 return JSON.stringify([s.hp,s.energy,s.mana,radius,p.rites,p.cooldowns,p.durability,p.barrier,p.chillUntil,p.stableUntil,p.grace,p.efficiency,p.efficiencyUntil,p.revealUntil,p.retreatUntil,p.vowBonus,p.vowUntil,p.linkUntil,p.rescueUntil,p.visited['1-1'].enemies],(key,value)=>['evolution','evolutionTriggered','effect','effects','lastEffect'].includes(key)?undefined:value);
}
const invalid=[];
for(const id of ids){

 for(const option of evo.options[id])if(outcome(id,undefined,option.key)===outcome(id,option.id,option.key))invalid.push([id,option.key]);
}
assert.deepEqual(invalid,[]);
});
