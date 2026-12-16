'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const hud=require('../hud-heroi'),book=require('../grimorio');
const pt=(s)=>s;
function ranks(totals){
 const result={};
 totals.forEach((points,k)=>{
   for(const d of Object.values(book.catalog)){
     if(d.k!==k||!points)continue;
     result[d.storage]=Math.min(points,d.maxRank);
     points-=result[d.storage];
   }
   assert.equal(points,0);
 });
 return result;
}
test('Colono até seis pontos, sem empate e com 40% do investimento',()=>{
 for(const totals of [[],[5],[6,6],[6,5,5]])assert.equal(hud.infer(ranks(totals)).key,'colono');
 assert.equal(hud.infer(ranks([6,4,3,2])).key,'warrior');
});
test('Híbrido a partir de 70%, desempate da secundária na ordem das árvores',()=>{
 assert.equal(hud.infer(ranks([10,6])).key,'warrior');
 assert.equal(hud.infer(ranks([10,7,7])).key,'warrior_hunter');
 assert.equal(hud.name(hud.infer(ranks([10,0,7])),pt),'Lâmina Tecelã');
 assert.equal(hud.name(hud.infer(ranks([7,0,10])),pt),'Tecelão de Lâmina');
});
test('Títulos distintos nas 25 combinações puras e híbridas, sem gravar classe ou contar nós duas vezes',()=>{
 const titles=new Set();
 for(let a=0;a<5;a++)for(let b=0;b<5;b++){
   const counts=[0,0,0,0,0];counts[b]=7;counts[a]=10;
   const source=Object.freeze({...ranks(counts),unknown:99});
   const profile=hud.infer(source);
   assert.deepEqual(profile.spent,counts);
   titles.add(hud.name(profile,pt));
 }
 assert.equal(titles.size,25);
});
test('XP atual e restante, arredondamento e limite de nível',()=>{
 assert.equal(hud.xp({level:30,xp:4521},9859).remaining,5338);
 assert.equal(hud.xp({level:99,xp:99.9},100).remaining,1);
 assert.equal(hud.xp({level:99,xp:0},100).percent,0);
 const full=hud.xp({level:100,xp:0},60000);
 assert.equal(full.percent,100);assert.equal(full.remaining,0);assert.ok(full.full);
});

test('A última recompensa completa a barra no nível 100',()=>{
 const a=require('../aventura'),s=require('../estado').novo();
 s.level=99;s.xp=a.nextXp(99)-1;
 assert.equal(hud.xp(s,a.nextXp(s.level)).remaining,1);
 a.rewardXp(s,1);
 assert.equal(s.level,100);
 assert.deepEqual(hud.xp(s,a.nextXp(s.level)),{current:0,full:true,remaining:0,percent:100});
});
