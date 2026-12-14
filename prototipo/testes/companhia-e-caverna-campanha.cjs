'use strict';
module.exports=function campaign(trace){
 let delivered=trace.some(r=>r.action==='Primeira tarefa da companheira na jornada'),supplied=trace.some(r=>r.action==='Equipamento e provisões R17');
 const wool=require('./ovelhas-e-tecelagem-campanha.cjs')(trace);
 const effects=require('./sangramento-e-chama-campanha.cjs')(trace);
 const festivals=require('./escolta-e-companheiros-campanha.cjs')(trace);
 const tovin=require('./cartas-de-tovin-campanha.cjs')(trace);
 const steel=require('./expedicao-de-aco-campanha.cjs')(trace);
 let lastCharterAttempt=0,returnLater=trace.some(e=>e.action==='Carta comercial registrada para retorno');
 const zrix=require('./resgate-zrix-campanha.cjs')(trace);
 const visited=new Set(trace.filter(r=>r.action==='Percurso intermediário R17').map(r=>r.floor));
 return async function step({s,nav,map,buttons,usePotion,press,close,label,read,equip,prepareSpell,sleep,event,capture,name,evaluate,click,active}){
  let explicit=false,action='Jornada da companheira';const opts=await buttons(),use=async op=>{await label(op);explicit=true;};
  const social=()=>evaluate("(()=>{const s=globalThis.ultimoEstadoObservado||Estado.carregar('campanha'),v=s.village;return {day:s.day,role:v.companions?.npc_dagna??null,focus:v.focus,stock:v.chest,job:v.lastJob||null,bag:s.bag,friend:v.friend.npc_dagna};})()");
  const c=await social();if(s.scene!=='cave'&&!s.corpse&&s.gold>500&&(s.potions<5||s.arrows<15))supplied=false;
  if(c.role!==8&&!delivered){
   if(s.scene!=='town')await map('Cindar’s Hope');
   else if(s.panel!=='companions')await nav('Companheiros');
   else{const op=opts.find(n=>/^Convidar · Dagna/.test(n))||(c.focus!=='npc_dagna'?opts.find(n=>/^Dagna/.test(n)):'Mineração');if(op&&opts.includes(op)){await use(op);const after=await social();event('Dagna recrutada e designada',{op,old:c.role,new:after.role,friend:after.friend,day:s.day});if(after.role===8){await capture('pos-correcoes/'+name+'/dagna-mineradora');await close();}}}
  }else if(!delivered){
   if(s.scene!=='farm')await map('Fazenda');else if(s.panel!=='bed')await nav('Descanso');else if(opts.includes('Dormir até amanhã')){await use('Dormir até amanhã');const after=await social();event('Primeira tarefa da companheira na jornada',{before:c,after,feedback:(await read()).feedback});delivered=after.day>c.day;await close();}
  }else if((s.run>=61||visited.has(98))&&!zrix.complete()){return zrix.step({s,nav,map,buttons,usePotion,press,close,label,read,equip,prepareSpell,sleep,event,capture,name,evaluate,click,active});
  }else if(zrix.complete()&&(visited.has(98)||active()>=950000)&&!wool.complete()){return wool.step({s,nav,map,buttons,usePotion,press,close,label,read,equip,prepareSpell,sleep,event,capture,name,evaluate,click});
  }else if(!effects.trained(s)){return effects.train({s,nav,buttons,press,close,label,read,evaluate,click,event,capture,name});
  }else if(!supplied){
   if((s.freeSlots<2&&!s.potions||s.freeSlots<1&&!s.arrows)&&s.scene!=='cave'){
    if(s.scene!=='farm')await map('Fazenda');else if(s.panel!=='shipping')await nav('Caixa de remessas');else{
     const manifest=require('./operar-manifesto.cjs'),names=await evaluate(manifest.choices),cargo=await evaluate("Object.entries(ultimoEstadoObservado.bag).filter(([id,n])=>id.startsWith('item_material_')&&!/spore|mycel|bromecian|blackstone|mithril|star_iron/.test(id)&&n>0).sort((a,b)=>a[1]-b[1]).map(([id,n])=>({name:Aldeia.label(id),n}))"),row=cargo.find(r=>names.includes(r.name));
     if(row){await manifest.send({evaluate,label},row.name,row.n);explicit=true;event('Espaço para suporte comprado',{...row,before:s.freeSlots,after:(await read()).freeSlots});}
    }
   }else if(s.scene!=='town')await map('Cindar’s Hope');else if(s.panel!=='market')await nav('Mercado');
   else if(s.potions<20&&s.shop==='shop_general_store'&&opts.includes('Comprar · Poção de vida'))await use('Comprar · Poção de vida');
   else if(s.potions<20&&opts.includes('Banca de mantimentos'))await use('Banca de mantimentos');
   else if(s.potions>=20&&s.arrows<110&&s.shop==='shop_weapons_armor'&&opts.includes('Comprar · Flecha de madeira ×10'))await use('Comprar · Flecha de madeira ×10');
   else if(s.potions>=20&&s.shop==='shop_weapons_armor'&&s.hour>=9&&s.hour<17&&s.arrows>=110){
    await close();await press('i','KeyI');if((await buttons()).includes('Equipamento e reparo'))await label('Equipamento e reparo');const op=(await buttons()).find(n=>/^Reparar .*arco.*mete[oó]r/i.test(n));if(op)await use(op);await close();const after=await read();supplied=after.meteorDur>=70;if(supplied)event('Equipamento e provisões R17',{day:s.day,hpPotions:s.potions,arrows:s.arrows,integrity:after.meteorDur,gold:after.gold});
   }else if(s.potions>=20&&opts.includes('Banca de armas e armaduras'))await use('Banca de armas e armaduras');
   else if(s.potions>=20&&s.shop==='shop_general_store'&&opts.includes('Escolher comerciante'))await use('Escolher comerciante');
   else if(s.shop!==(s.potions<20?'shop_general_store':'shop_weapons_armor')&&opts.includes('Escolher comerciante'))await use('Escolher comerciante');
   else if(opts.includes('Aguardar 1 hora'))await use('Aguardar 1 hora');else if(opts.includes('Escolher comerciante'))await use('Escolher comerciante');
  }else if(s.armor!=='item_armor_medium_bromecian'&&c.bag.item_armor_medium_bromecian){
   const def=()=>evaluate("Aventura.stats(ultimoEstadoObservado).find(r=>r.id==='defense').value"),before=await def();explicit=await equip(/^Equipar .*bromecian/i);if(explicit){const after=await read();event('Armadura de expedição rastreada',{from:s.armor,to:after.armor,before,after:await def()});}
  }else if(c.bag.item_acc_amulet_kanthor&&await evaluate("ultimoEstadoObservado.adv.worn.amulet!=='item_acc_amulet_kanthor'")){
   explicit=await equip(/^Equipar .*(amuleto|amulet).*kanthor/i);if(explicit)event('Proteção de Kanthor para as passagens',{armor:s.armor});
  }else if(wool.complete()&&(!festivals.has('fq_caravana')||!festivals.companions())&&(s.scene!=='cave'||await evaluate('!!ultimoEstadoObservado.adv.festivalMatch'))){
   return festivals.step({s,nav,map,buttons,close,label,read,equip,press,event,capture,name,evaluate,usePotion});
  }else if(festivals.companions()&&s.scene!=='cave'&&((c.bag.item_animal_feed||0)<2||s.panel==='animals'&&(c.bag.item_animal_feed||0)<20)){
   if(s.scene==='interior')await map('Cindar’s Hope');else if(s.scene!=='farm')await map('Fazenda');else if(s.panel!=='animals')await nav('Criação de animais');
   else if(opts.includes('Comprar ração')){await use('Comprar ração');const after=await read();event('Reposição da reserva de ração',{day:s.day,before:c.bag.item_animal_feed||0,after:(await social()).bag.item_animal_feed,gold:[s.gold,after.gold]});}
  }else if(festivals.has('fq_caravana')&&!tovin.done()&&!returnLater&&s.scene!=='cave'&&active()<2100000){
   if(!lastCharterAttempt&&await evaluate('(ultimoEstadoObservado.village.chainLog.sq_tovin_3?.n||0)>=5'))lastCharterAttempt=performance.now();
   if(lastCharterAttempt&&performance.now()-lastCharterAttempt>100000){returnLater=true;event('Carta comercial registrada para retorno',{day:s.day,scene:s.scene,knownSignatures:5});}
   else return tovin.step({s,nav,map,buttons,close,label,read,press,evaluate,event,capture,name});
  }else if(festivals.has('fq_caravana')&&(tovin.done()||returnLater||active()>=2100000)&&!steel.done()){
   return steel.step({s,nav,map,buttons,close,label,read,press,equip,prepareSpell,usePotion,event,capture,name,active,evaluate,click});
  }else if(steel.done()&&!festivals.has('fq_torneio')){
   if(s.scene!=='cave'||await evaluate('!!ultimoEstadoObservado.adv.festivalMatch'))return festivals.step({s,nav,map,buttons,close,label,read,equip,press,event,capture,name,evaluate,usePotion});
   if(s.hp<65&&s.potions)explicit=await usePotion();else if(s.panel==='ascent'&&opts.includes('Retornar à superfície')){await use('Retornar à superfície');await close();}else{await nav('Subir um andar');if(s.distance!=null&&s.distance<85&&s.energy>=15){await press('x','KeyX');action='Ataque';}}
  }else if(s.scene==='farm'&&(s.hp<85||s.energy<65)){if(s.panel==='bed'){await use('Dormir até amanhã');await close();}else await nav('Descanso');}
  else if(s.scene!=='cave')await map(s.scene==='farm'?'Caverna':'Fazenda');
  else if(s.weapon!=='weapon_bow_meteoric')explicit=await equip(/^Principal · Arco .*mete[oó]r/i);
  else{
   const goal=!visited.has(97)?97:98;
   if(s.floor>=95&&s.floor<=100&&!visited.has(s.floor)){visited.add(s.floor);event('Percurso intermediário R17',{run:s.run,floor:s.floor,hp:s.hp,arrows:s.arrows,weapon:s.weapon});if(s.floor===97||s.floor===98)await capture('pos-correcoes/'+name+'/visita-'+s.floor);}
   if(s.hp<79&&s.potions)explicit=await usePotion();
   else if(!effects.done()&&await effects.combo({s,press,close,read,prepareSpell,sleep,event,capture,name,evaluate})){explicit=true;action='Combinação arco e chama';}
   else if(s.floor<95||s.floor>100){if(s.panel!=='ascent')await nav('Subir um andar');else if(opts.includes('Marco · andar '+(visited.has(97)&&!visited.has(98)?100:95))){await use('Marco · andar '+(visited.has(97)&&!visited.has(98)?100:95));await close();}}
   else if(s.floor!==goal){
    const up=s.floor>goal,station=up?'ascent':'descent',op=(up?'Subir ao andar ':'Descer ao andar ')+(s.floor+(up?-1:1));
    if(s.panel!==station){await nav(up?'Subir um andar':'Descer um andar');if(s.distance!=null&&s.distance<205&&s.arrows&&s.energy>=12){await press('x','KeyX');action='Ataque';}else if(s.threat&&s.energy>=5){await press('Shift','ShiftLeft');action='Bloqueio';}}
    else if(opts.includes(op)){await use(op);await close();}
   }else{await nav('Combate');if(s.distance!=null&&s.distance<310&&s.energy>10&&s.arrows){await press('x','KeyX');action='Ataque';}else if(s.mana>=25){await press('f','KeyF');action='Magia';}}
  }
  return {explicit,action};
 };
};
