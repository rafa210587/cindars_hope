'use strict';
// Atritos do começo: missão acompanhada, capítulo seguinte e bancas abertas na chegada.
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),V=require('../aldeia');
require('../aventura');require('../rotinas-cidade.js');
const story=require('../aventura-dados.js').story||require('../aldeia-dados.js').story;

test('a campanha nova já acompanha a carta de Corvus',()=>{
  const s=E.novo();
  assert.equal(s.village.trackedQuest,'mq_act1_00');
  assert.equal(V.journal(s,'mq_act1_00')[0].tracked,true);
});

test('save antigo sem missão acompanhada além do primeiro capítulo não ganha rastreio',()=>{
  const s=E.novo();delete s.village.trackedQuest;delete s.village.quests.mq_act1_00;
  s.village.quests[story[1].id]={done:false,spoken:false,kills:0};
  V.init(s);assert.equal(s.village.trackedQuest,undefined);
});

test('concluir um capítulo inicia e acompanha o seguinte',()=>{
  const s=E.novo(),v=s.village;
  v.quests.mq_act1_00.spoken=true;
  const finish=V.actions(s,'quests').find(a=>a.id==='v:quests:finish:mq_act1_00');
  assert.ok(finish&&!finish.disabled,finish?.disabled);
  const msg=V.act(s,'v:quests:finish:mq_act1_00');
  assert.match(msg,/Próximo capítulo · /);
  const next=v.trackedQuest;assert.ok(next&&next!=='mq_act1_00');
  assert.equal(v.quests[next].done,false);
  assert.equal(V.journal(s,next)[0].tracked,true);
});

test('a banca de mantimentos abre às 8h e os balcões dos moradores seguem às 9h',()=>{
  const s=E.novo();s.scene='town';s.hour=8;s.village.shop='shop_general_store';
  const offers=V.actions(s,'market');
  const potion=offers.find(a=>/item_consumable_potion_hp_small/.test(a.id));
  assert.ok(potion,'oferta da poção');assert.ok(!/Loja fechada/.test(potion.disabled||''),potion.disabled);
  assert.equal(RotinasCidade.open(s,'npc_corvus'),false,'o comércio de Corvus continua às 9h');
  s.hour=7.5;
  assert.match(V.actions(s,'market').find(a=>/item_consumable_potion_hp_small/.test(a.id)).disabled||'',/Loja fechada · 08h–22h/);
});
