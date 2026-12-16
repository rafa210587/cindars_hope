'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../aldeia'),E=require('../estado'),D=require('../demanda-rural');
const H=require('../reserva-feno'),P=require('../projetos-rurais');
require('../mochila');

test('retorno base por dia de rebrota fica próximo entre pimenta e uva',()=>{
  const s=E.novo();s.day=65;
  const pepper='item_crop_sunpepper',grape='item_crop_brigandini_grape';
  s.bag[pepper]=2;s.bag[grape]=2;
  // A pimenta está na entressafra em Véu.
  assert.equal(A.shipmentQuote(s,pepper,2).added,47);
  assert.equal(A.shipmentQuote(s,grape,2).added,72);
  const daily=id=>A.shipmentQuote(s,id,2).added/D.quote(s,id).rate;
  assert.ok(Math.abs(daily(pepper)/3-daily(grape)/5)<1);
});

test('demanda de rebrotas agrega qualidades, mantém o preço do dia e se recupera',()=>{
  const s=E.novo(),v=s.village,id='item_crop_brigandini_grape';
  s.day=45;
  D.record(v,44,id,23);assert.equal(D.quote(s,id).discount,0);
  D.record(v,44,id+'_silver',1);assert.equal(D.quote(s,id).discount,5);
  D.record(v,44,id+'_senya2',12);assert.equal(D.quote(s,id).discount,10);
  D.record(v,45,id+'_gold',200);assert.equal(D.quote(s,id).discount,10);
  s.day++;assert.equal(D.quote(s,id).discount,35);
  D.record(v,46,'item_crop_wheat',200);s.day++;assert.equal(D.quote(s,'item_crop_wheat').discount,20);
  s.day=53;assert.equal(D.quote(s,id).discount,0);
});

test('só as alas plantadas e o rebanho acima da isenção pagam o custo avançado',()=>{
  const s=E.novo(),v=s.village;
  v.homesBuilt.push('barn','coop','greenhouse');
  Object.assign(v.buildingLevels,{barn:3,coop:3,greenhouse:3});
  P.completeGlass(v);
  for(let i=0;i<4;i++)v.herd['animal_chicken#'+(i+1)]={};
  for(const p of v.plots)if(p.zone==='greenhouse'&&p.slot<8)p.seed='item_seed_sunpepper';
  assert.equal(H.upkeep(v),0);
  for(const p of v.plots)if(p.zone==='greenhouse')p.seed='item_seed_brigandini_grape';
  assert.equal(H.upkeep(v),72);
  for(let i=0;i<6;i++)v.herd['animal_cow#'+(i+1)]={};
  assert.equal(H.upkeep(v),162);
  v.plots.at(-1).seed=null;assert.equal(H.upkeep(v),159);
  assert.match(H.maintenance(v),/abrigos 90 .*estufa 69/);
  assert.match(H.upgradeFee('greenhouse',3),/3 ouro/);
});

test('custo da ala sem rebanho é debitado uma vez, limitado ao saldo e preservado no save',()=>{
  const s=E.novo(),v=s.village;
  v.homesBuilt.push('greenhouse');v.buildingLevels.greenhouse=2;
  P.completeGlass(v);
  Object.assign(v.plots.at(-1),{seed:'item_seed_brigandini_grape',tilled:true});
  assert.equal(H.upkeep(v),3);
  assert.match(A.info(s,'shipping').join(' '),/estufa 3/);
  s.gold=5;E.dispatch(s,'v:bed:sleep');assert.equal(s.gold,2);
  let data;
  const mem={getItem:()=>data,setItem:(_,d)=>data=d};
  assert.ok(E.salvar(s,'teste',mem));const loaded=E.carregar('teste',mem);
  assert.equal(loaded.gold,2);E.dispatch(loaded,'v:bed:sleep');assert.equal(loaded.gold,0);
});
