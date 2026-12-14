'use strict';
module.exports=function createTransect(trace){
 const finished=new Set(trace.filter(e=>e.action==='Faixa de magia concluída').map(e=>e.floor));
 const opened=new Map(trace.filter(e=>e.action==='Faixa de magia aberta').map(e=>[e.run+'-'+e.floor,e]));
 let lastSpell=0;
 const done=()=>finished.size===3;
 async function step({s,nav,buttons,usePotion,press,close,label,read,prepareSpell,sleep,event,capture,name,endgame}){
  let explicit=false,action='Travessia pelos andares de magia';const opts=await buttons(),goal=[99,98,97].find(f=>!finished.has(f));
  const use=async op=>{await label(op);explicit=true;await close();};
  if(s.floor!==goal){
   if(s.floor<97||s.floor===101){
    if(s.panel!=='ascent')await nav('Subir um andar');else if(opts.includes('Marco · andar 100'))await use('Marco · andar 100');
   }else{
    const up=s.floor>goal,station=up?'ascent':'descent',op=(up?'Subir ao andar ':'Descer ao andar ')+(s.floor+(up?-1:1));
    if(s.panel!==station){await nav(up?'Subir um andar':'Descer um andar');if(s.hp<66&&s.potions){explicit=await usePotion();action='Poção entre andares';}else if(await endgame.castSkill({s,press,event,read,sleep,capture,name})){explicit=true;action='Cobertura mágica na travessia';}else if(s.distance!=null&&s.distance<105&&s.energy>9){await press('x','KeyX');action='Ataque';}else if(s.threat&&s.energy>8){await press('Shift','ShiftLeft');action='Bloqueio';}}
    else if(opts.includes(op)){await use(op);event('Escada física na travessia de magia',{from:s.floor,to:(await read()).floor,run:s.run,day:s.day});}
   }
  }else{
   const key=s.run+'-'+goal;
   if(!opened.has(key)){const start={run:s.run,floor:s.floor,day:s.day,kills:s.kills,life:s.hp,energy:s.energy,mana:s.mana,potions:s.potions,xp:s.xp,level:s.level,clock:s.gameClock,weapon:s.weapon,enemies:s.enemies};opened.set(key,start);event('Faixa de magia aberta',start);}
   const start=opened.get(key);
   if(s.kills-start.kills>=7||!s.enemies){finished.add(goal);event('Faixa de magia concluída',{run:s.run,floor:s.floor,start,life:s.hp,mana:s.mana,potions:s.potions,kills:s.kills-start.kills,remaining:s.enemies,gameSeconds:s.gameClock-start.clock,xp:s.xp,level:s.level});await capture('pos-correcoes/'+name+'/faixa-magica-'+goal);}
   else{
    await nav('Combate');
    if(s.hp<62&&s.potions){explicit=await usePotion();action='Poção na travessia de magia';}
    else if(s.threat&&s.canDodge&&s.energy>15){await press(' ','Space');action='Esquiva';}
    else if(await endgame.castSkill({s,press,event,read,sleep,capture,name})){explicit=true;action='Habilidade mágica equipada';}
    else{
     const spell=s.distance!=null&&s.distance<140?'spell_ice_nova':'spell_fireball';
     if(s.spell!==spell)explicit=await prepareSpell(spell);
     else if(s.mana>=29&&s.distance!=null&&performance.now()-lastSpell>1700){await press('f','KeyF');lastSpell=performance.now();action='Magia';}
     else if(s.distance!=null&&s.distance<105&&s.energy>=8){await press('x','KeyX');action='Ataque';}
    }
   }
  }return {explicit,action};
 }
 return {done,step};
};
