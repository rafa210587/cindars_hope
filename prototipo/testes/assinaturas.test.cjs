'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const book=require('../grimorio');
require('../assinaturas');
const {draw,passive,passives}=globalThis.Assinaturas;
const motifs={...globalThis.Assinaturas.motifs,...globalThis.Assinaturas.schools};
test('As 97 técnicas ativas têm assinaturas animadas próprias',()=>{
 const ids=Object.values(book.actions).map(d=>d.id);
 assert.deepEqual(Object.keys(motifs).sort(),ids.sort());
 assert.equal(new Set(Object.values(motifs).map(m=>m.join('/'))).size,97);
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
test('Cada passiva tem um desenho distinto, em movimento e com fim definido',()=>{
 const ids=Object.keys(book.catalog).filter(id=>!book.catalog[id].action);
 assert.deepEqual(Object.keys(passives).sort(),ids.sort());
 const frames=new Set();
 for(const id of ids){
   function frame(age){
     const dots=[],stack=[],g={globalAlpha:1,save(){stack.push(this.globalAlpha)},restore(){this.globalAlpha=stack.pop()},
       fillRect(...args){assert(this.fillStyle&&args.every(Number.isFinite));dots.push([this.fillStyle,...args])}};
     passive(g,id,50,60,age,1);
     assert.equal(stack.length,0);assert.equal(g.globalAlpha,1);
     return JSON.stringify(dots);
   }
   const first=frame(100);
   assert.notEqual(first,'[]',id);assert.notEqual(first,frame(400),id);
   assert(!frames.has(first),id);frames.add(first);
   assert.equal(frame(960),'[]',id);
 }
 assert.equal(frames.size,55);
});
