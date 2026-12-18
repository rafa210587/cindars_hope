'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const data=globalThis.AventuraDados=require('../aventura-dados');
const H=require('../poderes-monstros'),C=require('../combate-animado');
const schools=require('../escolas-monstros').criar(require('../grimorio'));
require('../efeitos-brasa');
function sample(draw){
 const pixels=[],stack=[];
 const g=new Proxy({globalAlpha:1,save(){stack.push(this.globalAlpha)},restore(){this.globalAlpha=stack.pop()},
  fillRect(x,y,w,h){assert([x,y,w,h,this.globalAlpha].every(Number.isFinite));pixels.push([this.fillStyle,x,y,w,h,this.globalAlpha])}
 },{get(o,k){return k in o?o[k]:()=>{}}});
 draw(g);assert.equal(stack.length,0);assert.equal(g.globalAlpha,1);
 return pixels;
}
function anim(art,action,creature){
 const ev=Object.freeze({art,element:action.element,creature,form:action.kind,x:.3,y:.5,tx:.5,ty:.5,
   radiusPx:action.targetRadius||action.groundRadius*32||undefined,conePx:action.cone?80:undefined,
   sweepPx:action.sweep?58:undefined});
 const s=H.style(art,action.element,creature);
 const wind=p=>sample(g=>H.wind(g,s,60,60,p,p>.8));
 const hit=t=>sample(g=>H.release(g,ev,t,400,250));
 assert.notDeepEqual(wind(.13),wind(.92),art);
 const a=hit(80),b=hit(405);
 assert(a.length&&b.length,art);assert.notDeepEqual(a,b,art);
 assert.deepEqual(hit(500),[],art);
 if([1,2].includes(ev.form)){
   const shot=t=>sample(g=>H.shot(g,{...ev,dx:1,dy:0},24,12,t));
   assert.notDeepEqual(shot(.02),shot(.27));
 }
 return JSON.stringify(a);
}
test('cada ação do catálogo prepara, resolve e se dissipa sem alterar o evento',()=>{
 for(const [id,m] of Object.entries(data.enemyActions))anim(id,m);
});
test('todas as técnicas hostis têm animação para suas espécies',()=>{
 const forms=new Map();
 for(const [id,codes] of Object.entries(schools.profiles))for(const code of codes){
   const art='school_'+code;
   forms.set(code,anim(art,schools.moves[art],id));
 }
 assert.equal(forms.size,21);assert.equal(new Set(forms.values()).size,21);
 assert.deepEqual(Object.keys(schools.profiles).sort(),Object.keys(data.enemies).sort());
});
test('a apresentação de combate usa somente uma resolução da técnica hostil',()=>{
 const s={scene:'cave',adv:{clock:4,run:1,floor:2}};
 const ev={at:0,art:'school_N3',kind:'release',x:.2,y:.5,tx:.6,ty:.5,form:3,radiusPx:28,creature:'enemy_veilkin_witch'};
 const draw=(t,events)=>sample(g=>{C.studyFrame(s,t,events);C.drawEffects(g,s,{enemies:[]},t,360,200,{})});
 const pulse={...ev,kind:'grimPulse',enemy:true,code:'N3'};
 assert(draw(110,[ev]).length>0);
 assert.deepEqual(draw(110,[ev]),draw(110,[ev,pulse]));
 assert.deepEqual(draw(700,[ev,pulse]),[]);
});
