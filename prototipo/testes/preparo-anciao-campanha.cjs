'use strict';
module.exports=function createElderPrep(trace){
 let outfitted=trace.some(e=>e.action==='Preparo para o Ancião concluído'),lastCast=0,lastGuard=0;

 const sample=evaluate=>evaluate("(()=>{const s=ultimoEstadoObservado,b=s.bag,a=s.adv;return {spores:b.item_material_spores||0,thread:b.item_material_mycel_thread||0,queued:s.deliveries?.item_material_mycel_thread||0,mp:b.item_consumable_potion_mp_small||0,jobs:s.village.jobs.map(j=>j.output),staff:a.durability.weapon_staff_meteoric,gold:s.gold,hp:s.hp,mana:s.mana};})()");
 async function prepare({s,nav,map,buttons,usePotion,press,close,label,read,prepareSpell,sleep,event,capture,name,evaluate,click}){
  let explicit=false,action='Preparo alquímico para o Ancião';const c=await sample(evaluate),opts=await buttons();
  const use=async op=>{await label(op);explicit=true;};
  if(s.scene==='cave'){
   if(s.hp<56&&s.potions)explicit=await usePotion();
   else if(s.hp<55&&s.mana>=39){if(s.spell!=='spell_heal')explicit=await prepareSpell('spell_heal');else{await press('f','KeyF');action='Magia';}}
   else if(s.panel==='ascent'&&opts.includes('Retornar à superfície')){await use('Retornar à superfície');await close();}
   else{await nav('Subir um andar');if(s.distance!=null&&s.distance<88&&s.energy>=8){await press('x','KeyX');action='Ataque';}}
  }else if(c.mp<8&&c.spores>=2||c.jobs.includes('item_consumable_potion_mp_small')){
   if(s.scene!=='farm')await map('Fazenda');
   else if(s.freeSlots<2&&(!c.mp||!c.thread)){
    if(s.panel!=='shipping')await nav('Caixa de remessas');
    else{const manifest=require('./operar-manifesto.cjs'),names=await evaluate(manifest.choices),cargo=await evaluate("Object.entries(ultimoEstadoObservado.bag).filter(([id,n])=>id.startsWith('item_material_')&&!/spore|mycel|bromecian|blackstone|mithril|star_iron/.test(id)&&n>0).sort((a,b)=>a[1]-b[1]).map(([id,n])=>({name:Aldeia.label(id),n}))"),row=cargo.find(r=>names.includes(r.name));if(row){await manifest.send({evaluate,label},row.name,row.n);event('Abrir espaço para suprimentos do Ancião',{...row,before:s.freeSlots,after:(await read()).freeSlots});explicit=true;}}
   }else if(c.thread<8-c.mp&&c.queued>0){
    await close();await press('i','KeyI');if((await buttons()).includes('Mochila'))await label('Mochila');const op='Recolher · Fio de micélio';
    if((await buttons()).includes(op)){await use(op);const after=await sample(evaluate);event('Saque recuperado para preparar poções',{before:c,after});}await close();
   }else if(s.panel!=='workshop')await nav('Oficina');
   else{const op=s.station!==4?'Alquimia':opts.find(n=>/^Recolher · Poção pequena de mana/i.test(n))||opts.find(n=>/^Fabricar · Poção pequena de mana/i.test(n));if(op&&opts.includes(op)){await use(op);event('Lote de poções para o Ancião',{op,before:c,after:await sample(evaluate)});}}
  }else if(c.staff<100){
   if(s.scene!=='town')await map('Cindar’s Hope');
   else if(s.panel!=='market')await nav('Mercado');
   else if(s.shop==='shop_weapons_armor'&&s.hour>=9&&s.hour<17){
    await close();await press('i','KeyI');if((await buttons()).includes('Equipamento e reparo'))await label('Equipamento e reparo');const op=(await buttons()).find(n=>/^Reparar .*cajado.*mete[oó]r/i.test(n));if(op){await use(op);const after=await sample(evaluate);event('Cajado meteórico reparado no balcão',{before:c,after,price:c.gold-after.gold});}await close();
   }else if(opts.includes('Banca de armas e armaduras'))await use('Banca de armas e armaduras');
   else if(s.shop==='shop_weapons_armor'&&opts.includes('Aguardar 1 hora'))await use('Aguardar 1 hora');
   else if(opts.includes('Escolher comerciante'))await use('Escolher comerciante');
  }else{outfitted=true;event('Preparo para o Ancião concluído',{run:s.run,day:s.day,weapon:s.weapon,stats:c,healthPotions:s.potions});await capture('pos-correcoes/'+name+'/preparo-do-anciao');}
  return {explicit,action};
 }
 async function duel({s,nav,buttons,usePotion,press,close,label,read,prepareSpell,sleep,event,capture,name,evaluate,click,endgame}){
  let explicit=false,action='Duelo mágico do Ancião';const c=await sample(evaluate),boss=s.guardians[0];
  if(c.mp&&s.mana<55){
   await close();await press('i','KeyI');if((await buttons()).includes('Mochila'))await label('Mochila');
   for(let i=0;i<20&&await evaluate("!!document.querySelector('#bag-prev:enabled')");i++)await click('#bag-prev');
   let found=false;for(let i=0;i<20;i++){found=await evaluate("[...document.querySelectorAll('button[data-slot]')].some(e=>{if(!/^Poção pequena de mana$/i.test(e.firstChild?.textContent.trim()))return false;e.click();return true;})");if(found||!await evaluate("!!document.querySelector('#bag-next:enabled')"))break;await click('#bag-next');}
   if(found&&(await buttons()).includes('Consumir')){await label('Consumir');const after=await sample(evaluate);event('Mana alquímica usada diante do Ancião',{run:s.run,floor:s.floor,boss,visible:s.distance,before:c,after});explicit=after.mp===c.mp-1;}await close();
  }else if(s.hp<64&&s.potions)explicit=await usePotion();
  else {
   const seen=await endgame.locateGuardian({evaluate,event,s,nav,close});if(!seen)await nav('Descer um andar');
   if(s.threat&&s.energy>=5&&performance.now()-lastGuard>1000){await press('Shift','ShiftLeft');lastGuard=performance.now();action='Bloqueio';}
   else if(s.spell!=='spell_ice_spike')explicit=await prepareSpell('spell_ice_spike');
   else if(s.mana>=23&&s.distance!=null&&performance.now()-lastCast>850){await press('f','KeyF');lastCast=performance.now();action='Magia';}
   else if(s.distance!=null&&s.distance<120&&s.energy>=8){await press('x','KeyX');action='Ataque';}
  }
  return {explicit,action};
 }
 return {ready:()=>outfitted,prepare,duel};
};
