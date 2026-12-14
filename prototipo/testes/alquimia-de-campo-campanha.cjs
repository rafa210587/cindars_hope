'use strict';
module.exports=function createAlchemy(trace){
 const openingSave=require('../evidencia/pos-correcoes/campanha-45-r15/partida-final.json'),openingThread=openingSave.deliveries?.item_material_mycel_thread||0;
 let complete=trace.some(e=>e.action==='Poção de mana de fabricação própria consumida');
 let ready=trace.some(e=>e.action==='Mochila preparada para a coleta fúngica');
 let made=trace.some(e=>e.action==='Poção de mana fabricada'),prevCounts='',lastCast=0;
 const visited=new Set(trace.filter(e=>e.action==='Andar fúngico explorado').map(e=>e.run+'-'+e.floor));
 async function step({s,nav,map,buttons,usePotion,press,close,label,read,prepareSpell,sleep,event,capture,name,evaluate,click}){
  const opts=await buttons(),use=async text=>await label(text),A='item_consumable_potion_mp_small',B='item_consumable_potion_mp_medium';
  const sample=()=>evaluate("(()=>{const s=ultimoEstadoObservado,b=s.bag;return {spores:b.item_material_spores||0,queuedThread:s.deliveries?.item_material_mycel_thread||0,queuedHeart:s.deliveries?.item_material_mycel_heart||0,thread:b.item_material_mycel_thread||0,heart:b.item_material_mycel_heart||0,small:b.item_consumable_potion_mp_small||0,medium:b.item_consumable_potion_mp_medium||0,jobs:s.village.jobs.map(j=>j.output),mana:s.mana,max:Aventura.stats(s).find(r=>r.id==='mana')?.value};})()");
  const c=await sample(),key=[c.spores,c.thread,c.heart,c.small,c.medium].join('/');if(key!==prevCounts){event('Contagem de coleta fúngica',{run:s.run,floor:s.floor,scene:s.scene,counts:c});prevCounts=key;}
  let explicit=false,action='Expedição de alquimia';
  const surface=async()=>{if(s.panel==='ascent'&&opts.includes('Retornar à superfície')){await use('Retornar à superfície');await close();}else await nav('Subir um andar');};
  if(s.scene==='cave'&&s.hp<56&&s.potions){explicit=await usePotion();action='Poção de vida na coleta';}
  else if(s.scene==='cave'&&s.hp<56&&s.mana>=32){if(s.spell!=='spell_heal')explicit=await prepareSpell('spell_heal');else{await press('f','KeyF');action='Magia';}}
  else if(!ready){
   if(s.scene==='cave')await surface();
   else if(s.scene!=='farm')await map('Fazenda');
   else if(s.freeSlots>=4){ready=true;event('Mochila preparada para a coleta fúngica',{slots:s.freeSlots,day:s.day});}
   else if(s.panel!=='shipping')await nav('Caixa de remessas');
   else{
    const manifest=require('./operar-manifesto.cjs'),names=await evaluate(manifest.choices);
    const cargo=await evaluate("Object.entries(ultimoEstadoObservado.bag).filter(([id,n])=>id.startsWith('item_material_')&&!/spore|mycel|bromecian|blackstone|mithril/.test(id)&&n>0).sort((a,b)=>a[1]-b[1]).map(([id,n])=>({name:Aldeia.label(id),n}))");
    const row=cargo.find(r=>names.includes(r.name));if(row){await manifest.send({evaluate,label},row.name,row.n);event('Remessa para coleta fúngica',{...row,before:s.freeSlots,after:(await read()).freeSlots});explicit=true;}
   }
  }else if(!made&&c.spores>=2&&!c.thread&&c.queuedThread>openingThread){
   if(s.scene==='cave')await surface();
   else if(s.scene!=='farm')await map('Fazenda');
   else if(s.freeSlots<2){
    if(s.panel!=='shipping')await nav('Caixa de remessas');
    else{
     const manifest=require('./operar-manifesto.cjs'),names=await evaluate(manifest.choices),cargo=await evaluate("Object.entries(ultimoEstadoObservado.bag).filter(([id,n])=>id.startsWith('item_material_')&&!/spore|mycel|bromecian|blackstone|mithril/.test(id)&&n>0).sort((a,b)=>a[1]-b[1]).map(([id,n])=>({name:Aldeia.label(id),n}))"),row=cargo.find(r=>names.includes(r.name));
     if(row){await manifest.send({evaluate,label},row.name,row.n);event('Espaço para receber o saque fúngico',{...row,from:s.freeSlots,to:(await read()).freeSlots});explicit=true;}
    }
   }else{
    await close();await press('i','KeyI');if((await buttons()).includes('Mochila'))await use('Mochila');const op='Recolher · Fio de micélio';
    if((await buttons()).includes(op)){await use(op);const after=await sample();event('Fio recebido do saque aguardando espaço',{before:c,after,initialQueue:openingThread});explicit=true;}await close();
   }
  }else if(!made&&((c.spores>=2&&c.thread>=1)||(c.spores>=3&&c.heart>=1)||c.jobs.some(id=>id===A||id===B))){
   if(s.scene==='cave')await surface();
   else if(s.scene!=='farm')await map('Fazenda');
   else if(s.panel!=='workshop')await nav('Oficina');
   else{
    const op=s.station!==4?'Alquimia':opts.find(x=>/^Recolher · Poção (pequena|média) de mana/i.test(x))||opts.find(x=>/^Fabricar · Poção (pequena|média) de mana/i.test(x));
    if(op&&opts.includes(op)){await use(op);const after=await sample();event('Operação de alquimia da expedição',{op,before:c,after,day:s.day});explicit=true;if(after.small>c.small||after.medium>c.medium){made=true;event('Poção de mana fabricada',{op,after,run:s.run,floor:s.floor});await capture('pos-correcoes/'+name+'/pocao-fabricada');await close();}}
   }
  }else if(s.scene!=='cave')await map(s.scene==='farm'?'Caverna':s.scene==='interior'?'Cindar’s Hope':'Fazenda');
  else if((s.floor<10||s.floor>20||visited.has(s.run+'-'+s.floor))&&!made){
   const floor=[15,20,10].find(x=>!visited.has(s.run+'-'+x))||15;
   if(s.panel!=='ascent')await nav('Subir um andar');else if(opts.includes('Marco · andar '+floor)){await use('Marco · andar '+floor);await close();explicit=true;}
  }else if(made&&s.mana<95){
   await close();await press('i','KeyI');if((await buttons()).includes('Mochila'))await use('Mochila');
   for(let i=0;i<20&&await evaluate("!!document.querySelector('#bag-prev:enabled')");i++)await click('#bag-prev');
   let found=false;for(let i=0;i<20;i++){found=await evaluate("[...document.querySelectorAll('button[data-slot]')].some(e=>{if(!/^Poção (pequena|média) de mana$/i.test(e.firstChild?.textContent.trim()))return false;e.click();return true;})");if(found||!await evaluate("!!document.querySelector('#bag-next:enabled')"))break;await click('#bag-next');}
   if(found&&(await buttons()).includes('Consumir')){await use('Consumir');const after=await sample();complete=after.mana>c.mana+10&&after.medium+after.small<c.medium+c.small;event(complete?'Poção de mana de fabricação própria consumida':'Tentativa de beber a poção',{before:c,after,run:s.run,floor:s.floor});explicit=true;if(complete)await capture('pos-correcoes/'+name+'/mana-recuperada');}await close();
  }else if(!made&&s.enemies<=1){
   visited.add(s.run+'-'+s.floor);event('Andar fúngico explorado',{run:s.run,floor:s.floor,kills:s.kills,counts:c});
  }else{
   await nav('Combate');
   if(s.spell!=='spell_fireball')explicit=await prepareSpell('spell_fireball');
   else if(s.mana>25&&performance.now()-lastCast>2000&&(s.distance!=null||made)){await press('f','KeyF');lastCast=performance.now();action='Magia';}
   else if(s.distance!=null&&s.distance<95&&s.energy>=8){await press('x','KeyX');action='Ataque';}
   else if(s.threat&&s.canDodge&&s.energy>=15){await press(' ','Space');action='Esquiva';}
  }
  return {explicit,action};
 }
 return {done:()=>complete,step};
};
