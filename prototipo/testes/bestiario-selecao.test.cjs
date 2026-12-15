'use strict';
const ateImpacto=require('./ate-impacto.cjs');
const test=require('node:test');
const assert=require('node:assert/strict');
const av=require('../aventura.js');
const data=require('../aventura-dados.js');
const lots=require('../criaturas-lotes-iso.js');
const cards=require('../criaturas-fichas.js');
const animation=require('../criaturas-animadas.js');

test('preserva gestos de fase, reação, morte e poderes exclusivos fora da lista base',()=>{
  for(const [id,action] of Object.entries({
    enemy_void_herald:'heraldRift',enemy_mirror_adept:'images',enemy_ninrorin_phasewalker:'phaseBackstab',
    enemy_gnome_wargolem:'wargolemOverheat',enemy_veilkin_blademaster:'mirrorRiposte',enemy_cindershard_wyrm:'wyrmRoar',
    enemy_draconic_elder:'pounce',enemy_void_spitter:'corrosiveVolley',enemy_void_tick:'voidLeech',
    enemy_blackstone_thrall:'blackstoneBurst',enemy_cave_mite_queen:'miteBrood'
  }))assert.ok(cards.selectActions(id,{data,phaseActions:lots.phaseActions}).some(entry=>entry.action===action),id);
});

function encounter(type,{uses=0,far=false,phase=1,tree=null,weapon=null,mirrorReady=0}={}){
  const s={scene:'cave',day:1,hour:8,gold:100,hp:100,energy:100,mana:100,level:1,xp:0,x:.5,y:.6,bag:{}};
  av.init(s);s.adv.world=713;av.view(s);
  const f=s.adv.visited['1-1'],e=f.enemies[0];
  // O cenário de seleção a distância precisa de visão livre entre os dois atores.
  if(far)f.terrain.mine.rows=f.terrain.mine.rows.map(row=>'.'.repeat(row.length));
  for(const other of f.enemies)other.hp=0;
  Object.assign(e,{type,boss:!!data.enemies[type]?.boss,hp:phase===1?90:phase===2?50:20,maxHp:100,
    phase,next:0,dead:false,uses,pending:null,reassembled:false,mirrorBuild:null,mirrorReady});
  if(tree){
    const nodes=Object.entries(data.nodes).filter(([,node])=>node.tree===tree).map(([id])=>id);
    assert.ok(nodes.length>=2,'A árvore precisa de dois nós para compor seis pontos');
    s.adv.ranks={[nodes[0]]:5,[nodes[1]]:1};
  }
  if(weapon)s.adv.right=weapon;
  s.x=e.x+(far?.03:.0001);s.y=e.y;s.adv.grace=0;s.adv.stableUntil=0;s.adv.target=e.id;
  f.enemies=[e];
  return {s,f,e};
}
function selectedAction(type,options={}){
  const {s,e}=encounter(type,options);
  for(let frame=0;frame<35&&!e.pending;frame++)av.tick(s,.1);
  assert.ok(e.pending?.id,`${type} did not select an action`);
  return {id:e.pending.id,s,e};
}
function cardIds(type){return new Set(cards.selectActions(type,{data,phaseActions:lots.phaseActions}).map(entry=>entry.action));}
function assertDisplayed(type,actual){assert.ok(cardIds(type).has(actual),`${type} selected ${actual} in aventura.js but the bestiary omits it`);}

test('bestiary exposes special controller branches and never retains obsolete inherited actions',()=>{
  const dancer=selectedAction('enemy_drow_shadowblade',{uses:1});
  assert.equal(dancer.id,'shadowDance');assertDisplayed('enemy_drow_shadowblade',dancer.id);
  assert.ok(!cardIds('enemy_drow_shadowblade').has('action_veilkin_skirmisher_special'));

  const chorister=selectedAction('enemy_dread_chorister',{uses:2});
  assert.equal(chorister.id,'dreadHymn');assertDisplayed('enemy_dread_chorister',chorister.id);
  assert.ok(!cardIds('enemy_dread_chorister').has('action_dread_chorister_special'));

  const champion=selectedAction('enemy_corrupted_orc_champion',{uses:1});
  assert.equal(champion.id,'action_corrupted_orc_champion_special');assertDisplayed('enemy_corrupted_orc_champion',champion.id);
  assert.ok(cardIds('enemy_corrupted_orc_champion').has('action_corrupted_orc_champion_melee'));
});

test('bestiary exposes all three gatekeeper phase signatures selected by the real controller',()=>{
  for(const [phase,expected] of [[1,'gateTentacles'],[2,'gatePortal'],[3,'gateErosion']]){
    const move=selectedAction('enemy_abyssal_gatekeeper',{phase});
    assert.equal(move.id,expected);assertDisplayed('enemy_abyssal_gatekeeper',move.id);
  }
});

test('new combat actions remain visible after actual controller selection',()=>{
  const cases=[
    ['enemy_shadow_sentinel',{far:true},'shadowSentinelBeam'],
    ['enemy_whisper_of_veyraath',{uses:2},'whisperLitany'],
    ['enemy_starfall_remnant',{uses:1},'starfallMeteorRain'],
    ['enemy_starfall_remnant',{uses:2},'starfallGravityWell'],
    ['enemy_veilkin_witch',{},'witchMirrorVeil'],
    ['enemy_veilkin_witch',{uses:2,mirrorReady:100},'witchHex'],
    ['enemy_veilkin_pyromancer',{uses:2},'pyromancerWall']
  ];
  for(const [type,options,expected] of cases){
    const move=selectedAction(type,options);
    assert.equal(move.id,expected);assertDisplayed(type,move.id);
  }
});

test('Cindrathel cards cover every action family the real mirror build can select',()=>{
  const cases=[
    [{weapon:'weapon_bow_basic'},'echoShot'],
    [{weapon:'weapon_staff_basic'},'echoSpell'],
    [{weapon:'weapon_sword_basic'},'echoBlade'],
    [{tree:'survival'},'action_veilkin_skirmisher_melee'],
    [{tree:'survival',uses:1},'action_veilkin_skirmisher_special'],
    [{tree:'crafting'},'action_gravedelver_runepriest_melee'],
    [{tree:'crafting',uses:1},'action_gravedelver_runepriest_ranged'],
    [{tree:'crafting',uses:2},'action_gravedelver_runepriest_special']
  ];
  for(const [options,expected] of cases){
    const move=selectedAction('boss_cindrathel',options);
    assert.equal(move.id,expected);assertDisplayed('boss_cindrathel',move.id);
  }
});

test('Spore Crawler death action is displayed even though it is not chosen by creatureAction',()=>{
  const {s,f,e}=encounter('enemy_spore_crawler');
  e.hp=1;ateImpacto(s,'av:light');
  assert.equal(f.blasts[0]?.art,'sporeCrawlerPop');
  assertDisplayed('enemy_spore_crawler','sporeCrawlerPop');
});

test('controller-only rows are consumed by CriaturasAnimadas.sequence and exposed as bestiary cards',()=>{
  const mappings=[
    ['enemy_shadow_sentinel','shadowSentinelBeam',5],
    ['enemy_whisper_of_veyraath','whisperLitany',6],
    ['enemy_starfall_remnant','starfallMeteorRain',5],
    ['enemy_starfall_remnant','starfallGravityWell',6],
    ['enemy_veilkin_witch','witchMirrorVeil',6],
    ['enemy_veilkin_witch','witchHex',6],
    ['enemy_veilkin_pyromancer','pyromancerWall',6],
    ['enemy_spore_crawler','sporeCrawlerPop',5],
    ['enemy_undead_shambler','shamblerRise',5]
  ];
  for(const [type,action,row] of mappings){
    assert.equal(cards.controllerRow(type,action),row,`${type}/${action} row`);
    assert.ok(cardIds(type).has(action),`${type}/${action} missing from bestiary`);
    const frame=animation.sequence(type,{pending:{id:action,at:1,duration:1},release:null,
      impact:null,impactAge:0,now:0,clock:0,time:0,motion:{stride:0},moving:false,duration:1});
    assert.deepEqual(frame,[row,0],`${type}/${action} animation sequence`);
  }
});
