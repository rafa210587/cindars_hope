'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),E=require('../estado'),M=require('../mochila'),G=require('../grimorio');
require('../aldeia');
const impact=require('./ate-impacto.cjs');
function enter(){
  const s=E.novo(),a=s.adv;
  Object.assign(s,{scene:'cave',hp:20,level:75});
  a.world=713;a.floor=99;A.view(s);
  assert.equal(A.healingBlock(s),'');
  assert.match(A.act(s,'av:down'),/névoa.*roubo de vida.*companheiros/);
  return s;
}
test('névoa impede poções e água viva sem retirar doses ou iniciar recarga',()=>{
  const s=enter(),a=s.adv;
  for(const name of ['potion_hp_small','potion_hp_medium','potion_hp_large','agua_viva']){
    const id='item_consumable_'+name;s.bag[id]=2;M.sync(s,true);
    assert.match(M.useInfo(s,id).blocked,/névoa/);
    assert.match(M.act(s,'pack:food:'+id),/névoa/);
    assert.equal(s.bag[id],2);assert.ok(!M.pendingUse(s));
  }
  assert.equal(s.hp,20);assert.ok(!a.cooldowns.healthPotion);
  s.mana=10;s.bag.item_consumable_potion_mp_small=1;M.sync(s,true);
  assert.equal(M.useInfo(s,'item_consumable_potion_mp_small').blocked,'');
  assert.match(A.act(s,'av:up'),/Andar 99/);
  assert.equal(M.useInfo(s,'item_consumable_potion_hp_small').blocked,'');
  assert.match(A.act(s,'av:down'),/névoa/);
  a.gate=true;
  assert.match(A.healingBlock(s),/névoa/);
  s.scene='farm';assert.equal(A.healingBlock(s),'');
});
test('magia e grimório de cura são recusados antes de cobrar mana, vigor ou recarga',()=>{
  const s=enter(),a=s.adv;
  const costs=()=>[s.mana,s.energy,s.hp,JSON.stringify(a.cooldowns)],before=costs();
  for(const spell of ['spell_minor_heal','spell_heal','anya_echo']){
    a.spell=spell;if(!a.grimoire.includes(spell))a.grimoire.push(spell);
    assert.match(A.act(s,'av:magic'),/névoa/);
    assert.match(A.act(s,'av:cast'),/névoa/);
  }
  for(const code of [...G.restore,'S21']){
    const d=G.catalog[code];a.ranks[d.storage]=1;a.slots[0]=d.action;
    assert.match(A.act(s,'av:slot:0'),/névoa/);
  }
  assert.deepEqual(costs(),before);assert.ok(!a.pendingSpell);
});
test('acampamento preserva a recuperação de vigor e não regenera PV',()=>{
  const s=enter(),a=s.adv;
  a.visited['1-100'].enemies=[];s.energy=10;
  a.camp={x:s.x,y:s.y,floor:100,end:a.clock+10,relief:.1};
  A.tick(s,.1);assert.equal(s.hp,20);assert.ok(s.energy>10);
});
test('sifão da arma e magia de dreno restauram PV no andar 100',()=>{
  for(const magic of [false,true]){
    const s=enter(),a=s.adv,f=a.visited['1-100'];
    const foe={id:'bat',type:'enemy_cave_bat',hp:500,maxHp:500,x:s.x+20/3072,y:s.y,phase:1,next:9999};
    f.enemies=[foe];a.target=foe.id;a.heading='right';
    if(magic){
      a.spell='spell_drain_life';a.grimoire.push(a.spell);
      A.act(s,'av:magic');for(let i=0;i<20;i++)A.tick(s,.05);
    }else{
      a.right='weapon_sword_blackstone';a.durability[a.right]=100;
      a.upgrades={[a.right]:{rank:1,element:'none',runes:['leech']}};
      impact(s,'av:heavy');
    }
    assert.ok(foe.hp<500&&s.hp>20,JSON.stringify({magic,hp:s.hp,foe:foe.hp}));
  }
});
