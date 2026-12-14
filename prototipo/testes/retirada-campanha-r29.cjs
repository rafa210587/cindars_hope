'use strict';
module.exports=function retreat(trace,round=29){
 const last=trace.findLast(e=>e.action==='Retirada antecipada R29'||e.action==='Desfecho da retirada R29');
 let pending=last?.action==='Retirada antecipada R29'?{run:last.run,floor:last.floor,start:last.activeMs}:null;
 return async function step({s,phase,fullHp,active,nav,map,buttons,label,click,press,evaluate,read,event,close,usePotion}){
  if(pending&&(s.scene!=='cave'||s.dead||s.run!==pending.run)){
   event('Desfecho da retirada R29',{...pending,phase,arrival:s.scene,floorAtEnd:s.floor,hp:s.hp,ko:s.dead||s.run!==pending.run,durationMs:Math.round(active()-pending.start)});pending=null;
  }
  if(s.scene!=='cave'||s.dead)return null;
  const pressure=await evaluate("(()=>{const s=ultimoEstadoObservado;return Aventura.view(s).enemies.filter(e=>!e.neutral&&e.hp>0&&Aventura.sight(s,s,e)&&Math.hypot((e.x-s.x)*3072,(e.y-s.y)*2048)<160).length;})()");
  if((round===32&&phase===1||round>=33&&!s.threat)&&!pending&&!s.panel&&pressure>=2&&s.energy<40&&s.hp>=fullHp*.8&&s.potions>3){
   if(!s.barrier&&s.mana>=25&&s.spell==='spell_arcane_barrier')await press('f','KeyF');
   const move=await require('./arco-campanha-r19.cjs').recuar(evaluate);
   if(move?.moved>3){
    const after=await read();event(round>=33?'Recuperação de vigor em movimento R'+round:'Arqueiro recupera fôlego no piso',{phase,run:s.run,floor:s.floor,hpBefore:s.hp,hp:after.hp,energyBefore:s.energy,energyAfter:after.energy,moved:move.moved});
    return {explicit:false,action:'Manter distância até recuperar o vigor'};
   }
  }
  const moderate=round>=31&&s.potions>=6&&s.energy>=32;
  const reason=s.potions<=3&&s.hp<fullHp*.88?'até três poções e PV abaixo de 88%':pressure>=2&&s.hp<fullHp*(moderate?.55:.73)?(moderate?'dois inimigos próximos e PV abaixo de 55% com reservas':'dois inimigos próximos e PV abaixo de 73%'):pressure>=2&&s.energy<32?'dois inimigos próximos e menos de 32 de vigor':null;
  let initial=false;
  if(!pending&&reason){
   pending={run:s.run,floor:s.floor,start:Math.round(active())};initial=true;
   event('Retirada antecipada R29',{...pending,phase,reason,pressure,hp:s.hp,vigor:s.energy,potions:s.potions});
  }
  if(!pending)return null;
  const options=await buttons();if(s.panel==='ascent'&&options.includes('Retornar à superfície')){
   await label('Retornar à superfície');await close();return {explicit:true,action:'Sair da caverna depois do recuo'};
  }
  if(round>=35)s=await read();
  if(!s.dead&&!s.panel&&s.hp<fullHp*(round>=34?.66:.76)&&s.potions){
   const slot=await evaluate("ultimoEstadoObservado.quick.indexOf('item_consumable_potion_hp_small')");
   if(slot>=0){await click('#quickHud button[title="Atalho '+(slot+1)+'"]');const after=await read();
    event('Uso de poção pelo atalho',{run:s.run,floor:s.floor,slot:slot+1,beforeHP:s.hp,afterHP:after.hp,beforeCount:s.potions,afterCount:after.potions,applied:after.potions===s.potions-1});}
   else await usePotion();
  }
  if(s.threat&&s.spell==='spell_arcane_barrier'&&!s.barrier&&s.mana>=25)await press('f','KeyF');
  if(s.threat&&s.canDodge&&s.energy>=20)await press(' ','Space');
  if(initial)await map('Subir um andar');else await nav('Subir um andar');
  return {explicit:false,action:'Recuar para a escada com cura disponível'};
 };
};
