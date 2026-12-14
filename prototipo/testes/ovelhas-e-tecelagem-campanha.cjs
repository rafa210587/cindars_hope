'use strict';
module.exports=function createWool(trace){
 let complete=trace.some(e=>e.action==='Remessa de pano de lã liquidada'),shipped=trace.some(e=>e.action==='Pano de lã foi despachado'),woven=trace.some(e=>e.action==='Pano foi tecido com lã da criação');
 let saleDay=trace.findLast(e=>e.action==='Pano de lã foi despachado')?.day||0;
 async function step({s,nav,map,buttons,usePotion,press,close,label,read,prepareSpell,sleep,event,capture,name,evaluate}){
  let explicit=false,action='Celeiro e tecelagem';const opts=await buttons();
  const observe=()=>evaluate("(()=>{const s=globalThis.ultimoEstadoObservado||Estado.carregar('campanha'),v=s.village,b=s.bag;return {day:s.day,barn:v.homesBuilt.includes('barn'),construction:v.construction,sheep:Object.entries(v.herd).filter(([id])=>id.split('#')[0]==='animal_sheep').map(([id,x])=>({id,...x})),wood:b.item_material_wood||0,feed:b.item_animal_feed||0,wool:b.item_animal_wool||0,cloth:b.item_material_cloth||0,jobs:v.jobs.map(j=>j.output),gold:s.gold,shipment:v.shipment.item_material_cloth||0,receipt:v.lastReceipt};})()");
  const c=await observe(),use=async op=>{await label(op);const after=await observe();event('Operação de criação e tecelagem',{op,day:s.day,before:c,after});explicit=true;return after;};
  const nextDay=async()=>{if(s.panel!=='bed')await nav('Descanso');else if(opts.includes('Dormir até amanhã')){await use('Dormir até amanhã');await close();}};
  if(s.scene==='cave'){if(s.hp<65&&s.potions)explicit=await usePotion();else if(s.panel==='ascent'&&opts.includes('Retornar à superfície')){await use('Retornar à superfície');await close();}else{await nav('Subir um andar');if(s.distance!=null&&s.distance<170&&s.arrows&&s.energy>8){await press('x','KeyX');action='Ataque';}}}
  else if(s.scene!=='farm')await map('Fazenda');
  else if(shipped&&s.day>saleDay){complete=true;event('Remessa de pano de lã liquidada',{day:s.day,receipt:c.receipt,gold:s.gold,shipment:c.shipment});await capture('pos-correcoes/'+name+'/primeira-remessa-de-pano');}
  else if(shipped)await nextDay();
  else if(s.freeSlots<4&&!woven){
   if(s.panel!=='shipping')await nav('Caixa de remessas');
   else{const manifest=require('./operar-manifesto.cjs'),names=await evaluate(manifest.choices),cargo=await evaluate("Object.entries(ultimoEstadoObservado.bag).filter(([id,n])=>id.startsWith('item_material_')&&!/wood|cloth|spore|mycel|bromecian|blackstone|mithril|star_iron/.test(id)&&n>0).sort((a,b)=>a[1]-b[1]).map(([id,n])=>({name:Aldeia.label(id),n}))"),row=cargo.find(r=>names.includes(r.name));if(row){await manifest.send({evaluate,label},row.name,row.n);explicit=true;event('Espaço na mochila para produção do celeiro',{...row,before:s.freeSlots,after:(await read()).freeSlots});}}
  }else if(!c.barn){
   if(c.construction)await nextDay();
   else if(c.wood<8){if(s.panel!=='forest')await nav('Bosque');else{const op=opts.includes('Derrubar árvore')?'Derrubar árvore':'Cortar lenha';if(opts.includes(op))await use(op);}}
   else if(s.panel!=='buildings')await nav('Construções');else if(opts.includes('Construir · Celeiro')){await use('Construir · Celeiro');await close();}
  }else if(woven&&c.cloth>0){
   if(s.panel!=='shipping')await nav('Caixa de remessas');
   else{const manifest=require('./operar-manifesto.cjs'),item=await evaluate("Aldeia.label('item_material_cloth')");await manifest.send({evaluate,label},item,1);const after=await observe();if(after.shipment>c.shipment){shipped=true;saleDay=s.day;event('Pano de lã foi despachado',{day:s.day,before:c,after});explicit=true;await close();}}
  }else if(c.wool>=2||c.jobs.includes('item_material_cloth')){
   if(s.panel!=='workshop')await nav('Oficina');
   else if(s.station!==6){if(opts.includes('Alfaiataria'))await use('Alfaiataria');}
   else if(c.jobs.includes('item_material_cloth')){const op=opts.find(x=>x.startsWith('Recolher · '));if(op){const after=await use(op);if(after.cloth>c.cloth){woven=true;event('Pano foi tecido com lã da criação',{day:s.day,before:c,after});await capture('pos-correcoes/'+name+'/pano-de-la');await close();}}}
   else{
    const ok=await evaluate("(()=>{const e=[...document.querySelectorAll('#panelBody button')].find(b=>!b.disabled&&!b.classList.contains('blocked')&&b.firstChild?.textContent.startsWith('Fabricar · ')&&/lã/i.test(b.innerText));if(e)e.click();return !!e;})()");
    if(ok){const after=await observe();event('Receita de lã selecionada na alfaiataria',{day:s.day,before:c,after});explicit=true;if(after.cloth>c.cloth){woven=true;event('Pano foi tecido com lã da criação',{day:s.day,before:c,after});await capture('pos-correcoes/'+name+'/pano-de-la');await close();}}
   }
  }else if(c.sheep.length>0&&c.sheep.every(p=>p.fed===s.day&&!p.stock))await nextDay();
  else if(s.panel!=='animals')await nav('Criação de animais');
  else if(!c.sheep.length&&opts.includes('Adotar · Ovelha'))await use('Adotar · Ovelha');
  else if(c.sheep.some(p=>p.stock>0)){const op=opts.find(n=>/Ovelha.*recolher/i.test(n));if(op)await use(op);}
  else if(!c.feed&&opts.includes('Comprar ração'))await use('Comprar ração');
  else{const op=opts.find(n=>/^Alimentar · Ovelha/i.test(n));if(op)await use(op);}
  return {explicit,action};
 }
 return {complete:()=>complete,step};
};
