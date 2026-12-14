(()=>{
'use strict';
const $=id=>document.getElementById(id),iso=IsoCriaturas,actor=CriaturasAnimadas;
const ids=[...iso.ids,...LotesIso.ids.slice().sort((a,b)=>LotesIso.catalog[a][0]-LotesIso.catalog[b][0])],data=AventuraDados.enemies;
const names={melee:'Ataque próximo',special:'Especial',ranged:'Ataque à distância',pop:'Explosão ao morrer',bite:'Mordida',shard:'Estilhaço',swing:'Golpe',cloud:'Nuvem',bolt:'Disparo',strike:'Impacto',swipe:'Garra',breath:'Sopro',shadowDance:'Dança das sombras',wyvernBarbedSting:'Ferrão',beam:'Feixe',claw:'Garras',pounce:'Bote',quake:'Terremoto',voidGreatsword:'Espadão',litany:'Litania',echoShot:'Tiro de eco',echoSpell:'Magia de eco',echoBlade:'Lâmina de eco',gateTentacles:'Tentáculos',gatePortal:'Portal',gateErosion:'Erosão',lurkerGrasp:'Agarrão',riftPounce:'Bote da fenda',riftClaw:'Garra da fenda',reaverPhaseRend:'Ruptura',reaverSlash:'Corte',ashStorm:'Tempestade de cinzas',blackstoneBurst:'Estouro de corrupção',miteBrood:'Ninhada',wyrmRoar:'Rugido',corruptedCleave:'Golpe corrompido',toxicBroodBreath:'Sopro tóxico',shardCallBones:'Chamado dos ossos',guardianThrust:'Estocada',guardianBrood:'Chamado',status_frenzy:'Frenesi',voidWyrmBreathBeam:'Feixe do vazio',sparkBreath:'Sopro de faísca',doomVerse:'Verso da ruína',dreadHymn:'Hino',wardenBash:'Escudada',wardenCleave:'Golpe pesado',shadowSentinelBeam:'Feixe-olho',whisperLitany:'Litania do Silêncio',starfallMeteorRain:'Chuva de Estilhaços Meteóricos',starfallGravityWell:'Poço Gravitacional',witchMirrorVeil:'Véu Espelhado',witchHex:'Hex',pyromancerWall:'Muralha de Fogo',sporeCrawlerPop:'Estouro Póstumo',shamblerRise:'Reerguer do Morto'};
const variants={
 boss_vel_karaum:{exposed:'Exposição'},enemy_ashwing_matriarch:{landing:'Pouso'},
 enemy_cracked_bone:{rebuild:'Recomposição'},enemy_crystal_leaper:{fold:'Recolher patas'},
 enemy_cave_leaper:{missed:'Bote perdido'},enemy_deep_angler:{missed:'Bote perdido'},
 enemy_cindershard_wyrm:{flight:'Voo',grounded:'No chão'},enemy_draconic_elder:{flight:'Voo',landing:'Pouso'},
 enemy_draconic_guardian:{thrustRest:'Após estocada'},enemy_draconic_wyrmling:{sparkRest:'Após o sopro'},
 enemy_dread_choir:{interrupted:'Interrupção'}
};
const directions=[...$('directions').children];
let id,clips=[],selected=0,time=0,last=0,running=!matchMedia('(prefers-reduced-motion: reduce)').matches,dir='downRight',facing=-1;
ids.forEach((key,i)=>$('species').add(new Option((i+1)+' · '+data[key].name,key)));
function toggle(on){running=on;$('play').textContent=on?'Pausar':'Reproduzir'}
toggle(running);
function choose(i){
 selected=i;time=0;
 clips.forEach((c,j)=>c.button.setAttribute('aria-pressed',c.button.classList.toggle('active',i===j)));
 $('caption').textContent=clips[i].label;
}
function add(label,row,duration,action='',variant='',step=0){
 const button=document.createElement('button'),canvas=document.createElement('canvas'),i=clips.length;
 canvas.width=136;canvas.height=128;button.className='card';button.append(canvas,label);
 button.onclick=()=>choose(i);button.title=action||label;$('cards').append(button);
 clips.push({button,canvas,label,row,duration,action,variant,step});
}
function show(){
 id=ids.includes(location.hash.slice(1))?location.hash.slice(1):ids[0];
 const i=ids.indexOf(id),d=data[id],n=LotesIso.catalog[id]?.[0];
 $('species').value=id;$('name').textContent=d.name;
 $('count').textContent=(i+1)+' / '+ids.length;
 $('meta').textContent=[d.boss?'Chefe':d.mini?'Minichefe':'Criatura',EscalaCriaturas.altura(id)+' px',n==null?'Amostra inicial':'Lote '+(1+Math.floor(n/4)),id].join(' · ');
 $('status').textContent='';$('cards').replaceChildren();clips=[];
 add('Repouso',0,iso.rhythm(id)[1]*1000);
 add(n===104||n===132?'Balanço no lugar':n===107||n===108||n===110||n===115||n===116||n===135||n===167?'Flutuação':n===114||n===129?'Voo':n===113?'Passo de guarda':'Movimento',1,iso.rhythm(id)[0]*12/iso.rhythm(id)[2]);
 add('Reação',2,480);
 if(n===162)for(const stage of [2,3]){
   add('Repouso · fase '+stage,0,iso.rhythm(id)[1]*1000);clips.at(-1).stage=stage;
 }
 if(n===138){add('Negociação no trono',0,2450);clips.at(-1).seated=true}
 if([0,1,2,4].includes(i)||n===77||n===78||n===90||n===99)add('Corrida',1,440,'','running');
 if(n===82){add('Armadura a vapor',0,2720,'','steam');add('Núcleo exposto',0,1500,'','exposed')}
 if(n===86){
   add('Gêmeo do cajado · repouso',0,2700);clips.at(-1).sibling=true;
   add('Gêmeo do cajado · marcha',1,612);clips.at(-1).sibling=true;
 }
 if(n===98){
   for(const stage of [2,3]){
     add('Entrada na fase '+stage,0,1000,'','transition');clips.at(-1).stage=stage;
     add('Exposição · fase '+stage,0,stage===2?1500:2000,'','vulnerable');clips.at(-1).stage=stage;
     add('Repouso · fase '+stage,0,2560);clips.at(-1).stage=stage;
   }
 }
 const windups={shadowSentinelBeam:1000,whisperLitany:1300,starfallMeteorRain:1000,starfallGravityWell:800,
   witchMirrorVeil:700,witchHex:700,pyromancerWall:1000,sporeCrawlerPop:700};
 const actions=FichasCriaturas.selectActions(id,{phaseActions:LotesIso.phaseActions});
 for(const {action,row} of actions){
   if(action==='wargolemOverheat'){add('Superaquecimento',3,4000,action,'heat');continue}
   // O controlador usa lichRaiseBones para a mesma invocação da ficha.
   if(n===164&&row<6||n===166&&row===5)continue;
   if(n===166&&action==='voidLeech'){
     add('Sanguessuga do vazio',row,720+iso.duration(id,action),action);clips.at(-1).pre=720;continue;
   }
   if(n===163&&action==='action_void_husk_special')continue;
   if(n===162&&action.startsWith('herald')){
     const [title,pre]={heraldLance:['Lança do vazio',800],heraldInversion:['Fase 2 · inversão da arena',1000],heraldRift:['Fase 3 · fenda do vazio',1100]}[action];
     add(title,row,pre+iso.duration(id,action),action);clips.at(-1).pre=pre;continue;
   }
   if(n===151&&action==='action_undead_lich_acolyte_special')continue;
   const m=AventuraDados.enemyActions[action==='lichRaiseBones'?'action_undead_lich_acolyte_special':action],hit=iso.duration(id,action)||400;
   if(action==='shamblerRise'){add(names[action],row,hit,action);continue}
   const pre=windups[action]??(action==='voidGlob'?480:action==='corrosiveVolley'?950:action==='huskPulse'?1400:action==='mirrorRiposte'?400:action==='mirrorReturn'?200:action==='oathDrain'?820:action==='acolyteVoidLitany'?950:action==='acolyteVoidBolt'?500:action==='shadeGrasp'?820:action==='echoTouch'?480:action==='echoWail'?1000:action==='phaseBackstab'?850:action==='images'?800:action==='arenaLunge'?800:action==='artificerOverload'?1200:action==='wargolemSteam'?1100:action.endsWith('death_pop')?200:action==='action_ember_tick_burning_bite'?250:m?actor.prepare(m,d.boss)*1000:750);
   if(n===153&&row===5){
     add('Sequência de quatro golpes',row,pre+960+hit,action);
     Object.assign(clips.at(-1),{pre,volley:true,hits:4});continue;
   }
   if((n===80||n===138||n===125||n===120||n===122||n===117||n===109||n===99||id==='enemy_gnome_wargolem')&&row===5){
     add(n===138?'Rajada de facas · três golpes':n===125?'Salva do núcleo · três disparos':n===120?'Turbilhão de Kaand':n===122?'Investida · três contatos':n===117?'Corrente de fúria · três golpes':n===109?'Flurry espectral · três golpes':n===99?'Convulsão · três golpes':n===80?'Sequência de três golpes':'Salva de canhão',row,pre+640+hit,action);Object.assign(clips.at(-1),{pre,volley:true});continue;
   }
   if(id==='enemy_thorn_archer'&&row===5){
     const volley=action.endsWith('_special');
     add(volley?'Salva · 3 flechas':'Tiro simples',row,pre+hit+(volley?640:0),action);
     Object.assign(clips.at(-1),{pre,volley});
     continue;
   }
   if(n===98){
     const title={
       action_meteor_ooze_king_melee:'Ficha base · esmagar',
       action_meteor_ooze_king_special:'Ficha base · fissão',
       action_stone_rat_melee:'Fase 1 · mordida',action_stone_rat_special:'Fase 1 · desgaste',
       action_cracked_bone_bone_swing:'Fase 2 · varredura',action_furnace_warden_thermal_pulse:'Fase 3 · pulso térmico',
       action_furnace_warden_heavy_guard_hit:'Fase 3 · golpe pesado'
     };
     add(title[action],row,pre+hit,action);clips.at(-1).pre=pre;continue;
   }
   const custom={
    enemy_mirror_adept:['Ficha herdada · corte','Ficha herdada · nova','Imagem espelhada','Estilhaço refletor'],
    enemy_mirror_golem:['Punho de cristal','Onda de repulsão'],
    enemy_mirrorfin_shoal:['Mordida coletiva','Redemoinho de cura'],
    enemy_mushroom_puffball:['Nuvem de esporos','Estouro tóxico'],
    enemy_mycelial_warden:['Chicote de raiz','Regeneração micelial'],
    enemy_mycobulwark:['Chicote de raiz','Regeneração micelial'],
    enemy_runic_warbeast:['Golpe de chifres','Investida rúnica'],
    enemy_scorched_cultist:['Garra em brasa','Disparo de brasas','Ritual de recuperação'],
    enemy_scrounger_king:['Corte de faca'],
    enemy_sealed_observer:['Empurrão de aviso','Pulso de julgamento'],
    enemy_shadow_sentinel:['Varredura de garra','Abertura do núcleo'],
    enemy_silence_warden:['Varredura do julgamento','Pulso selante'],
    enemy_spore_crawler:['Pancada das patas','Mordida venenosa'],
    enemy_spore_imp:['Nuvem de esporos','Toque venenoso'],
    enemy_starfall_remnant:['Garra de cristal','Impacto meteórico','Compressão astral'],
    enemy_steam_golem_proto:['Pancada dos pistões','Jato de vapor'],
    enemy_void_spitter:['Mordida herdada','Descarga herdada','Glóbulo do vazio','Salva corrosiva · 3 glóbulos'],
    enemy_void_tendril_watcher:['Chicote de tentáculo','Feixe do olho'],
    enemy_void_tick:['Mordida','Recuperação herdada'],
    enemy_whisper_of_veyraath:['Garra espectral','Raio do desfazer','Litania do silêncio'],
    enemy_verdant_mite:['Mordida','Frenesi do enxame'],
    enemy_void_brood_larva:['Mordida','Frenesi da prole'],
    enemy_void_herald:['Estocada da ficha','Fase 1 · invocar carcaças'],
    enemy_void_husk:['Garrada','Pulso de corrupção'],
    enemy_veilkin_pyromancer:['Corte de fogo','Lança de chama','Muralha de fogo'],
    enemy_veilkin_skirmisher:['Lâminas cruzadas','Passo do Véu'],
    enemy_veilkin_voidassassin:['Corte do vazio','Estocada do silêncio'],
    enemy_veilkin_witch:['Garra arcana','Rajada de três orbes','Véu espelhado'],
    enemy_undead_shambler:['Garrada','Agarrão'],
    enemy_veilkin_blademaster:['Corte','Sequência de quatro golpes','Aparar e contra-atacar','Refletir projétil'],
    enemy_veilkin_iceblade:['Corte de gelo','Estocada de geada'],
    enemy_veilkin_pyrecaller:['Talho de fogo','Bola de fogo','Leque de brasas'],
    enemy_stone_burrower:['Mordida','Investida vertical'],
    enemy_stone_rat:['Mordida','Roída mineral'],
    enemy_sulfur_wyrmling:['Mordida','Cuspe sulfúrico','Cone sulfúrico'],
    enemy_undead_lich_acolyte:['Garra óssea','Raio de alma','Erguer ossos'],
    enemy_spore_amalgam:['Esmagamento','Engolfo'],
    enemy_sealed_knight:['Corte cerimonial','Julgamento selado'],
    enemy_rotcap_cluster:['Estouro de esporos','Seiva tóxica'],
    enemy_ruin_warden:['Varredura','Pulso da âncora'],
    enemy_rune_sentry_mk2:['Impacto dos suportes','Disparo rúnico'],
    enemy_rune_shard:['Impacto da lasca','Raio arcano'],
    enemy_rimelock_colossus:['Punho de gelo','Invocar duas luzes de gelo'],
    enemy_roost_cave_bat:['Mordida em rasante','Guincho da colônia'],
    enemy_rootsnare:['Chicote de raiz','Garra emergente'],
    enemy_rot_beetle:['Mordida','Esmagar com as mandíbulas'],
    enemy_pale_grub:['Mordida','Chiado de isca'],
    enemy_puzzle_golem:['Esmagamento'],
    enemy_reality_render:['Garra arcana','Rasgo de fase'],
    enemy_rime_stalker:['Garra de gelo','Bote glacial'],
    enemy_orc_kaand_berserker:['Machadada'],
    enemy_orc_nyx_stalker:['Corte de Nyx','Onda de sombras'],
    enemy_orc_warlord:['Varredura'],
    enemy_packlord_ruvash:['Golpe duplo','Tambor de Ruvash'],
    enemy_oathless_shade:['Garra de fumaça','Grito sombrio'],
    enemy_orc_berserker:['Golpe de machado'],
    enemy_orc_drummer:['Golpe de baqueta','Tambor de guerra'],
    enemy_orc_kaand_ashcaller:['Palma de cinzas','Ritual de cinzas'],
    enemy_ninrorin_void_acolyte:['Ficha herdada · garra','Ficha herdada · golpe arcano','Litania do Vazio','Projétil do vazio'],
    enemy_ninrorin_void_sentinel:['Estocada de fenda','Impacto do escudo'],
    enemy_nyx_moth:['Rasante de asa','Pó lunar'],
    enemy_nyx_shade_elemental:['Garra de sombra','Punho sombrio'],
    enemy_ninrorin_echo_shade:['Ficha herdada · garra','Ficha herdada · nova','Lamento do Eco'],
    enemy_ninrorin_echo_warrior:['Corte espectral'],
    enemy_ninrorin_phantom:['Garra espectral','Lamento'],
    enemy_ninrorin_phasewalker:['Ficha herdada · garra','Ficha herdada · nova','Passo-Fase','Golpe de fase'],
    enemy_night_haunt:['Toque de pavor','Grito das sombras'],
    enemy_mossling:['Baforada de esporos','Tapa venenoso'],
    enemy_lava_bulwark:['Punho de basalto','Nova de fogo'],
    enemy_magma_slug:['Esmagar','Extravasar magma'],
    enemy_mindbound_thrall:['Golpe de fantoche'],
    enemy_kobold_scout:['Estocada','Arremesso de pedra','Ganido de alerta'],
    enemy_kobold_sentry:['Garrada','Disparo de funda','Ganido de alerta'],
    enemy_kobold_trapmaster:['Golpe de garra','Dardo','Laço imobilizante'],
    enemy_lake_lurker:['Mordida','Agarrão'],
    enemy_heralds_hand:['Esmagar','Agarrão do Arauto'],
    enemy_hoardmaw:['Mordida súbita','Chicote de língua'],
    enemy_hollow_stagling:['Chifrada','Investida Oca'],
    enemy_icebound_sentinel:['Punho de gelo','Invocar espíritos de gelo'],
    enemy_gravedelver_runepriest:['Golpe de cajado','Raio arcano','Selo de recuperação'],
    enemy_gravedelver_warder:['Escudada','Firmar a linha'],
    enemy_gravelborn_twins:['Punho de pedra','Impacto do escudo','Vínculo de pedra'],
    enemy_grimfang_packleader:['Mordida','Uivo','Investida da arena'],
    enemy_goblin_urudakh_trapper:['Garra de ferro'],
    enemy_goblin_warchief:['Machadada','Grito de guerra'],
    enemy_gravedelver_artificer_lord:['Martelada','Invocar construtos','Sobrecarga da exo-forja'],
    enemy_gravedelver_crossbowman:['Coronhada','Disparo de besta','Golpe debilitante'],
    enemy_gnomorin_rune_tinker:['Golpe de manopla','Engenhoca rúnica','Invocar sentinela'],
    enemy_goblin_grashnaar_scavenger:['Talho enferrujado','Poeira de sucata'],
    enemy_goblin_scrounger:['Estocada','Areia nos olhos'],
    enemy_goblin_shaman:['Golpe de bastão','Faísca fúngica','Remendar'],
    enemy_gloomspine_lurker:['Chicote','Descida e arrasto'],
    enemy_gnome_gem_madcap:['Corte de gema','Arremesso','Montagem de cristal'],
    enemy_gnome_tinkerer:['Bastão elétrico','Arremesso','Montar torreta'],
    enemy_gnome_wargolem:['Golpe duplo','Salva de canhão','Investida a vapor'],
    enemy_fungal_spreader:['Chicote de esporos','Lançar esporo','Campo micelial'],
    enemy_fungal_tyrant_sprout:['Chicote de raiz','Onda de raízes'],
    enemy_furnace_warden:['Punho de ferro','Explosão da fornalha'],
    enemy_glacier_tick:['Mordida','Dreno glacial'],
    enemy_glassbone:['Garra de vidro','Estilhaçar'],
    enemy_glimmer_centipede:['Mordida','Pulso bioluminescente'],
    enemy_gloom_moth:['Rasante','Asa de pó'],
    enemy_glacier_maw:['Mordida','Investida avalanche'],
    enemy_frost_wisp:['Toque gélido','Disparo de gelo','Véu de frio'],
    enemy_frostbound_revenant:['Talho congelado','Golpe de geada'],
    enemy_frostshard_wisp:['Toque de cristal','Raio de frio','Dreno congelante'],
    enemy_fungal_patriarch:['Chicote de raiz','Invocar brotos'],
    enemy_emberroot_horror:['Chicote de vinha','Vinha ardente'],enemy_forge_tyrant_vask:['Golpe de forja','Martelo fundido'],
    enemy_frost_gnawer:['Mordida','Mastigada congelante'],enemy_frost_wailer:['Garra','Disparo de gelo','Grito gélido']
   };
   if(n===86){
     add(['Punho de cristal','Impacto do cajado','Vínculo de cristal'][row-4],row,pre+hit,action);
     Object.assign(clips.at(-1),{pre,sibling:true});
   }
   const label=action==='action_rune_sentry_mk2_special'?(n===135?'Sobrecarga rúnica':'Varredura rúnica'):action==='oathDrain'?'Dreno de Juramento':action==='status_frenzy'&&(n===118||n===119||n===123)?'Frenesi no aliado':action==='shadeGrasp'?'Agarrar de sombra':action==='echoTouch'?'Toque espectral':names[action]||custom[id]?.[row-4]||names[action.split('_').pop()]||action;
   const count=action==='shadowDance'||i===1&&m?.kind===8?3:action==='echoBlade'?2:1;
   for(let step=0;step<count;step++){
     add(label+(count>1?' '+(step+1):''),row,pre+hit,action,'',step);
     clips.at(-1).pre=pre;
   }
   if(n===128){
     const variants=row===4?['Impacto duplo','Punho rachado']:['Chamado de geada','Chamado do núcleo'];
     for(const stage of [2,3]){
       add(variants[stage-2]+' · até '+(stage===2?'66%':'33%'),row,pre+hit,action);
       Object.assign(clips.at(-1),{stage,pre});
     }
     if(row===5){add('Repouso · armadura rachada',0,3220);clips.at(-1).stage=3}
   }
   if(n===122&&row===4){
     add('Executar · vida abaixo de 30%',row,pre+hit,action);
     Object.assign(clips.at(-1),{pre,execution:true});
     add('Investida perdida · recuperação',0,3500-iso.duration(id,'action_orc_warlord_special'),'','missed');
   }
   if(id==='enemy_cindershard_wyrm'&&row===5){add('Ataque aéreo',row,pre+hit,action,'flight');clips.at(-1).pre=pre}
   if(id==='enemy_fungal_patriarch'&&row===5){
     for(const [stage,title] of [[2,'Trama de raízes'],[3,'Floração']]){
       add(title,row,pre+hit,action);Object.assign(clips.at(-1),{pre,bloom:stage});
     }
     add('Repouso em flor',0,2400);clips.at(-1).bloom=3;
   }
   if(action==='voidGreatsword'){add('Retorno',5,pre+hit,action);clips.at(-1).pre=pre}
 }
 for(const [key,label] of Object.entries(variants[id]||{}))add(label,0,1300,'',key);
 choose(1);
 const current=id;
 (n==null?iso.ready:LotesIso.load(id).decode()).then(ok=>{if(ok===false)throw Error()}).catch(()=>{if(current===id)$('status').textContent='Falha ao abrir a arte desta criatura.'});
}
function paint(c){
 const ratio=time%c.duration/c.duration,phase={facing,seated:c.seated,execution:c.execution,stage:c.stage,sibling:c.sibling,step:c.step,bloom:c.bloom};
 let k=Math.floor(ratio*16);
 if(c.action==='shamblerRise'){phase.progress=ratio;k=8+Math.floor(ratio*8)}
 if(c.variant)phase[c.variant]=c.variant==='running'?true:ratio;
 if(c.pre){
   const elapsed=ratio*c.duration,wind=elapsed<c.pre;
   const split=c.pre/c.duration;
   phase.progress=wind?ratio/split:(ratio-split)/(1-split);
   if(c.volley&&!wind){
     const last=(c.hits||3)-1;
     phase.step=Math.min(last,Math.floor((elapsed-c.pre)/320));
     const age=elapsed-c.pre-phase.step*320;
     const recovery=c.hits===4?90:125;
     const drawing=phase.step<last&&age>=recovery;
     if(drawing)phase.step++;
     phase.progress=drawing?(age-recovery)/(320-recovery):age/(phase.step===last?c.duration-c.pre-last*320:recovery);
     k=(drawing?0:8)+Math.floor(phase.progress*8);
   }else k=(wind?0:8)+Math.floor(phase.progress*8);
 }
 const pose=[c.row,k];
 const tex=iso.tile(id,pose,dir,c.action,phase);

 const g=c.canvas.getContext('2d');g.clearRect(0,0,160,160);
 if(!tex)return;
 g.imageSmoothingEnabled=false;g.save();g.translate(68,106);
 actor.draw(g,tex,id,pose,facing,68);g.restore();
}
function render(now){
 if(running&&last)time+=Math.min(100,now-last)*Number($('speed').value);
 last=now;
 clips.forEach(paint);
 const c=clips[selected],g=$('hero').getContext('2d');
 g.clearRect(0,0,160,160);g.drawImage(c.canvas,0,0);
 $('progress').value=Math.floor(time%c.duration/c.duration*1000);
 requestAnimationFrame(render);
}
function move(delta){location.hash=ids[(ids.indexOf(id)+delta+ids.length)%ids.length]}
$('prev').onclick=()=>move(-1);$('next').onclick=()=>move(1);
$('species').onchange=e=>location.hash=e.target.value;
$('play').onclick=()=>toggle(!running);
$('step').onclick=()=>{toggle(false);time+=clips[selected].duration/32};
$('progress').oninput=e=>{toggle(false);time=Number(e.target.value)*clips[selected].duration/1000};
directions.forEach((b,i)=>b.onclick=()=>{
 dir=i===0||i===3?'upRight':'downRight';facing=i<2?-1:1;
 directions.forEach((v,j)=>v.setAttribute('aria-pressed',v.classList.toggle('active',j===i)));
});
addEventListener('keydown',e=>{
 if(e.target.matches('select,input')||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')move(e.key==='ArrowLeft'?-1:1);
 if(e.key===' '&&!e.target.matches('button')){e.preventDefault();toggle(!running)}
});
directions[1].click();addEventListener('hashchange',show);show();requestAnimationFrame(render);
})();
