'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {drawGround}=require('../combate-animado');
globalThis.AventuraDados=require('../aventura-dados');
require('../piso-caverna');
const hot='#fff4bd';
function sample(q,clock=.5){
  const pixels=[],lines=[],fills=[],dashes=[];
  let shape=[];
  const stack=[];
  const ctx={globalAlpha:1,save(){stack.push(this.globalAlpha);},restore(){this.globalAlpha=stack.pop();},beginPath(){shape=[];},closePath(){},
    moveTo(x,y){shape.push([x,y]);},lineTo(x,y){shape.push([x,y]);},
    ellipse(...args){shape.push(['ellipse',...args]);},arc(...args){shape.push(['arc',...args]);},
    fillRect(x,y,w,h){pixels.push({x,y,w,h,alpha:this.globalAlpha,color:this.fillStyle})},stroke(){lines.push({color:this.strokeStyle,w:this.lineWidth,alpha:this.globalAlpha,shape});},
    fill(rule){fills.push({rule,shape});},setLineDash(a){dashes.push(a);}};
  const pending=Object.freeze({id:'action_thorn_archer_ranged',x:.6,y:.5,at:1,duration:1,...q});
  const s={scene:'cave',adv:{clock,run:1,floor:1}};
  drawGround(ctx,s,{enemies:[{x:.5,y:.5,pending}]},clock,1000,800);
  assert.equal(ctx.globalAlpha,1);assert.equal(stack.length,0);
  return pixels;
}
test('a ponta da arma conserva alcance, direção e urgência',()=>{
 const r=1.4*PisoCaverna.combatTile*1.2;
 for(const dir of [-1,1])for(const clock of [.5,.95]){
   const marks=sample({id:'action_orc_grunt_melee',x:.5+dir*.1},clock);
   const end=marks.find(m=>m.x===Math.round(500+dir*r)&&m.y===400);
   assert.equal(end.alpha,clock<.9?.39:.68);
   assert.ok(!marks.some(m=>(m.x-500)*dir>r+2));
 }
});
test('o arco marca origem, avança 48 px além da presa e para na parede',()=>{
 const marks=sample({});
 assert(marks.some(m=>m.x===500&&m.y===400));
 assert(marks.some(m=>m.x===648&&m.y===400));
 const prev=globalThis.Aventura;
 try{
   globalThis.Aventura={effects:()=>[],sight:(s,e,p)=>p.x<=.62};
   const limit=Math.max(...sample({}).map(m=>m.x));
   assert(limit<=620&&limit>617);
 }finally{globalThis.Aventura=prev;}
});
test('urgência sem piscar, cancelamento e término sem resíduos',()=>{
 const urgent=(duration,clock)=>sample({duration},clock).some(m=>m.color===hot);
 assert(!urgent(1,.81)&&urgent(1,.83)&&urgent(1,.99));
 assert(!urgent(.25,.89)&&urgent(.25,.91));
 assert.deepEqual(sample({cancelled:true}),[]);
 assert.deepEqual(sample({},1.01),[]);
});
test('Artífice conserva três corredores e meia largura de 12 px',()=>{
 const lanes=[.44,.5,.56].map(y=>({x:.5,y,tx:.7,ty:y}));
 for(const clock of [.25,.97]){
   const marks=sample({id:'artificerOverload',lanes,beamWidth:12},clock);
   for(const line of lanes)for(const side of [-1,1]){
     for(const x of [500,700])assert(marks.some(m=>m.x===x&&m.y===Math.round(800*line.y+side*12)));
   }
   assert(!marks.some(m=>m.x>530&&Math.abs(m.y-376)<6));
 }
});
test('a erosão mantém o centro seguro e o cone e a meia lua continuam alinhados',()=>{
 const marks=sample({id:'gateErosion',radiusPx:115,safeRadiusPx:70},.995);
 assert(marks.some(m=>m.x===715&&m.y===400));
 assert(marks.some(m=>m.x===670&&m.y===400));
 const cone=sample({id:'sparkBreath',conePx:100});
 for(const [x,y] of [[500,392],[600,360],[600,440],[500,408]])assert(cone.some(m=>m.x===x&&m.y===y));
 const sweep=sample({id:'shadowDance',sweepPx:80});
 for(const [x,y] of [[500,320],[580,400],[500,480]])assert(sweep.some(m=>m.x===x&&m.y===y));
});
