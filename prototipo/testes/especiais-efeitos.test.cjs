'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {drawGround}=require('../combate-animado');
function sample(view,clock=1){
 const strokes=[],ctx=new Proxy({globalAlpha:1},{get(obj,k){
   if(k in obj)return obj[k];
   return (...args)=>{
     for(const a of args)if(typeof a==='number')assert.ok(Number.isFinite(a),k+' com coordenada inválida');
     if(k==='fillRect'||k==='lineTo'||k==='ellipse')strokes.push([k,...args]);
   };
 }});
 drawGround(ctx,{adv:{clock,run:1,floor:1},scene:'cave'},view,clock,1280,720);
 return strokes;
}
test('muralha e poço persistem durante o efeito, animam e somem ao expirar',()=>{
 const wall={art:'pyromancerWall',x:.45,y:.45,tx:.55,ty:.55,width:8,start:0,end:4};
 const caster={x:.5,y:.5,gravityPullUntil:2,gravityRadiusPx:96};
 for(const view of [{hazards:[wall]},{enemies:[caster]}]){
   assert.ok(sample(view).length>10);
   assert.notDeepEqual(sample(view),sample(view,1.3));
   assert.deepEqual(sample(view,5),[]);
 }
 const pending={id:wall.art,at:1.2,duration:1,x:.5,y:.5,lanes:[wall]};
 assert.ok(sample({enemies:[{x:.3,y:.5,pending}]}).length);
});
test('a chuva sinaliza cada área e cada meteoro desce até o ponto marcado',()=>{
 const areas=[.2,.5,.8].map(x=>({x,y:.4,radiusPx:16}));
 const pending={id:'starfallMeteorRain',areas,at:1.5,duration:1,x:.5,y:.5};
 const cues=sample({enemies:[{x:.3,y:.5,pending}]});
 for(const a of areas)for(const dir of [-1,1])assert.ok(cues.some(([k,x,y])=>k==='fillRect'&&x===a.x*1280+dir*a.radiusPx&&y===288));
 const fall=remaining=>sample({blasts:areas.map(a=>({...a,remaining,duration:1,kind:'meteor'}))});
 assert.notDeepEqual(fall(.8),fall(.1));
});
