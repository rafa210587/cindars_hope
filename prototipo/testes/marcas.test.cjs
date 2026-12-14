'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('../aldeia.js');require('../aventura.js');
const M=require('../marcas.js'),E=require('../estado.js');
const pray=(s,id,crop)=>E.dispatch(s,'mark:pray:mark_'+id+(crop?':'+crop:''));

test('Thandra consome só uma colheita e conserva o efeito de amanhã após save e nova oferenda',()=>{
  const s=E.novo();s.bag.item_crop_wheat=2;
  pray(s,'thandra_niche','item_crop_wheat');pray(s,'thandra_niche','item_crop_wheat');
  assert.equal(s.bag.item_crop_wheat,1);assert.equal(M.modifier(s,'TomorrowSilverPercent'),0);
  const next=JSON.parse(JSON.stringify(s));next.day++;
  assert.equal(M.modifier(next,'TomorrowSilverPercent'),.02);
  pray(next,'thandra_niche','item_crop_wheat');
  assert.equal(M.modifier(next,'TomorrowSilverPercent'),.02);
  next.day++;assert.equal(M.modifier(next,'TomorrowSilverPercent'),.02);
  next.day++;assert.equal(M.modifier(next,'TomorrowSilverPercent'),0);
});

test('duas marcas alteram o crédito real de uma remessa no amanhecer correto',()=>{
  const plain=E.novo(),s=structuredClone(plain);s.bag.item_crop_wheat=1;
  for(const state of [plain,s])state.village.shipment.item_crop_wheat=40;
  pray(s,'thandra_niche','item_crop_wheat');s.scene='town';pray(s,'merithus_seal');s.scene='farm';
  E.dispatch(s,'v:bed:sleep');E.dispatch(plain,'v:bed:sleep');
  assert.equal(s.village.lastReceipt,Math.round(plain.village.lastReceipt*1.02*1.02));
  assert.ok(s.gold>plain.gold);assert.equal(M.modifier(s,'ShippingValuePercent'),0);
});

test('Alihana exige a noite do sétimo dia e Senya aceita o festival mesmo fora do pico',()=>{
  const s=E.novo();s.day=7;s.hour=12;
  assert.match(pray(s,'alihana_mirror'),/noite/);s.hour=21;pray(s,'alihana_mirror');
  assert.equal(M.modifier(s,'RareSeedChancePercent'),.05);
  assert.deepEqual(s.marks.memories,['dream']);s.scene='town';s.day=21;pray(s,'senya_mast');
  assert.equal(M.modifier(s,'MagicXpPercent'),.05);
  s.day=22;assert.match(pray(s,'senya_mast'),/festival/);
});

test('fé de Anya e oração fora do local preservam recursos e efeitos',()=>{
  const s=E.novo(),bag={...s.bag},vitals=[s.hp,s.mana,s.energy,s.gold];
  pray(s,'anya_waters');pray(s,'anya_waters');pray(s,'nyx_pool');
  assert.deepEqual(s.marks.prayers,{});assert.deepEqual(s.bag,bag);
  assert.deepEqual([s.hp,s.mana,s.energy,s.gold],vitals);
});

test('resolver FNV da caverna conserva o altar, respeita banda e gera no máximo um',()=>{
  assert.equal(M.caveMark('SEED_A',3).id,'mark_finan_coin');assert.equal(M.caveMark('SEED_A',41).id,'mark_thoren_anvil');
  assert.equal(M.caveMark('SEED_A',81).id,'mark_nyx_pool');assert.equal(M.caveMark('SEED_A',1),null);
  for(let n=1;n<=101;n++){const d=M.caveMark('SEED_A',n);assert.equal(d,M.caveMark('SEED_A',n));if(d)assert.ok(d.min<=n&&n<=d.max);}
});

test('atalho de Nyx usa um andar real e exige noite; relíquia do mesmo deus só prevalece pelo maior valor',()=>{
  const s=E.copiaTeste(E.novo(),'mark-depth');
  assert.equal(M.actions(s,'mine').find(r=>r.id.includes('nyx_pool')).disabled,'');
  s.hour=12;assert.match(pray(s,'nyx_pool'),/noite/);s.hour=21;pray(s,'nyx_pool');
  const effect='SecretItemChancePercent';
  assert.equal(M.modifier(s,effect,{god:'Nyx',effect,value:.08}),.08);
  assert.equal(M.modifier(s,effect,{god:'Nyx',effect,value:.03}),.05);
  assert.equal(M.modifier(s,effect,{god:'Senya',effect,value:.15}),.05);
});

test('água corrompida exige Vida para purificação e jamais ingressa no inventário como cura',()=>{
  const s=E.novo();s.scene='cave';s.adv.chapter=3;s.adv.floor=30;
  E.dispatch(s,'mark:observe:living');assert.equal(s.marks.samples.living.closed,false);
  s.scene='farm';const hp=s.hp,bag={...s.bag};assert.match(E.dispatch(s,'mark:purify:living'),/Vida/);
  s.adv.fragments.push('life');E.dispatch(s,'mark:purify:living');assert.equal(s.marks.samples.living.result,'purified');
  assert.deepEqual(s.bag,bag);assert.equal(s.hp,hp);
});

test('vestígios tardios obedecem ao ato e a Convergência exige escolha final',()=>{
  const s=E.novo();s.scene='cave';s.adv.floor=100;s.adv.chapter=1;E.dispatch(s,'mark:observe:final');
  assert.equal(s.marks.samples.final,undefined);s.adv.chapter=4;E.dispatch(s,'mark:observe:final');
  s.scene='town';E.dispatch(s,'mark:contain:final');assert.equal(s.marks.samples.final.closed,false);
  s.adv.ending='seal';E.dispatch(s,'mark:contain:final');assert.equal(s.marks.samples.final.result,'seal');
});

test('após cada escolha, o ritual contém a drenagem e só a Convergência recebe o desfecho',()=>{
  for(const ending of ['seal','use','protect']){
    const s=E.novo();s.scene='cave';Object.assign(s.adv,{floor:101,chapter:5,ending,fragments:['water','memory','life','hope']});
    E.dispatch(s,'mark:observe:final');E.dispatch(s,'mark:observe:soul');s.scene='town';
    E.dispatch(s,'mark:contain:soul');E.dispatch(s,'mark:contain:final');
    assert.equal(s.marks.samples.soul.result,'contained');assert.equal(s.marks.samples.final.result,ending);
    s.marks.samples.soul.result=ending; // Registro produzido pelo leitor anterior no pós-jogo.
    const restored=JSON.parse(JSON.stringify(s));
    assert.ok(M.info(restored,'shrine').includes('Drenagem da alma · andar 101 · contida'));
    assert.equal(restored.marks.samples.final.result,ending);
    assert.match(E.dispatch(restored,'mark:contain:soul'),/Nenhum vestígio/);
  }
});
