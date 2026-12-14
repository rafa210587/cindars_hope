'use strict';

module.exports = function wineVisit(trace) {
 const started = trace.some(e => e.action === 'Barril iniciado R38');
 let pending = started, harvested=trace.some(e=>e.action==='Vinho recolhido R38');
 let done = trace.some(e => e.action === 'Vinho despachado R38' || e.action === 'Visita à vinícola encerrada R38');
 return async function visit({s, map, nav, label, buttons, close, evaluate, event}) {
  if (done || s.scene === 'cave') return null;
  const read = () => evaluate("(()=>{const s=ultimoEstadoObservado,v=s.village;return {day:s.day,annex:v.anexo,grapes:s.bag.item_crop_brigandini_grape||0,wine:s.bag.item_consumable_food_vale_wine||0,room:Mochila.roomFor(s,'item_consumable_food_vale_wine'),job:v.process.wine||null};})()");
  const before = await read();
  if(harvested){
   if(s.scene!=='farm'){await map('Fazenda');return {action:'Levar vinho à caixa de remessas',explicit:false};}
   if(before.annex){await nav('Sair da construção');return {action:'Levar a produção até o pátio',explicit:false};}
   if(s.panel!=='shipping'){await nav('Caixa de remessas');return {action:'Examinar a remessa de vinho',explicit:false};}
   const manifest=require('./operar-manifesto.cjs'),name='Vinho do vale',choices=await evaluate(manifest.choices);
   if(choices.includes(name)&&before.wine>=3){
    await manifest.send({evaluate,label},name,3);const after=await read();
    event('Vinho despachado R38',{before,after,manifest:await evaluate('({...ultimoEstadoObservado.village.shipment})')});
   }else event('Visita à vinícola encerrada R38',{before,reason:'Vinho indisponível para remessa',choices});
   done=true;await close();return {action:'Despachar três garrafas da vinícola',explicit:true};
  }
  if (pending && before.job && before.day < before.job.ready) return null;
  if (s.scene !== 'farm') {await map('Fazenda');return {action:'Visitar o barril da fazenda',explicit:false};}
  if(before.room<3){
   if(before.annex){await nav('Sair da construção');return {action:'Voltar ao pátio da vinícola',explicit:false};}
   if(s.panel!=='shipping'){await nav('Caixa de remessas');return {action:'Abrir espaço para o vinho',explicit:false};}
   const manifest=require('./operar-manifesto.cjs'),options=await evaluate(manifest.choices);
   const stacks=await evaluate("Object.entries(ultimoEstadoObservado.bag).filter(([id,n])=>id.startsWith('item_material_')&&n>0).sort((a,b)=>a[1]-b[1]).map(([id,n])=>({name:Aldeia.label(id),n}))");
   const stack=stacks.find(v=>options.includes(v.name));
   if(stack){await manifest.send({evaluate,label},stack.name,stack.n);event('Remessa para acomodar vinho R38',stack);}
   else {done=true;event('Visita à vinícola encerrada R38',{before,options,reason:'Sem espaço ou material disponível para remessa'});}
   await close();return {action:'Reservar lugar para a safra processada',explicit:!!stack};
  }
  if(before.annex!=='wine'){await nav('Vinícola');return {action:'Entrar na vinícola',explicit:false};}
  if (s.panel !== 'workshop') {await nav('Oficina');return {action:'Andar até a oficina',explicit:false};}
  const ops = await buttons(), choice = ops.find(t => pending ? /^Recolher · .*vinho/i.test(t) : t.startsWith('Barril de vinho'));
  if (choice) await label(choice);
  const after = await read();
  if (!pending && after.job && after.grapes === before.grapes - 5) {
   pending = true;event('Barril iniciado R38',{before,after,choice});
  } else {
   harvested=pending && !after.job && after.wine === before.wine + 3;
   if(!harvested)done=true;event(harvested?'Vinho recolhido R38':'Visita à vinícola encerrada R38',{before,after,choice,ops});
  }
  await close();await nav('Sair da construção');return {action:choice||'Verificar opções do barril',explicit:!!choice};
 };
};
