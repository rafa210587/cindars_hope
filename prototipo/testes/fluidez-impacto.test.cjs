'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),art=require('../combate-animado');
const setup=require('./grimorio-arena.cjs')(A,require('../grimorio'));
test('acento e som só ao confirmar contato, com retorno no tempo original',t=>{
 const sounds=[],prior=globalThis.Som;
 globalThis.Som={impacto:(kind,delay,weight)=>sounds.push(weight)};
 t.after(()=>globalThis.Som=prior);
 const {s,p,e}=setup('C01');e.x=s.x+.008;
 for(const [i,kind] of ['light','light','heavy','heavy'].entries()){
  A.act(s,'av:'+kind);const ev=A.effects(s).at(-1);
  assert.equal(ev.contactHold,undefined);
  A.advanceWeapons(s,2);
  const weight=[0,0,2,1][i];
  assert.equal(sounds.at(-1),weight);
  assert.equal(A.effects(s).findLast(v=>v.kind==='impact').weight,weight);
  assert.equal(art.contactAge(ev,ev.recovery),ev.recovery);
  assert.equal(art.contactAge(ev,ev.delaySeconds+.02),ev.delaySeconds+(weight?0:.02));
  p.clock=p.cooldowns.weapon;
 }
});
test('um pesado cancelado não emite reação ou retenção de pose',()=>{
 const {s}=setup('C01');A.act(s,'av:heavy');const ev=A.effects(s).at(-1);
 A.act(s,'av:dodge');A.advanceWeapons(s,1);
 assert.ok(ev.cancelled);assert.equal(ev.contactHold,undefined);assert.ok(!A.effects(s).some(v=>v.kind==='impact'));
});
