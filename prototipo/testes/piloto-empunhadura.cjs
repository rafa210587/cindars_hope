'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
require('../arsenal-visual');
const env=vm.createContext({ArsenalVisual:globalThis.ArsenalVisual});
for(const file of ['catalogo','tecnicas','corpo'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../piloto-'+file+'.js'),'utf8'),env);
const {Piloto,Mostruario}=vm.runInContext('({Piloto,Mostruario})',env);
let frames=0,joined=0,max=0,delta=0;
const distance=(a,b)=>Math.hypot(...a.map((v,k)=>v-b[k]));
for(const [id,item] of Object.entries(Mostruario.slots.weapons)){
  for(const dir of Piloto.dirs)for(const action in Piloto.actions){
    const ranged=['bow','crossbow'].includes(item.family);
    if((ranged?['guard','light','heavy']:['shot','aim']).includes(action))continue;
    for(let frame=0;frame<Piloto.frames(action,id);frame++){
      const p=Piloto.pose({id,dir,action,shield:true},frame);
      frames++;assert.equal(!!p.buckler,!item.two,id);
      const [left,right]=p.limbs;
      for(const l of p.limbs){
        const err=Math.max(Math.abs(distance(l.wrist,l.joint)-10),Math.abs(distance(l.socket,l.joint)-10));
        assert.ok(err<.001,id+' '+action+' '+frame+' '+err);
      }
      if(p.bolt){
        const x=left.hand[0]-p.dx*p.stockGap,y=left.hand[1]-p.stockGap*(p.dy*.55+p.stockPitch);
        assert.ok(Math.abs(Math.round(x)-right.hand[0])<=1&&Math.abs(Math.round(y)-right.hand[1])<=1);
      }
      if(p.joined){
        joined++;
        const gap=distance(left.wrist,right.wrist);
        delta=Math.max(delta,Math.abs(gap-p.gripDistance));
        for(let k=0;k<2;k++){
          const error=Math.abs(left.hand[k]-Math.round(right.hand[k]+p.blade[k]*p.gripDistance));
          max=Math.max(max,error);
          assert.ok(error<=1,[id,dir,action,frame,error].join(' '));
        }
      }
    }
  }
}
assert.ok(delta<.001);
console.log({frames,joined,max,delta});
