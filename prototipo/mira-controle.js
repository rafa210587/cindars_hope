// Vetores de tela normalizados pelo controle ou arrasto. Só a soltura confirma a ação.
(()=>{
'use strict';
const A=globalThis.Aventura||require('./aventura');
const G=globalThis.Grimorio||require('./grimorio');
const scale=(globalThis.PisoCaverna||require('./piso-caverna')).escala;
const W=1536*scale,H=1024*scale;
const memory=new WeakMap();
const compass=['right','downright','down','downleft','left','upleft','up','upright'];
const sector=(x,y)=>(Math.round(Math.atan2(y,x)*4/Math.PI)+8)%8;
const length=(s,p)=>Math.hypot((p.x-s.x)*W,(p.y-s.y)*H);
const axis=(s,p)=>({x:(p.x-s.x)*W,y:(p.y-s.y)*H});
const playing=s=>s?.scene==='cave'&&s.adv&&!s.adv.dead;
const localized=(pt,en)=>globalThis.Idioma?.escolher(pt,en)||pt;
function reset(s){
 const m=memory.get(s);
 if(m?.chosen&&s.adv?.target===m.chosen)s.adv.target=null;
 memory.delete(s);
}
function session(s){
 let m=memory.get(s);
 if(m&&(m.run!==s.adv.run||m.floor!==s.adv.floor||m.arena!==s.adv.festivalMatch?.arena)){reset(s);m=null;}
 if(!m){
  m={run:s.adv.run,floor:s.adv.floor,arena:s.adv.festivalMatch?.arena};
  memory.set(s,m);
 }
 return m;
}
function active(s){return !!(playing(s)&&session(s).held);}
function cancel(s){const m=memory.get(s);if(m)m.held=null;}
function enemies(s,view){
 return view?.enemies||A.aimable(s);
}
function visible(s,e,range){
 return e&&e.hp>0&&!e.neutral&&!e.sealed&&!e.hidden&&!e.reassembleAt&&length(s,e)<=range&&A.sight(s,s,e);
}
function nearest(s,range,dir,view,minCos=.55){
 let best=null,score=Infinity;
 for(const e of enemies(s,view)){
  if(!visible(s,e,range))continue;
  const dist=length(s,e),v=axis(s,e);
  const cos=dir?(v.x*dir.x+v.y*dir.y)/((dist||1)*Math.hypot(dir.x,dir.y)):1;
  if(cos<minCos)continue;
  const cost=dist/range+2*(1-cos);
  if(cost<score){best=e;score=cost;}
 }
 return best;
}
function select(s,m,e){
 m.chosen=e?.id||null;
 s.adv.target=m.chosen;
}
function locked(s,m,view){
 if(!m.locked)return null;
 const e=enemies(s,view).find(e=>e.id===m.chosen);
 if(!visible(s,e,320)||s.adv.target!==m.chosen){
  m.locked=false;
  if(s.adv.target===m.chosen)select(s,m,null);
  return null;
 }
 return e;
}
function lock(s){
 if(!playing(s))return false;
 const m=session(s);
 if(locked(s,m)){select(s,m,null);m.locked=false;return false;}
 const e=nearest(s,320,m.stick)||nearest(s,320);
 select(s,m,e);m.locked=!!e;return m.locked;
}
function vector(x,y){
 const len=Math.hypot(x,y);
 if(!Number.isFinite(len)||len<.08)return null;
 return {x:x/Math.max(1,len),y:y/Math.max(1,len)};
}
function stick(s,x,y,assist=true){
 if(!playing(s)){reset(s);return;}
 const m=session(s),prev=m.stick;
 m.mouse=null;m.cursor=false;
 m.stick=vector(x,y);
 if(!m.stick)return;
 if(m.held){m.held.dir=m.stick;return;}
 if(prev&&sector(x,y)===sector(prev.x,prev.y))return;
 const enemy=(assist||m.locked)&&nearest(s,320,m.stick);
 if(enemy||!m.locked)select(s,m,enemy);
}
function mouse(s,point){
 if(!playing(s))return;
 const m=session(s);
 m.cursor=!!point;
 if(!point){m.mouse=null;return;}
 const v=axis(s,point),len=Math.hypot(v.x,v.y);
 m.mouse=len>10?{x:v.x/len,y:v.y/len}:null;
}
function vetor(s){
 if(!playing(s)||!memory.has(s))return null;
 const m=session(s);
 if(m.locked||m.held)return null;
 const v=m.mouse||m.stick;
 if(!v)return null;
 const len=Math.hypot(v.x,v.y);
 return {x:v.x/len,y:v.y/len};
}
function begin(s,slot,assist=true){
 if(!playing(s))return false;
 const d=G.actions[s.adv.slots[slot]];
 if(!d)return false;
 const m=session(s);
 const rank=G.rank(s.adv,d.id);
 if(!rank)return false;
 m.held={slot,d,assist,dir:m.stick,profile:A.grimProfile(s,d.id,rank)};
 return true;
}
function move(s,x,y){
 if(active(s))session(s).held.dir=vector(x,y);
}
function pointAt(s,point){
 if(!point||!active(s))return;
 const v=axis(s,point),range=G.aimRange(session(s).held.d);
 move(s,v.x/range,v.y/range);
}
// Use o raio disponível na direção do gesto, inclusive nas bordas e no modo canhoto.
function drag(x,y,dx,dy,width,height){
 const len=Math.hypot(dx,dy);
 if(len<4)return [0,0];
 const spaceX=dx>0?width-x:x,spaceY=dy>0?height-y:y;
 const radius=Math.max(4,Math.min(72,dx?(spaceX-6)*len/Math.abs(dx):Infinity,dy?(spaceY-6)*len/Math.abs(dy):Infinity));
 return [dx/radius,dy/radius];
}
function fallback(s){
 const i=Math.max(0,compass.indexOf(s.adv.heading)),angle=i*Math.PI/4;
 return {x:Math.cos(angle),y:Math.sin(angle)};
}
function aim(s,m,view){
 const {d,dir,assist}=m.held,range=G.aimRange(d);
 const self=G.self.has(d.id)||d.id==='M16';
 let e=null;
 if(dir&&assist&&Math.hypot(dir.x,dir.y)>=.95&&['M01','M03','M05','M10','M21','N1','N3','N5'].includes(d.id)){
  e=nearest(s,range,dir,view,.96);
 }
 if(!dir&&!self){
  const target=locked(s,m,view);
  if(target&&length(s,target)<=range)e=target;
  if(!e&&assist){
   const marked=enemies(s,view).find(o=>o.id===s.adv.target);
   e=visible(s,marked,range)?marked:nearest(s,range,null,view);
  }
 }
 const v=dir||(e?axis(s,e):fallback(s)),direction=compass[sector(v.x,v.y)];
 const step=G.steps[d.id];
 if(self&&!step)return {point:s,direction,valid:true};
 if(e)return {point:e,direction,valid:true};
 let point;
 if(self){
  const angle=sector(v.x,v.y)*Math.PI/4;
  const axis={x:Math.cos(angle),y:Math.sin(angle)};
  point=A.aimLanding(s,axis,step);
 }else point={x:s.x+v.x*range/W,y:s.y+v.y*range/H};
 const valid=point.x>=0&&point.x<=1&&point.y>=0&&point.y<=1&&length(s,point)>0&&A.sight(s,s,point);
 return {point,direction,valid};
}
function lockHeading(s,view){
 if(!playing(s)||!memory.get(s)?.locked)return null;
 const e=locked(s,session(s),view);
 if(!e)return null;
 const v=axis(s,e);
 return compass[sector(v.x,v.y)];
}
function heading(s){
 if(!playing(s))return null;
 const m=memory.get(s);
 if(!m)return null;
 if(m.held)return aim(s,m).direction;
 const e=locked(s,m),dir=e?axis(s,e):m.mouse||m.stick;
 return dir?compass[sector(dir.x,dir.y)]:null;
}
function release(s,run,assist){
 if(!active(s)){cancel(s);return '';}
 const m=session(s),h=m.held;
 try{
  if(s.adv.slots[h.slot]!==h.d.action)return '';
  if(assist!==undefined)h.assist=assist;
  const {point,direction,valid}=aim(s,m);
  if(!valid)return localized('Mira fora do alcance ou obstruída.','Out of range or obstructed.');
  s.adv.heading=direction;
  G.withAim(s,h.d,point,()=>run('av:slot:'+h.slot));
  return '';
 }finally{cancel(s);}
}
function ring(ctx,r){
 ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();ctx.stroke();
}
function draw(ctx,s,w,h,view){
 const m=memory.get(s);
 if(!m)return;
 if(!playing(s)){reset(s);return;}
 if(m!==session(s))return;
 const enemy=locked(s,m,view);
 if(!enemy&&!m.held&&!m.stick&&!m.mouse)return;
 ctx.save();
 ctx.scale(w/W,h/H);
 ctx.lineWidth=2;
 if(enemy){
  ctx.save();ctx.translate(enemy.x*W,enemy.y*H);
  ctx.strokeStyle='#ffd875';ctx.fillStyle='#feba381a';
  ctx.beginPath();ctx.ellipse(0,0,19,10,0,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.fillStyle='#ffd875';ctx.strokeStyle='#311b0f';
  ctx.beginPath();ctx.moveTo(-7,-53);ctx.lineTo(7,-53);ctx.lineTo(0,-45);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.restore();
 }
 if(!m.held){
  if(!enemy&&(m.mouse||m.stick)){
   const v=m.mouse||m.stick,angle=Math.atan2(v.y,v.x);
   ctx.translate(s.x*W,s.y*H);ctx.rotate(angle);
   ctx.strokeStyle='#ffde96';ctx.beginPath();ctx.moveTo(27,-5);ctx.lineTo(34,0);ctx.lineTo(27,5);ctx.stroke();
  }
  ctx.restore();return;
 }
 const {point,valid}=aim(s,m,view),{d,profile}=m.held;
 const dir=axis(s,point);
 ctx.translate(s.x*W,s.y*H);
 ctx.strokeStyle=valid?'#93f5df':'#ff7b66';ctx.fillStyle=valid?'#33ddbc32':'#eb44332e';
 if(G.forward[d.id]){
  ctx.rotate(Math.atan2(dir.y,dir.x));
  const end=G.forwardRange,r0=G.halfWidth(d.id,0,profile),r1=G.halfWidth(d.id,end,profile);
  ctx.beginPath();ctx.moveTo(0,-r0);ctx.lineTo(end,-r1);ctx.lineTo(end,r1);ctx.lineTo(0,r0);
  ctx.closePath();ctx.fill();ctx.stroke();
 }else{
  ctx.setLineDash([5,4]);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(dir.x,dir.y);ctx.stroke();ctx.setLineDash([]);
  ctx.translate(dir.x,dir.y);
  if(d.id==='M23'&&profile.areaBonus){
   ctx.beginPath();ctx.ellipse(0,0,profile.normalRadius,profile.radius,Math.atan2(dir.y,dir.x),0,Math.PI*2);ctx.fill();ctx.stroke();
  }else if(G.areas.has(d.id))ring(ctx,profile.radius);
  if(G.showers.has(d.id)){ctx.setLineDash([4,5]);ring(ctx,G.firstImpactRadius);ctx.setLineDash([]);}
  ring(ctx,8);
  ctx.beginPath();
  for(let i=0;i<4;i++){ctx.moveTo(8,0);ctx.lineTo(14,0);ctx.rotate(Math.PI/2);}
  ctx.stroke();
 }
 ctx.restore();
}
const api={begin,move,pointAt,drag,release,cancel,reset,active,stick,mouse,vetor,usaMouse:s=>playing(s)&&session(s).cursor,lock,lockHeading,heading,draw};
globalThis.MiraControle=api;
if(typeof module!=='undefined')module.exports=api;
})();
