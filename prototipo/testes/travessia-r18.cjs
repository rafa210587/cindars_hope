'use strict';
module.exports=function expedition(trace,route={}){
 const round=route.round||18,frontLabel='Frente de combate R'+round,trainingLabel='Treinamento de campo R'+round;
 const starts=new Map(trace.filter(r=>r.action===frontLabel).map(r=>[r.key,r.kills]));
 const enteredAt=new Map(trace.filter(r=>r.action===frontLabel).map(r=>[r.key,r.activeMs]));
 const evacuations=new Map();
 const archeryReturns=new Map(),archeryGoals=new Map();
 const trackArcherExit=e=>{if(e.phase!==1)return;const key=e.run+'/'+e.floor;archeryReturns.set(key,(archeryReturns.get(key)||0)+1);};
 if(round>=35)for(const e of trace){
  if(e.action==='Retirada antecipada R29')trackArcherExit(e);
  if(e.action==='Arqueiro abriu espaço na rota R35')archeryGoals.set(e.key,e.killsGoal);
 }
 const captureRetreat=(run,floor)=>{const k=run+'/'+floor;evacuations.set(k,(evacuations.get(k)||0)+1);};
 for(const e of trace.filter(e=>e.action==='Retirada após perda de vida durante a recuperação'))captureRetreat(e.run,e.floor);
 const guardianControl=require('./arsenal-magico-campanha.cjs')(trace);
 const magicOutfit=round>=19?require('./forja-magica-campanha.cjs')(trace):null;
 const hunt=round===23?require('./caca-minichefe-r23.cjs')():null;
 const radial=round>=24?require('./radial-campanha-r24.cjs')():null;
 const invest=round>=24?require('./atributos-campanha-r24.cjs')(trace,round>24):null;
 const bossHunt=round>=24?require('./caca-minichefe-r23.cjs')(true):null;
 const flock=round===25||round===27?require('./ovelha-e-fazenda-r25.cjs')(trace,round):null;
 const formMage=round===24?require('./formacao-mago-campanha-r24.cjs')(trace):null;
 const cropVisit=round>=21?require('./safra-e-conversa-r21.cjs')(trace):null;
 const carrotVisit=round===37?require('./canteiro-quatro-r37.cjs')(trace):null;
 const wineVisit=round===38?require('./vindima-r38.cjs')(trace):null;
 let tended=trace.some(e=>e.action==='Terra preparada na fazenda R36');
 const fishing=round===28?require('./pesca-e-cozinha-r28.cjs')(trace):null;
 const fishingSales=round===39?require('./pescado-remessa-r39.cjs')(trace):null;
 const bath=round>=29?require('./banho-na-campanha-r29.cjs')(trace):null;
 const shieldEntries=new Set(trace.filter(e=>e.action==='Barreira do mago testada na entrada').map(e=>e.run+'/'+e.floor));
 const loadoutLabel='Equipamento conferido na superfície R'+round;
 const loadouts=new Set(trace.filter(e=>e.action===loadoutLabel).map(e=>e.phase));
 const earlyExit=round>=29?require('./retirada-campanha-r29.cjs')(trace,round):null;
 let claimedReward=trace.some(e=>e.action==='Entrega da campanha recolhida pela mochila');
 const visitedFestivalDays=new Set(trace.filter(r=>r.action==='Visita ao estande do festival').map(r=>r.day));
 let approachingFestival=null;
 const epilogueVisits=trace.filter(r=>r.action==='Filão do epílogo visitado após o 101');
 let checkedEpilogue=epilogueVisits.some(r=>round!==38||r.after?.corruption>r.before?.corruption);
 let lastEpilogueDay=epilogueVisits.at(-1)?.before?.day,epilogueAttempts=epilogueVisits.length;
 let swordRetreats101=trace.filter(r=>r.action==='Retirada antecipada R29'&&r.phase===0&&r.floor===101).length;
 const openingWyrms=round===33?require('../evidencia/pos-correcoes/campanha-45-r32/partida-final.json').adv.kills.enemy_cindershard_wyrm||0:0;
 const patterns=[/^Principal · Espada de a[çc]o/i,/^Principal · Arco .*mete[oó]r/i,/^Principal · Cajado .*mete[oó]r/i];
 const weapons=['weapon_sword_steel','weapon_bow_meteoric','weapon_staff_meteoric'];
 
 const trained=new Set();
 let march=null;
 const approached=new Map(),attemptedApproach=new Set();
 let staffPrepared=trace.some(r=>r.action==='Cajado revisado antes do marco 80');
 let lastLoaf=-Infinity,nextPotion=0,lastCast=-Infinity,lastTickShot=-Infinity,lastSenya=-Infinity,evacuating=null;
 return async function step({s,nav,map,buttons,usePotion,press,close,label,read,equip,prepareSpell,event,capture,name,evaluate,active,click,sleep}){
  const spells=['spell_ice_nova','spell_arcane_barrier',s.run>=76?'spell_ice_nova':'spell_fireball'];
  const phaseClock=active()-(route.excludedActivity||0);
  const phase=Math.min(2,Math.floor(phaseClock/900000));
  const mageFallback=phase===2&&(round===28&&phaseClock>=2250000||round===30&&phaseClock>=2100000||round===32&&s.run>=187||round===33&&(s.bossKills.enemy_cindershard_wyrm>openingWyrms||phaseClock>=2280000));
  const swordFallback=round===38&&phase===0&&swordRetreats101>=4;
  const goal=swordFallback?90:mageFallback?(round===33?75:round===32?60:round===30?85:90):round===26&&s.run>=153?90:round===25&&phase===2&&s.run>=149?85:round===24&&phase===2?(s.run>=143?80:75):round===23&&phase===2&&[134,136].includes(s.run)?70:round===19&&phase===2&&s.run>=90?90:(route.floors?.[phase]??(phase===2?80:60));
  // Retomada registrada da R22: compara ataque à distância após as tentativas de Nova no corpo a corpo.
  const rangedMage=(round>=23||round===22&&phaseClock>=2030000)&&phase===2&&s.spells.includes('spell_ice_spike');
  if(rangedMage)spells[2]='spell_ice_spike';
  const fullHp=round>=24?await evaluate('Aventura.limits(ultimoEstadoObservado).hp'):100;
  if(s.scene!=='cave')evacuating=null;
  const potionTarget=route.potionTargets?.[phase]??(phase===2&&s.run>=77?36:18);
  const novaReach=round>=21?96:145,sparkReach=round>=21?224:400;
  if(s.scene==='cave'&&(round>=29&&!loadouts.has(phase)||round>=21&&phase>0&&s.weapon!==weapons[phase])){
    if(s.panel==='ascent'&&(await buttons()).includes('Retornar à superfície')){await label('Retornar à superfície');await close();}
    else await nav('Subir um andar');
    return {explicit:false,action:'Voltar para preparar a próxima arma'};
  }
  if(earlyExit&&loadouts.has(phase)){
   const record=round>=35?(action,data)=>{if(action==='Retirada antecipada R29'){trackArcherExit(data);if(data.phase===0&&data.floor===101)swordRetreats101++;}event(action,data);}:event;
   const exit=await earlyExit({s,phase,fullHp,active,nav,map,buttons,label,click,press,evaluate,read,event:record,close,usePotion});if(exit)return exit;
  }
  if(round===31&&!claimedReward&&phaseClock>=2400000&&s.scene!=='cave'){
   const reward=await evaluate("(()=>{const s=ultimoEstadoObservado,id='item_acc_amulet_nyx';return {id,name:Mochila.nome(id),room:Mochila.roomFor(s,id),queued:s.deliveries?.[id]||0,bag:s.bag[id]||0};})()");
   if(!reward.queued)claimedReward=true;
   else if(reward.room){
    await close();await press('i','KeyI');await label('Recolher · '+reward.name);
    const after=await evaluate("(()=>{const s=ultimoEstadoObservado,id='item_acc_amulet_nyx';return {queued:s.deliveries?.[id]||0,bag:s.bag[id]||0};})()");
    if(after.bag>reward.bag){claimedReward=true;event('Entrega da campanha recolhida pela mochila',{reward,after,phase});}
    await close();return {action:'Recolher amuleto pendente pela mochila',explicit:claimedReward};
   }else{
    if(s.scene!=='farm')await map('Fazenda');
    else if(s.panel!=='shipping')await nav('Caixa de remessas');
    else{
     const manifest=require('./operar-manifesto.cjs'),choices=await evaluate(manifest.choices);
     const cargo=await evaluate("Object.entries(ultimoEstadoObservado.bag).filter(([id,n])=>n>0&&id.startsWith('item_material_')&&!/blackstone|bromecian|mithril|star_iron/.test(id)).sort((l,r)=>l[1]-r[1]).map(([id,n])=>({name:Aldeia.label(id),n}))");
     const item=cargo.find(v=>choices.includes(v.name));if(item){await manifest.send({evaluate,label},item.name,item.n);event('Remessa para abrir espaço para amuleto',item);await close();}
    }
    return {action:'Abrir espaço de mochila para a entrega',explicit:false};
   }
  }
  const returnToBarn=round===27&&phaseClock>=2550000;
  if(returnToBarn&&s.scene==='cave'&&!flock.done()){
   if(s.panel==='ascent'&&(await buttons()).includes('Retornar à superfície')){await label('Retornar à superfície');await close();}
   else await nav('Subir um andar');
   return {explicit:false,action:'Retornar à fazenda depois do 101'};
  }
  if(flock&&(round===25||returnToBarn)){const visit=await flock({s,phase:returnToBarn?0:phase,map,nav,buttons,label,close,evaluate,read,event,active});if(visit)return visit;}
  if(round>=26&&s.scene==='town'&&s.festivalName&&!visitedFestivalDays.has(s.day)){
   if(approachingFestival?.day!==s.day)approachingFestival={day:s.day,start:performance.now()};
   if(s.panel==='festival'||performance.now()-approachingFestival.start>22000){
    const options=await buttons(),enroll='Participar · '+s.festivalName;
    const enrolled=s.panel==='festival'&&options.includes(enroll);
    if(enrolled)await label(enroll);
    const gift=s.panel==='festival'&&(await buttons()).includes('Receber o prato e o presente')&&s.freeSlots>=2;
    if(gift)await label('Receber o prato e o presente');
    event('Visita ao estande do festival',{day:s.day,festival:s.festivalName,panel:s.panel,enrolled,gift,feedback:(await read()).feedback});
    visitedFestivalDays.add(s.day);await close();return {explicit:enrolled||gift,action:'Visitar estande na praça'};
   }
   await nav(s.festivalName);return {explicit:false,action:'Caminhar até a festa na praça'};
  }
  if(round===36&&!tended&&s.scene==='farm'&&phase===0){
   const plot=s.plotList.findIndex(p=>!p.tilled&&!p.seed);
   if(plot<0)tended=true;
   else if(s.panel!=='plots'){await nav('Canteiros');return {action:'Ir aos canteiros para preparar a terra',explicit:false};}
   else if(s.plotIndex!==plot){
    await label('Próximo canteiro');return {action:'Selecionar o canteiro livre',explicit:true};
   }else if((await buttons()).includes('Preparar a terra')){
    await label('Preparar a terra');const after=await read();tended=after.plotList[plot].tilled;
    if(tended)event('Terra preparada na fazenda R36',{day:s.day,plot:plot+1,before:s.plotList[plot],after:after.plotList[plot],energyBefore:s.energy,energyAfter:after.energy});
    await close();return {action:'Usar a enxada no canteiro',explicit:tended};
   }
  }
  if(carrotVisit){
   const visit=await carrotVisit({s,phase,phaseClock,active,map,nav,label,buttons,read,close,evaluate,click,event});if(visit)return visit;
  }
  if(wineVisit){
   const visit=await wineVisit({s,map,nav,label,buttons,close,evaluate,event});if(visit)return visit;
  }
  if(cropVisit){
    const visit=await cropVisit({s,phase,phaseClock,map,nav,label,buttons,read,close,event,evaluate});
    if(visit)return visit;
  }
  if(fishing){const visit=await fishing({s,phase,map,nav,buttons,label,click,evaluate,close,sleep,event,active});if(visit)return visit;}
  if(fishingSales){const visit=await fishingSales({s,phase,map,nav,buttons,label,evaluate,close,sleep,event});if(visit)return visit;}
  if(bath){const visit=await bath({s,phase,active,map,nav,press,label,buttons,close,evaluate,event});if(visit)return visit;}
  if((round===38&&lastEpilogueDay!==s.day&&epilogueAttempts<6||round===27&&phase===2)&&!checkedEpilogue&&s.scene!=='cave'&&[...starts.keys()].some(k=>k.endsWith('/101'))){
   if(round===38&&!await evaluate("Mochila.roomFor(ultimoEstadoObservado,'item_material_bromecian_alloy')")){
    if(s.scene!=='farm'){await map('Fazenda');return {explicit:false,action:'Voltar para abrir espaço à liga da Fonte'};}
    if(await evaluate('!!ultimoEstadoObservado.village.anexo')){await nav('Sair da construção');return {explicit:false,action:'Sair da vinícola para a remessa'};}
    if(s.panel!=='shipping'){await nav('Caixa de remessas');return {explicit:false,action:'Levar materiais à caixa da fazenda'};}
    const manifest=require('./operar-manifesto.cjs'),names=await evaluate(manifest.choices);
    const goods=await evaluate("Object.entries(ultimoEstadoObservado.bag).filter(([id,n])=>n>0&&/^(item_material_|item_animal_|item_crop_carrot)/.test(id)).sort((a,b)=>a[1]-b[1]).map(([id,n])=>({name:Aldeia.label(id),n}))");
    const good=goods.find(v=>names.includes(v.name));if(good){await manifest.send({evaluate,label},good.name,good.n);event('Espaço para o filão do epílogo R38',good);}
    else {lastEpilogueDay=s.day;epilogueAttempts++;}
    await close();return {explicit:!!good,action:'Despachar para receber a liga da Fonte'};
   }
   if(s.scene!=='town'){await map('Cindar’s Hope');return {explicit:false,action:'Ir à cidade após o 101'};}
   if(s.panel!=='shrine'){await nav('Fonte de Anya');return {explicit:false,action:'Visitar o epílogo na Fonte'};}
   const state=()=>evaluate("(()=>{const s=ultimoEstadoObservado,a=s.adv;return {day:s.day,ending:a.ending,completed:a.branchDone,alloy:s.bag.item_material_bromecian_alloy||0,corruption:a.corruption,epilogueDay:a.epilogueDay,water:s.bag.item_consumable_agua_viva||0};})()");
   const before=await state(),available=await buttons(),extract='Explorar o filão bromeciano',bottle='Encher frasco de água viva';
   if(available.includes(extract))await label(extract);
   const extractionNotice=await evaluate('document.querySelector("#toast").textContent');
   if((await buttons()).includes(bottle))await label(bottle);
   const after=await state();event('Filão do epílogo visitado após o 101',{before,after,available,extractionNotice,feedback:(await read()).feedback});
   epilogueAttempts++;lastEpilogueDay=before.day;checkedEpilogue=round!==38||before.corruption!==after.corruption;await close();return {explicit:before.corruption!==after.corruption||before.water!==after.water,action:'Examinar a Fonte após o 101'};
  }
  if(round>=20&&phase>0&&s.scene!=='cave'&&await evaluate('!!ultimoEstadoObservado.adv.worn.shield')){
    if(!s.freeSlots){
      if(s.scene!=='farm')await map('Fazenda');
      else if(s.panel!=='shipping')await nav('Caixa de remessas');
      else{
        const manifest=require('./operar-manifesto.cjs'),choices=await evaluate(manifest.choices);
        const cargo=await evaluate("Object.entries(ultimoEstadoObservado.bag).filter(([id,n])=>id.startsWith('item_material_')&&n>0).sort((a,b)=>a[1]-b[1]).map(([id,n])=>({name:Aldeia.label(id),n}))");
        const row=cargo.find(v=>choices.includes(v.name));if(!row)throw Error('Sem pilha disponível para guardar o escudo');
        await manifest.send({evaluate,label},row.name,row.n);
      }
    }else{if(!await equip(/^Retirar .*escudo|^Retirar .*shield/i))throw Error('Escudo equipado ausente do painel');}
    return {action:'Guardar o escudo para a arma de duas mãos',explicit:true};
  }
  if(formMage&&phase===2&&s.scene!=='cave'){
   const forming=await formMage({s,nav,map,click,close,press,label,evaluate,event,name});if(forming)return forming;
  }
  if(phase===2&&magicOutfit&&!magicOutfit.done()&&s.scene!=='cave')
   return magicOutfit.step({s,nav,map,buttons,usePotion,press,close,label,read,equip,prepareSpell,event,capture,name,evaluate,active,click});
  if(round>=20&&(round>=21||active()>=360000)&&s.scene!=='cave'){
   const gearing=await require('./equipar-defesa-r20.cjs')({s,phase,nav,map,click,press,label,close,buttons,evaluate,equip,event});
   if(gearing)return gearing;
  }
  if(round===23&&rangedMage&&s.scene==='cave'&&s.floor>=68&&s.floor<=70&&!s.panel&&s.hp>=65&&s.spells.includes('senya_rupture')&&active()-lastSenya>35000){
   const target=await evaluate("(()=>{const s=ultimoEstadoObservado,a=s.adv,e=a.visited[a.run+'-'+a.floor]?.enemies.find(e=>e.hp>0&&e.type==='enemy_undead_lich_acolyte');if(!e||a.cooldowns.senya_rupture>a.clock||a.pendingSpell||s.mana<Aventura.spellCost(s,'senya_rupture').mana)return null;return {id:e.id,hp:e.hp,distance:Math.hypot((s.x-e.x)*3072,(s.y-e.y)*2048)};})()");
   if(target&&target.distance<=64){
    if(s.spell!=='senya_rupture')await prepareSpell('senya_rupture');
    await press('f','KeyF');await sleep(1200);
    const after=await read(),hp=await evaluate("(()=>{const a=ultimoEstadoObservado.adv;return a.visited[a.run+'-'+a.floor]?.enemies.find(e=>e.id==="+JSON.stringify(target.id)+")?.hp;})()");
    lastSenya=active();event('Ruptura de Senya contra o Lich',{run:s.run,floor:s.floor,...target,afterHP:hp,manaBefore:s.mana,manaAfter:after.mana,feedback:after.feedback});
    return {explicit:after.mana<s.mana||hp<target.hp,action:'Explorar fraqueza do Lich'};
   }
  }
  if(invest&&s.weapon===weapons[phase]&&(s.scene!=='cave'||s.hp>=66)){
   const spent=await invest({s,phase,name,close,press,click,evaluate,event});if(spent)return spent;
  }
  const shieldKey=s.run+'/'+s.floor;
  if(round===28&&phase===2&&s.weapon===weapons[phase]&&s.scene==='cave'&&s.floor>=goal&&!s.panel&&
   s.hp>=fullHp*.60&&s.mana>=25&&!shieldEntries.has(shieldKey)){
   const readShield=()=>evaluate("(()=>{const s=ultimoEstadoObservado,a=s.adv;return {mana:s.mana,hp:s.hp,shield:a.spellBarrier?.points||0,pending:a.pendingSpell?.id||null};})()");
   const before=await readShield();
   if(!before.shield&&await prepareSpell('spell_arcane_barrier')){
    await press('f','KeyF');
    for(let i=0;i<9;i++){await sleep(95);const now=await readShield();if(now.shield||now.pending!=='spell_arcane_barrier')break;}
   }
   const after=await readShield();shieldEntries.add(shieldKey);
   event('Barreira do mago testada na entrada',{run:s.run,floor:s.floor,before,after});
   return {explicit:after.shield>before.shield,action:'Conjurar proteção antes de atacar'};
  }
  const ops=await buttons(); let explicit=false,action='Travessia e combate R'+round;
  async function use(op){await label(op);explicit=true;}
  async function selectOffer(id,pattern){
   const selector='[data-pair-source=shop][data-pair-item='+id+']';
   if(!await evaluate('!!document.querySelector('+JSON.stringify(selector)+')'))return false;
   await click(selector);
   const buy=(await buttons()).find(op=>pattern.test(op));
   if(!buy)return false;
   await use(buy);return true;
  }
  const durability=await evaluate('ultimoEstadoObservado.adv.durability['+JSON.stringify(weapons[phase])+']');
  // Compra de talentos pelos controles da árvore, documentando a projeção com a arma da fase.
  const budgets=[5,5,10],trees=['melee','ranged','magic'];
  const preferences=[['melee_iron_grip','melee.avanco_aco',...(round>=19?['melee_guarded_stance','melee_dodge_training','melee_battle_dash']:[])],['ranged_bleeding_arrow','ranged_steady_hand','ranged_projectile_tuning'],['magic_arcane_edge','magic_fire_spark','magic_mana_well','magic_quick_channel']];
  if(!trained.has(phase)&&s.points&&s.weapon===weapons[phase]){
   await close();await press('u','KeyU');await click('#tree-'+trees[phase]);
   let used=trace.filter(v=>v.action===trainingLabel&&v.phase===phase).length;
   const stats=()=>evaluate("Object.fromEntries(Aventura.stats(ultimoEstadoObservado).map(r=>[r.id,r.value]))");
   while(used<budgets[phase]){
    let advanced=false;
    for(const id of preferences[phase]){
     const exists=await evaluate('!!document.getElementById('+JSON.stringify('skill-'+id)+')');if(!exists)continue;
     await evaluate('document.getElementById('+JSON.stringify('skill-'+id)+').click()');
     if(!await evaluate('!!document.querySelector("#skill-confirm:not(:disabled)")'))continue;
     const before=await read(),sheet=await stats();await click('#skill-confirm');const after=await read();
     if(after.points>=before.points)continue;
     event(trainingLabel,{id,phase,weapon:before.weapon,rankBefore:before.ranks[id]||0,rankAfter:after.ranks[id],pointsBefore:before.points,pointsAfter:after.points,before:sheet,after:await stats()});
     used++;advanced=true;break;
    }if(!advanced)break;
   }
   if(used)await capture('pos-correcoes/'+name+'/treino-'+trees[phase]);
   trained.add(phase);await close();return {explicit:used>0,action:'Abrir árvore e treinar'};
  }
  const arrowSlot=round>=25&&phase===1&&s.ranks.ranged_bleeding_arrow;
  const slotNode=arrowSlot?'ranged_bleeding_arrow':'magic_fire_spark';
  if((arrowSlot||phase===2&&s.ranks.magic_fire_spark)&&s.slots[3]!=='skill_'+slotNode){
   await close();await press('u','KeyU');await click(arrowSlot?'#tree-ranged':'#tree-magic');await click('#skill-'+slotNode);
   const bound=await evaluate("(()=>{const select=document.querySelector('.training-detail select');if(!select||![...select.options].some(o=>o.value==='av:bind:3'))return false;select.value='av:bind:3';select.dispatchEvent(new Event('change',{bubbles:true}));return true;})()");
   if(bound){event(arrowSlot?'Flecha Sangrante vinculada ao quarto atalho':'Fagulha vinculada ao quarto atalho',{rank:s.ranks[slotNode],slots:(await read()).slots});await capture('pos-correcoes/'+name+(arrowSlot?'/flecha-no-atalho':'/fagulha-no-atalho'));}
   await close();if(bound)return {explicit:true,action:arrowSlot?'Equipar Flecha Sangrante':'Equipar Fagulha Ígnea'};
  }
  const pantry=await evaluate("(()=>{const s=ultimoEstadoObservado;return {bread:s.bag.item_consumable_food_bread||0,fish:s.bag.item_consumable_food_grilled_fish||0,wheat:s.bag.item_crop_wheat||0,kitchen:s.village.station===3,job:s.village.jobs.some(j=>j.id==='recipe_bread')};})()");
  const wantsTrailBread=round>=19&&s.scene!=='cave'&&pantry.bread<3&&s.gold>=80;
  const eatFish=round===28&&phase===2&&pantry.fish>0&&s.hunger<80;
  const food=eatFish?'item_consumable_food_grilled_fish':'item_consumable_food_bread';
  if((eatFish||s.hunger<66&&pantry.bread)&&active()-lastLoaf>3000){
   lastLoaf=active();await close();await press('i','KeyI');if((await buttons()).includes('Mochila'))await label('Mochila');
   for(let i=0;i<16&&await evaluate("!!document.querySelector('#bag-prev:enabled')");i++)await click('#bag-prev');
   for(let i=0;i<16;i++){
    const found=await evaluate("(()=>{const s=ultimoEstadoObservado,b=[...document.querySelectorAll('button[data-slot]')].find(b=>s.pack[Number(b.dataset.slot)]?.id==="+JSON.stringify(food)+");if(b)b.click();return !!b;})()");
    if(found){if((await buttons()).includes('Consumir')){await label('Consumir');const after=await read();explicit=after.hunger>s.hunger;event(eatFish?'Peixe grelhado do cais consumido':'Pão da fazenda consumido',{floor:s.floor,scene:s.scene,day:s.day,before:s.hunger,after:after.hunger,energyBefore:s.energy,energyAfter:after.energy});}break;}
    if(!await evaluate("!!document.querySelector('#bag-next:enabled')"))break;await click('#bag-next');
   }await close();return {explicit,action:eatFish?'Comer o peixe da pesca':'Comer pão na expedição'};
  }
  if(s.scene==='farm'&&pantry.wheat>=2&&pantry.bread<6&&(pantry.bread||s.freeSlots)){
   if(s.panel!=='workshop')await nav('Oficina');
   else if(!pantry.kitchen&&ops.includes('Cozinha'))await use('Cozinha');
   else if(pantry.job&&ops.includes('Recolher · Pão')){await use('Recolher · Pão');event('Pão recolhido para a caverna',{wheat:pantry.wheat,day:s.day,before:pantry.bread,after:await evaluate('ultimoEstadoObservado.bag.item_consumable_food_bread||0')});}
   else if(ops.includes('Fabricar · Pão'))await use('Fabricar · Pão');
   if(explicit||s.panel!=='workshop')return {explicit,action:'Preparar pão para expedição'};
  }
  if(s.scene==='farm'&&(s.hp<90||s.energy<65||s.fatigue>60)){
   if(s.panel==='bed'&&ops.includes('Dormir até amanhã')){await use('Dormir até amanhã');await close();}else await nav('Descanso');
  }else if(s.scene!=='cave'&&!s.freeSlots&&(wantsTrailBread&&!pantry.bread||!s.potions||phase===1&&!s.arrows||s.scene==='farm'&&!pantry.bread&&pantry.wheat>=2)){
   if(s.scene!=='farm')await map('Fazenda');
   else if(s.panel!=='shipping')await nav('Caixa de remessas');
   else{
    const manifest=require('./operar-manifesto.cjs'),choices=await evaluate(manifest.choices);
    const cargo=await evaluate("Object.entries(ultimoEstadoObservado.bag).filter(([id,n])=>id.startsWith('item_material_')&&n>0&&!/bromecian|blackstone|mithril|star_iron/.test(id)).sort((a,b)=>a[1]-b[1]).map(([id,n])=>({name:Aldeia.label(id),n}))");
    const row=cargo.find(item=>choices.includes(item.name));if(row){await manifest.send({evaluate,label},row.name,row.n);explicit=true;event('Remessa para liberar espaço de suprimentos',{...row,after:(await read()).freeSlots});}
   }
  }else if(s.scene!=='cave'&&(durability<75||wantsTrailBread||s.potions<(round>=32&&s.panel!=='market'?7:potionTarget)||phase===1&&s.arrows<65)){
   if(s.scene!=='town')await map('Cindar’s Hope');
   else if(s.panel!=='market')await nav('Mercado');
   else{const weaponShop=durability<75||phase===1&&s.arrows<65;
    const shop=weaponShop?'shop_weapons_armor':'shop_general_store',booth=weaponShop?'Banca de armas e armaduras':'Banca de mantimentos';
    if(s.shop!==shop&&ops.includes(booth))await use(booth);
    else if(s.shop!==shop&&ops.includes('Escolher comerciante'))await use('Escolher comerciante');
    else if(s.shop===shop&&s.hour>=9&&s.hour<17&&durability<75){
     explicit=await equip([/^Reparar .*espada de a[çc]o/i,/^Reparar .*arco .*mete[oó]r/i,/^Reparar .*cajado .*mete[oó]r/i][phase]);
     if(explicit)event('Reparo da arma R'+round,{weapon:weapons[phase],before:durability,after:await evaluate('ultimoEstadoObservado.adv.durability['+JSON.stringify(weapons[phase])+']')});
    }else if(round>=19&&s.shop===shop&&s.hour>=9&&s.hour<17&&phase===1&&s.arrows<65&&await selectOffer('item_ammo_arrow_wood',/^Comprar · Flecha de madeira/)){
     action='Compra de flechas na prateleira';
    }else if(round>=19&&s.shop===shop&&s.hour>=9&&s.hour<17&&s.potions<potionTarget&&await selectOffer('item_consumable_potion_hp_small',/^Comprar · Poção (pequena )?de vida$/i)){
     action='Compra de poção na prateleira';
    }else if(s.shop===shop&&ops.includes('Comprar · Flecha de madeira ×10')&&phase===1&&s.arrows<65)await use('Comprar · Flecha de madeira ×10');
    else if((round<21||s.hour>=9&&s.hour<17)&&s.shop===shop&&s.potions<potionTarget&&ops.some(o=>/^Comprar · Poção (pequena )?de vida$/i.test(o)))await use(ops.find(o=>/^Comprar · Poção (pequena )?de vida$/i.test(o)));
    else if(s.shop==='shop_general_store'&&wantsTrailBread&&s.hour>=9&&s.hour<17&&await evaluate("!!document.querySelector('[data-pair-source=shop][data-pair-item=item_consumable_food_bread]')")){
     await click('[data-pair-source=shop][data-pair-item=item_consumable_food_bread]');
     const bread=(await buttons()).find(op=>/^Comprar · Pão/i.test(op));
     if(bread){await use(bread);event('Pão comprado para o caminho',{day:s.day,hunger:s.hunger,stockBefore:pantry.bread,goldBefore:s.gold});}
     else if(ops.includes('Aguardar 1 hora'))await use('Aguardar 1 hora');
    }else if(ops.includes('Aguardar 1 hora'))await use('Aguardar 1 hora');
   }
  }else if(phase===2&&!staffPrepared&&s.scene==='cave'){
   if(s.panel==='ascent'&&ops.includes('Retornar à superfície')){await use('Retornar à superfície');await close();}else await nav('Subir um andar');
  }else if(phase===2&&!staffPrepared&&s.scene!=='cave'&&durability>=75){
   staffPrepared=true;event('Cajado revisado antes do marco 80',{run:s.run,scene:s.scene,potions:s.potions,integrity:durability,day:s.day});
  }else if(s.weapon!==weapons[phase])explicit=await equip(patterns[phase]);
  else if(s.spell!==spells[phase])explicit=await prepareSpell(spells[phase]);
  else if(round>=29&&s.scene!=='cave'&&!loadouts.has(phase)){
   await close();await press('i','KeyI');if((await buttons()).includes('Equipamento e reparo'))await label('Equipamento e reparo');
   const worn=await evaluate("({...ultimoEstadoObservado.adv.worn})");
   if(!worn.armor||phase===0&&!worn.shield)throw Error('Conferência do equipamento incompleta na superfície');
   event(loadoutLabel,{phase,scene:s.scene,run:s.run,weapon:s.weapon,worn,potions:s.potions,integrity:durability});
   loadouts.add(phase);await close();return {explicit:true,action:'Conferir equipamento antes da entrada'};
  }
  else if(s.scene!=='cave')await map(s.scene==='farm'?'Caverna':'Fazenda');
  else if(round===28&&s.scene==='cave'&&(evacuating===s.run||s.hp<fullHp*.60&&active()<nextPotion)&&
   !(evacuating===s.run&&s.potions&&s.hp<fullHp*.40&&active()>=nextPotion)){
   if(evacuating!==s.run){
    captureRetreat(s.run,s.floor);
    event('Retirada após perda de vida durante a recuperação',{run:s.run,floor:s.floor,hp:s.hp,potions:s.potions,remainingMs:Math.round(nextPotion-active())});
   }
   evacuating=s.run;
   if(s.panel==='ascent'&&ops.includes('Retornar à superfície')){await use('Retornar à superfície');await close();}
   else{
    if(s.threat&&s.spell==='spell_arcane_barrier'&&!s.barrier&&s.mana>=25){await press('f','KeyF');}
    if(s.threat&&s.canDodge&&s.energy>=20)await press(' ','Space');
    await nav('Subir um andar');
   }
   action='Recuar com menos de 60% de vida durante o intervalo da poção';
  }
  else if(s.hp<fullHp*(round===28?.55:round>=34?.66:.76)&&s.potions&&(round>=29||round<27||s.potions>2||s.hp<fullHp*.4)&&active()>nextPotion){
   if(round>=35){s=await read();if(s.dead||s.scene!=='cave'||!s.potions||s.hp>=fullHp*.66)return {action:'Conferir PV antes da poção',explicit:false};}
   nextPotion=active()+(round>=29?0:round===28?8500:1500);
   const slot=round>=20?await evaluate("ultimoEstadoObservado.quick.indexOf('item_consumable_potion_hp_small')"):-1;
   if(slot>=0){
    await close();await click('#quickHud button[title="Atalho '+(slot+1)+'"]');
    const after=await read();explicit=after.potions===s.potions-1;
    event('Uso de poção pelo atalho',{run:s.run,floor:s.floor,slot:slot+1,beforeHP:s.hp,afterHP:after.hp,beforeCount:s.potions,afterCount:after.potions,applied:explicit});
   }else explicit=await usePotion();
   if(round>=20&&slot<0&&explicit&&!s.guardians.length&&s.floor>=goal&&s.kills>(starts.get([phase,s.run,s.floor].join('/'))??s.kills)){
    await map('Descer um andar');action='Retomar caminho após a poção';
   }
  }
  else if(!durability||phase===1&&!s.arrows||(round>=27?s.potions<=2&&s.hp<fullHp*.8:!s.potions&&s.hp<fullHp*.67)){
   if(s.panel==='ascent'&&ops.includes('Retornar à superfície')){await use('Retornar à superfície');await close();}else await nav('Subir um andar');
  }else if(s.floor<goal||(mageFallback||swordFallback)&&s.floor!==goal&&!starts.has([phase,s.run,goal].join('/'))||round<21&&s.floor>goal+9||round>=21&&s.floor!==goal&&![...starts.keys()].some(key=>key.startsWith(phase+'/'))){
   if(s.panel==='ascent'&&ops.includes('Marco · andar '+goal)){await use('Marco · andar '+goal);await close();}else await nav('Subir um andar');
  }else{
   const key=[phase,s.run,s.floor].join('/');if(!starts.has(key)){starts.set(key,s.kills);event(frontLabel,{key,weapon:s.weapon,spell:s.spell,run:s.run,floor:s.floor,hp:s.hp,kills:s.kills,arrows:s.arrows,potions:s.potions});await capture('pos-correcoes/'+name+'/frente-'+key.replaceAll('/','-'));}
   if(round>=21&&phase===2&&s.spell==='spell_ice_nova'&&s.mana>=23&&s.distance!=null&&s.distance<=novaReach){
    const sting=await evaluate("(()=>{const s=ultimoEstadoObservado,a=s.adv;if(a.cooldowns.spell_ice_nova>a.clock)return null;return Aventura.view(s).enemies.find(e=>e.type==='enemy_ember_scorpion'&&e.pending?.chargeWidth&&Math.hypot((e.x-s.x)*3072,(e.y-s.y)*2048)<=96&&Aventura.sight(s,s,e))?.id||null;})()");
    if(sting){
     await close();await press('f','KeyF');await sleep(420);
     const after=await read(),evidence=await evaluate("(()=>{const s=ultimoEstadoObservado,a=s.adv,e=a.visited[a.run+'-'+a.floor]?.enemies.find(o=>o.id==="+JSON.stringify(sting)+");return e?{hp:e.hp,exposed:e.coreExposed>a.clock&&e.coreExposed===e.stingRecoverUntil,preparing:!!e.pending}:null;})()");
     event('Nova de Gelo contra o ferrão em preparação',{run:s.run,floor:s.floor,id:sting,manaBefore:s.mana,manaAfter:after.mana,evidence});
     lastCast=active();return {explicit:after.mana<s.mana,action:'Interromper o escorpião com gelo'};
    }
   }
   if(round>=21&&phase===2&&!s.panel&&s.mana>=10&&s.slots[3]==='skill_magic_fire_spark'&&active()-lastTickShot>=2500){
    const pick=await evaluate(`(()=>{const s=ultimoEstadoObservado,a=s.adv;if(a.cooldowns.skill_magic_fire_spark>a.clock)return null;
      const enemies=Aventura.view(s).enemies.filter(e=>e.type==='enemy_ember_tick'&&Aventura.sight(s,s,e));
      const cv=document.querySelector('#world'),m=cv.getContext('2d').getTransform(),b=cv.getBoundingClientRect();
      for(const e of enemies.sort((l,r)=>l.hp-r.hp)){
        const distance=Math.hypot((e.x-s.x)*3072,(e.y-s.y)*2048),x=(e.x*1536*m.a+m.e)/cv.width,y=(e.y*1024*m.d+m.f-3)/cv.height;
        if(distance<=34||distance>224||x<.02||x>.98||y<.02||y>.98)continue;
        cv.dispatchEvent(new PointerEvent('pointerdown',{button:0,bubbles:true,clientX:b.left+x*b.width,clientY:b.top+y*b.height}));
        if(a.target===e.id)return {id:e.id,hp:e.hp,distance};
      }return null;})()`);
    if(pick){
      await press('4','Digit4');const after=await read();lastTickShot=active();
      event('Fagulha contra carrapato fora do raio da explosão',{run:s.run,floor:s.floor,...pick,manaBefore:s.mana,manaAfter:after.mana,feedback:after.feedback});
      return {explicit:after.mana<s.mana,action:'Atacar o carrapato à distância'};
    }
   }
   // Na última expedição o mago tenta atravessar logo após o primeiro abate de cada andar.
   if(radial){const cast=await radial({s,phase,name,press,prepareSpell,read,evaluate,event,sleep});if(cast)return cast;}
   if(!enteredAt.has(key))enteredAt.set(key,active());
   const clearApproach=phase===1&&(round>=30||round===28&&(evacuations.get(s.run+'/'+s.floor)||0)>=3);
   const movePastPack=round>=27&&!clearApproach&&s.floor>=92&&active()-enteredAt.get(key)>=40000;
   const beforeDescent=movePastPack?0:round===33&&phase===1&&s.floor===58?8:round===30&&phase===1?6:round>=23?2:round>=21?5:round===20?1:round>=19&&phase===2&&s.run>=88?1:5;
   if(round===23&&phase>0&&s.floor>=68&&s.floor<=70){
    const vessel=await evaluate("(()=>{const s=ultimoEstadoObservado,a=s.adv,f=a.visited[a.run+'-'+a.floor],e=f.enemies.find(e=>e.hp>0&&e.soulVessel?.hp&&!e.deathWardUsed);if(!e)return null;return {id:e.id,hp:e.hp,vessel:e.soulVessel.id,distance:Math.hypot((s.x-e.soulVessel.x)*3072,(s.y-e.soulVessel.y)*2048)};})()");
    if(vessel){
     await nav('Quebrar · Filactério menor');
     const after=await evaluate("(()=>{const s=ultimoEstadoObservado,a=s.adv,e=a.visited[a.run+'-'+a.floor]?.enemies.find(e=>e.id==="+JSON.stringify(vessel.id)+");return {hp:e?.soulVessel?.hp,guardSpent:e?.deathWardUsed,lichHp:e?.hp};})()");
     event('Busca do filactério pelo Atlas',{run:s.run,floor:s.floor,phase,...vessel,after});
     if(s.threat&&s.canDodge&&s.energy>=30){await press(' ','Space');}
     return {explicit:false,action:'Quebrar o filactério antes do duelo'};
    }
   }
   const hunting=(hunt&&await hunt({s,evaluate,event,active,phase}))||(bossHunt&&(round>=26||phase>0)&&s.guardians.length&&await bossHunt({s,evaluate,event,phase}));
   if(round>=27&&hunting&&s.floor>=100&&s.guardians.length){
    const far=await evaluate("(()=>{const s=ultimoEstadoObservado,a=s.adv,e=a.visited[a.run+'-'+a.floor].enemies.find(e=>e.boss&&e.hp>0&&!e.sealed);return e&&Math.hypot((e.x-s.x)*3072,(e.y-s.y)*2048)>375;})()");
    if(far){
     if(s.threat&&s.canDodge&&s.energy>=35)await press(' ','Space');
     return {explicit:false,action:'Avançar até o guardião sem recuar dos escoltas'};
    }
   }
   const floorKey=s.run+'/'+s.floor;
   if(round>=35&&phase===1&&!archeryGoals.has(floorKey)&&(archeryReturns.get(floorKey)||0)>=3){
    archeryGoals.set(floorKey,s.kills+4);
    event('Arqueiro abriu espaço na rota R35',{key:floorKey,kills:s.kills,killsGoal:s.kills+4,run:s.run,floor:s.floor});
   }
   const needed=round>=35&&phase===1?Math.max(starts.get(key)+beforeDescent,archeryGoals.get(floorKey)||0):starts.get(key)+beforeDescent;
   const down=(round<27||s.floor<101)&&!hunting&&!s.guardians.length&&(s.enemies===0||s.kills>=needed);
   // A segunda metade de cada arma compara avançar antes de enfrentar o guardião.
   if(round===20&&s.floor===goal&&s.guardians.length&&phaseClock%900000>=450000&&!attemptedApproach.has(key)){
    const elapsed=active()-(approached.get(key)??active());
    const remaining=await evaluate("(()=>{const s=ultimoEstadoObservado,p=PisoCaverna.patamar('descent');return Math.hypot((p.x-s.x)*3072,(p.y-s.y)*2048);})()");
    if(!approached.has(key)){approached.set(key,active());event('Aproximação da escada antes do duelo',{key,distance:remaining,hp:s.hp});}
    if(elapsed<15500&&remaining>150&&s.hp>=55&&s.potions){
     await nav('Descer um andar');
     if(s.threat&&s.canDodge&&s.energy>=40)await press(' ','Space');
     return {explicit:false,action:'Atrair o bando na direção da escada'};
    }
    attemptedApproach.add(key);event('Fim da aproximação antes do duelo',{key,distance:remaining,hp:s.hp,elapsed});
   }
   if(down&&s.panel==='descent'&&ops.includes('Descer ao andar '+(s.floor+1))){await use('Descer ao andar '+(s.floor+1));await close();}
   else if(down&&(round>=20||phase===2&&s.run>=75)){
    if(round>=21&&!s.panel){
     const tap=await evaluate(`(()=>{const s=ultimoEstadoObservado,p=PisoCaverna.patamar('descent'),distance=Math.hypot((s.x-p.x)*3072,(s.y-p.y)*2048);
      if(distance>56)return null;const cv=document.querySelector('#world'),b=cv.getBoundingClientRect(),m=cv.getContext('2d').getTransform(),stair=PisoCaverna.escadas.find(e=>e.area==='descent');
      const x=(stair.x*1536*m.a+m.e)/cv.width,y=((stair.y*1024-4)*m.d+m.f)/cv.height;
      if(x<0||x>1||y<0||y>1)return null;
      cv.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0,clientX:b.left+x*b.width,clientY:b.top+y*b.height}));
      return {distance,opened:document.querySelector('#shade').dataset.panel==='descent'&&!document.querySelector('#shade').hidden};})()`);
     if(tap?.opened){event('Escada acionada por toque próximo',{run:s.run,floor:s.floor,...tap});return {explicit:true,action:'Abrir a escada no chão'};}
    }
    if(round>=24&&!s.panel){
     const stamp=performance.now();
     if(!march||march.key!==key||Math.hypot((s.x-march.x)*3072,(s.y-march.y)*2048)>26)march={key,x:s.x,y:s.y,since:stamp};
     if(stamp-march.since>=4000&&s.distance!==null&&s.distance<=160){
      const inReach=await evaluate("Aventura.view(ultimoEstadoObservado).enemies.some(e=>Aventura.weaponTargetInReach(ultimoEstadoObservado,e.id))");
      if(inReach&&s.energy>=10){
       const heavy=phase===0&&s.energy>=28;
       await press(heavy?'q':'x',heavy?'KeyQ':'KeyX');const after=await read();
       if(after.energy<s.energy-1||after.kills>s.kills)event('Abrir passagem com a arma',{phase,floor:s.floor,run:s.run,heavy,energyBefore:s.energy,energyAfter:after.energy,killsBefore:s.kills,killsAfter:after.kills});
       return {action:'Atacar o bloqueio na rota',explicit:after.energy<s.energy-1||after.kills>s.kills};
      }
      if(s.mana>=22&&s.spell==='spell_ice_nova'&&stamp>(march.nextNova||0)){
       march.nextNova=stamp+4500;await press('f','KeyF');return {action:'Nova para abrir passagem',explicit:false};
      }
     }
    }
    // Após dois KOs na retirada, manter a rota da escada e reservar vigor para deslocamento.
    await nav('Descer um andar');action='Travessia com vigor reservado';
    if(round>=19&&s.spell==='spell_ice_nova'&&s.distance!=null&&s.distance<=(round>=21?novaReach:125)&&active()-lastCast>3000&&s.mana>=await evaluate("Aventura.spellCost(ultimoEstadoObservado,'spell_ice_nova').mana")){
     await press('f','KeyF');const after=await read();
     if(after.mana<s.mana-1){event('Nova de Gelo na marcha',{run:s.run,floor:s.floor,nearby:s.distance,before:s.mana,after:after.mana});lastCast=active();explicit=true;}
     action='Magia';
    }else if(s.threat&&s.canDodge&&s.energy>=40){await press(' ','Space');action='Esquiva';}
   }
   else if(rangedMage&&!down&&!s.panel&&s.distance!==null&&s.distance<=224){
    if(round>=24&&s.mana>=22){
     const choice=s.threat&&s.slots[2]==='skill_magic_elemental_ward'&&s.slotCooldowns[2]<=s.gameClock?2:
      s.distance<=175&&s.slots[1]==='skill_magic_toxic_cloud'&&s.slotCooldowns[1]<=s.gameClock?1:
      s.slots[0]==='skill_magic_lightning_chain'&&s.slotCooldowns[0]<=s.gameClock?0:-1;
     if(choice>=0){
      await press(String(choice+1),'Digit'+(choice+1));const after=await read();
      if(after.slotCooldowns[choice]>s.slotCooldowns[choice]||after.mana<s.mana-1){
       event('Atalho da formação em combate',{run:s.run,floor:s.floor,id:s.slots[choice],slot:choice+1,manaBefore:s.mana,manaAfter:after.mana,feedback:after.feedback});
       return {action:'Usar habilidade da formação mágica',explicit:true};
      }
     }
    }
    const before=await read();
    const spikeCost=await evaluate("Aventura.spellCost(ultimoEstadoObservado,'spell_ice_spike').mana");
    if(s.mana>=spikeCost&&active()-lastCast>=1600){await press('f','KeyF');action='Espinho de Gelo à distância';}
    else if(s.mana>=10&&s.slots[3]==='skill_magic_fire_spark'){await press('4','Digit4');action='Fagulha à distância';}
    else if(s.energy>=8&&await evaluate("Aventura.view(ultimoEstadoObservado).enemies.some(e=>Aventura.weaponTargetInReach(ultimoEstadoObservado,e.id))")){await press('x','KeyX');action='Golpe do cajado';}
    const after=await read();explicit=after.mana<before.mana-1||after.energy<before.energy-1;
    if(after.mana<before.mana-1){lastCast=active();event(action,{floor:s.floor,run:s.run,distance:s.distance,before:s.mana,after:after.mana});}
    const move=await require('./arco-campanha-r19.cjs').recuar(evaluate);
    if(move&&move.moved>3)event('Mago recuou pelo teclado',{run:s.run,floor:s.floor,...move});
    else if(!explicit&&s.distance>160)await nav('Combate');
   }
   else if(arrowSlot&&!down&&s.slots[3]==='skill_ranged_bleeding_arrow'&&s.distance!=null&&s.distance<240&&s.energy>=24&&active()-lastTickShot>6500){
    const before=await read();await press('4','Digit4');const after=await read();lastTickShot=active();
    event('Flecha Sangrante pelo quarto atalho',{run:s.run,floor:s.floor,energyBefore:before.energy,energyAfter:after.energy,arrowsBefore:before.arrows,arrowsAfter:after.arrows,feedback:after.feedback,distance:s.distance});action='Flecha Sangrante';
   }
   else if(round>=19&&phase===1&&!down&&await require('./arco-campanha-r19.cjs')({s,press,evaluate,event,checkReach:round>=21,reserveVigor:round>=29?30:round===28&&s.threat?22:0})){action='Ataque';}
   else{const focused=(round>=19||phase===2&&s.run>=78)&&s.guardians.length&&await guardianControl.locateGuardian({evaluate,event,s,nav,close});
    if(!focused&&!hunting)await nav(down?'Descer um andar':'Combate');
    if(round>=19&&phase===0&&s.threat&&await require('./guarda-campanha-r19.cjs')({evaluate,press,event,s})){
     explicit=true;action='Guarda frontal';
     if(round>=32){
      const before=await read();
      if(before.hp>fullHp*.7&&before.energy>=40&&before.distance!==null&&before.distance<48){
       await press('x','KeyX');const after=await read();
       if(after.energy<before.energy-1||after.kills>before.kills)event('Resposta de espada após soltar a guarda',{floor:s.floor,run:s.run,hp:after.hp,energyBefore:before.energy,energyAfter:after.energy,feedback:after.feedback});
      }
     }
    }
    else if(s.threat&&s.canDodge&&s.energy>=15){await press(' ','Space');action='Esquiva';}
    else if(phase===2&&s.run>=76&&s.slots[3]==='skill_magic_fire_spark'&&s.mana>=10&&s.distance!=null&&s.distance<=sparkReach&&(s.distance>(round>=21?novaReach:180)||s.mana<22)&&active()-lastCast>1500){
     await press('4','Digit4');const after=await read();if(after.mana<s.mana-1){event('Fagulha Ígnea lançada',{run:s.run,floor:s.floor,before:s.mana,after:after.mana,rank:s.ranks.magic_fire_spark,target:s.distance,feedback:after.feedback});lastCast=active();explicit=true;}action='Fagulha Ígnea no quarto atalho';
    }
    else if(phase===2&&s.distance!=null&&s.distance<=(round>=21?novaReach:400)&&s.mana>=23&&active()-lastCast>1200){await press('f','KeyF');lastCast=active();action='Magia';}
    else if(s.distance!=null&&s.distance<(phase===1?555:phase===2?160:105)&&s.energy>=8&&(round<21||await evaluate("Aventura.view(ultimoEstadoObservado).enemies.some(e=>Aventura.weaponTargetInReach(ultimoEstadoObservado,e.id))"))){await press('x','KeyX');action='Ataque';}
    else if(phase===0&&s.mana>=20&&s.distance!=null&&s.distance<=novaReach&&active()-lastCast>3500){await press('f','KeyF');lastCast=active();action='Magia';}
   }
  }
  return {explicit,action};
 };
};
