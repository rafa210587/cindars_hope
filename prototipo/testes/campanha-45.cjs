'use strict';
const manifesto=require('./operar-manifesto.cjs');
const fs=require('node:fs'),path=require('node:path');
const {performance}=require('node:perf_hooks');
module.exports=async function({load,press,click,label:clickLabel,evaluate,sleep,capture,assert,errors}){
 let label=name=>name.startsWith('Despachar · ')?manifesto.send({evaluate,label:clickLabel},name.slice('Despachar · '.length)):clickLabel(name);
 const round=process.env.PROTO_CAMPANHA_RODADA,round39=round==='39',round38=round==='38'||round39,round37=round==='37'||round38,round36=round==='36'||round37,round35=round==='35'||round36,round34=round==='34'||round35,round33=round==='33'||round34,round32=round==='32'||round33,round31=round==='31'||round32,round30=round==='30'||round31,round29=round==='29'||round30,round28=round==='28'||round29,round27=round==='27'||round28,round26=round==='26'||round27,round25=round==='25'||round26,round24=round==='24'||round25,round23=round==='23'||round24,round22=round==='22'||round23,round21=round==='21'||round22,round20=round==='20'||round21,round19=round==='19'||round20,round18=round==='18'||round19,round17=round==='17'||round18,round16=round==='16'||round17,round15=round==='15',round14=round==='14',round13=round==='13',round12=round==='12'||round13||round14||round15||round16,round11=round==='11'||round12,round10=round==='10'||round11,round9=round==='9'||round10,round8=round==='8'||round9,round7=round==='7'||round8,round6=round==='6'||round7,round5=round==='5'||round6,round4=round==='4'||round5,round3=round==='3'||round4,round2=round==='2',advanced=round2||round3,name=advanced?'campanha-45-r'+round:'campanha-45';
 const segment=round6&&process.env.PROTO_CAMPANHA_SEGMENTO==='mochila';
 const primary=path.join('prototipo','evidencia','pos-correcoes',name);
 const directory=segment?path.join(primary,round13?'retomada-cartorio':'retomada-mochila'):primary;
 fs.mkdirSync(directory,{recursive:true});
 const journal=path.join(directory,'sessao.json'),events=path.join(directory,'eventos.jsonl'),key='cindars-hope.web.v1.campanha';
 const prior=fs.existsSync(journal)?JSON.parse(fs.readFileSync(journal)):null;
 const parentCheckpoint=segment?JSON.parse(fs.readFileSync(path.join(primary,'sessao.json'))):null;
 const segmentPlan=segment?JSON.parse(fs.readFileSync(path.join(primary,'segmentos.json'))):null;
 const segmentCredit=segment?segmentPlan.creditedBeforeResumeMs-(segmentPlan.additionalExcludedMs||0):0;
 const raw=prior?.save||parentCheckpoint?.save||fs.readFileSync(advanced?path.join(directory,'..',round39?'campanha-45-r38':round38?'campanha-45-r37':round37?'campanha-45-r36':round36?'campanha-45-r35':round35?'campanha-45-r34':round34?'campanha-45-r33':round33?'campanha-45-r32':round32?'campanha-45-r31':round31?'campanha-45-r30':round30?'campanha-45-r29':round29?'campanha-45-r28':round28?'campanha-45-r27':round27?'campanha-45-r26':round26?'campanha-45-r25':round25?'campanha-45-r24':round24?'campanha-45-r23':round23?'campanha-45-r22':round22?'campanha-45-r21':round21?'campanha-45-r20':round20?'campanha-45-r19':round19?'campanha-45-r18':round18?'campanha-45-r17':round17?'campanha-45-r16':round16?'campanha-45-r15':round15?'campanha-45-r14':(round13||round14)?'campanha-45-r12':round12?'campanha-45-r11':round11?'campanha-45-r10':round10?'campanha-45-r9':round9?'campanha-45-r8':round8?'campanha-45-r7':round7?'campanha-45-r6':round6?'campanha-45-r5':round5?'campanha-45-r4':round4?'campanha-45-r3':round3?'campanha-45-r2':'campanha-45',(round13||round14)?'antes-da-escolha.json':'partida-final.json'):path.join(directory,'..','campanha-talento-checkpoint.json'),'utf8');
 const activityFile=path.join(directory,'exclusoes-de-atividade.json'),activityCuts=fs.existsSync(activityFile)?JSON.parse(fs.readFileSync(activityFile,'utf8')):[];
 const excludedActivity=activityCuts.reduce((n,v)=>n+v.endActiveMs-v.startActiveMs,0);
 const session={activeMs:prior?.activeMs||0,targetMs:2700000-segmentCredit+excludedActivity,purchases:prior?.purchases||0,startedAt:prior?.startedAt||new Date().toISOString(),pid:process.pid};
 const active=()=>session.activeMs;
 const transactions=path.join(directory,'transacoes.jsonl');
 let observerTime=0;
 const previousLabel=label;
 if(round3)label=async text=>{
  const money=()=>evaluate("(()=>{const s=globalThis.ultimoEstadoObservado||Estado.carregar('campanha');return {gold:s.gold,corpseGold:s.adv.corpse?.gold||0,xp:s.xp,level:s.level,day:s.day,scene:s.scene,info:s.history[0]?.msg};})()");
  const before=await money();await previousLabel(text);const after=await money();
  if(before.gold!==after.gold){
   const begin=performance.now();
   const save=await evaluate('localStorage.getItem('+JSON.stringify(key)+')'),state=await read(true),receipt=await audit();
   assert.equal(state.gold,after.gold);assert.equal(state.xp,after.xp);
   fs.writeFileSync(journal+'.tmp',JSON.stringify({...session,updatedAt:new Date().toISOString(),state,receipt,save},null,1));fs.renameSync(journal+'.tmp',journal);
   fs.appendFileSync(transactions,JSON.stringify({timestamp:new Date().toISOString(),activeMs:Math.round(active()),action:text,before,after,delta:after.gold-before.gold})+'\n');
   observerTime+=performance.now()-begin;
  }
 };
 const event=(action,s)=>fs.appendFileSync(events,JSON.stringify({timestamp:new Date().toISOString(),activeMs:Math.round(active()),action,...s})+'\n');
 await evaluate('localStorage.setItem('+JSON.stringify(key)+','+JSON.stringify(raw)+')');await load();await evaluate('(()=>{const tick=Aventura.tick;Aventura.tick=function(s,dt){globalThis.ultimoEstadoObservado=s;return tick.call(this,s,dt);};})()');if(round21)await evaluate("(()=>{const persist=Estado.salvar;Estado.salvar=function(state,mode='campanha',...rest){const saved=persist.call(this,state,mode,...rest);if(saved&&mode==='campanha')globalThis.ultimoEstadoObservado=state;return saved;};})()");await click('#start');
 if(round4)await evaluate('('+function observe(trackGuardian){
  const original=Aventura.tick,touched=new Map(),previous=new Map(),lastBoss=new Map();let sceneKey='',lastCounts=null;globalThis.measuredKills=[];globalThis.bossTransitions=[];
  if(trackGuardian){globalThis.visibleMithril=null;const draw=BiomasCaverna.ore;
   BiomasCaverna.ore=function(ctx,node,x,y,band){if(node.type.includes('mithril')){const m=ctx.getTransform(),px=m.a*x+m.c*y+m.e,py=m.b*x+m.d*y+m.f,canvas=ctx.canvas,box=canvas.getBoundingClientRect();
    if(px>=15&&px<canvas.width-15&&py>=15&&py<canvas.height-15)globalThis.visibleMithril={id:node.id,at:performance.now(),cx:box.left+px*box.width/canvas.width,cy:box.top+py*box.height/canvas.height};}
    return draw.call(this,ctx,node,x,y,band);};}
  Aventura.tick=function(s,dt){const result=original.call(this,s,dt),a=s.adv,key=a.run+'-'+a.floor,firstRow=globalThis.measuredKills.length;
   if(sceneKey!==(s.scene+key)){for(const r of touched.values())r.interrupted=true;sceneKey=s.scene+key;}
   if(s.scene==='cave')for(const e of a.visited[key]?.enemies||[]){const id=key+'/'+e.id,old=previous.get(id),hp=e.hp,now=performance.now();
    if(trackGuardian&&e.boss&&a.floor>=60){const signature=[e.hp,e.phase,e.pending?.id,e.pending?.at].join('/');if(lastBoss.get(id)!==signature){globalThis.bossTransitions.push({run:a.run,floor:a.floor,id:e.id,species:e.type,hp:e.hp,phase:e.phase,action:e.pending?.id||null,gameClock:a.clock,heroHP:s.hp,gold:s.gold,xp:s.xp,granted:!!s.village.unlocks.recipe_unlock_mithril_work,bromecianUnlocked:!!s.village.unlocks.recipe_unlock_bromecian_work,carried:[...a.carried]});lastBoss.set(id,signature);}}
    if(old!=null&&old>hp){const r=touched.get(id)||{id,species:e.type,illusion:!!e.illusion,boss:!!e.boss,eliteAffix:e.eliteAffix||null,run:a.run,floor:a.floor,maxHp:e.maxHp,startHp:old,first:now,firstClock:a.clock,interrupted:false,hits:0};r.hits++;
     if(hp<=0){globalThis.measuredKills.push({...r,wallMs:Math.round(now-r.first),gameMs:Math.round((a.clock-r.firstClock)*1000),weapon:a.right,spell:a.spell,feedback:s.history[0]?.msg});touched.delete(id);}else touched.set(id,r);
    }previous.set(id,hp);
   }
   const additions=globalThis.measuredKills.slice(firstRow);
   for(const row of additions){
    row.counterDeltaSinceSample=lastCounts?(a.kills[row.species]||0)-(lastCounts[row.species]||0):null;
    row.sameSpeciesDeathsAtSample=additions.filter(other=>other.species===row.species).length;
   }
   lastCounts={...a.kills};return result;
  };
 }.toString()+')('+JSON.stringify(round6)+')');
 if(round20)await evaluate('('+require('./pressao-pos-guardiao-r20.cjs').toString()+')('+(round22?60:round21?45:80)+')');
 if(round6)await evaluate("(()=>{const canvas=document.querySelector('#world');for(let i=0;i<4;i++)canvas.dispatchEvent(new WheelEvent('wheel',{deltaY:100,bubbles:true,cancelable:true}));})()");
 async function read(stored=false){return evaluate(`(()=>{const s=${stored?"Estado.carregar('campanha')":"(globalThis.ultimoEstadoObservado||Estado.carregar('campanha'))"},a=s.adv,v=s.scene==='cave'?Aventura.view(s):null,enemies=(v?.enemies||[]).filter(e=>!e.neutral),seen=enemies.filter(e=>Aventura.sight(s,s,e)),dist=e=>Math.hypot((e.x-s.x)*3072,(e.y-s.y)*2048),near=seen.sort((a,b)=>dist(a)-dist(b))[0],shade=document.querySelector('#shade');return {maw:v?.enemies?.filter(e=>e.type==='enemy_glacier_maw'&&e.hp>0).map(e=>({hp:e.hp,distance:dist(e),visible:Aventura.sight(s,s,e)}))[0]||null,ithryndor:v?.enemies?.filter(e=>e.type==='boss_ithryndor'&&e.hp>0).map(e=>({hp:e.hp,max:e.maxHp,phase:e.phase,distance:dist(e),visible:Aventura.sight(s,s,e)}))[0]||null,exposure:a.fonteExposure||null,corruption:a.corruption||0,dot:a.dot||null,gameClock:a.clock,thrall:seen.filter(e=>e.type.endsWith('_thrall')&&e.hp>0&&!e.freed).sort((l,r)=>dist(l)-dist(r)).map(e=>({id:e.id,hp:e.hp,max:e.maxHp,distance:dist(e)}))[0]||null,fishingSpot:Aldeia.fishingSpot(s)?.name,dagna2:s.village.chainLog.sq_dagna_2,dagna3:s.village.chainLog.sq_dagna_3,glacierHide:s.bag.item_quest_glacier_hide||0,dagnaTalk:!!s.village.daily.talknpc_dagna,dagnaGift:!!s.village.daily.giftnpc_dagna,oreHint:s.village.oreHint,alaric:s.village.chainLog.sq_alaric_1||null,alaricProgress:Object.entries(a.kills||{}).reduce((total,[id,n])=>{const e=AventuraDados.enemies[id];return total+(e?.band===1&&!e.boss&&!e.mini?Math.max(0,n-(s.village.chainLog.sq_alaric_1?.kills?.[id]||0)):0)},0),annex:s.village.anexo,goat:s.village.herd.animal_goat,milk:(s.bag.item_animal_goat_milk||0)+(s.bag.item_animal_goat_milk_premium||0),cheese:s.bag.item_consumable_food_goat_cheese||0,cheeseJob:s.village.process.cheese,romanceDagna:s.village.romance.npc_dagna||null,lunar:a.lunarEncounter||null,plotIndex:s.village.index,plotList:s.village.plots.map(p=>({tilled:p.tilled,seed:p.seed||null,age:p.age,watered:p.watered,fert:p.fert})),season:Aldeia.calendar(s).season,waterStock:s.village.water,tier:s.village.tier,simple:s.bag.fertilizer_simple||0,improved:s.bag.fertilizer_improved||0,survey:s.village.chainLog.sq_zrix_1||null,grapeSeed:s.bag.item_seed_brigandini_grape||0,grapes:s.bag.item_crop_brigandini_grape||0,wine:s.bag.item_consumable_food_vale_wine||0,wineJob:s.village.process.wine,wineShipment:s.village.shipment.item_consumable_food_vale_wine||0,festivalName:Aldeia.calendar(s).festival,festivalMission:s.village.events["fq_veus_y"+Aldeia.calendar(s).year]||null,veilBought:!!s.village.daily.veil,goldWheat:s.bag.item_crop_wheat_gold||0,goldShipment:s.village.shipment.item_crop_wheat_gold||0,receipt:s.village.lastReceipt,starBag:s.bag.item_material_star_iron||0,starChest:s.village.chest.item_material_star_iron||0,meteorItem:s.bag.item_weapon_bow_meteoric||0,meteorJob:s.village.jobs.find(j=>j.id==="recipe_forge_meteoric_bow"),meteorDur:a.durability.weapon_bow_meteoric,smallCargo:Object.entries(s.bag).filter(([id,n])=>n>0&&/^(item_material_|item_fish_|item_food_)/.test(id)&&id!=="item_material_star_iron").sort((l,r)=>l[1]-r[1]).slice(0,5).map(([id])=>"Despachar · "+Aldeia.label(id)),slotCooldowns:a.slots.map(id=>a.cooldowns[id]||0),bowReach:a.variants?.ranged?Aventura.stats(s).find(r=>r.id==="reach")?.value:null,shot:Aventura.effects(s).filter(e=>e.actor==="player"&&e.flightSpeed).map(e=>({art:e.art,at:e.at,kind:e.kind,speed:e.flightSpeed,target:e.target})).at(-1),variants:a.variants||{},respecs:a.respecs||0,dagna:s.village.friend.npc_dagna||0,dagnaChain:s.village.chainLog.sq_dagna_1||null,dagnaJob:s.village.companions.npc_dagna,sales:s.village.sales||0,caveVisit:s.village.visitedCave,shippedWheat:s.village.shipment.item_crop_wheat||0,wheat:s.bag.item_crop_wheat||0,verses:s.bag.item_quest_litany_verse||0,pages:s.bag.item_quest_ledger_page||0,silver:s.bag.item_material_silver_ore||0,crystals:s.bag.item_material_arcane_crystal||0,foodStore:s.village.chest||{},fishLoot:Object.fromEntries(Object.entries(s.bag).filter(([id])=>id.startsWith('item_fish_'))),feed:s.bag.item_animal_feed||0,wood:s.bag.item_material_wood||0,stone:s.bag.item_material_stone||0,eggs:s.bag.item_animal_chicken_egg||0,construction:s.village.construction||null,homes:s.village.homesBuilt||[],hen:s.village.herd?.animal_chicken||null,story:Object.fromEntries(Object.entries(s.village.quests).map(([id,v])=>[id,{done:v.done,spoken:v.spoken,initialSales:v.sales||0,found:v.found||{},freed:v.freed||0,verdict:v.verdict||null}])),samples:s.marks?.samples||{},barrier:a.barrier||0,sealNext:!!a.sealNext,trap101:!!a.visited[a.run+'-101']?.trap,fatigue:s.fatigue,hunger:s.hunger,livingWater:s.bag.item_consumable_agua_viva||0,postCheckpoint:a.ending?a.checkpoints.filter(n=>n<Math.min(a.floor,100)&&a.visited[a.run+'-'+n]?.enemies.filter(e=>!e.dead&&e.hp>0&&!e.neutral).length>=3).at(-1):null,ending:a.ending||null,branchDone:!!a.branchDone,epilogueDay:a.epilogueDay||null,gate:!!a.gate,confirm:a.confirm||null,blackUnlocked:!!s.village.unlocks.recipe_unlock_blackstone_work,black:s.bag.item_material_stabilized_blackstone||0,blackAxe:s.bag.item_weapon_axe_blackstone||0,blackJob:s.village.jobs.find(j=>j.id==='recipe_forge_blackstone_axe')||null,blackIntegrity:a.durability.weapon_axe_blackstone,alloy:s.bag.item_material_bromecian_alloy||0,bromArmor:s.bag.item_armor_medium_bromecian||0,bromJob:s.village.jobs.find(job=>job.id==='recipe_forge_bromecian_medium_armor')||null,world:a.world,run:a.run,freeSlots:s.pack.filter(p=>!p).length,storeOptions:Object.entries(s.bag).filter(([id])=>/^item_(acc_|material_|essence_)/.test(id)&&!/^item_material_(mithril_ore|bromecian_alloy|stabilized_blackstone|stone)$/.test(id)).sort((a,b)=>a[1]-b[1]).slice(0,8).map(([id])=>'Guardar · '+Aldeia.label(id)),pick:a.pick,mithril:s.bag.item_material_mithril_ore||0,mithrilSword:s.bag.item_weapon_sword_mithril||0,mithrilDur:a.durability.weapon_sword_mithril,mithrilJob:s.village.jobs.some(row=>row.id==='recipe_forge_mithril_sword'),bromecianUnlocked:!!s.village.unlocks.recipe_unlock_bromecian_work,forgeUnlocked:!!s.village.unlocks.recipe_unlock_mithril_work,station:s.village.station,mithrilNodes:(v?.nodes||[]).filter(n=>n.type?.includes('mithril')&&n.remaining>0).map(n=>n.id),nest:v?.sites.find(p=>p.ashwingNest)?.id||null,egg:!!s.village.flags.coldEgg,eggDay:s.village.eggDay||null,hatched:!!s.village.flags.dragon_egg_hatched,house:s.house,potions:s.bag.item_consumable_potion_hp_small||0,ring:a.worn?.ring,ringAvailable:Object.keys(s.bag).some(id=>id.startsWith('item_acc_ring_')),day:s.day,hour:s.hour,floor:a.floor,scene:s.scene,level:s.level,xp:s.xp,points:a.points,ranks:a.ranks,slots:a.slots,skillReady:(a.cooldowns[a.slots[0]]||0)<=a.clock,threat:seen.some(e=>e.pending&&dist(e)<180&&e.pending.at-a.clock<.65),canDodge:!a.dead&&a.clock>=(a.cooldowns.dodge||0),hp:s.hp,mana:s.mana,energy:s.energy,gold:s.gold,guardians:enemies.filter(e=>e.boss).map(e=>({id:e.type,name:e.name,hp:e.hp,phase:e.phase})),bossKills:Object.fromEntries(Object.entries(a.kills).filter(([id])=>AventuraDados.enemies[id]?.boss||Object.values(a.visited).some(f=>f.enemies.some(e=>e.boss&&e.type===id)))),defeat:a.dead?s.history.slice(0,3).map(row=>row.msg):null,weapon:a.right,shop:s.village.shop,seeds:s.bag.item_seed_wheat||0,planted:s.village.plots.some(p=>p.seed),offhand:a.left,bow:Object.hasOwn(a.durability,'weapon_bow_basic'),bowDur:a.durability.weapon_bow_basic,spell:a.spell,spells:a.grimoire,dagger:Object.hasOwn(a.durability,'weapon_dagger_copper'),integrity:a.durability[a.right],sword:a.durability.weapon_sword_iron,steel:a.durability.weapon_sword_steel,armor:a.worn?.armor,sell:Object.entries(s.bag).filter(([id,n])=>id.startsWith('item_material_')&&n>3).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([id])=>'Vender · '+Aldeia.label(id)),arrows:s.bag.item_ammo_arrow_wood||0,dead:a.dead,corpse:a.corpse?.floor,corpseGold:a.corpse?.gold||0,carried:a.carried,fragments:a.fragments,checkpoints:a.checkpoints,kills:Object.values(a.kills).reduce((n,x)=>n+x,0),enemies:enemies.length,distance:near?dist(near):null,x:s.x,y:s.y,panel:shade.hidden?'':shade.dataset.panel,feedback:s.history[0]?.msg};})()`);}
 async function audit(live=false){const source=live?'globalThis.estadoReaberto':"Estado.carregar('campanha')";const snapshot=await evaluate("(()=>{const s="+source+",a=s.adv;return {world:a.world,run:a.run,scene:s.scene,floor:a.floor,day:s.day,x:s.x,y:s.y,gold:s.gold,bag:s.bag,pack:s.pack,quick:s.quick,deliveries:s.deliveries||{},slots:a.slots,level:s.level,xp:s.xp,hp:s.hp,energy:s.energy,mana:s.mana,points:a.points,ranks:a.ranks,weapon:a.right,left:a.left,worn:a.worn||{},durability:a.durability,kills:a.kills,bossKills:Object.fromEntries(Object.entries(a.kills).filter(([id])=>AventuraDados.enemies[id]?.boss||Object.values(a.visited).some(f=>f.enemies.some(e=>e.boss&&e.type===id)))),encounterBosses:Object.fromEntries(Object.entries(a.visited).map(([depth,f])=>[depth,f.enemies.filter(e=>e.boss).map(e=>({type:e.type,id:e.id,hp:e.hp}))]).filter(([,bosses])=>bosses.length)),visited:a.visited};})()");
  const digest=value=>require('node:crypto').createHash('sha256').update(JSON.stringify(value)).digest('hex');
  snapshot.visited=Object.fromEntries(Object.entries(snapshot.visited).map(([id,floor])=>[id,digest(floor)]));return snapshot;
 }
 async function checkpoint(stayPaused=false){await click('#settings');await label('Salvar agora');
  assert.equal(await evaluate("document.querySelector('#toast').textContent"),'Partida salva');
  const save=await evaluate('localStorage.getItem('+JSON.stringify(key)+')'),state=await read(true),receipt=await audit();
  fs.writeFileSync(journal+'.tmp',JSON.stringify({...session,updatedAt:new Date().toISOString(),state,receipt,save},null,1));for(let retry=0;;retry++){try{fs.renameSync(journal+'.tmp',journal);break;}catch(error){if(retry>=12||!['EPERM','EBUSY','EACCES'].includes(error.code))throw error;await sleep(100);}}if(!stayPaused)await label('Retomar jogo');return receipt;
 }
 async function close(){if(await evaluate("!document.querySelector('#shade').hidden"))await click('#close');}
 let previousTravel=null;
 async function returnSnapshot(){return evaluate("(()=>{const s=globalThis.ultimoEstadoObservado||Estado.carregar('campanha'),a=s.adv,id=a.run+'-'+a.floor,f=a.visited[id];return f?{id,layout:f.layout,dead:f.enemies.filter(e=>e.dead).map(e=>e.id).sort(),nodes:f.nodes.map(n=>[n.id,n.remaining]),chest:!!f.chest}:null;})()");}
 async function map(text){
  const destination={'Cindar’s Hope':'town','Caverna':'cave','Fazenda':'farm'}[text];
  if(destination&&(await read()).scene===destination){await close();return;}
  const arrival={'Descanso':'bed','Canteiros':'plots','Oficina':'workshop','Descer um andar':'descent','Subir um andar':'ascent','Fonte de Anya':'shrine','Mercado':'market','Recuperação':'corpse','Distritos e endereços':'doors','Preparar combate':'battle'}[text];
  for(let attempt=0;attempt<3;attempt++){
   const current=await evaluate("document.querySelector('#shade').hidden?'':document.querySelector('#shade').dataset.panel");
   if(arrival&&current===arrival)return;
   if(current!=='travel'){await close();await press('m','KeyM');}
   const mapButtons=destination?'#panelBody .linkset button':'#panelBody button';
   const chosen=await evaluate('(()=>{const shade=document.querySelector("#shade");if(shade.hidden||shade.dataset.panel!=="travel")return false;const b=[...document.querySelectorAll('+JSON.stringify(mapButtons)+')].find(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(text)+');if(b)b.click();return !!b;})()');
   if(chosen){
    if(round14&&destination==='cave'){const a=await read();event('Exposição do retorno pelo mapa',{day:a.day,run:a.run,floor:a.floor,corruption:a.corruption,exposure:a.exposure,health:a.hp,barrier:a.barrier,clock:a.gameClock});}
    if(round7&&destination==='farm')previousTravel=await returnSnapshot();
    if(round7&&destination==='cave'&&previousTravel){const returned=await returnSnapshot();if(returned?.id===previousTravel.id){const stable=returned.layout===previousTravel.layout&&previousTravel.dead.every(id=>returned.dead.includes(id))&&JSON.stringify(returned.nodes)===JSON.stringify(previousTravel.nodes)&&returned.chest===previousTravel.chest;event('Retorno ao mesmo andar',{key:returned.id,layout:returned.layout,beforeDead:previousTravel.dead.length,afterDead:returned.dead.length,nodes:returned.nodes.length,openedChest:returned.chest,stable});}previousTravel=null;}
    return;
   }await sleep(80);
  }
  if(round16&&(await read()).dead)return;
  throw Error('Destino do mapa indisponível: '+text+' · '+await buttons());
 }
 async function prepareSpell(id){
  await close();await press('k','KeyK');
  const chosen=await evaluate('(()=>{const el=document.querySelector("#prepared-spell");if(!el||![...el.options].some(o=>o.value==='+JSON.stringify(id)+'))return false;el.value='+JSON.stringify(id)+';el.dispatchEvent(new Event("change",{bubbles:true}));return true;})()');
  await close();return chosen;
 }
 async function buttons(){const rows=await evaluate("[...document.querySelectorAll('#panelBody button')].filter(b=>!b.disabled&&!b.classList.contains('blocked')).map(b=>b.firstChild?.textContent.trim())");
  const items=await evaluate(manifesto.choices);return rows.concat(items.map(name=>'Despachar · '+name));}
 async function equip(pattern){await close();await press('i','KeyI');if((await buttons()).includes('Equipamento e reparo'))await label('Equipamento e reparo');const item=(await buttons()).find(n=>pattern.test(n));if(item)await label(item);await close();return !!item;}
 async function usePotion(water=false){
  await close();await press('i','KeyI');if((await buttons()).includes('Mochila'))await label('Mochila');
  const pattern=water?'/^[ÁA]gua [Vv]iva$/':'/^Poção (pequena )?de vida$/i';
  const select=async()=>evaluate("[...document.querySelectorAll('button[data-slot]')].some(b=>{if(!"+pattern+".test(b.firstChild?.textContent.trim()))return false;b.click();return true;})");
  for(let i=0;i<20&&await evaluate("!!document.querySelector('#bag-prev:enabled')");i++)await click('#bag-prev');
  let selected=false;for(let i=0;i<20;i++){selected=await select();if(selected||!await evaluate("!!document.querySelector('#bag-next:enabled')"))break;await click('#bag-next');}
  const before=await read();let applied=false;if(selected&&(await buttons()).includes('Consumir')){await label('Consumir');const after=await read();if(water){applied=after.livingWater===before.livingWater-1;event('Água Viva consumida na mochila',{run:after.run,floor:after.floor,beforeHunger:before.hunger,afterHunger:after.hunger,beforeHP:before.hp,afterHP:after.hp,beforeFatigue:before.fatigue,afterFatigue:after.fatigue,beforeMana:before.mana,afterMana:after.mana,beforeCount:before.livingWater,afterCount:after.livingWater,applied});}else{applied=after.potions===before.potions-1;event('Uso de poção na mochila',{run:after.run,floor:after.floor,beforeHP:before.hp,afterHP:after.hp,beforeCount:before.potions,afterCount:after.potions,applied});}}
  if(round17&&!water&&!applied&&before.hp<70&&before.potions&&!(potionProbe.has(before.run+'-'+before.floor))){
   potionProbe.add(before.run+'-'+before.floor);event('Inspeção de poção indisponível',{run:before.run,floor:before.floor,hp:before.hp,selected,quantity:before.potions,panel:await evaluate("document.querySelector('#shade').dataset.panel"),visible:await evaluate("[...document.querySelectorAll('#panelBody button')].map(b=>({label:b.firstChild?.textContent,disabled:b.disabled||b.classList.contains('blocked'),detail:b.lastChild?.textContent})).filter(r=>/Consumir|Poção|Mochila|Equipamento/.test(r.label)).slice(0,14)"),feedback:before.feedback});}
  await close();return applied;
 }
 async function sellMaterial(offer){
  if(!round5){await label(offer);return;}
  const quote=await evaluate('('+function configure(label){
   const input=[...document.querySelectorAll('.sale-row input')].find(el=>el.getAttribute('aria-label')==='Quantidade · '+label);
   if(!input||Number(input.max)<4)return null;
   const quantity=Math.min(7,Math.max(1,Math.floor(Number(input.max)/3))),available=Number(input.max);
   input.value=String(quantity);input.dispatchEvent(new Event('input',{bubbles:true}));
   const preview=input.closest('.sale-row').querySelector('small').textContent;
   return {available,quantity,preview,total:Number(preview.match(/total (\d+) ouro/)?.[1])};
  }.toString()+')('+JSON.stringify(offer)+')');
  const before=await read();await label(offer);const after=await read();
  if(quote){assert.equal(after.gold-before.gold,quote.total);event('Venda parcial conferida',{run:after.run,floor:after.floor,label:offer,...quote,beforeGold:before.gold,afterGold:after.gold,beforeXP:before.xp,afterXP:after.xp});}
 }
 function useBow(s){return round7&&s.floor>=66&&s.floor%3===0&&s.bowDur>1&&s.arrows>0;}
 function forgeStage(s){if(round10)return s.blackUnlocked?(s.black>=5?'pedra negra com material':'pedra negra liberada'):'antes da pedra negra';if(round7)return s.bromecianUnlocked?'liga bromeciana liberada':'antes da liga bromeciana';if(!s.forgeUnlocked)return 'antes do guardião';return s.mithril>=5?'materiais obtidos':'liberada';}
 async function train(archery=false) {
  await close();await press('u','KeyU');
  const previous=await read(),learned=previous.ranks;
  let tree='melee',priority=['melee_capstone_battle_rhythm','melee.investida_quebra_guarda','melee.grito_desafio','melee.avanco_aco','melee_dodge_training','melee_battle_dash','melee_iron_grip','melee_guarded_stance','melee_two_handed_momentum'];
  if(round3){tree='magic';priority=['magic_fire_spark','magic_arcane_edge','magic_quick_channel','magic_mana_well'];}
  else if(round2){
   tree=learned.ranged_steady_hand&&!learned.magic_mana_well?'magic':'ranged';
   priority=tree==='magic'?['magic_mana_well']:['ranged_quick_nock','ranged_long_sight','ranged_steady_hand'];
  }
  if(archery){tree='ranged';priority=['ranged_capstone_eagle_focus','ranged_projectile_tuning','ranged_bleeding_arrow','ranged_kiting_steps','ranged_multishot_fan','ranged_charged_shot','ranged_long_sight','ranged_line_piercer','ranged_quick_nock','ranged_steady_hand','ranged_marked_prey'];}
  await click('#tree-'+tree);
  if(round10&&!archery)priority.push('magic_capstone_elemental_confluence','magic_elemental_ward','magic_ice_bind','magic_lightning_chain','magic_toxic_cloud','magic_slowing_sigils','magic_arcane_bolt_mastery');
  const sheet=()=>evaluate("Object.fromEntries(Aventura.stats(globalThis.ultimoEstadoObservado||Estado.carregar('campanha')).filter(r=>['lightDamage','reach','attackCooldown','mana'].includes(r.id)).map(r=>[r.id,r.value]))");
  const old=await sheet();
  for(const id of priority){
   if(!await evaluate('!!document.getElementById('+JSON.stringify('skill-'+id)+')'))continue;
   await evaluate('document.getElementById('+JSON.stringify('skill-'+id)+').click()');
   if(archery){const trainLabel=(await buttons()).find(n=>n.startsWith('Treinar '));if(!trainLabel)continue;await label(trainLabel);}else{
   if(!await evaluate("!!document.querySelector('#skill-confirm:enabled')"))continue;
   await click('#skill-confirm:enabled');}
   await evaluate("(()=>{const sel=document.querySelector('.training-detail select');if(sel&&sel.options.length>1&&!sel.value){sel.selectedIndex=1;sel.dispatchEvent(new Event('change',{bubbles:true}));}})()");
   const trained=await read();
   event('Ficha antes e depois do treino',{id,weapon:previous.weapon,before:old,after:await sheet(),pointsBefore:previous.points,pointsAfter:trained.points,rankBefore:learned[id]||0,rankAfter:trained.ranks[id]||0});break;
  }
  await close();
 }
 const dist=(a,b)=>Math.hypot((a.x-b.x)*3072,(a.y-b.y)*2048);
 const previousTrace=round6&&fs.existsSync(events)?fs.readFileSync(events,'utf8').trim().split(/\r?\n/).filter(Boolean).map(line=>JSON.parse(line)):[];
 const forgeChecks=new Set(previousTrace.filter(r=>r.action==='Receitas na forja física').map(r=>r.stage));
 const caveFishSpots=new Set(previousTrace.filter(r=>r.action==='Peixe retirado da caverna').map(r=>r.spot));
 let heraldPatrol=previousTrace.some(r=>r.action==='Patrulha ao senhor do andar 90');
 let deepReturn=previousTrace.some(r=>r.action==='Retorno à pressão do abismo');
 const bandReceipts=new Set(previousTrace.filter(r=>r.action==='Amostra de combate do arco fechada').map(r=>r.build+'-'+r.floor));
 const bandStarts=new Map(previousTrace.filter(r=>r.action==='Amostra de combate do arco aberta').map(r=>[r.build+'-'+r.run+'-'+r.floor,r]));
 let checkedOutdoor=previousTrace.some(r=>r.action==='Restrição de trigo fora da estufa'),goldHarvest=previousTrace.some(r=>r.action==='Colheita dourada fora de estação'),greenhouseSale=previousTrace.some(r=>r.action==='Remessa de trigo dourado liquidada'),plotWalk=-1e6;
 const capturedFalls=new Set(previousTrace.filter(r=>r.action==='Perda de XP exibida na derrota').map(r=>r.run));
 const potionProbe=new Set(previousTrace.filter(r=>r.action==='Inspeção de poção indisponível').map(r=>r.run+'-'+r.floor));
 const magicPatrol=round18?require('./travessia-r18.cjs')(previousTrace,round21?{round:round39?39:round38?38:round37?37:round36?36:round35?35:round34?34:round33?33:round32?32:round31?31:round30?30:round29?29:round28?28:round27?27:round26?26:round25?25:round24?24:round23?23:round22?22:21,excludedActivity,floors:round39?[60,75,70]:round38?[100,95,100]:round37?[90,90,95]:round36?[85,85,90]:round35?[80,80,85]:round34?[75,70,75]:round33?[65,55,50]:round32?[75,70,85]:round31?[85,80,90]:round30?[90,95,95]:round29?[95,95,95]:round28?[95,95,95]:round27?[90,95,100]:round26?[85,85,85]:round25?[80,80,80]:round24?[70,70,70]:round23?[65,65,65]:round22?[60,60,60]:[45,45,45],potionTargets:round32?[18,18,18]:round29?[16,16,16]:round28?[8,8,8]:round27?[24,24,24]:[12,12,12]}:round20?{round:20,excludedActivity,floors:[80,80,80],potionTargets:round32?[18,18,18]:round29?[16,16,16]:round28?[8,8,8]:round27?[24,24,24]:[12,12,12]}:round19?{round:19,floors:[80,80,85],potionTargets:[36,36,30]}:undefined):round17?require('./companhia-e-caverna-campanha.cjs')(previousTrace):(round15||round16)?require('./patrulha-arcana-campanha.cjs')(previousTrace,round16):null;
 const vineyard=require('./ciclo-vinicola-campanha.cjs').createVineyard(previousTrace);
 const greetingDays=new Set(previousTrace.filter(r=>r.action==='Saudação após o serviço de Dagna').map(r=>r.day));
 const verifiedBowSkills=new Set(previousTrace.filter(r=>r.action==='Habilidade de arco executada').map(r=>r.id));
 let dagnaMap=previousTrace.some(r=>r.action==='Mapa de veios de Dagna consultado');
 let cheeseProven=previousTrace.some(r=>r.action==="Queijo produzido na fazenda");
 let companionPaid=previousTrace.some(r=>r.action==="Lenha produzida pela companheira");
 let fishProven=previousTrace.some(r=>r.action==='Peixe fisgado no lago'),eggProven=previousTrace.some(r=>r.action==='Ovo recolhido no galinheiro');
 const epilogueTrace=round12&&segment?previousTrace.concat(fs.readFileSync(path.join(primary,'eventos.jsonl'),'utf8').trim().split(/\r?\n/).map(JSON.parse)):previousTrace;
 if(round13&&segment){fishProven=epilogueTrace.some(r=>r.action==='Peixe fisgado no lago');eggProven=epilogueTrace.some(r=>r.action==='Ovo recolhido no galinheiro');}
 let epilogueWork=epilogueTrace.some(r=>r.action==='Trabalho rural após a aliança'),epilogueTalk=epilogueTrace.some(r=>r.action==='Conversa após a aliança'),socialWalk=-1e6;
 let lastRouteSample=-1e6,lastFarmSample=-1e6;
 let lastMithrilTouch=-1e6,lastFieldSale=-1e6,lastOffered='',lastSkill=-1e6,lastHeal=-1e6,lastFarm=0,lastSeeds=0,lastArchive=0,lastSpell=-1e6,lastBarrier=-1e6;
 let s=await read(),mode='fight',since=0,lastNav=-1e6,lastHp=s.hp,lastSave=performance.now(),lastTrain='',failedWalk=0,failedPass=0,lastLog=0,repairs=0,stalled=0,marketAttempts=0;
 let observedFloor=s.floor,killsOnArrival=s.kills,highestExplored=s.floor;
 if(round4&&fs.existsSync(events))for(const line of fs.readFileSync(events,'utf8').trim().split(/\r?\n/)){if(line){const entry=JSON.parse(line);if(entry.scene==='cave')highestExplored=Math.max(highestExplored,entry.floor);}}
 assert.equal(s.world,1492271417);if(!round16||!s.dead)await checkpoint();event('Início ou retomada',{...s,version:Object.fromEntries(['aventura.js','aventura-dados.js','mundo.js','aldeia.js'].map(f=>[f,require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join('prototipo',f))).digest('hex')]))});
 function switchTo(next){mode=next;since=performance.now();lastNav=-1e6;failedWalk=0;}
 async function nav(id){if(performance.now()-lastNav>4500){await map(id);lastNav=performance.now();}}
 while(active()<session.targetMs||(round8&&!round9&&active()+segmentCredit<2940000&&s.floor>=75&&s.armor!=='item_armor_medium_bromecian')){
  if(fs.existsSync(path.join(directory,'interromper'))&&(!round16||!s.dead&&(s.scene!=='cave'||s.hp>=60))){await close();await press('Escape','Escape');await label('Salvar agora');await checkpoint();event('Pausa solicitada',s);return;}
  if(s.scene==='cave'&&s.floor!==observedFloor){observedFloor=s.floor;killsOnArrival=s.kills;highestExplored=Math.max(highestExplored,s.floor);}
  const before=s,t=performance.now(),overheadAtStart=observerTime;let action=mode,explicit=false;const goldBefore=before.gold;
  if(s.dead){if(s.panel!=='corpse'&&s.panel!=='battle'){await close();await map('Preparar combate');}if((await buttons()).includes('Despertar na Fonte')){
   if(round17&&!capturedFalls.has(s.run)){
    const record=await evaluate("(()=>{const s=globalThis.ultimoEstadoObservado||Estado.carregar('campanha'),c=s.adv.corpse;return {lost:c?.lostXp||0,level:s.level,wallet:s.gold,bodyGold:c?.gold||0,lines:document.querySelector('#panelBody')?.innerText||''};})()");
    if(record.lost>0&&record.lines.includes(record.lost+' XP')){event('Perda de XP exibida na derrota',{run:s.run,floor:s.floor,...record});if(!capturedFalls.size)await capture('pos-correcoes/'+name+'/derrota-xp');capturedFalls.add(s.run);}
   }
   await label('Despertar na Fonte');explicit=true;switchTo('corpse');}}
  else if(advanced&&s.corpse&&s.scene!=='cave'&&s.gold+s.corpseGold>=50){if(mode!=='salvage')switchTo('salvage');if(s.scene==='farm')await map('Cindar’s Hope');else if(s.scene==='town'&&s.panel==='shrine'){const choices=await buttons();if(choices.includes('Pedir recuperação a Anya')){await label('Pedir recuperação a Anya');event('Resgate na Fonte',await read());const fragment=(await buttons()).find(n=>n.startsWith('Integrar Fragmento'));if(fragment){await label(fragment);event(fragment,await read());}if((await buttons()).includes('Beber água viva'))await label('Beber água viva');await close();explicit=true;switchTo('fight');}}else await nav('Fonte de Anya');}
  else if(round15||round16){const result=await magicPatrol({s,nav,map,buttons,usePotion,press,close,label,read,equip,prepareSpell,sleep,event,capture,name,active,evaluate,click});explicit=result.explicit;action=result.action;}
  else if(round14&&s.ending==='use'&&!s.branchDone&&s.epilogueDay!=null&&(s.scene==='cave'||s.hp<85&&s.scene!=='cave')){
   if(s.scene!=='cave'){
    if(s.scene!=='farm')await map('Fazenda');
    else if(s.panel!=='bed')await nav('Descanso');
    else{await label('Dormir até amanhã');const after=await read();event('Descanso antes do confronto final',{before:s.hp,after:after.hp,day:after.day});await close();explicit=true;}
   }else if(s.hp<46&&s.potions){explicit=await usePotion();action='Usar poção de vida';}
   else if(s.hp<26){await map('Fazenda');event('Retirar do encontro de Usar',{hp:s.hp,boss:s.ithryndor});}
   else{
    if(mode!=='useDuel')switchTo('useDuel');
    await nav('Combate');
    if(s.threat&&s.canDodge&&s.energy>=14){await press(' ','Space');action='Esquiva';}
    else if(s.slots?.[0]&&s.skillReady&&s.energy>=20&&s.distance!=null&&s.distance<155&&performance.now()-lastSkill>5500){await press('1','Digit1');lastSkill=performance.now();action='Habilidade no atalho 1';}
    else if(s.distance!=null&&s.distance<125&&s.energy>=8){await press('x','KeyX');action='Ataque';}
    else if(s.distance!=null&&s.distance<360&&s.mana>=15){await press('f','KeyF');action='Magia';}
   }
  }
  else if(round13&&s.branchDone&&(!s.samples.final?.closed||!s.samples.soul?.closed)){
   const investigate=!s.samples.final||!s.samples.soul;
   if(investigate&&s.scene!=='cave')await map('Caverna');
   else if(investigate&&s.floor<100&&!s.samples.final){
    if(s.panel==='ascent'&&(await buttons()).includes('Marco · andar 100')){await label('Marco · andar 100');explicit=true;}
    else await nav('Subir um andar');
   }else if(investigate&&s.panel!=='mine')await nav('Mineração');
   else if(!investigate&&s.scene!=='town')await map(s.scene==='cave'?'Fazenda':'Cindar’s Hope');
   else if(!investigate&&s.panel!=='shrine')await nav('Fonte de Anya');
   else{
    const op=(await buttons()).find(n=>['Examinar · Convergência final','Examinar · Drenagem da alma','Realizar ritual de contenção','Registrar o desfecho da convergência'].includes(n));
    if(op){const before=s.samples;await label(op);const after=await read();event('Investigação após Selar',{op,floor:after.floor,scene:after.scene,x:after.x,y:after.y,before,after:after.samples,feedback:after.feedback});explicit=true;if(after.samples.final?.closed&&after.samples.soul?.closed){await capture('pos-correcoes/'+name+'/ritual-e-convergencia');await close();}}
   }
  }
  else if(round13&&s.samples.final?.closed&&s.samples.soul?.closed&&s.freeSlots===0&&(!s.pages&&!s.story.mq_act3_01_blackstone_ledger?.done||s.story.mq_act3_05_fragment_of_life?.done&&!s.verses&&!s.story.mq_act4_01_litany_complete?.done)){
   if(s.scene!=='farm')await map(s.scene==='interior'?'Cindar’s Hope':'Fazenda');else if(s.panel!=='chest')await nav('Baú');else{const choices=await buttons(),op=s.storeOptions.find(n=>choices.includes(n))||choices.find(n=>n.startsWith('Guardar · '));if(op){await label(op);event('Espaço para páginas no baú',{op,slots:(await read()).freeSlots,day:s.day});explicit=true;}}
  }
  else if(round13&&s.samples.final?.closed&&s.samples.soul?.closed&&!s.story.mq_act4_05_final_choice?.done){
   if(mode!=='storyRoute')switchTo('storyRoute');
   const [id,target]=[['mq_act1_00','Padre Corvus'],['mq_act1_01_fonte_adormecida','Thalindra Véu-de-Lua'],['mq_act1_02_registros_perdidos','Maelor Cinza'],['mq_act1_03_eco_da_agua',null],['mq_act1_04_guardiao_da_agua',null],['mq_act1_05_fragmento_da_agua','Padre Corvus'],['mq_act2_01_records_of_silver','Thalindra Véu-de-Lua'],['mq_act2_02_the_veiled_visitor','Vaelrion'],['mq_act2_03_song_below','Liora Canta-Rio'],['mq_act2_04_gate_of_frost',null],['mq_act2_05_fragment_of_memory','Padre Corvus'],['mq_act3_01_blackstone_ledger','Thalindra Véu-de-Lua'],['mq_act3_02_thrall_mercy',null],['mq_act3_03_the_quiet_priest','Padre Corvus'],['mq_act3_04_warden_of_silence','Nymirian'],['mq_act3_05_fragment_of_life','Padre Corvus'],['mq_act4_01_litany_complete','Padre Corvus'],['mq_act4_02_the_jailer',null],['mq_act4_03_vel_karaum','Nymirian'],['mq_act4_04_broken_remembrance','Padre Corvus'],['mq_act4_05_final_choice','Padre Corvus']].find(([key])=>!s.story[key]?.done),entry=s.story[id],opts=await buttons();
   const fromChest=id==='mq_act2_01_records_of_silver'&&s.silver<1?'Minério de prata':id==='mq_act2_03_song_below'&&s.crystals<6?'Cristal arcano':null;
   const missingPage=id==='mq_act3_01_blackstone_ledger'&&entry&&[['House_Archive','Arquivo de Thalindra','Praça central'],['House_Registry','Cartório','Câmara nordeste'],['House_MarketHall','Mercado coberto','Mercado oeste']].find(([house])=>!entry.found[house]);
   if(entry&&id==='mq_act4_01_litany_complete'&&s.verses<3){
    const depth=[75,80,85,90,95,100].find(n=>!entry.found[n]);
    if(s.scene!=='cave')await map(s.scene==='farm'?'Caverna':s.scene==='interior'?'Cindar’s Hope':'Fazenda');
    else if(s.floor!==depth){
     if(s.panel!=='ascent')await nav('Subir um andar');
     else{await label('Marco · andar '+depth);event('Rota à câmara do verso',{depth});explicit=true;await close();}
    }else if(s.panel==='caveChest'&&opts.includes('Decifrar o verso na câmara')){
     await label('Decifrar o verso na câmara');const after=await read();event('Verso recuperado na câmara',{floor:s.floor,before:s.verses,after:after.verses,found:after.story[id].found,feedback:after.feedback});await close();explicit=true;
    }else await nav('Baú do andar');
   }else if(id==='mq_act3_02_thrall_mercy'&&entry&&entry.freed<3){
    if(s.scene==='cave'&&s.hp<65&&s.potions){explicit=await usePotion();}
    else if(s.scene!=='cave')await map(s.scene==='farm'?'Caverna':'Fazenda');
    else if(s.floor!==74){if(s.panel==='ascent'){const op=s.floor===75?'Subir ao andar 74':'Marco · andar 75';if(opts.includes(op)){await label(op);event('Percurso para libertar os servos',{op,floor:(await read()).floor});await close();explicit=true;}}else await nav('Subir um andar');}
    else if(s.thrall&&s.thrall.distance<105&&s.thrall.hp<=s.thrall.max*.5){
     if(s.panel!=='battle')await map('Preparar combate');
     else if(opts.includes('Libertar o servo')){await label('Libertar o servo');const after=await read();event('Servo libertado na caverna',{floor:s.floor,id:s.thrall.id,hp:s.thrall.hp,max:s.thrall.max,freedBefore:entry.freed,freedAfter:after.story[id].freed,killsBefore:s.kills,killsAfter:after.kills});await close();explicit=true;}
     else await close();
    }else{
     if(s.panel)await close();
     await nav('Combate');
     if(s.thrall&&s.thrall.distance<94&&s.thrall.hp>s.thrall.max*.5&&s.energy>=9){await press('x','KeyX');action='Enfraquecer servo';}
     else if((!s.thrall||s.thrall.distance>140)&&s.distance!=null&&s.distance<120&&s.energy>=9){await press('x','KeyX');action='Ataque';}
     else if(s.threat&&s.canDodge&&s.energy>14){await press(' ','Space');action='Esquiva';}
    }
   }else if(missingPage){
    const [house,title,district]=missingPage;
    if(s.scene==='cave')await map('Fazenda');
    else if(s.scene==='farm'||s.scene==='interior'&&s.house!==house)await map('Cindar’s Hope');
    else if(s.scene==='interior'){
     const op='Examinar o livro de registros';if(opts.includes(op)){await label(op);const after=await read();if(after.story[id].found[s.house])event('Página do livro-razão recuperada',{house:s.house,day:s.day,found:after.story[id].found,feedback:after.feedback});else throw Error('Não foi possível recuperar a página: '+await evaluate(document.querySelector('#toast').textContent));await close();explicit=true;}
     else await nav('Interior');
    }else if(s.hour<10||s.hour>=16){if(opts.includes('Aguardar 1 hora'))await label('Aguardar 1 hora');else await nav('Mercado');}
    else if(s.panel==='doors'||s.panel?.startsWith('door:')||opts.some(n=>n.endsWith(' · '+title))){const door=opts.find(n=>n.endsWith(' · '+title));if(door){await label(door);socialWalk=performance.now();event('Percurso físico à página',{house,title,door,district,scene:s.scene,panel:s.panel});}else if(opts.includes(district))await label(district);}
    else if(performance.now()-socialWalk>17000)await nav('Distritos e endereços');
   }else if(entry&&fromChest){
    if(s.scene!=='farm')await map(s.scene==='interior'?'Cindar’s Hope':'Fazenda');
    else if(s.panel!=='chest')await nav('Baú');
    else{const op=opts.find(n=>n==='Retirar · '+fromChest);if(op){await label(op);explicit=true;event('Insumo do baú para missão',{id,op,day:s.day,silver:(await read()).silver,crystals:(await read()).crystals});}}
   }else if(entry&&['Vaelrion','Nymirian'].includes(target)&&!entry.spoken){
    if(s.scene!=='cave')await map(s.scene==='farm'?'Caverna':'Fazenda');
    else if(s.panel!=='ascent')await nav('Subir um andar');
    else{const depth=target==='Vaelrion'?15:id==='mq_act4_03_vel_karaum'?90:60;const op=s.floor===depth?'Ouvir '+target:'Marco · andar '+depth;if(opts.includes(op)){await label(op);explicit=true;event('Audiência na caverna',{op,floor:(await read()).floor,entry:(await read()).story[id],feedback:(await read()).feedback});await close();}}
   }else if(s.scene==='cave')await map('Fazenda');
   else if(s.scene==='farm')await map('Cindar’s Hope');
   else if(entry&&id==='mq_act3_03_the_quiet_priest'&&entry.spoken&&!entry.verdict&&opts.includes('Prender o sacerdote')){await label('Prender o sacerdote');explicit=true;event('Veredito de Corvus',{before:entry.verdict,after:(await read()).story[id].verdict});await close();}
   else if(!entry||!target||entry.spoken&&(id!=='mq_act3_03_the_quiet_priest'||entry.verdict)){
    if(s.scene==='interior')await map('Cindar’s Hope');
    else if(s.panel==='quests'){await click('[data-quest-id="'+id+'"]');const op=(await buttons()).find(n=>n.startsWith(entry?'Concluir · ':'Campanha · '));if(op){await label(op);event('Diário da história no pós-jogo',{id,op,day:s.day,before:entry||null,after:(await read()).story[id],goldBefore:s.gold,goldAfter:(await read()).gold,stoneBefore:s.stone,stoneAfter:(await read()).stone,silverBefore:s.silver,silverAfter:(await read()).silver,crystalsBefore:s.crystals,crystalsAfter:(await read()).crystals});explicit=true;await close();}}
    else await nav('Missões');
   }else if(opts.includes('Conversar com '+target)){await label('Conversar com '+target);const result=await read();event('Diálogo autorado para a história',{id,target,day:s.day,scene:s.scene,house:s.house,before:entry,after:result.story[id],feedback:result.feedback});explicit=true;if(id!=='mq_act3_03_the_quiet_priest')await close();}
   else if(opts.some(n=>n.startsWith('Atravessar · ')||n.startsWith('Abrir · '))){await label(opts.find(n=>n.startsWith('Atravessar · ')||n.startsWith('Abrir · ')));socialWalk=performance.now();}
   else if(s.scene==='interior'&&performance.now()-socialWalk>5000){await close();await press('m','KeyM');const names=await buttons();event('Destinos para a história',{scene:s.scene,house:s.house,target,options:names});if(names.includes(target))await label(target);else await map('Cindar’s Hope');socialWalk=performance.now();}
   else if(s.scene==='town'&&(target==='Maelor Cinza'?(s.hour>=1&&s.hour<20):(s.hour<10||s.hour>=16))){if(opts.includes('Aguardar 1 hora'))await label('Aguardar 1 hora');else await nav('Mercado');}
   else if(s.scene==='town'&&s.panel==='residents'&&opts.includes(target)){await label(target);socialWalk=performance.now();}
   else if(s.scene==='town'&&performance.now()-socialWalk>6000)await nav('Moradores');
  }
  else if(round13&&s.story.mq_act4_05_final_choice?.done&&!s.story.quest_echo_from_the_cave?.done){
   if(mode!=='sideJournal')switchTo('sideJournal');
   const [id,title]=[['quest_first_supplies_for_cindar','Suprimentos para Cindar'],['quest_tools_for_the_town','Ferramentas para a Cidade'],['quest_echo_from_the_cave','Eco das Cavernas']].find(([key])=>!s.story[key]?.done);
   if(s.panel==='quests')await click('[data-quest-id="'+id+'"]');
   const entry=s.story[id],opts=await buttons(),op=(entry?'Entregar · ':'Aceitar · ')+title;
   if(s.panel==='quests'&&opts.includes(op)){
    await label(op);const after=await read();event('Missão secundária no diário',{op,day:s.day,before:s.gold,after:after.gold,woodBefore:s.wood,woodAfter:after.wood,stoneBefore:s.stone,stoneAfter:after.stone,entry:after.story[id]});await close();explicit=true;
   }else if(entry&&id==='quest_first_supplies_for_cindar'&&s.wood<2){
    if(s.scene!=='farm')await map(s.scene==='interior'?'Cindar’s Hope':'Fazenda');
    else if(s.panel!=='chest')await nav('Baú');
    else if(opts.includes('Retirar · Madeira')){await label('Retirar · Madeira');explicit=true;await close();}
    else{await nav('Bosque');if((await buttons()).includes('Cortar lenha')){await label('Cortar lenha');explicit=true;await close();}}
   }else if(entry&&id==='quest_tools_for_the_town'&&!s.story[id].done&&s.sales<=(entry.initialSales||0)){
    if(s.scene!=='farm')await map(s.scene==='interior'?'Cindar’s Hope':'Fazenda');
    else if(s.shippedWheat){if(s.panel==='bed'){await label('Dormir até amanhã');const after=await read();event('Remessa de trigo recebida',{salesBefore:s.sales,salesAfter:after.sales,before:s.gold,after:after.gold});await close();explicit=true;}else await nav('Descanso');}
    else if(s.wheat){if(s.panel==='shipping'){const op=opts.find(n=>n==='Despachar · Trigo');if(op){await label(op);event('Trigo despachado na fazenda',{before:s.wheat,after:(await read()).wheat});explicit=true;await close();}}else await nav('Caixa de remessas');}
   }else if(entry&&id==='quest_echo_from_the_cave'&&!s.caveVisit)await map(s.scene==='farm'?'Caverna':s.scene==='interior'?'Cindar’s Hope':'Fazenda');
   else if(s.scene!=='town')await map(s.scene==='cave'?'Fazenda':'Cindar’s Hope');
   else if(s.panel!=='quests')await nav('Missões');
  }
  else if((round13&&s.story.quest_echo_from_the_cave?.done||round14&&s.branchDone)&&!companionPaid){
   const target='Dagna Rocha-Morna',opts=await buttons();
   if(mode!=='household')switchTo('household');
   if(s.dagnaJob===3){
    if(s.scene!=='farm')await map(s.scene==='interior'?'Cindar’s Hope':'Fazenda');
    else if(s.hen&&s.hen.fed!==s.day&&s.feed){
     if(s.panel!=='animals')await nav('Criação de animais');
     else{const op=opts.find(n=>n.startsWith('Alimentar · Galinha'));if(op){await label(op);event('Galinha alimentada antes do turno',{day:s.day,feedBefore:s.feed,feedAfter:(await read()).feed});await close();explicit=true;}}
    }else if(s.panel==='bed'){
     await label('Dormir até amanhã');const after=await read();if(after.wood>=s.wood+2){companionPaid=true;event('Lenha produzida pela companheira',{dayBefore:s.day,dayAfter:after.day,woodBefore:s.wood,woodAfter:after.wood,job:after.dagnaJob});}explicit=true;await close();
    }else await nav('Descanso');
   }else if(s.dagna>=10){
    if(s.scene!=='town')await map(s.scene==='cave'?'Fazenda':'Cindar’s Hope');
    else if(s.panel!=='companions')await nav('Companheiros');
    else{const op=opts.find(n=>n==='Convidar · '+target||n==='Lenha');if(op){await label(op);const after=await read();event('Trabalho comunitário de Dagna',{op,friend:s.dagna,before:s.dagnaJob??null,after:after.dagnaJob});explicit=true;}}
   }else if(opts.includes('Pedir que ela mostre')&&s.dagnaChain&&!s.dagnaChain.done){
    await label('Pedir que ela mostre');const after=await read();event('Entrega do pedido pessoal de Dagna',{goldBefore:s.gold,goldAfter:after.gold,xpBefore:s.xp,xpAfter:after.xp,friendBefore:s.dagna,friendAfter:after.dagna,stoneBefore:s.stone,stoneAfter:after.stone});explicit=true;
   }else if(opts.includes('Pedido pessoal 1/3 · '+target)){
    await label('Pedido pessoal 1/3 · '+target);event('Pedido pessoal aceito',{target,day:s.day});explicit=true;
   }else if(opts.includes('Conversar com '+target)){
    const gift=opts.find(n=>/^Presentear · (Peixe comum|Minério de cobre|Minério de ferro|Ovo|Essência)/.test(n));
    const op=s.dagna>=1&&gift?gift:'Conversar com '+target;await label(op);const after=await read();event('Amizade com Dagna',{op,day:s.day,before:s.dagna,after:after.dagna,feedback:after.feedback});explicit=after.dagna!==s.dagna;
   }else if(opts.some(n=>n.startsWith('Atravessar · ')||n.startsWith('Abrir · '))){await label(opts.find(n=>n.startsWith('Atravessar · ')||n.startsWith('Abrir · ')));socialWalk=performance.now();}
   else if(s.scene==='farm')await map('Cindar’s Hope');
   else if(s.scene==='cave')await map('Fazenda');
   else if(s.scene==='interior'&&performance.now()-socialWalk>5000){await close();await press('m','KeyM');if((await buttons()).includes(target))await label(target);else await map('Cindar’s Hope');socialWalk=performance.now();}
   else if(s.scene==='town'&&performance.now()-socialWalk>30000&&(s.hour<10||s.hour>=16)){if(opts.includes('Aguardar 1 hora'))await label('Aguardar 1 hora');else await nav('Mercado');}
   else if(s.scene==='town'&&s.panel==='residents'&&opts.includes(target)){await label(target);socialWalk=performance.now();event('Rota à moradora Dagna',{day:s.day,hour:s.hour,scene:s.scene,position:[s.x,s.y]});}
   else if(s.scene==='town'&&performance.now()-socialWalk>30000)await nav('Moradores');
  }
  else if(round13&&companionPaid&&!cheeseProven){
   if(mode!=='dairy')switchTo('dairy');
   if(s.scene!=='farm')await map(s.scene==='interior'?'Cindar’s Hope':'Fazenda');
   else{
    const project=!s.homes.includes('barn')?'Celeiro':!s.homes.includes('cheese')?'Queijaria':null;
    const needSpace=s.freeSlots===0&&(project&&!s.wood||s.goat?.stock&&!s.milk||s.cheeseJob&&s.day>=s.cheeseJob.ready&&!s.cheese);
    const area=needSpace?(s.milk&&s.cheeseJob?'shipping':'chest'):s.construction||s.cheeseJob&&s.day<s.cheeseJob.ready||s.goat?.fed===s.day&&!s.goat.stock&&!s.milk&&!s.cheeseJob?'bed':project?(s.wood>=(project==='Celeiro'?24:30)?'buildings':'forest'):s.milk||s.cheeseJob?'workshop':'animals';
    const controls={shipping:'Caixa de remessas',chest:'Baú',bed:'Descanso',buildings:'Construções',forest:'Bosque',workshop:'Oficina',animals:'Criação de animais'};
    if(area!=='workshop'&&s.annex)await nav('Sair da construção');
    else if(area==='workshop'&&s.annex!=='cheese')await nav('Queijaria');
    else if(s.panel!==area)await nav(controls[area]);
    else{
     const opts=await buttons(),op=area==='shipping'?opts.find(x=>x==='Despachar · Leite de cabra'):area==='chest'?(s.storeOptions.find(x=>opts.includes(x))||opts.find(n=>n.startsWith('Guardar · '))):area==='bed'?'Dormir até amanhã':area==='forest'?opts.find(n=>n==='Derrubar árvore'||n==='Cortar lenha'):area==='buildings'?'Construir · '+project:area==='workshop'?opts.find(n=>n.startsWith(s.cheeseJob?'Recolher · Queijo':'Queijaria · ')):!s.goat?'Adotar · Cabra':s.goat.stock?opts.find(n=>n.startsWith('Cabra 1 · recolher ')):s.feed?opts.find(n=>n.startsWith('Alimentar · Cabra')):'Comprar ração';
     if(op&&opts.includes(op)){
      await label(op);const after=await read();event('Produção de laticínios',{op,day:s.day,goldBefore:s.gold,goldAfter:after.gold,woodBefore:s.wood,woodAfter:after.wood,feedBefore:s.feed,feedAfter:after.feed,milkBefore:s.milk,milkAfter:after.milk,cheeseBefore:s.cheese,cheeseAfter:after.cheese,goat:after.goat,job:after.cheeseJob,feedback:after.feedback});
      if(after.cheese>s.cheese){cheeseProven=true;event('Queijo produzido na fazenda',{day:after.day,cheese:after.cheese,from:'leite da cabra adotada'});}
      await close();explicit=true;
     }
    }
   }
  }
  else if(round13&&cheeseProven&&!s.alaric?.done){
   if(mode!=='alaricHunt')switchTo('alaricHunt');
   const opts=await buttons(),target='Ser Alaric Veyr';
   if(s.alaric&&s.alaricProgress<6){
    if(s.scene!=='cave')await map(s.scene==='farm'?'Caverna':s.scene==='interior'?'Cindar’s Hope':'Fazenda');
    else if(s.floor>15||!s.enemies){
     if(s.panel!=='ascent')await nav('Subir um andar');
     else{const next=s.floor===5?10:s.floor===10?15:5;await label('Marco · andar '+next);explicit=true;await close();}
    }else if(s.weapon!=='weapon_bow_basic'&&s.arrows>0&&s.bowDur>0&&s.alaricProgress<2){explicit=await equip(/^Principal · Arco básico/i);action='Empunhar arco adquirido';}
    else if(s.alaricProgress>=2&&s.weapon==='weapon_bow_basic'){explicit=await equip(/^Principal · Espada de mithril/i);action='Empunhar a espada forjada';}
    else if(s.distance!=null&&s.distance<(s.weapon==='weapon_bow_basic'?210:s.alaricProgress>=4?160:82)){
     if(s.panel)await close();
     if(s.alaricProgress>=4&&s.mana>=20){await press('f','KeyF');action='Magia';}
     else{await press('x','KeyX');action='Ataque';}
    }else await nav('Combate');
   }else if(s.scene==='cave')await map('Fazenda');
   else if(s.scene==='farm')await map('Cindar’s Hope');
   else if(opts.includes('Ajudar a regularizar com Mara')&&s.alaric&&s.alaricProgress>=6){
    await label('Ajudar a regularizar com Mara');const after=await read();event('Contrato de Alaric entregue',{day:s.day,run:s.run,progress:s.alaricProgress,beforeGold:s.gold,afterGold:after.gold,beforeXP:s.xp,afterXP:after.xp,beforeKills:s.kills,afterKills:after.kills,done:after.alaric?.done});explicit=true;await close();
   }else if(opts.includes('Pedido pessoal 1/3 · '+target)){
    await label('Pedido pessoal 1/3 · '+target);const after=await read();event('Contrato de caça de Alaric aceito',{day:s.day,run:s.run,beforeTotal:s.kills,progress:after.alaricProgress});explicit=true;await close();
   }else if(opts.some(n=>n.startsWith('Atravessar · ')||n.startsWith('Abrir · '))){await label(opts.find(n=>n.startsWith('Atravessar · ')||n.startsWith('Abrir · ')));socialWalk=performance.now();}
   else if(s.scene==='interior'&&performance.now()-socialWalk>5000){await close();await press('m','KeyM');if((await buttons()).includes(target))await label(target);else await map('Cindar’s Hope');socialWalk=performance.now();}
   else if(s.scene==='town'&&performance.now()-socialWalk>30000&&(s.hour<10||s.hour>=16)){if(opts.includes('Aguardar 1 hora'))await label('Aguardar 1 hora');else await nav('Mercado');}
   else if(s.scene==='town'&&s.panel==='residents'&&opts.includes(target)){await label(target);socialWalk=performance.now();}
   else if(s.scene==='town'&&performance.now()-socialWalk>30000)await nav('Moradores');
  }
  else if((round13&&s.alaric?.done||round14&&s.branchDone&&companionPaid)&&(!dagnaMap||round14&&((s.romanceDagna?.stage||0)<3||s.variants.ranged&&greetingDays.size<2))){
   if(mode!=='dagnaService')switchTo('dagnaService');
   const opts=await buttons(),target='Dagna Rocha-Morna',trace=async(op)=>{await label(op);const after=await read();event('Cadeia pessoal de Dagna',{op,day:s.day,floor:s.floor,scene:s.scene,panel:s.panel,bondBefore:s.romanceDagna,bondAfter:after.romanceDagna,friendBefore:s.dagna,friendAfter:after.dagna,hidesBefore:s.glacierHide,hidesAfter:after.glacierHide,clue:after.dagna2?.n,goldBefore:s.gold,goldAfter:after.gold,xpBefore:s.xp,xpAfter:after.xp,second:after.dagna2?.done,third:after.dagna3?.done,feedback:after.feedback});return after;};
   if(round14&&performance.now()-lastRouteSample>15000){lastRouteSample=performance.now();event('Rastreamento da agenda de Dagna',{day:s.day,hour:s.hour,scene:s.scene,panel:s.panel,house:s.house,x:s.x,y:s.y,friend:s.dagna,hide:s.glacierHide,plan:await evaluate("RotinasCidade.plan(ultimoEstadoObservado,'npc_dagna').place"),options:opts.slice(0,28)});}
   const updatedGreetings=round14&&s.romanceDagna?.stage===3&&s.variants.ranged&&greetingDays.size<2;
   if(updatedGreetings&&greetingDays.has(s.day)){
    if(s.scene!=='farm')await map(s.scene==='interior'?'Cindar’s Hope':'Fazenda');
    else if(s.panel!=='bed')await nav('Descanso');else{await label('Dormir até amanhã');await close();explicit=true;}
   }else if(updatedGreetings&&s.panel==='residents'&&opts.includes('Conversar com '+target)){
    const after=await trace('Conversar com '+target);greetingDays.add(s.day);event('Saudação após o serviço de Dagna',{day:s.day,scene:s.scene,friend:s.dagna,text:after.feedback});explicit=true;await close();
   }else if(s.dagna2&&!s.dagna2.done&&!s.dagna2.n){
    if(s.scene!=='cave')await map(s.scene==='farm'?'Caverna':s.scene==='interior'?'Cindar’s Hope':'Fazenda');
    else if(s.floor!==15){if(s.panel!=='ascent')await nav('Subir um andar');else{await label('Marco · andar 15');await close();explicit=true;}}
    else if(s.panel!=='mine')await nav('Mineração');
    else{const op=opts.find(n=>n.startsWith('Investigar · '));if(op){await trace(op);explicit=true;await close();}}
   }else if(round14&&s.dagna3&&!s.dagna3.done&&!s.glacierHide){
    if(s.scene==='farm'&&s.hp<75){if(s.panel!=='bed')await nav('Descanso');else{await label('Dormir até amanhã');await close();explicit=true;}}else{
    const searched=previousTrace.filter(r=>r.action==='Andar inspecionado para a Pele glacial'&&r.run===s.run).map(r=>r.floor);
    const depth=s.maw?s.floor:[39,38,37,36].find(n=>!searched.includes(n))||36;
    if(s.scene!=='cave')await map(s.scene==='farm'?'Caverna':s.scene==='interior'?'Cindar’s Hope':'Fazenda');
    else if(s.hp<=30)await map('Fazenda');
    else if(s.floor!==depth){if(s.panel!=='ascent')await nav('Subir um andar');else{const op=s.floor>depth&&s.floor<=40?'Subir ao andar '+(s.floor-1):'Marco · andar 40';if(opts.includes(op)){await label(op);explicit=true;await close();}}}
    else if(!s.maw){const rec={action:'Andar inspecionado para a Pele glacial',run:s.run,floor:s.floor};previousTrace.push(rec);event(rec.action,{run:s.run,floor:s.floor});}
    else{await nav('Combate');if(s.threat&&s.canDodge&&s.energy>=14){await press(' ','Space');action='Esquiva';}else if(s.distance!=null&&s.distance<135&&s.energy>=8){await press('x','KeyX');action='Ataque';}else if(s.distance!=null&&s.distance<360&&s.mana>=15){await press('f','KeyF');action='Magia';}}
   }}else if(s.dagna3&&!s.dagna3.done&&!s.glacierHide){
    if(s.scene!=='farm')await map(s.scene==='interior'?'Cindar’s Hope':'Fazenda');
    else if(!s.freeSlots&&s.panel!=='shipping')await nav('Caixa de remessas');
    else if(!s.freeSlots){const op=opts.find(n=>/Despachar · (Queijo de cabra|Leite de cabra|Peixe comum|Ovo)/.test(n))||opts.find(n=>n.startsWith('Despachar · '));if(op){await label(op);explicit=true;await close();}}
    else if(s.panel!=='forest')await nav('Bosque');
    else{const op=opts.find(n=>n.startsWith('Buscar · '));if(op){await trace(op);explicit=true;await close();}}
   }else if(round14&&dagnaMap&&opts.includes('Confessar sentimentos')){const after=await trace('Confessar sentimentos');if(after.romanceDagna?.stage===1){event('Interesse correspondido por Dagna',{day:s.day,friend:s.dagna,stage:after.romanceDagna.stage});await capture('pos-correcoes/'+name+'/interesse-de-dagna');}explicit=true;}
   else if((s.dagna<30||round14&&dagnaMap&&(s.dagna<150||s.romanceDagna&&(s.romanceDagna.stage<3)))&&s.dagnaGift&&s.dagnaTalk){
    if(s.scene!=='farm')await map(s.scene==='interior'?'Cindar’s Hope':'Fazenda');
    else if(s.panel!=='bed')await nav('Descanso');else{await label('Dormir até amanhã');explicit=true;await close();}
   }else if(s.scene==='farm')await map('Cindar’s Hope');
   else if(s.scene==='cave')await map('Fazenda');
   else if(!dagnaMap&&opts.includes('Consultar mapa de veios')){
    const after=await trace('Consultar mapa de veios');if(after.oreHint){dagnaMap=true;await capture('pos-correcoes/'+name+'/mapa-de-veios-da-dagna');event('Mapa de veios de Dagna consultado',{run:s.run,day:s.day,floorHint:after.oreHint,feedback:after.feedback});}explicit=true;await close();
   }else if(opts.some(n=>n==='Dizer que ela cuidou de quem precisava'||n==='Gravar “Bento”'||n==='Pedido pessoal 2/3 · '+target||n==='Pedido pessoal 3/3 · '+target)){
    const op=opts.find(n=>n==='Dizer que ela cuidou de quem precisava'||n==='Gravar “Bento”'||n==='Pedido pessoal 2/3 · '+target||n==='Pedido pessoal 3/3 · '+target);await trace(op);explicit=true;
   }else if(opts.includes('Conversar com '+target)){
    const gift=opts.find(n=>/^Presentear · (Minério|Cristal|Ferro|Queijo de cabra)/.test(n))||opts.find(n=>n.startsWith('Presentear · '));
    const op=!s.dagnaTalk?'Conversar com '+target:!s.dagnaGift?gift:null;if(op){const after=await trace(op);if(round14&&(after.romanceDagna?.stage||0)>(s.romanceDagna?.stage||0)){event('Mudança no vínculo de Dagna',{day:s.day,op,friend:after.dagna,before:s.romanceDagna,after:after.romanceDagna});if(after.romanceDagna.stage===3)await capture('pos-correcoes/'+name+'/compromisso-com-dagna');}explicit=true;}
   }else if(opts.some(n=>n.startsWith('Atravessar · ')||n.startsWith('Abrir · '))){await label(opts.find(n=>n.startsWith('Atravessar · ')||n.startsWith('Abrir · ')));socialWalk=performance.now();}
   else if(s.scene==='interior'&&performance.now()-socialWalk>5000){await close();await press('m','KeyM');if((await buttons()).includes(target))await label(target);else await map('Cindar’s Hope');socialWalk=performance.now();}
   else if(s.scene==='town'&&performance.now()-socialWalk>30000&&(s.hour<10||s.hour>=16)){if(opts.includes('Aguardar 1 hora'))await label('Aguardar 1 hora');else await nav('Mercado');}
   else if(s.scene==='town'&&s.panel==='residents'&&opts.includes(target)){await label(target);socialWalk=performance.now();event('Percurso até Dagna pela agenda',{day:s.day,hour:s.hour,scene:s.scene,x:s.x,y:s.y});}
   else if(s.scene==='town'&&performance.now()-socialWalk>30000)await nav('Moradores');
  }
  else if(round13&&dagnaMap&&caveFishSpots.size<2){
   if(mode!=='caveFishing')switchTo('caveFishing');
   const opts=await buttons(),want=caveFishSpots.has('Poço dos mineiros')?'Lago glacial':'Poço dos mineiros',depth=want==='Lago glacial'?30:5;
   if(s.freeSlots<1&&s.scene!=='farm')await map(s.scene==='interior'?'Cindar’s Hope':'Fazenda');
   else if(s.scene==='farm'&&s.goat&&s.goat.fed!==s.day&&s.feed){
    if(s.panel!=='animals')await nav('Criação de animais');else{const op=opts.find(n=>n.startsWith('Alimentar · Cabra'));if(op){await label(op);explicit=true;await close();}}
   }else if(s.scene==='farm'&&s.freeSlots<1){
    if(s.panel!=='shipping')await nav('Caixa de remessas');
    else{const op=opts.find(n=>/Despachar · (Queijo de cabra|Leite de cabra|Peixe comum|Ovo|Cristal arcano|Carne de larva)/.test(n))||opts.find(n=>n.startsWith('Despachar · '));if(op){await label(op);explicit=true;await close();}}
   }else if(s.scene!=='cave')await map(s.scene==='farm'?'Caverna':s.scene==='interior'?'Cindar’s Hope':'Fazenda');
   else if(s.fishingSpot!==want){
    const next=want==='Lago glacial'&&[30,35,40].includes(s.floor)?({30:35,35:40,40:30})[s.floor]:depth;
    if(s.panel==='ascent'){const op='Marco · andar '+next;if(opts.includes(op)){await label(op);event('Percurso de pesca subterrânea',{from:s.floor,to:next,spot:(await read()).fishingSpot});explicit=true;await close();}}
    else await nav('Subir um andar');
   }else if(s.panel!=='water')await nav('Pescar · '+want);
   else if(opts.includes('Lançar a linha')){
    await label('Lançar a linha');await sleep(1850);const actions=await buttons();if(actions.includes('Recolher a linha')){await label('Recolher a linha');const after=await read();if(JSON.stringify(after.fishLoot)!==JSON.stringify(s.fishLoot)){caveFishSpots.add(want);event('Peixe retirado da caverna',{spot:want,run:s.run,day:s.day,floor:s.floor,before:s.fishLoot,after:after.fishLoot,feedback:after.feedback});}explicit=true;await close();}
   }
  }
  else if(round13&&caveFishSpots.size===2&&!deepReturn){
   if(s.scene!=='cave')await map(s.scene==='farm'?'Caverna':s.scene==='interior'?'Cindar’s Hope':'Fazenda');
   else if(s.panel!=='ascent')await nav('Subir um andar');
   else{const dest='Marco · andar 80';if((await buttons()).includes(dest)){await label(dest);const after=await read();if(after.floor===80){deepReturn=true;event('Retorno à pressão do abismo',{run:s.run,from:s.floor,to:after.floor,weapon:s.weapon,remaining:after.enemies});}explicit=true;await close();}}
  }
  else if(round13&&deepReturn&&!s.corpse){
   if(s.scene==='farm'&&(s.hp<75||s.energy<45)){
    if(s.panel!=='bed')await nav('Descanso');else{await label('Dormir até amanhã');const after=await read();event('Repouso da patrulha profunda',{day:s.day,hpBefore:s.hp,hpAfter:after.hp,manaBefore:s.mana,manaAfter:after.mana});explicit=true;await close();}
   }else if(s.scene!=='cave')await map(s.scene==='town'?'Fazenda':s.scene==='interior'?'Cindar’s Hope':'Caverna');
   else if(s.hp<=40&&s.potions){explicit=await usePotion();action='Usar poção de vida';}
   else if(s.hp<=30)await map('Fazenda');
   else if(s.floor%3===0&&s.arrows>2&&s.bowDur>3&&s.weapon!=='weapon_bow_basic'){explicit=await equip(/^Principal · Arco básico/i);action='Empunhar arco adquirido';}
   else if((s.floor%3!==0||s.arrows<=2||s.bowDur<=3)&&s.weapon==='weapon_bow_basic'){explicit=await equip(s.blackIntegrity>2?/^Principal · .*machado.*pedra negra/i:/^Principal · Espada de aço/i);action='Preparar combate corpo a corpo';}
   else if((s.enemies<4||s.kills-killsOnArrival>=12&&!s.guardians.length)&&(s.distance==null||s.distance>220)){
    if(s.panel!=='descent')await nav('Descer um andar');
    else{const dest=(await buttons()).find(n=>n.startsWith('Descer ao andar'));if(dest){await label(dest);const after=await read();event('Patrulha profunda avançou',{floorBefore:s.floor,floorAfter:after.floor,remaining:s.enemies,kills:s.kills,run:s.run});explicit=true;await close();}else{await close();await nav('Combate');}}
   }else{
    if(mode!=='deepPatrol')switchTo('deepPatrol');
    await nav('Combate');
    if(s.threat&&s.canDodge&&s.energy>=14){await press(' ','Space');action='Esquiva';}
    else if(s.slots?.[0]&&s.skillReady&&s.energy>=20&&s.distance!=null&&s.distance<155&&performance.now()-lastSkill>5500){await press('1','Digit1');lastSkill=performance.now();action='Habilidade no atalho 1';}
    else if(s.distance!=null&&s.distance<(s.weapon==='weapon_bow_basic'?420:125)&&s.energy>=8){await press('x','KeyX');action='Ataque';}
    else if(s.distance!=null&&s.distance<360&&s.mana>=15){await press('f','KeyF');action='Magia';}
   }
  }
  else if(round14&&s.romanceDagna?.stage===3&&!s.variants.ranged){
   if(!s.respecs){
    if(s.scene!=='town')await map(s.scene==='cave'?'Fazenda':'Cindar’s Hope');
    else if(s.panel!=='shrine')await nav('Fonte de Anya');
    else{const opts=await buttons(),op=opts.includes('Confirmar redistribuição')?'Confirmar redistribuição':'Redistribuir pontos';if(opts.includes(op)){await label(op);const after=await read();event('Redistribuição de Anya',{op,day:s.day,beforeGold:s.gold,afterGold:after.gold,pointsBefore:s.points,pointsAfter:after.points,oldRanks:s.ranks,newRanks:after.ranks,respecs:after.respecs});explicit=true;if(after.respecs)await close();}}
   }else if(!s.ranks.ranged_capstone_eagle_focus&&s.points){
    await train(true);const after=await read();explicit=s.points!==after.points;action='Treino dedicado ao arco';
   }else if(s.ranks.ranged_capstone_eagle_focus){
    if(s.weapon!=='weapon_bow_basic'){explicit=await equip(/^Principal · Arco básico/i);action='Empunhar arco adquirido';}
    else{
     await close();await press('u','KeyU');await click('#tree-ranged');await click('#skill-ranged_capstone_eagle_focus');
     const op=(await buttons()).find(n=>n==='Afinidade · alihana');
     if(op){const reach=()=>evaluate("Aventura.stats(ultimoEstadoObservado).find(r=>r.id==='reach').value"),beforeReach=await reach();await label(op);const after=await read();event('Afinidade de Alihana vinculada ao arco',{op,day:s.day,weapon:s.weapon,rank:s.ranks.ranged_capstone_eagle_focus,points:s.points,before:s.variants.ranged||null,after:after.variants.ranged,reachBefore:beforeReach,reachAfter:await reach()});explicit=true;await capture('pos-correcoes/'+name+'/foco-da-aguia');await close();}
    }
   }
  }
  else if(round14&&[40,65,85,101].every(f=>bandReceipts.has('meteoric-'+f))&&!greenhouseSale){
   if(mode!=='greenhouseLoop')switchTo('greenhouseLoop');
   const opts=await buttons(),outside=s.plotList.findIndex((p,i)=>i<10&&!p.seed),index=checkedOutdoor?10:Math.max(0,outside),p=s.plotList[index];
   let area,op;
   if(s.scene!=='farm')await map(s.scene==='interior'?'Cindar’s Hope':'Fazenda');
   else{
    if(goldHarvest&&s.goldWheat){area='shipping';op='Despachar · Trigo (ouro)';}
    else if(goldHarvest&&s.goldShipment){area='bed';op='Dormir até amanhã';}
    else if(!checkedOutdoor){area='plots';}
    else if(s.construction){area='bed';op='Dormir até amanhã';}
    else if(!s.homes.includes('greenhouse')){area=s.wood<60?'forest':'buildings';op=s.wood<60?'Derrubar árvore':'Construir · Estufa';}
    else if(s.freeSlots<1&&(!s.improved&&!(p?.fert)||p?.age>=3)){area='shipping';op=s.smallCargo.find(x=>opts.includes(x));}
    else if(s.tier<2&&!s.improved&&!p?.fert){area=s.wood<2?'forest':'workshop';op=s.wood<2?'Derrubar árvore':'Ampliar oficina · nível 2';}
    else if(!s.improved&&!p?.fert){area='workshop';op=s.simple<2?'Preparar adubo simples':'Preparar adubo melhorado';}
    else if(p?.seed&&p?.watered&&p?.fert&&p.age<3){area='bed';op='Dormir até amanhã';}
    else if(p?.seed&&!p.watered&&p.age<3&&s.waterStock<=0){area='water';op='Encher o regador';}
    else area='plots';
    if(area==='forest'&&s.panel===area&&!opts.includes(op)){
      if(opts.includes('Cortar lenha'))op='Cortar lenha';
      else {area='bed';op='Dormir até amanhã';}
    }
    if(round14&&performance.now()-lastFarmSample>12000){lastFarmSample=performance.now();event('Observação da estação agrícola',{area,op,index,day:s.day,idx:s.plotIndex,panel:s.panel,x:s.x,y:s.y,options:opts.slice(0,26)});}
   const route={shipping:'Caixa de remessas',bed:'Descanso',forest:'Bosque',buildings:'Construções',workshop:'Oficina',plots:'Canteiros',water:'Pesca'};
    if(s.panel!==area){if(area!=='plots'||performance.now()-plotWalk>22000)await nav(route[area]);}
    else if(area==='plots'&&s.plotIndex!==index){const n=s.plotList.length,forward=(index-s.plotIndex+n)%n,op=forward<=n-forward?'Próximo canteiro':'Canteiro anterior';if(opts.includes(op)){await label(op);plotWalk=performance.now();event('Caminhar ao canteiro de ensaio',{from:s.plotIndex,to:index,op});}}
    else{
     if(area==='plots'){
      if(!p?.tilled)op='Preparar a terra';
      else if(!checkedOutdoor){
       const reason=await evaluate("(()=>{const b=[...document.querySelectorAll('#panelBody button')].find(n=>/^Plantar .*trigo$/i.test(n.firstChild?.textContent.trim()));return b?{disabled:b.disabled||b.classList.contains('blocked'),text:b.innerText,title:b.title}:null})()");
       if(reason?.disabled){checkedOutdoor=true;event('Restrição de trigo fora da estufa',{day:s.day,season:s.season,index,reason});}
      }else if(!p.seed)op=opts.find(n=>/^Plantar .*trigo$/i.test(n));
      else if(!p.fert)op='Adubar · ouro';
      else if(p.age>=3)op='Colher Trigo';
      else if(!p.watered)op='Regar';
     }
     if(op&&opts.includes(op)){
      await label(op);const after=await read();event('Investimento e cultivo na estufa',{op,day:s.day,season:s.season,index:s.plotIndex,before:p||null,after:after.plotList[index]||null,woodBefore:s.wood,woodAfter:after.wood,goldBefore:s.gold,goldAfter:after.gold,improvedBefore:s.improved,improvedAfter:after.improved,simpleBefore:s.simple,simpleAfter:after.simple,wheatBefore:s.goldWheat,wheatAfter:after.goldWheat,waterBefore:s.waterStock,waterAfter:after.waterStock,feedback:after.feedback});
      if(after.goldWheat>s.goldWheat&&op==='Colher Trigo'){goldHarvest=true;event('Colheita dourada fora de estação',{day:after.day,season:s.season,index,sun:s.plotIndex<10,quantity:after.goldWheat-s.goldWheat});await capture('pos-correcoes/'+name+'/trigo-dourado-na-estufa');}
      if(goldHarvest&&op==='Dormir até amanhã'&&s.goldShipment>0){greenhouseSale=true;event('Remessa de trigo dourado liquidada',{dayBefore:s.day,dayAfter:after.day,quantity:s.goldShipment,before:s.gold,after:after.gold,receipt:after.receipt});}
      explicit=true;if(area!=='plots'||op==='Colher Trigo')await close();
     }
    }
   }
  }
  else if(round14&&greenhouseSale&&!vineyard.done()){
   if(mode!=='vineyard')switchTo('vineyard');
   explicit=await vineyard.step(s,{read,buttons,nav,map,label,close,event,capture,name});
  }
  else if(round14&&vineyard.done()&&!s.survey?.done){
   if(mode!=='zrixSurvey')switchTo('zrixSurvey');
   const opts=await buttons(),q=s.survey,target='Zrix das Estradas';
   if(q&&(q.n||0)<3){
    const floor=[65,5,10].find(n=>!q.places?.['cave--'+n]);
    if(s.scene==='farm'&&(s.hp<75||s.energy<40)){if(s.panel==='bed'){await label('Dormir até amanhã');explicit=true;await close();}else await nav('Descanso');}
    else if(s.scene!=='cave')await map(s.scene==='farm'?'Caverna':s.scene==='interior'?'Cindar’s Hope':'Fazenda');
    else if(s.hp<30&&s.potions){explicit=await usePotion();}
    else if(s.hp<30)await map('Fazenda');
    else if(s.floor!==floor){
     if(s.panel!=='ascent')await nav('Subir um andar');else{const destination='Marco · andar '+floor;if(opts.includes(destination)){await label(destination);explicit=true;await close();}}
    }else if(s.panel==='descent'){
     const op=opts.find(n=>n.startsWith('Investigar · '));if(op){await label(op);const after=await read();event('Marcação física da patrulha de Zrix',{op,run:s.run,floor:s.floor,before:q.n,after:after.survey?.n,occupied:after.survey?.places,feedback:after.feedback});explicit=true;await close();}
    }else{
     await nav('Descer um andar');
     if(s.threat&&s.canDodge&&s.energy>=14){await press(' ','Space');action='Esquiva';}
     else if(s.distance!=null&&s.distance<130&&s.energy>=8){await press('x','KeyX');action='Ataque';}
    }
   }else if(s.scene==='cave')await map('Fazenda');
   else if(s.scene==='farm')await map('Cindar’s Hope');
   else if(s.panel==='residents'&&(!q&&opts.includes('Pedido pessoal 1/3 · '+target)||q&&q.n>=3&&opts.includes('Não perguntar'))){
    const op=q?'Não perguntar':'Pedido pessoal 1/3 · '+target;await label(op);const after=await read();
    event('Diário da patrulha de Zrix',{op,day:s.day,quest:after.survey?.done,progress:after.survey?.n,coinsBefore:s.gold,coinsAfter:after.gold,xpBefore:s.xp,xpAfter:after.xp,feedback:after.feedback});explicit=true;if(after.survey?.done)await capture('pos-correcoes/'+name+'/patrulha-de-zrix');await close();
   }else if(opts.some(n=>n.startsWith('Atravessar · ')||n.startsWith('Abrir · '))&&s.panel){await label(opts.find(n=>n.startsWith('Atravessar · ')||n.startsWith('Abrir · ')));socialWalk=performance.now();}
   else if(s.scene==='interior'&&performance.now()-socialWalk>5000){await close();await press('m','KeyM');if((await buttons()).includes(target))await label(target);else await map('Cindar’s Hope');socialWalk=performance.now();}
   else if(s.scene==='town'&&performance.now()-socialWalk>30000&&(s.hour<10||s.hour>=16)){if(s.panel==='market'&&opts.includes('Aguardar 1 hora'))await label('Aguardar 1 hora');else await nav('Mercado');}
   else if(s.scene==='town'&&s.panel==='residents'&&opts.includes(target)){await label(target);socialWalk=performance.now();}
   else if(s.scene==='town'&&performance.now()-socialWalk>30000)await nav('Moradores');
  }
  else if(round14&&vineyard.done()&&s.survey?.done&&!heraldPatrol){
   if(s.scene==='farm'&&(s.hp<80||s.energy<45)){if(s.panel==='bed'){await label('Dormir até amanhã');explicit=true;await close();}else await nav('Descanso');}
   else if(s.scene!=='cave')await map(s.scene==='farm'?'Caverna':s.scene==='interior'?'Cindar’s Hope':'Fazenda');
   else if(s.panel!=='ascent')await nav('Subir um andar');
   else if((await buttons()).includes('Marco · andar 90')){await label('Marco · andar 90');const after=await read();heraldPatrol=after.floor===90;event('Patrulha ao senhor do andar 90',{run:s.run,from:s.floor,floor:after.floor,guardians:after.guardians,weapon:after.weapon,life:after.hp});explicit=true;await close();}
  }
  else if(round14&&heraldPatrol&&active()>=2290000&&s.survey?.done){
   if(mode!=='mithrilPatrol')switchTo('mithrilPatrol');
   if(s.scene==='cave'&&s.hp<30)await map('Fazenda');
   else if(s.scene==='farm'&&(s.hp<85||s.energy<45)){if(s.panel==='bed'){await label('Dormir até amanhã');explicit=true;await close();}else await nav('Descanso');}
   else if(s.scene!=='cave')await map(s.scene==='farm'?'Caverna':s.scene==='interior'?'Cindar’s Hope':'Fazenda');
   else if(s.weapon!=='weapon_sword_mithril'){
    explicit=await equip(/^Principal · Espada de mithril/i);if(explicit){const after=await read();event('Troca de arco para espada na patrulha',{from:s.weapon,to:after.weapon,durability:after.mithrilDur,floor:s.floor});}
   }else if(s.floor<95){
    if(s.panel!=='ascent')await nav('Subir um andar');else if((await buttons()).includes('Marco · andar 95')){await label('Marco · andar 95');explicit=true;await close();}
   }else if(s.enemies===0&&s.floor<101){
    if(s.panel!=='descent')await nav('Descer um andar');else{const op=(await buttons()).find(n=>n.startsWith('Descer ao andar'));if(op){await label(op);explicit=true;await close();}}
   }else{
    await nav('Combate');
    if(s.threat&&s.canDodge&&s.energy>16){await press(' ','Space');action='Esquiva';}
    else if(s.distance!=null&&s.distance<92&&s.energy>=7){await press('x','KeyX');action='Ataque';}
    else if(s.distance!=null&&s.distance<380&&s.mana>=18){await press('f','KeyF');action='Magia';}
   }
  }
  else if(round14&&s.variants.ranged&&s.romanceDagna?.stage===3&&greetingDays.size>=2){
   if(mode!=='eaglePatrol')switchTo('eaglePatrol');
   const focus='ranged_capstone_eagle_focus',nodes=['ranged_marked_prey','ranged_multishot_fan','ranged_line_piercer','ranged_bleeding_arrow'];
   const wing='skill_ranged_multishot_fan',charged='skill_ranged_charged_shot';
   if(verifiedBowSkills.has(wing)&&!verifiedBowSkills.has(charged))nodes[1]='ranged_charged_shot';
   const basicDone=[40,65,85,101].every(f=>bandReceipts.has('basic-'+f));
   const build=basicDone?'meteoric':'basic',bow='weapon_bow_'+build,bowDur=basicDone?s.meteorDur:s.bowDur;
   const wanted=[40,65,85,101].find(f=>!bandReceipts.has(build+'-'+f));
   const rowKey=build+'-'+s.run+'-'+wanted,opening=bandStarts.get(rowKey);
   const slot=nodes.findIndex((id,i)=>s.slots[i]!=='skill_'+id),missing=nodes.find(id=>!s.ranks[id]);
   if((s.ranks[focus]||0)<3&&s.points||missing&&s.points){
    const id=(s.ranks[focus]||0)<3?focus:missing;await close();await press('u','KeyU');await click('#tree-ranged');await click('#skill-'+id);
    const opt=(await buttons()).find(n=>n.startsWith('Treinar '));if(opt){await label(opt);const after=await read();event('Treinamento complementar de arco',{id,before:s.ranks[id]||0,after:after.ranks[id]||0,pointsBefore:s.points,pointsAfter:after.points,affinity:after.variants.ranged,reach:after.bowReach,op:opt});explicit=(after.ranks[id]||0)>(s.ranks[id]||0);}await close();
   }else if(slot>=0&&s.ranks[nodes[slot]]){
    await close();await press('u','KeyU');await click('#tree-ranged');await click('#skill-'+nodes[slot]);
    const bound=await evaluate("(()=>{const e=document.querySelector('.training-detail select');if(!e)return false;const v='av:bind:"+slot+"';if(![...e.options].some(o=>o.value===v))return false;e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}));return true;})()");
    const after=await read();event('Atalho físico de arco configurado',{slot:slot+1,expected:nodes[slot],actual:after.slots[slot],bound});explicit=bound;await close();
   }else if(basicDone&&s.meteorDur==null){
    if(s.meteorItem){explicit=await equip(/^Preparar .*arco.*mete[oó]r/i);action='Preparar arco meteórico';}
    else if(s.scene!=='farm')await map(s.scene==='interior'?'Cindar’s Hope':'Fazenda');
    else if((s.starBag<5&&!s.meteorJob&&!s.starBag||s.meteorJob)&&s.freeSlots===0){
     if(s.panel!=='shipping')await nav('Caixa de remessas');
     else{const opts=await buttons(),op=s.smallCargo.find(n=>opts.includes(n));if(op){await label(op);event('Remessa para liberar espaço para a forja',{op,slotsBefore:s.freeSlots,slotsAfter:(await read()).freeSlots});explicit=true;await close();}}
    }else if(s.starBag<5&&!s.meteorJob){
     if(s.panel!=='chest')await nav('Baú');else{
      const op='Retirar · Ferro estelar',want=Math.min(s.starChest,5-s.starBag);
      if((await buttons()).includes(op)&&want>0){
   const chosen=await evaluate("(()=>{const b=[...document.querySelectorAll('#panelBody button')].find(b=>b.firstChild?.textContent.trim()==='Retirar · Ferro estelar');const input=b?.closest('.sale-row')?.querySelector('input');if(!input)return false;input.value='"+want+"';input.dispatchEvent(new Event('input',{bubbles:true}));return !b.disabled;})()");
       await label(op);const after=await read();event('Ferro estelar retirado para o arco',{want,chosen,beforeBag:s.starBag,afterBag:after.starBag,beforeChest:s.starChest,afterChest:after.starChest});explicit=true;await close();
      }
     }
    }else if(s.panel!=='workshop')await nav('Oficina');
    else{
     const opts=await buttons(),op=s.station!==2?'Forja':opts.find(n=>s.meteorJob?/^Recolher · .*arco.*mete[oó]r/i.test(n):/^Fabricar · .*arco.*mete[oó]r/i.test(n));
     if(op&&opts.includes(op)){await label(op);const after=await read();event('Arco meteórico na oficina',{op,bagBefore:s.starBag,bagAfter:after.starBag,bowBefore:s.meteorItem,bowAfter:after.meteorItem,job:after.meteorJob,feedback:after.feedback});explicit=true;if(after.meteorItem)await capture('pos-correcoes/'+name+'/arco-meteorico-na-forja');await close();}
    }
   }else if(s.hp<=30&&s.scene==='cave'){await map('Fazenda');}
   else if(s.scene==='farm'&&(s.hp<78||s.energy<45)){if(s.panel==='bed'){await label('Dormir até amanhã');explicit=true;await close();}else await nav('Descanso');}
   else if(s.scene==='town'&&(s.arrows<45||bowDur<=4)&&s.gold>=35){
    const opts=await buttons();
    if(bowDur<=4&&s.panel==='market'&&s.shop==='shop_weapons_armor'&&s.hour>=9&&s.hour<17){
     await close();await press('i','KeyI');if((await buttons()).includes('Equipamento e reparo'))await label('Equipamento e reparo');
     const op=(await buttons()).find(n=>basicDone?/^Reparar .*arco.*mete[oó]r/i.test(n):/^Reparar .*arco b[aá]sico/i.test(n));if(op){await label(op);const after=await read();event('Reparo para a patrulha de arco',{op,before:bowDur,after:basicDone?after.meteorDur:after.bowDur,goldBefore:s.gold,goldAfter:after.gold});explicit=true;}await close();
    }else if(s.panel!=='market')await nav('Mercado');
    else if(opts.includes('Comprar · Flecha de madeira ×10')&&s.shop==='shop_weapons_armor'){await label('Comprar · Flecha de madeira ×10');const after=await read();event('Reposição de munição para o Foco',{before:s.arrows,after:after.arrows,coinsBefore:s.gold,coinsAfter:after.gold,feedback:after.feedback});explicit=after.arrows>s.arrows;}
    else if(opts.includes('Banca de armas e armaduras'))await label('Banca de armas e armaduras');
    else if(s.shop==='shop_weapons_armor'&&opts.includes('Aguardar 1 hora'))await label('Aguardar 1 hora');
    else if(opts.includes('Escolher comerciante'))await label('Escolher comerciante');
   }else if((bowDur<=4||s.arrows<4)&&s.scene!=='town'&&s.gold>=35){await map(s.scene==='cave'?'Fazenda':'Cindar’s Hope');}
   else if(s.scene!=='cave'){await map(s.scene==='farm'?'Caverna':s.scene==='interior'?'Cindar’s Hope':'Fazenda');}
   else if(s.weapon!==bow){const stats=()=>evaluate("Object.fromEntries(Aventura.stats(ultimoEstadoObservado).filter(r=>['lightDamage','reach','attackCooldown'].includes(r.id)).map(r=>[r.id,r.value]))");const before=await stats();explicit=await equip(basicDone?/^Principal · .*arco.*mete[oó]r/i:/^Principal · Arco básico/i);event('Arco principal da patrulha',{build,before,after:await stats(),from:s.weapon,to:(await read()).weapon});action='Empunhar arco adquirido';}
   else if(wanted&&s.floor!==wanted){
    if(s.panel!=='ascent')await nav('Subir um andar');else{const op='Marco · andar '+wanted;if((await buttons()).includes(op)){await label(op);const after=await read();event('Rota ao confronto do arco',{run:s.run,from:s.floor,to:after.floor,weapon:bow,exposure:after.exposure,health:after.hp});explicit=true;await close();}}
   }else if(wanted&&!opening){
    const evidence={run:s.run,floor:s.floor,build,day:s.day,kills:s.kills,enemies:s.enemies,arrows:s.arrows,durability:bowDur,rank:s.ranks[focus],life:s.hp};bandStarts.set(rowKey,evidence);event('Amostra de combate do arco aberta',evidence);
   }else if(wanted&&opening&&(s.kills-opening.kills>=Math.min(8,opening.enemies)||s.enemies===0)){
    bandReceipts.add(build+'-'+wanted);event('Amostra de combate do arco fechada',{run:s.run,floor:s.floor,build,day:s.day,kills:s.kills-opening.kills,initial:opening,remaining:s.enemies,arrows:s.arrows,durability:bowDur,life:s.hp});
   }else if(!wanted&&(s.enemies<4||s.kills-killsOnArrival>=15&&!s.guardians.length)&&(s.distance==null||s.distance>220)){
    if(s.panel!=='descent')await nav('Descer um andar');else{const op=(await buttons()).find(n=>n.startsWith('Descer ao andar'));if(op){await label(op);explicit=true;await close();}else{await close();await nav('Combate');}}
   }else {
    await nav('Combate');const available=s.slots.map((id,index)=>({id,index})).filter(o=>o.id&&s.slotCooldowns[o.index]<=s.gameClock);
    const mark=available.find(o=>o.id==='skill_ranged_marked_prey'),fresh=available.find(o=>!verifiedBowSkills.has(o.id));
    const pick=!s.lunar&&mark?mark:fresh||available.find(o=>o.id!=='skill_ranged_marked_prey');
    if(pick&&s.energy>=25&&s.distance!=null&&s.distance<275&&performance.now()-lastSkill>1800){
     await press(String(pick.index+1),'Digit'+(pick.index+1));await sleep(240);const after=await read();
     const fired=after.slotCooldowns[pick.index]>s.slotCooldowns[pick.index]||after.energy<s.energy-5;
     if(fired){verifiedBowSkills.add(pick.id);event('Habilidade de arco executada',{id:pick.id,slot:pick.index+1,weapon:s.weapon,rank:s.ranks[focus],floor:s.floor,run:s.run,energyBefore:s.energy,energyAfter:after.energy,ammoBefore:s.arrows,ammoAfter:after.arrows,cdBefore:s.slotCooldowns[pick.index],cdAfter:after.slotCooldowns[pick.index],reachBefore:s.bowReach,reachAfter:after.bowReach,lunarBefore:s.lunar,lunarAfter:after.lunar,visual:after.shot,feedback:after.feedback});if(pick.id==='skill_ranged_marked_prey'&&after.lunar&&!s.lunar)await capture('pos-correcoes/'+name+'/presa-marcada-alihana');}
     lastSkill=performance.now();explicit=fired;action='Habilidade no atalho '+(pick.index+1);
    }else if(s.threat&&s.canDodge&&s.energy>15){await press(' ','Space');action='Esquiva';}
    else if(s.distance!=null&&s.distance<440&&s.energy>=8){await press('x','KeyX');action='Ataque';}
    else if(s.distance!=null&&s.distance<330&&s.mana>=22){await press('f','KeyF');action='Magia';}
   }
  }
  else if(round13&&s.story.mq_act1_03_eco_da_agua?.done&&(!fishProven||!eggProven)&&s.freeSlots>=2&&s.gold>=45){
   if(s.scene!=='farm')await map('Fazenda');
   else {
    const waiting=s.construction||s.hen?.fed===s.day&&!s.hen?.stock;
    const area=!fishProven?'water':waiting?'bed':!s.homes.includes('coop')?(s.wood<12?'forest':'buildings'):'animals';
    if(s.panel!==area)await nav(({water:'Pesca',bed:'Descanso',forest:'Bosque',buildings:'Construções',animals:'Criação de animais'})[area]);
    else {
     const opts=await buttons(),op=area==='water'?opts.find(n=>n==='Lançar a linha'||n==='Recolher a linha'):area==='bed'?'Dormir até amanhã':area==='forest'?opts.find(n=>n==='Derrubar árvore'||n==='Cortar lenha'):area==='buildings'?opts.find(n=>n==='Construir · Galinheiro'):!s.hen?opts.find(n=>n==='Adotar · Galinha'):s.hen.stock?opts.find(n=>n.includes(' · recolher ')):s.feed?opts.find(n=>n.startsWith('Alimentar · Galinha')):opts.find(n=>n==='Comprar ração');
     if(op){if(op==='Recolher a linha')await sleep(1800);await label(op);const after=await read();
      if(op==='Recolher a linha'&&JSON.stringify(after.fishLoot)!==JSON.stringify(s.fishLoot)){fishProven=true;event('Peixe fisgado no lago',{day:s.day,before:s.fishLoot,after:after.fishLoot,feedback:after.feedback});}
      if(op.includes(' · recolher ')&&after.hen?.stock<s.hen?.stock){eggProven=true;event('Ovo recolhido no galinheiro',{day:s.day,before:s.hen.stock,after:after.hen.stock,feedback:after.feedback});}
      if(area!=='water')event('Manejo do galinheiro',{op,day:s.day,beforeGold:s.gold,afterGold:after.gold,woodBefore:s.wood,woodAfter:after.wood,feedBefore:s.feed,feedAfter:after.feed,hen:after.hen,feedback:after.feedback});explicit=true;
      if(op!=='Lançar a linha')await close();
     }
    }
   }
  }
  else if(round12&&(s.ending==='protect'||round13&&s.ending==='seal')&&s.branchDone&&s.epilogueDay!=null&&(!epilogueWork||!epilogueTalk)){
   if(!epilogueWork){
    if(s.scene!=='farm')await map('Fazenda');
    else if(s.panel==='forest'){const work=(await buttons()).find(n=>/^(Derrubar árvore|Cortar lenha|Colher uvas silvestres)$/.test(n));if(work){const inv=()=>evaluate('Object.assign({},ultimoEstadoObservado.bag)');const old=await inv();await label(work);epilogueWork=true;event('Trabalho rural após a aliança',{work,day:s.day,before:old,after:await inv(),feedback:(await read()).feedback});await close();explicit=true;}}
    else await nav('Bosque');
   }else if(s.scene!=='town')await map('Cindar’s Hope');
   else if(s.panel==='residents'){const talk=(await buttons()).find(n=>n.startsWith('Conversar com '));
    if(talk){const affinity=()=>evaluate("(()=>{const v=ultimoEstadoObservado.village;return {id:v.chosen,value:v.friend[v.chosen]||0};})()");const old=await affinity();await label(talk);event('Conversa após a aliança',{talk,day:s.day,before:old,after:await affinity(),feedback:(await read()).feedback});epilogueTalk=true;await close();explicit=true;}
    else{const local=await evaluate("[...document.querySelectorAll('#panelBody button')].find(b=>!b.disabled&&!b.classList.contains('blocked')&&b.querySelector('small')?.textContent==='Neste local')?.firstChild.textContent");if(local){await label(local);socialWalk=performance.now();}else{await close();await map('Fazenda');switchTo('rest');}}
   }else if(performance.now()-socialWalk>7000)await nav('Moradores');
  }
  else if(round12&&s.scene==='cave'&&s.carried.includes('hope')){await map('Fazenda');action='Levar Esperança à Fonte';}
  else if(round11&&s.gate&&s.fragments.includes('hope')&&!((round13&&s.ending==='seal'||round14&&s.ending==='use')&&s.epilogueDay!=null&&s.scene==='cave')&&(!s.ending||!s.branchDone||s.epilogueDay==null)){
   if(s.scene!=='town'){await map('Cindar’s Hope');}
   else if(s.panel!=='shrine')await nav('Fonte de Anya');
   else{
    const options=await buttons(),beforeChoice=path.join(primary,'antes-da-escolha.json');
    if(!s.ending&&!fs.existsSync(beforeChoice)){
     await close();await checkpoint();const saved=await evaluate('localStorage.getItem('+JSON.stringify(key)+')');
     const core=JSON.parse(saved).adv;assert.ok(core.gate&&core.fragments.includes('hope')&&!core.ending);
     fs.writeFileSync(beforeChoice,saved,{flag:'wx'});event('Checkpoint anterior à escolha final',{run:s.run,floor:s.floor,fragments:core.fragments});
    }else{
     const next=(round14?['Confirmar · Usar','Usar a Fonte','Explorar o filão bromeciano','Encontrar Ithryndor']:round13?['Confirmar · Selar','Selar a Fonte','Reforçar o selo','Encontrar Ithryndor']:['Confirmar · Proteger','Proteger a Fonte','Encontrar Ithryndor','Zelar pela nascente']).find(op=>options.includes(op));
     if(next){
      if(next==='Confirmar · Usar')await capture('pos-correcoes/'+name+'/confirmar-usar');
      if(next==='Confirmar · Selar')await capture('pos-correcoes/'+name+'/confirmar-selar');
      if(next==='Confirmar · Proteger')await capture('pos-correcoes/'+name+'/confirmar-proteger');
      await label(next);const result=await read();event('Ação na Fonte final',{choice:next,ending:result.ending,branchDone:result.branchDone,day:result.day,epilogueDay:result.epilogueDay,feedback:result.feedback,manaBefore:s.mana,manaAfter:result.mana,waterBefore:s.livingWater,waterAfter:result.livingWater,alloyBefore:s.alloy,alloyAfter:result.alloy,corruptionBefore:s.corruption,corruptionAfter:result.corruption,dotBefore:s.dot,dotAfter:result.dot,barrierBefore:s.barrier,barrierAfter:result.barrier,sealBefore:s.sealNext,sealAfter:result.sealNext,trap101Before:s.trap101,trap101After:result.trap101});explicit=true;
      if(next==='Explorar o filão bromeciano')await capture('pos-correcoes/'+name+'/filao-bromeciano');
      if(next==='Reforçar o selo')await capture('pos-correcoes/'+name+'/reforcar-o-selo');
      if((round13||round14)&&next==='Encontrar Ithryndor'){await close();await capture('pos-correcoes/'+name+(round14?'/duelo-quatro-fases':'/duelo-cerimonial'));switchTo('fight');}
      if(next==='Zelar pela nascente'){await capture('pos-correcoes/'+name+'/beneficio-da-nascente');await close();if(result.livingWater>0)await usePotion(true);await map('Fazenda');switchTo('farmwork');}
     }
    }
   }
  }
  else if(round6&&s.forgeUnlocked&&s.floor>=56&&!s.corpse&&(mode==='storage'||s.freeSlots<(round8?2:3))&&(round8||s.mithrilDur==null)){
   if(mode!=='storage')switchTo('storage');
   if(s.scene!=='farm'){await map('Fazenda');}
   else if(s.freeSlots>=6){event('Espaço preparado para mineração',{run:s.run,floor:s.floor,freeSlots:s.freeSlots});await close();switchTo('fight');}
   else if(s.panel==='chest'){const options=await buttons(),put=s.storeOptions.find(n=>options.includes(n));if(put){await label(put);explicit=true;action=put;}else{await close();switchTo('fight');}}
   else await nav('Baú');
  }
  else if(round10&&s.blackJob&&s.scene==='farm'){
   if(s.panel==='workshop'&&s.station===2){
    const take=(await buttons()).find(n=>/^Recolher · .*machado.*pedra negra/i.test(n));
    if(take&&Date.now()>=s.blackJob.ready){await label(take);const made=await read();event('Machado de pedra negra recolhido',{run:s.run,floor:s.floor,before:s.blackAxe,after:made.blackAxe});await close();explicit=true;}
   }else if(s.panel==='workshop'&&(await buttons()).includes('Forja'))await label('Forja');else await nav('Oficina');
  }
  else if(round10&&s.scene==='cave'&&s.blackAxe>0&&s.blackIntegrity==null){explicit=await equip(/^Preparar .*machado.*pedra negra/i);action='Preparar machado de pedra negra';}
  else if(round10&&s.scene==='cave'&&!useBow(s)&&s.blackIntegrity>2&&!(round13&&s.mithrilDur>2)&&s.weapon!=='weapon_axe_blackstone'){explicit=await equip(/^Principal · .*machado.*pedra negra/i);action='Equipar machado de pedra negra';if(explicit)event(action,await read());}
  else if(round8&&s.bromArmor>0&&s.armor!=='item_armor_medium_bromecian'){
   const armorStats=()=>evaluate("Aventura.stats(ultimoEstadoObservado).filter(row=>['defense','physicalResist','speed','dodgeDistance','vigorRegen'].includes(row.id))");
   const statsBefore=await armorStats();
   explicit=await equip(/^Equipar .*brom/i);action='Equipar armadura bromeciana';
   const equipped=await read();if(equipped.armor==='item_armor_medium_bromecian'){event('Armadura bromeciana equipada',{floor:s.floor,run:s.run,before:s.armor,after:equipped.armor,statsBefore,statsAfter:await armorStats()});await capture('pos-correcoes/'+name+'/armadura-bromeciana-equipada');}
  }
  else if(round8&&s.bromJob&&s.scene==='farm'){
   if(s.panel==='workshop'&&s.station===2){
    const take=(await buttons()).find(n=>/^Recolher · .*brom/i.test(n));
    if(take&&Date.now()>=s.bromJob.ready){await label(take);const made=await read();event('Armadura bromeciana recolhida',{floor:s.floor,run:s.run,before:s.bromArmor,after:made.bromArmor});await close();explicit=true;}
   }else if(s.panel==='workshop'&&(await buttons()).includes('Forja'))await label('Forja');else await nav('Oficina');
  }
  else if(round6&&s.mithrilJob&&s.scene==='farm'){
   if(s.panel==='workshop'&&s.station===2){const take=(await buttons()).find(label=>/^Recolher · .*mithril/i.test(label));if(take){await label(take);const done=await read();event('Espada de mithril recolhida',{run:s.run,floor:s.floor,before:s.mithrilSword,after:done.mithrilSword});await close();explicit=true;}}
   else if(s.panel==='workshop'&&(await buttons()).includes('Forja'))await label('Forja');else await nav('Oficina');
  }
  else if(round6&&s.scene==='cave'&&s.mithrilSword>0&&s.mithrilDur==null){explicit=await equip(/^Preparar .*mithril/i);action='Preparar a espada forjada';if(explicit){const forged=await read();event('Arsenal recebeu espada de mithril',{run:forged.run,floor:forged.floor,right:forged.weapon,integrity:forged.mithrilDur});}}
  else if(useBow(s)&&s.scene==='cave'&&s.weapon!=='weapon_bow_basic'){explicit=await equip(/^Principal · Arco básico/i);action='Empunhar arco adquirido';}
  else if(round6&&!useBow(s)&&s.scene==='cave'&&s.mithrilDur>2&&!(round10&&s.blackIntegrity>2)&&s.weapon!=='weapon_sword_mithril'){explicit=await equip(/^Principal · .*mithril/i);action='Empunhar a espada forjada';if(explicit){const forged=await read();event('Espada de mithril equipada',{run:forged.run,floor:forged.floor,right:forged.weapon,left:forged.offhand,integrity:forged.mithrilDur});await capture('pos-correcoes/'+name+'/espada-de-mithril-equipada');}}
  else if(round6&&s.scene==='farm'&&!s.corpse&&mode!=='rest'&&!forgeChecks.has(forgeStage(s))){
   if(mode!=='forgeCheck')switchTo('forgeCheck');
   if(s.panel!=='workshop')await nav('Oficina');
   else if(s.station!==2&&(await buttons()).includes('Forja'))await label('Forja');
   else {
    const choices=await buttons(),upgrade=choices.find(x=>x.startsWith('Melhorar picareta'));
    if(s.pick<5&&s.gold>=70&&upgrade){await label(upgrade);explicit=true;}
    else {
     const stage=forgeStage(s);
     const recipes=await evaluate("[...document.querySelectorAll('#panelBody button')].filter(b=>b.firstChild?.textContent.includes('Fabricar')&&/mithril/i.test(b.textContent)).map(b=>({title:b.firstChild.textContent,detail:b.querySelector('small')?.textContent,enabled:!b.disabled&&!b.classList.contains('blocked')}))".replace('/mithril/i',round10?'/pedra negra|blackstone/i':round7?'/brom/i':'/mithril/i'));
     if(recipes.length===0)throw Error('A aba da Forja não exibiu as receitas de mithril.');
     event('Receitas na forja física',{stage,run:s.run,floor:s.floor,day:s.day,pick:s.pick,mithril:s.mithril,recipes});const shot=round10?(s.blackUnlocked?'forja-pedra-negra-liberada':'forja-pedra-negra-antes'):round7?(s.bromecianUnlocked?'forja-bromeciana-liberada':'forja-bromeciana-antes'):stage==='materiais obtidos'?'forja-materiais-obtidos':s.forgeUnlocked?'forja-liberada':'forja-antes';if(!fs.existsSync(path.join(primary,shot+'.webp')))await capture('pos-correcoes/'+name+'/'+shot);forgeChecks.add(stage);
     const axe=round10&&s.blackIntegrity==null&&!s.blackAxe&&!s.blackJob&&recipes.find(r=>r.enabled&&/machado|axe/i.test(r.title));
     if(axe){await label(axe.title);const made=await read();event('Fabricação de machado de pedra negra',{run:s.run,floor:s.floor,before:s.black,after:made.black,queued:!!made.blackJob});explicit=true;}
     const armor=round8&&!round10&&s.armor!=='item_armor_medium_bromecian'&&!s.bromArmor&&!s.bromJob&&recipes.find(r=>r.enabled&&/armadura|armor/i.test(r.title));
     if(armor){await label(armor.title);const made=await read();event('Fabricação de armadura bromeciana',{run:s.run,floor:s.floor,alloyBefore:s.alloy,alloyAfter:made.alloy,job:made.bromJob,choice:armor.title});explicit=true;}
     const sword=!round7&&recipes.find(r=>r.enabled&&/sword|espada/i.test(r.title));if(sword){await label(sword.title);const made=await read();event('Fabricação de espada de mithril',{run:s.run,floor:s.floor,oreBefore:s.mithril,oreAfter:made.mithril,queued:made.mithrilJob});explicit=true;}
     await close();switchTo('fight');
    }
   }
  }
  else if(round5&&s.egg&&s.scene!=='cave'&&!s.corpse){
   if(mode!=='incubate'){switchTo('incubate');event('Ovo levado à oficina',{run:s.run,floor:s.floor,day:s.day});}
   const ops=await buttons();
   if(s.scene==='farm')await map('Cindar’s Hope');
   else if(s.scene==='interior'&&s.house==='House_Workshop'){
    const start=ops.find(n=>n==='Incubar o ovo na oficina de Nimble');
    if(start){await label(start);const result=await read();event('Incubação na oficina física',{run:result.run,floor:result.floor,day:result.day,egg:result.egg,eggDay:result.eggDay,house:result.house});await capture('pos-correcoes/'+name+'/ovo-na-oficina');await close();await map('Cindar’s Hope');switchTo('fight');explicit=true;}
    else await nav('Incubadora de Nimble');
   }else if(s.scene==='interior')await map('Cindar’s Hope');
   else if(s.hour<10||s.hour>=17){if(ops.includes('Aguardar 1 hora'))await label('Aguardar 1 hora');else await nav('Mercado');}
   else{const door=ops.find(n=>/^(Caminhar até · |Atravessar · )Oficina$/.test(n));
    if(door)await label(door);else if(ops.includes('Câmara nordeste'))await label('Câmara nordeste');else await nav('Distritos e endereços');}
  }
  else if(round3&&!s.weapon&&!s.bow&&s.sword==null&&s.steel==null&&s.gold<300){
   if(!['wood','ship','wake'].includes(mode))switchTo('wood');
   if(s.scene!=='farm')await map('Fazenda');
   else if(mode==='wood'&&s.panel==='forest'){
    const opts=await buttons(),work=['Derrubar árvore','Colher uvas silvestres','Cortar lenha'].find(op=>opts.includes(op));
    if(work){await label(work);explicit=true;action=work;}else{await close();switchTo('ship');}
   }else if(mode==='ship'&&s.panel==='shipping'){
    const option=(await buttons()).find(op=>op.startsWith('Despachar · '));if(option){await label(option);explicit=true;action=option;}else{await close();switchTo('wake');}
   }else if(mode==='wake'&&s.panel==='bed'){await label('Dormir até amanhã');explicit=true;switchTo('wood');}
   else await nav(mode==='wood'?'Bosque':mode==='ship'?'Caixa de remessas':'Descanso');
  }
  else if(round4&&s.scene==='cave'&&s.hp<(round8?78:s.guardians.length?72:56)&&s.potions>0){explicit=await usePotion();action='Usar poção de vida';}
  else if(round4&&s.scene==='cave'&&!s.ring&&s.ringAvailable){explicit=await equip(/^Primeiro anel · /);action='Equipar anel da mochila';}
  else if(round3&&s.scene==='cave'&&(s.hp<(round8?72:58)||round4&&s.hp<77&&s.energy<12&&s.mana<30&&s.distance!==null&&s.distance<220)){await map('Fazenda');switchTo('rest');action='Retirada para tratar ferimentos';}
  else if(advanced&&!s.corpse&&s.carried?.length&&['farm','town'].includes(s.scene)){
   if(mode!=='altar')switchTo('altar');
   if(s.scene==='farm')await map('Cindar’s Hope');
   else if(s.panel==='shrine'){
    const offering=(await buttons()).find(n=>n.startsWith('Integrar Fragmento'));
    if(offering){await label(offering);event(offering,await read());explicit=true;}
    if((await buttons()).includes('Beber água viva'))await label('Beber água viva');
    await close();switchTo('fight');
   }else await nav('Fonte de Anya');
  }else if(mode==='archive'){
   if(s.scene==='farm'){await map('Cindar’s Hope');}
   else{
    const opts=await buttons(),approach=opts.find(n=>/^(Ir a |Caminhar até · |Abrir · |Atravessar · )Arquivo de Thalindra$/.test(n));
    const purchase=round3?opts.find(n=>/^Aprender (Nova de Gelo|Ice Spike|Espinho de gelo|Estaca de gelo)$/i.test(n)):opts.find(n=>n.startsWith('Aprender ')),merchant=opts.find(n=>/^(Consultar o comércio de|Negociar com) Thalindra/.test(n));
    if(round3&&s.scene==='town'&&(s.hour<10||s.hour>=17)){
     if(opts.includes('Aguardar 1 hora'))await label('Aguardar 1 hora');else await nav('Mercado');
    }
    else if(s.panel==='market'&&s.shop==='shop_thalindra'&&purchase&&s.gold>=25&&(round3||!s.spells.includes('spell_fireball'))){await label(purchase);event('Aprendizado no Arquivo: '+purchase,await read());explicit=true;}
    else if(s.panel==='market'&&s.shop==='shop_thalindra'&&s.spells.includes('spell_fireball')&&(!round3||!purchase||s.gold<25)){await prepareSpell('spell_fireball');await map('Cindar’s Hope');switchTo('fight');explicit=true;}
    else if(round3&&s.scene==='town'&&s.panel==='market'){await close();await nav('Distritos e endereços');}
    else if(merchant)await label(merchant);
    else if(approach)await label(approach);
    else if(s.scene==='town'&&s.panel==='doors'&&opts.includes('Praça central'))await label('Praça central');
    else if(s.scene==='town'&&(!s.panel||s.panel==='travel'))await nav('Distritos e endereços');
    else if(s.scene==='interior'&&performance.now()-lastNav>5000){await close();await press('m','KeyM');if((await buttons()).includes('Thalindra Véu-de-Lua'))await label('Thalindra Véu-de-Lua');else await close();lastNav=performance.now();}
   }
   if(performance.now()-since>45000){event('Fim da visita ao Arquivo',{...s,options:await buttons()});if(s.scene==='interior')await map('Cindar’s Hope');switchTo('fight');}
  }else if(advanced&&(!round3||mode!=='down')&&(!round6||mode!=='mineMithril')&&s.scene==='cave'&&s.hp<82&&(!round4||s.distance===null||s.distance>185)&&s.mana>=22&&s.spells.includes('spell_minor_heal')&&performance.now()-lastHeal>9000){
   lastHeal=performance.now();
   const heal='spell_minor_heal';
   if(await prepareSpell(heal)){await press('f','KeyF');await sleep(1450);const healed=await read();event(heal==='anya_echo'?'Eco de Anya pelo grimório':'Cura menor pelo grimório',{...healed,previousHP:s.hp,previousMana:s.mana});await prepareSpell(s.spells.includes('spell_fireball')?'spell_fireball':'arcane_projectile');action='Magia';}
  }else if(advanced&&(!round3||mode!=='down')&&(!round6||mode!=='mineMithril')&&s.scene==='cave'&&s.spells.includes('spell_fireball')&&s.mana>=25&&s.distance!==null&&s.distance<410&&performance.now()-lastSpell>5500){
   lastSpell=performance.now();let spell='spell_fireball',wait=750;
   if(round3&&s.spells.includes('spell_ice_nova')&&s.distance<105&&s.mana>=23){spell='spell_ice_nova';wait=850;}
   else if(s.threat&&s.spells.includes('spell_arcane_barrier')&&performance.now()-lastBarrier>24000){spell='spell_arcane_barrier';lastBarrier=lastSpell;wait=850;}
   else if(round3&&s.spells.includes('spell_ice_spike')&&s.distance>=240){spell='spell_ice_spike';wait=800;}
   if(s.spell===spell||await prepareSpell(spell)){await press('f','KeyF');await sleep(wait);const after=await read();event('Conjuração de '+spell,{...after,previousMana:s.mana,previousKills:s.kills});action='Magia';}
  }else if(s.points&&lastTrain!==s.level+'-'+s.points){lastTrain=s.level+'-'+s.points;await train();action='Treino';}
  else if(round3&&!useBow(s)&&s.scene==='cave'&&s.steel>2&&!(round6&&s.mithrilDur>2)&&!(round10&&s.blackIntegrity>2)&&s.weapon!=='weapon_sword_steel'){explicit=await equip(/^Principal · Espada de aço/i);action='Empunhar espada de aço';}
  else if(round3&&!useBow(s)&&s.scene==='cave'&&!(s.steel>2)&&s.sword>1&&s.weapon!=='weapon_sword_iron'){explicit=await equip(/^Principal · Espada de ferro/i);action='Empunhar espada';}
  else if(round3&&s.scene==='cave'&&/^weapon_sword_/.test(s.weapon)&&s.integrity<=1&&s.gold>=5){await map('Fazenda');switchTo(round5&&s.gold<100&&s.sell.length?'goods':'repair');action='Reparo da espada';}
  else if(round2&&s.scene==='cave'&&s.bow&&!s.arrows&&!s.corpse&&s.gold>=35){await map('Fazenda');switchTo('arrows');action='Reabastecer flechas';}
  else if(round2&&s.scene==='cave'&&s.weapon==='weapon_bow_basic'&&s.integrity<=0){await map('Fazenda');switchTo('repair');action='Levar arco quebrado à banca';}
  else if(round2&&s.scene==='cave'&&s.bow&&s.arrows>0&&s.weapon!=='weapon_bow_basic'){explicit=await equip(/^Principal · Arco básico/i);action='Equipar arco';}
  else if(s.scene==='cave'&&!s.weapon&&s.dagger){explicit=await equip(/^Principal · Adaga de cobre/i);action='Arma recuperada';}
  else if(s.scene==='cave'&&(s.weapon==='weapon_sword_iron'||round5&&s.weapon==='weapon_sword_steel')&&s.dagger&&!s.offhand){explicit=await equip(/^Secundária · Adaga de cobre/i);action='Empunhadura dupla';}
  else if(s.scene==='cave'&&s.weapon==='weapon_bow_basic'&&!s.arrows){explicit=await equip(/^Principal · (Espada de ferro|Cajado)/i);action='Trocar arma';}
  else if(s.scene==='cave'&&s.integrity<=0&&s.weapon!=='weapon_staff_apprentice'){explicit=await equip(/^Principal · Cajado/i);action='Arma reserva';}
  else if(mode==='market'||mode==='repair'||mode==='goods'||mode==='dagger'||mode==='sword'||mode==='seeds'||mode==='arrows'||mode==='steel'||mode==='supplies'){
   if(s.scene==='farm'){await map('Cindar’s Hope');}
   else if(s.scene==='town'&&s.panel!=='market'&&!(await buttons()).some(n=>['Escolher comerciante','Banca de armas e armaduras','Arco básico'].includes(n))){await nav('Mercado');}
   else{const opts=await buttons();if(mode==='arrows'&&s.shop==='shop_weapons_armor'&&opts.includes('Comprar · Flecha de madeira ×10')){await label('Comprar · Flecha de madeira ×10');explicit=true;if(s.arrows>=40||s.gold<40){await equip(/^Principal · Arco básico/i);switchTo('fight');}}
    else if(mode==='supplies'){
     if(s.shop==='shop_general_store'&&opts.includes('Comprar · Poção de vida')&&s.potions<(round4?5:3)&&s.gold>=100){await label('Comprar · Poção de vida');explicit=true;}
     else if(s.potions>=(round4?5:3)||s.gold<100){await close();switchTo('fight');}
     else if(opts.includes('Banca de mantimentos'))await label('Banca de mantimentos');
     else if(s.shop==='shop_general_store'&&opts.includes('Ver mercadorias'))await label('Ver mercadorias');
     else if(s.shop==='shop_general_store'&&opts.includes('Aguardar 1 hora'))await label('Aguardar 1 hora');
     else if(opts.includes('Escolher comerciante'))await label('Escolher comerciante');
    }
    else if(mode==='seeds'){const seed=opts.find(n=>/^Comprar · Semente de trigo$/i.test(n));if(seed){await label(seed);if((await buttons()).includes(seed))await label(seed);lastSeeds=s.day;switchTo('fight');explicit=true;}else if(opts.includes('Banca de sementes e utensílios'))await label('Banca de sementes e utensílios');else if(s.shop==='shop_seeds_tools'&&opts.includes('Aguardar 1 hora'))await label('Aguardar 1 hora');else if(opts.includes('Escolher comerciante'))await label('Escolher comerciante');}
    else if(mode==='steel'&&s.shop==='shop_weapons_armor'&&s.hour>=9&&s.hour<17){const option=opts.find(n=>/^Espada de aço$/i.test(n));if(option){const old=await read();await label(option);await equip(/^Principal · Espada de aço/i);event('Compra da espada de aço',{...await read(),previousGold:old.gold});explicit=true;switchTo('fight');}else if(opts.includes('Ver mercadorias'))await label('Ver mercadorias');else if(opts.includes('Outras armas'))await label('Outras armas');}
    else if(mode==='sword'&&s.shop==='shop_weapons_armor'&&s.hour>=9&&s.hour<17){const name=opts.find(n=>/^Espada de ferro$/i.test(n));if(name){await label(name);await equip(/^Principal · Espada de ferro/i);switchTo('fight');explicit=true;}else if(opts.includes('Ver mercadorias'))await label('Ver mercadorias');else if(opts.includes('Outras armas'))await label('Outras armas');}
    else if(mode==='dagger'&&s.shop==='shop_weapons_armor'&&s.hour>=9&&s.hour<17){const name=opts.find(n=>/^Adaga de cobre$/i.test(n));if(name){await label(name);if(s.sword>0)await equip(/^Principal · Espada de ferro/i);await equip(/^Secundária · Adaga de cobre/i);switchTo('fight');explicit=true;}else if(opts.includes('Ver mercadorias'))await label('Ver mercadorias');else if(opts.includes('Outras armas'))await label('Outras armas');}
    else if(mode==='goods'&&s.shop==='shop_weapons_armor'&&s.hour>=9&&s.hour<17){const offer=s.sell.find(item=>opts.includes(item)&&!(round6&&/mithril/i.test(item))&&!(round10&&/pedra negra/i.test(item)));if(offer&&lastOffered!==s.day+'-'+s.shop){lastOffered=s.day+'-'+s.shop;event('Ofertas reais de venda',{day:s.day,shop:s.shop,labels:opts.filter(n=>n.startsWith('Vender ·')).slice(0,18)});}if(s.gold<(round7?480:round3&&s.steel==null?430:round4?285:180)&&offer){await sellMaterial(offer);}else if(s.gold<(round7?480:round3&&s.steel==null?430:round4?285:180)&&opts.includes('Vender da mochila'))await label('Vender da mochila');else if(opts.includes('Ver mercadorias'))await label('Ver mercadorias');else{const armor=opts.find(n=>/^Comprar · Armadura de couro$/i.test(n));if(armor&&!s.armor){await label(armor);await equip(/^Equipar Armadura de couro/i);}switchTo('fight');marketAttempts++;}}
    else if(mode==='repair'&&s.shop==='shop_weapons_armor'&&s.hour>=9&&s.hour<17){await close();await press('i','KeyI');if((await buttons()).includes('Equipamento e reparo'))await label('Equipamento e reparo');for(const option of (await buttons()).filter(n=>n.startsWith('Reparar '))){if((await buttons()).includes(option))await label(option);}const sword=(await buttons()).find(n=>/^Principal · Espada/i.test(n));if(sword)await label(sword);await close();switchTo('fight');marketAttempts++;}
    else if(opts.includes('Arco básico')&&mode==='market'){await label('Arco básico');if((await buttons()).includes('Comprar · Flecha de madeira ×10'))await label('Comprar · Flecha de madeira ×10');session.purchases++;explicit=true;await equip(/^Principal · Arco básico/);switchTo('fight');}
    else if(opts.includes('Banca de armas e armaduras'))await label('Banca de armas e armaduras');
    else if(s.shop==='shop_weapons_armor'&&opts.includes('Aguardar 1 hora'))await label('Aguardar 1 hora');
    else if(opts.includes('Escolher comerciante'))await label('Escolher comerciante');
    else if(opts.includes('Aguardar 1 hora'))await label('Aguardar 1 hora');}
   if(performance.now()-since>32000){if(mode==='seeds')lastSeeds=s.day;switchTo('fight');marketAttempts++;}
  }else if(mode==='farmwork'&&s.scene==='farm'){if(s.panel==='plots'){for(const pat of [/^Colher /,/^Preparar a terra$/,/^Plantar /,/^Regar/]){const op=(await buttons()).find(n=>pat.test(n));if(op){await label(op);event('Canteiro · '+op,await read());explicit=true;}}lastFarm=s.day;await close();switchTo('fight');}else await nav('Canteiros');if(performance.now()-since>25000){lastFarm=s.day;switchTo('fight');}}
  else if(s.scene!=='cave'){
   if(s.scene==='farm'&&mode==='rest'&&(s.hp<65||round4&&(s.energy<95||s.mana<85||s.hp<95))){if(s.panel==='bed'){await label('Dormir até amanhã');explicit=true;switchTo('fight');}else await nav('Descanso');}
   else if(round7&&s.scene==='farm'&&!s.corpse&&s.gold<300&&s.sell.length&&performance.now()-lastFieldSale>22000&&(s.mithrilDur<=10||round11&&s.blackIntegrity<=15||!s.bow||s.arrows<15)){lastFieldSale=performance.now();switchTo('goods');}
   else if(round7&&s.scene==='farm'&&!s.corpse&&(s.mithrilDur<=10||round11&&s.blackIntegrity<=15)&&s.gold>=150){switchTo('repair');}
   else if(round7&&s.scene==='farm'&&!s.corpse&&!s.bow&&s.gold>=110){switchTo('market');}
   else if(round7&&s.scene==='farm'&&!s.corpse&&s.bow&&s.arrows<20&&s.gold>=65){switchTo('arrows');}
   else if(round7&&s.scene==='farm'&&!s.corpse&&s.bowDur<=5&&s.gold>=60){switchTo('repair');}
   else if(round5&&s.scene==='farm'&&!s.corpse&&s.steel!=null&&!s.dagger&&s.gold>=220){switchTo('dagger');}
   else if(round5&&s.scene==='farm'&&!s.corpse&&s.steel!=null&&!s.dagger&&s.gold<220&&s.sell.length&&performance.now()-lastFieldSale>24000){lastFieldSale=performance.now();switchTo('goods');}
   else if(round4&&s.scene==='farm'&&!s.corpse&&s.potions===0&&s.sell.length&&s.gold<155&&performance.now()-lastFieldSale>24000){lastFieldSale=performance.now();switchTo('goods');}
   else if(round4&&s.scene==='farm'&&!s.corpse&&s.potions===0&&s.gold>=125){switchTo('supplies');}
   else if(round3&&s.scene==='farm'&&!s.corpse&&s.steel!=null&&!s.armor&&s.sell.length&&marketAttempts<3){switchTo('goods');}
   else if(round3&&s.scene==='farm'&&!s.corpse&&s.steel<=2&&s.gold<100&&s.sell.length&&(round5||marketAttempts<4)){switchTo('goods');}
   else if(round3&&s.scene==='farm'&&!s.corpse&&s.steel==null&&s.gold>=300){switchTo('steel');}
   else if(round3&&s.scene==='farm'&&!s.corpse&&s.steel==null&&s.sell.length&&s.gold<300){switchTo('goods');}
   else if(round3&&!s.corpse&&s.gold>=55&&lastArchive!==s.day&&!s.spells.includes('spell_ice_nova')){lastArchive=s.day;switchTo('archive');}
   else if(round2&&!s.corpse&&s.gold>=110&&lastArchive!==s.day&&!s.spells.includes('spell_fireball')){lastArchive=s.day;switchTo('archive');}
   else if(s.scene==='farm'&&!s.corpse&&!s.seeds&&!s.planted&&s.gold>=15&&s.day!==lastSeeds){switchTo('seeds');}
   else if(s.scene==='farm'&&s.day!==lastFarm&&!s.corpse&&s.hp>=80){switchTo('farmwork');}
   else if(round2&&s.scene==='farm'&&s.bow&&s.arrows<10&&s.gold>=20&&marketAttempts<6){switchTo('arrows');}
   else if(round2&&s.scene==='farm'&&!s.bow&&s.gold>=55&&marketAttempts<6){switchTo('market');}
   else if(s.scene==='farm'&&s.sword==null&&s.gold>=120&&marketAttempts<6){switchTo('sword');}
   else if(s.scene==='farm'&&session.purchases&&!s.dagger&&s.gold>=90&&marketAttempts<6){switchTo('dagger');}
   else if(s.scene==='farm'&&(session.purchases||advanced)&&(s.gold<(round2?55:20)||s.sword==null&&s.gold<120)&&s.sell.length&&marketAttempts<6){switchTo('goods');}
   else if(s.scene==='farm'&&(s.sword<=10||round3&&s.steel<=10&&s.gold>=80)&&s.gold>=5&&marketAttempts<6){switchTo('repair');}
   else if(!round3&&!session.purchases&&marketAttempts<2&&s.gold>=55&&s.scene==='farm'){switchTo('market');}
   else{await map(s.scene==='town'?'Fazenda':'Caverna');lastNav=-1e6;switchTo(s.corpse?'corpse':'fight');}
   }else if(round5&&s.scene==='cave'&&s.nest&&!s.egg&&!s.guardians.length){
   if(mode!=='nest'){switchTo('nest');event('Ninho disponível no mapa',{run:s.run,floor:s.floor,nest:s.nest});}
   if(s.panel==='caveChest'&&(await buttons()).includes('Recolher ovo frio')){await capture('pos-correcoes/'+name+'/ninho-fisico-antes');await label('Recolher ovo frio');const result=await read();event('Ovo no ninho físico',{run:s.run,floor:s.floor,nest:s.nest,x:result.x,y:result.y,from:s.egg,to:result.egg});await close();await capture('pos-correcoes/'+name+'/ninho-fisico-depois');switchTo('fight');explicit=true;}
   else{await nav('Ninho da Matriarca Ashwing');if(s.distance!==null&&s.distance<140&&s.energy>=10){await press('x','KeyX');action='Ataque';}}
  }else if(round6&&s.scene==='cave'&&!s.corpse&&s.forgeUnlocked&&s.mithril>=5&&!forgeChecks.has('materiais obtidos')){await map('Fazenda');switchTo('forgeCheck');}
  else if(round6&&s.scene==='cave'&&!s.corpse&&s.forgeUnlocked&&s.mithril<5&&s.mithrilDur==null&&s.mithrilNodes.length&&s.pick>=5&&!s.guardians.length){
   if(mode!=='mineMithril')switchTo('mineMithril');
   const ore=s.panel==='mine'?(await buttons()).find(label=>/^Veio de /i.test(label)):null;
   if(ore){await label(ore);const mined=await read();if(Math.abs(mined.energy-s.energy)<.01){event('Extração recusada na interface',{run:s.run,floor:s.floor,ore,freeSlots:s.freeSlots,notice:await evaluate("document.querySelector('#toast').textContent")});await close();await map('Fazenda');switchTo('storage');}if(mined.mithril!==s.mithril)event('Minério de mithril extraído',{run:s.run,floor:s.floor,pick:s.pick,label:ore,before:s.mithril,after:mined.mithril});explicit=true;}
   else {if(s.panel==='mine')await close();
    let tapped=false;if(performance.now()-lastMithrilTouch>5000)tapped=await evaluate("(()=>{const p=globalThis.visibleMithril,canvas=document.querySelector('#world');if(!p||performance.now()-p.at>200||!document.querySelector('#shade').hidden)return false;canvas.dispatchEvent(new PointerEvent('pointerdown',{button:0,pointerType:'mouse',bubbles:true,clientX:p.cx,clientY:p.cy}));return p.id;})()");
    if(tapped){lastMithrilTouch=performance.now();event('Toque no veio visível',{run:s.run,floor:s.floor,node:tapped});}
    else if(performance.now()-lastMithrilTouch>5500)await nav('Mineração');
    if(s.distance!==null&&s.distance<140&&s.energy>=9){await press('x','KeyX');action='Ataque';}
    else if(s.threat&&s.canDodge&&s.energy>=14&&s.hp<55){await press(' ','Space');action='Esquiva';}}
  }else if(round12&&s.scene==='cave'&&s.ending&&s.branchDone&&s.postCheckpoint&&(s.floor>=100||s.enemies<3)){
   if(mode!=='postgame')switchTo('postgame');const dest='Marco · andar '+s.postCheckpoint;
   if(s.panel==='ascent'&&(await buttons()).includes(dest)){await label(dest);event('Expedição após proteger a Fonte',await read());explicit=true;switchTo('fight');}
   else await nav('Subir um andar');
  }else if(round3&&!s.ending&&!s.corpse&&s.floor<Math.max(...s.checkpoints)){
   if(mode!=='frontier')switchTo('frontier');
   const destination='Marco · andar '+Math.max(...s.checkpoints);
   if(s.panel==='ascent'&&(await buttons()).includes(destination)){await label(destination);explicit=true;switchTo('fight');}
   else await nav('Subir um andar');
  }else if(s.corpse&&s.hp<48){await map('Fazenda');switchTo('rest');}
  else if(s.corpse&&s.floor<Math.max(...s.checkpoints.filter(n=>n<=s.corpse))){const waypoint=Math.max(...s.checkpoints.filter(n=>n<=s.corpse));if(mode!=='waystone')switchTo('waystone');if(s.panel==='ascent'&&(await buttons()).includes('Marco · andar '+waypoint)){await label('Marco · andar '+waypoint);explicit=true;switchTo(waypoint===s.corpse?'corpse':'fight');}else await nav('Subir um andar');
  }else if(s.corpse===s.floor&&(mode==='corpse'||mode==='fight'||mode==='waystone')){if(mode!=='corpse')switchTo('corpse');
   if(s.panel==='corpse'&&(await buttons()).includes('Recolher pertences')){await label('Recolher pertences');explicit=true;switchTo('fight');}
   else{await nav('Recuperação');if(s.threat&&s.canDodge&&s.energy>=12){await press(' ','Space');action='Esquiva';}else if(s.distance!==null&&s.distance<185&&s.mana>=18){await press('f','KeyF');action='Magia';}}
  }else if(s.hp<(s.guardians.length?54:36)&&mode!=='rest'){await map('Fazenda');switchTo('rest');}
  else if(mode==='down'){
   if(s.panel==='descent'){const opt=(await buttons()).find(n=>n.startsWith('Descer ao andar'));if(opt){await label(opt);explicit=true;switchTo('fight');}else{await close();switchTo('fight');}}
   else{await nav('Descer um andar');if(s.threat&&s.canDodge&&s.energy>=12){await press(' ','Space');action='Esquiva';}else if(s.distance!==null&&s.distance<145&&s.energy>=12){await press('x','KeyX');action='Ataque';}else if(s.distance!==null&&s.distance<380&&s.mana>=(s.spell==='spell_fireball'?25:s.spell==='spell_arcane_barrier'?20:8)){await press('f','KeyF');action='Magia';}}
   if(performance.now()-since>24000){switchTo('fight');failedPass++;}
  }else{
   if(s.panel){await close();}
   if(mode!=='fight')switchTo('fight');
   const explored=round11&&s.floor<101||round10&&s.floor<91||round9&&s.floor<85||round8&&s.floor<75||advanced&&s.floor>(round3?34:25)&&s.kills-killsOnArrival>=(round4?s.floor<highestExplored?2:8:round3&&s.floor<40?3:12);
   if(!s.ending&&!s.guardians.length&&(explored||s.corpse&&s.floor<s.corpse&&s.enemies<8||s.enemies===0||s.enemies<6&&performance.now()-since>8000||stalled>8500)){switchTo('down');stalled=0;}
   else{
    await nav('Combate');
    if(s.threat&&s.canDodge&&s.energy>=12){await press(' ','Space');action='Esquiva';}
    else if(s.slots?.[0]&&s.skillReady&&s.energy>=24&&s.distance!==null&&s.distance<165&&performance.now()-lastSkill>5500){await press('1','Digit1');lastSkill=performance.now();action='Habilidade no atalho 1';}
    else if(s.distance!==null&&s.distance<(s.weapon==='weapon_bow_basic'?445:135)&&s.energy>=8){await press('x','KeyX');action='Ataque';}
    else if(s.distance!==null&&s.distance<407&&s.mana>=(s.spell==='spell_fireball'?25:s.spell==='spell_arcane_barrier'?20:8)){await press('f','KeyF');action='Magia';}
   }
  }
  await sleep(action==='Magia'?740:action==='Ataque'?340:300);
  s=await read();const dt=Math.min(1800,Math.max(0,performance.now()-t-(observerTime-overheadAtStart)));
  if(round4){const kills=await evaluate('measuredKills.splice(0)');for(const kill of kills)fs.appendFileSync(path.join(directory,'confrontos.jsonl'),JSON.stringify({...kill,time:new Date().toISOString(),activeMs:Math.round(active())})+'\n');}
  if(round20){const rows=await evaluate('pressureRows.splice(0)');if(rows.length)fs.appendFileSync(path.join(directory,'pressao.jsonl'),rows.map(r=>JSON.stringify(r)).join('\n')+'\n');}
  if(round20&&await evaluate('!!globalThis.escapeCheckpoint')){
   const {key,weapon}=await evaluate('({key:escapeCheckpoint.key,weapon:escapeCheckpoint.weapon})');
   const file=path.join(directory,'apos-guardiao-'+key+'.json');
   if(!fs.existsSync(file))fs.writeFileSync(file,await evaluate('escapeCheckpoint.save'));
   event('Checkpoint no instante da vitória',{key,weapon});await evaluate('delete globalThis.escapeCheckpoint');
  }
  if(round6){const transitions=await evaluate('bossTransitions.splice(0)');for(const entry of transitions)fs.appendFileSync(path.join(directory,'guardioes.jsonl'),JSON.stringify({...entry,timestamp:new Date().toISOString(),activeMs:Math.round(active())})+'\n');}
  if(round14&&s.scene==='cave'&&(s.ithryndor?.phase!==before.ithryndor?.phase||s.branchDone!==before.branchDone||s.exposure?.remaining!==before.exposure?.remaining))event('Confronto e exposição da Fonte',{sceneBefore:before.scene,sceneAfter:s.scene,hpBefore:before.hp,hpAfter:s.hp,shieldBefore:before.barrier,shieldAfter:s.barrier,exposureBefore:before.exposure,exposureAfter:s.exposure,corruption:s.corruption,clock:s.gameClock,bossBefore:before.ithryndor,bossAfter:s.ithryndor,finished:s.branchDone,kills:s.kills});
  if(round7&&before.weapon==='weapon_bow_basic'&&s.arrows<before.arrows&&before.scene==='cave'&&s.scene==='cave'&&!s.dead){event('Flecha disparada',{run:s.run,floor:s.floor,before:before.arrows,after:s.arrows,actionInput:action,feedback:s.feedback,kills:s.kills,xp:s.xp});}
  if(round3&&s.gold!==goldBefore)event('Variação do saldo no turno',{day:s.day,reason:s.feedback,mode:action,beforeGold:goldBefore,afterGold:s.gold,beforeXP:before.xp,afterXP:s.xp,level:s.level});
  const changed=dist(before,s)>.5||s.kills!==before.kills||s.floor!==before.floor||s.scene!==before.scene||s.hp!==before.hp||s.gold!==before.gold||s.points!==before.points||s.day!==before.day||s.dead!==before.dead;
  if(round21&&explicit&&!changed){
    // Uma resposta de clique pode ser positiva mesmo quando o painel rejeita a ação.
    explicit=['hour','panel','shop','weapon','armor','spell','offhand','integrity','arrows','potions','freeSlots','grapes','hunger','feedback']
      .some(key=>before[key]!==s[key])||s.energy<before.energy-1||s.mana<before.mana-1;
  }
  const cast=(action==='Esquiva'&&s.energy<before.energy-1)||(action==='Habilidade no atalho 1'&&s.energy<before.energy-1)||(action==='Ataque'&&s.energy<before.energy-1)||(action==='Magia'&&s.mana<before.mana-1);
  if(changed||cast||explicit)session.activeMs+=dt;
  if(changed||cast||explicit)stalled=0;else if(mode==='fight'&&s.scene==='cave')stalled+=dt;
  if(advanced&&cast||JSON.stringify(s.guardians)!==JSON.stringify(before.guardians)||s.kills!==before.kills||s.floor!==before.floor||s.day!==before.day||s.points!==before.points||s.dead!==before.dead||s.gold!==before.gold||explicit||active()-lastLog>15000){event(action,s);lastLog=active();}
  if(performance.now()-lastSave>15000&&!s.panel&&!(mode==='greenhouseLoop'&&performance.now()-plotWalk<22000)&&!(mode==='vineyard'&&vineyard.walking())&&!((round13||round14)&&(mode==='storyRoute'&&performance.now()-socialWalk<17000||['household','alaricHunt','dagnaService','zrixSurvey'].includes(mode)&&performance.now()-socialWalk<30000))){await checkpoint();lastSave=performance.now();lastNav=-1e6;}
  if(errors.length)throw Error(errors.join('\n'));
 }
 const receipt=await checkpoint(true);s=await read(true);event('Fim 45 minutos ativos',s);
 await load();await evaluate('(()=>{const tick=Aventura.tick;Aventura.tick=function(s,dt){globalThis.ultimoEstadoObservado=s;return tick.call(this,s,dt);};})()');await evaluate("(()=>{const persist=Estado.salvar;Estado.salvar=function(s,...args){globalThis.estadoReaberto=s;return persist.call(this,s,...args);};document.querySelector('#start').click();document.querySelector('#settings').click();})()");const restored=await read(true);assert.deepEqual(await audit(true),receipt);assert.deepEqual(await audit(),receipt);event('Checkpoint reaberto, conferência integral',restored);await capture('pos-correcoes/'+name+'/fim');fs.writeFileSync(path.join(directory,'partida-final.json'),JSON.parse(fs.readFileSync(journal,'utf8')).save);
};

















