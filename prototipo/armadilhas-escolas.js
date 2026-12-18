// Dispositivo de chão. O sorteio pertence exclusivamente à criação do andar.
// Temporizadores consomem somente passos da sala ativa, inclusive após salvar.
(function(){
'use strict';
const types={
 spikes:{name:'Espinhos',wind:.65,rx:24,ry:17,element:'physical',base:8},
 stakes:{name:'Estacas',wind:.8,rx:64,ry:16,element:'physical',base:11},
 blast:{name:'Carga explosiva',wind:1.15,rx:59,ry:59,element:'fire',base:14},
 acid:{name:'Ampola de ácido',wind:.9,rx:47,ry:35,element:'poison',base:4},
 stone:{name:'Pedra viva',wind:1,rx:27,ry:20}
};
function install(f,a,makeEnemy){
 const p=f.terrain?.mine?.encounter?.trap;
 if(!p||!f.trap||p.device)return;
 let seed=2166136261;
 for(const ch of [a.world,a.run,f.depth,'trap-v1'].join('|'))seed=Math.imul(seed^ch.charCodeAt(0),16777619)>>>0;
 const kind=f.depth<4?'spikes':Object.keys(types)[seed%5];
 const d=p.device={kind};
 if(kind==='stone'){
   const type=f.depth<28?'enemy_stone_rat':f.depth<60?'enemy_cracked_golem_shard':'enemy_stone_burrower';
   d.sleeper=makeEnemy(type,a.run+'-'+f.depth+'-stone',p.x,p.y,f.depth);
 }
}
function view(p,armed,revealed){
 const d=p.device,t=types[d?.kind];
 if(!t)return {...p,armed,revealed};
 const warning=d.phase==='warning',active=d.phase==='active';
 return {x:p.x,y:p.y,armed,revealed,kind:d.kind,name:t.name,rx:t.rx,ry:t.ry,warning,active,
   progress:active?Math.max(0,Math.min(1,1-d.left/(d.kind==='blast'?.78:d.kind==='acid'?.8:.35))):0,
   fraction:warning?Math.max(0,Math.min(1,1-d.left/t.wind)):0};
}
function trigger(p,clock){
 const d=p.device,t=types[d.kind];
 d.phase='warning';d.left=t.wind;d.last=clock;
 return t.name+' · '+(d.kind==='stone'?'A pedra está despertando!':'Saia da área!');
}
function awaken(s,f,p,grid,sight){
 const e=p.device.sleeper;
 if(!e||f.enemies.some(o=>o.id===e.id))return true;
 for(const r of [0,28,42,56])for(let i=0;i<(r?12:1);i++){
   const angle=i*Math.PI/6;
   e.x=p.x+r*Math.cos(angle)/(1536*grid.escala);
   e.y=p.y+r*Math.sin(angle)/(1024*grid.escala);
   if(!grid.clear(e.x,e.y,f.nodes)||!sight(s,p,e)||!grid.separado(s,e,3)||
      f.enemies.some(o=>o.hp>0&&!o.sealed&&!grid.separado(o,e,2)))continue;
   e.next=s.adv.clock+.9;
   f.enemies.push(e);
   return true;
 }
 e.x=p.x;e.y=p.y;
 return false;
}
function tick(s,f,grid,sight,suffer,visual){
 const a=s.adv,p=f.terrain?.mine?.encounter?.trap,d=p?.device;
 if(!d?.phase||a.dead||a.festivalMatch)return;
 const t=types[d.kind];
 const dt=Math.max(0,Math.min(a.step,a.clock-d.last));
 d.last=a.clock;
 d.left-=dt;
 if(d.left>1e-8)return;
 if(d.phase==='active'&&d.kind!=='acid'){delete p.device;return}
 if(d.kind==='stone'){
   if(awaken(s,f,p,grid,sight))delete p.device;
   else d.left=.25;
   return;
 }
 d.phase='active';
 const dx=(s.x-p.x)*1536*grid.escala/t.rx,dy=(s.y-p.y)*1024*grid.escala/t.ry;
 if(dx*dx+dy*dy<=1&&sight(s,p,s)){
   const amount=t.base+Math.floor((f.depth-1)/(d.kind==='acid'?30:10));
   const damage=suffer(s,amount,t.element);
   visual(s,damage?'impact':'deflect',p,s,{art:'trap',element:t.element,amount:damage});
 }
 if(d.kind==='acid'){
   d.pulses=(d.pulses||0)+1;
   if(d.pulses===5)delete p.device;
   else d.left=.8;
 }else d.left=d.kind==='blast'?.78:.35;
}
const api={types,install,view,trigger,tick};
globalThis.ArmadilhasEscolas=api;
if(typeof module!=='undefined')module.exports=api;
})();
