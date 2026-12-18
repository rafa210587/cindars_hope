// Janela de dano controlada. Mesma arena e equipamento, muda só a patente.
// Não extrapolar para duração de luta, esquiva ou chance de vitória.
'use strict';
const assert=require('node:assert/strict'),g=require('../grimorio'),av=require('../aventura'),E=require('../estado');
const setup=require('./grimorio-arena.cjs')(av,g);
for(const level of [10,50,100]){
 const world=E.novo();world.scene='cave';world.adv.world=713;world.adv.floor=level;av.arrive(world);
 const boss=world.adv.visited['1-'+level].enemies.find(x=>x.boss);
 for(const code of ['C20','D21','M21']){
   const hits=[2,3].map(r=>{
     const {s,e,p,d}=setup(code,r,0,level);
     p.attributes={[['strength','dexterity','intelligence'][d.k]]:Math.floor(level*.6)};
     p.right=['weapon_sword_steel','weapon_bow_steel','weapon_staff_oak'][d.k];
     p.durability[p.right]=90;
     Object.assign(e,boss,{x:e.x,y:e.y,postureStun:10});
     p.floor=level;p.visited['1-'+level]=p.visited['1-1'];p.visited['1-'+level].depth=level;
     av.act(s,'av:target:'+e.id);
     assert.equal(av.act(s,'av:slot:0'),d.name);
     for(let i=0;i<23;i++)av.tick(s,.1);
     return boss.hp-e.hp;
   });
   console.log(level,boss.type,boss.hp,code,...hits);
   assert(hits[0]>0&&hits[1]>hits[0]&&hits[1]<boss.hp);
 }
}
