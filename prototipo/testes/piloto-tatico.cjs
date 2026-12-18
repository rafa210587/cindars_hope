'use strict';
const {role}=require('../apoio-hostil'),P=require('../piso-caverna');
const {width:W,height:H}=P;
const gap=(a,b)=>Math.hypot((a.x-b.x)*W,(a.y-b.y)*H);
function urgent(s,e,d){
 const q=e.pending,t=s.adv.clock;
 if(!q||q.aid||q.cancelled||q.at<t||q.at-t>.31||q.form===4||q.form===10)return false;
 if(q.areas)return q.areas.some(o=>gap(s,o)<=o.radiusPx+6);
 if(q.radiusPx)return gap(s,q)<=q.radiusPx+6;
 if(q.sweepPx||q.conePx)return d<=(q.sweepPx||q.conePx)+6;
 if(q.beamWidth||q.chargeWidth){
   const x=(q.x-e.x)*W,y=(q.y-e.y)*H,dx=(s.x-e.x)*W,dy=(s.y-e.y)*H;
   return x*dx+y*dy>=0&&Math.abs(x*dy-y*dx)<((q.beamWidth||q.chargeWidth)+8)*Math.hypot(x,y);
 }
 return d<62||q.form===3&&gap(s,q)<45;
}
function plan(s,f,ranged,visible){
 const t=s.adv.clock;
 let target,distance=300,best=Infinity,danger,cast;
 for(const e of f.enemies){
   if(e.hp<=0||e.sealed||e.hidden||e.illusion)continue;
   const d=gap(s,e);
   if(d>=300||!visible(s,s,e))continue;
   if(urgent(s,e,d)&&(!danger||e.pending.at<danger.pending.at))danger=e;
   const q=e.pending;
   const magic=q&&!e.boss&&q.at-t>.22&&(q.aid||q.form===2||q.form===3||q.form===10||q.id==='doomVerse');
   const reach=ranged?205:98;
   const priority=d<=reach?(magic?105:0)+(role[e.type]==='heal'?82:role[e.type]==='raise'?48:0):0;
   const score=d-priority-(s.adv.target===e.id?8:0);
   if(score<best){target=e;distance=d;best=score;cast=magic?q:null}
 }
 for(const shot of f.shots||[]){
   const dx=(s.x-shot.x)*W,dy=(s.y-shot.y)*H,along=dx*shot.dx+dy*shot.dy;
   if(along>=0&&along<=Math.min(shot.left,shot.speed*.28)&&Math.abs(dx*shot.dy-dy*shot.dx)<16){danger=shot;break}
 }
 return {target,distance,danger,cast,healer:role[target?.type]==='heal'};
}
function escape(s,f,e,goal){
 const dx=(s.x-e.x)*W,dy=(s.y-e.y)*H;
 let best=-Infinity,dir=-1;
 for(let i=0;i<8;i++){
   const ux=Math.cos(i*Math.PI/4),uy=Math.sin(i*Math.PI/4);
   const point=d=>({x:s.x+ux*d/W,y:s.y+uy*d/H});
   if(![18,36,54].every(d=>{const p=point(d);return P.clear(p.x,p.y,f.nodes)}))continue;
   const score=gap(s,goal)-gap(point(54),goal)+Math.abs(ux*dy-uy*dx)*38/(Math.hypot(dx,dy)||1);
   if(score>best){best=score;dir=i}
 }
 return dir;
}
module.exports={plan,escape,urgent};
