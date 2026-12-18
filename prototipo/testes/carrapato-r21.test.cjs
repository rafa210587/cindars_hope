'use strict';
const {width:caveWidth,height:caveHeight}=require('../piso-caverna');
const ateImpacto=require('./ate-impacto.cjs');
const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),E=require('../estado');
require('../mochila');require('../aldeia');
const bite='action_ember_tick_burning_bite',pop='action_ember_tick_death_pop';
function setup(){
  const s=E.novo(),a=s.adv;
  Object.assign(s,{scene:'cave',x:.5,y:.5,hp:100,energy:100,mana:100});
  Object.assign(a,{clock:10,grace:0,heading:'right',target:'tick',conflict:null});
  const e={id:'tick',type:'enemy_ember_tick',hp:300,maxHp:300,level:46,x:s.x+18/caveWidth,y:s.y,uses:1,phase:1,next:0};
  const f=a.visited['1-1']={depth:1,enemies:[e],nodes:[],sites:[],trap:false,terrain:{mine:{rows:Array(64).fill('.'.repeat(96)),cell:16,encounter:{}},formations:[]}};
  return {s,a,e,f};
}
test('carrapato vivo alterna somente mordidas, e aceita a saída do alcance',()=>{
  const {s,a,e}=setup();
  for(let i=0;i<2;i++){
    A.tick(s,.01);assert.equal(e.pending.id,bite);assert.equal(e.pending.duration,.25);
    for(let j=0;j<6;j++)A.tick(s,.05);
    assert.equal(e.pending,null);assert.ok(s.hp<100);e.next=a.clock;
  }
  e.next=a.clock;A.tick(s,.01);const before=s.hp;A.act(s,'av:dodge');
  for(let i=0;i<6;i++)A.tick(s,.05);
  assert.equal(s.hp,before);
});
for(const evade of [false,true])test('explosão única na morte, com esquiva '+evade,()=>{
  const {s,a,e,f}=setup();e.hp=1;e.next=100;
  ateImpacto(s,'av:light');assert.equal(e.hp,0);assert.equal(f.blasts?.length,1);
  assert.equal(f.blasts[0].art,pop);assert.equal(f.blasts[0].radiusPx,32);
  const checkpoint=JSON.stringify(s);
  const saved=E.carregar('teste',{getItem:()=>checkpoint});
  if(evade)A.act(saved,'av:dodge');
  for(let i=0;i<3;i++)A.tick(saved,.05);
  assert.equal(saved.hp,100);A.tick(saved,.06);
  assert.equal(saved.hp<100,!evade);assert.equal(saved.adv.visited['1-1'].blasts,undefined);
  for(let i=0;i<8;i++)A.tick(saved,.05);
  assert.equal(A.effects(saved).filter(ev=>ev.kind==='release'&&ev.art===pop).length,1);
  assert.equal(a.kills.enemy_ember_tick,1);
});

test('Estouro de Corrupção espera após a morte, persiste e permite sair da área',()=>{
  for(const recuar of [false,true]){
    const {s,a,e,f}=setup();
    // A primeira ação é própria. Na segunda o veterano já pode usar Ruptura.
    e.type='enemy_blackstone_thrall';e.uses=recuar?1:0;A.tick(s,.01);
    assert.equal(e.pending.id,recuar?'school_C20':'action_blackstone_thrall_melee');
    e.pending=null;e.next=100;e.hp=1;
    ateImpacto(s,'av:light');assert.equal(e.hp,0);
    assert.equal(f.blasts.length,1);assert.equal(f.blasts[0].art,'blackstoneBurst');
    const saved=E.carregar('teste',{getItem:()=>JSON.stringify(s)});
    if(recuar)saved.y+=60/caveHeight;
    for(let i=0;i<16;i++)A.tick(saved,.05);
    assert.equal(saved.hp,100);assert.ok(!saved.adv.corruption);
    A.tick(saved,.06);
    assert.equal(saved.hp<100,!recuar);assert.equal(saved.adv.corruption||0,recuar?0:1);
    assert.equal(saved.adv.visited['1-1'].blasts,undefined);assert.equal(a.kills[e.type],1);
  }
});
