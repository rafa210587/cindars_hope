'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const av=require('../aventura.js'),data=require('../aventura-dados.js'),art=require('../poderes-visuais.js'),grim=require('../grimorio.js');
function setup(id){
  const s={scene:'cave',day:1,hour:10,gold:100,hp:20,energy:100,mana:100,level:100,xp:0,x:.45,y:.6,bag:{}};
  av.init(s);av.preview(s,'enemies','enemy_goblin_scrounger');
  const foes=s.adv.visited[s.adv.run+'-'+s.adv.floor].enemies;
  const e=foes[0];s.x=e.x-.035;s.y=e.y;e.hp=e.maxHp=200;
  s.hp=20;const a=s.adv;a.clock=5;a.left=a.right;a.durability[a.right]=1;
  for(const item of ['repair_kit_basic','repair_kit_standard','irrigator_charge','bomb_fire','improvised_lure','field_dressing','camp_supply'])s.bag['item_consumable_'+item]=2;
  // Cada técnica exige a empunhadura da sua árvore.
  const need=grim.grip(grim.actions[grim.aliases[id]]);
  if(need==='heavy'){a.right='weapon_axe_iron';a.left=null;a.durability[a.right]=80;}
  if(need==='single')a.left=null;
  if(id.startsWith('skill_ranged_')){a.right='weapon_bow_basic';a.durability[a.right]=80;a.left=null;s.bag.item_ammo_arrow_wood=6;}
  if(id.includes('kit_emergencia')||id.includes('campo_seguro')){foes.length=0;s.fatigue=25;}
  if(id.includes('irrigador')){s.scene='farm';s.x=625/1500;s.y=.36;s.village={plots:[{tilled:true}]};}
  const spell=Object.hasOwn(data.spells,id);
  if(spell)a.spell=id;else a.slots[0]=id;
  const use=()=>av.act(s,spell?'av:magic':'av:slot:0');
  return {s,e,foes,use};
}
test('cada magia e habilidade do catálogo produz a apresentação correspondente pelo comando de jogo',()=>{
  const ids=Object.keys({...data.spells,...data.skills});
  assert.deepEqual(Object.keys(art.profiles).sort(),ids.sort());
  for(const id of ids){
    const {s,e,use}=setup(id);
    if(id.includes('charged_shot')){use();s.adv.clock+=1.1;}
    const result=use(),cast=av.effects(s).find(ev=>ev.kind==='magic'&&ev.art===id);
    assert.ok(cast,id+' · '+result);
    assert.ok(art.pose(id));
    if(id.includes('marked_prey')){assert.equal(cast.target,e.id);assert.ok(e.markedUntil>s.adv.clock);}
    if(id.includes('irrigador'))assert.equal(s.village.plots[0].watered,true);
    if(id.includes('bomba'))assert.equal(cast.payloadFamily,'fire');
    if(id.includes('toxic_cloud'))assert.equal(s.adv.zone.art,id);
  }
});
test('a nova poupa o alvo fora do círculo e acerta um inimigo próximo',()=>{
  const {s,e,foes,use}=setup('spell_ice_nova');const close={...e,id:'segundo',x:s.x+.02};
  e.x=s.x+.35;foes.push(close);s.adv.target=e.id;
  use();assert.equal(close.hp,200);av.tick(s,.2);av.tick(s,.2);assert.equal(e.hp,200);assert.ok(close.hp<200);
  const event=av.effects(s).find(ev=>ev.kind==='magic');
  assert.equal(event.target,close.id);assert.equal(event.radiusPx,96);
});
test('magia fora de alcance consome mana e lança sem atingir o inimigo',()=>{
  const {s,e,use}=setup('spell_fireball');e.x=.94;
  const before=s.mana;assert.match(use(),/sem contato/);assert.ok(s.mana<before);
  assert.deepEqual(av.effects(s).at(-1).contacts,[]);assert.equal(e.hp,200);
});
test('o cone preparado conserva a direção e a nova mantém o centro ao mover o mago',()=>{
  const cone=setup('spell_flame_cone');
  cone.e.next=200;cone.use();
  cone.e.x=cone.s.x-.01;
  for(let i=0;i<2;i++)av.tick(cone.s,.25);
  assert.equal(cone.e.hp,200);
  const nova=setup('spell_ice_nova');
  nova.e.next=200;nova.e.x=nova.s.x+.02;nova.use();nova.s.x+=.25;
  av.tick(nova.s,.2);av.tick(nova.s,.2);assert.ok(nova.e.hp<200);
});
test('golpes leves, pesados, carregados e magia funcionam em um andar vazio',()=>{
  const {s,foes,use}=setup('spell_fireball');foes.length=0;s.adv.heading='right';
  for(const action of ['light','heavy','release']){
    s.adv.clock+=2;
    if(action==='release')av.act(s,'av:charge');
    const before=s.energy;av.act(s,'av:'+action);assert.ok(s.energy<before);
    assert.ok(s.adv.effect.tx>s.x);assert.equal(s.adv.effect.ty,s.y);
  }
  const barrier=s.adv.barrier;use();assert.equal(s.adv.barrier,barrier);
  assert.ok(s.adv.effect.tx>s.x);assert.equal(s.adv.effect.ty,s.y);
});
