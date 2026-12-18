'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs');
const G=require('../grimorio');
const scene=vm.createContext({ArsenalVisual:require('../arsenal-visual'),Grimorio:G});
for(const f of ['piloto-catalogo','piloto-tecnicas','piloto-corpo','gestos-equipados','heroi-equipado'])
  vm.runInContext(fs.readFileSync(require.resolve('../'+f),'utf8'),scene);
const [P,H,T]=vm.runInContext('[Piloto,HeroiEquipado,GestosEquipados]',scene);
const skills=Object.values(G.actions).filter(d=>d.k<=1);
for(const d of skills)test(d.id+' · corpo, contato e retorno nas três patentes',()=>{
 const weapons={heavy:['hammer_iron','spear_iron'],light:['sword_iron','dagger_copper'],single:['sword_iron'],dual:['dagger_copper','sword_iron'],ranged:['bow_basic','crossbow_steel']};
 const wind=G.windMs(d)/1000;
 for(const dir of P.dirs)for(const w of weapons[G.grip(d)]){
   const id='weapon_'+w;
   const poses=[1,2,3].map(rank=>{
     const signature=[];
     for(const age of [wind*.35,wind*G.bowRelease,wind,wind+.09,wind+(d.k?.15:.23)]){
       const opt={id,dir};
       const frame=T.technique(opt,d,rank,age);
       assert.ok(frame>=0&&opt.form?.rank===rank);
       const p=P.pose(opt,frame);
       if(d.k===1&&age===wind*G.bowRelease)assert.ok(Math.abs(p.t-P.profile(id).wind)<1e-6);
       for(const point of [p.hip,p.head,p.chest,p.blade,...p.limbs.flatMap(l=>[l.hand,l.foot,l.elbow])])
         assert.ok(point.every(Number.isFinite),d.id+' '+w+' '+dir);
       signature.push([p.chest,...p.limbs.map(l=>l.hand)].map(a=>a.slice(0,2)));
     }
     assert.equal(T.technique({id,dir},d,rank,wind+1),null);
     return JSON.stringify(signature);
   });
   assert.equal(new Set(poses).size,3,w+' '+dir);
 }
});
test('35 técnicas conservam a marcha durante a preparação',()=>{
 assert.equal(skills.length,35);
 for(const technique of skills){
   const feet=[0,17,35,51].map(distance=>{
     const opt={id:'weapon_'+(technique.k?'bow_basic':technique.school==='heavy'?'hammer_iron':'sword_iron'),dir:'right'};
     const frame=H.motion(opt,{walking:true,distance,age:technique.id==='C13'?.05:.14,moveDir:'left',rank:3,technique});
     return String(P.pose(opt,frame).limbs[0].foot);
   });
   assert.ok(new Set(feet).size>=3,technique.id);
 }
});
