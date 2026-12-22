const assert=require('node:assert/strict');
const poses=require('../../../Library/EstilosGurd/dupla-luta/poses.json');
const {slots}=require('../../piloto-catalogo.js');
const seen=new Set();
let minShaft=Infinity,minTip=Infinity,maxGap=0,maxArm=0,maxNeck=0;
const dist=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
for(const {id,dir,action,frame,center,chest,blade,limbs,grip,gripEnd} of poses){
 const key=[id,dir,action,frame].join('/');
 assert(action==="light"||action==="heavy");assert(frame>=0&&frame<(action==="light"?24:44));assert(!seen.has(key));seen.add(key);
 const [left,right]=limbs,[x,y]=right.hand,[u,v]=blade,[cx,cy]=center;
 const len=(slots.weapons[id].family==='hammer'?32:38)+gripEnd;
 const f=Math.min(len,Math.max(gripEnd-8,((cx-x)*u+(cy-y)*v)/(u*u+v*v)));
 const shaft=Math.hypot(x+u*f-cx,y+v*f-cy);
 const tip=Math.hypot(x+u*len-cx,y+v*len-cy);
 if(dir==='upright'){
   // A mão de apoio avança sem cruzar a dominante na base local.
   assert(left.wrist[1]<right.wrist[1]&&left.wrist[0]>right.wrist[0],key);
   const advance=right.wrist[0]-(right.socket[0]+left.socket[0])*.5;
   assert(advance>0,key);
 }
 const gap=Math.abs(dist(left.wrist,right.wrist)-grip);
 minShaft=Math.min(shaft,minShaft);minTip=Math.min(tip,minTip);
 maxGap=Math.max(gap,maxGap);
 maxNeck=Math.max(maxNeck,chest[1]-cy);
 for(const l of limbs)maxArm=Math.max(maxArm,Math.abs(dist(l.wrist,l.joint)-10),Math.abs(dist(l.joint,l.socket)-10));
}
console.log({frames:seen.size,minShaft,minTip,maxGap,maxArm,maxNeck});
assert.equal(seen.size,1088);
assert(minShaft>=12 && minTip>=21);
assert(maxGap<.001 && maxArm<.001 && maxNeck<=16);
// Recuperação do machado em SO. Medir em relação ao peito para excluir o avanço.
for(const action of ['light','heavy']){
 const swing=poses.filter(p=>p.dir==='downleft'&&p.id.includes('axe')&&p.action===action);
 const tips=swing.map(p=>[0,1].map(k=>p.limbs[1].hand[k]+38*p.blade[k]-p.chest[k]));
 for(let i=Math.ceil(tips.length*.75);i<tips.length;i++)
   assert(dist(tips[i],tips[i-1])<=18,'Salto no retorno SO '+action+' '+i);
}

