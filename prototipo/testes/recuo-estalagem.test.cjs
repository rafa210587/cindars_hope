'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const village=require('../aldeia.js'),adventure=require('../aventura.js'),state=require('../estado.js');
const floor=require('../piso-caverna.js');

test('saída pela escada rejeita comandos remotos e conserva a incursão no patamar',()=>{
  const s=state.novo();s.scene='cave';adventure.view(s);
  const run=s.adv.run,layout=s.adv.visited[run+'-1'].layout;
  for(const cmd of ['av:surface','av:up']){
    s.scene='cave';s.x=.5;s.y=.6;
    assert.match(adventure.act(s,cmd),/Aproxime-se/);assert.equal(s.scene,'cave');
    Object.assign(s,floor.patamar('ascent'));adventure.act(s,cmd);
    assert.equal(s.scene,'farm');assert.deepEqual([s.x,s.y],[.232,.152]);assert.equal(s.adv.run,run);assert.deepEqual(s.adv.visited[run+'-1'].layout,layout);
  }
});

test('banho da estalagem persiste à meia-noite e termina ao dormir ou desmaiar',()=>{
  const original=state.novo();original.day=4;original.hour=12;original.scene='interior';original.house='House_Inn';
  original.village.room='bath';original.fatigue=55;original.gold=49;original.energy=30;
  const cmd=village.actions(original,'services').find(a=>a.label==='Banho termal').id;
  assert.match(village.act(original,cmd),/Ouro insuficiente/);assert.equal(original.fatigue,55);assert.equal(original.gold,49);
  original.gold=50;village.act(original,cmd);assert.equal(original.gold,0);assert.equal(original.fatigue,0);assert.ok(original.village.restedUntilSleep);
  original.hour=23.5;state.tempo(original,1);assert.equal(original.day,5);assert.ok(original.village.restedUntilSleep);
  const collapse=JSON.parse(JSON.stringify(original));state.tempo(collapse,1);state.tempo(collapse,1);assert.equal(collapse.hour,6);assert.ok(!collapse.village.restedUntilSleep);
  const legacy=JSON.parse(JSON.stringify(original));delete legacy.village.restedUntilSleep;legacy.village.daily.rested=true;
  village.init(legacy);assert.equal(legacy.village.restedUntilSleep,true);assert.equal(legacy.village.daily.rested,undefined);
  village.act(legacy,'v:bed:sleep');assert.ok(!legacy.village.restedUntilSleep);
});
