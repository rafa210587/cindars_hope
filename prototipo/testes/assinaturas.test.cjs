'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const book=require('../grimorio');
require('../assinaturas');
const {draw,motifs}=globalThis.Assinaturas;
test('As 75 técnicas clássicas têm assinaturas animadas próprias',()=>{
 const ids=Object.values(book.actions).filter(d=>!d.newSkill).map(d=>d.id);
 assert.deepEqual(Object.keys(motifs).sort(),ids.sort());
 assert.equal(new Set(Object.values(motifs).map(m=>m.join('/'))).size,75);
 const frames=new Set();
 for(const code of ids){
   const event={kind:'grimPulse',step:0,x:.4,y:.4,tx:.42,ty:.41,code,art:book.catalog[code].action};
   for(let rank=1;rank<=3;rank++){
     const dots=[],stack=[],g={globalAlpha:1,translate(){},save(){stack.push(this.globalAlpha)},restore(){this.globalAlpha=stack.pop()},
       fillRect(...args){assert(this.fillStyle&&args.every(Number.isFinite));dots.push([this.fillStyle,...args])}};
     function frame(age,extra){
       dots.length=0;draw(g,{...event,rank,...extra},age,3072,2048);
       assert.equal(stack.length,0);assert.equal(g.globalAlpha,1);
       return JSON.stringify(dots);
     }
     const first=frame(100);assert.notEqual(first,'[]',code);
     assert.notEqual(first,frame(375),code);
     assert(!frames.has(first),code);frames.add(first);
     assert.equal(frame(600),'[]');
     for(const extra of [{step:1},{kind:'grim'},{cancelled:true},{code:'chain'},{ally:true}])assert.equal(frame(100,extra),'[]');
   }
 }
});
