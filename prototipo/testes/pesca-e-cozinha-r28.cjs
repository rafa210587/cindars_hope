'use strict';
const manifest=require('./operar-manifesto.cjs');
module.exports=function fishing(trace){
 const blockedByBread=trace.some(e=>e.action==='Fim da visita ao cais R28'&&e.before?.jobs?.includes('recipe_bread'));
 let done=trace.some(e=>e.action==='Refeição da pesca conferida'||e.action==='Fim da visita ao cais R28'&&!e.before?.jobs?.includes('recipe_bread'));
 let caught=trace.some(e=>e.action==='Peixe recolhido no cais R28'),started=blockedByBread?null:trace.find(e=>e.action==='Início da pesca na campanha R28')?.activeMs;
 return async function({s,phase,map,nav,buttons,label,click,evaluate,close,sleep,event,active}){
  if(done||phase!==1||s.scene==='cave')return null;
  const read=()=>evaluate("(()=>{const s=ultimoEstadoObservado,v=s.village;return {day:s.day,fish:Object.entries(s.bag).filter(([id])=>id.startsWith('item_fish_')).reduce((n,[,qty])=>n+qty,0),meal:s.bag.item_consumable_food_grilled_fish||0,station:v.station,lure:v.lure||null,jobs:v.jobs.map(j=>j.id),weather:v.weather,spot:Aldeia.fishingSpot(s)?.name};})()");
  const before=await read(),opts=await buttons(),res=(action,explicit=false)=>({action,explicit});
  if(started==null){started=active();event('Início da pesca na campanha R28',before);}
  if(active()-started>110000){event('Fim da visita ao cais R28',{caught,before,panel:s.panel,options:opts});done=true;await close();return null;}
  if(s.scene!=='farm'){await map('Fazenda');return res('Voltar ao cais da fazenda');}
  if(!s.freeSlots&&!caught){
   if(s.panel!=='shipping'){await nav('Caixa de remessas');return res('Abrir espaço para o pescado');}
   const names=await evaluate(manifest.choices),stacks=await evaluate("Object.entries(ultimoEstadoObservado.bag).filter(([id,n])=>id.startsWith('item_material_')&&n>0).sort((a,b)=>a[1]-b[1]).map(([id,n])=>({id,n,name:Aldeia.label(id)}))");
   const chosen=stacks.find(v=>names.includes(v.name));if(chosen){await manifest.send({evaluate,label},chosen.name,chosen.n);event('Remessa para acomodar pescado R28',chosen);await close();return res('Despachar para abrir espaço ao peixe',true);}
  }
  if(!caught){
   if(s.panel!=='water'){await nav('Pesca');return res('Caminhar até o cais');}
   if(opts.includes('Lançar a linha')){await label('Lançar a linha');return res('Lançar vara no cais',true);}
   if(opts.includes('Recolher a linha')&&await evaluate("document.querySelector('#panelBody').innerText.includes('A boia afundou!')")){
    await label('Recolher a linha');const after=await read();caught=after.fish>before.fish;event(caught?'Peixe recolhido no cais R28':'Fisgada sem peixe R28',{before,after});if(caught)await close();return res('Recolher a linha na mordida',caught);
   }
   await sleep(90);return res('Acompanhar a boia');
  }
  if(s.panel!=='workshop'){await nav('Oficina');return res('Levar o pescado à oficina');}
  if(before.station!==3&&opts.includes('Cozinha')){await label('Cozinha');return res('Selecionar cozinha',true);}
  if(before.jobs.includes('recipe_bread')){
   if(await evaluate("!!document.querySelector('[data-craft-job]:enabled')")){
    await click('[data-craft-job]:enabled');event('Pão retirado para liberar a cozinha R28',{before,after:await read()});return res('Recolher pedido anterior da cozinha',true);
   }
   return res('Aguardar o pão ocupar a vaga da cozinha');
  }
  if(before.jobs.includes('recipe_grilled_fish')){
   if(await evaluate("!!document.querySelector('[data-craft-job]:enabled')")){
    await click('[data-craft-job]:enabled');const after=await read();if(after.meal>before.meal){event('Refeição da pesca conferida',{before,after});done=true;await close();}return res('Recolher o peixe grelhado',done);
   }
   return res('Aguardar o peixe na cozinha');
  }
  const recipe='[data-recipe-id="recipe_grilled_fish"]';
  if(await evaluate('!!document.querySelector('+JSON.stringify(recipe)+')')){
   await click(recipe);if(await evaluate("!!document.querySelector('#craft-confirm:enabled')")){await click('#craft-confirm');event('Peixe grelhado encomendado R28',{before,after:await read()});return res('Preparar peixe grelhado',true);}
  }
  event('Fim da visita ao cais R28',{caught,before,panel:s.panel,reason:'Receita indisponível'});done=true;await close();return null;
 };
};
