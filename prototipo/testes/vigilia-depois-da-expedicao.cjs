'use strict';
module.exports=function createVigil(trace){
 const dayWork=new Set(trace.filter(r=>r.action==='Canteiro antes da Vigília').map(r=>r.day));
 let lastFish=0;
 async function step({s,nav,map,buttons,usePotion,press,close,label,read,sleep,event,capture,name,evaluate}){
  let explicit=false,action='Lavoura e calendário da Vigília';const opts=await buttons();
  const clock=await evaluate("(()=>{const s=ultimoEstadoObservado,v=s.village,c=Aldeia.calendar(s),active=v.events['fq_vigilia_y'+c.year];return {year:c.year,yearDay:((s.day-1)%112)+1,mission:active?.done?'complete':active?'open':'',vigil:!!v.daily.vigil,reward:!!v.daily.festival,dish:s.bag.item_dish_vigil_soup||0,gift:s.bag.item_gift_candle||0};})()");
  const operate=async(op,kind)=>{await label(op);const after=await read();event(kind,{op,day:s.day,hour:s.hour,scene:s.scene,before:{life:s.hp,coins:s.gold,xp:s.xp},after:{life:after.hp,coins:after.gold,xp:after.xp},info:after.feedback,grapesBefore:s.grapes,grapesAfter:after.grapes});explicit=true;return after;};
  if(s.scene==='cave'){
   if(s.hp<60&&s.potions)explicit=await usePotion();
   else if(s.panel==='ascent'&&opts.includes('Retornar à superfície')){await operate('Retornar à superfície','Saída para o ciclo do vale');await close();}else{await nav('Subir um andar');if(s.distance!=null&&s.distance<190&&s.arrows&&s.energy>=10){await press('x','KeyX');action='Ataque';}}
  }else if(!clock.mission&&s.scene==='farm'&&s.freeSlots<3){
   if(s.panel!=='shipping')await nav('Caixa de remessas');
   else{const manifest=require('./operar-manifesto.cjs'),names=await evaluate(manifest.choices),cargo=await evaluate("Object.entries(ultimoEstadoObservado.bag).filter(([id,n])=>id.startsWith('item_material_')&&!/spore|mycel|bromecian|blackstone|mithril|star_iron/.test(id)&&n>0).sort((a,b)=>a[1]-b[1]).map(([id,n])=>({name:Aldeia.label(id),n}))"),row=cargo.find(r=>names.includes(r.name));if(row){await manifest.send({evaluate,label},row.name,row.n);event('Espaço para a colheita da Vigília',{...row,from:s.freeSlots,to:(await read()).freeSlots});explicit=true;}}
  }else if(clock.mission==='complete'){
   if(s.scene!=='farm')await map('Fazenda');
   else if(s.energy<20||s.hour>22){if(s.panel!=='bed')await nav('Descanso');else if(opts.includes('Dormir até amanhã')){await operate('Dormir até amanhã','Descanso após pescaria');await close();}}
   else if(s.panel!=='water')await nav('Pesca');
   else if(opts.includes('Recolher a linha')&&performance.now()-lastFish>1200){await operate('Recolher a linha','Peixe da estação após a Vigília');lastFish=performance.now();}
   else if(opts.includes('Lançar a linha')){await operate('Lançar a linha','Pesca de estação');lastFish=performance.now();}
  }else if(clock.yearDay!==98){
   if(s.scene!=='farm')await map('Fazenda');
   else if(!dayWork.has(s.day)){
    if(s.panel!=='plots')await nav('Canteiros');
    else{const crop=s.plotList.findIndex(p=>p.seed),current=s.plotIndex;
     if(crop>=0&&current!==crop){const n=s.plotList.length,delta=(crop-current+n)%n;await label(delta<=n-delta?'Próximo canteiro':'Canteiro anterior');explicit=true;}
     else{const op=opts.find(n=>/^Colher /.test(n))||opts.find(n=>n==='Regar');if(op)await operate(op,'Cuidado na lavoura de inverno');dayWork.add(s.day);event('Canteiro antes da Vigília',{day:s.day,calendar:clock.yearDay,op:op||null,crop:s.plotList[current]});await close();}
    }
   }else if(s.panel!=='bed')await nav('Descanso');else if(opts.includes('Dormir até amanhã')){await operate('Dormir até amanhã','Avanço de dia até a Vigília');await close();}
  }else if(s.scene!=='town')await map('Cindar’s Hope');
  else if(!clock.mission||clock.vigil){
   const op=!clock.mission?'Participar · Festival da Vigília':!clock.reward?'Receber o prato e o presente':'Entregar · Festival da Vigília';
   if(opts.includes(op)){const after=await operate(op,'Missão da Vigília');if(op.startsWith('Entregar'))await capture('pos-correcoes/'+name+'/vigilia-concluida');if(op.startsWith('Participar'))await close();}
   else await nav('Festival da Vigília');
  }else if(s.hour<18){
   if(s.panel==='market'&&opts.includes('Aguardar 1 hora'))await operate('Aguardar 1 hora','Aguardar o anoitecer da Vigília');else await nav('Mercado');
  }else if(s.panel!=='shrine')await nav('Fonte de Anya');
  else if(opts.includes('Velar junto à Fonte')){await operate('Velar junto à Fonte','A chama da Vigília');await capture('pos-correcoes/'+name+'/vigilia-na-fonte');await close();}
  return {explicit,action};
 }
 return {step};
};
