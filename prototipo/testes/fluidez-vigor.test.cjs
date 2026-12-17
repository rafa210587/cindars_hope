'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),D=require('../aventura-dados');
const setup=require('./grimorio-arena.cjs')(A,require('../grimorio'));
function measure(energy,n=4,guard=false){
 const {s,p}=setup();p.visited['1-1'].enemies=[];s.energy=energy;
 if(guard)p.guard=2;
 for(let i=0;i<n;i++)A.tick(s,1/n);
 return s.energy;
}
test('recuperação de emergência é contínua, limitada e independente do passo',()=>{
 const low=measure(0),middle=measure(25);
 assert.ok(low>6.8&&low<7);assert.ok(middle-25>5.5&&middle-25<5.75);
 assert.equal(measure(50),50+D.caveStaminaRate);
 assert.equal(measure(99),100);
 for(const start of [0,23,49,50,99])assert.ok(Math.abs(measure(start,4)-measure(start,60))<1e-7);
});
test('guarda conserva débito e G mantém custo de oportunidade e recarga',()=>{
 assert.equal(measure(30,4,true),12);
 const {s,p}=setup();p.visited['1-1'].enemies=[];s.energy=10;
 A.act(s,'av:breathe');assert.equal(s.energy,26);assert.equal(p.cooldowns.breathe,5);
 A.act(s,'av:breathe');assert.equal(s.energy,26);
});
