'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),G=require('../grimorio'),P=require('../piso-caverna');
const setup=require('./grimorio-arena.cjs')(A,G);
function arena(type){
 const {s,e,p}=setup();
 Object.assign(e,{type:'enemy_'+type,pack:'tropa',x:s.x+85/P.width,stun:0,next:0,hp:80,maxHp:80});
 const team=p.visited['1-1'].enemies;
 const o={type:'enemy_goblin_shaman',id:'alvo',pack:e.pack,x:s.x+118/P.width,y:e.y,hp:34,maxHp:100,next:60};
 team.push(o);
 return {s,e,o,p,team,advance(n){for(let i=0;i<n;i++)A.tick(s,.1)}};
}
test('cura prioriza o ferido da tropa, consome só na liberação e não repete',()=>{
 const {e,o,team,advance}=arena('gravedelver_runepriest');
 team.push({...o,id:'fora',hp:1,pack:'outra'},{...o,id:'leve',hp:57});
 advance(1);assert.equal(e.pending.allyId,o.id);assert.equal(e.mana,e.maxMana);
 advance(10);assert(o.hp>34);assert(e.mana<e.maxMana);assert.equal(team[2].hp,1);
 const hp=o.hp;advance(14);assert.equal(o.hp,hp);
});
test('sem alcance ao concluir a cura, não cobra nem restaura vida',()=>{
 const {e,o,advance}=arena('cold_cult_acolyte');
 advance(1);assert.equal(e.pending.aid,'heal');o.x+=210/P.width;advance(10);
 assert.equal(o.hp,34);assert.equal(e.mana,e.maxMana);
});
test('guarda só protege o conjurador atrás dele e gasta vigor',()=>{
 const {e,o,advance}=arena('orc_grunt');
 advance(7);assert.equal(o.coverBy,e.id);assert(e.energy<e.maxEnergy);
 const b=arena('orc_grunt');b.o.x=b.s.x+36/P.width;b.advance(1);assert.notEqual(b.e.pending?.aid,'guard');
});
test('xamã acelera um parceiro por tempo limitado',()=>{
 const {e,o,p,advance}=arena('goblin_shaman');
 o.type='enemy_goblin_shredder';advance(10);assert(o.frenzyUntil>p.clock);assert.equal(o.rallyUntil,o.frenzyUntil);
 assert(e.mana<e.maxMana&&e.energy<e.maxEnergy);
});
test('necromante reanima uma única vez no mesmo ID sem substituir o grupo',()=>{
 const {e,o,team,advance}=arena('undead_lich_acolyte');
 Object.assign(o,{type:'enemy_cracked_bone',hp:0,dead:true,fellAt:0,reassembled:true});
 advance(1);assert.equal(e.pending.aid,'raise');advance(18);
 assert(o.hp>0&&o.hp<=35);assert(o.raised&&e.raisedOnce);assert.equal(team.length,2);
 assert.equal(team[1],o);assert.equal(o.dead,false);
});
test('patente permanece no aviso e na resolução de área do veterano',()=>{
 const {e,team,advance,s}=arena('veilkin_pyromancer');team.pop();
 Object.assign(e,{x:s.x+124/P.width,uses:1,level:42});
 advance(1);assert.equal(e.pending.id,'school_M05');assert.equal(e.pending.rank,2);assert.equal(e.pending.radiusPx,40);
 advance(15);assert(A.effects(s).some(v=>v.kind==='release'&&v.rank===2&&v.radiusPx===40));
});
test('segunda morte não repete XP, abate ou saque',()=>{
 const {s,e,p}=setup('C01');
 Object.assign(e,{type:'enemy_orc_grunt',x:s.x+.008,level:3,hp:1,maxHp:100,raised:true});
 const before=JSON.stringify([s.xp,p.kills,s.bag,s.gold]);
 A.act(s,'av:heavy');A.advanceWeapons(s,2);
 assert.equal(e.hp,0);assert(e.dead);assert.equal(JSON.stringify([s.xp,p.kills,s.bag,s.gold]),before);
});
test('um chefe intercala a patente III depois da abertura e conserva a recarga',()=>{
 const {s,e,advance,team}=arena('rimelock_colossus');
 team.pop();
 Object.assign(e,{boss:true,phase:1,pressureReady:4,summonReady:4,uses:3,level:30,x:s.x+115/P.width});
 advance(1);assert.equal(e.pending.rank,3);assert.match(e.pending.id,/^school_/);
 advance(19);assert(e.schoolReady>0);assert(e.mana<e.maxMana);
});
