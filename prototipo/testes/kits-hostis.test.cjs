'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const data=require('../aventura-dados'),book=require('../grimorio');
const ai=require('../escolas-monstros').criar(book);
const bands={common:[1,2,1,1],veteran:[2,3,1,2],elite:[3,4,2,2],legendary:[4,5,2,3],boss:[4,6,3,3]};
test('todos os repertórios têm tamanho e patente adequados e cada movimento é alcançável',()=>{
 const tiers=new Set(),guardians=[];
 for(const [type,d] of Object.entries(data.enemies)){
   if(d.boss)guardians.push(type);
   for(const scale of [{level:1},{level:40},{level:10,eliteAffix:'Armored'},{level:80,eliteAffix:'Warded'}]){
     const e={type,...scale,boss:!!d.boss,uses:2},a={clock:10};
     ai.prepare(e,a.clock);
     const grade=ai.tier(e),list=ai.kit(e),[lo,hi,min,max]=bands[grade];
     tiers.add(grade);
     if(d.boss)assert.equal(grade,'boss',type);
     assert(list.length>=lo&&list.length<=hi,type);
     assert.equal(new Set(list.map(t=>t.code)).size,list.length);
     for(const [i,{code,rank}] of list.entries()){
       assert(rank>=min&&rank<=max,type);
       assert.equal(ai.rank(e,code),rank);
       const key='school_'+code,m=ai.moves[key];
       assert(m.windup>=.75&&m.mana+m.energy>0,key);
       e.schoolTurn=i;
       assert.equal(ai.choose(e,a,m.kind===0?28:120,32),key,type);
       assert.equal(ai.release({...e},m,a.clock),true);
     }
   }
 }
 assert.equal(guardians.length,14);
 assert.deepEqual(tiers,new Set(Object.keys(bands)));
});
test('piromante explora imobilização e alterna técnica após recarga, inclusive ao recarregar o save',()=>{
 const e={type:'enemy_veilkin_pyromancer',uses:1,level:5},a={clock:2};
 ai.prepare(e,a.clock);
 assert.equal(ai.choose(e,a,70,32),'school_M01');
 assert.equal(ai.choose(e,{...a,rootUntil:4},70,32),'school_M05');
 assert.equal(ai.release(e,ai.moves.school_M05,a.clock),true);
 assert.equal(ai.choose(e,a,120,32),undefined);
 assert.equal(ai.choose(JSON.parse(JSON.stringify(e)),{clock:e.schoolReady},120,32),'school_M01');
});
test('guardião mantém abertura autoral, não desperdiça gelo nem consome recursos inexistentes',()=>{
 const e={type:'enemy_rimelock_colossus',boss:true,uses:0},a={clock:3};
 ai.prepare(e,a.clock);
 assert.equal(ai.choose(e,a,65,32),undefined);
 e.uses=1;
 assert.equal(ai.choose(e,a,65,32),'school_M08');
 a.chillUntil=6;
 assert.equal(ai.choose(e,a,65,32),undefined);
 e.mana=0;
 const before={...e};
 assert.equal(ai.release(e,ai.moves.school_M08,a.clock),false);
 assert.deepEqual(e,before);
});
