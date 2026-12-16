'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura'),P=require('../piso-caverna');
const ateImpacto=require('./ate-impacto.cjs');
require('../aldeia');require('../mochila');
const {revisit,source}=require('./artifice-r22.cjs'),{prepare}=require('./duelos-r22.cjs');
function duelo(t){
  const {s,e}=prepare(JSON.stringify(revisit(source,E,A)),60,'enemy_gravedelver_artificer_lord',0,'parado',E,A,P,22);
  const a=s.adv;
  a.right='weapon_sword_iron';a.durability[a.right]=100;a.cooldowns.weapon=0;e.next=a.clock+5;
  const events=[],active=[],contacts=[],old=globalThis.Som;
  globalThis.Som={
    impacto(kind){contacts.push(kind);},
    encontro(state,enemies){if(state===s)active.push(enemies.includes(e));},
    inimigo(kind,enemy,info){if(enemy===e)events.push([kind,info.critico]);}
  };
  t.after(()=>{if(old)globalThis.Som=old;else delete globalThis.Som;});
  return {s,e,events,active,contacts};
}
test('um aviso na preparação da sobrecarga, mesmo com três faixas e vários quadros',t=>{
  const {s,e,events,active}=duelo(t);
  e.hp=138;e.phase=3;e.next=s.adv.clock;
  for(let j=0;j<3;j++)A.tick(s,.025);
  assert.equal(e.pending.lanes.length,3);
  assert.deepEqual(active,[true,true,true]);
  assert.deepEqual(events,[['especial',false]]);
});
test('acerto, crítico mágico e morte por dano periódico são eventos distintos',t=>{
  const {s,e,events,contacts}=duelo(t);
  ateImpacto(s,'av:light');
  const a=s.adv;
  a.spell='spell_ice_nova';a.grimoire.push(a.spell);a.meals={crit:{value:1}};s.mana=100;
  A.act(s,'av:magic');A.tick(s,.25);A.tick(s,.25);
  const impacts=A.effects(s).filter(v=>v.kind==='impact'&&v.target===e.id);
  assert.equal(impacts.length,2);
  assert.equal(impacts[1].critical,true);
  assert.deepEqual(contacts,impacts.map(v=>v.critical?'critico':'normal'));
  assert.deepEqual(events,impacts.map(v=>['dano',v.critical]));
  e.periodic={status_burn:{remaining:1,damage:2,next:s.adv.clock}};
  A.tick(s,.02);assert.equal(events.length,2);
  e.hp=1;e.periodic={status_burn:{remaining:1,damage:12,next:s.adv.clock}};e.postureStun=s.adv.clock+2;
  A.tick(s,.02);A.tick(s,.02);
  assert.equal(e.dead,true);
  assert.deepEqual(events.slice(2),[['morte',false]]);
  assert.equal(contacts.length,2);
});
test('um golpe fatal não reproduz também a reação de dano',t=>{
  const {s,e,events,contacts}=duelo(t);
  e.hp=1;ateImpacto(s,'av:light');
  assert.equal(contacts.length,1);
  assert.deepEqual(events,[['morte',false]]);
});
