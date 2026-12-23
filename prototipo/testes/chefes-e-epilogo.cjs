'use strict';
const assert=require('node:assert/strict');
const A=require('../aventura'),D=require('../aventura-dados'),E=require('../estado'),P=require('../piso-caverna');
const motion=require('../criaturas-animadas'),V=require('../aldeia');
function trial(type){
  // A prévia sorteia o mundo antes de construir o piso. Fixar só após a criação mantém variações.
  const s=E.novo(),random=Math.random;
  try{Math.random=()=>713/2147483647;A.preview(s,'enemies',type);}
  finally{Math.random=random}
  const a=s.adv,f=a.visited['1-'+a.floor],e=f.enemies[0];
  Object.assign(f,{terrain:{formations:[]},nodes:[],trap:false});a.clock=5;a.grace=0;a.heading='left';a.world=713;s.level=1;
  Object.assign(e,{x:.5,y:.5});Object.assign(s,{x:.505,y:.5,hp:1000});
  return {s,a,f,e};
}
function step(t,n){
  for(let i=0;i<n;i++){Object.assign(t.e,{x:.5,y:.5});Object.assign(t.s,{x:.505,y:.5});A.tick(t.s,.125);}
}
// O dano agora é resolvido no contato. Aguarde no máximo o ciclo da ação.
function impact(t,command){
  const before=t.e.hp;
  const result=A.act(t.s,command);
  for(let i=0;i<40&&t.e.hp===before;i++)A.tick(t.s,.05);
  assert.ok(t.e.hp<before,command+' '+t.a.slots[0]+' '+JSON.stringify(result));
  return before-t.e.hp;
}
for(const id of ['skill_ranged_bleeding_arrow','skill_magic_toxic_cloud']){
  const t=trial('enemy_undead_shambler');t.a.slots[0]=id;
  if(id.includes('ranged')){t.a.right='weapon_bow_basic';t.a.durability.weapon_bow_basic=100;t.s.bag.item_ammo_arrow_wood=3;}
  if(id==='skill_magic_toxic_cloud'){
    const before=t.e.hp;
    A.act(t.s,'av:slot:0');
    assert.equal(t.e.hp,before);
    assert(A.effects(t.s).some(v=>v.kind==='deflect'&&v.art===id));
    const susceptible=trial('enemy_kobold_scout');susceptible.a.slots[0]=id;
    impact(susceptible,'av:slot:0');
  }else impact(t,'av:slot:0');
  assert.ok(!t.e.burn);
}
const beetle=()=>trial('enemy_rot_beetle');
const damage=t=>impact(t,'av:light');
const direct=damage(beetle()),exposed=beetle();while(!exposed.e.uses)step(exposed,1);
const recovery=damage(exposed);assert.ok(recovery>direct);
const colossus=trial('enemy_rimelock_colossus');colossus.e.uses=1;
while(colossus.e.uses===1)step(colossus,1);
assert.equal(colossus.f.enemies.filter(e=>e.type==='enemy_frost_wisp').length,2);
const knight=trial('enemy_veilkin_voidknight');knight.e.uses=1;step(knight,14);
const hits=A.effects(knight.s).filter(v=>v.kind==='impact'&&v.actor===knight.e.id);
assert.deepEqual(hits.map(v=>v.art),['voidGreatsword','voidGreatsword']);
assert(hits[1].started>hits[0].started);
for(const action of Object.values(D.enemyActions).filter(x=>/special/i.test(x.name)))assert.ok(motion.prepare(action,false)>=.6);
console.log({beetle:{direct,recovery},wisps:2,combo:hits.length});
function prepared(t){
  t.e.pending=null;t.e.next=0;step(t,1);return t.e.pending?.id;
}
{
  for(const [weapon,move] of [['weapon_sword_iron','echoBlade'],['weapon_bow_basic','echoShot'],['weapon_staff_apprentice','echoSpell'],['weapon_dagger_copper','action_veilkin_skirmisher_melee']]){
    const echo=trial('boss_cindrathel');echo.a.ranks={};
    echo.a.right=weapon;assert.equal(prepared(echo),move);
    echo.a.right='weapon_wand_ash';assert.equal(prepared(echo),move);
  }
  const support=trial('boss_cindrathel');support.a.ranks={crafting_material_eye:3,crafting_shop_sense:3};
  assert.equal(prepared(support),'action_gravedelver_runepriest_melee');
  support.a.ranks={};support.e.uses=1;assert.equal(prepared(support),'action_gravedelver_runepriest_ranged');
  const arc=trial('boss_vel_karaum');assert.equal(prepared(arc),'beam');while(!arc.e.uses)step(arc,1);assert.equal(arc.f.shots.length,1);
  const hymn=trial('boss_archivist_of_silence');assert.equal(prepared(hymn),'litany');step(hymn,12);assert.ok(hymn.e.recoverUntil-hymn.a.clock>=2.3);
  // O quarto turno pode ser ocupado pela escola. Testar também a rotação própria em recarga.
  const turn=trial('boss_ithryndor');turn.e.phase=4;turn.e.uses=3;
  assert.equal(prepared(turn),'school_C20');
  const final=trial('boss_ithryndor');final.e.schoolReady=final.a.clock+10;
  for(const [i,move] of ['claw','breath','pounce','quake'].entries()){final.e.phase=i+1;final.e.uses=i;assert.equal(prepared(final),move);}
}
if(process.argv.includes('--golpes')){console.log('OK · golpes dos quatro guardiões');return;}
const mini=new Set(),s=E.novo();A.init(s);V.init(s);s.adv.world=713;s.scene='cave';
for(let floor=1;floor<=101;floor++){
  s.adv.floor=floor;const view=A.view(s);
  if(floor===40)assert.ok(A.actions(s,'descent')[0].disabled);
  for(const e of view.enemies.filter(e=>D.enemies[e.type].mini)){
    assert.ok(P.clear(e.x,e.y,s.adv.visited['1-'+floor].nodes));mini.add(e.type);
    if(e.type==='enemy_gravelborn_twins')assert.equal(view.enemies.filter(other=>other.type===e.type).length,2);
    if(e.type==='enemy_scrounger_king'){
      s.adv.seen[e.type]=true;s.bag.item_material_frost_core=3;
      Object.assign(s,{x:0,y:0});assert.ok(!V.actions(s,'battle').some(x=>x.id.includes('bargain')));
      Object.assign(s,{x:e.x,y:e.y});
      const bargain=V.actions(s,'battle').find(x=>x.id.includes('bargain'));assert.ok(bargain);
      V.act(s,bargain.id);assert.equal(s.village.flags.scrounger_floor,floor);assert.equal(s.bag.item_accessory_scrounger_ring,1);
    }
  }
}
assert.equal(mini.size,14);console.log({floors:101,minibossSpecies:mini.size});
for(const ending of ['use','seal','protect']){
  for(let seed=1;seed<=100;seed++){
    const s=E.novo();A.preset(s,'av-end');s.adv.world=seed;A.act(s,'av:ending:'+ending);A.act(s,'av:confirmEnding');A.act(s,'av:ithryndor');
    if(ending==='protect'){assert.ok(s.adv.branchDone);continue;}
    const f=s.adv.visited['1-101'],e=f.enemies.find(x=>x.type==='boss_ithryndor');
    assert.ok(P.clear(e.x,e.y,f.nodes));assert.ok(A.sight(s,e,e));
    if(seed!==1)continue;
    // Reconstruir um snapshot do formato antigo e terminar o duelo com entrada normal.
    Object.assign(e,{x:.55,y:.57,hp:18});delete e.arenaPlaced;
    const restored=JSON.parse(JSON.stringify(s));A.init(restored);A.view(restored);
    const foe=restored.adv.visited['1-101'].enemies.find(x=>x.id===e.id);
    assert.ok(A.sight(restored,foe,foe));assert.equal(foe.hp,18);
    Object.assign(restored,{x:foe.x,y:foe.y});restored.adv.grace=90;
    A.act(restored,'av:heavy');assert.ok(restored.adv.branchDone);
  }
  console.log(ending,100);
}
