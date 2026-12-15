'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aldeia'),M=require('../mochila'),V=require('../viveiro'),O=require('../procedencia');
const trout='item_fish_amber_trout',feed='item_animal_feed',slot='pond:0';
function setup(id=trout,n=6,rations=2){
  const s=E.novo(),v=s.village;
  v.homesBuilt.push('pond');v.buildingLevels.pond=1;
  s.bag={[id]:n,[feed]:rations};M.sync(s);
  return s;
}
function act(s,id){
  s.village.farmArea='south';s.x=848/1500;s.y=.156;
  return E.dispatch(s,'v:pond:'+id);
}
function sleep(s,n=1){
  for(let i=0;i<n;i++){
    const d=s.day;E.dispatch(s,'v:bed:sleep');assert.equal(s.day,d+1);
    V.dawn(s); // uma segunda notificação no mesmo dia deve ser inócua
  }
}
const slots=new WeakMap();
function reload(s){
  let raw=slots.get(s);const storage={getItem:()=>raw,setItem:(_,val)=>{raw=val;}};
  assert.ok(E.salvar(s,'teste',storage));
  const restored=E.carregar('teste',storage);slots.set(restored,raw);return restored;
}
test('seis trutas, duas rações, pausa e retomada após salvar · lote integral',()=>{
  let s=setup();
  act(s,'stock:'+trout+':6');act(s,'feed:7');
  assert.equal(s.bag[trout],undefined);assert.equal(s.bag[feed],undefined);
  sleep(s,3);s=reload(s);
  assert.equal(s.village.pond.nights,2);assert.equal(s.village.stationJobs[slot],undefined);
  act(s,'withdraw');assert.equal(s.village.pond.count,6);
  s.bag[feed]=9;M.sync(s);act(s,'feed:7');act(s,'feed:1');assert.equal(s.bag[feed],2);
  sleep(s,4);s=reload(s);
  const v=s.village,j=v.stationJobs[slot];
  assert.equal(j.ready,5);assert.equal(j.qty,3);assert.equal(v.pond.feed,6);
  assert.equal(AldeiaDados.items[j.output].value,27);
  s.bag={item_seed_wheat:40*M.stackLimit('item_seed_wheat')};M.sync(s);
  assert.match(act(s,'collect'),/espaço/);assert.deepEqual(v.stationJobs[slot],j);
  s.bag={};M.sync(s);act(s,'collect');act(s,'collect');
  assert.equal(s.bag[j.output],3);assert.equal(v.stationJobs[slot],undefined);
  assert.ok(A.shipmentQuote(s,j.output,3));
  act(s,'withdraw');act(s,'withdraw');sleep(s);
  assert.equal(s.bag[trout],6);assert.equal(v.pond.feed,6);assert.ok(V.valid(v));
});
test('somente próprios e uma espécie por vez, sem clonagem de lotes mistos',()=>{
  const s=setup(),v=s.village;
  s.origin.stores.bag[trout]=[...O.purchased(4,120),...O.plain('earned',2)];
  s.bag.item_fish_common=2;M.sync(s);
  E.dispatch(s,'v:pond:stock:'+trout+':2');assert.equal(v.pond.count,0);
  act(s,'stock:'+trout+':3');assert.equal(v.pond.count,0);
  act(s,'stock:'+trout+':2');assert.equal(v.pond.count,2);
  act(s,'stock:item_fish_common:2');assert.equal(v.pond.count,2);
  assert.deepEqual(s.origin.stores.bag[trout],O.purchased(4,120));
  act(s,'withdraw');assert.equal(s.bag[trout],6);
  assert.deepEqual(s.origin.stores.bag[trout],[...O.purchased(4,120),...O.plain('earned',2)]);
});
test('o Gelo mantém os reprodutores e a reserva, e as ovas sobrevivem à recarga',()=>{
  let s=setup(trout,3,7);
  s.day=s.village.lastDay=83;
  act(s,'stock:'+trout+':2');act(s,'stock:'+trout+':1');act(s,'feed:7');
  sleep(s,3);act(s,'collect');s=reload(s);
  assert.equal(s.bag.item_roe_amber_trout,1);
  assert.equal(s.village.pond.species,trout);assert.equal(s.village.pond.count,3);
  assert.equal(s.village.pond.feed,4);
});
for(const [species,value] of [['item_fish_common',18],['item_fish_mirrorfin',36]]){
  test(species+' · cinco peixes produzem duas porções, validação do lote',()=>{
    const s=setup(species,5,3),v=s.village;
    act(s,'stock:'+species+':5');act(s,'feed:7');sleep(s,3);
    const j=v.stationJobs[slot];assert.equal(j.qty,2);
    assert.equal(AldeiaDados.items[j.output].value,value);assert.ok(V.valid(v));
    for(const change of [{qty:3},{ready:5},{output:'item_roe_amber_trout'},{originLots:[]}]){
      assert.equal(V.valid({...v,stationJobs:{[slot]:{...j,...change}}}),false);
    }
    assert.equal(V.valid({...v,stationJobs:{}}),false);
    assert.equal(V.valid({...v,pond:{...v.pond,originLots:O.purchased(5,50)}}),false);
  });
}
