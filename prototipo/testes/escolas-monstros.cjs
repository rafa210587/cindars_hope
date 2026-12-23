'use strict';
const assert=require('node:assert/strict');
const av=require('../aventura.js'),grim=require('../grimorio.js'),data=require('../aventura-dados.js');
const schools=require('../escolas-monstros.js').criar(grim);
const setup=require('./grimorio-arena.cjs')(av,grim);
function enemy(type,px,uses=1){
 const scene=setup(),{s,e}=scene;
 Object.assign(e,{type,x:s.x+px/3072,uses,next:0,phase:0,stun:0,mirrorReady:30,summonReady:30});
 return scene;
}
for(const [type,d] of Object.entries(data.enemies)){
 const e={type,boss:d.boss};
 schools.prepare(e,40);
 assert.ok(e.mana>=180&&e.energy>=210);
 e.mana=e.energy=0;
 schools.prepare(e,41);
 assert.ok(e.mana>0&&e.energy>0);
 schools.prepare(e,1000);
 assert.equal(e.mana,e.maxMana);assert.equal(e.energy,e.maxEnergy);
}
const seen=new Set();
for(const type of Object.keys(schools.profiles)){
 if(data.enemies[type].boss)continue;
 const codes=schools.kit({type}).map(t=>t.code);
 const used=new Set();
 for(const condition of ['normal','bleed','chill'])for(const px of [24,32,65,108])for(const n of [3,1,2,4])for(const turn of codes.keys()){
  if(used.has(codes[turn]))continue;
  const {s,p,e}=enemy(type,px,n);e.schoolTurn=turn;
  if(condition==='bleed')p.dot={status:'status_bleed',next:10,end:12,damage:1};
  if(condition==='chill')p.chillUntil=10;
  av.tick(s,.1);
  const key=e.pending?.id,move=schools.moves[key];
  if(!move||used.has(move.code))continue;
  assert.ok(e.pending.duration>=.75&&av.effects(s).some(v=>v.kind==='windup'&&v.art===key));
  assert.equal(e.mana,e.maxMana);assert.equal(e.energy,e.maxEnergy);
  for(let i=0;i<16&&e.pending;i++)av.tick(s,.1);
  assert.equal(e.uses,n+1,type);
  assert.equal(e.mana,e.maxMana-move.mana);
  assert.equal(e.energy,e.maxEnergy-move.energy);
  assert.equal(av.effects(s).filter(v=>v.kind==='grimPulse'&&v.art===move.art&&v.enemy).length,1);
  assert.ok(e.schoolReady>p.clock);
  seen.add(move.code);used.add(move.code);
 }
 assert.deepEqual(used,new Set(codes),type);
}
assert.deepEqual(seen,new Set(Object.values(schools.moves).map(m=>m.code)));
for(const [type,px] of [['enemy_veilkin_pyromancer',108],['enemy_thorn_archer',100]]){
 for(const condition of ['exhausted','first','festival','cooldown']){
  const e={type,uses:1},a={clock:1};schools.prepare(e,1);
  if(condition==='exhausted')e.energy=e.mana=0;
  if(condition==='first')e.uses=0;

  if(condition==='festival')a.festivalMatch={};
  if(condition==='cooldown')e.schoolReady=5;
  assert.equal(schools.choose(e,a,px,32),undefined);
 }
 const {s,e}=enemy(type,px);e.energy=e.mana=0;
 av.tick(s,.1);
 assert.ok(e.pending&&!schools.moves[e.pending.id]);
}
{
 const {s,e}=enemy('enemy_veilkin_pyromancer',108);
 av.tick(s,.1);
 const saved=JSON.parse(JSON.stringify(s)),caster=saved.adv.visited['1-1'].enemies[0];
 saved.y+=100/2048;
 while(caster.pending&&saved.adv.clock<2)av.tick(saved,.1);
 assert.equal(caster.uses,2);assert.equal(saved.hp,100);
 assert.equal(caster.mana,caster.maxMana-grim.catalog.M05.mana);
 e.pending=null;e.stun=10;av.tick(s,.2);assert.equal(e.mana,e.maxMana);
}
console.log('OK ·',Object.keys(data.enemies).length,'reservas ·',Object.keys(schools.profiles).length,'espécies ·',seen.size,'poderes · aviso, custo, recarga, interrupção, esquiva, retomada e falta de recursos');
