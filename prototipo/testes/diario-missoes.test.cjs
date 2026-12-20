'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const Estado=require('../estado'), Aldeia=require('../aldeia'), Aventura=require('../aventura'), Dados=require('../aldeia-dados');
const supplies='quest_first_supplies_for_cindar',hook='mq_act1_00';
function start(){const s=Estado.novo();Aventura.init(s);Aldeia.init(s);return s;}
const entry=(s,id)=>Aldeia.journal(s,id)[0];

test('o diálogo e o diário nomeiam o material que falta para Ozzra e mostram a contagem real',()=>{
  const s=start(),id='sq_ozzra_2',item='item_essence_ice';
  Object.assign(s,{scene:'interior',house:'House_AlchemyLab',hour:12});
  Object.assign(s.village,{chosen:'npc_ozzra',weather:'Sol'});
  s.village.chainLog.sq_ozzra_1={done:true};s.village.chainLog[id]={done:false,n:0};
  s.bag[item]=1;
  const action=()=>Aldeia.actions(s,'residents').find(a=>a.id==='v:residents:scene:'+id+':estudar'); // o pedido termina na escolha da cena
  assert.ok(entry(s,id).description.includes(entry(s,id).objectives[0].name));
  assert.match(action().disabled,/Essência de gelo.*1\/2/);
  s.bag[item]=2;assert.ok(!action().disabled);assert.match(action().detail,/^Escolha · pedido 2\//);
});

test('inspeção, troca da missão acompanhada e entrega preservam os saldos reais',()=>{
  const s=start(),before=s.gold;
  assert.equal(entry(s,supplies).state,'available');
  assert.equal(Aldeia.trackQuest(s,supplies),false);
  assert.equal(entry(s,'quest_echo_from_the_cave').state,'locked');
  assert.equal(Aldeia.trackQuest(s,hook),true);
  Aldeia.act(s,'v:quests:accept:'+supplies);
  s.bag.item_material_wood=2;s.bag.item_material_stone=1;
  const view=entry(s,supplies);
  assert.deepEqual(view.objectives.map(q=>[q.current,q.goal]),[[2,2],[1,2]]);
  assert.equal(view.reward.gold,50);assert.equal(entry(s,hook).tracked,true);
  assert.equal(Aldeia.trackQuest(s,supplies),true);
  const resume=JSON.parse(JSON.stringify(s));Aldeia.init(resume);
  assert.equal(entry(resume,supplies).tracked,true);assert.equal(entry(resume,hook).tracked,false);
  Aldeia.act(resume,'v:quests:deliver:'+supplies);assert.equal(resume.gold,before);
  resume.bag.item_material_stone=2;
  Aldeia.act(resume,'v:quests:deliver:'+supplies);
  assert.equal(resume.village.trackedQuest,null);assert.equal(resume.gold,before+50);assert.equal(entry(resume,supplies).state,'done');
  assert.ok(entry(resume,supplies).objectives.every(row=>row.current===row.goal));
  assert.equal(entry(resume,supplies).tracked,false);assert.equal(Aldeia.trackQuest(resume,supplies),false);
  assert.equal(Aldeia.trackQuest(resume,null),true);assert.equal(resume.village.trackedQuest,null);
});

test('campanha usa requisitos reais e o diário esconde capítulos futuros',()=>{
  const s=start();assert.equal(entry(s,'mq_act1_05_fragmento_da_agua'),undefined);
  const id='mq_act1_02_registros_perdidos';s.village.quests[id]={spoken:true};
  s.bag.item_material_stone=2;
  const [talk,stone]=entry(s,id).objectives;
  assert.deepEqual([talk.current,talk.goal,stone.current,stone.goal],[1,1,2,5]);
});

test('pedidos pessoais e festivais usam progressão e recompensas próprias',()=>{
  const s=start(),chain=Dados.chains.find(q=>q.id==='sq_gruta_3');
  s.village.chainLog[chain.id]={n:0,done:false};
  const reward=entry(s,chain.id).reward;
  assert.equal(reward.gold,Math.floor(chain.gold*(1+.08*chain.level)));
  assert.equal(reward.xp,Math.floor(chain.xp*(1+.08*chain.level)));
  assert.equal(reward.friend,8);assert.ok(reward.service);
  s.day=7;s.village.events.fq_plantio_y1={done:false};s.village.daily.thandra=3;
  const festival=entry(s,'fq_plantio_y1');assert.equal(festival.reward.gold,40);
  assert.deepEqual(festival.objectives.map(q=>[q.current,q.goal]),[[3,5]]);
  s.day=8;assert.equal(entry(s,'fq_plantio_y1'),undefined);
});
