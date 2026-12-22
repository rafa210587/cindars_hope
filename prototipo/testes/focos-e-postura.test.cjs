'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const T=require('../taticas-inimigos'),A=require('../aventura'),E=require('../estado');
require('../aldeia');require('../mochila');require('../equipamento-jogo');

const king=()=>({type:'enemy_meteor_ooze_king',boss:true,level:75,meteorPhase:1});
test('dois focos distintos, abertura, persistência e mudança de fase',()=>{
  const e=king();
  assert.equal(T.focusMask({...e,level:15}),0);
  assert.equal(T.focusMask({...e,boss:false}),0);
  assert.equal(T.focusMask(e),3);
  assert.ok(T.breakFocus(e,1,1));
  assert.equal(T.breakFocus(e,2,1),false);
  assert.equal(e.coreExposed,undefined);
  const copy=JSON.parse(JSON.stringify(e));
  copy.pending={at:3.5};
  assert.ok(T.breakFocus(copy,3,2));
  assert.equal(copy.pending,null);assert.equal(copy.coreExposed,6);
  assert.equal(T.focusMask(copy),0);assert.equal(T.breakFocus(copy,5,3),false);
  copy.meteorPhase=2;
  assert.equal(T.focusMask(copy),3);
  assert.ok(T.breakFocus(copy,9,3));assert.equal(copy.coreExposed,12);
});
test('o reforço importa com a guarda erguida e a janela aceita equipamento inferior',()=>{
  const e={boss:true,level:100};
  assert.ok(T.armorScale(e,6,1)<T.armorScale(e,10,1));
  assert.equal(T.armorScale(e,10,1),1);
  assert.equal(T.armorScale({...e,coreExposed:2},0,1),1);
  assert.equal(T.armorScale({...e,level:15},0,1),1);
  assert.equal(T.armorScale({...e,boss:false},0,1),1);
});
test('a cota conta apenas lacaios temporários vivos e ativos',()=>{
  const list=Array.from({length:5},(_,i)=>({hp:1,id:'1-90-boss-add1-'+i}));
  assert.equal(T.summonRoom(list),0);
  list[0].hp=0;list[1].sealed=true;list.push({hp:20,id:'1-90-boss'});
  assert.equal(T.summonRoom(list),1);
});
test('o guardião 75 avisa a investida, mantém a passagem fechada e perde um foco por pesado',()=>{
  const s=E.novo();A.init(s);
  s.scene='cave';s.adv.floor=74;
  s.day=s.village.lastDay=85;
  s.village.quests.mq_act2_05_fragment_of_memory={done:true,finishedDay:57};
  s.village.quests.mq_act3_01_blackstone_ledger={done:true};
  assert.doesNotMatch(A.info(s,'descent').join(' '),/focos/);
  A.act(s,'av:down');
  const a=s.adv,f=a.visited[a.run+'-75'],e=f.enemies.find(o=>o.boss);
  for(const o of f.enemies)if(o!==e)o.sealed=true;
  Object.assign(f,{trap:false,terrain:{formations:[]},nodes:[]});
  Object.assign(e,{x:.5,y:.5,next:0});
  Object.assign(s,{x:.494,y:.5});a.target=e.id;a.heading='right';
  for(let i=0;i<30&&!e.pending;i++)A.tick(s,.05);
  assert.equal(e.pending?.id,'meteorLunge');
  assert.ok(e.pending.chargeWidth>0);
  assert.ok(A.actions(s,'descent').find(o=>o.id==='av:down').disabled);
  A.act(s,'av:heavy');
  for(let i=0;i<15&&T.focusMask(e)===3;i++)A.tick(s,.05);
  assert.equal(T.focusMask(e),2);
});
