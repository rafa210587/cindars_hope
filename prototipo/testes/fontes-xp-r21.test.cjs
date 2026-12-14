'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura'),V=require('../aldeia');
const M=require('../mochila'),catalog=require('../aventura-dados');
test('cada espécie colhida à mão paga uma vez, inclusive no avanço de nível',()=>{
  const s=E.novo();s.xp=50;
  const p=s.village.plots[0];
  const harvest=(seed,age)=>{
    Object.assign(p,{seed,age,tilled:true});
    V.act(s,'v:plots:harvest');
  };
  harvest('item_seed_wheat',0);assert.equal(s.xp,50);
  harvest('item_seed_wheat',8);assert.equal(s.level,2);assert.equal(s.xp,0);assert.equal(s.adv.points,1);
  harvest('item_seed_wheat',8);assert.equal(s.xp,0);
  harvest('item_seed_carrot',8);assert.equal(s.xp,10);
  assert.deepEqual(s.adv.harvestXpSeeds,['item_seed_wheat','item_seed_carrot']);
});
test('entrada usa a banda de dez andares e preserva a maior descoberta através de incursões',()=>{
  const s=E.novo();s.scene='cave';s.level=20;s.adv.floor=10;
  A.arrive(s);assert.equal(s.xp,15);s.adv.floor=11;A.arrive(s);assert.equal(s.xp,45);
  s.adv.floor=10;A.arrive(s);assert.equal(s.xp,45);
  s.adv.run++;s.adv.visited={};A.arrive(s);assert.equal(s.xp,45);assert.equal(s.adv.deepestXpFloor,11);
});
test('colheita que não cabe não consome a primeira recompensa da espécie',()=>{
  const s=E.novo(),ids=Object.keys(catalog.items).filter(id=>id!== 'item_crop_wheat').slice(0,s.pack.length);
  s.bag=Object.fromEntries(ids.map(id=>[id,1]));M.sync(s);
  Object.assign(s.village.plots[0],{tilled:true,seed:'item_seed_wheat',age:4});
  assert.match(E.dispatch(s,'v:plots:harvest'),/Mochila cheia/);assert.equal(s.xp,0);
  assert.equal(s.village.plots[0].seed,'item_seed_wheat');assert.ok(!s.adv.harvestXpSeeds?.length);
  delete s.bag[ids[0]];M.sync(s);
  assert.match(E.dispatch(s,'v:plots:harvest'),/\+10 XP/);assert.equal(s.xp,10);
});
test('carregar uma campanha antiga preserva o recorde comprovado antes de calcular qualquer prêmio',()=>{
  const s=E.novo();s.scene='cave';s.adv.floor=16;s.adv.checkpoints=[1,5,10,15];A.arrive(s);
  const old=JSON.parse(JSON.stringify(s));delete old.adv.deepestXpFloor;
  const initialXp=old.xp;A.init(old);assert.equal(old.adv.deepestXpFloor,16);
  A.arrive(old);assert.equal(old.xp,initialXp);assert.deepEqual(old.adv.visited,s.adv.visited);
});
