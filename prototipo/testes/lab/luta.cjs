'use strict';
const A=require('../../aventura'),V=require('../../aldeia'),G=require('../../grimorio');
const P=require('../../piso-caverna'),pack=require('../../mochila');
const dirs=['right','downright','down','downleft','left','upleft','up','upright'];
const dist=(p,q)=>Math.hypot((p.x-q.x)*P.width,(p.y-q.y)*P.height);
function mirar(s,e){
 const ang=Math.atan2((e.y-s.y)*P.height,(e.x-s.x)*P.width);
 s.adv.heading=dirs[(Math.round(ang*4/Math.PI)+8)%8];
}
// Abrevia apenas a aproximação. Na luta, usa o deslocamento com colisão do piso.
function aproximar(s,e,piso,longe){
 for(const r of longe?[145,115,85,64,45,32]:[30,36,42,50,64]){
  let perto;
  for(let i=0;i<16;i++){
   const p={x:e.x+r*Math.cos(i*Math.PI/8)/P.width,y:e.y+r*Math.sin(i*Math.PI/8)/P.height};
   if(P.clear(p.x,p.y,piso.nodes)&&A.sight(s,p,e)&&piso.enemies.every(o=>!o.hp||o.sealed||P.separado(p,o))&&
      (!perto||dist(s,p)<dist(s,perto)))perto=p;
  }
  if(perto){Object.assign(s,perto);return true}
 }
 return false;
}
const dt=.1;
function ameaca(s,piso){
 const golpe=piso.enemies.find(o=>o.hp>0&&!o.sealed&&o.pending?.at<=s.adv.clock+dt);
 return golpe||piso.shots?.find(p=>{
  // Só defender projéteis cuja trajetória cruza o herói neste passo.
  const x=(s.x-p.x)*P.width,y=(s.y-p.y)*P.height;
  const t=Math.max(0,Math.min(p.left,p.speed*dt,x*p.dx+y*p.dy));
  return Math.hypot(x-t*p.dx,y-t*p.dy)<13&&A.sight(s,p,{x:p.x+t*p.dx/P.width,y:p.y+t*p.dy/P.height});
 });
}
module.exports=function lutar(s,e,log,build,rel){
 const a=s.adv,piso=a.visited[a.run+'-'+a.floor],act=k=>A.act(s,'av:'+k);
 if(e.hp<=0)return true;
 const mago=build.ramo==='M', arco=build.ramo==='D', longe=mago||arco;
 const m=rel.diagnostico??={guardas:0,passosGuarda:0,esquivas:0,passosSemVigor:0,
  d03ComAbertura:0,motivos:{},zerado:{},tempoComEspera:0};
 let espera=0;
 function recuo(motivo){
  m.motivos[motivo]=(m.motivos[motivo]||0)+1;
  if(!a.dead&&s.energy===0)m.zerado[motivo]=(m.zerado[motivo]||0)+1;
  if(motivo==='tempo'&&espera>0)m.tempoComEspera++;
  return false;
 }
 if(e.sealed||!aproximar(s,e,piso,longe&&!e.type.endsWith('_thrall')))return recuo('acesso');
 const servo=e.type.endsWith('_thrall')&&V.actions(s,'battle').some(x=>x.id==='v:battle:mercy');
 const skills=build.slots.filter(id=>G.rank(a,id)).slice(0,4).map(id=>G.catalog[id]);
 if(mago&&a.spell!=='arcane_projectile')act('spell:arcane_projectile');
 function usarTecnica(j,d){
   if(build.criterio&&d.id===build.mobilidade&&longe){
     // Recuar só quando a presa fecha a distância e existe uma rota de fuga.
     const gap=dist(s,e);
     if(gap>65||gap<1||mago&&s.mana<24)return false;
     const k=(mago?90:46)/gap;
     const destino={x:s.x+(s.x-e.x)*k,y:s.y+(s.y-e.y)*k};
     if(!P.clear(destino.x,destino.y,piso.nodes)||!A.sight(s,s,destino))return false;
   }
   if(d.id!==build.mobilidade||d.id!=='M16')return act('slot:'+j)===d.name;
   const heading=a.heading;
   a.heading=dirs[(dirs.indexOf(heading)+4)%8];
   try{return act('slot:'+j)===d.name;}finally{a.heading=heading;}
 }
 const contar=id=>{
  if(id==='D03'&&(e.postureStun>a.clock||e.recoverUntil>a.clock))m.d03ComAbertura++;
  return rel.habilidades[id]=(rel.habilidades[id]||0)+1;
 };
 for(const [i,d] of skills.entries())if(a.slots[i]!==d.action)act('equipSkill:'+i+':'+d.action);
 act('target:'+e.id);
 const vida=A.limits(s).hp;
 let motivo='tempo';
 try{
 for(let i=0;i<(e.boss?3000:500)&&e.hp>0&&!a.dead;i++){
  const perigo=ameaca(s,piso);
  if(A.guardActive(s)&&!perigo)A.endGuard(s);
  if(servo&&e.hp<=e.maxHp*.5){
   const msg=V.act(s,'v:battle:mercy');
   if(e.freed){log(msg);return true}
  }
  if(pack.pendingUse(s)){A.tick(s,dt);continue}
  if(s.hp<vida*build.recuar){motivo='vida';break}
  if(!a.durability[a.right]){motivo='arma';break}
  if(arco&&!s.bag.item_ammo_arrow_wood){motivo='flechas';break}
  if(a.pendingSpell){A.tick(s,dt);continue;}
  if(perigo&&(A.guardActive(s)||s.energy>=1)){
   const mantendo=A.guardActive(s);
   if(!mantendo&&build.comportamento?.hesitar(a.floor,e.type)){A.tick(s,dt);continue}
   mirar(s,perigo);
   if(!mantendo){
    // Uma flecha já cobrada pode ser interrompida antes de sair do arco.
    const pendentes=arco&&A.effects(s).filter(ev=>ev.actor==='player'&&ev.kind==='light'&&!ev.done);
    if(a.guardRearmAt>a.clock&&s.energy>=A.dodgeCost(s)&&!(a.cooldowns.dodge>a.clock)&&!(a.rootUntil>a.clock)){
     act('dodge');if(a.cooldowns.dodge>a.clock)m.esquivas++;
    }else{
     act('block');if(A.holdGuard(s))m.guardas++;
    }
    if(arco)m.canceladosPorDefesa=(m.canceladosPorDefesa||0)+pendentes.filter(ev=>ev.cancelled).length;
   }
   if(A.guardActive(s))m.passosGuarda++;
   A.tick(s,dt);
   continue;
  }
  if(s.hp<vida*build.pocao){
   const dose=['item_consumable_potion_hp_medium','item_consumable_potion_hp_small'].find(id=>s.bag[id]&&!pack.useInfo(s,id).blocked);
   if(dose){pack.act(s,'pack:food:'+dose);if(pack.pendingUse(s))rel.pocoes++;A.tick(s,dt);continue}
  }
  mirar(s,e);
  if(longe&&!servo&&dist(s,e)<85&&!(a.rootUntil>a.clock)&&a.cooldowns.weapon>a.clock){
    const k=9*A.speed(s)/Math.max(1,dist(s,e));
    const p={x:s.x+(s.x-e.x)*k,y:s.y+(s.y-e.y)*k};
    if(A.sight(s,p,e))P.move(s,p.x,p.y,piso.nodes,piso.enemies.filter(o=>o.hp>0&&!o.sealed));
  }
  if(!A.weaponTargetInReach(s,e.id)&&!(mago&&dist(s,e)<160&&A.sight(s,s,e)&&s.mana>=10)){
   if(!(a.rootUntil>a.clock)){
    const k=Math.min(1,12*A.speed(s)/Math.max(1,dist(s,e)));
    P.move(s,s.x+(e.x-s.x)*k,s.y+(e.y-s.y)*k,piso.nodes,piso.enemies.filter(o=>o.hp>0&&!o.sealed));
   }
  }else if((s.energy<25||mago&&s.mana<12)&&!(a.cooldowns.breathe>a.clock))act('breathe');
  else if(s.energy>=14){
   const used=!servo&&s.energy>28&&!(a.grimReady>a.clock)&&skills.some((d,j)=>
    a.slots[j]===d.action&&!(a.cooldowns[d.action]>a.clock)&&(!mago||d.id!=='M06'||a.barrier<5)&&
    (!arco||d.id!=='D01'||!(e.markedUntil>a.clock))&&usarTecnica(j,d)&&contar(d.id));
   if(!used&&mago&&!servo&&s.mana>=10&&!(a.cooldowns[a.spell]>a.clock)){
     act('magic');if(a.pendingSpell)contar(a.spell);
   }
   if(!used&&!a.pendingSpell&&!(a.cooldowns.weapon>a.clock)){
    const combo=A.comboInfo(s);
    act(!longe&&!servo&&combo?.keys[combo.step]==='Q'?'heavy':'light');
   }
  }else{espera++;m.passosSemVigor++}
  A.tick(s,dt);
 }
 return a.dead?recuo('morte'):e.hp<=0||recuo(motivo);
 }finally{if(a.dead||A.guardActive(s))A.endGuard(s)}
};
