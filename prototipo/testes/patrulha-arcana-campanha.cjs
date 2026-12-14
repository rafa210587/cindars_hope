'use strict';
module.exports=function createPatrol(trace,lateGame=false){
 const casts=new Set(trace.filter(e=>e.action==='Magia demonstrada na patrulha').map(e=>e.id));
 const floorPatrol=new Map(trace.filter(row=>row.action==='Início do trecho arcano').map(row=>[row.run+'-'+row.floor,row]));
 let provisioning=lateGame,healingCast=0,purified=0;
 let lastTravel=0,attempt=0;
 const melee=require('./ritmo-campanha.cjs')(trace);
 const capstone='magic_capstone_elemental_confluence';
 const magicNodes=[capstone,'magic_slowing_sigils','magic_elemental_ward','magic_lightning_chain','magic_toxic_cloud','magic_ice_bind','magic_fire_spark','magic_quick_channel','magic_arcane_edge','magic_mana_well','magic_arcane_bolt_mastery'];
 let seedProven=trace.some(row=>row.action==='Semente de Senya consumida'),nextSeedCast=0;
 const bowChallenge=lateGame?require('./arco-da-expedicao-campanha.cjs')(trace):null;
 const bossPrep=lateGame?require('./preparo-anciao-campanha.cjs')(trace):null;
 const transect=lateGame?require('./faixas-magicas-campanha.cjs')(trace):null;
 const outfitter=lateGame?require('./forja-magica-campanha.cjs')(trace):null;
 const alchemy=lateGame?require('./alquimia-de-campo-campanha.cjs')(trace):null;
 const endgame=lateGame?require('./arsenal-magico-campanha.cjs')(trace):null;
 const spellPlan=['spell_flame_cone','spell_heal','spell_arcane_barrier','spell_ice_nova','spell_ice_spike','arcane_projectile','spell_minor_heal','spell_fireball'];
 return async function step({s,nav,map,buttons,usePotion,press,close,label,read,equip,prepareSpell,sleep,event,capture,name,active,evaluate,click}){
  if(lateGame&&s.scene!=='cave'&&!s.potions&&s.gold>=450)provisioning=true;
  let explicit=false,action='Patrulha arcana';
   if(lateGame&&s.scene==='cave'&&!floorPatrol.has(s.run+'-'+s.floor)){
   const entry={run:s.run,floor:s.floor,kills:s.kills,enemies:s.enemies,life:s.hp,mana:s.mana,weapon:s.weapon,guardians:s.guardians};floorPatrol.set(s.run+'-'+s.floor,entry);event('Início do trecho arcano',entry);
 }
 const physicalBoss=lateGame&&s.floor===100&&s.scene==='cave'&&s.guardians.length;
 const opening=floorPatrol.get(s.run+'-'+s.floor),canAdvance=lateGame&&opening&&s.kills-opening.kills>=7&&!s.guardians.length;
 const opts=await buttons(),use=async text=>{await label(text);explicit=true;};
  const blade=await evaluate("Object.entries(ultimoEstadoObservado.adv.durability).filter(([id,hp])=>id.startsWith('weapon_sword_')&&hp>0).map(([id])=>id)");
  const reserve=lateGame&&outfitter.done()?'weapon_staff_meteoric':blade.includes(s.weapon)?s.weapon:['weapon_sword_steel','weapon_sword_mithril','weapon_sword_iron'].find(id=>blade.includes(id));
  const highest=Math.max(95,...[...floorPatrol.values()].map(x=>x.floor));
  const desiredFloor=lateGame?(highest>=96?100:95):active()>=2040000?95:active()>=1620000?75:active()>=1200000?55:active()>=900000?35:15;
  const magicStage=lateGame||active()>=1440000;
  if(s.scene==='farm'&&(s.hp<85||s.energy<43||magicStage&&s.mana<90)){
   if(s.panel==='bed'){await use('Dormir até amanhã');await close();}else await nav('Descanso');
    }else if(lateGame&&s.bossKills.enemy_draconic_elder>=3){return bowChallenge.step({s,nav,map,buttons,usePotion,press,close,label,read,equip,prepareSpell,sleep,event,capture,name,active,evaluate,click});
  }else if(lateGame&&(s.run>=37||active()>840000)&&!alchemy.done()){return alchemy.step({s,nav,map,buttons,usePotion,press,close,label,read,equip,prepareSpell,sleep,event,capture,name,active,evaluate,click});
  }else if(lateGame&&alchemy.done()&&highest>=101&&!outfitter.done()){return outfitter.step({s,nav,map,buttons,usePotion,press,close,label,read,equip,prepareSpell,sleep,event,capture,name,evaluate,click});
  }else if(lateGame&&outfitter.done()&&(transect.done()||active()>=1750000)&&!bossPrep.ready()){return bossPrep.prepare({s,nav,map,buttons,usePotion,press,close,label,read,equip,prepareSpell,sleep,event,capture,name,evaluate,click});
  }else if(lateGame&&provisioning&&s.scene!=='cave'){
   if(s.freeSlots<1&&!s.potions&&s.gold>=150){
    if(s.scene!=='farm')await map('Fazenda');
    else if(s.panel!=='shipping')await nav('Caixa de remessas');
    else{
     const manifest=require('./operar-manifesto.cjs'),names=await evaluate(manifest.choices);
     const cargo=await evaluate("Object.entries(ultimoEstadoObservado.bag).filter(([id,n])=>['item_material_leather','item_material_fiber','item_material_chitin','item_material_stone','item_material_gears','item_material_sinew','item_material_rot_gland','item_material_shade_ash'].includes(id)&&n>0).map(([id,n])=>({name:Aldeia.label(id),n})).sort((a,b)=>a.n-b.n)");
     const row=cargo.find(r=>names.includes(r.name));
     if(row){await manifest.send({evaluate,label},row.name,row.n);const after=await read();event('Carga comum despachada para liberar a mochila',{item:row.name,quantity:row.n,before:s.freeSlots,after:after.freeSlots});explicit=true;}
    }
   }else if(s.gold<150||s.potions>=(s.gold>1200?16:5)){
    event('Provisões para as bandas finais',{gold:s.gold,potions:s.potions,free:s.freeSlots});provisioning=false;await close();
   }else if(s.scene!=='town')await map('Cindar’s Hope');
   else if(s.panel!=='market')await nav('Mercado');
   else if(s.shop==='shop_general_store'&&opts.includes('Comprar · Poção de vida'))await use('Comprar · Poção de vida');
   else if(opts.includes('Banca de mantimentos'))await use('Banca de mantimentos');
   else if(s.shop==='shop_general_store'&&opts.includes('Ver mercadorias'))await use('Ver mercadorias');
   else if(s.shop==='shop_general_store'&&opts.includes('Aguardar 1 hora'))await use('Aguardar 1 hora');
   else if(opts.includes('Escolher comerciante'))await use('Escolher comerciante');
    }else if(lateGame&&s.scene==='town'&&s.barrier<29&&purified!==s.run){
   if(s.panel!=='shrine')await nav('Fonte de Anya');else if(opts.includes('Purificação avançada')){await use('Purificação avançada');purified=s.run;event('Bênção profunda antes da expedição',{run:s.run,day:s.day,shield:(await read()).barrier});await close();}
  }else if(!s.spells.includes('spell_flame_cone')||!s.spells.includes('spell_heal')){
   if(s.scene==='farm')await map('Cindar’s Hope');
   else{
    const approach=opts.find(n=>/^(Ir a |Caminhar até · |Abrir · |Atravessar · )Arquivo de Thalindra$/.test(n)),book=opts.find(n=>n.startsWith('Aprender ')),merchant=opts.find(n=>/^(Consultar o comércio de|Negociar com) Thalindra/.test(n));
    if(s.scene==='town'&&(s.hour<10||s.hour>=17)){if(opts.includes('Aguardar 1 hora'))await use('Aguardar 1 hora');else await nav('Mercado');}
    else if(s.panel==='market'&&s.shop==='shop_thalindra'&&book){await use(book);const after=await read();event('Grimório completado no Arquivo',{book,before:s.spells,after:after.spells,goldBefore:s.gold,goldAfter:after.gold});}
    else if(s.scene==='town'&&s.panel==='market'){await close();await nav('Distritos e endereços');}
    else if(merchant)await use(merchant);
    else if(approach)await use(approach);
    else if(s.scene==='town'&&s.panel==='doors'&&opts.includes('Praça central'))await use('Praça central');
    else if(s.scene==='town'&&(!s.panel||s.panel==='travel'))await nav('Distritos e endereços');
    else if(s.scene==='interior'&&performance.now()-lastTravel>5000){await close();await press('m','KeyM');if((await buttons()).includes('Thalindra Véu-de-Lua'))await use('Thalindra Véu-de-Lua');else await close();lastTravel=performance.now();}
   }
  }else if(magicStage&&(!s.variants.magic||s.ranks[capstone]<3)){
   action='Treino da Confluência';
   if(s.variants.melee){
    if(s.scene!=='town')await map(s.scene==='cave'?'Fazenda':'Cindar’s Hope');
    else if(s.panel!=='shrine')await nav('Fonte de Anya');
    else{
     const op=opts.includes('Confirmar redistribuição')?'Confirmar redistribuição':'Redistribuir pontos';
     if(opts.includes(op)){await use(op);const after=await read();event('Redistribuição para a Confluência',{op,before:s.points,after:after.points,gold:after.gold});if(!after.variants.melee)await close();}
    }
   }else{
    await close();await press('u','KeyU');await click('#tree-magic');
    for(const id of magicNodes){
     await evaluate('document.getElementById('+JSON.stringify('skill-')+'+'+JSON.stringify(id)+').click()');
     const choices=await buttons(),op=s.ranks[capstone]>=3?choices.find(x=>x==='Afinidade · senya'):choices.find(x=>x.startsWith('Treinar '));
     if(!op)continue;
     await use(op);const after=await read();
     event('Treino mágico pela árvore',{id,op,rank:after.ranks[id],points:after.points,variant:after.variants.magic});
     if(after.variants.magic)await capture('pos-correcoes/'+name+'/confluencia-r3');
     break;
    }
    await close();
   }
  }else if(lateGame&&endgame.needsTraining(s)){return endgame.train({s,press,close,label,read,event,evaluate,click,buttons,capture,name});
  }else if(!magicStage&&active()>115000&&!melee.trained(s)){return melee.train({s,nav,map,buttons,press,close,label,read,equip,event,evaluate,click,capture,name});
    }else if(lateGame&&s.scene==='cave'&&s.hp<65&&s.mana>=32&&performance.now()-healingCast>1700){
   if(s.spell!=='spell_heal')explicit=await prepareSpell('spell_heal');
   else{await close();await press('f','KeyF');await sleep(250);const after=await read();healingCast=performance.now();explicit=after.hp>s.hp||after.mana<s.mana-2;event('Cura na rota física',{run:s.run,floor:s.floor,hpBefore:s.hp,hpAfter:after.hp,manaBefore:s.mana,manaAfter:after.mana,feedback:after.feedback});}
  }else if(lateGame&&s.scene==='cave'&&s.hp<46&&s.potions)explicit=await usePotion();
  else if(s.scene==='cave'&&s.hp<=26){
   if(!lateGame)await map('Fazenda');else if(s.panel==='ascent'&&opts.includes('Retornar à superfície')){await use('Retornar à superfície');await close();}
   else{await nav('Subir um andar');if(s.threat&&s.canDodge&&s.energy>15){await press(' ','Space');action='Esquiva para a escada';}}
  }
  else if(!reserve&&s.gold>=300){
   action='Reparo da espada na banca';
   if(lateGame&&s.scene==='cave'){if(s.panel==='ascent'&&opts.includes('Retornar à superfície')){await use('Retornar à superfície');await close();}else await nav('Subir um andar');}
   else if(s.scene!=='town')await map(s.scene==='cave'?'Fazenda':'Cindar’s Hope');
   else if(s.panel!=='market')await nav('Mercado');
   else if(s.shop==='shop_weapons_armor'&&s.hour>=9&&s.hour<17){
    await close();await press('i','KeyI');if((await buttons()).includes('Equipamento e reparo'))await label('Equipamento e reparo');
    const op=(await buttons()).find(x=>/^Reparar Espada de aço/i.test(x));
    if(op){await use(op);const after=await read();event('Espada quebrada reparada',{before:s.steel,after:after.steel,cost:s.gold-after.gold,day:s.day});}
    await close();
   }else if(opts.includes('Banca de armas e armaduras'))await use('Banca de armas e armaduras');
   else if(s.shop==='shop_weapons_armor'&&opts.includes('Aguardar 1 hora'))await use('Aguardar 1 hora');
   else if(opts.includes('Escolher comerciante'))await use('Escolher comerciante');
  }
  else if(s.scene!=='cave')await map(s.scene==='farm'?'Caverna':s.scene==='interior'?'Cindar’s Hope':'Fazenda');
  else if(reserve&&s.weapon!==reserve){const pattern={weapon_staff_meteoric:/^Principal · Cajado .*mete[oó]r/i,weapon_sword_steel:/^Principal · Espada de aço/i,weapon_sword_mithril:/^Principal · Espada de mithril/i,weapon_sword_iron:/^Principal · Espada de ferro/i}[reserve];explicit=await equip(pattern);if(explicit){const after=await read();event('Espada preparada para o grimório',{before:s.weapon,after:after.weapon,integrity:after.integrity});}}
  else if(lateGame&&outfitter.done()&&!transect.done()&&!bossPrep.ready()){return transect.step({s,nav,map,buttons,usePotion,press,close,label,read,prepareSpell,sleep,event,capture,name,evaluate,endgame});}
  else if(magicStage&&!seedProven){
   if(s.spell!=='spell_fireball')explicit=await prepareSpell('spell_fireball');
   else if(s.mana<26)await map('Fazenda');
   else if(performance.now()>nextSeedCast){
    const inspect=()=>evaluate("(()=>{const s=ultimoEstadoObservado,a=s.adv;return {mana:s.mana,rank:a.confluence?.rank,until:a.confluence?.until,clock:a.clock,lockout:a.confluence?.lockout,price:Aventura.spellCost(s,a.spell).mana,ledger:a.confluence?.ledger};})()");
    const before=await inspect();await press('f','KeyF');await sleep(350);const after=await inspect();nextSeedCast=performance.now()+950;
    explicit=after.mana<before.mana-1;
    if(explicit)event('Conjuração pela Confluência',{before,after,floor:s.floor});
    if(after.lockout>after.clock){seedProven=true;event('Semente de Senya consumida',{before,after,floor:s.floor});await capture('pos-correcoes/'+name+'/semente-consumida');}
   }
  }else if(lateGame&&bossPrep.ready()&&s.floor===100&&s.guardians.length){return bossPrep.duel({s,nav,map,buttons,usePotion,press,close,label,read,prepareSpell,sleep,event,capture,name,evaluate,click,endgame});
  }else if(s.floor<desiredFloor&&s.checkpoints.includes(desiredFloor)){
   if(s.panel!=='ascent')await nav('Subir um andar');
   else if(opts.includes('Marco · andar '+desiredFloor)){await use('Marco · andar '+desiredFloor);await close();event('Etapa da patrulha arcana',{from:s.floor,to:(await read()).floor,day:s.day});}
  }
  else if(s.floor<101&&(!s.enemies||canAdvance)){if(s.panel!=='descent'){await nav('Descer um andar');if(lateGame&&await endgame.castSkill({s,press,event,read,sleep,capture,name}))return {explicit:true,action:'Habilidade mágica a caminho da escada'};if(s.threat&&s.canDodge&&s.energy>=15){await press(' ','Space');action='Esquiva';}else if(s.distance!=null&&s.distance<88&&s.energy>=8){await press('x','KeyX');action='Ataque';}}else{const op=opts.find(n=>n.startsWith('Descer ao andar'));if(op){await use(op);await close();}}}
  else{
   const desired=spellPlan.find(id=>!casts.has(id))||(s.hp<70?'spell_heal':s.distance!=null&&s.distance<175?'spell_flame_cone':'spell_ice_spike');
   if(s.spell!==desired){explicit=await prepareSpell(desired);}
   else{
    if(physicalBoss){
     const clicked=await endgame.locateGuardian({evaluate,event,s,nav,close});if(!clicked)await nav('Descer um andar');
    }else await nav('Combate');
    if(melee.trained(s)&&await melee.fight({s,press,read,event,evaluate,sleep,capture,name}))return {explicit:true,action:'Defesa e contra-ataque de Kanthor'};
    if(lateGame&&await endgame.castSkill({s,press,event,read,sleep,capture,name}))return {explicit:true,action:'Habilidade mágica equipada'};
    if(magicStage&&seedProven&&await melee.fight({s,press,read,event,evaluate,sleep,capture,name,guardOnly:true}))return {explicit:true,action:'Defesa durante a patrulha mágica'};
    if(s.mana>=(physicalBoss?46:15)&&performance.now()>attempt&&(s.distance!=null||/heal|barrier/.test(desired))){
     await press('f','KeyF');await sleep(1400);const after=await read();attempt=performance.now()+1800;
     if(after.mana<s.mana-2){if(!casts.has(desired)){event('Magia demonstrada na patrulha',{id:desired,stage:s.floor,before:s.mana,after:after.mana,lifeBefore:s.hp,lifeAfter:after.hp,feedback:after.feedback,weapon:s.weapon});if(desired==='spell_flame_cone')await capture('pos-correcoes/'+name+'/cone-de-chamas');}casts.add(desired);explicit=true;}
     action='Magia';
    }else if(s.threat&&s.canDodge&&s.energy>=15){await press(' ','Space');action='Esquiva';}
    else if(s.distance!=null&&s.distance<90&&s.energy>=7){await press('x','KeyX');action='Ataque';}
   }
  }
  return {explicit,action};
 };
};
