'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const Estado=require('../estado'),Aldeia=require('../aldeia'),Aventura=require('../aventura');
require('../aldeia-dados');require('../mundo-dados');require('../mundo');require('../rotinas-cidade');
const atlas=require('../atlas-vaalara');
function start(){const s=Estado.novo();Aventura.init(s);Aldeia.init(s);return s;}
test('o mapa distingue coordenada pessoal, área de recursos e alvo conhecido',()=>{
  const s=start(),supplies='quest_first_supplies_for_cindar';
  // A campanha nova já acompanha a carta de Corvus.
  assert.equal(atlas.tracked(s,[]).entry.id,'mq_act1_00');
  assert.equal(atlas.tracked(s,[]).pin.target,'door:House_Temple','o botão do mapa caminha até a porta do templo');
  Aldeia.act(s,'v:quests:accept:'+supplies);
  Aldeia.trackQuest(s,supplies);s.bag.item_material_wood=2;s.bag.item_material_stone=1;
  const target=atlas.tracked(s,[]);
  assert.equal(target.step.item,'item_material_stone');
  assert.equal(target.pin.kind,'area');assert.equal(target.pin.page,'farm');
  const woods=Mundo.places.farm.find(p=>p.area==='forest');
  assert.deepEqual([target.pin.x,target.pin.y],[woods.x,woods.y]);
  const before=JSON.stringify(s);
  assert.equal(atlas.mark(s,'town',NaN,1),false);
  assert.equal(JSON.stringify(s),before);
  assert.equal(atlas.mark(s,'town',.42,.76),true);
  assert.equal(atlas.cell(.42,.76),'G5');
  const resumed=JSON.parse(JSON.stringify(s));
  assert.deepEqual(atlas.destination(resumed),{page:'town',x:.42,y:.76});
  assert.deepEqual(atlas.tracked(resumed,[]).pin,target.pin);
  assert.equal(s.scene,'farm');
});
test('a posição conhecida do personagem é exata e um alvo no templo aponta a entrada',()=>{
  const s=start();Aldeia.trackQuest(s,'mq_act1_00');s.hour=8;
  const observed={npc:'npc_corvus',label:'Corvus',x:.351,y:.443};
  assert.equal(atlas.tracked(s,[observed]).pin.kind,'exact');
  const remote=atlas.tracked(s,[]).pin;
  assert.equal(remote.kind,'entrance');assert.equal(remote.page,'town');
  const door=Mundo.places.town.find(p=>p.area==='door:House_Temple');
  assert.equal(remote.x,door.x);assert.equal(remote.y,door.y);
});
test('a marca pessoal mantém o andar e a expedição originais',()=>{
  const s=start();s.scene='cave';s.adv.floor=3;
  const key=atlas.local(s);
  assert.equal(atlas.mark(s,key,.3,.7),true);
  s.adv.floor++;assert.notEqual(atlas.destination(s).page,atlas.local(s));
  s.adv.floor--;s.adv.run++;assert.notEqual(atlas.destination(s).page,atlas.local(s));
  assert.equal(atlas.mark(s,key,.4,.8),false);
});

