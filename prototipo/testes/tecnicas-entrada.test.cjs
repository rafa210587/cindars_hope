'use strict';
// Técnicas de entrada: prática real ou mestre ensinam só a patente I, sem gastar ponto.
const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),G=require('../grimorio'),E=require('../estado'),V=require('../aldeia');
const AD=require('../aldeia-dados.js'),D=require('../aventura-dados.js');
require('../rotinas-cidade.js');
const ateImpacto=require('./ate-impacto.cjs');
const arena=require('./grimorio-arena.cjs')(A,G);

test('60 acertos de arma leve ensinam Avanço de Aço sem gastar ponto e anunciam sobre o herói',()=>{
  const {s,e,p}=arena('C01');
  p.left=null;p.durability[p.right]=100;p.cooldowns.weapon=0;
  e.hp=e.maxHp=5000;e.postureStun=100;
  p.weaponPractice={light:59};p.ranks={};p.slots=[null,null,null,null];p.points=0;
  assert.equal(G.rank(p,'C01'),0);
  ateImpacto(s,'av:light');
  assert.equal(p.weaponPractice.light,60);
  assert.equal(G.rank(p,'C01'),1);assert.equal(p.points,0);assert.equal(p.entryLearned.C01,'pratica');
  assert.match(A.promotion(s).label,/Técnica aprendida · Avanço de Aço/);
  assert.equal(G.rank(p,'L2'),0,'Corte de Brisa pede 120 acertos');
  assert.match(G.entryHint(p,'L2'),/60\/120 acertos com arma leve/);
});

test('esquiva não concede o acerto que ensinaria Avanço de Aço',()=>{
  const {s,e,p}=arena('C01');
  p.ranks={};p.weaponPractice={light:59};
  Object.assign(e,{type:'enemy_kobold_scout',energy:100,stun:0,turnAt:1,defenseReady:0,lookX:-1,lookY:0});
  assert.match(ateImpacto(s,'av:light'),/esquivou/);
  assert.equal(p.weaponPractice.light,59);
  assert.equal(G.rank(p,'C01'),0);
});

test('treinos anteriores e painel contam só patentes pagas de uma técnica de entrada',()=>{
  const s=E.novo(),a=s.adv;
  s.level=20;a.points=10;a.ranks={};
  G.teach(a,'C01','pratica');
  const school=G.schools.find(t=>t.rows.flat().includes('C01'));
  assert.equal(G.spent(a,school),0);
  assert.equal(G.check(a,G.catalog.C02),'Invista mais pontos nesta árvore.');
  Object.assign(a.ranks,{melee_iron_grip:2,melee_guarded_stance:2});
  const gate=()=>A.reviewTraining(s,'melee_two_handed_momentum').requirements.find(r=>r.key==='tree');
  assert.equal(gate().have,4);assert.equal(gate().ok,false);
  const before=G.spent(a,school);
  a.ranks[G.catalog.C01.storage]=2;
  assert.equal(gate().have,5);assert.equal(gate().ok,true);
  assert.equal(G.spent(a,school),before+1);
});

test('acerto em objeto não conta e arma pesada treina a árvore pesada',()=>{
  const a={ranks:{},weaponPractice:{}};
  assert.deepEqual(G.trainWeapon(a,'weapon_bow_basic'),[]);assert.equal(a.weaponPractice.ranged,1);
  a.weaponPractice.heavy=59;
  assert.deepEqual(G.trainWeapon(a,'weapon_axe_iron'),['Falha de Kaand']);
  assert.equal(G.rank(a,'P1'),1);
  assert.deepEqual(G.trainWeapon(a,'weapon_staff_apprentice'),[]);
});

test('magia de iniciação ensina a evocação pela prática efetiva',()=>{
  const s=E.novo(),a=s.adv;
  a.grimPractice={arcane_projectile:59};A.tick(s,.05);assert.equal(G.rank(a,'M01'),0);
  a.grimPractice.arcane_projectile=60;A.tick(s,.05);
  assert.equal(G.rank(a,'M01'),1);assert.equal(a.entryLearned.M01,'pratica');
});

test('patente gratuita não abre portas da árvore, não é reembolsada e sobrevive à redistribuição',()=>{
  const s=E.novo();A.preset(s,'av-memory');const a=s.adv;
  const family=G.familySpent(a,0);
  G.teach(a,'C01','pratica');
  assert.equal(G.familySpent(a,0),family);
  a.points+=1;a.grimPractice={C01:40};assert.equal(G.buy(s,'C01',1),'Avanço de Aço · patente 2');
  assert.equal(G.familySpent(a,0),family+1);
  const paid=Object.values(a.ranks).reduce((x,n)=>x+n,0)-1,before=a.points;
  assert.equal(A.act(s,'av:respec'),'Confirme a redistribuição na Fonte.');
  assert.equal(A.act(s,'av:refund'),'Pontos reembolsados.');
  assert.equal(a.points,before+paid,'só as patentes compradas voltam');
  assert.equal(G.rank(a,'C01'),1);assert.equal(a.entryLearned.C01,'pratica');
});

test('quem já comprou não recebe a técnica de novo nem reembolso',()=>{
  const a={ranks:{},points:0,weaponPractice:{light:59}};
  a.ranks[G.catalog.C01.storage]=1;
  assert.deepEqual(G.trainWeapon(a,'weapon_sword_iron'),[]);
  assert.equal(a.entryLearned,undefined);assert.equal(a.points,0);
});

test('save guarda origem e prática e descarta valores inválidos',()=>{
  const s=E.novo(),a=s.adv;
  G.teach(a,'P1','mestre');a.weaponPractice={light:33,heavy:-4,ranged:'x'};
  a.entryLearned.X99='pratica';
  const copy=JSON.parse(JSON.stringify(s));copy.adv.ranks={};A.init(copy);
  assert.deepEqual(copy.adv.entryLearned,{P1:'mestre'});assert.equal(G.rank(copy.adv,'P1'),1);
  assert.deepEqual(copy.adv.weaponPractice,{light:33});
});

test('Thalindra ensina Fagulha Ígnea ao concluir o primeiro pedido',()=>{
  const s=E.novo();s.hour=10;s.day=2;
  const place=RotinasCidade.plan(s,'npc_thalindra').place;
  if(place?.startsWith('House_')){s.scene='town';V.act(s,'v:enter:'+place);}else s.scene=place;
  s.village.chosen='npc_thalindra';
  const offer=V.actions(s,'residents').find(x=>x.id.endsWith('request:sq_thalindra_1'));
  assert.match(offer.detail,/Ensina Fagulha Ígnea/);
  V.act(s,'v:residents:request:sq_thalindra_1');
  const q=AD.chains.find(q=>q.id==='sq_thalindra_1');
  const item=q.itemId||Object.keys(D.items).find(id=>id.endsWith('_'+q.target))||'item_quest_'+q.target;
  s.bag[item]=3;
  const msg=V.act(s,'v:residents:scene:sq_thalindra_1:calar');
  assert.match(msg,/ensinou Fagulha Ígnea/);
  assert.equal(G.rank(s.adv,'M01'),1);assert.equal(s.adv.entryLearned.M01,'mestre');
});

test('o primeiro abate no andar 1 revela o vestígio de Maelor e abre Eco das Cavernas',()=>{
  const s=E.novo(),v=s.village;
  const locked=V.journal(s).find(q=>q.id==='quest_echo_from_the_cave');
  assert.equal(locked.state,'locked');
  const {s:c,e,p}=arena('C01');c.village=v;
  p.floor=1;e.hp=1;e.postureStun=100;p.durability[p.right]=100;p.cooldowns.weapon=0;
  ateImpacto(c,'av:light');
  assert.ok(e.hp<=0);assert.equal(v.flags.maelorVestige,true);
  const open=V.journal(s).find(q=>q.id==='quest_echo_from_the_cave');
  assert.equal(open.state,'available');assert.match(open.description,/picareta gasta com o nome de Maelor/);
});
