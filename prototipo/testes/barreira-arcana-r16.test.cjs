'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura');require('../aldeia');require('../mochila');
const barrier='spell_arcane_barrier';
function setup(){
  const s=E.novo();s.adv.grimoire.push(barrier);s.adv.spell=barrier;return s;
}
function elapse(s,seconds){for(let i=0;i<seconds*4;i++)A.tick(s,.25);}
function cast(s){A.act(s,'av:cast');elapse(s,.5);}
test('Barreira Arcana expira seis segundos após completar o cast, preservando a bênção',()=>{
  const s=setup();s.adv.barrier=15;cast(s);assert.equal(s.adv.barrier,55);
  elapse(s,5.75);assert.equal(s.adv.barrier,55);elapse(s,.25);assert.equal(s.adv.barrier,15);
});
test('reconjurar no primeiro instante disponível renova uma única barreira',()=>{
  const s=setup();cast(s);elapse(s,5.5);cast(s);assert.equal(s.adv.barrier,40);
  elapse(s,6);assert.equal(s.adv.barrier,0);
});
test('a cópia persistida conserva só a bênção e não altera o escudo vivo',()=>{
  const s=setup();s.adv.barrier=8;cast(s);let raw;
  const store={getItem:()=>raw??null,setItem:(key,text)=>{raw=text;}};
  assert.ok(E.salvar(s,'teste',store));assert.equal(s.adv.barrier,48);assert.equal(E.carregar('teste',store).adv.barrier,8);
});

test('a magia absorve o impacto bruto antes da armadura e preserva a bênção',()=>{
  const s=setup(),a=s.adv;
  a.worn={armor:'item_armor_medium_bromecian'};a.barrier=8;cast(s);
  s.scene='cave';a.visited['1-1']={depth:1,enemies:[{id:'dragon',type:'enemy_draconic_guardian',x:s.x+.005,y:s.y,hp:100,maxHp:100,phase:1,next:1000}],nodes:[],sites:[],trap:false};
  const before=s.hp;A.act(s,'av:breathe');
  assert.equal(s.hp,before);assert.equal(a.spellBarrier.points,28);assert.equal(a.barrier,36);
  A.clearSpellBarrier(a);assert.equal(a.barrier,8);
});
