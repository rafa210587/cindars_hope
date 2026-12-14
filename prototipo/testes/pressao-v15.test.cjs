'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),D=require('../aventura-dados'),T=require('../taticas-inimigos');
function arena(depth,name,gap){
  const s={scene:'cave',day:1,hour:8,gold:100,hp:100,energy:100,mana:100,level:1,xp:0,x:.5,y:.6,bag:{}};
  A.init(s);s.adv.world=713;s.adv.floor=depth;A.view(s);
  const f=s.adv.visited['1-'+depth],e=f.enemies.find(o=>o.type==='enemy_'+name);
  Object.assign(e,{x:s.x+gap/3072,y:s.y,postX:s.x+gap/3072,postY:s.y,pack:'teste'});
  Object.assign(f,{enemies:[e],nodes:[],sites:[],trap:false,terrain:{mine:{rows:Array(64).fill('.'.repeat(96)),cell:16,encounter:{}},formations:[]}});
  return {s,e};
}
for(const [depth,name,gap,n] of [[30,'rimelock_colossus',132,3],[50,'cindershard_wyrm',132,3],[8,'scrounger_king',52,1]]){
  test(name+' mantém a marca e abre a guarda após erro',()=>{
    const {s,e}=arena(depth,name,gap);
    if(depth===50)e.roared=true;
    A.tick(s,.03);
    assert.equal(e.pending?.areas?.length,n);
    const saved=JSON.stringify(s);
    for(const step of [0,54]){
      const hero=JSON.parse(saved),boss=hero.adv.visited['1-'+depth].enemies[0],hp=hero.hp;
      hero.y+=step/2048;
      while(hero.adv.clock<e.pending.at-.03)A.tick(hero,.03);
      assert.deepEqual(boss.pending.areas,e.pending.areas);
      assert.equal(hero.hp,hp);
      A.tick(hero,.03);
      if(step){assert.equal(hero.hp,hp);assert.ok(boss.coreExposed>hero.adv.clock+1);}
      else assert.ok(hero.hp<hp);
    }
  });
}
test('linha de frente, flanco e recuo independem da ordem do grupo',()=>{
  const group=['lava_bulwark','orc_kaand_berserker','orc_kaand_ashcaller'].map((name,i)=>({
    id:String(i),type:'enemy_'+name,hp:100,pack:'a',x:100/3072,y:i*5/2048}));
  const move=(e,list)=>T.formation(e,list,{x:0,y:0},D.enemies,0,.03,false,{allies:true,profile:'ground_chase'},3072,2048);
  const [tank,side,mage]=group;
  assert.equal(move(tank,group)[0],1);
  assert.deepEqual(move(side,group),move(side,[...group].reverse()));
  tank.pending={at:.5};
  assert.ok(move(side,group)[1]>.8);
  mage.x=50/3072;
  assert.ok(move(mage,group)[0]<0);
  mage.pack='b';assert.equal(move(mage,group),null);
});
