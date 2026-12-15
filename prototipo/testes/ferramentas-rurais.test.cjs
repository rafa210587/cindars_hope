'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const A=require('../aldeia'),E=require('../estado'),F=require('../ferramentas-rurais'),M=require('../mochila');
const act=(s,id)=>E.dispatch(s,id);
const sleep=s=>act(s,'v:bed:sleep');
function storage(){let raw;return {getItem:()=>raw,setItem:(_,value)=>raw=value};}
function reload(s,slot=storage()){
  assert.ok(E.salvar(s,'teste',slot));
  return E.carregar('teste',slot);
}
test('cobre_219_220 · Dagna conserva cargas e entrega após recarregar uma única vez',()=>{
  let s=E.novo();s.village.water=2;
  const buy='v:tools:water:1:full';
  s.gold=219;act(s,buy);assert.equal(s.gold,219);assert.equal(s.village.tools.order,null);
  s.gold=220;act(s,buy);assert.equal(s.gold,0);assert.equal(F.capacity(s.village),5);
  assert.equal(A.actions(s,'tools').length,1);
  const slot=storage();s=reload(s,slot);sleep(s);s=reload(s,slot);
  assert.equal(F.capacity(s.village),10);assert.equal(s.village.water,2);
  assert.equal(s.village.tools.order,null);assert.equal(s.gold,0);
  s.gold=5000;act(s,'v:tools:water:3:full');assert.equal(s.gold,5000);
});
test('encomenda com minério é integral e respeita fila única',()=>{
  const s=E.novo(),ore='item_material_copper_ore',id='v:tools:hoe:1:ore';
  s.gold=500;s.bag[ore]=2;act(s,id);assert.equal(s.gold,500);
  s.bag[ore]=3;act(s,id);assert.equal(s.gold,340);assert.equal(s.bag[ore],undefined);
  act(s,'v:tools:axe:1:full');assert.equal(s.gold,340);
  sleep(s);assert.equal(s.village.tools.hoe,1);assert.equal(s.village.tools.axe,0);
});
test('linha_mista · salta parcela molhada, rejeita lote alterado e recusa parcial',()=>{
  const s=E.novo(),v=s.village;
  s.x=598/1500;s.y=.362;v.tools.water=1;
  const quote=()=>F.quoteStroke(s,{tool:'water',x:625,y:362,dir:'right',shape:1});
  v.plots.forEach(p=>p.tilled=true);
  v.plots[1].watered=true;v.water=1;
  assert.match(quote().reason,/água/);assert.equal(s.energy,100);
  v.water=2;const q=quote();
  assert.deepEqual(q.targets.map(c=>c.index),[0,2]);assert.equal(q.energy,4);assert.equal(q.water,2);
  v.plots[0].watered=true;assert.match(act(s,q.id),/mudou/);assert.equal(v.water,2);
  v.plots[0].watered=false;act(s,q.id);
  assert.equal(s.energy,96);assert.equal(v.water,0);assert.ok(v.plots.slice(0,3).every(p=>p.watered));
  act(s,q.id);assert.equal(s.energy,96);
});
test('enxada respeita o canal e o nível, sem interpolar o lado oposto',()=>{
  const s=E.novo();s.x=617/1500;s.y=.528;
  const q=()=>F.quoteStroke(s,{tool:'hoe',x:640,y:528,dir:'right',shape:2});
  assert.match(q().reason,/Dagna/);s.village.tools.hoe=2;
  assert.deepEqual(q().targets.map(c=>c.x),[640,672]);act(s,q().id);
  assert.equal(s.village.plots.length,12);assert.equal(s.energy,95);
  s.y=.552;
  assert.deepEqual(F.quoteStroke(s,{tool:'hoe',x:640,y:552,dir:'right',shape:2}).targets.map(c=>c.x),[640]);
  s.x=.85;assert.match(q().reason,/Aproxime/);
});
test('machado de cristal recolhe as quatro madeiras no baú sem duplicar',()=>{
  const s=E.novo();s.village.tools.axe=4;s.x=450/1500;s.y=.411;
  s.bag={item_seed_wheat:M.stackLimit('item_seed_wheat')*40};M.sync(s);
  act(s,'v:land:axe:451:440');act(s,'v:land:axe:451:440');
  assert.equal(s.village.chest.item_material_wood,4);assert.equal(s.energy,97);
  assert.equal(reload(s).village.chest.item_material_wood,4);
});
test('slots da estufa recebem gesto sem alcançar a horta',()=>{
  const s=E.novo(),v=s.village;v.homesBuilt.push('greenhouse');v.tools.water=4;
  const farm=require('../fazenda-visual');v.buildingLevels.greenhouse=3;
  ProjetosRurais.completeGlass(v);farm.enterGlass(s,2);
  const first=v.plots.findIndex(p=>p.slot===16),pos=farm.location(first,s);
  s.x=pos.x;s.y=pos.y;
  for(const p of v.plots)p.tilled=true;
  const q=F.quoteStroke(s,{tool:'water',x:Math.round(pos.x*1500),y:Math.round(pos.y*1000),dir:'down',shape:2});
  assert.equal(q.reason,'');assert.equal(q.targets.length,4);act(s,q.id);
  assert.equal(v.water,1);assert.deepEqual(v.plots.filter(p=>p.watered).map(p=>p.slot),[16,20,24,28]);
});
