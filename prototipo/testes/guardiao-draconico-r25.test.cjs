'use strict';
const {width:caveWidth,height:caveHeight}=require('../piso-caverna');
const ateImpacto=require('./ate-impacto.cjs');
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura');
require('../aldeia');require('../mochila');
function duelo(phase=1){
  const s=E.novo(),a=s.adv;
  Object.assign(s,{scene:'cave',x:.4,y:.42,hp:100,energy:100});
  Object.assign(a,{clock:12,world:41,run:1,floor:70,grace:0,heading:'right',right:'weapon_sword_steel'});
  const e={id:'1-70-boss',type:'enemy_draconic_guardian',level:70,boss:true,x:s.x+92/caveWidth,y:s.y,
    hp:[570,300,170][phase-1],maxHp:570,phase,uses:0,next:12};
  const f=a.visited['1-70']={depth:70,enemies:[e],nodes:[],sites:[],trap:false,terrain:{formations:[],mine:{rows:Array(64).fill('.'.repeat(96)),cell:16,encounter:{}}}};
  a.target=e.id;return {s,e,f};
}
function step(s,condition){
  for(let i=0;i<500&&!condition();i++)A.tick(s,.025);
  assert.ok(condition(),'Condição de combate não alcançada');
}
function estocada(resposta,level=A.recommendedLevel(70)){
  const {s,e}=duelo();s.level=level;
  step(s,()=>!!e.pending);
  assert.equal(e.pending.id,'guardianThrust');
  assert.equal(e.pending.duration,1.05);assert.equal(e.pending.chargeWidth,14);
  const at=e.pending.at;
  step(s,()=>s.adv.clock>at-(resposta==='perfeita'?.1:.45));
  if(resposta==='esquiva'){s.adv.heading='up';A.act(s,'av:dodge');}
  if(resposta==='guarda'||resposta==='perfeita'||resposta==='costas'){
    s.adv.heading=resposta==='costas'?'left':'right';A.act(s,'av:block');A.holdGuard(s);
  }
  if(resposta==='passo')s.y+=24/caveHeight;
  step(s,()=>!e.pending);
  assert.ok(e.coreExposed-s.adv.clock>=1.44);
  return 100-s.hp;
}
test('a estocada comprometida tem dano alto, defesa frontal e janela para contra-atacar',()=>{
  const dano=estocada('parado');
  assert.equal(dano,84);
  assert.equal(estocada('costas'),dano);
  for(const level of [1,42,48,70,100])assert.equal(estocada('parado',level),dano);
  assert.equal(estocada('esquiva',1),0);
  const guarda=estocada('guarda');assert.ok(guarda>0&&guarda<dano);
  for(const resposta of ['perfeita','esquiva','passo'])assert.equal(estocada(resposta),0);
});
test('postura ofensiva do guardião troca para defesa depois da estocada',()=>{
  const {s,e}=duelo(2);s.x=e.x-32/caveWidth;s.adv.grace=50;
  step(s,()=>e.guardianStance==='offense');step(s,()=>e.pending?.id==='guardianThrust');
  step(s,()=>e.guardianStance==='defense');assert.ok(e.coreExposed>s.adv.clock);
});
test('o escudo reduz o dano e a asa exposta recompensa a lança',()=>{
  function dano(arma,exposto){
    const {s,e}=duelo();s.x=e.x-28/caveWidth;
    s.adv.right=arma;s.adv.durability[arma]=80;
    if(exposto)e.coreExposed=s.adv.clock+1;
    const hp=e.hp;ateImpacto(s,'av:light');return hp-e.hp;
  }
  const espada='weapon_sword_steel',lanca='weapon_spear_steel';
  const fechado=dano(espada,false),aberto=dano(espada,true);
  assert.ok(fechado>0&&aberto>2*fechado);
  assert.ok(dano(lanca,true)/dano(lanca,false)>aberto/fechado);
});
test('chamado do guardião persiste uma ninhada de dois filhotes ao reabrir',()=>{
  let {s,e,f}=duelo(3);
  step(s,()=>e.pending?.id==='guardianBrood');assert.equal(f.enemies.length,1);
  const store={setItem(k,v){this.data=v;},getItem(){return this.data;}};
  assert.ok(E.salvar(s,'teste',store));s=E.carregar('teste',store);f=s.adv.visited['1-70'];e=f.enemies[0];
  step(s,()=>e.broodCalled);const adds=f.enemies.slice(1);
  assert.equal(adds.length,2);assert.ok(adds.every(v=>v.type==='enemy_draconic_wyrmling'&&v.level===70));
  assert.ok(Math.hypot((adds[0].x-adds[1].x)*caveWidth,(adds[0].y-adds[1].y)*caveHeight)>16);
  for(const add of adds)add.hp=0;
  assert.ok(E.salvar(s,'teste',store));s=E.carregar('teste',store);f=s.adv.visited['1-70'];e=f.enemies[0];
  step(s,()=>!!e.pending);assert.equal(e.pending.id,'guardianThrust');
  assert.deepEqual(f.enemies.slice(1).map(o=>o.hp),[0,0]);
});
test('Investida Quebra-Guarda interrompe a estocada que o escudo protegia',()=>{
  const {s,e}=duelo();step(s,()=>!!e.pending);s.x=e.x-32/caveWidth;
  s.adv.slots[0]='skill_melee_investida_quebra_guarda';
  s.adv.right='weapon_axe_iron';s.adv.durability[s.adv.right]=80;
  A.act(s,'av:slot:0');
  assert.ok(!e.pending);assert.ok(e.coreExposed>s.adv.clock+2);
  assert.ok(e.next>=s.adv.clock+2);assert.ok(e.hp<570);
});
test('fase 3 respeita a postura anunciada e chama a ninhada após sua recuperação, sem esperar a recarga da fase anterior',()=>{
  const {s,e,f}=duelo(2);
  s.adv.grace=s.adv.clock+40;s.x=e.x-28/caveWidth;
  step(s,()=>e.pending?.id==='action_draconic_guardian_special');
  const announced={...e.pending};
  e.hp=Math.floor(e.maxHp*.33)+1;s.x=e.x-28/caveWidth;s.y=e.y;
  s.adv.durability.weapon_sword_steel=80;
  ateImpacto(s,'av:light');
  assert.equal(e.phase,3);assert.deepEqual(e.pending,announced);
  step(s,()=>!e.pending);const released=s.adv.clock,ready=e.recoverUntil;
  assert.ok(ready>released);
  while(s.adv.clock+.025<ready){A.tick(s,.025);assert.ok(!e.pending);}
  for(let n=0;n<3&&!e.pending;n++)A.tick(s,.025);
  assert.equal(e.pending?.id,'guardianBrood');assert.ok(s.adv.clock<=ready+.051);
  step(s,()=>e.broodCalled);assert.equal(f.enemies.filter(o=>o.type==='enemy_draconic_wyrmling').length,2);
});
test('um golpe fatal antes da resolução do chamado interrompe a ninhada e paga o abate uma vez',()=>{
  const {s,e,f}=duelo(3);s.adv.grace=s.adv.clock+10;
  step(s,()=>e.pending?.id==='guardianBrood');
  const deadline=e.pending.at;
  e.hp=1;s.x=e.x-28/caveWidth;s.y=e.y;s.adv.durability.weapon_sword_steel=80;
  ateImpacto(s,'av:light');assert.equal(e.dead,true);
  const xp=s.xp;step(s,()=>s.adv.clock>deadline+1);
  assert.equal(f.enemies.filter(o=>o.type==='enemy_draconic_wyrmling').length,0);
  assert.equal(s.adv.kills[e.type],1);assert.equal(s.xp,xp);
});
