'use strict';
const ateImpacto=require('./ate-impacto.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict');
const {takeDrop,samples}=require('./essencias-r19.cjs');
const E=require('../estado'),A=require('../aventura');
test('minichefes de Fogo e Profundezas têm a quantidade documentada de essência, com o material principal',()=>{
  for(const seed of [1,4,215,713]){
    assert.deepEqual(takeDrop('enemy_ashwing_matriarch',seed).gains,{item_material_sinew:1,item_essence_fire:1});
    assert.deepEqual(takeDrop('enemy_orc_warlord',seed).gains,{item_material_iron_ore:1,item_essence_void:2});
    assert.equal(takeDrop('enemy_forge_tyrant_vask',seed).gains.item_essence_fire,2);
    assert.deepEqual(takeDrop('enemy_glacier_maw',seed).gains,{item_quest_glacier_hide:1,item_material_frost_core:1,item_essence_ice:2});
  }
});
test('essência que já caiu como primário ou entrada garantida conta uma vez e a primeira vitória é respeitada',()=>{
  for(let seed=1;seed<=50;seed++){
    const hand=takeDrop('enemy_heralds_hand',seed).gains;assert.equal(hand.item_essence_void,1);
    const ooze=takeDrop('enemy_meteor_ooze_king',seed).gains;assert.ok([2,3].includes(ooze.item_essence_fire));
  }
  assert.equal(takeDrop('enemy_fungal_patriarch',713).gains.item_essence_toxic,3);
  assert.equal(takeDrop('enemy_fungal_patriarch',713,{kills:1}).gains.item_essence_toxic,1);
});
test('mesmo sorteio de 8% comum e 10% elite, conjunto das duas classificações sem empilhar o multiplicador',()=>{
  const {counts,distributions}=samples(512);
  const rolls=Array.from({length:512},(_,i)=>{
    let hash=2166136261;
    for(const ch of (i+1)+'|test-drop|loot')hash=Math.imul(hash^ch.charCodeAt(0),16777619);
    return ((Math.imul(1664525,hash)+1013904223)>>>0)/4294967296;
  });
  const common=rolls.filter(v=>v<.08).length,elite=rolls.filter(v=>v<.10).length;
  assert.deepEqual(counts,{common,eliteAffix:elite,eliteSpecies:elite,both:elite});
  assert.deepEqual(distributions,{neither:1,both:4,eliteOnly:215});
});
test('tabela de família sem elemento recebe o da banda, Wyrmling tem os seis elementos e Pedra sem ID conserva o primário',()=>{
  const elements=new Set();let drowDrops=0,constructDrops=0;
  for(let seed=1;seed<=600;seed++){
    const drow=takeDrop('enemy_drow_shadowblade',seed).gains;
    if(drow.item_essence_void)drowDrops++;
    const construct=takeDrop('enemy_puzzle_golem',seed).gains;
    if(construct.item_essence_lightning)constructDrops++;
    assert.equal(construct.item_essence_arcane,undefined);
    const wyrmling=takeDrop('enemy_draconic_wyrmling',seed).gains;
    assert.equal(wyrmling.item_material_wyrmling_scale,1);
    for(const id of Object.keys(wyrmling))if(id.startsWith('item_essence_'))elements.add(id);
  }
  assert.equal(elements.size,6);assert.ok(drowDrops>20&&constructDrops>20);
  const stone=takeDrop('enemy_burrow_matron',4).gains;
  assert.ok(stone.item_material_chitin_plate>0);
  assert.equal(Object.keys(stone).some(id=>id.startsWith('item_essence_')),false);
});
test('reabrir conserva as essências já concedidas e receber um segundo ataque no cadáver não concede outra',()=>{
  const {s}=takeDrop('enemy_orc_warlord',1);let text;
  assert.ok(E.salvar(s,'teste',{getItem:()=>null,setItem:(_,v)=>text=v}));
  const loaded=E.carregar('teste',{getItem:()=>text}),prior={...loaded.bag};
  ateImpacto(loaded,'av:light');assert.deepEqual(loaded.bag,prior);assert.equal(loaded.bag.item_essence_void,2);
  assert.equal(loaded.adv.kills.enemy_orc_warlord,1);
});
