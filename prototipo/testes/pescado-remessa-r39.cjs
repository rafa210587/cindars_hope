'use strict';
const manifest = require('./operar-manifesto.cjs');

module.exports = function fishingSales(trace) {
 const catches = trace.filter(e=>e.action==='Pescado do cais R39').map(e=>e.item);
 const sent = trace.filter(e=>e.action==='Pescado despachado R39').map(e=>e.item);
 let done = trace.some(e=>e.action==='Remessa de pesca concluída R39');
 return async function visit({s,phase,map,nav,label,buttons,evaluate,close,event,sleep}) {
  if(done||phase!==1||s.scene==='cave')return null;
  const step=(action,explicit=false)=>({action,explicit});
  if(s.scene!=='farm'){await map('Fazenda');return step('Voltar à fazenda para a pescaria');}
  const snapshot=()=>evaluate("(()=>{const s=ultimoEstadoObservado,v=s.village;return {day:s.day,hour:s.hour,weather:v.weather,casts:v.fishingCasts,energy:s.energy,fish:Object.fromEntries(Object.entries(s.bag).filter(([id,n])=>id.startsWith('item_fish_')&&n>0)),manifest:{...v.shipment},quote:Aldeia.pendingShipment(s),receipt:v.lastReceipt,gold:s.gold};})()");
  const before=await snapshot();
  if(catches.length>=2){
   const item=catches.find(id=>!sent.includes(id));
   if(!item){done=true;event('Remessa de pesca concluída R39',before);return null;}
   if(s.panel!=='shipping'){await nav('Caixa de remessas');return step('Levar o pescado para a remessa');}
   const name=await evaluate('Aldeia.label('+JSON.stringify(item)+')'),qty=catches.filter(id=>id===item).length;
   if(!(await evaluate(manifest.choices)).includes(name))throw Error('Peixe capturado ausente do manifesto: '+item);
   await manifest.send({evaluate,label},name,qty);
   const after=await snapshot();if(after.fish[item]!==before.fish[item]-qty&&(before.fish[item]-qty!==0||after.fish[item]))throw Error('Remessa não retirou o pescado');
   sent.push(item);event('Pescado despachado R39',{item,name,qty,before,after});await close();return step('Despachar o pescado fresco',true);
  }
  if(s.freeSlots===0){
   if(s.panel!=='shipping'){await nav('Caixa de remessas');return step('Levar materiais para abrir lugar ao pescado');}
   const names=await evaluate(manifest.choices);
   const cargo=await evaluate("Object.entries(ultimoEstadoObservado.bag).filter(([id,n])=>n>0&&/^(item_material_|item_crop_|item_animal_)/.test(id)).sort((a,b)=>a[1]-b[1]).map(([id,n])=>({name:Aldeia.label(id),n}))");
   const good=cargo.find(v=>names.includes(v.name));if(!good)throw Error('Sem carga disponível para abrir lugar à pescaria');
   await manifest.send({evaluate,label},good.name,good.n);event('Espaço para o pescado R39',good);await close();return step('Reservar lugar na mochila para o peixe',true);
  }
  if(s.panel!=='water'){await nav('Pesca');return step('Caminhar até o cais para pescar');}
  const ops=await buttons();
  if(ops.includes('Lançar a linha')){await label('Lançar a linha');return step('Lançar a vara no lago da fazenda',true);}
  if(ops.includes('Recolher a linha')&&await evaluate("document.querySelector('#panelBody').innerText.includes('A boia afundou!')")){
   await label('Recolher a linha');const after=await snapshot();
   const item=Object.keys(after.fish).find(id=>after.fish[id]>(before.fish[id]||0));
   if(item){catches.push(item);event('Pescado do cais R39',{item,before,after});await close();}
   return step('Recolher a linha ao afundar a boia',!!item);
  }
  await sleep(85);return step('Observar a boia');
 };
};
