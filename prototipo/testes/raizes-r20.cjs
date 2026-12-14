'use strict';
const fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r20/raizes');
const source=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r18/partida-final.json');
function prepare(E,A,P,raw,mode){
  const s=E.carregar('teste',{getItem:()=>raw}),a=s.adv;
  a.floor=1;s.scene='cave';const f=a.visited[a.run+'-1'];
  const type='enemy_blackroot_sprout',e=f.enemies.find(x=>x.type===type&&x.hp>0);
  const p=[-1,1].map(sign=>({x:e.x+sign*19/3072,y:e.y})).find(p=>P.clear(p.x,p.y,f.nodes)&&A.sight(s,p,e));
  if(!p)throw Error('Sem contato livre');
  Object.assign(s,p,{energy:90,hp:100});Object.assign(a,{target:e.id,heading:e.x>s.x?'right':'left',grace:0,conflict:null,barrier:0,dot:null});
  delete a.spellBarrier;delete a.chillUntil;delete a.stableUntil;
  for(const other of f.enemies)if(other!==e)other.sealed=true;
  e.uses=1;e.next=a.clock;e.pending=null;f.trap=false;f.shots=[];
  if(mode==='anel')a.worn.ring='item_acc_ring_rootguard';
  else if(a.worn.ring==='item_acc_ring_rootguard')delete a.worn.ring;
  A.tick(s,.025);
  if(e.pending?.id!=='action_blackroot_sprout_special')throw Error('Preparação inesperada '+e.pending?.id);
  return {s,a,e,f};
}
function measure(E,A,P,raw,mode){
  const {s,a,e}=prepare(E,A,P,raw,mode),at=e.pending.at,start=a.clock,base=A.speed(s);
  for(let i=0;e.pending&&i<100;i++){
    if(mode==='esquiva'&&at-a.clock<.15&&!(a.cooldowns.dodge>a.clock))A.act(s,'av:dodge');
    A.tick(s,.025);
  }
  const impact=A.effects(s).findLast(ev=>ev.target==='player'&&ev.art==='action_blackroot_sprout_special'&&['impact','deflect'].includes(ev.kind));
  const speed=A.speed(s)/base,after=s.hp,before={x:s.x,y:s.y};
  const defense=A.act(s,'av:block');A.endGuard(s);
  const energy=s.energy,dodge=A.act(s,'av:dodge');
  return {mode,source:e.type,floor:a.floor,attack:e.uses,hp:after,tell:+(at-start).toFixed(3),
    damage:impact?.amount||0,speed,rootLeft:+Math.max(0,(a.rootUntil||0)-a.clock).toFixed(2),
    defense,dodge,cost:energy-s.energy,distance:Math.round(Math.hypot((s.x-before.x)*3072,(s.y-before.y)*2048))};
}
const read=()=>fs.readFileSync(source,'utf8');
if(require.main===module){
  const E=require('../estado'),A=require('../aventura'),P=require('../piso-caverna');require('../aldeia');require('../mochila');
  const runs=['normal','anel','esquiva'].map(mode=>measure(E,A,P,read(),mode));
  fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,process.argv[2]+'.json'),JSON.stringify(runs,null,2));console.table(runs);
}
module.exports={prepare,measure,dir,read};
