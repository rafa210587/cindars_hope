'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aldeia'),M=require('../mochila'),land=require('../terreno-livre');
require('../mundo-dados');
const farm=require('../fazenda-visual'),world=require('../mundo');
function go(s,x=640,y=336){s.x=x/1500;s.y=(y-22)/1000;}
function use(s,tool,x=640,y=336,item=''){return E.dispatch(s,['v','land',tool,x,y,item].join(':'));}
const sleep=s=>E.dispatch(s,'v:bed:sleep');
function slot(){
  let raw;return {getItem:()=>raw,setItem:(_,text)=>raw=text};
}
function reload(s,storage=slot()){
  assert.ok(E.salvar(s,'teste',storage));
  return E.carregar('teste',storage);
}
test('ferramentas recusam distância, ponte, portas, rio, lote, pasto, vigor baixo e alvo adulterado',()=>{
  const s=E.novo();go(s);
  use(s,'hoe',800,336);assert.equal(s.village.plots.length,10);
  for(const [x,y] of [[704,456],[704,480],[704,576],[992,312],[1184,288],[1024,600],
    [800,696],[224,624],[256,528],[641,336],[608,480],[384,648]]){
    go(s,x,y);assert.ok(land.preview(s,'hoe',x,y).reason,x+','+y);
    use(s,'hoe',x,y);
  }
  assert.equal(s.energy,100);go(s);s.energy=2;use(s,'hoe');
  assert.equal(s.village.plots.length,10);assert.equal(s.energy,2);
});
test('poço abastece só por perto, respeita a mochila e preserva as cargas no save',()=>{
  const s=E.novo();s.village.water=2;go(s,620,440);
  E.dispatch(s,'v:well:fill');assert.equal(s.village.water,2);
  go(s,620,304);
  assert.deepEqual(A.actions(s,'well').map(a=>a.id),['v:well:fill','v:well:bottle']);
  E.dispatch(s,'v:well:fill');assert.equal(s.village.water,5);
  assert.match(E.dispatch(s,'v:well:fill'),/cheio/);
  E.dispatch(s,'v:well:bottle');
  const saved=reload(s);assert.equal(saved.bag.item_material_water,1);assert.equal(saved.village.water,5);
  s.bag={item_seed_wheat:40*M.stackLimit('item_seed_wheat')};M.sync(s);
  assert.match(E.dispatch(s,'v:well:bottle'),/Mochila cheia/);
  assert.equal(s.bag.item_material_water,undefined);
  assert.equal(s.energy,100);assert.equal(s.gold,100);
});
test('sulco avulso, plantio, rega, adubo, save, colheita única e remoção',()=>{
  const storage=slot();let s=E.novo();go(s);use(s,'hoe');use(s,'hoe');
  assert.equal(s.village.plots.length,11);assert.equal(s.energy,97);
  use(s,'seed',640,336,'item_seed_wheat');use(s,'fert');use(s,'shovel');
  assert.equal(s.village.plots[10].seed,'item_seed_wheat');
  for(let i=0;i<3;i++){
    if(!s.village.plots[10].watered)use(s,'water');
    sleep(s);s=reload(s,storage);go(s);
  }
  use(s,'harvest');use(s,'harvest');
  assert.equal(s.bag.item_crop_wheat_silver,3);
  use(s,'shovel');assert.equal(s.village.plots.length,10);assert.equal(s.village.index,9);
  assert.equal(land.preview(s,'hoe',640,336).reason,'');
});
test('migração identifica a estufa nas duas ordens sem perder sementes, adubo ou seleção',()=>{
  for(const ids of [['greenhouse','expansion'],['expansion','greenhouse']]){
    const s=E.novo(),v=s.village;delete v.landVersion;
    v.homesBuilt=ids;v.index=16;
    for(let i=0;i<8;i++)v.plots.push({...v.plots[0],seed:'item_seed_wheat',age:2,tilled:true,fert:true});
    const copy=reload(s),plots=copy.village.plots;
    assert.equal(copy.village.index,16);assert.equal(plots[16].age,2);assert.equal(plots[16].fert,true);
    for(let i=10;i<18;i++)assert.equal(plots[i].zone,ids[Math.floor((i-10)/4)]);
  }
});
test('sulcos antes e entre obras não mudam local de estufa, chuva e estação ao desfazer',()=>{
  const s=E.novo(),v=s.village;
  go(s);use(s,'hoe');v.construction={id:'greenhouse',ready:2};sleep(s);
  go(s,672);use(s,'hoe',672);v.construction={id:'expansion',ready:3};sleep(s);
  const first=farm.location(11,s),second=farm.location(16,s);
  assert.equal(farm.room(first),'greenhouse');assert.equal(farm.room(second),null);
  go(s);use(s,'shovel');
  assert.equal(farm.location(10,s).x,first.x);assert.equal(farm.location(15,s).x,second.x);
  for(let i=0;i<20&&!['Chuva','Tempestade'].includes(v.weather);i++)sleep(s);
  assert.equal(v.plots[10].watered,false);assert.equal(v.plots[14].watered,true);
  while(s.day<29)sleep(s);
  v.index=14;assert.match(A.actions(s,'plots').find(a=>a.id.endsWith('item_seed_carrot')).disabled,/estação/);
  v.index=10;E.dispatch(s,'v:plots:till');
  assert.equal(A.actions(s,'plots').find(a=>a.id.endsWith('item_seed_carrot')).disabled,'');
});
test('mochila cheia não recolhe nem consome vigor, coordenadas duplicadas não substituem o save',()=>{
  const s=E.novo();go(s);use(s,'hoe');
  Object.assign(s.village.plots[10],{seed:'item_seed_wheat',age:3});
  s.bag={item_seed_wheat:40*M.stackLimit('item_seed_wheat')};M.sync(s);
  assert.match(use(s,'harvest'),/Mochila cheia/);assert.equal(s.energy,97);
  assert.equal(s.village.plots[10].age,3);
  const state=E.novo();go(state);use(state,'hoe');let raw;
  const slot={getItem:()=>raw,setItem:(_,text)=>raw=text};
  assert.ok(E.salvar(state,'teste',slot));
  state.village.plots.push({...state.village.plots[10]});
  assert.equal(E.salvar(state,'teste',slot),false);assert.equal(E.carregar('teste',slot).village.plots.length,11);
});
test('ampliação norte mantém acesso à porteira e separa plantação de cerca',()=>{
  const s=E.novo(),v=s.village;v.homesBuilt.push('expansion');
  E.dispatch(s,'v:forest:tree');go(s,256,528);
  use(s,'fence',256,528);assert.ok(land.preview(s,'hoe',256,528).reason);
  go(s,288,504);use(s,'hoe',288,504);assert.ok(land.preview(s,'fence',288,504).reason);
  const nav=world.farmNav(s),end={x:256/1500,y:.528};
  const route=world.path(nav,{x:390/1500,y:.651},end);
  assert.ok(route.length);assert.deepEqual(route.at(-1),end);
});
