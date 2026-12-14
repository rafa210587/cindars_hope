'use strict';

module.exports=function expedition(trace){
 const arrivals=new Set(trace.filter(e=>e.action==='Entrada da expedição de aço').map(e=>e.run+'-'+e.floor));
 let wins=new Map(trace.filter(e=>e.action==='Entrada da expedição de aço').map(e=>[e.run+'-'+e.floor,e.kills]));
 let proven=trace.some(e=>e.action==='Travessia da expedição de aço concluída');
 let lastCast=-Infinity;
 const breakages=new Set(trace.filter(e=>e.action==='Espada de aço quebrada em combate').map(e=>e.run));
 let lastMeal=-Infinity;
 async function step({s,nav,map,buttons,close,label,read,press,equip,prepareSpell,usePotion,event,capture,name,active,evaluate,click}){
  const opts=await buttons();let explicit=false, action='Expedição de aço e gelo';
  async function use(op){await label(op);explicit=true;await close();}
  const broken=await evaluate("ultimoEstadoObservado.adv.durability.weapon_sword_steel<=0");
  let meal;
  if(s.hunger<70&&active()-lastMeal>9000){
   lastMeal=active();meal=await evaluate("(()=>{const s=ultimoEstadoObservado;return Object.keys(s.bag).filter(id=>s.bag[id]>0&&Mochila.consumable(id)&&!id.includes('agua_viva')).map(id=>[id,Mochila.recovery(s,id).hunger||0]).filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1])[0]?.[0]||'';})()");
  }
  if(meal){
   await close();await press('i','KeyI');if((await buttons()).includes('Mochila'))await label('Mochila');
   for(let i=0;i<16&&await evaluate("!!document.querySelector('#bag-prev:enabled')");i++)await click('#bag-prev');
   for(let i=0;i<16;i++){const selected=await evaluate("(()=>{const s=ultimoEstadoObservado,b=[...document.querySelectorAll('button[data-slot]')].find(b=>s.pack[Number(b.dataset.slot)]?.id==="+JSON.stringify(meal)+");if(b)b.click();return !!b;})()");
    if(selected){if((await buttons()).includes('Consumir')){await label('Consumir');explicit=true;const after=await read();event('Alimento consumido na expedição',{id:meal,day:s.day,floor:s.floor,before:s.hunger,after:after.hunger,energy:[s.energy,after.energy]});}break;}
    if(!await evaluate("!!document.querySelector('#bag-next:enabled')"))break;await click('#bag-next');
   }await close();
  }else if(broken&&s.scene==='cave'){
    if(!breakages.has(s.run)){breakages.add(s.run);event('Espada de aço quebrada em combate',{run:s.run,floor:s.floor,weapon:s.weapon,integrity:s.integrity,stats:await evaluate("Aventura.stats(ultimoEstadoObservado).filter(r=>['reach','attack','stamina','speed'].includes(r.id))")});await capture('pos-correcoes/'+name+'/espada-quebrada');}
    if(s.weapon==='weapon_sword_steel')explicit=await equip(/^Principal · Adaga de cobre/i);
    else if(s.panel==='ascent'&&opts.includes('Retornar à superfície'))await use('Retornar à superfície');
    else {await nav('Subir um andar');if(s.distance!=null&&s.distance<80&&s.energy>8){await press('x','KeyX');action='Ataque';}}
  }else if(broken&&s.scene==='town'){
    if(s.hour<9||s.hour>=17){if(s.panel==='market'&&opts.includes('Aguardar 1 hora'))await use('Aguardar 1 hora');else await nav('Mercado');}
    else if(!(await evaluate("(()=>{const s=ultimoEstadoObservado;return s.village.shop==='shop_weapons_armor'&&Aldeia.shopLocal(s,s.village.shop)})()"))){
      if(s.panel!=='market')await nav('Mercado');
      else if(opts.includes('Banca de armas e armaduras')){await label('Banca de armas e armaduras');explicit=true;}
      else if(opts.includes('Escolher comerciante')){await label('Escolher comerciante');explicit=true;}
    }else{const before=s.gold;explicit=await equip(/^Reparar .*espada de a[çc]o/i);if(explicit)event('Reparo da espada de aço na cidade',{before,after:(await read()).gold,integrity:await evaluate("ultimoEstadoObservado.adv.durability.weapon_sword_steel")});}
  }else if(broken||s.scene==='interior'){await map('Cindar’s Hope');}
  else if(s.weapon!=='weapon_sword_steel'&&s.weapon!=='weapon_sword_mithril'){
    explicit=await equip(/^Principal · Espada de a[çc]o/i);
    if(explicit){const after=await read();event('Espada de aço empunhada na expedição',{from:s.weapon,to:after.weapon,integrity:after.integrity});}
  }else if(s.spell!=='spell_ice_nova'){
    explicit=await prepareSpell('spell_ice_nova');
  }else if(s.scene!=='cave'){
    if(s.scene==='farm'&&(s.hp<75||s.energy<50||s.fatigue>55)){if(s.panel!=='bed')await nav('Descanso');else if(opts.includes('Dormir até amanhã'))await use('Dormir até amanhã');}
    else await map(s.scene==='farm'?'Caverna':'Fazenda');
  }else if(s.floor<50||s.floor>55){
    if(s.panel!=='ascent')await nav('Subir um andar');else if(opts.includes('Marco · andar 50'))await use('Marco · andar 50');
  }else{
    const key=s.run+'-'+s.floor;
    if(!arrivals.has(key)){arrivals.add(key);wins.set(key,s.kills);event('Entrada da expedição de aço',{run:s.run,floor:s.floor,kills:s.kills,weapon:s.weapon,spell:s.spell});}
    if(s.floor>=54&&!proven){proven=true;event('Travessia da expedição de aço concluída',{run:s.run,floor:s.floor,kills:s.kills});await capture('pos-correcoes/'+name+'/travessia-com-espada');}
    if(s.hp<61&&s.potions)explicit=await usePotion();
    else if(!s.guardians?.length&&(s.kills-wins.get(key)>=4||s.enemies===0)){
      if(s.panel==='descent'&&opts.includes('Descer ao andar '+(s.floor+1)))await use('Descer ao andar '+(s.floor+1));
      else{await nav('Descer um andar');if(s.distance!=null&&s.distance<75&&s.energy>=6){await press('x','KeyX');action='Ataque';}}
    }else{
      await nav('Combate');
      if(s.distance!=null&&s.distance<150&&s.mana>=22&&active()-lastCast>3500){await press('f','KeyF');lastCast=active();action='Magia';explicit=true;}
      else if(s.distance!=null&&s.distance<95&&s.energy>=15){await press('x','KeyX');action='Ataque';explicit=true;}
      else if(s.threat&&s.energy>6){await press('Shift','ShiftLeft');action='Bloqueio';explicit=true;}
    }
  }
  return {explicit,action};
 }
 return {step,done:()=>proven};
};
