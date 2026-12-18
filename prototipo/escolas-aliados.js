// A seleção avalia as condições antes de cobrar recarga, munição ou suprimentos.
// Estado por aliado no save para que trocar de parceiro não renove a mochila.
(function(){
'use strict';
const heals=new Set(['M15','S05','S13','S16','S18','S21']);
const guards=new Set(['M06','C03','C23','S10','O16']);
const counter=new Set(['A1','A3','J2','L1']);
const summons=new Set(['J1','J2','J3','N4']);
const disengage=new Set(['S06','S11','M16','S23']);
const charged=new Set(['O01','O03','O05','O06','O18','O20','O21','S03','S05','S10']);
const supplyCost=id=>['O18','O20','O21'].includes(id)?2:Number(charged.has(id));
const ranged=id=>/^weapon_(bow|crossbow)_/.test(id);
const caster=id=>/^weapon_(staff|wand)_/.test(id);
const explicitAim=new Set(['C05','C13','S23','E1']);
function state(a,key){
 const records=a.allyTactics??={};
 let r=records[key];
 if(!r||r.run!==a.run||r.floor!==a.floor){
   r=records[key]={run:a.run,floor:a.floor,ready:r?.ready||0,last:{},arrows:12,charges:6};
 }
 if(a.clock-r.contact>8){r.arrows=12;r.charges=6;}
 r.contact=a.clock;
 return r;
}
function respond(s,kit,catalog){
 const a=s.adv;
 for(const pair of [kit,kit.previous]){
   if(!pair)continue;
   const skill=catalog[pair.finish];
   if(skill&&a.slots.includes(skill.action)&&s.mana>=skill.mana&&s.energy>=skill.energy&&
      !(a.cooldowns[skill.action]>a.clock+3.5))return pair.start;
 }
}
function choose(s,m,e,api,kit,list,catalog){
 const a=s.adv,now=a.clock,r=state(a,m.key);
 if(now<r.ready||!(e?.hp>0)||!api.sight(s,m,e))return null;
 const mode=a.allyMode||'pair',opening=respond(s,kit,catalog);
 const gap=api.distance(m,e),hp=s.hp/api.limits(s).hp,area=api.foes(s).filter(x=>api.distance(x,e)<60).length;
 const floor=a.visited?.[a.run+'-'+a.floor];
 const danger=!!(e.pending||floor?.shots?.length||hp<.5);
 const cleanse=!!a.dot;
 const holds=(a.grimCasts||[]).some(q=>!q.ally&&['M11','M18','M24','D10'].includes(q.id));
 const missing=[];
 let best=null;
 for(const id of list){
   const d=catalog[id];
   if(!d?.fx||d.ultimate)continue;
   if(r.last[id]+d.cd>now){missing.push('recarga');continue;}
   if(r.charges<supplyCost(id)){missing.push('suprimentos');continue;}
   if(d.k===1&&d.damage&&!r.arrows){missing.push('flechas');continue;}
   if(gap>(d.k===0?85:218)){missing.push('alcance');continue;}
   if(id==='N1'&&gap>40){missing.push('alcance');continue;}
   const main=m.gear.id;
   let weapon=main;
   if(d.k===1&&d.damage&&!ranged(main))weapon=kit.secondary;
   if(d.k===0&&(d.damage||id==='L1')&&(ranged(main)||caster(main)))weapon=kit.secondary;
   if(!weapon||d.k===1&&d.damage&&!ranged(weapon)||d.k===0&&(ranged(weapon)||caster(weapon))||
      id==='P1'&&!/^weapon_(hammer|axe|greatsword)_/.test(weapon)||
      id[0]==='L'&&!/^weapon_(dagger|sword)_/.test(weapon)){missing.push('arma');continue;}
   if(['N2','N4'].includes(id)&&!(a.rites?.echoes?.[m.key]>0)){missing.push('ecos');continue;}
   if(summons.has(id)&&a.rites?.summons?.[m.key]?.until>now)continue;
   if(id==='S18'&&(hp>=.3||r.breath))continue;
   if(guards.has(id)&&a.barrier>0)continue;
   if(heals.has(id)&&hp>=(kit.healBelow??1)&&!(cleanse&&['S05','S13'].includes(id)))continue;
   if(['O01','O06','O10'].includes(id)&&!(a.right&&a.durability[a.right]<=api.durabilityMax(a,a.right)*.75))continue;
   if(['S01','S15'].includes(id)&&a.revealUntil>now)continue;
   if(disengage.has(id)&&gap>100&&hp>.6)continue;
   if(explicitAim.has(id)&&holds)continue;
   if(id==='D01'&&e.markedUntil>now)continue;
   const support=guards.has(id)||counter.has(id)||id==='A2'||id==='A4';
   const emergency=heals.has(id)&&hp<.35||cleanse&&['S05','S13'].includes(id);
   // Não repita a mesma abertura a cada turno se o herói ainda não respondeu.
   const prep=id===opening&&!(r.last[id]+8>now);
   let score=emergency?120:prep&&mode==='pair'?100:0;
   if(support&&danger)score+=mode==='protect'?68:30;
   if(heals.has(id)&&hp<.8)score+=mode==='protect'?65:25;
   if(d.damage)score+=(mode==='attack'?32:12)+(d.radius&&area>1?8:0);
   if(id===kit.start&&!(r.last[id]+8>now))score+=8;
   // Caçadoras reaplicam a marca ou as raízes antes de outra sequência ofensiva.
   if(mode==='attack'&&id===kit.start&&kit.setupInterval&&!(r.last[id]+kit.setupInterval>now))score+=50;
   if(e.wetUntil>now&&d.offensiveElement==='lightning'||e.pitchUntil>now&&d.offensiveElement==='fire')score+=14;
   if(id==='N1'&&!(a.rites?.echoes?.[m.key]>0))score+=8;
   if(support&&mode==='protect')score+=15;
   const last=r.last[id]??-Infinity;
   // Pressão de repetição: após uma técnica, uma alternativa equivalente vence.
   score+=Math.min(18,(now-last)*.85);
   if(!best||score>best.score||score===best.score&&last<best.last){
     best={id,score,last,weapon,reason:emergency?'Socorro':prep?'Dupla':support?'Proteção':d.damage?'Pressão':'Apoio'};
   }
 }
 if(!best){a.allyReason='Ataque básico · '+(missing[0]||'sem oportunidade');return null;}
 return best;
}
function assist(s,m,e,api,kit,list,catalog,cast){
 if(!kit)return '';
 const a=s.adv;
 const pick=choose(s,m,e,api,kit,list,catalog);
 if(!pick)return '';
 const d=catalog[pick.id],r=state(a,m.key);
 const tool=pick.weapon===m.gear.id?m:{...m,gear:{...m.gear,id:pick.weapon}};
 const result=cast(s,d,api,tool,d.id==='A4'?s:e);
 if(!result)return '';
 if(tool!==m){m.swapWeapon=pick.weapon;m.swapUntil=a.clock+.65;}
 m.lastTechnique=d.id;
 r.last[d.id]=a.clock;r.ready=a.clock+3.6;
 if(d.id==='S18')r.breath=true;
 r.charges-=supplyCost(d.id);
 if(d.k===1&&d.damage)r.arrows--;
 a.allyReason=pick.reason+' · '+d.name;
 return result;
}
globalThis.EscolasAliados={choose,assist};
if(typeof module!=='undefined')module.exports=globalThis.EscolasAliados;
})();
