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
for(const id of ['arcane_projectile','spell_fireball','spell_ice_spike'])test('contato e barra no mesmo tick · '+id,()=>{
  const {s,p,e}=require('./grimorio-arena.cjs')(A,require('../grimorio'))('M01');
  p.grimoire.push(id);p.spell=id;p.target=e.id;
  const time=A.powerImpactDelay(id,D.spells[id])/1000;
  A.act(s,'av:magic');
  for(let i=0;i<2;i++)A.tick(s,(time-.001)/2);
  assert.equal(A.view(s).enemies[0].hp,10000);
  const copy=JSON.parse(JSON.stringify(s));A.init(copy);
  for(const state of [s,copy]){
    A.tick(state,.001);
    const impact=A.effects(state).find(ev=>ev.kind==='impact'&&ev.art===id);
    assert.equal(impact.delay,0);
    assert.ok(impact.amount>0);
    assert.equal(A.view(state).enemies[0].hp,10000-impact.amount);
    A.tick(state,.1);assert.equal(A.effects(state).filter(ev=>ev.kind==='impact'&&ev.art===id).length,1);
  }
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
