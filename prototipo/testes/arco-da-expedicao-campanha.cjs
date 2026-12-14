'use strict';
module.exports=function createBowChallenge(trace){
 const vigil=require('./vigilia-depois-da-expedicao.cjs')(trace);
 const mark='ranged_marked_prey',shot='ranged_charged_shot',ids=[mark,shot],skill=id=>'skill_'+id;
 let markProof=trace.some(r=>r.action==='Presa marcada no combate orgânico');
 const loggedFloors=new Set(trace.filter(r=>r.action==='Travessia final do atirador').map(r=>r.to));
 let banked=trace.some(r=>r.action==='Arco reparado para a contraprova'),lastMark=0,lastShot=0;
 const tested=new Set(trace.filter(r=>r.action==='Soltura física do Disparo Carregado'&&r.consumed===1).map(r=>r.hold));
 async function step({s,nav,map,buttons,usePotion,press,close,label,read,equip,sleep,event,capture,name,evaluate,click}){
  let explicit=false,action='Expedição de arco';const opts=await buttons(),use=async op=>{await label(op);explicit=true;};
  const select=id=>evaluate('document.getElementById('+JSON.stringify('skill-'+id)+').click()');
  if(markProof&&tested.size>=2&&s.run>=52){return vigil.step({s,nav,map,buttons,usePotion,press,close,label,read,sleep,event,capture,name,evaluate});}
  if(s.variants.magic){
   if(s.scene==='cave'){
    if(s.hp<60&&s.potions)explicit=await usePotion();else if(s.panel==='ascent'&&opts.includes('Retornar à superfície')){await use('Retornar à superfície');await close();}else{await nav('Subir um andar');if(s.distance!=null&&s.distance<95&&s.energy>8){await press('x','KeyX');action='Ataque';}}
   }else if(s.scene!=='town')await map('Cindar’s Hope');else if(s.panel!=='shrine')await nav('Fonte de Anya');
   else{const op=opts.includes('Confirmar redistribuição')?'Confirmar redistribuição':'Redistribuir pontos';if(opts.includes(op)){await use(op);event('Redistribuição de mago para atirador',{op,before:s.points,after:(await read()).points,coinsBefore:s.gold,coinsAfter:(await read()).gold});if(op.startsWith('Confirmar'))await close();}}
  }else if((s.ranks[mark]||0)<3||(s.ranks[shot]||0)<3||s.slots[0]!==skill(mark)||s.slots[1]!==skill(shot)){
   await close();await press('u','KeyU');await click('#tree-ranged');
   const missing=[...ids.filter(id=>(s.ranks[id]||0)<3),...['ranged_long_sight','ranged_steady_hand'].filter(id=>!s.ranks[id])];
   if(missing.length){for(const id of missing){await select(id);const op=(await buttons()).find(n=>n.startsWith('Treinar '));if(op){await use(op);const after=await read();event('Treino de marca e disparo',{id,before:s.ranks[id]||0,after:after.ranks[id],oldPoints:s.points,points:after.points});break;}}}
   else{const slot=s.slots[0]!==skill(mark)?0:1;await select(ids[slot]);explicit=await evaluate("(()=>{const e=document.querySelector('.training-detail select');if(!e)return false;e.value='av:bind:"+slot+"';e.dispatchEvent(new Event('change',{bubbles:true}));return true;})()");}
   await close();
  }else if(s.arrows<4&&s.scene==='cave'&&s.gold>100){
   banked=false;
   if(s.hp<60&&s.potions)explicit=await usePotion();
   else if(s.panel==='ascent'&&opts.includes('Retornar à superfície')){await use('Retornar à superfície');await close();}
   else{await nav('Subir um andar');if(s.distance!=null&&s.distance<240&&s.mana>22){await press('f','KeyF');action='Magia';}}
  }else if(!banked&&s.scene==='farm')await map('Cindar’s Hope');
  else if(!banked&&s.scene==='town'){
   if(s.panel!=='market')await nav('Mercado');
   else if(s.shop==='shop_weapons_armor'&&s.hour>=9&&s.hour<17){
    if(s.arrows<90&&opts.includes('Comprar · Flecha de madeira ×10'))await use('Comprar · Flecha de madeira ×10');
    else{await close();await press('i','KeyI');if((await buttons()).includes('Equipamento e reparo'))await label('Equipamento e reparo');const op=(await buttons()).find(n=>/^Reparar .*arco.*mete[oó]r/i.test(n));if(op)await use(op);const after=await read();if(after.meteorDur>s.meteorDur||!op&&after.meteorDur>0){banked=true;event('Arco reparado para a contraprova',{arrows:after.arrows,before:s.meteorDur,after:after.meteorDur,price:s.gold-after.gold});}await close();}
   }else if(opts.includes('Banca de armas e armaduras'))await use('Banca de armas e armaduras');
   else if(s.shop==='shop_weapons_armor'&&opts.includes('Aguardar 1 hora'))await use('Aguardar 1 hora');
   else if(opts.includes('Escolher comerciante'))await use('Escolher comerciante');
  }else if(s.weapon!=='weapon_bow_meteoric'){explicit=await equip(/^Principal · Arco .*mete[oó]r/i);}
  else if(s.scene!=='cave')await map(s.scene==='farm'?'Caverna':s.scene==='interior'?'Cindar’s Hope':'Fazenda');
  else if(tested.size>=2&&markProof&&(!loggedFloors.has(97)||!loggedFloors.has(98))&&s.scene==='cave'){
   const goal=loggedFloors.has(97)?98:97;
   if(s.hp<62&&s.potions)explicit=await usePotion();
   else if(s.floor===goal){loggedFloors.add(goal);event('Travessia final do atirador',{run:s.run,to:goal,hp:s.hp,arrows:s.arrows,gear:s.weapon});await capture('pos-correcoes/'+name+'/estrada-'+goal);}
   else if(s.floor<95||s.floor>100){if(s.panel!=='ascent')await nav('Subir um andar');else if(opts.includes('Marco · andar 95')){await use('Marco · andar 95');await close();}}
   else{const up=s.floor>goal,station=up?'ascent':'descent',op=(up?'Subir ao andar ':'Descer ao andar ')+(s.floor+(up?-1:1));if(s.panel!==station){await nav(up?'Subir um andar':'Descer um andar');if(s.distance!=null&&s.distance<230&&s.energy>10){await press('x','KeyX');action='Ataque';}else if(s.threat&&s.energy>5){await press('Shift','ShiftLeft');action='Bloqueio';}}else if(opts.includes(op)){await use(op);await close();const after=await read();event('Travessia final do atirador',{run:s.run,from:s.floor,to:after.floor,hp:after.hp,arrows:after.arrows,gear:after.weapon});loggedFloors.add(after.floor);if(after.floor===97||after.floor===98)await capture('pos-correcoes/'+name+'/estrada-'+after.floor);}}
  }
  else if(s.floor!==65&&s.floor!==66&&s.floor!==67){if(s.panel!=='ascent')await nav('Subir um andar');else if(opts.includes('Marco · andar 65')){await use('Marco · andar 65');await close();}}
  else if(s.hp<60&&s.potions)explicit=await usePotion();
  else if(!s.enemies&&s.floor<67){if(s.panel!=='descent')await nav('Descer um andar');else if(opts.includes('Descer ao andar '+(s.floor+1))){await use('Descer ao andar '+(s.floor+1));await close();}}
  else{
   await nav('Combate');
   const shotView=()=>evaluate("(()=>{const s=ultimoEstadoObservado,a=s.adv,v=Aventura.view(s),e=Aventura.effects(s).findLast(e=>e.art==='skill_ranged_charged_shot'&&e.kind==='magic');return {arrows:s.bag.item_ammo_arrow_wood||0,energy:s.energy,clock:a.clock,held:!!a.chargingSkill,mark:(a.visited[a.run+'-'+a.floor]?.enemies||[]).filter(t=>t.markedUntil>a.clock).map(m=>({id:m.id,type:m.type,hp:m.hp,rank:m.markedRank,expires:m.markedUntil})),reach:e?.reachPx??null,hit:s.history[0]?.msg};})()");
   if(s.distance!=null&&s.distance<410&&s.energy>=11&&performance.now()-lastMark>10000){const before=await shotView();await press('1','Digit1');const after=await shotView();if(after.mark.length)lastMark=performance.now();else lastMark=performance.now()-6500;if(after.mark.length){markProof=true;event('Presa marcada no combate orgânico',{before,after,run:s.run,floor:s.floor,rank:s.ranks[mark]});explicit=true;}}
   else if(s.distance!=null&&s.distance<390&&s.energy>=30&&s.arrows&&performance.now()-lastShot>5100){
    const hold=!tested.has('curto')?'curto':!tested.has('completo')?'completo':'intermediário',ms=hold==='curto'?260:hold==='completo'?1300:700,before=await shotView();await press('2','Digit2');await sleep(ms);const drawn=await shotView();if(drawn.held){await press('2','Digit2');await sleep(180);const after=await shotView(),consumed=before.arrows-after.arrows;event('Soltura física do Disparo Carregado',{hold,consumed,before,drawn,after,run:s.run,floor:s.floor});if(consumed===1){if(!tested.has(hold))await capture('pos-correcoes/'+name+'/disparo-'+hold);tested.add(hold);explicit=true;}}lastShot=performance.now();
   }else if(s.distance!=null&&s.distance<360&&s.energy>10){if(s.arrows)await press('x','KeyX');else await press('f','KeyF');action=s.arrows?'Ataque':'Magia';}
  }
  return {explicit,action};
 }
 return {step};
};
