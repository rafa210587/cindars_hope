'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const A=require('../aventura'),D=require('../aventura-dados'),measure=require('./preparo-magias.cjs');
const prototypeTimes={spell_counterspell:0,spell_mirror_image:.3,spell_haste:.2,spell_drain_life:.4};
function unityTime(id){
  const asset=fs.readFileSync(path.join(__dirname,'../../Assets/_Game/Data/Combat/Spells',id+'.asset'),'utf8');
  return Number(asset.match(/CastTimeSeconds: ([\d.]+)/)[1]);
}
for(const id of Object.keys(D.spells))test('preparo autorado · '+id,()=>{
  const time=prototypeTimes[id]??unityTime(id),result=measure(A,D,id);
  assert.equal(result.castTime,time);assert.equal(result.cost,D.spells[id].mana);
  assert.equal(result.atInput,time===0);assert.equal(result.before,time===0);assert.equal(result.after,true);
});
test('varinha simples interrompida na troca de andar reembolsa a reserva apenas uma vez',()=>{
  const s={scene:'cave',day:1,hour:9,gold:100,hp:100,energy:100,mana:100,level:1,xp:0,x:.5,y:.6,bag:{}};
  A.init(s);A.preset(s,'av-cave');const a=s.adv,wand='weapon_wand_simple';
  a.right=wand;a.durability[wand]=100;a.wandCharges={[wand]:1};
  A.act(s,'av:magic');assert.equal(s.mana,96);assert.equal(a.wandCharges[wand],0);
  a.visited['1-1'].enemies=[];A.act(s,'av:down');assert.equal(a.floor,2);
  assert.equal(s.mana,100);assert.equal(a.wandCharges[wand],1);assert.ok(!a.pendingSpell);
  A.tick(s,.25);assert.equal(a.wandCharges[wand],1);
});
