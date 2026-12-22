'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
require('../aldeia');require('../mochila');require('../mundo-dados');
const E=require('../estado'),M=require('../mudancas-rurais'),V=require('../vale-sul'),world=require('../mundo'),farm=require('../fazenda-visual');
const wood='item_material_wood';
function campaign(id='wine'){
  const s=E.novo(),v=s.village;
  v.homesBuilt.push(id);v.buildingLevels[id]=1;v.farmArea='south';s.bag[wood]=8;
  Object.assign(s,V.world(V.point(4,23)));
  return s;
}
const slots=new WeakMap();
function reload(s){
  let raw;const slot=slots.get(s)||{getItem:()=>raw,setItem:(_,value)=>raw=value};
  assert.ok(E.salvar(s,'teste',slot));const loaded=E.carregar('teste',slot);
  slots.set(loaded,slot);return loaded;
}
function move(s,id){
  E.dispatch(s,'v:move:select:'+id);E.dispatch(s,'v:move:confirm:'+id);
}
test('legacyDoor · saída antiga e perfil independente',()=>{
  const s=campaign(),a=campaign();
  const p=farm.portaAnexo('cheese',s.village);
  assert.equal(p.x,790/1500);assert.equal(p.y,744/1000);
  move(s,'wine');E.dispatch(s,'v:bed:sleep');
  assert.deepEqual(a.village.layout,{});
  assert.equal(farm.portaAnexo('wine',a.village).x,899/1500);
});
test('moveWine · pagamento, reserva, malha de origem e destino, retorno à sede',()=>{
  let s=campaign();const before=s.village;
  assert.equal(world.collision(world.farmNav({...s,village:{...before,farmArea:'farm'}}),.57,.7),false);
  move(s,'wine');
  assert.equal(before.construction.move,'wine');
  assert.equal(s.gold,40);assert.equal(s.bag[wood],4);
  assert.equal(V.open(s,80,468),false);assert.equal(before.layout.wine,undefined);
  s=reload(s);E.dispatch(s,'v:bed:sleep');s=reload(s);
  const v=s.village;assert.deepEqual(v.layout.wine,{c:2,r:18});
  const door=farm.portaAnexo('wine',v),nav=world.farmNav(s);
  assert.equal(world.collision(nav,door.x,door.y),true);
  assert.equal(world.collision(nav,door.x,.5),false);
  assert.ok(world.path(nav,V.gate(s),door).length);
  assert.equal(V.spots(s).find(p=>p.lot==='wine').area,'anexo:wine');
  v.farmArea='farm';assert.equal(world.collision(world.farmNav(s),.57,.7),true);
  s.gold=60;move(s,'wine');E.dispatch(s,'v:bed:sleep');
  assert.equal(v.layout.wine,undefined);assert.equal(world.collision(world.farmNav(s),.57,.7),false);
});
test('moveInterrupted · conflito detectado ao amanhecer sem reembolso repetido',()=>{
  const s=campaign(),v=s.village;
  v.chainLog.sq_nimble_3={n:0,done:false};
  move(s,'wine');v.plots.push({...V.point(2,18),area:'south',zone:'free',tilled:true});
  E.dispatch(s,'v:bed:sleep');assert.deepEqual(v.layout,{});
  assert.equal(v.chainLog.sq_nimble_3.n,0);
  assert.equal(s.gold,100);assert.equal(s.bag[wood],8);
  E.dispatch(s,'v:move:refund');assert.equal(s.gold,100);assert.equal(s.bag[wood],8);
});
test('blockedRoute e gateWidth · poço e montaria exigem acesso contínuo',()=>{
  const s=campaign(),v=s.village;
  assert.ok(M.routes(v));
  const fence=(c,r)=>({...V.point(c,r),area:'south',kind:'fence'});
  v.landscape=[fence(9,14),fence(11,14),fence(10,15)];assert.equal(M.routes(v),false);
  v.landscape=[fence(19,6)];assert.equal(M.routes(v),false);
  v.landscape[0].kind='gate';v.landscape[0].open=true;assert.ok(M.routes(v));
});
test('Lotes móveis · projetos livres, reservas, geometria e postos ocupados',()=>{
  const s=campaign(),v=s.village;
  for(const id of ['mill','shed','stable','apiary#1','compostBin','wine']){
    assert.equal(M.preview(s,id,{c:2,r:18}),'',id);
    assert.ok(M.preview(s,id,{c:15,r:1}));
    assert.ok(M.preview(s,id,{c:23,r:18}));
  }
  v.stationJobs['wine:1']={ready:2};assert.ok(M.preview(s,'wine',{c:2,r:18}));delete v.stationJobs['wine:1'];
  M.apply(s,'mill',{c:2,r:18});assert.equal(s.gold,100);
  assert.equal(v.layout.mill.r,18);assert.ok(M.valid(v));
  v.layout.wine={c:2,r:18};assert.equal(M.valid(v),false);
  v.layout.wine={c:2,r:0};assert.equal(M.valid(v),false);
});
test('Pintura · paleta comprada por prédio e reaplicada após recarga',()=>{
  let s=campaign();
  E.dispatch(s,'v:move:select:wine');E.dispatch(s,'v:move:paint:wine:jade');
  assert.equal(s.gold,20);s=reload(s);
  E.dispatch(s,'v:move:select:wine');E.dispatch(s,'v:move:paint:wine:original');
  E.dispatch(s,'v:move:paint:wine:jade');
  assert.equal(s.gold,20);assert.equal(s.village.facades.wine.active,'jade');
});
test('Apiário · deslocar caixa vazia suspende uma noite de produção',()=>{
  const s=campaign('apiary#1'),v=s.village;
  Object.assign(s,V.world(V.point(3,19)));
  move(s,'apiary#1');assert.ok(v.construction?.move);
  E.dispatch(s,'v:bed:sleep');
  assert.deepEqual(v.layout['apiary#1'],{c:3,r:18});
  assert.ok(!v.hives['apiary#1']?.nights);
  E.dispatch(s,'v:bed:sleep');assert.equal(v.hives['apiary#1'].nights,1);
});
test('Setor pecuário · mudança em recuo com acesso aos dois abrigos',()=>{
  for(const id of ['coop','barn']){
    const s=campaign(id),v=s.village;v.farmArea='farm';s.hour=19;
    const original=farm.portaAnexo(id,v);
    move(s,id);E.dispatch(s,'v:bed:sleep');
    const door=farm.portaAnexo(id,v),nav=world.farmNav(s);
    assert.equal(door.y,original.y-.024);
    assert.ok(world.collision(nav,door.x,door.y));
    const path=world.path(nav,V.gate(s),door);
    assert.ok(path.length);assert.ok(Math.hypot(door.x-path.at(-1).x,door.y-path.at(-1).y)<.01);
    assert.ok(reload(s).village.layout[id]);
  }
});
