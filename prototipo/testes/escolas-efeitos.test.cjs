'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fx=require('../escolas-efeitos'),book=require('../grimorio');
require('../magia-reacao');
function recorder(){
 const stack=[],logs=[];
 const g={globalAlpha:1,save(){stack.push(g.globalAlpha)},restore(){g.globalAlpha=stack.pop()},translate(){},scale(){},
 createRadialGradient(){return {addColorStop(){}}},fillRect(...args){assert(args.every(Number.isFinite));logs.push(args)}};
 return {g,stack,logs};
}
test('22 técnicas, três patentes, gestos e impactos com tempo delimitado',()=>{
 assert.equal(Object.keys(fx.styles).length,22);
 for(const id of Object.keys(fx.styles))for(let rank=1;rank<=3;rank++)for(const kind of ['grim','grimPulse']){
  const {g,stack,logs}=recorder(),d=book.catalog[id],ev={kind,study:true,rank,art:d.action,x:.4,y:.5,tx:.52,ty:.52};
  assert(fx.draw(g,ev,180,3072,2048));
  assert(logs.length>0,id);
  logs.length=0;fx.draw(g,ev,1200,3072,2048);
  assert.equal(logs.length,0);assert.equal(stack.length,0);assert.equal(g.globalAlpha,1);
 }
});
test('auras seguem o relógio, proteções consumidas e troca de andar',()=>{
 const a={clock:10,run:1,floor:1,rites:{run:1,floor:1}},s={scene:'cave',adv:a,x:.5,y:.5};
 const count=()=>{const {g,logs,stack}=recorder();fx.fields(g,s,3072,2048);assert.equal(stack.length,0);return logs.length};
 for(const id of ['A1','A2','A3','A5','N5','L1']){
   a.rites.buffs={[id]:{id,until:11,rank:3}};
   assert(count()>0,id);a.clock=11;assert.equal(count(),0);a.clock=10;
   a.floor=2;assert.equal(count(),0);a.floor=1;
 }
 a.rites.buffs={};
 for(const key of ['linkUntil','vowUntil','antidoteUntil','rescueUntil','retreatUntil','efficiencyUntil']){
   a[key]=12;assert(count()>0);a[key]=10;assert.equal(count(),0);
 }
 a.barrier=1;a.grimWard={id:'M06'};assert(count()>0);a.barrier=0;assert.equal(count(),0);
 for(const id of ['J1','J2','J3','J4','N4']){
   a.rites.summons={hero:{id,x:.5,y:.5,rank:3,until:11}};assert(count()>0);a.clock=11;assert.equal(count(),0);a.clock=10;
 }
});
