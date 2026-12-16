'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
require('../aldeia');require('../mochila');require('../mundo-dados');
const E=require('../estado'),V=require('../vale-sul'),world=require('../mundo');
const enter=s=>{const p=V.gate(s);s.x=p.x;s.y=p.y;assert.ok(V.cross(s));};
const at=(s,c,r)=>Object.assign(s,V.world(V.point(c,r)));
function reload(s){
  let raw;
  const slot={getItem:()=>raw,setItem:(_,value)=>raw=value};
  assert.ok(E.salvar(s,'teste',slot));return E.carregar('teste',slot);
}
test('plantaSul · a estrada mantém acesso às portas, ao bebedouro e à sede',()=>{
  const s=E.novo(),gate=V.gate(s);
  const sede=world.farmNav(s);
  assert.ok(world.collision(sede,gate.x,gate.y));
  const chegada=world.path(sede,s,gate).at(-1);
  assert.equal(chegada.x,gate.x);assert.equal(chegada.y,gate.y);
  enter(s);assert.ok(V.active(s));const nav=world.farmNav(s);
  for(const p of V.spots(s)){
    assert.ok(world.collision(nav,p.x,p.y),p.label);
    const path=world.path(nav,s,p);assert.ok(path.length,p.label);
    assert.ok(Math.hypot(path.at(-1).x-p.x,path.at(-1).y-p.y)<.01,p.label);
  }
  assert.equal(world.collision(nav,336/1500,.324),false);
  assert.equal(world.collision(nav,22*32/1500,.48),false);
  s.village.buildingLevels.southTerrace=1;
  assert.equal(world.collision(world.farmNav(s),22*32/1500,.48),true);
  enter(s);assert.equal(s.village.farmArea,'farm');
  assert.ok(world.collision(world.farmNav(s),s.x,s.y),'Desembarque livre de vasos');
});
test('selaDiaria · duas viagens, uma ração, sem cavalo ao carregar ou dormir',()=>{
  const s=E.novo(),v=s.village;enter(s);at(s,20,6);v.buildingLevels.stable=1;
  const before=s.bag.item_animal_feed;
  E.dispatch(s,'v:south:ride');assert.ok(V.riding(s));assert.equal(s.bag.item_animal_feed,before-1);
  assert.equal(V.riding(reload(s)),false);
  E.dispatch(s,'v:south:off');E.dispatch(s,'v:south:ride');assert.equal(s.bag.item_animal_feed,before-1);
  E.dispatch(s,'v:bed:sleep');assert.equal(V.riding(s),false);
});
test('água, capim, vigor e estoque do silo no Vale Sul',()=>{
  const s=E.novo(),v=s.village;enter(s);at(s,10,14);
  v.water=0;E.dispatch(s,'v:well:fill');assert.equal(v.water,5);
  at(s,19,11);E.dispatch(s,'v:land:grass:624:276');
  assert.deepEqual(v.forage,[{x:624,y:276,ready:3}]);
  v.hay.capacity=60;E.dispatch(s,'v:south:cut');assert.equal(v.hay.n,0);
  E.dispatch(s,'v:bed:sleep');E.dispatch(s,'v:bed:sleep');at(s,19,11);
  E.dispatch(s,'v:south:cut');assert.equal(v.hay.n,1);
  assert.equal(reload(s).village.forage[0].ready,5);
});
test('tronco · dois golpes de ferro liberam um lote de seis madeiras',()=>{
  const s=E.novo();enter(s);at(s,7,13);s.village.tools.axe=2;
  const cut=()=>E.dispatch(s,'v:land:axe:240:300');
  cut();assert.equal(s.bag.item_material_wood,undefined);cut();cut();
  assert.equal(s.bag.item_material_wood,6);assert.equal(s.energy,92);
  assert.ok(V.open(s,240,300));
});
test('endereço do Vale Sul se mantém após salvar e não recebe rega remota da sede',()=>{
  const s=E.novo();enter(s);at(s,2,19);
  E.dispatch(s,'v:land:hoe:80:468');
  E.dispatch(s,'v:land:seed:80:468:item_seed_wheat');
  const saved=reload(s);assert.equal(saved.village.plots.at(-1).area,'south');
  assert.equal(saved.village.plots.at(-1).seed,'item_seed_wheat');
  enter(saved);E.dispatch(saved,'v:land:water:80:468');assert.equal(saved.village.plots.at(-1).watered,false);
});
