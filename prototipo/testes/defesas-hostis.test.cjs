'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),G=require('../grimorio'),P=require('../piso-caverna');
const ai=require('../escolas-monstros').criar(G);
const setup=require('./grimorio-arena.cjs')(A,G);
const step='enemy_veilkin_skirmisher',shield='enemy_kobold_sentry';
function fixture(type=step){
 const {s,e,p}=setup('C01');
 const level=p.visited['1-1'];
 Object.assign(e,{type,stun:0,next:10,x:s.x+24/P.width});
 ai.prepare(e,0);ai.stance(e,s,P);
 p.clock=.4;
 const attempt=(origin=s,floor=P)=>ai.defend(e,s,origin,floor,level,()=>{});
 return {s,e,p,level,attempt};
}
test('passo evita dano leve em combate e não gasta mana',()=>{
 const {s,e}=fixture();
 const hp=e.hp,y=e.y;
 A.act(s,'av:light');A.advanceWeapons(s,2);
 assert.equal(e.hp,hp);assert.equal(e.dodges,1);assert.equal(e.maxEnergy-e.energy,72);assert.equal(e.maxMana,e.mana);
 assert(Math.abs(Math.abs(e.y-y)*P.height-28)<1e-6);
 assert(A.effects(s).some(ev=>ev.art==='enemyStep'));
});
test('guarda reduz dano frontal, custa mais que a esquiva e deixa dano residual',()=>{
 function strike(energy,action){
   const {s,e}=fixture(shield);e.energy=energy;
   const hp=e.hp;
   A.act(s,'av:'+action);A.advanceWeapons(s,2);
   return {e,damage:hp-e.hp};
 }
 const block=strike(96,'light'),fail=strike(95,'light'),heavy=strike(96,'heavy');
 assert.equal(block.e.blocks,1);assert.equal(block.e.energy,0);
 assert(block.damage>0&&block.damage<fail.damage);
 assert.equal(fail.e.energy,95);assert.equal(heavy.e.energy,96);
 assert.equal(heavy.e.blocks,undefined);
});
test('retaguarda, preparo, postura quebrada, chefes e vigor baixo não reagem',()=>{
 for(const type of [step,shield]){
   for(const change of [{pending:{at:2}},{postureStun:1},{boss:true},{energy:71},{distracted:2}]){
     const {e,attempt}=fixture(type);Object.assign(e,change);
     const before=JSON.stringify(e);assert.equal(attempt(),1);assert.equal(JSON.stringify(e),before);
   }
   const {e,attempt}=fixture(type);assert.equal(attempt({x:e.x+.01,y:e.y}),1);
 }
});
test('não atravessa paredes nem aliados e não cobra por tentativa sem espaço',()=>{
 const {s,e,level,attempt}=fixture();
 const at=e.y;
 const floor={...P,clear:(x,y)=>Math.abs((y-at)*P.height-10)>1};
 level.enemies.push({...e,id:'outro',y:at-18/P.height});
 assert.equal(attempt(s,floor),1);assert.equal(e.y,at);assert.equal(e.energy,e.maxEnergy);
 level.enemies.pop();assert.equal(attempt(s,floor),0);assert(e.y<at);
});
test('a recarga é persistente e só uma segunda guarda disponível volta a cobrar',()=>{
 const {s,e,level,attempt}=fixture(shield);
 assert.equal(attempt(),.35);
 const saved=JSON.parse(JSON.stringify(e));
 for(const t of [1,8.3,8.5]){
   s.adv.clock=t;ai.stance(saved,s,P);
   assert.equal(ai.defend(saved,s,s,P,level,()=>{}),t<8.4?1:.35);
 }
 assert.equal(saved.blocks,2);assert.equal(saved.energy,saved.maxEnergy-192);
});
