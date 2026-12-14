'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const village=require('../aldeia.js'),magic=require('../aventura.js'),state=require('../estado.js');
function atArchive(){
  const s=state.novo();village.preview(s,'shops','shop_thalindra');s.gold=100;
  return s;
}
const divine=['anya_echo','senya_rupture'];
test('Thalindra permite escolher Fireball no nível 14 e recusa os dois comandos divinos',()=>{
  const s=atArchive();s.level=14;
  for(const id of divine){
    assert.match(magic.act(s,'av:learn:'+id),/grau 5/);
    assert.ok(!s.adv.grimoire.includes(id));
  }
  assert.equal(s.gold,100);
  magic.act(s,'av:learn:spell_fireball');magic.act(s,'av:learn:spell_fireball');
  assert.equal(s.gold,75);assert.equal(s.adv.grimoire.filter(id=>id==='spell_fireball').length,1);
});
test('o grau da árvore governa os ensinamentos tardios e preserva grimórios antigos',()=>{
  const s=atArchive();s.level=90;
  Object.assign(s.adv.ranks,{magic_arcane_bolt_mastery:4,magic_arcane_edge:4,magic_mana_well:4,magic_fire_spark:4,magic_quick_channel:4,magic_ice_bind:3,magic_elemental_ward:2});
  assert.match(magic.act(s,'av:learn:anya_echo'),/grau 5/);
  s.adv.ranks.magic_elemental_ward=3;
  for(const id of divine)magic.act(s,'av:learn:'+id);
  assert.equal(s.gold,50);s.adv.ranks={};
  const db=new Map(),disk={setItem:(k,v)=>db.set(k,v),getItem:k=>db.get(k)};
  assert.ok(state.salvar(s,'teste',disk));const restored=state.carregar('teste',disk);
  for(const id of divine){
    assert.ok(restored.adv.grimoire.includes(id));magic.act(restored,'av:learn:'+id);
  }
  assert.equal(restored.gold,50);
});
