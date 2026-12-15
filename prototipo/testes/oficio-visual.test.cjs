'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('../personagem-quadros.js');
const craft=require('../oficio-visual.js'),av=require('../aventura.js'),d=require('../aventura-dados.js'),farm=require('../fazenda-visual.js');

test('cinco gestos de ofício seguram o objeto na empunhadura e retomam o repouso',()=>{
  assert.deepEqual(Object.keys(craft.actions).sort(),Object.keys(d.skills).filter(id=>id.startsWith('skill_crafting_')).sort());
  for(const [id,action] of Object.entries(craft.actions)){
    for(const dir of ['left','right','up','down','upleft','upright','downleft','downright']){
      const prep=craft.pose(id,dir,0),impact=craft.pose(id,dir,action.contact);
      assert.ok(impact.frame>prep.frame);
      assert.ok(impact.hand.every(Number.isFinite));
      assert.equal(craft.pose(id,dir,action.end),null);
    }
  }
  const bomb='skill_crafting_bomba_improvisada';
  assert.equal(av.powerImpactDelay(bomb,d.skills[bomb]),craft.actions[bomb].contact);
  assert.ok(craft.actions[bomb].release<craft.actions[bomb].contact);
});
test('irrigador lança água nos canteiros efetivamente regados',()=>{
  const s={scene:'farm',x:.46,y:.4,day:1,hour:10,level:100,hp:50,energy:100,mana:100,bag:{item_consumable_irrigator_charge:1}};
  av.init(s);s.adv.slots[0]='skill_crafting_irrigador_portatil';
  s.village={plots:[{tilled:true,watered:true},{tilled:true},{tilled:false},{tilled:true}]};
  av.act(s,'av:slot:0');
  const e=av.effects(s).find(e=>e.art===s.adv.slots[0]);
  assert.deepEqual(e.waterTargets,[1,3].map(i=>{const {x,y}=farm.location(i,s);return {x,y};}));
  assert.equal(s.village.plots[3].watered,true);
});
