'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura');require('../aldeia');require('../mochila');
test('painel de derrota mostra o XP efetivamente perdido e a informação sobrevive à recarga',()=>{
  const s=E.novo();s.scene='cave';s.level=11;s.hp=1;s.xp=213;
  s.adv.dot={status:'status_poison',end:10,next:0,damage:8};
  A.tick(s,.25);assert.ok(s.adv.dead);assert.equal(s.xp,0);assert.equal(s.level,11);
  assert.match(A.info(s,'corpse').join(' '),/213 XP/);
  let raw;assert.ok(E.salvar(s,'teste',{getItem:()=>null,setItem:(_,v)=>{raw=v;}}));
  const copy=E.carregar('teste',{getItem:()=>raw});assert.match(A.info(copy,'corpse').join(' '),/213 XP/);
  delete copy.adv.corpse.lostXp;assert.doesNotMatch(A.info(copy,'corpse').join(' '),/undefined|NaN|213 XP/);
});
test('um acampamento vazio não devolve vida ao jogador que acabou de cair por veneno',()=>{
  const s=E.novo(),a=s.adv;s.scene='cave';a.world=713;A.view(s);
  for(const foe of a.visited['1-1'].enemies)foe.sealed=true;
  s.hp=1;s.xp=213;a.camp={x:s.x,y:s.y,floor:a.floor,end:300,relief:.2};
  a.dot={status:'status_poison',end:5,next:0,damage:8};
  A.tick(s,.25);assert.ok(a.dead);assert.equal(s.hp,0);assert.equal(a.corpse.lostXp,213);
  A.tick(s,.25);assert.equal(s.hp,0);
});
