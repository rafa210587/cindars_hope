'use strict';
module.exports=function visit(trace){
 const done=e=>trace.some(v=>v.action===e);
 let watered=done('Canteiro 4 regado R37'),planted=done('Cenoura plantada no canteiro 4 R37');
 let collected=done('Cenoura colhida no canteiro 4 R37');
 const social=require('./safra-e-conversa-r21.cjs')(trace);
 return async function({s,phase,phaseClock,active,map,nav,label,buttons,read,close,evaluate,click,event}){
  if(s.scene==='cave')return null;
  if(watered&&phase===0){
   const task=await social({s,phase:1,phaseClock:900000+Math.min(85000,active()),map,nav,label,buttons,read,close,event,evaluate});
   if(task)return task;
  }
  if(watered){
   const crop=s.plotList[3];
   if(collected||s.scene!=='farm'||crop.seed!=='item_seed_carrot'||(crop.age<4&&crop.watered))return null;
   if(crop.age>=4&&!s.freeSlots&&!await evaluate('ultimoEstadoObservado.bag.item_crop_carrot||0')){
    if(s.panel!=='shipping')await nav('Caixa de remessas');
    else {
     const manifest=require('./operar-manifesto.cjs'),names=await evaluate(manifest.choices);
     const cargo=await evaluate("Object.entries(ultimoEstadoObservado.bag).filter(([id,n])=>n>0&&id.startsWith('item_material_')&&!/mithril|blackstone|bromecian|star_iron/.test(id)).sort((a,b)=>a[1]-b[1]).map(([id,n])=>({name:Aldeia.label(id),n}))");
     const item=cargo.find(x=>names.includes(x.name));if(!item)return null;await manifest.send({evaluate,label},item.name,item.n);await close();
    }
    return {action:'Liberar espaço para colher cenoura',explicit:false};
   }
   if(!s.waterStock&&crop.age<4){if(s.panel!=='water')await nav('Pesca');else{await label('Encher o regador');await close();}return {action:'Repor água para o canteiro 4',explicit:false};}
   if(s.panel!=='plots'){await nav('Canteiros');return {action:'Voltar ao canteiro 4',explicit:false};}
   if(s.plotIndex!==3){await label('Próximo canteiro');return {action:'Selecionar cenoura',explicit:true};}
   const op=crop.age>=4?(await buttons()).find(v=>/^Colher Cenoura$/i.test(v)):'Regar';if(!op)return null;
   const count=()=>evaluate("Object.fromEntries(Object.entries(ultimoEstadoObservado.bag).filter(([id])=>id.startsWith('item_crop_carrot')))");
   const inventory=await count();await label(op);const after=await read();
   collected=crop.age>=4&&!after.plotList[3].seed;
   event(collected?'Cenoura colhida no canteiro 4 R37':'Rega de manutenção no canteiro 4 R37',{day:s.day,before:crop,after:after.plotList[3],bagBefore:inventory,bagAfter:await count()});
   await close();return {action:op,explicit:collected||after.plotList[3].watered};
  }
  if(phase!==0)return null;
  const res=(action,explicit=false)=>({action,explicit});
  const carrot=await evaluate('ultimoEstadoObservado.bag.item_seed_carrot||0'),ops=await buttons();
  if(!carrot&&!planted&&!s.plotList[3].seed){
   if(!s.freeSlots){
    if(s.scene!=='farm')await map('Fazenda');
    else if(s.panel!=='shipping')await nav('Caixa de remessas');
    else{
     const manifest=require('./operar-manifesto.cjs'),names=await evaluate(manifest.choices);
     const cargo=await evaluate("Object.entries(ultimoEstadoObservado.bag).filter(([id,n])=>n>0&&id.startsWith('item_material_')&&!/mithril|blackstone|bromecian|star_iron/.test(id)).sort((a,b)=>a[1]-b[1]).map(([id,n])=>({name:Aldeia.label(id),n}))");
     const item=cargo.find(x=>names.includes(x.name));if(!item)throw Error('Sem material para criar espaço para sementes');
     await manifest.send({evaluate,label},item.name,item.n);await close();
    }
   }else if(s.scene!=='town')await map('Cindar’s Hope');
   else if(s.panel!=='market')await nav('Mercado');
   else if(s.shop!=='shop_general_store'&&ops.includes('Banca de mantimentos'))await label('Banca de mantimentos');
   else if(s.shop!=='shop_general_store'&&ops.includes('Escolher comerciante'))await label('Escolher comerciante');
   else if(s.hour<9||s.hour>=17)await label('Aguardar 1 hora');
   else{
    const selector='[data-pair-source=shop][data-pair-item=item_seed_carrot]';
    if(await evaluate('!!document.querySelector('+JSON.stringify(selector)+')'))await click(selector);
    const buy=(await buttons()).find(op=>/^Comprar · Semente de cenoura$/i.test(op));
    if(buy)await label(buy);else if(ops.includes('Ver mercadorias'))await label('Ver mercadorias');
   }
   return res('Obter semente de cenoura para o canteiro 4');
  }
  if(s.scene!=='farm'){await map('Fazenda');return res('Voltar para plantar');}
  if(!s.waterStock){
   if(s.panel!=='water')await nav('Pesca');
   else {await label('Encher o regador');await close();}
   return res('Encher o regador no cais');
  }
  if(s.panel!=='plots'){await nav('Canteiros');return res('Caminhar até os canteiros');}
  if(s.plotIndex!==3){await label('Próximo canteiro');return res('Selecionar o canteiro 4',true);}
  if(!s.plotList[3].seed){
   const op=ops.find(x=>/^Plantar .*cenoura$/i.test(x));if(!op)throw Error('Semente de cenoura indisponível no canteiro 4');
   await label(op);const after=await read();planted=after.plotList[3].seed==='item_seed_carrot';
   if(planted)event('Cenoura plantada no canteiro 4 R37',{day:s.day,before:s.plotList[3],after:after.plotList[3],seedsBefore:carrot,seedsAfter:await evaluate('ultimoEstadoObservado.bag.item_seed_carrot||0')});
   return res('Plantar cenoura',planted);
  }
  await label('Regar');const after=await read();watered=after.plotList[3].watered;
  if(watered)event('Canteiro 4 regado R37',{day:s.day,plot:after.plotList[3],waterBefore:s.waterStock,waterAfter:after.waterStock});
  await close();return res('Regar a cenoura',watered);
 };
};
