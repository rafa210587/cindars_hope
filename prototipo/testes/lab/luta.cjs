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
 return golpe||piso.shots?.find(p=>dist(s,p)<13+p.speed*dt);
}
module.exports=function lutar(s,e,log,build,rel){
 const a=s.adv,piso=a.visited[a.run+'-'+a.floor],act=k=>A.act(s,'av:'+k);
 if(e.hp<=0)return true;
 const mago=build.ramo==='M', arco=build.ramo==='D', longe=mago||arco;
 if(e.sealed||!aproximar(s,e,piso,longe&&!e.type.endsWith('_thrall')))return false;
 const servo=e.type.endsWith('_thrall')&&V.actions(s,'battle').some(x=>x.id==='v:battle:mercy');
 const skills=build.slots.filter(id=>G.rank(a,id)).slice(0,4).map(id=>G.catalog[id]);
 if(mago&&a.spell!=='arcane_projectile')act('spell:arcane_projectile');
 const contar=id=>rel.habilidades[id]=(rel.habilidades[id]||0)+1;
 for(const [i,d] of skills.entries())if(a.slots[i]!==d.action)act('equipSkill:'+i+':'+d.action);
 act('target:'+e.id);
 const vida=A.limits(s).hp;
 for(let i=0;i<(e.boss?3000:500)&&e.hp>0&&!a.dead;i++){
  if(servo&&e.hp<=e.maxHp*.5){
   const msg=V.act(s,'v:battle:mercy');
   if(e.freed){log(msg);return true}
  }
  if(pack.pendingUse(s)){A.tick(s,dt);continue}
  if(s.hp<vida*build.recuar||!a.durability[a.right]||arco&&!s.bag.item_ammo_arrow_wood)break;
  if(a.pendingSpell){A.tick(s,dt);continue;}
  const perigo=ameaca(s,piso);
  if(perigo&&s.energy>=1){
   if(build.comportamento?.hesitar(a.floor,e.type)){A.tick(s,dt);continue}
   mirar(s,perigo);
   if(a.guardRearmAt>a.clock&&s.energy>=A.dodgeCost(s)&&!(a.cooldowns.dodge>a.clock)&&!(a.rootUntil>a.clock))act('dodge');
   else act('block');
   A.tick(s,dt);
   if(A.guardActive(s))A.endGuard(s);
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
    (!arco||d.id!=='D01'||!(e.markedUntil>a.clock))&&act('slot:'+j)===d.name&&contar(d.id));
   if(!used&&mago&&!servo&&s.mana>=10&&!(a.cooldowns[a.spell]>a.clock)){
     act('magic');if(a.pendingSpell)contar(a.spell);
   }
   if(!used&&!a.pendingSpell&&!(a.cooldowns.weapon>a.clock)){
    const combo=A.comboInfo(s);
    act(!longe&&!servo&&combo?.keys[combo.step]==='Q'?'heavy':'light');
   }
  }
  A.tick(s,dt);
 }
 return e.hp<=0;
};
