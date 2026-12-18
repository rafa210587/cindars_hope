'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const G=require('../grimorio');
require('../aparicoes-vaalara');
const {gods,draw}=globalThis.AparicoesVaalara;
test('as 28 ativas de nome divino têm aparição III e as passivas ficam de fora',()=>{
 const names=new Set(Object.values(gods));assert.equal(names.size,10);
 let active=0;
 for(const d of Object.values(G.catalog)){
   const name=d.label.replace(/\bTandra\b/g,'Thandra').split(' ').find(n=>names.has(n));
   if(name&&d.fx){assert.equal(d.maxRank,3);assert.equal(gods[d.id],name,d.id);active++}
   else assert.equal(gods[d.id],undefined,d.id);
 }
 assert.equal(active,28);
 assert.equal(gods.anya_echo,'Anya');assert.equal(gods.senya_rupture,'Senya');
});
test('só III mostra o busto, em duas poses distintas que se dissipam',()=>{
 const gradient={addColorStop(){}};
 const prev=global.document;
 global.document={createElement:()=>({getContext:()=>({clearRect(){},fillRect(){},drawImage(){},createLinearGradient:()=>gradient})})};
 try{
   for(const id of Object.keys(gods)){
     const frames=[],ctx={save(){},restore(){},translate(){},scale(){},fillRect(){},globalAlpha:1,
       createRadialGradient:()=>gradient,drawImage(canvas){frames.push(canvas)}};
     for(const rank of [1,2])draw(ctx,id,0,0,200,42,rank);
     for(const age of [-1,1200])draw(ctx,id,0,0,age,42,3);
     assert.equal(frames.length,0,id);
     for(const age of [180,450,180])draw(ctx,id,0,0,age,42,3);
     assert.equal(frames.length,3,id);
     assert.notEqual(frames[0],frames[1],id);assert.equal(frames[0],frames[2],id);
   }
 }finally{if(prev===undefined)delete global.document;else global.document=prev}
});
