'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),D=require('../aventura-dados'),T=require('../taticas-inimigos');
const setup=require('./grimorio-arena.cjs')(A,require('../grimorio'));
const l={light:true},q={heavy:true},skill={skill:true},cast={pending:{id:'melee'}};
const cold={element:'ice'},lightning={element:'lightning'},core={coreExposed:5};
const cases={
 enemy_meteor_ooze_king:[{},q,l],
 enemy_cave_mite_queen:[cast,l],
 enemy_fungal_patriarch:[{},l,l],
 enemy_rimelock_colossus:[{recoverUntil:5},q],
 enemy_glacier_maw:[{recoverUntil:5},l],
 enemy_cindershard_wyrm:[{},cold],
 enemy_gravedelver_artificer_lord:[core,l],
 enemy_draconic_guardian:[core,q],
 enemy_abyssal_gatekeeper:[core,skill],
 enemy_void_herald:[cast,skill],
 enemy_draconic_elder:[{recoverUntil:5},{finisher:true}],
 boss_archivist_of_silence:[{recoverUntil:5},l,skill],
 boss_vel_karaum:[{},q,q],
 boss_cindrathel:[{},skill,l],
 boss_ithryndor:[{},l,q],
 enemy_ashwing_matriarch:[{landedUntil:5},q],
 enemy_burrow_matron:[cast,l],
 enemy_forge_tyrant_vask:[cast,q],
 enemy_fungal_tyrant_sprout:[{},{area:true}],
 enemy_gnome_wargolem:[cast,lightning],
 enemy_goblin_warchief:[{},{finisher:true}],
 enemy_gravelborn_twins:[{},l],
 enemy_heralds_hand:[{},l,skill],
 enemy_orc_warlord:[{chargeMissUntil:5},l],
 enemy_packlord_ruvash:[{},l,l],
 enemy_scrounger_king:[{},l,q],
 enemy_undead_lich_acolyte:[{soulVessel:{hp:0}},l],
 enemy_veilkin_witch:[{},l]
};
const left={x:.49,y:.5},right={x:.51,y:.5};
test('toda espécie de chefe ou minichefe tem um ponto fraco identificado',()=>{
 const expected=Object.keys(D.enemies).filter(k=>D.enemies[k].boss||D.enemies[k].mini).sort();
 assert.deepEqual(Object.keys(cases).sort(),expected);
 assert.deepEqual(Object.keys(T.weakSpots).sort(),expected);
 assert.equal(new Set(expected.map(k=>T.weakSpots[k][0])).size,expected.length);
});
for(const [type,[state,first,second]] of Object.entries(cases)){
 test(type+' só abre com a ação correta, indica o passo e respeita recarga',()=>{
  const e={id:'titular',type,level:30,x:.5,y:.5,hp:500,boss:!!D.enemies[type].boss};
  const foes=[e];
  const hint=T.weakness(e,0,left,foes);
  assert.ok(hint.hint.length>5);
  if(type==='enemy_undead_lich_acolyte')e.soulVessel={hp:1};
  assert.equal(T.exploit(e,0,left,foes,{skill:false,element:'physical'}),false);
  Object.assign(e,state);
  if(type==='enemy_gravelborn_twins'){
   const twin={...e,id:'outro'};foes.push(twin);
   delete e.weakTwinUntil;T.exploit(twin,.4,left,foes,l);
  }
  if(type==='enemy_veilkin_witch')foes.push({illusion:true,hp:1,mirrorOf:e.id});
  assert.equal(T.exploit(e,1,left,foes,first),!second);
  if(second){
   const next=T.weakness(e,1.5,right,foes);
   assert.equal(next.index,2);assert.notEqual(next.hint,hint.hint);
   assert.equal(T.weakness(e,4,right,foes).index,1);
   assert.ok(T.exploit(e,2,right,foes,second));
  }
  const until=e.weakUntil;
  assert.equal(D.guardianWindow(e,2.1).multiplier,2.05);
  assert.equal(T.exploit(e,2.2,left,foes,first),false);
  assert.equal(e.weakUntil,until);
  assert.equal(D.guardianWindow(e,until)?.weak,undefined);
 });
}
test('um impacto real no gelo abre a fenda e eleva o dano, um leve não abre',()=>{
 function strike(cmd,ready){
  const {s,e}=setup('C01');
  Object.assign(e,{type:'enemy_rimelock_colossus',level:30,boss:true,phase:1,x:s.x+.008,recoverUntil:2,weakReady:ready});
  const hp=e.hp;
  A.act(s,'av:'+cmd);A.advanceWeapons(s,2);
  return {damage:hp-e.hp,open:e.weakUntil>0};
 }
 assert.equal(strike('light',0).open,false);
 const hit=strike('heavy',0);
 assert.ok(hit.open&&hit.damage>strike('heavy',5).damage);
});
test('o giro de área real atinge as raízes, sem ativação por ataque comum',()=>{
 const {s,e}=setup('C05');
 Object.assign(e,{type:'enemy_fungal_tyrant_sprout',level:22,x:s.x+.008});
 A.act(s,'av:slot:0');A.tick(s,.2);A.tick(s,.15);
 assert.ok(e.weakUntil>s.adv.clock);
});
