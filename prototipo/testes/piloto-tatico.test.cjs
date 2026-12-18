'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const pilot=require('./piloto-tatico.cjs'),P=require('../piso-caverna'),A=require('../aventura'),G=require('../grimorio');
const spec=require('../especializacoes'),setup=require('./grimorio-arena.cjs')(A,G);
const hero={x:.5,y:.5,adv:{clock:1}};
const enemy=(type,d)=>({type:'enemy_'+type,hp:100,x:.5+d/P.width,y:.5});
test('prioriza cura visível, evita perseguir curandeiro distante e reage ao ritual',()=>{
 const guard=enemy('orc_grunt',38),healer=enemy('cold_cult_acolyte',89),witch=enemy('veilkin_witch',90);
 const f={enemies:[guard,healer,witch]};
 assert.equal(pilot.plan(hero,f,false,()=>true).target,healer);
 assert.equal(pilot.plan(hero,f,false,(s,p,e)=>e!==healer).target,guard);
 healer.x+=25/P.width;
 assert.equal(pilot.plan(hero,f,false,()=>true).target,guard);
 assert.equal(pilot.plan(hero,f,true,()=>true).target,healer);
 witch.pending={aid:'raise',at:2};
 const plan=pilot.plan(hero,f,false,()=>true);
 assert.equal(plan.target,witch);assert.equal(plan.cast,witch.pending);
 assert(!plan.danger);
});
test('esquiva reage a área sobre o herói e a disparo em aproximação',()=>{
 const e=enemy('veilkin_pyromancer',125),f={enemies:[e]};
 e.pending={form:3,x:hero.x,y:hero.y,at:1.25,radiusPx:36};
 assert(pilot.urgent(hero,e,125));e.pending.x+=100/P.width;
 assert(!pilot.urgent(hero,e,125));
 const shot={x:.5+65/P.width,y:.5,dx:-1,dy:0,left:92,speed:380};
 f.shots=[shot];assert.equal(pilot.plan(hero,f,false,()=>true).danger,shot);
 shot.dx=1;assert(!pilot.plan(hero,f,false,()=>true).danger);
});
test('reação do alquimista recupera uma vez por lançamento mesmo com vários alvos',()=>{
 const s={adv:{clock:4,rites:{}}},q={id:'O23',p:{spec:'alchemist'}};
 let heal=0;
 const api={limits:()=>({hp:100}),healPlayer:(s,n)=>heal+=n};
 for(let i=0;i<3;i++){
   const e={};
   spec.contact(s,{...q,id:'O05',rank:3},api,null,e);
   assert.equal(spec.contact(s,q,api,null,e,[],{},true),1.45);
   assert.equal(spec.contact(s,q,api,null,e,[],{},true),1);
 }
 assert.equal(heal,4);
});
test('ferreiro cura ao reparar e o bônus do engenho expira',()=>{
 const {s,p}=setup('O06',3);
 for(const id of ['O01','O03','O05','O06','O18','O20','O21'])p.ranks[G.catalog[id].storage]=3;
 p.specializations={crafting:'smith'};p.right='weapon_hammer_iron';p.durability[p.right]=4;
 s.hp=30;const base=A.grimProfile(s,'O18',3).power;
 A.act(s,'av:slot:0');
 assert(s.hp>30);assert(p.durability[p.right]>4);
 assert(A.grimProfile(s,'O18',3).power>base);
 p.clock+=9;assert.equal(A.grimProfile(s,'O18',3).power,base);
});
test('derrotar guardião recupera recursos uma vez e respeita o intervalo ao reabrir',()=>{
 const {s,p,e}=setup('C01');
 p.floor=101;p.visited['1-101']=p.visited['1-1'];
 Object.assign(e,{type:'boss_vel_karaum',boss:true,level:101,hp:1,x:s.x+.007});
 const next={...e,id:'segundo',type:'boss_cindrathel',hp:1000,sealed:true};
 p.visited['1-101'].enemies.push(next);
 Object.assign(s,{hp:35,mana:15,energy:60});
 A.act(s,'av:heavy');A.advanceWeapons(s,2);
 assert.equal(e.hp,0);assert.equal(next.sealed,false);assert.equal(next.next,p.clock+2.5);
 assert(s.hp>35&&s.mana>15&&s.energy>60);
 const copy=JSON.parse(JSON.stringify(s));A.view(copy);
 assert.deepEqual([copy.hp,copy.mana,copy.energy],[s.hp,s.mana,s.energy]);
});
test('encanto de espada recupera mana apenas no primeiro ataque básico',()=>{
 const {s,p,e}=setup('C01');
 Object.assign(e,{x:s.x+.007,stun:100});
 s.mana=17;p.rites=G.rites.state(p);p.rites.blade={power:50,until:5};
 A.act(s,'av:light');A.advanceWeapons(s,2);
 assert.equal(s.mana,21);assert(!p.rites.blade);
 p.clock=p.cooldowns.weapon;A.act(s,'av:light');A.advanceWeapons(s,2);
 assert.equal(s.mana,21);
});
test('Druida, Médico e Sentinela exigem suas condições de ataque',()=>{
 const s={hp:65,adv:{clock:4,rites:{summons:{}}}};
 const api={limits:()=>({hp:100})},d={id:'S20',damage:true};
 const power=key=>{
   const p={power:100,radius:50,normalRadius:50};
   spec.adjust(s,d,p,key,api);return p.power;
 };
 assert.equal(power('medic'),135);s.hp=60;assert.equal(power('medic'),100);
 assert.equal(power('druid'),100);s.adv.rites.summons.hero={until:9};
 assert.equal(power('druid'),125);
 const q={id:'S20',p:{spec:'warden'}};
 assert.equal(spec.contact(s,q,api,null,{slow:4}),1);
 assert.equal(spec.contact(s,q,api,null,{slow:5}),1.4);
});
test('Engenheiro exige o centro da explosão, Duelista aproveita preparação',()=>{
 const s={adv:{clock:1,rites:{}}},api={distance:(a,b)=>Math.abs(a.x-b.x)};
 const at=x=>spec.contact(s,{id:'O03',p:{spec:'siege',radius:50}},api,null,{x},[],{x:0});
 assert.equal(at(25),1.35);assert.equal(at(26),1);
 const q={id:'C21',p:{spec:'duelist'}};
 assert.equal(spec.contact(s,q,api,null,{pending:{at:2}}),1.2);
 assert.equal(spec.contact(s,q,api,null,{}),1);
});
