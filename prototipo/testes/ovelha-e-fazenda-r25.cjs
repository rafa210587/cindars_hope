'use strict';

module.exports=function farm(trace,round=25){
 const resultName='Lã da ovelha recolhida na fazenda';
 let done=trace.some(e=>e.action===resultName||e.action==='Janela rural R25 encerrada');
 let began=trace.find(e=>e.action==='Começo da visita ao celeiro R'+round)?.activeMs;
 async function visit({s,phase,map,nav,buttons,label,close,evaluate,read,event,active}){
  if(done||s.scene==='cave'||phase>0)return null;
  const state=()=>evaluate("(()=>{const s=ultimoEstadoObservado,v=s.village;return {day:s.day,pet:{...v.herd.animal_sheep},owned:!!v.herd.animal_sheep,feed:s.bag.item_animal_feed||0,wool:s.bag.item_animal_wool||0,gold:s.gold,free:Aventura.view(s).freeSlots};})()");
  const before=await state(),opts=await buttons(),res=(a,explicit=false)=>({action:a,explicit});
  if(began==null){began=active();event('Começo da visita ao celeiro R'+round,before);}
  if(active()-began>100000){event('Janela rural R25 encerrada',before);done=true;await close();return null;}
  if(s.scene!=='farm'){await map('Fazenda');return res('Voltar à fazenda para cuidar do celeiro');}
  if(!s.freeSlots&&!before.feed){
   if(s.panel!=='shipping'){await nav('Caixa de remessas');return res('Abrir espaço para ração');}
   const m=require('./operar-manifesto.cjs'),names=await evaluate(m.choices);
   const cargo=await evaluate("Object.entries(ultimoEstadoObservado.bag).filter(([id,n])=>id.startsWith('item_material_')&&n>0).sort((u,v)=>u[1]-v[1]).map(([id,n])=>({id,n,name:Aldeia.label(id)}))");
   const chosen=cargo.find(o=>names.includes(o.name));
   if(chosen){await m.send({evaluate,label},chosen.name,chosen.n);event('Remessa para acomodar ração R'+round,chosen);await close();return res('Guardar material da fazenda na remessa',true);}
  }
  if(before.owned&&before.pet.fed===s.day&&!before.pet.stock){
   if(s.panel==='bed'&&opts.includes('Dormir até amanhã')){await label('Dormir até amanhã');await close();return res('Dormir após alimentar a ovelha',true);}
   await nav('Descanso');return res('Ir dormir depois do trato');
  }
  if(s.panel!=='animals'){await nav('Criação de animais');return res('Caminhar até o celeiro');}
  const op=!before.owned?'Adotar · Ovelha':before.pet.stock?opts.find(t=>/Ovelha.*recolher/i.test(t)):!before.feed?'Comprar ração':opts.find(t=>/^Alimentar · Ovelha/i.test(t));
  if(!op||!opts.includes(op)){event('Janela rural R25 encerrada',{...before,options:opts});done=true;await close();return null;}
  await label(op);const after=await state();
  if(!before.owned&&after.owned)event('Ovelha adotada na campanha R'+round,{before,after});
  if(before.feed>after.feed&&after.pet.fed===s.day)event('Ovelha alimentada na campanha R'+round,{before,after});
  if(after.wool>before.wool){event(resultName,{before,after});done=true;await close();}
  return res(op,true);
 }
 visit.done=()=>done;
 return visit;
};
