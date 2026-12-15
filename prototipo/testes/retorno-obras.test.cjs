'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
require('../aldeia');
const E=require('../estado'),P=require('../projetos-rurais'),I=require('../irrigacao-rural');
const M=require('../mochila'),F=require('../ferramentas-rurais');

test('rede informa a cobertura marginal antes de gastar ouro',()=>{
  const s=E.novo(),v=s.village;
  v.irrigation.pieces.push({area:'farm',x:672,y:336,id:1,kind:'simple',stock:0});
  s.x=704/1500;s.y=.336;
  const before=JSON.stringify(v.irrigation);
  const row=I.actions(s).find(a=>a.id.includes('place:iron:full'));
  assert.match(row.detail,/3 canteiro.*2 novos/);
  assert.equal(JSON.stringify(v.irrigation),before);
});

test('estoque compartilhado e espaço para o lote de dois animais com qualidade mista',()=>{
  const s=E.novo(),v=s.village;
  v.homesBuilt.push('coop');v.buildingLevels.coop=3;
  for(const id of ['animal_chicken','animal_chicken#2'])v.herd[id]={stock:2,premium:1};
  const action=k=>P.actions(s).find(a=>a.id==='v:projects:'+k+':coop');
  assert.match(action('auto').detail,/2 rações/);
  M.sync(s);
  const ready=action('collect');
  assert.equal(ready.disabled,'');assert.match(ready.detail,/4 produtos de 2 animais/);
  s.pack=s.pack.map(()=>({id:'item_material_wood',n:99}));
  assert.match(action('collect').disabled,/Falta espaço/);
  assert.equal(v.herd.animal_chicken.stock,2);
  s.pack.fill(null);M.sync(s);
  E.dispatch(s,'v:projects:collect:coop');
  assert.equal(s.bag.item_animal_egg,2);
  assert.equal(s.bag.item_animal_egg_premium,2);
  assert.equal(v.herd['animal_chicken#2'].stock,0);
});

test('ferraria mostra a diferença de capacidade e vigor da próxima compra',()=>{
  const s=E.novo();
  assert.ok(F.actions(s).some(a=>a.detail.includes('5 → 10 cargas')));
  assert.ok(F.actions(s).some(a=>a.detail.includes('6 → 5 vigor')));
});
