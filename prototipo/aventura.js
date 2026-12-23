/* Regras de exploração, ficha e progressão do protótipo. */
(function () {
  'use strict';
  const D = globalThis.AventuraDados || require('./aventura-dados.js');
  const pressure=globalThis.PressaoEscolas||require('./pressao-escolas.js');
  const grim=globalThis.Grimorio||require('./grimorio.js');
  const tactics=globalThis.TaticasInimigos||require('./taticas-inimigos.js');
  const creatureMotion=globalThis.CriaturasAnimadas||require('./criaturas-animadas.js');
  const bodySkills=globalThis.CorpoGolpes||require('./golpes-corporais.js');
  const caveFloor=globalThis.PisoCaverna||require('./piso-caverna.js');
  const provenance=globalThis.Procedencia||require('./procedencia.js');
  const caveMerchant=globalThis.MercadorCaverna||require('./mercador-caverna.js');
  const encontros=globalThis.EncontrosCaverna||require('./encontros-caverna.js');
  const magicMotion=globalThis.MagiasVisuais||require('./magias-visuais.js');
  const reactions=globalThis.MagiaReacao||require('./magia-reacao.js');
  const craftMotion=globalThis.OficioVisual||require('./oficio-visual.js');
  const heldGuards=new WeakSet();
  const guardActive=s=>!!s.adv&&!s.adv.dead&&(heldGuards.has(s)||s.adv.guard>s.adv.clock);
  function holdGuard(s){
    if(!(s.adv?.guard>s.adv?.clock))return false;
    heldGuards.add(s);s.adv.guard=s.adv.clock;
    return true;
  }
  function endGuard(s){
    if(!s?.adv)return;
    heldGuards.delete(s);s.adv.guard=s.adv.clock;s.adv.guardRearmAt=s.adv.clock+.4;delete s.adv.perfectGuardUntil;
  }
  function powerImpactDelay(id,d,index=0,speedFactor=1){
    if(craftMotion.actions[id])return craftMotion.actions[id].contact;
    const spell=magicMotion.spells[id];
    if(spell)return spell[3]+index*(d.jumps?75:id==='skill_magic_rajada_gelida'?36:0);
    if(id.startsWith('skill_ranged_'))return (d.maxCharge?0:284)+(184+(d.pierce>1?index*80:0))/speedFactor;
    const move=bodySkills.moves[id];
    if(move)return Math.round(move.contact*1000);
    return d.shape===2||d.jumps||id.includes('whirl')||id.includes('grito')?75:300;
  }
  const trees = {melee:'Corpo a corpo',ranged:'À distância',magic:'Magia',survival:'Sobrevivência',crafting:'Ofício'};
  const fragments = ['water','memory','life','hope'];
  const names = {water:'Água',memory:'Memória',life:'Vida',hope:'Esperança'};
  const pace=globalThis.RitmoCampanha||require('./ritmo-campanha.js');
  const milestones = {20:'water',50:'memory',75:'life',101:'hope'};
  const finalGuardians=['boss_vel_karaum','boss_cindrathel','boss_archivist_of_silence'];
  function remainingGuardians(a){
    if(a.fragments.includes('hope')||a.carried.includes('hope'))return [];
    return finalGuardians.filter(id=>!a.kills[id]);
  }
  const bossCheckpointFloors=new Set([15,20,30,45,50,60,75,90]);
  const bands = [[10,'Caverna de Pedra'],[25,'Floresta Subterrânea'],[40,'Caverna de Gelo'],[55,'Caverna de Fogo'],[70,'Ruínas Antigas'],[85,'Abismo Sombrio'],[99,'Núcleo Corrompido'],[100,'Portão do Carcereiro'],[101,'Arquivo do Silêncio']];
  const endings = {
    protect:['Proteger','As casas dividem a guarda. Água Viva, sementes e rega de um canteiro. Ithryndor oferece aliança.'],
    seal:['Selar','O Arco se cala. Lembranças e cartas ficam. Há uma barreira, rondas na fazenda e um duelo cerimonial com Ithryndor.'],
    use:['Usar','Rega de dois canteiros e escutas autorizadas. Extrair liga traz corrupção. Ithryndor desafia você em quatro fases.']
  };
  const presets = [['av-cave','Caverna · primeiro encontro'],['av-magic','Grimório e quatro habilidades'],['av-gear','Acessórios e relíquias'],['av-forge','Capstone · Forja Viva'],['av-conflict','Conflito entre criaturas'],['av-memory','Anya · água viva e respec'],['av-death','Derrota · lágrima ou Fonte'],['av-100','Portão do nível 100'],['av-101','Arquivista do Silêncio'],['av-end','Escolha final na Fonte']];
  const biomePreviews=new Map(bands.map((row,i)=>['av-bioma-'+i,i?bands[i-1][0]+1:1]));
  const biomeJourneys=[...biomePreviews].map(([id,depth])=>[id,bands.find(([max])=>depth<=max)[1]]);
  const entries = Object.entries;
  const num = (x,min,max)=>Math.max(min,Math.min(max,x));
  const caveWidth=1536*caveFloor.escala,caveHeight=1024*caveFloor.escala,caveTilePixels=caveFloor.combatTile;
  const dist = (a,b)=>Math.hypot((a.x-b.x)*caveWidth,(a.y-b.y)*caveHeight)/1280;
  const nextXp = n=>Math.round(60*n**1.5);
  const fonteLevel=70;
  const recommendedLevel=depth=>Math.min(76,Math.max(1,Math.round(depth*.75)));
  // Cada combate perto da fronteira rende uma fração de nível. Acima da faixa
  // permanece apenas a recompensa da espécie. Invocações não renovam o bônus.
  function frontierXp(s,e){
    if(!e.level||e.level<8||s.scene!=='cave'||s.adv.festivalMatch||/-(add\d|guardian-brood-|mite-)/.test(e.id))return 0;
    const target=recommendedLevel(e.level),gap=target-s.level;
    if(gap<0)return 0;
    const weight=e.boss?5:e.eliteAffix||D.enemies[e.type].mini||D.enemies[e.type].elite?2:1;
    return Math.round(weight*nextXp(Math.min(target,s.level+4))*Math.min(1,(gap+1)/3)/13);
  }
  const magicFocus=a=>/^weapon_(staff|wand)_/.test(a.right)&&usable(a,a.right);
  const guardOpen=(a,e)=>e.weakUntil>a.clock||e.coreExposed>a.clock||e.recoverUntil>a.clock||e.postureStun>a.clock;
  const longMark=(a,e,from)=>e.markedUntil>a.clock&&dist(from,e)*1280>build.archery.distance;
  const swordLeech=id=>id?.startsWith('weapon_sword_')&&!D.weapons[id]?.two;
  function depthDefense(s,e,directMagic=false,aimed=false){
    if(!e.level||s.adv.festivalMatch||s.scene!=='cave')return 1;
    // Depois da Vida, os comuns ainda ganham PV e ataque. Evitar somar
    // a isso o crescimento da armadura dos últimos guardiões.
    const level=e.boss||D.enemies[e.type]?.mini?e.level:Math.min(e.level,build.commonArmorCapFloor);
    const depth=num((level-10)/90,0,1);
    const pierce=aimed?build.archery.pierce:directMagic&&magicFocus(s.adv)?build.focusPierce:0;
    const armor=(depth*(e.boss?1.55:.95)+depth*depth*(e.boss?.55:.45))*(1-pierce);
    const open=guardOpen(s.adv,e);
    const scales=e.elderPhase&&!open?(e.elderPhase===2&&e.pending?.id==='pounce'?5.6:D.elderBalance.scales):0;
    const opening=pierce&&open&&e.boss?depth*(aimed?build.archery.opening:build.focusOpening):0;
    return (1+opening)/(1+armor*(open?.48:1)+scales);
  }
  const attributes=[
    ['strength','Força','Strength','Dano conforme a arma e pressão de postura','Weapon-dependent damage and posture pressure'],
    ['dexterity','Destreza','Dexterity','Dano de armas de destreza, crítico e agilidade','Dexterity weapon damage, critical hits and agility'],
    ['intelligence','Inteligência','Intelligence','Dano mágico e de cajados','Spell and staff damage'],
    ['willpower','Vontade','Willpower','Mana por ponto investido, resistência elemental e duração de bônus','Mana per point spent, elemental resistance and buff duration'],
    ['constitution','Constituição','Constitution','Vida por ponto investido','Health per point spent'],
    ['breath','Fôlego','Breath','+2 vigor e regeneração','+2 stamina and regeneration']
  ];
  // Só os investimentos precisam ser salvos. O valor inicial é 1 para os seis atributos.
  const invested=(a,id)=>a.attributes?.[id]||0;
  const build=D.build;
  function curve(points,column=1){
    const rows=build.curve;
    for(let i=1;i<rows.length;i++){
      const lo=rows[i-1],hi=rows[i];
      if(points<=hi[0])return lo[column]+(hi[column]-lo[column])*Math.max(0,points-lo[0])/(hi[0]-lo[0]);
    }
    return rows[rows.length-1][column];
  }
  const training=(a,id)=>curve(invested(a,id))/build.curve[build.curve.length-1][1];
  const stabilityBonus=a=>training(a,'constitution')*build.stability;
  const staminaCost=a=>1-training(a,'breath')*build.staminaSaving;
  const buffDuration=a=>1+training(a,'willpower')*build.duration;
  const critChance=(a,bonus=0)=>Math.min(build.critCap,curve(invested(a,'dexterity'),4)+(a.meals?.crit?.value||0)+bonus);
  const critDamage=(a,magic,bonus=0)=>Math.min(build.critDamageCap,
    (curve(invested(a,magic?'willpower':'breath'),5)+bonus)*(1+.1*pendant(a,'kanthor')));
  function attributePoints(s){
    return Math.max(0,Math.min(100,s.level)-1-attributes.reduce((sum,[id])=>sum+invested(s.adv,id),0));
  }
  const plainGear={rank:0,element:'none',runes:[]};
  const upgrade=(a,id)=>id&&globalThis.ForjaJogo?globalThis.ForjaJogo.read(a,id):plainGear;
  const reinforced=(a,id)=>1+.03*upgrade(a,id).rank;
  const pendant=(a,key)=>a.worn?.amulet==='item_acc_amulet_'+key?reinforced(a,a.worn.amulet):0;
  const cloak=(a,index)=>a.worn?.cape==='cape_'+index?reinforced(a,a.worn.cape):0;
  function defensivePieces(a,property){
    let count=0;
    for(const id of Object.values(a.worn||{})){
      const gear=upgrade(a,id);
      if(gear.element===property||gear.runes.includes(property))count++;
    }
    return count;
  }
  const vitalBonus=n=>4*Math.min(n,10)+8*Math.min(Math.max(n-10,0),10)+12*Math.max(n-20,0);
  const maxHP = a=>100+Math.round(10*pendant(a,'senya'))+vitalBonus(invested(a,'constitution'))+(a.meals?.hpMax?.value||0)+Math.round(100*(a.meals?.feast?.value||0))+5*(a.ranks.survival_hard_skin||0);
  const restedEnergy = a=>100+Math.round(10*pendant(a,'maré'))+2*invested(a,'breath')+(a.meals?.energyMax?.value||0)+Math.round(100*(a.meals?.feast?.value||0))+10*(a.ranks.survival_cave_lungs||0);
  const wakingDay=14;
  const overtime=a=>Math.max(0,Math.floor((a?.awakeHours||0)+1e-8)-wakingDay);
  const recoveryFactor=a=>Math.max(0,5-overtime(a))/5;
  const maxEnergy=a=>Math.max(20,restedEnergy(a)-20*overtime(a));
  function sleepStatus(s){
    const a=s.adv,awake=a.awakeHours||0;
    return {awake,remaining:Math.max(0,wakingDay-awake),limit:wakingDay,extra:overtime(a),
      lost:restedEnergy(a)-maxEnergy(a),reduction:Math.round(100*(1-recoveryFactor(a)))};
  }
  const maxMana=a=>100+Math.round(10*pendant(a,'nyx'))+vitalBonus(invested(a,'willpower'))+(a.meals?.manaMax?.value||0)+Math.round(100*(a.meals?.feast?.value||0))+10*(a.ranks.magic_mana_well||0);
  const limits=s=>({hp:maxHP(s.adv),energy:maxEnergy(s.adv),mana:maxMana(s.adv)});
  function livingWaterGains(s){
    const caps=limits(s),factor=recoveryFactor(s.adv),gains={};
    const hp=Math.round((caps.hp-s.hp)*factor),mana=(caps.mana-s.mana)*factor;
    if(hp>0)gains.hp=hp;
    if(mana>0)gains.mana=mana;
    if(s.energy<caps.energy)gains.energy=caps.energy-s.energy;
    return gains;
  }
  function clampVitals(s){
    for(const [key,max] of Object.entries(limits(s)))if(s[key]>max)s[key]=max;
  }
  const valueAt = (list,rank,fallback=0)=>Array.isArray(list)&&list.length?list[Math.min(list.length,rank)-1]:fallback;
  const supplies={
    skill_crafting_field_patch:'item_consumable_repair_kit_basic',skill_crafting_quick_repair:'item_consumable_repair_kit_standard',
    skill_crafting_irrigador_portatil:'item_consumable_irrigator_charge',skill_crafting_bomba_improvisada:'item_consumable_bomb_physical',
    skill_survival_isca_improvisada:'item_consumable_improvised_lure',skill_survival_kit_emergencia:'item_consumable_field_dressing',
    skill_survival_campo_seguro:'item_consumable_camp_supply'
  };
  const accessory={
    item_accessory_scrounger_ring:{GoldGainPercent:.08},item_accessory_wyrmling_charm:{FireHeatResistFlat:6},
    item_acc_ring_thoren:{ToolDurabilityPercent:.15},item_acc_ring_finan:{GoldGainPercent:.05},item_acc_ring_alihana:{ExtraLootRollChance:.10},
    item_acc_ring_swiftcurrent:{DashDodgeStaminaReductionPercent:.10},item_acc_ring_rootguard:{RootImmuneChillResist:1},item_acc_ring_emberward:{FireHeatResistFlat:10},
    item_acc_amulet_anya:{HealingReceivedPercent:.25},item_acc_amulet_kanthor:{BlockStabilityPercent:.10,PostureTakenReductionPercent:.20},
    item_acc_amulet_senya:{MagicDamagePercent:.10,MpCostIncreasePercent:.10},item_acc_amulet_nyx:{NightFatigueReductionPercent:.30,TrapDetectionRadiusFlat:3},
    item_acc_charm_thandra:{FoodEffectPercent:.15,AnimalProductPercent:.10},item_acc_charm_stoneheart:{KnockbackResistPercent:.50,MoveSpeedReductionPercent:.05},
    item_relic_kanthor:{RelicPerfectBlockHealPercent:.02},item_relic_kaand:{RelicCritWindowExtendSeconds:.5},
    item_relic_anya:{RelicLivingWaterPerDay:1},item_relic_alihana:{RelicMonthlyCalendarReveal:1}
  };
  function inCamp(s){const a=s.adv,c=a?.camp;return s.scene==='cave'&&c?.floor===a.floor&&c.end>a.clock&&dist(s,c)<.12;}
  function modifier(s,key){
    const a=s.adv;if(!a)return 0;
    let value=Math.max(0,...Object.values(a.worn||{}).map(id=>accessory[id]?.[key]||0));
    if(key==='HealingReceivedPercent')value=Math.max(value,.25*pendant(a,'anya'))+.06*defensivePieces(a,'leech');
    if(key==='GoldGainPercent'&&a.tradeFocus==='sell'||key==='ShopBuyReductionPercent'&&a.tradeFocus==='buy')value+=Math.min(.15,.05*(a.ranks.crafting_shop_sense||0));
    if(key==='HungerDrainReductionPercent')value+=Math.min(.50,(a.ranks.survival_low_rations||0)*.10);
    if(['FatigueGainReductionPercent','HungerDrainReductionPercent'].includes(key)&&inCamp(s))value=1-(1-value)*(1-a.camp.relief);
    return value;
  }
  function craftPlan(s,r){
    const a=s.adv,rank=a?.grimFinish||a?.ranks.crafting_capstone_master_artisan||0;
    const plan={ingredients:{...r.ingredients},output:r.output,qty:r.qty,duration:r.duration,forge:false,error:''};
    if(!a)return plan;
    const common=id=>D.commonMaterials[id]||/wood|stone|fiber|copper|iron|coal|leather/.test(id)&&!id.includes('blackstone');
    for(const [id,n] of entries(plan.ingredients))if(common(id))plan.ingredients[id]=Math.max(1,Math.ceil(n*(1-Math.min(.60,.05*(a.ranks.crafting_station_focus||0)))));
    plan.duration=Math.max(0,r.duration*(1-Math.min(.60,.10*(a.ranks.crafting_fast_hands||0))));
    if(!rank||!a.forge||a.forgeDay===s.day)return plan;
    const valid=id=>Object.hasOwn(D.items,id)||!!globalThis.AldeiaDados?.items?.[id];
    if(a.forge==='material'){
      const id=Object.keys(plan.ingredients).find(common);
      if(!id){plan.error='A receita não contém material comum para poupar.';return plan;}
      if(--plan.ingredients[id]<=0)delete plan.ingredients[id];
      const potency=r.output+'_living_forge_potency';
      if(rank>=3&&r.qty<=5&&valid(potency))plan.output=potency;
    }else{
      const suffix=rank===1?'q1':'q2',variant=r.output+'_living_forge_'+suffix;
      if(!valid(variant)){plan.error='Este produto não tem variante de qualidade da Forja Viva.';return plan;}
      plan.output=variant;
      if(rank>=3&&r.qty<=5&&valid(variant+'_potency'))plan.output=variant+'_potency';
    }
    plan.forge=true;return plan;
  }
  function commitCraft(s,plan){if(plan?.forge){if(s.adv.grimFinish)grim.credit(s.adv,{id:'O24'});s.adv.forgeDay=s.day;s.adv.forge=null;delete s.adv.grimFinish;}}
  function durabilityMax(a,id){return a.weaponMax?.[id]||D.weapons[id]?.durability||100;}
  function payload(id){return (id?.includes('_living_forge_q2')?1.35:id?.includes('_living_forge_q1')?1.15:1)*(id?.endsWith('_potency')?1.08:1);}
  function chargeItem(s,base){
    if(!base)return null;
    return Object.keys(s.bag).filter(id=>s.bag[id]>0&&(id===base||id.startsWith(base+'_living_forge_')||(base===supplies.skill_crafting_bomba_improvisada&&id.startsWith('item_consumable_bomb_')))).sort((a,b)=>payload(b)-payload(a))[0];
  }
  const crisisRank=s=>(s.adv.crisisUntil||0)>s.adv.clock?Math.min(3,s.adv.ranks.survival_capstone_caveborn||0):0;
  function retreating(s){return s.adv.retreatUntil>s.adv.clock&&movingAway(s);}
  function movingAway(s){
    if(s.scene!=='cave')return false;
    const foe=target(s);if(!foe)return false;
    const axis=direction(s);return axis.x*(s.x-foe.x)*caveWidth+axis.y*(s.y-foe.y)*caveHeight>0;
  }
  const sequenciaEsquiva=a=>a.fadigaEsquiva?.ate>a.clock&&a.fadigaEsquiva.andar===a.floor&&a.fadigaEsquiva.run===a.run?a.fadigaEsquiva.acumulos:0;
  const dodgeCost=s=>{
    const sequencia=s.scene==='cave'&&!s.adv.festivalMatch?sequenciaEsquiva(s.adv):0;
    return Math.max(1,D.mobilityStamina.roll*staminaCost(s.adv)*(grim.rites.buff(s.adv,'C01')?.5:s.adv.rites?.flank>s.adv.clock?1-.1*grim.rank(s.adv,'LP1'):1)*(retreating(s)||grim.rites.buff(s.adv,'S06')?.turned?.70:1)*(1-modifier(s,'DashDodgeStaminaReductionPercent'))*(1-.10*(s.adv.ranks.melee_dodge_training||0))*(1-[0,.30,.38,.45][crisisRank(s)])*(1+.25*sequencia*(1-.30*training(s.adv,'breath'))));
  };
  const healingSealed=s=>s.scene==='cave'&&s.adv?.floor===100&&!s.adv.festivalMatch;
  const healingBlock=s=>healingSealed(s)?trainText(
    'A névoa do andar 100 bloqueia poções de vida e autocura. Só o roubo de vida e a cura dos companheiros restauram seus PV.',
    'The mist on floor 100 blocks health potions and self-healing. Only life steal and healing from companions restore your HP.'):'';
  const healingReceived=(s,n,source)=>{
    if(healingSealed(s)&&source!=='ally'&&source!=='drain')return 0;
    return Math.round(n*(1+modifier(s,'HealingReceivedPercent'))*recoveryFactor(s.adv));
  };
  const healPlayer=(s,n,source)=>{
    const a=s.adv,before=s.hp;
    s.hp=Math.min(maxHP(a),s.hp+healingReceived(s,n,source));
    if(s.hp>before&&s.village?.party?.length&&grim.rites.buff(a,'S16')){
      a.rites.shared=Math.min(20,(a.rites.shared||0)+Math.ceil((s.hp-before)*.25));
      delete a.rites.buffs.S16;
    }
  };
  const basicProjectiles=new Set(['skill_magic_fire_spark','arcane_projectile','spell_fireball','spell_ice_spike']);
  const wandProfiles={
    weapon_wand_simple:{spell:'arcane_projectile',mana:4,damage:10,charges:20},
    weapon_wand_fire:{spell:'spell_fireball',mana:5,damage:12,charges:15},
    weapon_wand_frost:{spell:'spell_ice_spike',mana:5,damage:10,charges:15}
  };
  function wandFor(s,id,d){
    if(d!==D.spells[id])return null;
    return [s.adv.right,s.adv.left].find(w=>wandProfiles[w]?.spell===id&&s.adv.durability[w]>0)||null;
  }
  const charges=(a,w)=>a.wandCharges?.[w]??wandProfiles[w].charges;
  function channel(s,id,d){
    const w=wandFor(s,id,d);return w&&charges(s.adv,w)>0?w:null;
  }
  function seedRank(a,d){
    const seed=a.confluence;
    if(!seed||!(seed.until>a.clock)||!seed.rank||a.pendingSpell?.seedRank)return 0;
    return (d.discipline===1&&a.variants?.magic==='anya'||d.discipline===2&&a.variants?.magic==='senya')?seed.rank:0;
  }
  const seedOutput=[0,.20,.28,.35],seedCrit=[0,.08,.12,.15];
  function blessed(s,god){return s.adv.blessing?.god===god&&s.adv.blessing.until>s.adv.clock;}
  const regeneration=s=>blessed(s,'Thandra')?1.35:1;
  const guardCost=s=>blessed(s,'Kanthor')?.75:1;
  const dashCost=s=>D.mobilityStamina.dash*(blessed(s,'Merithus')?.8:1);
  const attackEnergy=(s,n)=>blessed(s,'Kaand')?Math.round(n*9)/10:n;
  const skillEnergy=(s,d,n=d.energy||0)=>d.damage?attackEnergy(s,n):n;
  const powerCooldown=(s,cd)=>blessed(s,'Selen')?Math.round(cd*800)/1000:cd;
  const powerCost=(s,n)=>blessed(s,'Selen')&&n?Math.max(1,Math.round(n*.85)):n;
  function powerMana(s,id,d,discount=0){
    const standard=Math.ceil((wandProfiles[channel(s,id,d)]?.mana??d.mana??0)*(1+modifier(s,'MpCostIncreasePercent')));
    const base=standard?Math.max(1,Math.round(standard*(1-training(s.adv,'intelligence')*build.manaSaving))):0;
    const rank=seedRank(s.adv,d);
    const cost=!rank?base:
      d.discipline===1?Math.ceil(base*[100,70,60,50][rank]/100):base+Math.ceil(base*[0,5,8,10][rank]/100);
    return powerCost(s,discount?Math.max(1,cost-discount):cost);
  }
  function commitConfluence(s,d,plan){
    const a=s.adv,rank=a.ranks.magic_capstone_elemental_confluence,variant=a.variants?.magic;
    if(!rank||!['anya','senya'].includes(variant)||!d.discipline)return;
    const seed=a.confluence??={};
    if(plan.seedRank){
      seed.until=0;seed.rank=0;seed.lockout=a.clock+25;
      if(variant==='anya'){
        const duration=[0,1,2,4][plan.seedRank];
        seed.echo={start:a.clock,duration,total:Math.floor(plan.mana*seedOutput[plan.seedRank]),delivered:0};
      }
      return;
    }
    if(seed.lockout>a.clock||seed.until>a.clock||a.pendingSpell?.seedRank)return;
    const spent=Math.max(0,(plan.mana||0)-(d.restore||0));
    if(!spent)return;
    seed.ledger=(seed.ledger||[]).filter(row=>a.clock-row.time<=6);
    if(!seed.ledger.length)seed.maxMana=maxMana(a);
    seed.ledger.push({time:a.clock,mana:spent});
    if(seed.ledger.reduce((sum,row)=>sum+row.mana,0)>=Math.ceil(seed.maxMana*35/100)){
      seed.rank=Math.min(3,rank);seed.until=a.clock+(variant==='anya'?10:8);seed.ledger=[];
    }
  }
  const mark=(s,key)=>globalThis.Marcas?.modifier?.(s,key)||0;
  // Baselines de equipamento de Vaalara, §§25–27. A guarda normal sem escudo absorve 50%.
  const armorProfiles=build.armor;
  const shieldProfiles={
    buckler:{flat:2,block:.12},round:{flat:5,block:.22,move:.03,regen:.03},
    bromecian:{flat:5,block:.22,move:.03,regen:.03},tower:{flat:10,block:.35,move:.10,regen:.10,distance:.10}
  };
  function armorProfile(s){
    const id=s.adv.worn?.armor;if(!id)return {};
    const base=id==='item_shop_armor_leather'?armorProfiles.light:armorProfiles[id.split('_')[2]];
    if(!base)return {};
    const material=id.split('_')[3],bonus=({studded:2,steel:2,arcane:1,mithril:5,bromecian:5,blackstone:7,meteoric:7})[material]||0;
    const factor=protectionFactor(s.adv,id);
    return {...base,flat:Math.round((base.flat+bonus)*payload(id))*reinforced(s.adv,id)*factor,resist:(base.resist||0)*factor};
  }
  // Como os reforços, a condição defensiva acompanha o modelo, inclusive fora do corpo.
  const protectionFactor=(a,id)=>1-.6*Math.max(0,((a.protectionWear?.[id]||0)-75)/25);
  function integrity(a,id){
    if(!id)return null;
    if(D.weapons[id])return a.durability[id]??null;
    if(!['armor','shield'].includes(wearSlot(id)))return null;
    return 100-(a.protectionWear?.[id]||0);
  }
  function setIntegrity(a,id,n){
    const value=Math.max(0,Math.min(durabilityMax(a,id),n));
    if(D.weapons[id])a.durability[id]=value;
    else if(value===100){if(a.protectionWear)delete a.protectionWear[id];}
    else (a.protectionWear??={})[id]=100-value;
  }
  function wearProtection(s,id,amount){
    const a=s.adv;
    if(!id||a.festivalMatch||amount<=0)return;
    const wear=amount*(blessed(s,'Thoren')?.5:1)/(1+.06*upgrade(a,id).rank);
    setIntegrity(a,id,Math.round((integrity(a,id)-wear)*100)/100);
  }
  function wearWeapon(s,id,amount=1){
    const a=s.adv;
    if(!usable(a,id))return;
    const cost=amount*(blessed(s,'Thoren')?.5:1)*(1-modifier(s,'ToolDurabilityPercent'))*(1-mark(s,'DurabilityLossReductionPercent'));
    setIntegrity(a,id,Math.round((a.durability[id]-Math.max(0,cost))*1e6)/1e6);
  }
  function wearStrike(s,offhandOnly=false,basic=false){
    const a=s.adv;
    if(grim.rites.buff(a,'O01')){delete a.rites.buffs.O01;return}
    if(offhandOnly&&!paired(a)){wearWeapon(s,a.left);return;}
    if(!weapon(s).two&&!D.weapons[a.left]?.two)wearWeapon(s,a.left,.5);
    // Arcos também consomem flechas. Cajados têm alto volume de ataques entre magias.
    // A última unidade continua pagando um golpe íntegro, sem uma sobra artificial.
    const discounted=basic&&a.durability[a.right]>1;
    const rate=discounted&&/^weapon_bow_/.test(a.right)?.8:discounted&&/^weapon_staff_/.test(a.right)?.75:1;
    wearWeapon(s,a.right,rate);
  }
  function equipmentWarning(a){
    if(!a||a.dead)return '';
    const weak=[];
    for(const id of [a.right,a.left,a.worn?.armor,a.worn?.shield]){
      if(!id)continue;
      const pct=Math.ceil(100*integrity(a,id)/durabilityMax(a,id));
      if(pct<=25)weak.push([pct,id]);
    }
    if(!weak.length)return '';
    const [pct,id]=weak.sort((l,r)=>l[0]-r[0])[0];
    return (pct<=10?trainText('Crítico','Critical'):trainText('Reparar','Repair'))+' · '+(D.weapons[id]?weaponName(id):itemName(id))+' '+pct+'%'+(weak.length>1?' +'+(weak.length-1):'');
  }
  function atSmith(s){
    const shop=s.village?.shop,merchant=globalThis.AldeiaDados?.shops[shop]?.npc;
    return ['npc_brumdar','npc_shop_weapons_armor'].includes(merchant)&&globalThis.Aldeia?.shopLocal(s,shop)&&globalThis.RotinasCidade?.open(s,merchant);
  }
  function repairPrice(s,id){
    const condition=integrity(s.adv,id)/durabilityMax(s.adv,id);
    const base=globalThis.AldeiaDados?.items[D.weapons[id]?'item_'+id:id]?.value||35;
    return Math.max(1,Math.ceil(base*.25*(1-condition)*(s.village?.flags?.repairDiscount ? .70 : 1)));
  }
  function saleArms(s){
    return entries(D.weapons).filter(([id,w])=>!w.proposed&&!Object.hasOwn(s.adv.durability,id)&&
      (/_(?:basic|wood|copper|iron|steel|apprentice|oak|shovel|simple)$/.test(id)||
       id==='weapon_sword_silver'&&globalThis.AldeiaDados.shops[s.village?.shop]?.npc==='npc_brumdar'&&s.village?.chainLog?.sq_brumdar_3?.done));
  }
  function armPrice(s,id){
    return Math.max(1,Math.round((globalThis.AldeiaDados.items['item_'+id]?.value||35)*(1-modifier(s,'ShopBuyReductionPercent'))));
  }
  function shieldProfile(s){
    const id=s.adv.worn?.shield,base=shieldProfiles[id?.split('_')[2]];
    if(!base)return {};
    const factor=protectionFactor(s.adv,id);
    return factor===1?base:{...base,flat:base.flat*factor,block:base.block*factor};
  }
  const defense=s=>(blessed(s,'Kanthor')?1.25:1)*((armorProfile(s).flat||0)+(shieldProfile(s).flat||0)+(s.adv.worn?.shield&&usable(s.adv,s.adv.right)&&/weapon_(sword|dagger|spear|axe|hammer)_/.test(s.adv.right)?s.adv.ranks.melee_guarded_stance||0:0));
  const weightFactor=(s,key)=>1-((armorProfile(s)[key]||0)+(shieldProfile(s)[key]||0));
  const vigorRegenFactor=s=>regeneration(s)*(s.adv.draughtUntil>s.adv.clock?1.5:1)*(s.village?.restedUntilSleep?1.10:1)*weightFactor(s,'regen')*(1+training(s.adv,'breath')*build.staminaRegen)*(1+.15*cloak(s.adv,5)+.05*defensivePieces(s.adv,'swift'));
  const vigorRegen=s=>D.caveStaminaRate*vigorRegenFactor(s);
  // Bônus linear até metade da reserva. Integrar a curva para não depender do FPS.
  function recoverVigor(s,seconds){
    const cap=maxEnergy(s.adv),base=vigorRegen(s);
    const {threshold,extraPerSecond}=D.lowStamina,limit=cap*threshold;
    if(seconds>0&&s.energy<limit&&!s.adv.festivalMatch){
      // A reserva só ajuda abaixo de meio vigor e cresce gradualmente até o Ancião.
      const {deepBonus,fromFloor,reliefFloors,reliefRate}=D.lowStamina;
      let bonus=0;
      if(s.scene==='cave'){
        const floor=s.adv.floor;
        bonus=deepBonus*num((floor-fromFloor)/(100-fromFloor),0,1);
        if(reliefFloors.includes(floor))bonus+=reliefRate;
      }
      const k=(extraPerSecond+bonus)*regeneration(s)*(1+.30*training(s.adv,'breath'))/limit,rate=base+k*(limit-s.energy);
      const accelerated=Math.min(seconds,Math.log(rate/base)/k);
      s.energy+=rate*(-Math.expm1(-k*accelerated))/k;
      seconds-=accelerated;
    }
    s.energy=Math.min(cap,s.energy+seconds*base);
  }
  function surfaceVigorRegen(s){
    const rules=D.surfaceStamina,hunger=Math.floor(s.hunger??100);
    if(hunger<=0)return rules.emptyRate;
    const hungerFactor=hunger>=rules.adequateHunger?1:hunger>=rules.warningHunger?rules.warningFactor:rules.criticalFactor;
    return rules.baseRate*hungerFactor*vigorRegenFactor(s);
  }
  const manaRegen=a=>D.baseManaRegen*(1+training(a,'willpower')*build.manaRegen+.08*(a.ranks.magic_quick_channel||0)+.15*cloak(a,6));
  const dodgeRecovery=(s,points=invested(s.adv,'dexterity'))=>Math.max(build.minDodge,curve(points,2)*(1+(armorProfile(s).dodge||0))*(1-.12*cloak(s.adv,2)));
  function dodgeDistance(s){
    const a=s.adv,base=54*weightFactor(s,'distance');
    let factor=crisisRank(s)?1.4:1;
    if(s.scene==='cave'&&a.kiteUntil>a.clock&&usable(a,a.right)&&D.weapons[a.right].type===4){
      const foe=target(s);
      if(foe?.markedUntil>a.clock&&sight(s,s,foe)){
        const axis=direction(s),dx=(foe.x-s.x)*caveWidth,dy=(foe.y-s.y)*caveHeight;
        // A diagonal mais próxima do passo lateral pode apontar até 22,5° para a presa.
        if(axis.x*dx+axis.y*dy<=Math.sin(Math.PI/8)*Math.hypot(dx,dy)+1e-8)
          factor=Math.max(factor,build.archery.stepFactor);
      }
    }
    return base*factor;
  }
  function blockFactor(s){
    const a=s.adv,shield=(shieldProfile(s).block||0)*reinforced(a,a.worn?.shield);
    const stability=.045*grim.rank(a,'C07')+modifier(s,'BlockStabilityPercent')+mark(s,'BlockStabilityPercent')+.10*defensivePieces(a,'echo')+.15*cloak(a,7);
    return (.5-shield)*Math.max(0,1-stability);
  }
  function speed(s){
    const a=s.adv;if(!a)return 1;
    if(a.rootUntil>a.clock)return 0;
    let scale=(blessed(s,'Merithus')?1.2:1)*(1-modifier(s,'MoveSpeedReductionPercent'))*weightFactor(s,'move')*(1+curve(invested(a,'dexterity'),3));
    if(globalThis.Mochila?.pendingUse?.(s))scale*=.45;
    if(s.scene!=='cave')scale*=build.surfaceSpeed*(1+.10*cloak(a,4));
    if(s.scene==='cave'&&a.attackStepUntil>a.clock){
      const type=D.weapons[a.right]?.type,m=D.mobilityStamina;
      scale*=type===4?m.bowStep:type===5?m.staffStep:m.meleeStep;
    }
    if(s.scene==='cave'&&guardActive(s))scale*=.45;
    if(a.staggerUntil>a.clock)scale*=.4;
    if(a.kiteUntil>a.clock&&movingAway(s))scale*=1+.04*(a.ranks.ranged_kiting_steps||0);
    if(retreating(s))scale*=1.12;
    if(a.confusedUntil>a.clock)scale*=.65;
    if(a.chillUntil>a.clock)scale*=.70+.045*(a.ranks.survival_safe_step||0);
    if(s.scene==='cave'&&reactions.active(a,'haste'))scale*=D.spells.spell_haste.speed;
    return scale;
  }
  function gearResistance(a,element){
    const key=/ice|frost|chill|freeze/.test(element)?'frost':/fire|burn/.test(element)?'fire':
      /toxic|poison|venom/.test(element)?'venom':/shock|lightning|storm/.test(element)?'storm':null;
    const mantle={fire:0,frost:1,venom:3}[key];
    const affinity=key ? .10*defensivePieces(a,key) : 0;
    const protection=mantle!=null ? .20*cloak(a,mantle) : 0;
    return Math.min(.60,.10*pendant(a,'aurora')+affinity+protection);
  }
  function elementalHitFactor(s,element){
    const a=s.adv,ice=/ice|frost|chill/.test(element);
    let factor=1-[0,.20,.25,.30][crisisRank(s)];
    if(ice)factor*=1-(a.meals?.cold?.value||0);
    if((ice&&a.iceResistUntil>a.clock)||(/fire|burn/.test(element)&&a.fireResistUntil>a.clock))factor*=.5;
    if(a.wardHits>0&&a.wardUntil>a.clock)factor*=.5;
    return factor*(1-gearResistance(a,element))*(1-training(a,'willpower')*build.elemental);
  }
  const rootSeconds={enemy_blackroot_sprout:1.5,enemy_corrupted_vine_horror:1.5,enemy_kobold_trapmaster:1.5,enemy_lake_lurker:.5,enemy_abyssal_lurker:1,enemy_undead_shambler:.5};
  const rootedMessage='Raízes prendem seus pés';
  function hostileStatus(s,status,creature) {
    if(!status)return;
    if(/stun|stagger/.test(status)){
      if(s.adv.stableUntil>s.adv.clock)return;
      s.adv.chargingSkill=null;
      const stunReduction=status.includes('stun')?[0,.12,.16,.20][rhythmRank(s.adv,'kanthor')]:0;
      const seconds=creature==='enemy_drow_shadow_warden'?.5:.35;
      s.adv.staggerUntil=s.adv.clock+seconds*(1-.20*training(s.adv,'breath'))*(1-modifier(s,'PostureTakenReductionPercent'))*(1-stunReduction);return;
    }
    const a=s.adv,recovery=Math.max(.3,1-.12*(a.ranks.survival_status_recovery||0));
    if(status.includes('root')){
      if(a.stableUntil>a.clock||modifier(s,'RootImmuneChillResist')||a.rootRearmAt>a.clock)return;
      a.rootUntil=a.clock+(rootSeconds[creature]||2)*recovery;
      // Uma preparação completa de reação entre dois agarrões do bando.
      a.rootRearmAt=a.rootUntil+.6;
    }else if(/chill|slow|freeze/.test(status)){
      const ringFactor=status.includes('chill')?1-.5*modifier(s,'RootImmuneChillResist'):1;
      a.chillUntil=a.clock+3*recovery*(1-(a.meals?.cold?.value||0))*(a.iceResistUntil>a.clock?.5:1)*ringFactor*(1-gearResistance(a,'frost'));
    }else if(/burn|fire|poison|toxic|bleed/.test(status)){
      if(status.includes('bleed')&&grim.rites.buff(a,'S05'))return;
      if(a.antidoteUntil>a.clock&&/poison|toxic/.test(status)){
        if(grim.rites.buff(a,'S13')){s.energy=Math.min(maxEnergy(a),s.energy+8);delete a.rites.buffs.S13}
        return;
      }
      const resist=/burn|fire/.test(status)?(a.ranks.survival_heat_temper||0)+modifier(s,'FireHeatResistFlat'):(a.ranks.survival_toxic_sense||0);
      const duration=(creature==='enemy_ember_scorpion'&&status==='status_burn'?3:4)*(status.includes('bleed')?1:1-gearResistance(a,status));
      a.dot=tactics.addDot(a.dot,{status,end:a.clock+duration*recovery*(/burn|fire/.test(status)&&a.fireResistUntil>a.clock?.5:1),next:a.clock+1,damage:Math.max(1,3-Math.floor(resist/3))},a.clock);
    }else if(/fear/.test(status))a.fearUntil=Math.max(a.fearUntil||0,a.clock+(creature==='enemy_ninrorin_echo_shade'?2:3)*recovery);
    else if(status==='status_shadow_blind'){
      a.shadowBlindUntil=a.clock+2*recovery;
      a.confusedUntil=Math.max(a.confusedUntil||0,a.shadowBlindUntil);
    }else if(/confus/.test(status))a.confusedUntil=a.clock+(creature==='enemy_abyssal_void_reaver'?2:3)*recovery;
    else if(status==='status_weakness'&&!a.dead)a.weaknessUntil=a.clock+4*recovery;
    else if(status==='status_silence'&&!a.dead)a.silenceUntil=a.clock+2*recovery;
    else if(/corruption/.test(status)){
      s.mana=Math.max(0,s.mana-4);a.corruption=(a.corruption||0)+1;
    }else if(/durability/.test(status)&&a.right){
      a.durability[a.right]=Math.max(0,(a.durability[a.right]||0)-Math.ceil(durabilityMax(a,a.right)*.02)*(blessed(s,'Thoren')?.5:1));
    }
  }
  const bandFor = floor=>Math.max(0,bands.findIndex(([max])=>floor<=max));
  // Uma fronteira por expedição. A galeria anterior pode avançar até dois níveis.
  // O Portão, o Arquivo e os marcos continuam no andar de roteiro.
  function rolledBand(a,depth){
    const canonical=bandFor(depth);
    if(!canonical||canonical>=7)return canonical;
    const end=bands[canonical-1][0];
    if(depth>end+2)return canonical;
    const extension=Math.floor(rng(a.world+'|'+a.run+'|fronteira|'+end)()*3);
    return depth<=end+extension?canonical-1:canonical;
  }
  const currentBand=a=>a.visited[a.run+'-'+a.floor]?.biomeBand??bandFor(a.floor);
  const retiredNodes=new Set(['survival_emergency_roll','crafting.mecanismo_campo']);
  const checkedLoadouts=new WeakSet();
  function init(s) {
    if (s.adv){
      const a=s.adv;
      if(!checkedLoadouts.has(a)){
        checkedLoadouts.add(a);
        a.reserveSlots=Array.from({length:4},(_,i)=>{
          const key=a.reserveSlots?.[i];
          return key&&D.skills[key]&&!a.slots.includes(key)&&a.reserveSlots.indexOf(key)===i?key:null;
        });
        if(!Number.isFinite(a.awakeHours)||a.awakeHours<0)a.awakeHours=0;
        // Técnicas de entrada: só IDs conhecidos e contadores inteiros sobrevivem ao carregar.
        if(a.entryLearned!=null){
          const known=new Set(grim.entryTechniques.map(e=>e.id)),clean={};
          if(typeof a.entryLearned==='object')for(const [id,how] of Object.entries(a.entryLearned))if(known.has(id)&&(how==='pratica'||how==='mestre'))clean[id]=how;
          a.entryLearned=clean;grim.restoreEntries(a);
        }
        if(a.weaponPractice!=null){
          const clean={};
          if(typeof a.weaponPractice==='object')for(const k of ['light','heavy','ranged']){const n=a.weaponPractice[k];if(Number.isSafeInteger(n)&&n>0)clean[k]=Math.min(120,n);}
          a.weaponPractice=clean;
        }
        a.pick??=1;
        if(!Number.isInteger(a.deepestXpFloor)){
          // No save anterior só os marcos e snapshots comprovam a profundidade atingida.
          const floors=Object.values(a.visited||{}).map(f=>f.depth).filter(Number.isInteger);
          a.deepestXpFloor=Math.max(0,...(a.checkpoints||[]).filter(n=>n>1),...floors);
        }
        if(!guardActive(s))delete a.perfectGuardUntil;
        // Snapshots antigos podem conter um prólogo vivo mesmo após a vitória em outra incursão.
        const lastFloor=a.visited?.[a.run+'-101'];
        if(lastFloor&&(a.fragments.includes('hope')||a.carried.includes('hope')||finalGuardians.some(id=>a.kills[id]))){
          const pending=remainingGuardians(a).find(id=>lastFloor.enemies.some(e=>e.type===id&&e.hp>0));
          for(const old of lastFloor.enemies)if(old.hp>0&&finalGuardians.includes(old.type))old.sealed=old.type!==pending;
        }
        if(a.pendingBolt){
          a.pendingSpell={...a.pendingBolt,scene:'cave',house:s.house,castPower:a.pendingBolt.power};
          delete a.pendingBolt;
        }
        for(const id of retiredNodes){if(a.ranks[id]){a.points+=a.ranks[id];delete a.ranks[id];}}
        if(a.ranks.crafting_pack_order>1&&!a.grimPack){a.points+=a.ranks.crafting_pack_order-1;a.ranks.crafting_pack_order=1;}
        if(retiredNodes.has(a.selected))a.selected=null;
        a.slots=a.slots.map(id=>id==='skill_survival_emergency_roll'||id==='skill_crafting_mecanismo_campo'?null:id);
        if(['buy','sell'].includes(a.variants?.crafting)){a.tradeFocus||=a.variants.crafting;delete a.variants.crafting;}
        if(a.left&&(a.left===a.right||D.weapons[a.right]?.two||D.weapons[a.left]?.two))a.left=null;
        if(a.worn?.shield&&(a.left||D.weapons[a.right]?.two))stowWorn(s,'shield');
        reconcileSpell(a);
      }
      return;
    }
    s.adv = {world:Math.floor(Math.random()*2147483647),run:1,floor:1,visited:{},checkpoints:[1],clock:0,awakeHours:0,
      target:null,dead:false,corpse:null,barrier:0,grace:0,guard:0,effect:null,seen:{},kills:{},deepestXpFloor:0,
      right:'weapon_sword_iron',left:null,durability:{weapon_sword_iron:100,weapon_staff_apprentice:100},
      pick:1,points:0,awarded:Math.floor(s.level/2),ranks:{},slots:[null,null,null,null],reserveSlots:[null,null,null,null],tree:'melee',selected:null,
      spell:'arcane_projectile',grimoire:['arcane_projectile','spell_minor_heal'],cooldowns:{},fragments:[],carried:[],
      gate:false,ending:null,confirm:null,chapter:1,respecs:0,waterDay:0,chosenBestiary:null,treeMode:'tree',filter:'known'};
    checkedLoadouts.add(s.adv);
  }
  function seedHash(seed){
    let h=2166136261;
    for(const c of seed)h=Math.imul(h^c.charCodeAt(0),16777619);
    return h;
  }
  function rng(seed) {
    let h=seedHash(seed);
    return ()=>{h=(Math.imul(1664525,h)+1013904223)>>>0;return h/4294967296;};
  }
  const eliteAffixes=['Frenzied','Armored','Vampiric','Volatile','Warded'];
  const eliteNames={Frenzied:'Frenético',Armored:'Blindado',Vampiric:'Vampírico',Volatile:'Volátil',Warded:'Protegido'};
  const voidAssassin='enemy_veilkin_voidassassin',voidBlink='action_veilkin_voidassassin_special';
  const eliteBlastRadius=2.2*caveTilePixels;
  function rollElite(e,world,run,slot){
    if(e.level<6)return;
    const hash=seedHash([world,run,e.level,slot,e.type,'elite'].join('|'));
    const roll=hash===-2147483648?0:hash>>>0;
    if(roll%10000>=800)return;
    e.eliteAffix=eliteAffixes[Math.floor(roll/10000)%eliteAffixes.length];
    e.hp=e.maxHp=Math.round(e.maxHp*1.25);
  }
  function creatureName(e){
    const name=D.enemies[e.type].name;
    return e.eliteAffix?eliteNames[e.eliteAffix]+' · '+name:name;
  }
  function eliteDefense(e){
    const base=(D.enemies[e.type].defense||0)+tactics.armor(e);
    return e.eliteAffix?Math.round(Math.round(base*1.25)*(e.eliteAffix==='Armored'?1.5:1)):base;
  }
  function resistStatus(s,e){
    if(e.eliteAffix!=='Warded'||e.wardSpent)return false;
    e.wardSpent=true;
    visual(s,'deflect',e,e,{art:'status_ward',element:'arcane',creature:e.type});
    return true;
  }
  function lifeSteal(e,damage,moveFraction=0){
    if(!e||e.hp<=0||damage<=0)return;
    const amount=(e.eliteAffix==='Vampiric'?Math.round(damage*.25):0)+Math.round(damage*moveFraction);
    if(amount)e.hp=Math.min(e.maxHp,e.hp+amount);
  }
  const deathMoves={
    enemy_ember_tick:'action_ember_tick_death_pop',
    enemy_blackstone_thrall:'blackstoneBurst',
    enemy_spore_crawler:'sporeCrawlerPop'
  };
  const blackstoneBurst={...D.enemyActions.action_blackstone_thrall_special,kind:3,element:'arcane',windup:.85,aoe:1.5,statusChance:1};
  const sporeCrawlerPop={name:'Estouro Póstumo',kind:3,element:'poison',windup:.7,aoe:1,statuses:['status_poison']};
  function deathMove(art){
    return art==='blackstoneBurst'?blackstoneBurst:art==='sporeCrawlerPop'?sporeCrawlerPop:D.enemyActions[art];
  }
  function armDeathBlasts(s,f,e){
    const art=deathMoves[e.type];
    if(art){
      const move=deathMove(art);
      (f.blasts||=[]).push({art,id:e.id,creature:e.type,x:e.x,y:e.y,remaining:move.windup,duration:move.windup,
        radiusPx:move.aoe*caveTilePixels,damage:e.type==='enemy_spore_crawler'?Math.ceil(maxHP(s.adv)*.10):Math.ceil(enemyDamage(e,move.damage)*.65*(1+.1*(e.phase||1)))});
    }
    if(e.eliteAffix!=='Volatile')return;
    (f.blasts||=[]).push({id:e.id,x:e.x,y:e.y,remaining:.8,
      damage:Math.min(Math.round(maxHP(s.adv)*.25),3*(D.enemies[e.type].damage||1))});
  }
  function volatileBlasts(s,f,dt){
    if(!f.blasts?.length)return;
    for(const blast of f.blasts){
      blast.remaining-=dt;
      if(blast.remaining>1e-8||s.adv.dead)continue;
      if(blast.kind==='meteor'){
        const art={art:'starfallShard',element:'arcane',form:9,radiusPx:blast.radiusPx,creature:blast.creature};
        visual(s,'release',blast,blast,art);
        for(const m of exposedFamiliars(s)){
          if(dist(blast,m)*1280<=blast.radiusPx&&sight(s,blast,m))grim.rites.harmFamiliar(s,grimApi,m,blast.damage,blast,art);
        }
        if(dist(blast,s)*1280<=blast.radiusPx&&sight(s,blast,s)){
          const damage=suffer(s,blast.damage,blast.element,blast,art);
          visual(s,damage?'impact':'deflect',blast,s,{...art,amount:damage});
        }
        continue;
      }
      if(blast.art&&deathMove(blast.art)){
        const move=deathMove(blast.art),art={art:blast.art,element:move.element,form:move.kind,radiusPx:blast.radiusPx,creature:blast.creature};
        visual(s,'release',blast,blast,art);
        if(dist(blast,s)*1280<=blast.radiusPx&&(blast.art!=='blackstoneBurst'||sight(s,blast,s))){
          const damage=suffer(s,blast.damage,move.element,blast,art);
          visual(s,damage?'impact':'deflect',blast,s,{...art,amount:damage});
          if(damage&&move.statuses?.length&&rng(s.adv.world+'|'+blast.id+'|'+blast.art)()<(move.statusChance??1))
            for(const status of move.statuses)hostileStatus(s,status,blast.creature);
        }
        continue;
      }
      visual(s,'release',blast,blast,{art:'elite_volatile',element:'fire',form:3,radiusPx:eliteBlastRadius});
      if(dist(blast,s)*1280<=eliteBlastRadius&&sight(s,blast,s))suffer(s,blast.damage,'physical',blast);
    }
    f.blasts=f.blasts.filter(blast=>blast.remaining>1e-8);
    if(!f.blasts.length)delete f.blasts;
  }
  function segmentDistance(point,line){
    const ax=line.x*caveWidth,ay=line.y*caveHeight,bx=line.tx*caveWidth,by=line.ty*caveHeight;
    const px=point.x*caveWidth,py=point.y*caveHeight,dx=bx-ax,dy=by-ay,len=dx*dx+dy*dy;
    const t=len?num(((px-ax)*dx+(py-ay)*dy)/len,0,1):0;
    return Math.hypot(px-(ax+dx*t),py-(ay+dy*t));
  }
  function hostileFloorEffects(s,f){
    const a=s.adv;
    for(const e of f.enemies){
      if(e.hp<=0||!(e.gravityPullUntil>a.clock)||a.clock<(e.gravityPullNext||0)||a.grace>a.clock)continue;
      e.gravityPullNext=a.clock+.1;
      const dx=(e.x-s.x)*caveWidth,dy=(e.y-s.y)*caveHeight,gap=Math.hypot(dx,dy);
      if(!gap||gap>4*caveTilePixels)continue;
      const step=Math.min(gap,28*a.step),x=s.x+dx*step/gap/caveWidth,y=s.y+dy*step/gap/caveHeight;
      moveOnFloor(s,s,x,y);
    }
    if(!f.hazards?.length)return;
    for(const hazard of f.hazards){
      if(hazard.end<a.clock||hazard.next>a.clock)continue;
      hazard.next=a.clock+1;
      if(segmentDistance(s,hazard)>hazard.width+8||!sight(s,hazard,s))continue;
      const damage=suffer(s,hazard.damage,hazard.element,hazard);
      if(damage&&hazard.status)hostileStatus(s,hazard.status,hazard.art);
      visual(s,damage?'impact':'deflect',hazard,s,{art:hazard.art,element:hazard.element,amount:damage});
    }
    f.hazards=f.hazards.filter(hazard=>hazard.end>=a.clock);
    if(!f.hazards.length)delete f.hazards;
  }
  const guardianHpShare={boss_vel_karaum:.15,boss_cindrathel:.20,boss_archivist_of_silence:.11,boss_ithryndor:.085};
  // O orçamento dos minichefes independe da vida dos chefes de marco.
  const miniBudget=level=>49+(level-10)*(830-49)/90;
  const milestoneHealth=level=>build.bossHp.first+(level-10)*(build.bossHp.elder-build.bossHp.first)/90;
  function makeEnemy(type,id,x,y,level,boss=false) {
    const d=D.enemies[type];
    // Um golpe leve inicial deve permitir que o restante da ninhada reaja.
    const legacyBossBase=Math.max(12,Math.sqrt(d.hp||60)*3);
    // Os guardiões finais precisam de tempo para executar seus padrões autorados.
    const elder=boss&&type==='enemy_draconic_elder'&&level===100;
    const authoredFraction=elder?.12:guardianHpShare[type]||0;
    const commonBase=12+Math.sqrt(d.hp||60)*2;
    // A vida de ficha já contém a especialização da espécie. A compressão dos comuns
    // apagava a diferença entre o campeão de 260 PV e os membros comuns da escolta.
    const speciesBase=d.elite?Math.max(commonBase,d.hp||0):commonBase;
    const base=boss?Math.max(legacyBossBase,(d.hp||0)*authoredFraction):speciesBase;
    // Aplica-se só ao gerar um guardião. Um andar revisitado mantém os PV do snapshot.
    const gateHealth=boss&&level>=10&&level<=100?milestoneHealth(level):0;
    const factor=boss&&level===101?build.bossHp.finalFactor*(finalGuardians.includes(type)?D.sourceBalance.hp:1):1;
    let hp=Math.round(factor*Math.max(gateHealth,base+(boss?(level-1)*.50:tactics.vitality(level))));
    if(d.mini&&!boss){
      // O desafio intermediário usa a ficha da espécie até o orçamento do marco anterior.
      // A dupla divide esse orçamento, pois os dois combatentes chegam juntos.
      const previousGate=Math.max(10,Math.floor((level-1)/10)*10);
      const cap=miniBudget(previousGate)/(type==='enemy_gravelborn_twins'?2:1);
      hp=Math.round(Math.min((d.hp||commonBase)+tactics.vitality(level),cap));
    }
    if(boss||d.mini){
      const balance=boss?D.guardianBalance.boss:D.guardianBalance.mini;
      hp=Math.round(Math.round(hp*balance.hp)*balance.extra);
    }
    return {id,type,level,x,y,hp,maxHp:hp,boss,phase:1,next:0,burn:0,slow:0,dead:false,...(elder?{elderPhase:1}:{})};
  }
  function enemyDamage(e,base,bonus=tactics.power(e)){
    // Snapshots anteriores conservam seu perfil de combate original.
    if(!e.level)return base;
    const scaled=((e.boss?base:num(base,2,20))+bonus)*(e.packPower??1)*(e.schoolPressure??1);
    return e.eliteAffix?Math.round(scaled*1.25):scaled;
  }
  const checkedSoulVessels=new WeakSet();
  function bindSoulVessels(f){
    if(checkedSoulVessels.has(f))return f;
    checkedSoulVessels.add(f);
    for(const e of f.enemies){
      if(e.type!=='enemy_undead_lich_acolyte'||!e.hp||e.soulVessel!==undefined)continue;
      e.soulVessel=null;
      for(const radius of [96,64,40])for(let i=0;i<8&&!e.soulVessel;i++){
        const angle=(i+e.id.length)*Math.PI/4,p={x:e.x+radius*Math.cos(angle)/caveWidth,y:e.y+radius*Math.sin(angle)/caveHeight};
        const mine=f.terrain?.mine;
        if(!caveFloor.clear(p.x,p.y,f.nodes)||mine&&!encontros.visible(mine,e,p))continue;
        if((f.sites||[]).some(o=>dist(p,o)*1280<32))continue;
        e.soulVessel={...p,id:e.id+'-phylactery',kind:'breakable',hp:1,maxHp:1,lichOwner:e.id};
      }
    }
    return f;
  }
  // Apenas uma previsão por partida. A visita e seus efeitos continuam em floorState.
  const pendingFloors=new WeakMap();
  function acceptPreview(a,world,run,floor){
    const key=run+'-'+floor.depth;
    if(a.world!==world||a.run!==run||a.visited[key]||floor.depth===101||a.festivalMatch)return false;
    // O clone recebido do worker precisa voltar aos índices de colisão locais.
    caveFloor.attachSites(floor,key,null);
    pendingFloors.set(a,{world,key,floor});
    return true;
  }
  function previewFloor(s,depth){
    const a=s.adv;
    if(!a||a.festivalMatch||depth<1||depth>101||!Number.isInteger(depth))return;
    const key=a.run+'-'+depth;
    if(a.visited[key])return a.visited[key];
    if(depth===101)return; // O guardião espelha a ficha no instante da entrada.
    let next=pendingFloors.get(a);
    if(!next||next.world!==a.world||next.key!==key){
      next={world:a.world,key,floor:buildFloor(s,depth,key)};
      pendingFloors.set(a,next);
    }
    return next.floor;
  }
  const discoveries=(globalThis.Descobertas||require('./descobertas.js')).create({
    A:(...args)=>A(...args),dist,sight,neutral,add,healPlayer,maxHP,maxMana,maxEnergy,makeEnemy,suffer,hostileStatus,
    grid:caveFloor,grim,provenance,durabilityMax,rng,itemName:(id)=>itemName(id),foundGold:(...args)=>foundGold(...args),minedCount:(...args)=>minedCount(...args),
    damage:(s,e,n,status,p)=>hit(s,e,n,status,false,'environment',p,0,null,false)
  });
  function floorState(s) {
    const a=s.adv, depth=a.floor, key=a.run+'-'+depth;
    if(a.festivalMatch)return caveFloor.attachSites(a.festivalMatch.arena,'festival',s);
    if(a.visited[key]){
      const f=caveFloor.attachSites(a.visited[key],key,s);
      if(depth===101){
        const final=f.enemies.find(e=>e.type==='boss_ithryndor'&&e.hp>0&&!e.arenaPlaced);
        if(final){
          const reachable=caveFloor.arenaPoint(f,final);
          if(reachable){
            const steps=Math.max(1,Math.ceil(Math.hypot((reachable.x-final.x)*caveWidth,(reachable.y-final.y)*caveHeight)/6));
            for(let i=0;i<=steps;i++){
              const t=i/steps;
              if(!caveFloor.clear(final.x+(reachable.x-final.x)*t,final.y+(reachable.y-final.y)*t,f.nodes)){
                Object.assign(final,reachable);break;
              }
            }
          }
          final.arenaPlaced=true;
        }
      }
      return bindSoulVessels(f);
    }
    const fresh=previewFloor(s,depth)||buildFloor(s,depth,key);
    pendingFloors.delete(a);
    return a.visited[key]=bindSoulVessels(fresh);
  }
  function buildFloor(s,depth,key,biomeBand=rolledBand(s.adv,depth)){
    const a=s.adv;
    const random=rng(a.world+'|'+a.run+'|'+depth);
    const band=Math.min(7,biomeBand+1);
    const all=entries(D.enemies);
    let pool=all.filter(([,d])=>!d.boss&&!d.mini&&d.band===band&&depth>=(d.min||1)&&depth<=(d.max||101));
    if(!pool.length) pool=all.filter(([,d])=>!d.boss&&!d.mini&&d.band===band);
    // Preserva a sequência usada pela planta e pelos veios. O gerador anterior
    // sorteava uma espécie por criatura e duas coordenadas para todas após a primeira.
    const oldCount=16+Math.floor(random()*17),enemies=[];
    for(let i=0;i<oldCount+2*(oldCount-1);i++)random();
    let boss=all.find(([,d])=>d.boss&&d.min===depth&&depth<101)?.[0];
    if(depth===101) boss=null;
    else if(depth===40)boss='enemy_glacier_maw';
    else if(!boss&&(depth===15||milestones[depth])) boss='enemy_meteor_ooze_king';
    if(boss && D.enemies[boss]) enemies.unshift(makeEnemy(boss,key+'-boss',.60,.48,depth,true));
    if(depth===101){
      for(const [i,type] of remainingGuardians(a).entries()){
        const index=finalGuardians.indexOf(type),id=index===0?key+'-boss':key+'-guardian'+(index-1);
        const next=makeEnemy(type,id,.6,.48,depth,true);
        next.sealed=i>0;
        if(!next.sealed&&type==='boss_cindrathel')mirrorBuild(s,next);
        enemies.push(next);
      }
    }
    const ores=entries(D.ores).filter(([id])=>id.endsWith('_b'+(band-1)));
    const nodes=Array.from({length:4+band+Math.floor(random()*4)},(_,i)=>{
      const [type,d]=ores[Math.floor(random()*ores.length)];
      return {id:key+'-n'+i,type,x:.16+.68*random(),y:.18+.60*random(),remaining:d.hits};
    });
    if(depth>=56&&depth<=70){
      // Um veio raro nas Ruínas. O sorteio separado preserva terreno, encontros e os demais veios.
      const index=Math.floor(rng(a.world+'|'+key+'|mithril')()*nodes.length);
      const type='resnode_ore_mithril_b5';
      Object.assign(nodes[index],{type,remaining:D.ores[type].hits});
    }
    for(const p of caveFloor.orePositions(nodes)){p.node.x=p.x;p.node.y=p.y;}
    for(const e of enemies)if(!caveFloor.clear(e.x,e.y,nodes))caveFloor.move(e,e.x,e.y,nodes);
    // A sequência histórica acima conserva a planta e os veios da mesma semente.
    const layout=Math.floor(random()*1e8);
    const ativos=enemies.filter(e=>e.boss&&!e.sealed),selados=enemies.filter(e=>e.sealed);
    function definirElenco(quantidade){
      const sorteio=rng(a.world+'|'+key+'|bandos');
      const especies=pool.map(([tipo])=>tipo);
      const comuns=[];
      // Cada minichefe tem um andar sorteado na faixa por expedição. O gate
      // glacial já ocupa o 40; reservar o restante da faixa para o encontro errante.
      for(const [type,d] of all.filter(([,d])=>d.mini)){
        const max=type==='enemy_glacier_maw'?39:d.max;
        const chosen=d.min+Math.floor(rng(a.world+'|'+a.run+'|'+type)()*(max-d.min+1));
        if(depth!==chosen||type===boss)continue;
        const count=type==='enemy_gravelborn_twins'?2:1;
        for(let i=0;i<count;i++){
          const e=makeEnemy(type,key+'-'+type+i,.5,.6,depth);
          if(count>1)e.pack=key+'-twins';
          comuns.push(e);
          if(type==='enemy_goblin_warchief'){
            e.pack=key+'-guarda-goblin';
            const guarda=['enemy_goblin_shredder','enemy_goblin_grashnaar_scavenger','enemy_goblin_urudakh_trapper','enemy_goblin_shredder','enemy_goblin_grashnaar_scavenger','enemy_goblin_shaman'];
            for(const [index,species] of guarda.entries()){
              const member=makeEnemy(species,e.id+'-guarda-'+index,.5,.6,depth);
              member.pack=e.pack;comuns.push(member);
            }
          }
        }
      }
      const especiais=comuns.length;
      const grupos=encontros.broods(quantidade-especiais,especies,D.enemies,sorteio);
      for(const {members,size} of grupos){
        const pack=key+'-b'+comuns.length;
        for(let i=0;i<size;i++){
          const e=makeEnemy(members[i],key+'-e'+comuns.length,.5,.6,depth);
          const balance=D.commonPacks;
          e.hp=e.maxHp=Math.round(e.maxHp*(depth<=balance.earlyEnd?balance.earlyHp:balance.hp));
          rollElite(e,a.world,a.run,comuns.length);
          const bonus=pressure.factors(e,depth);
          if(bonus.hp>1)e.hp=e.maxHp=Math.round(e.maxHp*bonus.hp);
          if(bonus.damage>1)e.schoolPressure=bonus.damage;
          if(size>1){
            e.pack=pack;
            if(depth>balance.earlyEnd)e.packPower=balance.power;
          }
          comuns.push(e);
        }
      }
      return [...ativos,...comuns.slice(0,Math.max(especiais,quantidade)),...selados];
    }
    const fresh=caveFloor.attachSites({depth,biomeBand,enemies,nodes,chest:false,trap:true,layout},key,null,true,definirElenco);
    fresh.merchant=caveMerchant.firstVisit(a,fresh,caveFloor);
    schoolTraps.install(fresh,a,makeEnemy);
    fresh.discoveries=caveFloor.placeDiscoveries(fresh,a.world+'|'+key);
    return fresh;
  }
  const creatureScale=globalThis.EscalaCriaturas||require('./escala-criaturas.js');
  const radiusFor=e=>Math.min(23,Math.max(11,creatureScale.altura(e.type)*.34));
  // Uma colisão por aproximação do grupo. A folga de saída evita pulsos na borda.
  const bodyContacts=new WeakMap();
  function touchDamage(s,active){
    const a=s.adv;
    const contacts=caveFloor.contatos(s);
    if(a.festivalMatch||ritualHere(s))return;
    const state=bodyContacts.get(a);
    if(state.inside)state.inside=active.some(e=>e.hp>0&&!caveFloor.separado(s,e,7));
    if(!contacts||state.inside)return;
    const enemy=active.find(e=>contacts.has(e)&&e.hp>0&&!e.sealed&&!e.illusion&&sight(s,s,e));
    if(!enemy)return;
    state.inside=true;
    if(a.clock<state.ready||a.grace>a.clock||enemy.postureStun>a.clock||
       enemy.recoverUntil>a.clock||enemy.landedUntil>a.clock||enemy.chargeMissUntil>a.clock)return;
    state.ready=a.clock+1.2;
    const outcome={art:'bodyContact',touch:true};
    const [width]=caveFloor.baseDoCorpo(enemy);
    const amount=suffer(s,width>=14?6:width>=12?4:3,'physical',enemy,outcome);
    if(amount)visual(s,'impact',enemy,s,{...outcome,amount,creature:enemy.type,element:'physical'});
  }
  // A folga passiva não empurra. Só o passo bloqueado transfere impulso.
  function shove(s,body,target,dx,dy,x,y,floor){
    const a=s.adv,hero=target===s;
    if(body===s||body.illusion||a.festivalMatch||target.illusion||target.hp<=0||
       target.pushUntil>a.clock||hero&&(a.grace>a.clock||guardActive(s)))return;
    const ux=(target.x-x)*caveWidth,uy=(target.y-y)*caveHeight;
    const gap=Math.hypot(ux,uy);
    if(!gap||(ux*dx*caveWidth+uy*dy*caveHeight)/gap<=0)return;
    // Um passo curto, testado contra o piso e todas as outras bases.
    const before={x:target.x,y:target.y};
    for(let i=1;i<=3;i++){
      const point={type:target.type,boss:target.boss,x:before.x+i*ux/gap/caveWidth,y:before.y+i*uy/gap/caveHeight};
      if(!caveFloor.clear(point.x,point.y,floor.nodes)||!hero&&!caveFloor.separado(point,s)||
         floor.enemies.some(o=>o!==target&&o!==body&&o.hp>0&&!o.sealed&&!caveFloor.separado(point,o)))break;
      target.x=point.x;target.y=point.y;
    }
    if(target.x===before.x&&target.y===before.y)return;
    target.pushUntil=a.clock+.16;
    if(hero){
      if(!(a.pushRecovery>a.clock)){
        const casts=a.grimCasts?.filter(q=>!q.ally&&!q.step&&a.clock<q.start+grim.windMs(grim.catalog[q.id])/1000)||[];
        if(a.pendingSpell||a.charge!=null||a.chargingSkill||casts.length||swings.get(a)?.some(q=>!q.origin)){
          interruptAttack(a);cancelSpell(s);
          if(casts.length){
            a.grimCasts=a.grimCasts.filter(q=>!casts.includes(q));
            for(const ev of effects(s))if(ev.kind==='grim'&&ev.actor==='player'&&casts.some(q=>grim.catalog[q.id].action===ev.art))ev.cancelled=ev.done=true;
          }
          a.pushRecovery=a.clock+1.2;
        }
      }
      stepTrap(s,before);
    }else if(target.pending&&!(target.pushRecovery>a.clock)){
      target.pending=null;target.contactAt=null;delete target.packTurn;
      target.next=Math.max(target.next||0,a.clock+.25);
      target.pushRecovery=a.clock+1.2;
      for(const ev of effects(s))if(ev.kind==='windup'&&ev.actor===target.id)ev.cancelled=ev.done=true;
    }
  }
  function moveOnFloor(s,body,x,y,approach){
    const floor=floorState(s),others=floor.enemies.filter(e=>e!==body&&e.hp>0&&!e.sealed);
    if(body!==s&&s.hp>0)others.push(s);
    // Folga somente ao caminhar, inclusive na patrulha. Permite sair de um aperto
    // sem invalidar o ponto de partida de uma criatura carregada do snapshot.
    const nearby=approach?others.filter(o=>o!==s&&dist(o,body)*1280<100):[];
    const space=nearby.length?(x,y,px,py)=>nearby.every(o=>{
      const gap=((x-o.x)*caveWidth)**2+((y-o.y)*caveHeight)**2;
      return gap>=(radiusFor(body)+radiusFor(o))**2||gap>=((px-o.x)*caveWidth)**2+((py-o.y)*caveHeight)**2;
    }):null;
    caveFloor.move(body,x,y,floor.nodes,others,space,body===s?null:s,
      body===s?null:(target,dx,dy,px,py)=>shove(s,body,target,dx,dy,px,py,floor));
  }
  function dashOnFloor(s,axis,distance){
    const f=floorState(s),enemies=living(s),steps=Math.ceil(distance/2);
    const dx=axis.x*distance/(steps*caveWidth),dy=axis.y*distance/(steps*caveHeight);
    for(let i=0;i<steps;i++){
      const p={x:s.x+dx,y:s.y+dy};
      if(!caveFloor.clear(p.x,p.y,f.nodes))break;
      const body=enemies.find(e=>!caveFloor.separado(p,e));
      if(body){caveFloor.encostar(s,body);break;}
      s.x=p.x;s.y=p.y;
    }
  }
  function escapeAxis(s,axis,distance,nodes,enemies){
    const near=enemies.filter(e=>dist(e,s)*1280<distance+30);
    if(near.length<2)return axis;
    const steps=Math.ceil(distance/2);
    let best=axis,progress=0,blockedByBody=false,travel=0;
    for(const degrees of [0,15,-15,30,-30,45,-45,60,-60,75,-75,90,-90,105,-105]){
      // Na pinça entre parede e chefe, admitir 15° de recuo só sem saída útil.
      if(Math.abs(degrees)>90&&(!blockedByBody||travel>=8))break;
      const angle=degrees*Math.PI/180,c=Math.cos(angle),sn=Math.sin(angle);
      const dir={x:axis.x*c-axis.y*sn,y:axis.x*sn+axis.y*c};
      let free=0,crossed=false;
      for(let i=1;i<=steps;i++){
        const d=i*distance/steps,p={x:s.x+dir.x*d/caveWidth,y:s.y+dir.y*d/caveHeight};
        if(!caveFloor.clear(p.x,p.y,nodes)){
          if(!degrees&&!crossed)return axis;
          break;
        }
        if(near.every(e=>caveFloor.separado(p,e)))free=d;
        else crossed=true;
      }
      if(!degrees)blockedByBody=crossed;
      if(!degrees&&free>=distance*.5)return axis;
      const score=free*(.25+.75*Math.max(0,c));
      if(score>progress){best=degrees?dir:axis;progress=score;travel=free;}
    }
    return best;
  }
  function dodgeOnFloor(s,axis,distance,rolling=false){
    const f=floorState(s),enemies=f.enemies.filter(e=>e.hp>0&&!e.sealed);
    // Só a rolagem atravessa também chefes. Passos de feitiço mantêm o bloqueio.
    const blockers=rolling?[]:enemies.filter(e=>e.boss||D.enemies[e.type]?.mini);
    let breakables=rolling?destructibles(s):null;
    const requested=axis;
    if(rolling)axis=escapeAxis(s,axis,distance,f.nodes,enemies);
    const probe={x:s.x,y:s.y},steps=Math.max(1,Math.ceil(distance/2));
    const dx=axis.x*distance/(steps*caveWidth),dy=axis.y*distance/(steps*caveHeight);
    // A rolagem atravessa corpos, mas só termina em piso livre.
    for(let i=0;i<steps;i++){
      if(breakables?.length){
        const x=probe.x+dx,y=probe.y+dy;
        const box=breakables.find(p=>p.hp&&(((p.x-x)*caveWidth)/25)**2+(((p.y-y)*caveHeight-4)/13)**2<=1&&sight(s,probe,p));
        if(box){
          damageBreakable(s,box,box.hp);
          breakables=null;
        }
      }
      if(axis!==requested){
        // Repetir a diagonal escolhida sem o deslizamento por eixo da caminhada.
        const p={x:probe.x+dx,y:probe.y+dy};
        if(!caveFloor.clear(p.x,p.y,f.nodes))break;
        probe.x=p.x;probe.y=p.y;
      }else caveFloor.move(probe,probe.x+dx,probe.y+dy,f.nodes,blockers);
      if(enemies.every(e=>caveFloor.separado(probe,e))){s.x=probe.x;s.y=probe.y;}
    }
  }
  function living(s) {return floorState(s).enemies.filter(e=>e.hp>0&&!e.sealed);}
  const lunarBonus=[0,.08,.12,.16];
  function lunarEncounterKey(s){
    const a=s.adv,m=a.festivalMatch;return m?m.key+'-'+m.day+'-'+m.stage:a.run+'-'+a.floor;
  }
  function markLunar(s,e){
    const a=s.adv,rank=a.ranks.ranged_capstone_eagle_focus,variant=a.variants?.ranged;
    if(!rank||!variant)return;
    const key=lunarEncounterKey(s);
    if(a.lunarEncounter?.key===key&&a.clock-a.lunarEncounter.lastAggro<8)return;
    const members=living(s).filter(v=>v===e||(!neutral(s,v)&&dist(s,v)<.30&&sight(s,s,v))).map(v=>v.id);
    a.lunarEncounter={key,members,target:e.id,variant,rank,until:a.clock+[0,6,8,10][rank],lastAggro:a.clock};
  }
  function updateLunar(s,active){
    const a=s.adv,c=a.lunarEncounter;if(!c)return;
    if(c.key!==lunarEncounterKey(s)||a.clock-c.lastAggro>=8){delete a.lunarEncounter;return;}
    if(active.length){
      c.lastAggro=a.clock;
      for(const foe of active)if(!c.members.includes(foe.id))c.members.push(foe.id);
    }
    if(!living(s).some(e=>c.members.includes(e.id)))delete a.lunarEncounter;
  }
  function lunarRank(s,variant,e){
    const a=s.adv,c=a.lunarEncounter;
    if(!c||s.scene!=='cave'||c.key!==lunarEncounterKey(s)||c.variant!==variant||c.until<=a.clock||e&&c.target!==e.id)return 0;
    return living(s).some(v=>v.id===c.target&&!neutral(s,v))?c.rank:0;
  }
  function arrowFlight(s){
    return (1+.10*(s.adv.ranks.ranged_projectile_tuning||0))*(lunarRank(s,'alihana')===3?1.15:1);
  }
  function sight(s,from,to){
    const a=s.adv,mine=(a?.festivalMatch?.arena||a?.visited?.[a.run+'-'+a.floor])?.terrain?.mine;
    return !mine||s.scene!=='cave'||encontros.visible(mine,from,to);
  }
  function ritualHere(s){
    const d=s.village?.duel;
    return s.scene==='cave'&&!s.adv.festivalMatch&&d?.chiefId&&d.run===s.adv.run&&d.floor===s.adv.floor?d:null;
  }
  function witness(s,e){
    const d=ritualHere(s);
    return !!d&&(d.outcome==='active'||d.outcome==='won')&&d.members.includes(e.id);
  }
  function ritualDeath(s,e,player){
    const d=ritualHere(s);if(d?.outcome!=='active')return;
    if(d.members.includes(e.id))d.outcome='failed';
    else if(e.id===d.chiefId)d.outcome=player?'won':'failed';
  }
  function neutral(s,e){
    const f=s.village?.flags;
    if(e.type==='enemy_silence_warden')return !!(f?.warden_peaceful_forever||globalThis.Aldeia?.livingWaterId(s));
    if(!f)return false;
    return f.goblinNeutralRun===s.adv.run&&(Array.isArray(f.goblinNeutralPack)?f.goblinNeutralPack.includes(e.id):e.type.includes('goblin'))||
      e.type==='enemy_scrounger_king'&&f.scrounger_floor===s.adv.floor;
  }
  function target(s) {
    const foes=living(s).filter(e=>!neutral(s,e)), marked=foes.find(e=>e.id===s.adv.target);
    if(marked&&sight(s,s,marked))return marked;
    foes.sort((a,b)=>dist(a,s)-dist(b,s));
    return foes.find(e=>sight(s,s,e))||foes[0];
  }
  function archivistPhase(s){
    const a=s.adv;
    if(s.scene!=='cave'||a.dead||a.floor!==101||a.festivalMatch)return 0;
    const f=a.visited[a.run+'-101'];
    return f?.enemies.find(e=>e.type==='boss_archivist_of_silence'&&e.hp>0&&!e.sealed)?.phase||0;
  }
  const lastGuardian=new WeakMap();
  function guardianFocus(s,enemies){
    const a=s.adv;
    if(s.scene!=='cave'||a.dead||a.festivalMatch)return null;
    let nearest=null,range=265;
    const marked=lastGuardian.get(a);
    let locked=null;
    for(const e of enemies){
      if(!e.hp||e.neutral||e.illusion||e.sealed||!(e.boss||D.enemies[e.type]?.mini))continue;
      const gap=dist(s,e)*1280;
      if(gap>264)continue;
      if(e.id===marked)locked=e;
      if(gap<range){nearest=e;range=gap;}
    }
    if(!locked)lastGuardian.delete(a);
    return locked||nearest;
  }
  function view(s) {
    init(s); const a=s.adv,f=s.scene==='cave'?floorState(s):null;
    const enemies=(f?.enemies||[]).filter(e=>e.hp>0&&!e.sealed).map(e=>({...e,
      ...(e.markedUntil>a.clock&&usable(a,a.right)&&D.weapons[a.right].type===4?
        {shotCue:guardOpen(a,e)&&e.boss?'open':longMark(a,e,s)?'far':'near'}:{}),
      ...(e.gravityPullUntil>a.clock?{gravityRadiusPx:4*caveTilePixels}:{}),neutral:neutral(s,e),
      name:creatureName(e)+(witness(s,e)?' · Guarda do ritual':''),sprite:D.enemies[e.type].sprite||null}));
    const phase=archivistPhase(s);
    const hiddenHUD=['minimap','bossHp','damage'].slice(0,phase);
    const sensed=p=>a.revealUntil>a.clock&&dist(s,p)<.45&&sight(s,s,p);
    const nodes=f?caveFloor.orePositions(f.nodes).map(({node,x,y})=>({...node,x,y,sensed:sensed({x,y}),
      remaining:hitsLeft(s,node,D.ores[node.type]),pedraRetirada:!!f.pedrasRetiradas?.includes(node.id),name:D.ores[node.type].name})):[];
    const band=currentBand(a);
    const nest=globalThis.Aldeia?.ashwingNest?.(s);
    const sites=(f?.sites||[]).map(p=>({...p,band,ashwingNest:p===nest,sensed:sensed(p),broken:p.kind==='breakable'&&!p.hp,opened:p.kind==='treasure'&&!!f.chest}));
    for(const e of f?.enemies||[])if(e.hp&&e.soulVessel?.hp&&!e.deathWardUsed)sites.push({...e.soulVessel,band});
    f?.discoveries?.forEach((p,i)=>{
      sites.push(discoveries.view(s,p,i,band));
      if(p.type==='wall'&&p.used&&p.dest)sites.push(discoveries.view(s,{...p,...p.dest},i+f.discoveries.length,band));
    });
    const mechanism=f?.terrain?.mine?.encounter?.trap;
    const trap=mechanism?schoolTraps.view(mechanism,!!f.trap,!!f.trap&&(blessed(s,'Alihana')&&dist(s,mechanism)*1280<400||a.revealUntil>a.clock||modifier(s,'TrapDetectionRadiusFlat')>0)):null;
    return {floor:a.floor,band,sites,trap,blasts:f?.blasts||[],hazards:f?.hazards||[],blastRadius:eliteBlastRadius,shots:f?.shots||[],terrain:f?.terrain,biome:bands[currentBand(a)][1],enemies,nodes,target:a.target,effect:a.effect,dead:a.dead,layout:f?.layout||0,hiddenHUD};
  }
  // Somente apresentação. As filas pertencem ao objeto da expedição e não entram no save.
  const visuals=new WeakMap();
  function effects(s){return visuals.get(s.adv)||[];}
  function passive(s,id){
    // Um aviso para a ativação, mesmo quando uma área acerta várias criaturas.
    if(effects(s).some(ev=>ev.kind==='grimPassive'&&ev.code===id&&s.adv.clock-ev.clock<1))return;
    const lane=effects(s).filter(ev=>ev.kind==='grimPassive'&&s.adv.clock-ev.clock<1).length;
    visual(s,'grimPassive',s,s,{code:id,rank:grim.rank(s.adv,id),clock:s.adv.clock,lane:lane%3});
  }
  // O aviso pertence ao início do golpe, não a cada área, projétil ou elo do combo.
  const basicMoves=new Set(['claw','echoTouch','riftClaw','voidGlob','acolyteVoidBolt','reaverSlash','wardenCleave']);
  function enemyCue(s,e,event,critico=false){
    if(!e.illusion&&!s.adv.festivalMatch)globalThis.Som?.inimigo?.(event,e,{critico});
  }
  function visual(s,kind,from,to,details={}){
    let queue=visuals.get(s.adv);if(!queue){queue=[];visuals.set(s.adv,queue);}
    const at=Date.now();
    while(queue.length&&(at-queue[0].at>3500||queue.length>=96))queue.shift();
    queue.push({kind,at,started:s.adv.clock,scene:s.scene,floor:s.adv.floor,run:s.adv.run,x:from.x,y:from.y,tx:to?.x??from.x,ty:to?.y??from.y,
      actor:from===s?'player':from.id,target:to===s?'player':to?.id,...details});
    return queue[queue.length-1];
  }
  function effect(s,kind,from,to,details={}) {
    s.adv.effect={kind,at:Date.now(),x:from.x,y:from.y,tx:to?.x??from.x,ty:to?.y??from.y};
    return visual(s,kind,from,to,details);
  }
  function add(s,id,n=1) {if(id&&n>0){s.bag[id]=(s.bag[id]||0)+n;provenance.changed(s.bag,id);}}
  const pickUpgrades={
    2:{gold:40,item:'item_material_copper_ore',count:2},
    3:{gold:120,item:'item_material_iron_ore',count:3},
    4:{gold:300,item:'item_material_silver_ore',count:3},
    5:{gold:600,item:'item_material_arcane_crystal',count:3},
    6:{gold:1000,item:'item_material_mithril_ore',count:3}
  };
  // O bônus só é aplicado no primeiro golpe de extração. Não se ajusta o
  // snapshot ao comprar a ferramenta, visitar outro andar ou abrir o painel.
  function hitsLeft(s,node,ore){
    return node.remaining-Number(s.adv.pick>=6&&ore.hits>=3&&node.remaining===ore.hits);
  }
  function miningYield(s,node,ore){
    if(s.adv.pick<ore.tier)return {item_material_stone:1};
    if(node.remaining!==1)return {};
    const items={[ore.item]:minedCount(s,node.id,ore.count||1)};
    const extra=rng(s.adv.world+'|'+node.id+'|material')()<.05*(s.adv.ranks.crafting_material_eye||0);
    items.item_material_stone=(items.item_material_stone||0)+1+Number(extra);
    return items;
  }
  function minedCount(s,id,count){
    if(!blessed(s,'Thoren'))return count;
    const bonus=count*.2;
    const extraOre=Math.floor(bonus)+(rng(s.adv.world+'|'+id+'|Thoren')()<bonus%1?1:0);
    return count+extraOre;
  }
  function foundGold(s,base){
    const value=base*(blessed(s,'Finan')?1.2:1)+(s.adv.goldRemainder||0);
    const coins=Math.floor(value+1e-8);
    s.adv.goldRemainder=value-coins;
    s.gold+=coins;
    return coins;
  }
  function chestSupplies(s,f){
    const tier=num(f.terrain?.mine?.encounter?.cacheRisk?.tier||0,0,3);
    const base=8+tier*(2+Math.min(3,Math.floor(s.adv.floor/25)));
    const gold=base*(1+mark(s,'GoldFindPercent'))*(blessed(s,'Finan')?1.2:1)+(s.adv.goldRemainder||0);
    const coins=Math.floor(gold+1e-8),items={item_material_stone:2};
    if(tier){
      const ores=f.nodes.map(n=>D.ores[n.type]).filter(o=>o&&o.tier<=s.adv.pick);
      const ore=ores.sort((a,b)=>b.tier-a.tier)[0];
      const item=ore?.item||'item_material_stone';
      items[item]=(items[item]||0)+(tier===3?2:1);
    }
    return {tier,coins,remainder:gold-coins,items};
  }
  const oreNames={item_material_copper_ore:'minério de cobre',item_material_iron_ore:'minério de ferro',
    item_material_silver_ore:'minério de prata',item_material_mithril_ore:'minério de mithril',item_material_arcane_crystal:'cristal arcano'};
  function suppliesText(coins,items){
    return [coins+' moedas',...entries(items).map(([id,n])=>id==='item_material_stone'?n+' pedras':n+' × '+(oreNames[id]||itemName(id)))].join(' · ');
  }
  // O ouro não consome o sorteio de materiais e essências da criatura.
  function showLoot(s,source,before,gold){
    const lines=gold?['+'+gold+' ouro']:[];
    for(const [id,n] of entries(s.bag)){
      const gain=n-(before[id]||0);
      if(gain>0)lines.push('+'+gain+' '+itemName(id));
    }
    if(lines.length)visual(s,'loot',source,source,{lines});
    return lines.join(' · ');
  }
  function deliverLoot(s,e,extra,allowRare){
    const a=s.adv,d=D.enemies[e.type],table=D.loot[d.loot],random=rng(a.world+'|'+e.id+'|loot');
    const drops=blessed(s,'Finan')?1.3:1;
    const major=!!(e.boss||d.boss||d.mini),varied=D.variedEssences[e.type];
    const essence=varied?varied[Math.floor(rng(a.world+'|'+e.id+'|elemento')()*varied.length)]:table?.essence||D.bandEssences[d.band];
    const startingCount=essence?s.bag[essence]||0:0;
    if(e.type==='enemy_glacier_maw')add(s,'item_quest_glacier_hide',1);
    if(table){
      const common=!major&&!d.elite&&!e.eliteAffix;
      // Sorteio independente para preservar as sequências de raros e essências dos saves.
      function award(row,secondary=false){
        if(!row||random()>=row.chance*drops)return;
        const quantity=row.min+Math.floor(random()*(row.max-row.min+1));
        if(common&&!row.rare){
          if(secondary&&rng(a.world+'|'+e.id+'|material')()>=.25*drops)return;
          add(s,row.id,1);
        }else add(s,row.id,quantity);
      }
      function pick(rows){
        let roll=random()*rows.reduce((sum,row)=>sum+row.weight,0);
        award(rows.find(row=>(roll-=row.weight)<0),true);
      }
      for(const row of table.fixed)award(row);
      pick(allowRare?table.entries:table.entries.filter(row=>!row.rare));
      if(extra&&allowRare)pick(table.entries.filter(row=>row.rare));
    }else{
      add(s,d.drop,d.count||1);
      if(extra)add(s,d.drop,d.count||1);
    }
    if(!essence)return;
    const chance=(table?.chance??D.commonEssenceChance)*(d.elite||e.eliteAffix?D.eliteEssenceMultiplier:1);
    if(!major&&random()>=chance*drops)return;
    const first=a.kills[e.type]===1?D.firstEssenceQuantities[e.type]:0;
    const quantity=Math.max(first||0,D.essenceQuantities[e.type]||1);
    // Um primário ou garantido que já entregou a mesma essência satisfaz a recompensa do abate.
    const granted=(s.bag[essence]||0)-startingCount;
    add(s,essence,quantity-granted);
  }
  function syncPoints(s) {
    const a=s.adv,earned=Math.floor(s.level/2);
    if(earned>a.awarded){a.points+=earned-a.awarded;a.awarded=earned;}
  }
  const promotions=new WeakMap(),fundamentalSeen=new WeakMap();
  // A patente nova das magias de iniciação usa o mesmo anúncio do nível.
  // A primeira leitura só registra, então carregar uma campanha não repete o aviso.
  function promotion(s){
    const a=s?.adv;
    if(a?.ranks){
      const seen=fundamentalSeen.get(s),now={};
      for(const id of ['arcane_projectile','spell_minor_heal']){
        now[id]=grim.fundamental(a,id)?.rank||1;
        if(seen&&now[id]>seen[id])promotions.set(s,{level:s.level,rank:now[id],spell:id,
          label:D.spells[id].name+' '+['','I','II','III'][now[id]],at:performance.now()});
      }
      fundamentalSeen.set(s,now);
    }
    return promotions.get(s);
  }
  // Técnica de entrada aprendida pela prática ou por um mestre usa o mesmo anúncio sobre o herói.
  function announceTechniques(s,names){
    if(!names?.length)return '';
    const text='Técnica aprendida · '+names.join(' · ');
    promotions.set(s,{level:s.level,technique:names,label:text,at:performance.now()});
    globalThis.Estado?.nota?.(s,text);
    return text;
  }
  function rewardXp(s,amount,frontier=0) {
    const previousLevel=s.level;
    const factor=1+(s.adv?.meals?.xp?.value||0);
    const earned=Math.round((amount+frontier)*factor);
    grim.reward(s,Math.round(amount*factor));
    s.xp+=earned;
    while(s.level<100&&s.xp>=nextXp(s.level)){s.xp-=nextXp(s.level++);}
    if(s.level>previousLevel)promotions.set(s,{level:s.level,at:performance.now()});
    syncPoints(s);
    return earned;
  }
  function firstHarvestXp(s,seed){
    init(s);
    const seeds=s.adv.harvestXpSeeds??=[];
    if(seeds.includes(seed))return 0;
    seeds.push(seed);return rewardXp(s,10);
  }
  function reveal(s,e) {if(e)s.adv.seen[e.type]=true;}
  function death(s) {
    clearSpellBarrier(s.adv);
    const a=s.adv;
    if(a.dead)return;
    if(guardActive(s))endGuard(s);
    delete a.rootUntil;delete a.rootRearmAt;delete a.weaknessUntil;
    delete a.reactions;
    if(ritualHere(s)?.outcome==='active')s.village.duel.outcome='abandoned';
    cancelSwings(a);a.dead=true;delete a.minorRegen;s.hp=0;a.confirm=null;delete a.battleRhythm;
    provenance.reconcile(s);
    const origins=s.origin.stores;
    origins.corpse=origins.bag;origins.deadGear=origins.gear;origins.bag={};origins.gear={};s.origin.slots=[];
    const remains={...s.bag}; Object.keys(s.bag).forEach(k=>delete s.bag[k]);
    a.corpse={floor:a.floor,x:s.x,y:s.y,items:remains,gold:s.gold,lostXp:s.xp,
      gear:{right:a.right,left:a.left,worn:a.worn||{},durability:a.durability,weaponMax:a.weaponMax||{},weaponSource:a.weaponSource||{}}};
    a.right=null;a.left=null;a.worn={};a.durability={};a.weaponMax={};a.weaponSource={};reconcileSpell(a);s.gold=0;s.xp=0;
    effect(s,'death',s);
  }
  function triggerRhythm(a,perfectBlock=false){
    const rank=a.ranks.melee_capstone_battle_rhythm,variant=a.variants?.melee;
    if(!rank||!(variant==='kanthor'||variant==='kaand'&&!perfectBlock))return;
    a.battleRhythm={variant,rank:Math.min(3,rank),until:a.clock+8,charge:variant==='kanthor'};
  }
  function rhythmRank(a,variant){
    const buff=a.battleRhythm;
    return buff?.variant===variant&&a.variants?.melee===variant&&buff.until>a.clock?buff.rank:0;
  }
  function meleeDamageFactor(a){
    return 1+[0,.10,.12,.15][rhythmRank(a,'kanthor')]+[0,.18,.24,.30][rhythmRank(a,'kaand')];
  }
  // EnemyPostureState: o acúmulo se recupera após 2,5 s sem impacto.
  function hitPosture(a,e,amount){
    if(!e?.hp||e.postureStun>a.clock||amount<=0)return;
    if(e.pending?.pressure&&e.level)amount*=D.enemies[e.type].mini?.26:.48;
    const limit=[25,40,60,90,120,160,220][D.enemies[e.type].difficulty]*(e.eliteAffix==='Armored'?1.5:1);
    const recovered=Math.max(0,a.clock-(e.postureHit??a.clock)-2.5)*8;
    const steamArmor=e.type==='enemy_gravedelver_artificer_lord'&&e.phase===2;
    e.posture=Math.max(0,Math.min(limit,(e.posture??limit)+recovered)-amount/(steamArmor?2:1));
    e.postureHit=a.clock;
    if(e.posture>0||e.nextPostureBreak>a.clock)return;
    e.pending=null;e.postureStun=a.clock+1.2;e.nextPostureBreak=a.clock+6;
    e.coreExposed=Math.max(e.landedUntil||0,a.clock+2.7);e.posture=limit/2;e.postureHit=e.postureStun;
    triggerRhythm(a);
  }
  function clearSpellBarrier(a){
    if(!a?.spellBarrier)return;
    a.barrier=Math.max(0,a.barrier-a.spellBarrier.points);
    delete a.spellBarrier;
  }
  function grantBlessing(a,points){
    const spell=a.spellBarrier?.points||0;
    if(points>a.barrier-spell)delete a.grimWard;
    a.barrier=spell+Math.max(points,a.barrier-spell);
  }
  function facingAttack(s,source){
    const axis=direction(s);
    // Um projétil pode cruzar o centro do personagem em um único tick.
    if(!source.type&&source.dx!=null&&source.dy!=null)return axis.x*source.dx+axis.y*source.dy<0;
    const dx=(source.x-s.x)*caveWidth,dy=(source.y-s.y)*caveHeight;
    return (!dx&&!dy)||axis.x*dx+axis.y*dy>0;
  }
  // Uma oportunidade por esquiva. Nunca serializar a janela nem herdá-la ao trocar de arena.
  const dodgeWindows=new WeakMap();
  function rewardDodge(s,at){
    const a=s.adv,r=dodgeWindows.get(a);
    if(!r||r.until||at<r.start||at>r.start+D.rollTiming.perfect+1e-8||r.key!==lunarEncounterKey(s))return;
    r.until=a.clock+D.mobilityStamina.followUp;
    // Um desvio preciso encerra a recuperação de movimento, sem cancelar a recarga da arma.
    a.attackStepUntil=a.clock;
    a.rollVigorReady=a.clock;
    if(grim.specialty(a,'abjuration')==='monk')grim.rites.state(a).moonstep=a.clock+5;
    s.energy=Math.min(maxEnergy(a),s.energy+Math.min(D.mobilityStamina.perfectRefund,r.cost/2));
    visual(s,'block',s,s,{perfectDodge:true});
  }
  function reactionReady(s){
    const a=s.adv;
    const r=dodgeWindows.get(a);
    return !!r&&r.until>a.clock&&r.key===lunarEncounterKey(s);
  }
  function suffer(s,damage,element,enemyAttack=false,outcome=null,source=enemyAttack) {
    const a=s.adv;
    if(a.grace>a.clock){
      if(damage>0&&(enemyAttack?.type||enemyAttack?.creature))rewardDodge(s,outcome?.contactAt??a.clock);
      return 0;
    }
    if((enemyAttack?.type||enemyAttack?.creature)&&damage>0&&s.scene==='cave'&&reactions.intercept(a,element))return 0;
    // Golpes de criaturas profundas pressionam também a barreira. Não multiplica
    // fome, armadilhas, efeitos periódicos ou dano de duelos da aldeia.
    if(enemyAttack?.level&&s.scene==='cave'&&!a.festivalMatch){
      const depth=num((enemyAttack.level-20)/80,0,1);
      // A garra e a cauda já incluem potência do andar e da fase. Reservar
      // a amplificação do Ancião para o sopro, o bote e os demais especiais.
      const elderStrike=enemyAttack.elderPhase&&
        (outcome?.art==='action_draconic_elder_melee'||outcome?.art==='action_draconic_void_wyrm_tail_swipe');
      const guardian=a.floor===101&&finalGuardians.includes(enemyAttack.type||enemyAttack.creature);
      const pressure=elderStrike ? .30 : enemyAttack.elderPhase ? D.elderBalance.specialPressure :
        guardian ? D.sourceBalance.pressure : enemyAttack.boss ? .40 : .32;
      damage=Math.round(damage*(1+depth*pressure));
    }
    if(a.rites&&damage>0){
      damage=grim.rites.incoming(s,grimApi,damage,element,enemyAttack);
      if(!damage)return 0;
    }
    const protegido=!!a.spellBarrier;
    if(a.spellBarrier){
      const absorbed=Math.min(a.spellBarrier.points,damage);
      a.spellBarrier.points-=absorbed;a.barrier-=absorbed;damage-=absorbed;
      if(!a.spellBarrier.points)delete a.spellBarrier;
      if(damage<=0)return 0;
    }
    if(damage>0&&s.hp<maxHP(a)*.3&&grim.rank(a,'C22')){damage*=1-.06*grim.rank(a,'C22');passive(s,'C22');}
    const incoming=damage;
    // Os especiais telegrafados são os golpes críticos das criaturas.
    if(enemyAttack&&(outcome?.critical||/_special$/.test(outcome?.art||enemyAttack.art||'')))
      damage*=1-.03*defensivePieces(a,'focus');
    if(element&&element!=='physical'){
      damage*=elementalHitFactor(s,element);
      if(a.wardHits>0&&a.wardUntil>a.clock)a.wardHits--;
    }
    
    const protecao=defense(s);
    // Contra chefes, a defesa absorve uma fração do impacto e uma parcela fixa.
    // Usar o valor efetivo da ficha, incluindo reforços, escudo e desgaste.
    const golpeChefe=enemyAttack?.boss&&s.scene==='cave'&&!a.festivalMatch;
    const absorcao=golpeChefe?damage*protecao/(18+protecao)+.245*protecao:protecao;
    damage-=absorcao;
    if(enemyAttack&&s.scene==='cave'&&!a.festivalMatch&&tactics.parado?.(a)&&!enemyAttack.boss&&
       !protegido&&!enemyAttack.grazing&&!outcome?.touch&&D.enemies[enemyAttack.type||enemyAttack.creature]&&
       !D.enemies[enemyAttack.type||enemyAttack.creature].mini&&incoming>0){
      // Um golpe comum não vira só 1 PV por causa da defesa plana. Manter a vantagem
      // de voltar a andares fáceis e não amplificar restos de barreiras ou raspões.
      const nivel=recommendedLevel(enemyAttack.level||a.floor);
      const escala=num((nivel+6)/(s.level+6),.18,1);
      // A pressão por ficar parado também perde a fração das vozes silenciadas.
      const minimo=26*escala*(outcome?.fracaoCoro??1)/(1+protecao*.09);
      damage=Math.max(damage,a.floor<5?Math.min(incoming*1.35,minimo):minimo);
    }
    if(!element||element==='physical')damage*=1-(armorProfile(s).resist||0);
    if(s.scene==='cave'&&a.floor===100&&!a.festivalMatch&&enemyAttack?.boss)
      damage*=1-.04*Math.min(5,s.village?.continuity?.helpers||0);
    if(s.scene==='cave'&&a.floor===100&&!a.festivalMatch&&enemyAttack&&!enemyAttack.boss){
      const mob=D.enemies[enemyAttack.type||enemyAttack.creature];
      if(mob&&!mob.boss&&!mob.mini)damage*=D.elderBalance.commonDamage;
    }
    damage=Math.max(1,Math.round(damage*(1+mark(s,'DamageDealtAndTakenPercent'))));
    if(guardActive(s)&&(!enemyAttack||facingAttack(s,source))){
      if(outcome)outcome.guarded=true;
      if(enemyAttack&&grim.specialty(a,'heavy')==='paladin')grim.rites.state(a).holy=a.clock+4;
      if(enemyAttack?.type){
        if(enemyAttack.provokedRank===3&&enemyAttack.provokedUntil>a.clock)hitPosture(a,enemyAttack,damage);
        if(grim.rites.buff(a,'O24')){
          delete a.rites.buffs.O24;
          hit(s,enemyAttack,damage*.5,'burn',true,grim.catalog.O24.action);
        }
      }
      // A simulação do navegador pode atravessar o instante anunciado entre duas atualizações.
      const perfect=Number.isFinite(outcome?.contactAt)
        ?outcome.contactAt>=a.perfectGuardUntil-.15-1e-8&&outcome.contactAt<=a.perfectGuardUntil+1e-8
        :a.clock<=a.perfectGuardUntil;
      if(enemyAttack&&a.perfectGuardUntil!=null&&perfect){
        if(grim.specialty(a,'light')==='duelist')grim.rites.state(a).riposte=a.clock+4;
        wearProtection(s,a.worn?.shield,.15);
        const armor=a.worn?.armor;
        if(armor&&a.grimWard?.id==='O10'&&a.grimWard.rank===3)setIntegrity(a,armor,integrity(a,armor)+5);
        if(enemyAttack?.type&&grim.rites.buff(a,'C24')){
          grim.rites.move(s,grimApi,enemyAttack,s,32);hitPosture(a,enemyAttack,incoming);
          delete a.rites.buffs.C24;
        }
        delete a.perfectGuardUntil;
        healPlayer(s,maxHP(a)*modifier(s,'RelicPerfectBlockHealPercent'));
        triggerRhythm(a,true);
        if(grim.rank(a,'C19')){a.stableUntil=a.clock+1.5*grim.rank(a,'C19');passive(s,'C19');}
        if(enemyAttack?.type){
          if(outcome?.art==='meteorLunge')severLink(s,enemyAttack,3);
          hitPosture(a,enemyAttack,incoming*.4);
        }
        if(outcome?.sweepPx&&enemyAttack.type&&!enemyAttack.pending&&(enemyAttack.boss||D.enemies[enemyAttack.type].mini)){
          enemyAttack.recoverUntil=Math.max(enemyAttack.recoverUntil||0,a.clock+1.15);
          enemyAttack.next=Math.max(enemyAttack.next,enemyAttack.recoverUntil);
        }
        return 0;
      }
      if(enemyAttack){
        const profile=D.enemies[enemyAttack.type||enemyAttack.creature];
        const impact=enemyAttack.boss||profile?.boss?1.5:enemyAttack.eliteAffix||profile?.elite?1.2:.9;
        const stability=modifier(s,'BlockStabilityPercent')+mark(s,'BlockStabilityPercent');
        const cost=Math.max(1,Math.round(maxEnergy(a)*damage/maxHP(a)*impact*(1-stability)*(1-stabilityBonus(a))));
        s.energy=Math.max(0,s.energy-cost*guardCost(s));
        if(!s.energy)endGuard(s);
      }
      const beforeBlock=damage;
      damage=Math.ceil(damage*blockFactor(s));
      if(enemyAttack&&damage<beforeBlock)wearProtection(s,a.worn?.shield,Math.min(2,.4+(beforeBlock-damage)/35));
    }
    const steady=a.grimWard?.id==='C23'&&a.barrier>0;
    const shield=Math.min(a.barrier,damage);a.barrier-=shield;damage-=shield;
    if(shield&&a.grimWard?.rank===3){
      const ward=a.grimWard;
      if(ward.id==='C03'&&enemyAttack?.type&&a.clock-ward.start<=.5)hitPosture(a,enemyAttack,shield);
      if(ward.id==='O16'&&element==='lightning'&&a.rites)a.rites.charge=a.clock+8;
      if(ward.id==='M06'&&a.barrier<=(a.spellBarrier?.points||0)){
        for(const foe of grimApi.foes(s))if(dist(foe,s)*1280<70&&sight(s,s,foe))
          hit(s,foe,shield*.65,element==='fire'?'burn':element==='ice'?'chill':null,true,grim.catalog.M06.action);
      }
    }
    grim.absorb(a,shield);
    if(enemyAttack&&damage>0)a.lastThreat=a.clock+4;
    if(enemyAttack&&damage>0&&s.village?.party?.length)
      damage=(globalThis.GrupoCampanha||require('./grupo-campanha.js')).intercept(s,damage);
    if(enemyAttack&&damage>0&&(!element||element==='physical')){
      const armor=armorProfile(s);
      const absorbed=Math.min(incoming,(armor.flat||0)+(armor.resist||0)*incoming);
      wearProtection(s,a.worn?.armor,Math.min(1.5,absorbed/40));
    }
    if(damage>=s.hp&&a.rescueUntil>a.clock){damage=Math.max(0,s.hp-1);a.rescueUntil=0;
      if(a.grimRescueUse?.rank===3){
        a.grace=a.clock+1;
        for(const o of grimApi.foes(s))if(dist(o,s)*1280<80&&sight(s,s,o))grim.rites.move(s,grimApi,o,s,42);
      }
      grim.credit(a,a.grimRescueUse);}
    if(damage>0){
      if(enemyAttack)globalThis.GestosEquipados?.threat?.(a);
      if(steady&&a.pendingSpell)a.stableUntil=a.clock+1;
      else if(a.pendingSpell&&damage<=3*grim.rank(a,'M17'))passive(s,'M17');
      else cancelSpell(s);
    }
    if(damage>=s.hp&&s.hp>0&&!a.festivalMatch){
      const move=namedMoves[outcome?.art]||D.enemyActions[outcome?.art];
      const species=enemyAttack?.type||enemyAttack?.creature;
      a.lastDefeat={floor:a.floor,source:move?.name||D.enemies[species]?.name||'Perigo da caverna',
        damage,absorbed:Math.max(0,Math.round(incoming-damage)),energy:Math.floor(s.energy),
        condition:a.right?Math.ceil(a.durability[a.right]||0):null};
    }
    if(enemyAttack&&damage>0&&!outcome?.touch){
      const contact=bodyContacts.get(a);
      if(contact)contact.ready=Math.max(contact.ready,a.clock+.45);
    }
    s.hp=Math.max(0,s.hp-damage);
    if(enemyAttack&&(damage>0||shield>0))globalThis.Som?.impacto?.('recebido');
    if(s.hp>0)crisis(s);
    if(!s.hp){if(a.festivalMatch){a.festivalMatch.lost=true;s.hp=1;}else death(s);}
    return damage;
  }
  function crisis(s){
    const a=s.adv,rank=Math.min(3,a.ranks.survival_capstone_caveborn||0);
    if(rank&&a.crisisRun!==a.run&&(s.hp<maxHP(a)*.25||s.energy<maxEnergy(a)*.15)){
      a.crisisRun=a.run;a.crisisUntil=a.clock+[0,8,9,10][rank];
    }
  }
  function periodicId(status){
    if(!status)return null;
    if(status.includes('burn'))return 'status_burn';
    if(status.includes('poison'))return 'status_poison';
    return status.includes('bleed')?'status_bleed':null;
  }
  function restorePeriodic(foe){
    if(foe.burn>0){
      const id=periodicId(foe.dotStatus)||'status_burn';
      foe.periodic||={};
      foe.periodic[id]={remaining:foe.burn,damage:foe.dotDamage||2,next:foe.burnAt||0};
      delete foe.burn;delete foe.burnAt;delete foe.dotDamage;delete foe.dotStatus;
    }
    return foe.periodic;
  }
  const weaponCrit=gear=>gear.runes.includes('focus') ? .03 : 0;
  const focusCrit=a=>magicFocus(a)?weaponCrit(upgrade(a,a.right)):0;
  const enchantedTags={fire:'fire',frost:'ice',storm:'shock',venom:'poison'};
  const enchantedStatus={fire:'burn',ice:'chill',shock:'stun',poison:'poison'};
  function rollCritical(a,chance){
    a.critRolls=(a.critRolls||0)+1;
    return rng(a.world+'crit'+a.critRolls)()<chance;
  }
  function consumeDeathWard(s,e,damage){
    if(e.type!=='enemy_undead_lich_acolyte'||damage<e.hp||!e.soulVessel?.hp||e.deathWardUsed)return false;
    e.deathWardUsed=true;
    visual(s,'deflect',e.soulVessel,e,{art:'lichDeathWard',element:'arcane',amount:0});
    return true;
  }
  function mirrorParry(s,e,pattern,projectile,power,element){
    const a=s.adv;
    if(e.postureStun>a.clock||e.pending?.id==='mirrorRiposte'||e.pending?.id==='mirrorReturn')return false;
    if(projectile&&e.mirrorReflectReady>a.clock){e.mirrorCount=0;return false;}
    e.mirrorCount=e.mirrorPattern===pattern?(e.mirrorCount||0)+1:1;
    e.mirrorPattern=pattern;
    const reflect=projectile&&!(e.mirrorReflectReady>a.clock);
    if(!reflect&&(projectile||e.mirrorCount<3))return false;
    const move=reflect?'mirrorReturn':'mirrorRiposte',duration=namedMoves[move].windup;
    e.mirrorCount=0;
    if(reflect)e.mirrorReflectReady=a.clock+9;
    e.pending={id:move,depthBonus:tactics.power(e),form:reflect?1:0,at:a.clock+duration,duration,x:s.x,y:s.y};
    if(reflect)Object.assign(e.pending,{reflectedPower:power,element});
    else e.pending.sweepPx=namedMoves[move].range*caveTilePixels;
    e.contactAt=e.pending.at;
    visual(s,'deflect',s,e,{art:move,element:'physical',creature:e.type});
    enemyCue(s,e,'especial');
    visual(s,'windup',e,s,{art:move,element:element||'physical',creature:e.type});
    return true;
  }
  function hit(s,e,raw,status,magical=false,art='',origin=s,delay=0,ammo=null,primary=true,extraCrit=0,spellCrit=null,attackStyle='',sourcePoint=null,finisher=false,solar=false) {
    if(!e||e.hp<=0)return '';
    const a=s.adv,d=D.enemies[e.type];
    if(e.defenseReady<=a.clock&&(attackStyle===':light'||art==='companion')&&!magical&&raw>0){
      const defense=monsterSchools.defend(e,s,sourcePoint||origin,caveFloor,floorState(s),visual);
      if(!defense)return d.name+' · esquivou';
      raw*=defense;
    }
    if(attackStyle&&a.rites){
      if(a.rites.temper>a.clock){raw*=1.55;delete a.rites.temper}
      if(a.rites.blade?.until>a.clock&&/^weapon_(sword|dagger|axe|spear|hammer|mace|flail)_/.test(art)){
        raw+=a.rites.blade.power*.65;delete a.rites.blade;
        s.mana=Math.min(maxMana(a),s.mana+4);
        visual(s,'grimPulse',s,e,{art:grim.catalog.M21.action,code:'M21',rank:2,radius:18});
      }
      if(a.rites.charge>a.clock){raw*=1.25;delete a.rites.charge}
      if(grim.rites.buff(a,'C18')){
        delete a.rites.buffs.C18;
        const side=grimApi.foes(s).find(o=>o!==e&&dist(o,e)*1280<48&&sight(s,s,o));
        if(side)hit(s,side,raw*.5,null,false,grim.catalog.C18.action);
      }
      if(grim.rites.buff(a,'O06')){status='burn';delete a.rites.buffs.O06}
      if(a.rites.execution?.target===e.id&&a.rites.execution.until>a.clock){raw*=1.3;delete a.rites.execution}
    }
    const oil=a.coating;
    const oilElement=oil&&oil.weapon===a.right&&oil.until>a.clock&&art===a.right?oil.element:null;
    const oilBonus=D.oilVulnerabilities[oilElement]?.includes(e.type)?1.25:1;
    let elementalWeakness=1;
    if(draconicGuardian(e)){
      const exposed=e.coreExposed>a.clock;
      if(shieldedGuardian(e,a.clock))raw*=.45;
      if(exposed&&/spear|impale/.test(art))elementalWeakness=1.35;
    }
    const arrowElement=ammo?.endsWith('_fire')?'fire':ammo?.endsWith('_frost')?'ice':'';
    const skillWeapon=art==='skill_melee_offhand_cut'&&!paired(a)?a.left:a.right;
    const weaponSkill=/^skill_(melee|ranged)_/.test(art)&&usable(a,skillWeapon);
    const directWeapon=primary&&(D.weapons[art]?art:weaponSkill&&skillWeapon);
    const gear=upgrade(a,directWeapon),imbue=enchantedTags[gear.element];
    const element=[art,status,arrowElement,D.spells[art]?.offensiveElement,oilElement,imbue].join(' ');
    if(e.type==='enemy_undead_shambler'&&/fire|burn/.test(element))e.burned=true;
    const power=D.skills[art]||D.spells[art];
    const areaHit=power&&(power.shape===1||power.shape===2||power.pulses>1||power.radius>0||art==='skill_magic_chama_breve'||art==='skill_melee_whirl_cut');
    if(e.type==='enemy_veilkin_blademaster'&&primary&&origin===s&&art!=='periodic'){
      const projectile=/^(weapon_(?:cross)?bow_|skill_ranged_)/.test(art)||magical&&power?.shape===0;
      if(areaHit||!projectile&&!attackStyle&&!art.startsWith('skill_melee_'))e.mirrorCount=0;
      else if(mirrorParry(s,e,art+attackStyle,projectile,raw,power?.offensiveElement||arrowElement||'physical'))return '';
    }
    if(e.type==='enemy_deep_angler'&&areaHit){
      e.lureRevealedUntil=a.clock+5;
      elementalWeakness=1.35;
    }
    const wyrm=e.type==='enemy_cindershard_wyrm';
    if(wyrm){
      if((magical||art==='skill_crafting_bomba_improvisada')&&/fire|flame|burn|chama/.test(element)){
        reveal(s,e);visual(s,'deflect',origin,e,{art,element:'fire',creature:e.type,delay});
        return d.name+' · imune ao fogo';
      }
      if(/ice|frost|chill/.test(element))elementalWeakness=1.35;
    }
    if(e.type==='enemy_ashwing_matriarch'&&e.pending?.id==='action_ashwing_matriarch_special'&&/^(weapon_(?:cross)?bow_|skill_ranged_)/.test(art))raw*=1.35;
    if(e.type==='enemy_rot_beetle'){
      if(/toxic|poison/.test(element))elementalWeakness=1.35;
      else raw*=/hammer/.test(element)?1.35:magical?1:.75;
    }
    if((e.type==='enemy_gravedelver_artificer_lord'||e.type==='enemy_runic_warbeast')&&/lightning|shock/.test(element))elementalWeakness=1.35;
    if(e.boss&&gatePatterns[e.type]&&(/radiant/.test(element)||e.type==='enemy_void_herald'&&/purify/.test(element)))elementalWeakness=1.35;
    if(e.type==='enemy_undead_shambler'){
      if(/fire|burn|silver|radiant/.test(element))elementalWeakness=1.35;
      else if(/ice|frost|chill/.test(element))raw*=.5;
    }
    if(e.type==='enemy_undead_lich_acolyte'&&(/fire|flame|burn|radiant/.test(element)||ammo?.endsWith('_silver')))elementalWeakness=1.35;
    if(e.type==='enemy_construct_sentry'||e.type==='boss_vel_karaum'){
      if(/shock|lightning/.test(element))e.recoverUntil=a.clock+3;
      if(/hammer|quebra_guarda/.test(element))raw*=1.35;
    }
    // A conclusão da Litania e as quebras de postura abrem a defesa do Arquivista.
    if(e.type==='boss_archivist_of_silence'&&!(e.recoverUntil>a.clock||e.coreExposed>a.clock))
      raw*=e.phase===1?.65:.35;
    if((e.elderPhase===2&&/ice|frost|chill/.test(element))||(e.elderPhase===3&&e.coreExposed>a.clock&&/radiant/.test(element)))elementalWeakness=1.35;
    // A mesma fraqueza revelada pela cobertura só beneficia o golpe uma vez.
    const matrix=tactics.resistance(e.type);
    const tag=arrowElement||power?.offensiveElement||imbue;
    const directElement=tag==='lightning'?'shock':tag==='toxic'?'poison':tag;
    if(matrix[directElement]===0){
      visual(s,'deflect',origin,e,{art,element:tag,creature:e.type,delay});
      return d.name+' · imune';
    }
    const affinity=directElement==='ice'?'frost':directElement;
    const factor=matrix[directElement]??1;
    const directBonus=factor===1&&!e.boss&&D.oilVulnerabilities[affinity]?.includes(e.type)?1.15:factor;
    if(factor<1)raw*=factor;
    raw*=Math.max(elementalWeakness,oilBonus,directBonus);
    const ranged=primary&&/^(weapon_(?:cross)?bow_|skill_ranged_)/.test(art);
    const melee=primary&&!magical&&!ranged&&(art==='unarmed'||!!D.weapons[art]||art.startsWith('skill_melee_'));
    if(melee)raw*=meleeDamageFactor(a);
    if(attackStyle){
      // Cada família aproveita uma abertura diferente. Uma condição por golpe.
      const exposed=e.coreExposed>a.clock||e.recoverUntil>a.clock;
      const gap=dist(sourcePoint||s,e)*1280;
      const school=art.split('_')[1];
      if(school==='dagger'&&exposed)raw*=1.23;
      else if(school==='axe'&&e.pending)raw*=1.19;
      else if(school==='hammer'&&e.postureStun>a.clock)raw*=1.45;
      else if(school==='flail'&&e.eliteAffix==='Armored')raw*=1.35;
      else if(school==='spear'&&gap>=50)raw*=1.14;
      else if(school==='mace'&&e.pending&&gap<=32)raw*=1.15;
      else if(school==='sword'&&art==='weapon_sword_blackstone'&&attackStyle===':heavy'&&exposed)raw*=1.28;
      else if(school==='sword'&&a.battleRhythm?.charge)raw*=1.16;
      else if(school==='bow'&&gap>build.archery.distance)raw*=1.24;
      else if(school==='crossbow'&&e.pending)raw*=1.27;
      else if(school==='staff'&&exposed)raw*=1.40;
      else if(school==='wand'&&e.periodic&&Object.keys(e.periodic).length)raw*=1.25;
    }
    if(attackStyle&&e.pack&&!e.boss&&!d.mini&&e.level&&a.floor<=50&&e.pending?.pressure){
      // Um golpe frontal não elimina sozinho a linha que já está preparando o ataque.
      raw*=.58;
    }
    if(attackStyle&&e.pack&&!e.boss&&!d.mini&&e.level>=20){
      // Um aliado de linha de frente protege quem está atrás dele até ser interrompido.
      const screen=floorState(s).enemies.find(o=>o!==e&&o.hp>0&&!o.sealed&&o.pack===e.pack&&
        o.type==='enemy_lava_bulwark'&&!(o.postureStun>a.clock)&&dist(o,e)<.09&&
        dist(o,s)<dist(e,s)&&sight(s,o,e));
      if(screen&&!/flail|hammer/.test(art)){
        raw*=.65;
        visual(s,'deflect',screen,e,{art:'ward',element:'ward'});
      }
    }
    if(e.coverUntil>a.clock&&art!=='periodic'&&!/flail|hammer/.test(art)&&support.covered(s,floorState(s),e)){
      raw*=.72;
      visual(s,'deflect',e,e,{art:'ward',element:'ward'});
    }
    // Guardiões resistem à ofensiva conjunta até o grupo abrir a guarda.
    const duoResistance=e.boss&&e.level&&a.grimPair?.until>a.clock&&a.grimPair.key===s.village?.party?.[0]&&
      !(e.coreExposed>a.clock||e.recoverUntil>a.clock||e.postureStun>a.clock);
    if(duoResistance)raw*=.84;
    if(e.boss&&e.level>=60&&e.level<=100&&e.coreExposed>a.clock)raw*=1.12;
    if(e.type==='enemy_abyssal_gatekeeper'&&e.pending?.gatePhase&&!(e.coreExposed>a.clock))raw*=.68;
    if(e.level&&pressureMoves[e.type]&&(e.boss||d.mini)&&!(e.weakUntil>a.clock||e.coreExposed>a.clock||e.recoverUntil>a.clock)){
      const early=a.floor<=25;
      if(e.type!=='enemy_glacier_maw'||a.floor>=40)
        raw*=e.pending?.pressure?(early?.20:.39):early?.39:.74;
    }
    const aimed=ranged&&e.markedUntil>a.clock&&(solar||guardOpen(a,e)&&e.boss||longMark(a,e,sourcePoint||origin));
    // A guarda adicional diminui até o Abismo, onde os chefes já têm defesas
    // próprias por fase. Foco e perfuração continuam atuando na profundidade.
    if(e.boss&&e.level&&e.level<80&&!e.illusion&&!a.festivalMatch&&s.scene==='cave'){
      const guarda=Math.min((100-e.level)/90,(80-e.level)/50);
      raw/=1+guarda*(guardOpen(a,e)?.88:1.35);
    }
    raw*=depthDefense(s,e,primary&&magical&&art!=='periodic',aimed);
    if(e.boss&&e.level>15&&!a.festivalMatch){
      const mask=tactics.focusMask(e);
      if(mask){
        const focused=art==='companion'&&globalThis.GrupoCampanha?.orderState(s)?.order==='focus';
        const side=e.meteorPhase===2?(origin.y<e.y?1:2):(origin.x<e.x?1:2);
        // Um ataque pesado atravessa o corpo até o foco oposto. Um disparo
        // ou técnica parte o foco do lado do atacante. A dupla pode flanquear.
        if(focused||attackStyle===':heavy')severLink(s,e,mask&side?side:mask);
        else if(primary&&art!=='periodic'&&(magical||ranged||weaponSkill))severLink(s,e,side);
        raw*=.55;
      }
      if(primary&&art!=='periodic'){
        const rank=usable(a,a.right)?upgrade(a,a.right).rank:0;
        raw*=tactics.armorScale(e,rank||0,a.clock);
      }
    }
    let critical=1,didCrit=spellCrit===true;
    if(art!=='periodic'){
      if(a.weaknessUntil>a.clock)raw*=.85;
      raw*=1+(a.meals?.damage?.value||0)+(a.meals?.feast?.value||0)+(magical?(a.meals?.magic?.value||0):0);
      if(ranged){
        const nyx=lunarRank(s,'nyx',e),radius=2.5*caveTilePixels;
        const isolated=nyx&&living(s).every(o=>o===e||neutral(s,o)||!a.lunarEncounter.members.includes(o.id)||dist(o,e)*1280>radius);
        const chance=critChance(a,weaponCrit(gear)+(isolated?[0,.08,.12,.15][nyx]:0));
        didCrit=rollCritical(a,chance);
        if(didCrit)critical=critDamage(a,false,isolated&&nyx===3?.15:0);
      }else if(primary){
        if(spellCrit===null)didCrit=rollCritical(a,critChance(a,(magical?focusCrit(a):weaponCrit(gear))+extraCrit));
        if(didCrit)critical=critDamage(a,magical,melee?[0,.15,.20,.25][rhythmRank(a,'kaand')]:0);
      }else if(extraCrit>0&&spellCrit===null){
        // Uma zona persistente conserva apenas a chance concedida pelo próprio efeito.
        didCrit=rollCritical(a,Math.min(build.critCap,extraCrit));
        if(didCrit)critical=curve(0,5);
      }
    }
    const guardian=e.level&&!e.illusion&&!a.festivalMatch&&s.scene==='cave'&&
      (e.boss?D.guardianBalance.boss:d.mini?D.guardianBalance.mini:null);
    if(guardian&&primary&&raw>0&&art!=='periodic'&&art!=='companion'&&(attackStyle||power||magical||weaponSkill)){
      tactics.exploit(e,a.clock,sourcePoint||s,floorState(s).enemies,{
        light:attackStyle===':light',heavy:attackStyle===':heavy',finisher,ranged,element,
        skill:!attackStyle,area:!!areaHit||art==='skill_melee_whirl_cut'
      });
    }
    // A melhor brecha substitui a guarda. Janelas simultâneas não multiplicam o bônus.
    const vulnerability=guardian?(D.guardianWindow(e,a.clock)?.multiplier??guardian.closed):
      Math.max(e.coreExposed>a.clock?1.30:1,e.phaseExposedUntil>a.clock?1.5:1,
      e.recoverUntil>a.clock?1.20:1,e.mirrorBrokenUntil>a.clock?1.5:1);
    const prey=D.skills.skill_ranged_marked_prey;
    const marked=(ranged&&e.markedUntil>a.clock?1+prey.rangedBonus+prey.rangedBonusPerRank*(num(e.markedRank||1,1,3)-1):1)*vulnerability*(a.fearUntil>a.clock?.8:1);
    if(primary&&art!=='periodic'&&art!=='companion'){
      if(!magical&&blessed(s,'Kaand'))raw*=1.18;
      if(blessed(s,'Telisandra')&&e.hp<.35*e.maxHp)raw*=1.20;
      if(blessed(s,'Nyx')&&(e.eliteAffix||d.elite))raw*=1.15;
    }
    const dealt=Math.round(critical*Math.max(1,Math.round(raw*marked*(1+mark(s,'DamageDealtAndTakenPercent'))-eliteDefense(e)*.2*(e.wounded>a.clock?.85:1))));
    const echoRank=ranged&&a.lastOffensiveElement&&!(wyrm&&a.lastOffensiveElement==='fire')?lunarRank(s,'senya',e):0;
    const before=e.hp;reveal(s,e);
    // O eco é dano adicional do mesmo impacto, sem novo custo, crítico ou gatilho.
    const senya=primary&&art!=='periodic'&&art!=='companion'&&blessed(s,'Senya')&&rng([a.world,e.id,a.clock,art,'Senya'].join('|'))()<.2;
    const replica=(gear.runes.includes('echo')?Math.round(dealt*.25):0)+(senya?Math.round(dealt*.5):0);
    if(consumeDeathWard(s,e,dealt+replica))return 'O filactério negou o golpe fatal e perdeu a proteção.';
    e.hp=Math.max(0,e.hp-dealt);
    if(a.rites&&before>e.hp)grim.rites.afterHit(s,grimApi,e,before-e.hp,art);
    if(guardian&&primary&&art!=='periodic'&&art!=='companion'&&e.hp<before)lastGuardian.set(a,e.id);
    const weight=e.hp<before?(finisher?2:attackStyle===':heavy'?1:0):0;
    if(e.hp<before&&art!=='periodic')globalThis.Som?.impacto?.(didCrit?'critico':magical?'magia':'normal',delay,weight);
    if(gear.runes.includes('leech')&&s.hp<maxHP(a)){
      // Guarda apenas a fração da cura para que golpes rápidos também alimentem o sifão.
      const reduced=swordLeech(directWeapon)&&!didCrit&&attackStyle!==':heavy'&&!guardOpen(a,e);
      const ratio=reduced?build.leech.sword:build.leech.base;
      const drain=(a.leechCarry||0)+(before-e.hp)*ratio*(1+modifier(s,'HealingReceivedPercent'))*recoveryFactor(a);
      s.hp=Math.min(maxHP(a),s.hp+Math.floor(drain));a.leechCarry=drain%1;
    }
    if(e.hp>0&&e.hp<before&&e.pending?.id==='doomVerse'&&art!=='periodic'){
      e.pending=null;e.contactAt=null;
      e.recoverUntil=a.clock+namedMoves.doomVerse.recovery;
      e.next=Math.max(e.next,e.recoverUntil);
      visual(s,'deflect',e,e,{art:'doomVerse',element:'arcane'});
    }
    if(e.hp>0&&e.pending?.chargeWidth&&(
      e.type==='enemy_ember_scorpion'&&/(^|[_ ])(ice|frost|chill)([_ ]|$)/.test(element)||
      e.type==='enemy_runic_warbeast'&&/lightning|shock/.test(element))){
      const charge=D.enemyActions[e.pending.id];
      e.pending=null;e.stingRecoverUntil=e.coreExposed=a.clock+charge.recovery;
      e.next=e.stingRecoverUntil;e.chargeReady=a.clock+charge.cd;
    }
    // O alvo móvel pode responder a um disparo que entrou de fora do seu raio de detecção.
    if(e.hp>0&&e.hp<before&&art!=='periodic'&&sight(s,s,e))
      e.provokedUntil=Math.max(e.provokedUntil||0,a.clock+4);
    const judgment=melee&&rhythmRank(a,'kanthor');
    if(judgment&&e.hp<before&&a.battleRhythm.charge){
      a.battleRhythm.charge=false;
      if(judgment===3&&s.hp>=maxHP(a))s.energy=Math.min(maxEnergy(a),s.energy+10);
      else healPlayer(s,Math.ceil(maxHP(a)*[0,.02,.03,.03][judgment]));
    }
    const impulse=attackStyle?(attackStyle===':heavy'?1.35:1)*(/hammer|axe|sword_blackstone/.test(art)?1.3:art.includes('dagger')?.55:1):1;
    visual(s,'impact',origin,e,{...sourcePoint,delay,resolved:!!attackStyle,weight,force:D.massive(e)?0:impulse,
      art:art||status||'physical',amount:before-e.hp,critical:didCrit,down:e.hp===0,
      creature:e.type,boss:e.boss,aimed,exposed:marked>1||e.wounded>a.clock});
    if(replica&&e.hp>0){
      const amount=Math.min(e.hp,replica);e.hp-=amount;
      visual(s,'impact',origin,e,{delay:delay+120,art:'echo',amount,down:!e.hp,creature:e.type,boss:e.boss});
    }
    if(echoRank&&e.hp>0){
      const echo=Math.min(e.hp,Math.ceil(dealt*lunarBonus[echoRank]));e.hp-=echo;
      visual(s,'impact',origin,e,{delay,art:'ranged_lunar_senya',element:a.lastOffensiveElement,amount:echo,down:!e.hp,creature:e.type,boss:e.boss});
    }
    const extraStatus=imbue&&matrix[imbue]!==0?enchantedStatus[imbue]:null;
    const statuses=new Set([status,extraStatus].filter(Boolean));
    if(e.hp&&statuses.size&&resistStatus(s,e))statuses.clear();
    if(e.type===voidAssassin&&(areaHit||/radiant/.test(element)))exposeAssassin(s,e);
    for(const status of statuses){
      const ailment=periodicId(status);
      if(e.hp&&ailment==='status_burn')e.burned=true;
      if(e.hp&&ailment&&matrix[ailment]!==0&&!(wyrm&&ailment==='status_burn')&&(ailment==='status_burn'||d.faction!=='faction_undead')){
        const spec=D.periodicStatuses[ailment];
        restorePeriodic(e);e.periodic||={};
        // Renovar a duração preserva o pulso em curso, inclusive com adagas rápidas.
        const next=e.periodic[ailment]?.next??a.clock+1;
        e.periodic[ailment]={remaining:spec.turns,damage:spec.damage,next};
      }
      if(status.includes('chill')||status.includes('slow')||status.includes('stun'))
        e.slow=Math.max(e.slow||0,a.clock+3*(status.includes('chill')?(matrix.status_chill??1):1));
    }
    if(e.hp&&statuses.has('stun')&&imbue==='shock')hitPosture(a,e,Math.ceil(dealt*.35));
    if(e.type==='enemy_undead_shambler'&&!e.reassembled&&e.hp<=e.maxHp*.25&&
      !e.burned&&!e.periodic?.status_burn?.remaining&&!/fire|burn/.test(element)){
      e.reassembled=true;e.hp=1;e.reassembleAt=a.clock+2;e.pending=null;
      return 'O morto cambaleante caiu. Ainda vai se reerguer.';
    }
    if(e.hp){
      if(e.boss&&e.type==='enemy_meteor_ooze_king')meteorPhase(s,e);
      else if(draconicGuardian(e))gateTransition(s,e);
      else if(wyrm)wyrmPhase(s,e);
      else if(gatePatterns[e.type]&&e.boss)gateTransition(s,e);
      else if(e.elderPhase)elderTransition(s,e);
      else if(e.type==='enemy_gravedelver_artificer_lord')artificerPhase(a,e);
      else if(e.type==='boss_cindrathel'){
        const count=mirrorBuild(s,e).phases;
        e.phase=1+Math.min(count-1,Math.floor(count*(1-e.hp/e.maxHp)));
      }else e.phase=e.boss?1+Math.min(3,Math.floor(4*(1-e.hp/e.maxHp))):1;
      if(e.type==='boss_ithryndor'&&a.ending==='seal')e.phase=1;
      // Réplicas pertencem ao mesmo acerto. O dano periódico só anuncia uma morte real.
      if(before>e.hp&&art!=='periodic')enemyCue(s,e,'dano',didCrit);
      return archivistPhase(s)>=3?d.name+' · golpe acertado':d.name+' · −'+dealt+' PV';
    }
    if(e.type==='enemy_cracked_bone'&&!e.reassembled){
      e.reassembled=true;e.hp=1;e.reassembleAt=a.clock+2;e.pending=null;e.burn=0;delete e.periodic;return 'O esqueleto desabou. Destrua os ossos!';
    }
    e.dead=true;
    if(e.raised){e.pending=null;if(a.target===e.id)a.target=null;return d.name+' voltou ao pó.';}
    if(e.pack&&!e.boss&&!e.illusion)e.fellAt=a.clock;
    if(e.illusion){
      const enemies=floorState(s).enemies,caster=enemies.find(other=>other.id===e.mirrorOf);
      if(caster&&!enemies.some(other=>other.illusion&&other.mirrorOf===caster.id&&other.hp>0))caster.mirrorBrokenUntil=a.clock+2.5;
      return 'A imagem espelhada se desfez.';
    }
    if(a.festivalMatch)return d.name+' cedeu.';
    enemyCue(s,e,'morte');
    ritualDeath(s,e,true);
    if(e.eliteAffix==='Volatile'||deathMoves[e.type])armDeathBlasts(s,floorState(s),e);
    a.kills[e.type]=(a.kills[e.type]||0)+1;
    if(e.type.endsWith('_thrall'))globalThis.ReacoesMoradores?.thrall(s,false);
    // O primeiro abate no andar 1 revela o vestígio de Maelor e abre Eco das Cavernas.
    if(a.floor===1&&s.village?.flags&&!s.village.flags.maelorVestige){
      s.village.flags.maelorVestige=true;
      globalThis.Estado?.nota?.(s,'Junto à criatura, uma picareta gasta com MAELOR gravado no cabo. Eco das Cavernas está no diário.');
    }
    if(blessed(s,'Nyx'))healPlayer(s,maxHP(a)*.03);
    if(a.target===e.id)a.target=null;
    const levelGap=(e.level||a.floor)-s.level;
    const frontier=frontierXp(s,e);
    const xp=rewardXp(s,(d.xp||10)*num(1+.08*levelGap,.25,2)*(magical?1+mark(s,'MagicXpPercent'):1),frontier);
    const lootRoll=rng(a.world+'|'+e.id+'|reward')();
    const beforeLoot={...s.bag};
    deliverLoot(s,e,lootRoll<modifier(s,'ExtraLootRollChance')+(d.faction?.includes('beast')?mark(s,'BeastDropPercent'):0),levelGap>-15);
    const coins=rng(a.world+'|'+e.id+'|coins');
    const gold=levelGap>-15&&!e.boss&&!d.boss&&!d.mini&&coins()<.15?foundGold(s,1+Math.floor(coins()*3)):0;
    if(e.boss){
      const rewards=Object.keys(accessory).filter(id=>id.startsWith('item_acc_'));
      add(s,rewards[Math.floor(lootRoll*rewards.length)]);
      if(a.floor===100)add(s,'item_relic_kanthor');
    }
    const frag=milestones[a.floor];
    const release=frag&&(frag!=='hope'||e.type==='boss_archivist_of_silence');
    if(e.boss&&release&&!a.fragments.includes(frag)&&!a.carried.includes(frag))a.carried.push(frag);
    if(e.boss&&a.floor===101&&finalGuardians.includes(e.type)){
      const next=floorState(s).enemies.find(other=>other.type===remainingGuardians(a)[0]&&other.hp>0);
      if(next){
        next.sealed=false;a.target=next.id;
        next.next=a.clock+D.sourceBalance.breather;
        // Só ao liberar o sucessor. Reabrir o piso não repete a restauração.
        const refill=D.sourceBalance.restore;
        healPlayer(s,Math.round(maxHP(a)*refill),'source');
        s.energy=Math.min(maxEnergy(a),s.energy+Math.round(maxEnergy(a)*refill));
        s.mana=Math.min(maxMana(a),s.mana+Math.round(maxMana(a)*refill));
        if(next.type==='boss_cindrathel')mirrorBuild(s,next);
      }
    }
    if(e.boss&&a.floor===100)a.gate=true;
    if(e.boss){
      if(bossCheckpointFloors.has(a.floor)&&!a.checkpoints.includes(a.floor))a.checkpoints.push(a.floor);
      const recipe={60:'mithril_work',75:'bromecian_work',90:'blackstone_work',100:'meteoric_work'}[a.floor];
      if(recipe)globalThis.Aldeia?.unlock?.(s,'recipe_unlock_'+recipe);
    }
    if(e.boss&&e.type==='boss_ithryndor')a.branchDone=true;
    // O golpe já derrotou a criatura. Reserve o saque excedente para retirada na mochila.
    const lootText=showLoot(s,e,beforeLoot,gold);
    const excess=reserveOverflow(s);
    return creatureName(e)+' derrotado · +'+xp+' XP'+(e.boss&&release?' · Fragmento da '+names[frag]:'')+
      (lootText?' · '+lootText:'')+
      (excess?' · Saque aguardando retirada no inventário.':'');
  }
  const attackLabels={
    whip:'chicotada',summon:'invocação',bite:'mordida',blink:'salto de fase',debuff:'maldição',
    claw:'garrada',charge:'investida',leap:'salto',slash:'corte',scream:'grito',slam:'pancada',
    burrow:'emboscada subterrânea',breath:'sopro',cast:'conjuração',cleave:'golpe amplo',nova:'explosão',
    buff:'reforço',thrust:'estocada',throw:'arremesso',flurry:'rajada de golpes',bow:'flechada',
    bash:'golpe de escudo',spit:'cusparada'
  };
  function attackLabel(action){
    const pose=/\batk_(\w+)/.exec(action.name||'');
    return pose?(attackLabels[pose[1]]||'golpe'):action.name||'golpe';
  }
  const monsterSchools=(globalThis.EscolasMonstros||require('./escolas-monstros.js')).criar(grim);
  const support=(globalThis.ApoioHostil||require('./apoio-hostil.js')).create({
    dist,sight,neutral,visual,tier:monsterSchools.tier,mini:o=>D.enemies[o.type]?.mini
  });
  const namedMoves={
    ...monsterSchools.moves,
    meteorLunge:{name:'Investida dos focos',kind:11,range:4,windup:1.15,recovery:1.4,cd:6,element:'physical',damage:32,heavyPower:1.5,chargeWidth:18,tipReach:30},
    wardenBash:{name:'Encontrão do Véu',kind:0,damage:30,element:'physical',range:1.5,cone:true,windup:.85,recovery:.8,cd:4,heavyPower:1.05,pushTiles:3,debuff:'status_stun'},
    wardenCleave:{...D.enemyActions.action_drow_shadow_warden_guardian_slam,name:'Maça do Véu',sweep:true},
    huskPulse:{...D.enemyActions.action_void_husk_special,name:'Pulso de Corrupção',groundRadius:2,windup:1.4,heavyPower:1},
    shadowSentinelBeam:{...D.enemyActions.action_silence_warden_special,name:'Feixe-Olho',kind:2,range:7,windup:1,recovery:.8,cd:4.5,damage:26,beamWidth:12,heavyPower:1.25},
    whisperLitany:{...D.enemyActions.action_whisper_of_veyraath_special,name:'Litania do Silêncio',kind:3,range:2.5,windup:1.3,recovery:.7,cd:5,damage:28,cone:true,debuff:'status_silence'},
    action_undead_shambler_special:{...D.enemyActions.action_undead_shambler_special,name:'Agarrão do Morto',debuff:'status_root',statusChance:.20},
    action_veilkin_witch_ranged:{...D.enemyActions.action_veilkin_witch_ranged,name:'Rajada das Sombras',projectiles:3,volley:[-.16,0,.16]},
    sporeCrawlerPop,
    starfallMeteorRain:{name:'Chuva de Estilhaços Meteóricos',kind:9,element:'arcane',damage:22,range:5,windup:1,recovery:.8,cd:5,heavyPower:1.1,meteorRain:true},
    starfallShard:{name:'Estilhaço Meteórico',kind:9,element:'arcane',range:1,windup:.5},
    starfallGravityWell:{name:'Poço Gravitacional',kind:9,element:'arcane',damage:0,range:4,windup:.8,recovery:.7,cd:6,heavyPower:1,pullTiles:1.5},
    witchMirrorVeil:{...D.enemyActions.action_veilkin_witch_special,name:'Véu Espelhado',kind:10,range:4,windup:.7,recovery:.6,cd:15,extra:2},
    witchHex:{name:'Hex',kind:3,element:'arcane',damage:13,range:4.5,windup:.7,recovery:.55,cd:4,debuff:'status_weakness'},
    pyromancerWall:{name:'Muralha de Fogo',kind:9,element:'fire',damage:14,range:5,windup:1,recovery:.7,cd:14,heavyPower:1,hazardWall:true},
    shamblerRise:{name:'Reerguer do Morto',kind:4,element:'arcane'},
    whisperFear:{name:'Sussurro de Veyraath',kind:3,element:'arcane'},
    sparkBreath:{...D.enemyActions.action_draconic_wyrmling_special,name:'Sopro de Faísca',kind:3,range:2,cone:true,windup:.95,recovery:2,heavyPower:1.12},
    doomVerse:{...D.enemyActions.action_dread_choir_special,name:'Verso da Perdição',kind:3,targetRadius:48,windup:2,recovery:.85,heavyPower:1,statuses:['status_fear','status_corruption']},
    dreadHymn:{...D.enemyActions.action_dread_chorister_special,name:'Hino do Medo',kind:3,groundRadius:2.5,windup:1},
    echoTouch:{name:'Toque espectral',kind:0,element:'ice',damage:12,range:1.2,windup:.48,recovery:.48,cd:2,sweep:true,debuff:'status_chill'},
    echoWail:{name:'Lamento do Eco',kind:3,element:'arcane',damage:20,range:2.5,groundRadius:2.5,windup:1,recovery:.8,cd:3.6,debuff:'status_fear'},
    shadeGrasp:{name:'Agarrar de Sombra',kind:0,range:1.5,windup:.82,recovery:.55,cd:3,element:'arcane',damage:18,sweep:true,debuff:'status_shadow_blind'},
    riftClaw:{...D.enemyActions.action_abyssal_lurker_melee,name:'Garra da fenda',element:'physical'},
    phaseBackstab:{...D.enemyActions.action_ninrorin_phasewalker_phase_strike,name:'Passo-Fase',kind:7,blink:true,windup:.85,recovery:.70,cd:4,heavyPower:1,backBonus:1.5,radiusPx:32},
    riftPounce:{blink:true,...D.enemyActions.action_veilkin_voidassassin_special,name:'Bote do Rift',windup:.86,recovery:.65,cd:4.5,heavyPower:1.05,debuff:'status_bleed',radiusPx:32},
    voidLeech:{name:'Sanguessuga do Vazio',kind:0,range:1.15,windup:.72,recovery:.55,cd:3.8,element:'arcane',damage:8,sweep:true,debuff:'status_durability_stress',drainVigor:10},
    oathDrain:{name:'Dreno de Juramento',kind:0,range:1.5,windup:.82,recovery:.55,cd:5,element:'arcane',damage:28,sweep:true,lifeSteal:.5},
    voidGlob:{name:'Glóbulo do vazio',kind:1,range:5,windup:.48,recovery:.4,cd:1.8,element:'arcane',damage:16},
    corrosiveVolley:{name:'Salva Corrosiva',kind:1,range:5,windup:.95,recovery:.6,cd:3.8,element:'arcane',damage:20,volley:[-.22,0,.22],debuff:'status_durability_stress'},
    acolyteVoidBolt:{name:'Projétil do vazio',kind:1,element:'arcane',damage:16,range:5,windup:.50,recovery:.40,cd:1.8},
    acolyteVoidLitany:{name:'Litania do Vazio',kind:3,element:'arcane',damage:18,range:5,targetRadius:32,windup:.95,recovery:.65,cd:3.8,heavyPower:1.05,debuff:'status_weakness'},
    lurkerGrasp:{...D.enemyActions.action_abyssal_lurker_special,name:'Agarrar de Tentáculo',range:3,windup:.8,beamWidth:12,pullTiles:2},
    reaverPhaseRend:{...D.enemyActions.action_reality_render_special,name:'Rasgo de Fase',chargeWidth:16,tipReach:24,heavyPower:1.1,debuff:'status_confusion_lite'},
    reaverSlash:{...D.enemyActions.action_abyssal_gatekeeper_melee,name:'Garra-foice',element:'physical'},
    shadowDance:{...D.enemyActions.action_veilkin_skirmisher_special,name:'Dança das Sombras',kind:8,range:1.5,windup:.72,recovery:.65,combo:3,comboInterval:.38,sweep:true,heavyPower:1,debuff:'status_bleed'},
    action_veilkin_blademaster_special:{...D.enemyActions.action_veilkin_blademaster_special,combo:4,sweep:true,comboInterval:.32},
    mirrorRiposte:{...D.enemyActions.action_veilkin_blademaster_melee,name:'Aparar Espelhado',heavyPower:1.05},
    mirrorReturn:{name:'Reflexo do projétil',kind:1,windup:D.enemyActions.action_veilkin_blademaster_melee.windup/2,cd:2,recovery:.35,element:'physical'},
    gateTentacles:{name:'Tentáculos do abismo',kind:3,range:6,windup:.85,cd:2.4,damage:38,element:'arcane',zone:42},
    gatePortal:{name:'Ciclo dos portais',kind:9,range:6,windup:1.1,cd:2.6,element:'arcane',zone:40},
    gateErosion:{name:'Bordas devoradas',kind:3,range:7,windup:1.25,cd:2.8,damage:44,element:'arcane',zone:208},
    heraldLance:{name:'Lança do vazio',kind:2,range:6,windup:.8,cd:2.2,damage:46,element:'arcane'},
    heraldInversion:{name:'Inversão da arena',kind:9,range:6,windup:1,cd:2.6,element:'arcane',zone:56},
    heraldRift:{name:'Fenda do vazio',kind:3,range:6,windup:1.1,cd:2.8,damage:53,element:'arcane',zone:36},
    action_runic_warbeast_special:{...D.enemyActions.action_runic_warbeast_special,name:'Investida de chifres',heavyPower:1.55,chargeWidth:24},
    action_cave_leaper_special:{name:'Bote da caverna',kind:6,range:4,windup:.70,recovery:.5,cd:3.2,element:'physical',damage:8,heavyPower:2.35,landingRadius:24,missRecovery:1.5},
    guardianThrust:{name:'Estocada do guardião',kind:11,range:4,windup:1.05,recovery:1.45,cd:3.6,element:'physical',damage:32,heavyPower:1.55,chargeWidth:14,tipReach:32},
    guardianBrood:{name:'Chamado dos filhotes',kind:10,range:6,windup:1,recovery:.85,cd:3,element:'fire',summon:'enemy_draconic_wyrmling',extra:2},
    action_draconic_ashspitter_ember_cloud:{...D.enemyActions.action_draconic_ashspitter_ember_cloud,name:'Sopro de Cinza',windup:.85,targetRadius:24,statusChance:.40,heavyPower:1.15},
    corruptedCleave:{...D.enemyActions.action_corrupted_bone_knight_special,name:'Talho Corrompido',kind:0,heavyPower:1.05,sweep:true},
    voidGreatsword:{...D.enemyActions.action_veilkin_voidknight_special,name:'Combo do montante',combo:2,windup:.85,recovery:.8,heavyPower:.95,sweep:true},
    action_deep_angler_special:{...D.enemyActions.action_deep_angler_special,name:'Bote da isca luminosa',windup:.85,heavyPower:1.2,landingRadius:24,missRecovery:1.65},
    wyvernBarbedSting:{name:'Ferrão Farpado',kind:6,range:4,windup:.9,recovery:.85,cd:4.5,element:'physical',damage:26,heavyPower:1.4,landingRadius:24,missRecovery:1.5,debuff:'status_poison'},
    action_reality_render_special:{...D.enemyActions.action_reality_render_special,name:'Rasgo de Fase',chargeWidth:16,tipReach:24,heavyPower:1.1},
    voidWyrmBreathBeam:{name:'Feixe de Sopro-Vazio',kind:2,range:6,windup:1.05,recovery:.75,cd:4.5,element:'arcane',damage:24,heavyPower:1.35,beamWidth:12,debuff:'status_corruption'},
    action_ashwing_matriarch_special:{...D.enemyActions.action_ashwing_matriarch_special,windup:.85,heavyPower:2},
    action_corrupted_orc_champion_special:{name:'Pancada enfurecida',kind:3,range:2,windup:1.35,recovery:1.05,cd:5.2,element:'physical',damage:32,heavyPower:1.55,groundRadius:2},
    action_construct_sentry_special:{name:'Feixe de sobrecarga',kind:2,range:5,windup:1.2,recovery:.9,cd:4.8,element:'physical',damage:23,heavyPower:1.8,beamWidth:13},
    artificerOverload:{name:'Sobrecarga da exo-forja',kind:3,range:7,windup:1.2,recovery:1.5,cd:6,element:'lightning',damage:32,beamWidth:12},
    wargolemSteam:{...D.enemyActions.action_gnome_wargolem_melee,name:'Investida a vapor',kind:11,range:4,windup:1.1,recovery:.9,cd:5,chargeWidth:24,heavyPower:1.4},
    lichRaiseBones:{...D.enemyActions.action_undead_lich_acolyte_special,name:'Erguer os ossos',cd:20},
    shardCallBones:{...D.enemyActions.action_undead_lich_acolyte_special,name:'Chamado dos Ossos',summon:'enemy_cracked_bone',extra:2},
    toxicBroodBreath:{...D.enemyActions.action_draconic_wyrmling_special,name:'Mini-Sopro Corrompido',range:2,element:'poison',damage:16,heavyPower:1,cone:true},
    ashStorm:{name:'Tempestade de cinzas',kind:9,range:2.5,windup:.70,recovery:.55,cd:2.2,element:'ash'},
    miteBrood:{name:'Chamado da ninhada',kind:10,element:'poison',range:3,windup:.9,recovery:.65,cd:1.6,summon:'enemy_cave_mite',extra:2},
    beam:{name:'Feixe do Arco',kind:2,element:'arcane',range:6,windup:1.1,cd:2.5},
    echoBlade:{name:'Eco da lâmina',kind:8,combo:2,windup:.7,cd:2},
    echoShot:{name:'Eco da flecha',kind:2,range:5,projectiles:2,windup:.7,cd:2},
    echoSpell:{name:'Eco da conjuração',kind:3,element:'arcane',range:5,windup:.9,cd:2},
    litany:{name:'Litania invertida',kind:9,element:'arcane',range:4,windup:1.45,recovery:2.5,cd:3.8},
    claw:{name:'Garra ancestral',kind:0,windup:.65,cd:2},
    wyrmRoar:{name:'Rugido de brasa',kind:9,range:3,windup:.9,recovery:.45,cd:1.4,element:'fire'},
    breath:{name:'Sopro da aurora',kind:2,element:'fire',projectiles:3,range:5,windup:1,cd:3},
    pounce:{name:'Salto ancestral',kind:6,windup:.85,cd:2.6},
    arenaLunge:{name:'Investida do campeão',kind:6,windup:.8,recovery:.65,cd:2.4,damage:9,element:'physical'},
    quake:{name:'Abalo da aurora',kind:9,element:'arcane',range:4,windup:1.2,cd:3},
    images:{name:'Imagem espelhada',kind:10,extra:2,windup:.8,cd:4}
  };
  const threePhase=e=>e.hp<=e.maxHp*.33?3:e.hp<=e.maxHp*.66?2:1;
  const draconicGuardian=e=>e.boss&&e.type==='enemy_draconic_guardian';
  const shieldedGuardian=(e,clock)=>draconicGuardian(e)&&!(e.coreExposed>clock)&&(e.phase===1||e.phase===2&&e.guardianStance!=='offense');
  function artificerPhase(a,e){
    const phase=threePhase(e);
    if(phase===3&&e.phase!==3&&!e.pending)e.next=Math.min(e.next,a.clock);
    e.phase=phase;
  }
  const gatePatterns={
    enemy_abyssal_gatekeeper:['gateTentacles','gatePortal','gateErosion'],
    enemy_void_herald:['heraldLance','heraldInversion','heraldRift']
  };
  function gateTransition(s,e){
    const phase=threePhase(e);
    if(e.phase===phase)return;
    e.phase=phase;
    if(!e.pending)e.next=Math.min(e.next,s.adv.clock+.35);
    visual(s,'windup',e,e,{art:'phase',element:'arcane',duration:.35});
  }
  function gateFloorFree(s,e,f,p){
    return caveFloor.clear(p.x,p.y,f.nodes)&&sight(s,e,p)&&f.enemies.every(o=>!o.hp||o.sealed||caveFloor.separado(p,o));
  }
  // Escolhe o piso antes de criar o lacaio. Cada chamada já vê os irmãos
  // colocados na mesma leva. Só reduz a folga visual em corredores estreitos.
  function summonPad(s,e,f,type,side){
    const direction=Math.atan2((s.y-e.y)*caveHeight,(s.x-e.x)*caveWidth);
    for(const radius of [56,80,36,24]){
      for(const offset of [3,-3,5,-5,1,-1,7,-7,2,-2,4,-4,6,-6,0,8]){
        const angle=direction+side*offset*Math.PI/8;
        const p={type,x:e.x+radius*Math.cos(angle)/caveWidth,y:e.y+radius*Math.sin(angle)/caveHeight};
        if(dist(p,s)*1280<Math.min(44,radius)||!caveFloor.separado(p,s)||!gateFloorFree(s,e,f,p))continue;
        if(f.enemies.some(o=>o!==e&&o.hp>0&&!o.sealed&&dist(o,p)*1280<Math.min(46,radius)))continue;
        if(sight(s,p,s))return p;
      }
    }
  }
  function bonePadFree(s,e,f,p){
    const body={...p,type:'enemy_cracked_bone'};
    return gateFloorFree(s,e,f,body)&&caveFloor.separado(body,s);
  }
  function bonePads(s,e,f){
    const reserved=f.enemies.flatMap(o=>o!==e&&o.hp>0&&!o.sealed&&o.pending?.bonePads||[]);
    const reusable=f.enemies.filter(o=>o.hp===0&&/-add\d+-\d+$/.test(o.id)).length;
    const capacity=Math.max(44,(f.population?.total||0)+4)-f.enemies.length+reusable-reserved.length;
    const pads=[];if(capacity<=0)return pads;
    for(const radius of [32,48]){
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,-.7],[.7,-.7],[-.7,.7]]){
        const p={x:e.x+dx*radius/caveWidth,y:e.y+dy*radius/caveHeight};
        if(bonePadFree(s,e,f,p)&&reserved.every(other=>dist(p,other)*1280>=24)&&pads.every(other=>dist(p,other)*1280>=24))pads.push(p);
        if(pads.length===Math.min(2,capacity))return pads;
      }
    }
    return pads;
  }
  function gatePads(s,e,f){
    if(e.gatePads)return e.gatePads;
    const pads=[];
    for(let i=0;i<24&&pads.length<3;i++){
      const angle=(i*7%24)*Math.PI/12;
      for(const radius of [80,56,108]){
        const p={x:e.x+radius*Math.cos(angle)/caveWidth,y:e.y+radius*Math.sin(angle)/caveHeight};
        if(gateFloorFree(s,e,f,p)&&pads.every(other=>dist(p,other)*1280>50)){pads.push(p);break;}
      }
    }
    if(pads.length===3)e.gatePads=pads;
    return pads;
  }
  function wyrmPhase(s,e){
    const clock=s.adv.clock,phase=threePhase(e);
    if(e.phase!==phase){
      e.phase=phase;
      if(!e.pending)e.next=clock+.65;
      if(phase===2)e.airborneUntil=clock+4;
      visual(s,'windup',e,e,{art:'phase',element:'fire',duration:.65});
    }
    if(phase===3&&!e.pending&&!(e.nextLanding>clock)){
      e.airborneUntil=0;e.landedUntil=clock+4;
      e.coreExposed=e.landedUntil;e.nextLanding=clock+20;e.next=e.landedUntil;
    }
  }
  // Dormir preserva fases vencidas. Voltar pelas escadas não altera a vida.
  function restElder(a,preview=false){
    const e=a.visited?.[a.run+'-100']?.enemies?.find(o=>o.elderPhase&&o.hp>0);
    if(!e)return false;
    const cap=Math.floor(e.maxHp*[0,1,.66,.33][e.elderPhase]);
    if(!(e.hp<cap))return false;
    if(!preview)e.hp=cap;
    return true;
  }
  function elderTransition(s,e){
    const phase=threePhase(e);
    if(phase<=e.elderPhase)return;
    e.phase=e.elderPhase=phase;e.pending=null;e.next=s.adv.clock+1;
    visual(s,'windup',e,e,{art:'phase',element:'fire',duration:1});
  }
  const meteorKits=['','actionset_enemy_stone_rat','actionset_enemy_cracked_bone','actionset_enemy_furnace_warden'];
  function severLink(s,e,side){
    if(!tactics.breakFocus(e,s.adv.clock,side))return;
    globalThis.Som?.impacto?.('critico');
    visual(s,'deflect',e,e,{art:'phase',element:'arcane',duration:.5});
  }
  function meteorPhase(s,e){
    const a=s.adv,phase=threePhase(e);
    if(!e.meteorPhase)e.meteorPhase=1;
    e.phase=e.meteorPhase;
    if(e.phaseReady){
      if(e.phaseReady>a.clock)return;
      delete e.phaseReady;e.phaseExposedUntil=a.clock+(e.phase===2?1.5:2);
      if(e.phase===3&&!e.mitesSummoned){
        const f=floorState(s);e.mitesSummoned=true;
        for(const side of [-1,1]){
          const pad=summonPad(s,e,f,'enemy_cave_mite',side);
          if(!pad)continue;
          const add=makeEnemy('enemy_cave_mite',e.id+'-mite-'+side,pad.x,pad.y,a.floor);
          f.enemies.push(add);
        }
      }
    }
    if(phase>e.meteorPhase){
      e.phase=e.meteorPhase=phase;e.pending=null;e.phaseReady=a.clock+1;
      visual(s,'windup',e,e,{art:'phase',element:'arcane',duration:1});
    }
  }
  const frenzyRadius={action_draconic_guardian_special:4,action_orc_drummer_special:4,action_packlord_ruvash_special:5,
    action_verdant_mite_special:3,action_void_brood_larva_special:3};
  function mirrorBuild(s,e){
    if(e.mirrorBuild)return e.mirrorBuild;
    const a=s.adv,ranks=Object.keys(trees).map(tree=>[tree,treeSpent(a,tree)]).sort((x,y)=>y[1]-x[1]);
    const [first,points]=ranks[0],total=ranks.reduce((n,row)=>n+row[1],0);
    const dominant=points>=6&&points>=total*.4&&points>ranks[1][1]?first:null;
    const weaponTree=/bow/.test(a.right)?'ranged':/staff|wand/.test(a.right)?'magic':/dagger/.test(a.right)?'survival':'melee';
    const tree=dominant||weaponTree,skills=(a.slots||[]).filter(id=>!!D.skills[id]);
    const model={survival:'enemy_veilkin_skirmisher',crafting:'enemy_gravedelver_runepriest'}[tree];
    const moves=model?D.sets[D.enemies[model].actionset].actions.slice():null;
    e.mirrorBuild={tree,weapon:a.right||'unarmed',skills:[...new Set(skills)],phases:skills.length>=4?4:skills.length>=2?3:2,
      ...(moves?{moves}:{}),move:moves?.[0]||(tree==='ranged'?'echoShot':tree==='magic'?'echoSpell':'echoBlade'),
      power:Math.max(weapon(s).damage||0,(D.spells[a.spell]?.damage||0)*.6)};
    return e.mirrorBuild;
  }
  function exposeAssassin(s,e){
    e.blinkBlockedUntil=s.adv.clock+3;
    if(e.pending?.id===voidBlink){e.pending=null;e.next=s.adv.clock+.4;}
  }
  function blinkLanding(s,e,p){
    const f=floorState(s);
    const body={x:p.x,y:p.y,type:e.type};
    return caveFloor.clear(p.x,p.y,f.nodes)&&sight(s,e,p)&&caveFloor.separado(body,s)&&
      f.enemies.every(o=>o===e||!o.hp||o.sealed||caveFloor.separado(body,o));
  }
  function backFlank(s,e){
    const axis=direction(s),tile=caveTilePixels;
    const side=(seedHash(e.id)&1)?1:-1;
    for(const sign of [side,-side]){
      const p={x:s.x+(-axis.x*.75-axis.y*.3*sign)*tile/caveWidth,
        y:s.y+(-axis.y*.75+axis.x*.3*sign)*tile/caveHeight};
      if(dist(e,p)*1280<=2.5*tile&&blinkLanding(s,e,p))return p;
    }
    return null;
  }
  function nearbySwarm(s,e){
    return floorState(s).enemies.filter(other=>other.type===e.type&&other.hp>0&&!other.sealed&&
      dist(e,other)*1280<=3*caveTilePixels).length;
  }
  function creatureAction(s,e,set,summonId){
    const n=e.uses||0;
    if(e.type==='enemy_verdant_mite'||e.type==='enemy_void_brood_larva')
      return nearbySwarm(s,e)>=3?set[1]:set[0];
    if(e.type==='enemy_shadow_sentinel')
      return dist(s,e)>meleeReach(D.enemyActions[set[0]])?'shadowSentinelBeam':set[n%2];
    if(e.type==='enemy_whisper_of_veyraath')
      return n%3===2?'whisperLitany':dist(s,e)>meleeReach(D.enemyActions[set[0]])?set[1]:set[0];
    if(e.type==='enemy_starfall_remnant'){
      if(n%3===1)return 'starfallMeteorRain';
      if(n%3===2)return 'starfallGravityWell';
      return dist(s,e)>meleeReach(D.enemyActions[set[0]])?set[1]:set[0];
    }
    if(e.type==='enemy_veilkin_witch'){
      const copies=floorState(s).enemies.some(other=>other.illusion&&other.mirrorOf===e.id&&other.hp>0);
      if(!copies&&!(e.mirrorReady>s.adv.clock))return 'witchMirrorVeil';
      return n%3===2?'witchHex':dist(s,e)>meleeReach(D.enemyActions[set[0]])?set[1]:set[0];
    }
    if(e.type==='enemy_veilkin_pyromancer')
      return n%3===2&&!(e.wallReady>s.adv.clock)?'pyromancerWall':dist(s,e)>meleeReach(D.enemyActions[set[0]])?set[1]:set[0];
    if(e.type==='enemy_draconic_wyrmling'&&n%2)return 'sparkBreath';
    if(e.type==='enemy_void_husk'&&n%2)return 'huskPulse';
    if(e.type==='enemy_dread_choir'||e.type==='enemy_dread_chorister'){
      if(n%3===2)return e.type==='enemy_dread_choir'?'doomVerse':'dreadHymn';
      return dist(s,e)>meleeReach(D.enemyActions[set[0]])?set[1]:set[0];
    }
    if(e.type==='enemy_drow_shadow_warden')return n%2?'wardenBash':'wardenCleave';
    if(e.type==='enemy_ninrorin_echo_shade')return n%2?'echoWail':'echoTouch';
    if(e.type==='enemy_nyx_shade_elemental'&&n%2)return 'shadeGrasp';
    if(e.type==='enemy_abyssal_riftstalker'||e.type==='enemy_ninrorin_phasewalker'){
      const flank=n%2&&!(e.blinkReady>s.adv.clock)&&backFlank(s,e);
      if(e.type==='enemy_ninrorin_phasewalker')return flank?'phaseBackstab':'action_ninrorin_phasewalker_phase_strike';
      return flank?'riftPounce':'riftClaw';
    }
    if(e.type==='enemy_blackstone_thrall')return set[0];
    if(e.type==='enemy_void_tick'&&n%2)return 'voidLeech';
    if(e.type==='enemy_oathless_shade'&&n%2)return 'oathDrain';
    if(e.type==='enemy_void_spitter')return n%2?'corrosiveVolley':'voidGlob';
    if(e.type==='enemy_ninrorin_void_acolyte')return n%2?'acolyteVoidLitany':'acolyteVoidBolt';
    if(e.type==='enemy_abyssal_lurker'&&n%2)return 'lurkerGrasp';
    if(e.type==='enemy_abyssal_void_reaver')return n%2?'reaverPhaseRend':'reaverSlash';
    if(e.type==='enemy_drow_shadowblade'&&n%2)return 'shadowDance';
    if(e.type==='enemy_corrupted_lich_shard')return n%3===2?'shardCallBones':'action_corrupted_lich_shard_void_shard';
    if(e.type==='enemy_corrupted_draconic_spawn')return n%2?'toxicBroodBreath':set[0];
    if(e.type==='enemy_blackstone_wyvern')return n%3===2?'wyvernBarbedSting':set[0];
    if(e.type==='enemy_draconic_void_wyrm'){
      if(n%3===2)return 'voidWyrmBreathBeam';
      return dist(s,e)>meleeReach(D.enemyActions[set[0]])?set[1]:set[0];
    }
    if(e.type==='enemy_draconic_ashspitter'){
      if(n%3===2)return 'action_draconic_ashspitter_ember_cloud';
      if(dist(s,e)>meleeReach(D.enemyActions[set[0]]))return set[1];
    }
    if(e.type==='enemy_corrupted_bone_knight'&&n%2)return 'corruptedCleave';
    if((e.type==='enemy_ninrorin_void_knight'||e.type==='enemy_veilkin_voidknight')&&n%2)return 'voidGreatsword';
    if(e.type==='enemy_deep_angler')return e.lureReady>s.adv.clock?set[0]:set[1];
    if(draconicGuardian(e)){
      if(e.phase===3&&!e.broodCalled)return 'guardianBrood';
      if(e.phase===2&&e.guardianStance!=='offense')return set[1];
      if(e.phase>=2)return 'guardianThrust';
      if(n%2===0&&dist(s,e)>meleeReach(D.enemyActions[set[0]]))return 'guardianThrust';
    }
    if(e.type==='enemy_gnome_wargolem'){
      if(n%3===0&&!(e.chargeReady>s.adv.clock))return 'wargolemSteam';
      return n%3===1?set[1]:set[0];
    }
    if(e.type==='enemy_undead_lich_acolyte'){
      if(!(e.summonReady>s.adv.clock))return summonId;
      return dist(s,e)<meleeReach(D.enemyActions[set[0]])&&n%2===0?set[0]:set[1];
    }
    if(e.type==='enemy_ember_tick')return 'action_ember_tick_burning_bite';
    if(e.boss&&gatePatterns[e.type]){
      const signature=gatePatterns[e.type][e.phase-1];
      if(e.gateOpening!==e.phase||n%2===0)return signature;
      if(e.phase===1&&summonId&&!(e.summonReady>s.adv.clock))return summonId;
      return gatePatterns[e.type][0];
    }
    if(e.boss&&!n){
      if(e.type==='enemy_cave_mite_queen'&&s.adv.floor===10)return 'miteBrood';
      if(e.type==='enemy_fungal_patriarch'&&s.adv.floor===20)return summonId||set[0];
    }
    if(e.type==='enemy_cindershard_wyrm'){
      if(!e.roared)return 'wyrmRoar';
      if(e.phase>=2&&(e.airborneUntil>s.adv.clock||n%2===0))return 'action_cindershard_wyrm_special';
      return n%2?'action_draconic_void_wyrm_tail_swipe':'action_cindershard_wyrm_melee';
    }
    if(e.elderPhase===1)return dist(s,e)>.09?(n%2?'claw':'action_draconic_elder_kin_elder_breath'):
      ['action_draconic_elder_melee','action_draconic_void_wyrm_tail_swipe','action_draconic_elder_kin_elder_breath'][n%3];
    if(e.elderPhase===2)return 'pounce';
    if(e.elderPhase===3&&summonId&&!(e.summonReady>s.adv.clock))return summonId;
    if(e.type==='enemy_gravedelver_artificer_lord'&&e.phase===3)return 'artificerOverload';
    if(summonId){
      const canSummon=(e.summonReady||0)<=s.adv.clock;
      return canSummon&&(dist(s,e)>.038||n%2)?summonId:set[0];
    }
    if(e.type==='enemy_ashwing_matriarch')return n%3===0?set[1]:n%3===1?'ashStorm':set[0];
    if(e.type==='enemy_cave_leaper'&&dist(s,e)>.038)return set[1];
    if(e.type==='enemy_construct_sentry'){
      if(dist(s,e)>.038)return set[1];
      if(!n)return set[0];
      return e.lastBeamUse===n?set[0]:set[1];
    }
    if(e.type==='enemy_glacier_maw'||e.type==='enemy_orc_warlord'||e.type==='enemy_ember_scorpion'||e.type==='enemy_runic_warbeast'){
      if(e.type==='enemy_orc_warlord'&&s.hp<maxHP(s.adv)*.30&&dist(s,e)<=.038)return set[0];
      const ready=(e.chargeReady||0)<=s.adv.clock;
      const close=e.type==='enemy_ember_scorpion'||e.type==='enemy_runic_warbeast'?meleeReach(D.enemyActions[set[0]]):.038;
      return ready&&(dist(s,e)>close||n%2)?set[1]:set[0];
    }
    if(!n&&e.arenaOpener)return e.arenaOpener;
    switch(e.type){
      case 'enemy_veilkin_voidassassin':{
        const canBlink=e.lastBlinkUse!==n&&!(e.blinkBlockedUntil>s.adv.clock||e.blinkReady>s.adv.clock);
        return canBlink&&backFlank(s,e)?voidBlink:set[0];
      }
      case 'boss_vel_karaum':return 'beam';
      case 'boss_cindrathel':{const mirror=mirrorBuild(s,e);return mirror.moves?.[n%mirror.moves.length]||mirror.move;}
      case 'boss_archivist_of_silence':return 'litany';
      case 'boss_ithryndor':{
        const moves=['claw','breath','pounce','quake'];
        return moves[e.openedPhase===e.phase?n%e.phase:e.phase-1];
      }
      case 'enemy_mirror_adept':return n%2&&!e.illusion?'images':'action_mirror_adept_reflective_bolt';
      case 'enemy_cracked_bone':return 'action_cracked_bone_bone_swing';
      default:{
        const primary=D.enemyActions[set[0]];
        const selected=primary&&!e.boss&&tactics.choose(e,D.enemies[e.type].move,set,D.enemyActions,dist(s,e),meleeReach(primary));
        return selected||set[n%Math.max(1,set.length)];
      }
    }
  }
  function magicalMove(move){
    if(move.code)return /^[MN]/.test(move.code);
    return [2,3,9].includes(move.kind)&&!!move.element&&move.element!=='physical';
  }
  function exposedFamiliars(s){
    const a=s.adv,r=a.rites;
    if(!r||r.floor!==a.floor||r.run!==a.run)return [];
    return Object.values(r.summons).filter(m=>m.until>a.clock);
  }
  function familiarInPath(s,shot,step){
    let nearest=null;
    for(const m of exposedFamiliars(s)){
      const dx=(m.x-shot.x)*caveWidth,dy=(m.y-shot.y)*caveHeight;
      const along=num(dx*shot.dx+dy*shot.dy,0,step);
      if(Math.hypot(dx-shot.dx*along,dy-shot.dy*along)<12&&sight(s,shot,m)){
        nearest=m;step=along;
      }
    }
    return nearest;
  }
  function advanceShots(s,f,dt){
    if(!f.shots?.length)return;
    const remaining=[];
    for(const shot of f.shots){
      const step=Math.min(shot.left,dt*shot.speed),to={x:shot.x+shot.dx*step/caveWidth,y:shot.y+shot.dy*step/caveHeight};
      const sx=(s.x-shot.x)*caveWidth,sy=(s.y-shot.y)*caveHeight;
      const along=num(sx*shot.dx+sy*shot.dy,0,step);
      const closest={x:shot.x+shot.dx*along/caveWidth,y:shot.y+shot.dy*along/caveHeight};
      const heroContact=!s.adv.dead&&Math.hypot(sx-along*shot.dx,sy-along*shot.dy)<13&&sight(s,shot,closest);
      if(s.adv.rites&&(shot.magic??(shot.element&&shot.element!=='physical'))){
        const m=familiarInPath(s,shot,heroContact?along:step);
        if(m){
          grim.rites.harmFamiliar(s,grimApi,m,shot.damage,shot,{art:shot.art,element:shot.element});
          continue;
        }
      }
      if(s.adv.rites&&grim.rites.shot(s,grimApi,shot,heroContact))continue;
      if(heroContact){
        const before=s.hp;
        const outcome={};
        // Os três projéteis da bruxa cobrem um leque. A sobreposição a curta distância
        // não deve cobrar três golpes completos pela mesma tentativa de defesa.
        const siblings=shot.volleyAt!=null;
        const damage=suffer(s,shot.damage*(shot.grazing?.25:1),shot.element,shot,outcome);
        if(siblings)for(const other of f.shots)if(other.id===shot.id&&other.volleyAt===shot.volleyAt)other.grazing=true;
        if(damage)lifeSteal(f.enemies.find(e=>e.id===shot.id),Math.min(damage,before));
        visual(s,damage?'impact':'deflect',shot,s,{art:shot.art,element:shot.element,amount:damage,creature:shot.creature,...outcome});
        if(damage)for(const status of shot.statuses)hostileStatus(s,status,shot.creature);
        continue;
      }
      if(shot.left>step&&sight(s,shot,to)){Object.assign(shot,to);shot.left-=step;remaining.push(shot);}
    }
    f.shots=remaining;
  }
  function meleeReach(action){
    return action.kind===0&&action.range>0?action.range*caveTilePixels/1280:0;
  }
  function contactTime(clock,duration,distance,attack){
    const projectile=(attack.kind===1||attack.kind===2)&&!attack.beamWidth;
    return clock+duration+(projectile?Math.max(0,distance*1280-13)/380:0);
  }
  function clashesWithPack(other,first,move,step,intervalo,siege){
    const pending=other.pending;
    const theirFirst=pending?.follow?pending.at:(other.contactAt??pending?.at);
    if(!Number.isFinite(theirFirst))return false;
    const theirMove=pending?.sweepPx&&namedMoves[pending.id];
    const theirs=theirMove?.sweep&&theirMove.kind===8?(pending.remaining??theirMove.combo):1;
    const ours=move.sweep&&move.kind===8?move.combo:1;
    for(let i=0;i<ours;i++)for(let j=0;j<theirs;j++){
      const oursAt=first+i*(move.comboInterval||.45),theirsAt=theirFirst+j*(theirMove?.comboInterval||.45);
      // A volta começa no tick que entrega o primeiro corte. Uma marca nova deve
      // comportar também essa quantização, sem deslocar um corte já anunciado.
      const tolerance=i||j||pending?.follow&&theirMove?.sweep?Math.min(.15,step):0;
      const gap=!siege&&(other.boss||D.enemies[other.type]?.mini) ? .38 : intervalo;
      if(Math.abs(oursAt-theirsAt)<gap+tolerance)return true;
    }
    return false;
  }
  // As áreas são travadas ao anunciar o golpe. A mesma lista alimenta o chão e o acerto.
  const pressureMoves={
    enemy_burrow_matron:['action_burrow_matron_special','physical',.88,42,54,3],
    enemy_cave_mite_queen:['action_cave_mite_queen_melee','physical',.90,39,54,3],
    enemy_meteor_ooze_king:['action_meteor_ooze_king_special','arcane',1,46,55,3],
    enemy_fungal_patriarch:['action_fungal_patriarch_melee','poison',1,42,45,3.5],
    enemy_packlord_ruvash:['action_packlord_ruvash_melee','physical',.8,39,53,3],
    enemy_fungal_tyrant_sprout:['action_fungal_tyrant_sprout_special','poison',.93,43,54,3],
    enemy_glacier_maw:['action_glacier_maw_melee','ice',.95,36,44,4],
    enemy_orc_kaand_ashcaller:['action_orc_drummer_special','fire',.92,40,54,3.2],
    enemy_scrounger_king:['action_scrounger_king_special','physical',.82,41,53,3],
    enemy_rimelock_colossus:['action_rimelock_colossus_melee','ice',1.02,37,54,3.8],
    enemy_cindershard_wyrm:['action_cindershard_wyrm_special','fire',.96,38,66,3.2]
  };
  function preparePressure(s,e,group){
    if(tactics.focusMask(e)&&!(e.chargeReady>s.adv.clock))return false;
    const a=s.adv,allies=e.pack&&group.filter(o=>o!==e&&o.pack===e.pack&&o.hp>0&&!o.sealed);
    const close=dist(s,e)*1280;
    let move=pressureMoves[e.type];
    // Marcar uma área fixa durante uma espera longa, sem interromper fases ou exposições.
    if(!move&&e.level&&!e.pending&&e.next>a.clock+.8&&tactics.parado?.(a)&&
       !(e.coreExposed>a.clock)&&!(e.pressureReady>a.clock)&&close<225&&sight(s,e,s)){
      const def=D.enemies[e.type],caster=def.move==='movement_caster_keep_away';
      const gate=e.boss&&e.type==='enemy_abyssal_gatekeeper'&&e.phase===1;
      const pesado=!e.boss&&/golem|bulwark/.test(e.type)&&close<105;
      if(gate||caster&&!e.boss||pesado){
        const id=D.sets[def.actionset]?.actions.find(k=>D.enemyActions[k]?.kind===(caster?2:0));
        if(id)move=[id,gate?'arcane':D.enemyActions[id].element||'physical',pesado?1.1:.87,
          gate?48:36,gate?46:Math.round(18+e.level*.27),gate?3.8:4.5];
      }
    }
    if(!move&&e.level&&a.floor<=50&&allies?.length&&!e.boss&&!D.enemies[e.type].mini&&
       !(e.next>a.clock)&&!(e.pressureReady>a.clock)&&!e.pending){
      // O arqueiro cobre a aproximação. O aliado próximo aproveita a abertura.
      const arrow=e.type==='enemy_thorn_archer',shield=e.type==='enemy_lava_bulwark';
      const physical=D.sets[D.enemies[e.type].actionset]?.actions.find(id=>D.enemyActions[id]?.kind===0);
      if(arrow||shield&&close<95||physical&&close<54&&allies.some(o=>o.pending||o.contactAt>a.clock-1.2)){
        move=[arrow?'action_thorn_archer_bleeding_arrow':shield?'action_lava_bulwark_heat_wave':physical,
          shield?'fire':'physical',arrow?.94:.75,arrow?35:32,Math.round(23+a.floor*.56),4];
      }
    }
    if(!e.uses&&['enemy_cave_mite_queen','enemy_fungal_patriarch','enemy_glacier_maw'].includes(e.type))return false;
    if(e.type==='enemy_glacier_maw'&&a.floor<40)return false;
    if(!move||!e.level||e.pressureReady>a.clock||e.recoverUntil>a.clock||
       e.landedUntil>a.clock||e.pending||e.postureStun>a.clock||dist(s,e)*1280>248)return false;
    const ice=e.type==='enemy_rimelock_colossus',fire=e.type==='enemy_cindershard_wyrm';
    if(e.type==='enemy_orc_kaand_ashcaller'&&(!e.pack||!group.some(o=>o!==e&&o.hp>0&&o.pack===e.pack&&dist(s,o)<.145)))return false;
    if(fire&&(!e.roared||e.phase===2&&!(e.breathed)||e.airborneUntil>a.clock))return false;
    if((e.type==='enemy_scrounger_king'||e.type==='enemy_burrow_matron'||e.type==='enemy_packlord_ruvash')&&close>78&&!(e.provokedUntil>a.clock))return false;
    const [id,element,duration,radiusPx,damage,cd]=move;
    const at=a.clock+duration;
    // O alcance da ameaça pode ultrapassar o grupo de IA próximo do herói.
    if(floorState(s).enemies.some(o=>o!==e&&o.hp>0&&!o.sealed&&o.pending&&Math.abs(o.pending.at-at)<.38))return false;
    const dx=(s.x-e.x)*caveWidth,dy=(s.y-e.y)*caveHeight,d=Math.hypot(dx,dy)||1;
    const areas=[{x:s.x,y:s.y,radiusPx}];
    const along=fire||ice&&(e.pressureCount||0)%2===0;
    const eixo=(e.boss||D.enemies[e.type].mini)&&tactics.vaivem?.(a);
    const ux=eixo?Number(eixo==='x'):(along?dx:-dy)/d,uy=eixo?Number(eixo==='y'):(along?dy:dx)/d;
    if(ice||fire)for(const side of [-1,1]){
      const offset=radiusPx*1.72*side;
      const p={x:s.x+ux*offset/caveWidth,y:s.y+uy*offset/caveHeight,radiusPx:radiusPx-4};
      if(sight(s,e,p))areas.push(p);
    }
    // Os dois primeiros guardiões dão margem para sobreviver a dois erros com 100 PV.
    const pressure=e.boss&&a.floor===10?Math.min(40,damage):
      e.boss&&a.floor===15?Math.min(43,damage):
      fire?Math.min(56,damage):!e.boss&&!D.enemies[e.type].mini?Math.min(43,damage):damage;
    e.pending={id,element,form:D.enemyActions[id].kind,duration,at,areas,x:s.x,y:s.y,pressure,
      ...(eixo&&(ice||fire)&&!e.riposte?{encadear:true}:{})};
    e.contactAt=at;e.pressureCount=(e.pressureCount||0)+1;e.pressureReady=at+cd;
    enemyCue(s,e,'especial');
    visual(s,'windup',e,s,{art:id,element,areas,duration,creature:e.type});
    return true;
  }
  function resolvePressure(s,e,p){
    const a=s.adv,art={art:p.id,element:p.element,creature:e.type,form:p.form,areas:p.areas,pressure:true,contactAt:p.at};
    visual(s,'release',e,p,art);
    const caught=p.areas.some(area=>dist(s,area)*1280<=area.radiusPx)&&sight(s,e,s);
    const before=s.hp;
    if(caught)suffer(s,p.pressure,p.element,e,art);
    const avoided=s.hp===before;
    if(p.encadear&&!art.guarded&&!e.riposte){
      e.riposte=true;e.pressureReady=a.clock+.62;
    }else if(!avoided&&!art.guarded&&(e.boss||D.enemies[e.type].mini)){
      // Um erro permite uma réplica anunciada. O segundo golpe encerra a sequência.
      if(!e.riposte&&e.type!=='enemy_glacier_maw'&&(e.type!=='enemy_fungal_patriarch'||tactics.parado?.(a))){e.riposte=true;e.pressureReady=a.clock+.62;}
      else e.riposte=false;
    }else e.riposte=false;
    if(e.boss&&!e.riposte&&!avoided&&!art.guarded&&tactics.parado?.(a)){
      // Ao terminar a dupla, abrir uma janela antes de marcar outra área.
      e.pressureReady=Math.min(e.pressureReady,a.clock+1.5);
      e.coreExposed=a.clock+1.15;
    }
    e.recoverUntil=a.clock+(e.riposte?.52:avoided?1.38:e.coreExposed>a.clock?1.15:.52);
    e.next=e.recoverUntil;
    if(!e.riposte&&(avoided||art.guarded))e.coreExposed=a.clock+(avoided?2.1:1.3);
    if(caught)visual(s,avoided?'deflect':'impact',e,s,{...art,amount:before-s.hp,down:a.dead});
    return a.dead?'Você caiu. Escolha como retornar.':'';
  }
  // A prioridade de impacto acompanha o inimigo ao reabrir durante uma disputa.
  const waitingForSlot=new WeakMap(),rotation=new WeakMap();
  function selectActive(a,visible){
    const limit=Math.min(7,5+Math.floor((a.floor-1)/25));
    const active=visible.slice(0,limit);
    // Revezar apenas a última vaga comum. O tempo fora de visão não conta.
    if(visible.length>limit&&!a.festivalMatch){
      let oldest=null;
      for(let i=limit;i<visible.length;i++){
        const e=visible[i];
        if(e.pending||e.boss||D.enemies[e.type].mini)continue;
        let entry=waitingForSlot.get(e);
        if(!entry||entry.last<a.clock-a.step-.001){
          entry={start:a.clock,last:a.clock};waitingForSlot.set(e,entry);
        }
        entry.last=a.clock;
        if(a.clock-entry.start>=3&&(!oldest||entry.start<oldest.start))oldest={e,start:entry.start};
      }
      const last=active[limit-1];
      if(!last.pending&&!last.boss&&!D.enemies[last.type].mini){
        const turn=rotation.get(a);
        if(turn?.until>a.clock&&visible.includes(turn.e,limit))active[limit-1]=turn.e;
        else if(oldest){
          active[limit-1]=oldest.e;
          rotation.set(a,{e:oldest.e,until:a.clock+.6});
        }
      }
    }
    for(const e of active)waitingForSlot.delete(e);
    return active;
  }
  function encounter(s,f,e,group){
    const a=s.adv,d=D.enemies[e.type],meteor=e.boss&&e.type==='enemy_meteor_ooze_king';
    monsterSchools.prepare(e,a.clock);
    monsterSchools.stance(e,s,caveFloor);
    if(e.type==='enemy_whisper_of_veyraath'&&dist(s,e)*1280<=6*caveTilePixels&&sight(s,e,s)){
      e.whisperSeconds=(e.whisperSeconds||0)+a.step;
      if(e.whisperSeconds>=10){e.whisperSeconds-=10;hostileStatus(s,'status_fear',e.type);visual(s,'release',e,s,{art:'whisperFear',element:'arcane',creature:e.type});}
    }
    if(e.type==='enemy_gnome_wargolem'){
      e.boilerHeat=(e.boilerHeat||0)+a.step;
      if(e.boilerHeat>=25){
        e.boilerHeat-=25;e.pending=null;e.coreExposed=e.overheatedUntil=a.clock+4;e.next=Math.max(e.next,e.overheatedUntil);
        visual(s,'release',e,e,{art:'wargolemOverheat',element:'lightning'});
      }
      if(e.overheatedUntil>a.clock)return '';
    }
    if(e.type==='enemy_cindershard_wyrm'){
      wyrmPhase(s,e);
      if(e.landedUntil>a.clock)return '';
    }
    if(e.breathRestUntil>a.clock||e.postureStun>a.clock||e.chargeMissUntil>a.clock||e.stingRecoverUntil>a.clock||e.type==='enemy_ashwing_matriarch'&&e.landedUntil>a.clock)return '';
    if(meteor){meteorPhase(s,e);if(e.phaseReady)return '';}
    if(e.boss&&gatePatterns[e.type]||draconicGuardian(e))gateTransition(s,e);
    const set=D.sets[meteor?meteorKits[e.phase]:d.actionset]?.actions||[];
    if(e.type==='enemy_gravedelver_artificer_lord'){
      artificerPhase(a,e);
      if(e.phase===3&&e.coreExposed>a.clock)return '';
    }
    if(e.illusion){
      const caster=f.enemies.find(other=>other.id===e.mirrorOf);
      if(!caster?.hp){e.hp=0;e.dead=true;return '';}
      if(Number.isFinite(e.mirrorX)&&Number.isFinite(e.mirrorY))
        moveOnFloor(s,e,e.x+caster.x-e.mirrorX,e.y+caster.y-e.mirrorY);
      e.mirrorX=caster.x;e.mirrorY=caster.y;return '';
    }
    if(e.reassembleAt){
      if(a.clock<e.reassembleAt)return '';
      e.reassembleAt=0;e.hp=Math.ceil(e.maxHp*.25);e.next=a.clock+.35;
      if(e.type==='enemy_undead_shambler')visual(s,'release',e,e,{art:'shamblerRise',element:'arcane',creature:e.type});
    }
    if(e.type==='enemy_gravelborn_twins'){
      const sibling=f.enemies.find(other=>other!==e&&other.type===e.type);
      if(sibling?.hp>0)e.hp=Math.min(e.maxHp,e.hp+e.maxHp*.012*a.step);
      else if(sibling&&!e.enraged){e.enraged=true;e.next=a.clock;}
    }
    const summonId=e.type==='enemy_undead_lich_acolyte'?'lichRaiseBones':e.boss&&set.find(id=>{
      const move=D.enemyActions[id];
      return move?.kind===10&&move.range>0&&D.enemies[move.summon];
    });
    const duel=e.boss||d.mini;
    if(duel&&!e.pending&&e.recoverUntil>a.clock)return '';
    if(support.act(s,f,e))return '';
    if(!e.pending&&(e.riposte&&e.pressureReady>a.clock||preparePressure(s,e,group)))return '';
    let actId=creatureAction(s,e,set,summonId),boneSites;
    // O tambor precisa de um aliado ao alcance, não de contato com o herói.
    if(e.type==='enemy_orc_drummer'&&!e.pending){
      const call=set[1],radius=frenzyRadius[call]*.035;
      const ally=f.enemies.some(o=>o!==e&&o.hp>0&&!o.sealed&&!neutral(s,o)&&
        !(o.frenzyUntil>a.clock)&&dist(o,e)<=radius&&sight(s,e,o));
      actId=ally&&!(e.callReady>a.clock)?call:set[0];
    }
    if(actId==='shardCallBones'&&!e.pending&&a.clock>=e.next){
      boneSites=bonePads(s,e,f);
      if(!boneSites.length)actId='action_corrupted_lich_shard_void_shard';
    }
    if(e.elderPhase===3&&e.landedUntil>a.clock)return '';
    const move=e.elderPhase===2||e.airborneUntil>a.clock?'movement_floating_orbit':d.move||'movement_ground_chase';
    // O flanco de sombra ataca durante o intervalo do sopro, sem sobrepor os dois contatos.
    if(!e.pending&&e.type==='enemy_drow_shadowblade'&&e.pack&&e.next<=a.clock&&
       group.some(o=>o.pack===e.pack&&o.breathRestUntil>a.clock))actId='shadowDance';
    if(!e.pending&&e.type==='enemy_draconic_wyrmling'&&!e.uses&&e.pack&&
       group.some(o=>o.pack===e.pack&&o.type==='enemy_drow_shadowblade'))actId='sparkBreath';
    if(!e.pending&&tactics.focusMask(e)&&!(e.chargeReady>a.clock))actId='meteorLunge';
    // Aberturas e transições pertencem à criatura. Intercale escolas entre os padrões.
    const basicSlot=actId==='acolyteVoidBolt'||/_(melee|ranged)$/.test(actId);
    const rotationSlot=e.uses%4===3&&!(e.gateOpening!==e.phase&&gatePatterns[e.type])&&
      actId!==summonId&&e.elderPhase!==2&&!(e.airborneUntil>a.clock)&&!e.phaseReady;
    if(!e.pending&&(e.boss?rotationSlot:basicSlot||rotationSlot)){
      const school=monsterSchools.choose(e,a,dist(s,e)*1280,caveTilePixels);
      if(school&&sight(s,e,s))actId=school;
    }
    const attack=namedMoves[actId]||D.enemyActions[actId]||{name:'Ataque',kind:0,range:1,cd:2.6,windup:.55};
    const schoolRank=monsterSchools.moves[actId]?monsterSchools.rank(e,attack.code):0;
    // Um morcego pode circular como atirador, mas precisa se aproximar para morder.
    const ranged=[1,2,3,9].includes(attack.kind);
    const broodOpening=!e.uses&&(actId==='miteBrood'||e.boss&&a.floor===20&&actId==='action_fungal_patriarch_special'||e.boss&&e.type==='enemy_gravedelver_artificer_lord'&&e.phase===1&&actId===summonId);
    // O chamado se anuncia no corpo do chefe assim que o grupo vê o jogador.
    // A invocação não causa dano direto nem aumenta o alcance das chicotadas.
    const openingRange=broodOpening?.28:!e.uses&&e.arenaOpener===actId?e.openingRange:0;
    const dive=actId==='action_ashwing_matriarch_special';
    const approachCharge=actId==='action_glacier_maw_special'||actId==='action_orc_warlord_special';
    const rangedSummon=actId==='witchMirrorVeil'||!!summonId&&actId===summonId||actId==='guardianBrood'||actId==='shardCallBones';
    const blink=actId===voidBlink||attack.blink;
    const scorpionCharge=e.type==='enemy_ember_scorpion'&&actId==='action_ember_scorpion_special';
    const markedTiles=attack.groundRadius||(attack.targetRadius||attack.beamWidth||attack.landingRadius||attack.zone||attack.sweep||attack.cone||attack.meteorRain?attack.range:0);
    const markedRange=(scorpionCharge||attack.chargeWidth?attack.range:markedTiles)*caveTilePixels/1280;
    const contact=meleeReach(attack);
    // Duas solas em contato lateral ocupam 16 px; o último passo pode parar a uma fração de pixel delas.
    const range=actId==='action_orc_drummer_special' ? .3 : markedRange||(blink||dive||actId==='ashStorm'?2.5*caveTilePixels/1280:0)||openingRange||(contact?Math.max(contact,17/1280):e.elderPhase===2?.16:ranged||approachCharge||rangedSummon?num((attack.range||4)*.035,.08,.18):.038);
    const distance=dist(e,s);
    if(e.distracted>a.clock)return '';
    if(e.pending){
      if(a.clock<e.pending.at)return '';
      const destination=e.pending,action=namedMoves[destination.id]||D.enemyActions[destination.id]||attack;e.pending=null;
      if(monsterSchools.moves[destination.id]&&!destination.follow){
        if(!monsterSchools.release(e,action,a.clock)){e.next=a.clock+.45;return '';}
        visual(s,'grimPulse',e,destination,{art:action.art,code:action.code,rank:destination.rank||1,step:0,
          radius:destination.radiusPx||destination.sweepPx||destination.conePx||24,enemy:true});
      }
      if(destination.pressure){
        // Distração e atordoamento podem sincronizar golpes anunciados em momentos distintos.
        // Cancele o excesso e exija outro aviso antes da próxima tentativa.
        if(f.enemies.some(o=>o!==e&&o.pressureAt>a.clock-.38)){
          e.riposte=false;e.pressureReady=a.clock+.6;e.next=e.pressureReady;
          return '';
        }
        e.pressureAt=a.clock;
        return resolvePressure(s,e,destination);
      }
      if(destination.id==='action_cindershard_wyrm_special')e.breathed=true;
      const art={art:destination.id,element:destination.element||action.element,form:action.kind,creature:e.type};
      if(destination.rank)art.rank=destination.rank;
      if(destination.follow&&destination.remaining)art.step=Math.max(0,(action.combo||action.projectiles||1)-destination.remaining);
      if(destination.id==='mirrorRiposte'||duel&&(destination.sweepPx||destination.chargeWidth||destination.beamWidth||destination.conePx))art.contactAt=destination.at;
      if(destination.radiusPx)art.radiusPx=destination.radiusPx;
      if(destination.beamWidth)art.beamWidth=destination.beamWidth;
      if(destination.conePx)art.conePx=destination.conePx;
      if(destination.areas)art.areas=destination.areas;
      if(destination.chargeWidth)art.chargeWidth=destination.chargeWidth;
      if(destination.sweepPx){art.sweepPx=destination.sweepPx;art.returnSwing=destination.returnSwing??!!destination.follow;}
      if(destination.sweepPx&&action.kind===8)e.contactAt=a.clock;
      if(destination.lanes)art.lanes=destination.lanes;
      if(destination.chargeWidth)e.stingRecoverUntil=a.clock+action.recovery;
      if(destination.execution)art.execution=true;
      visual(s,'release',e,destination,art);
      const apoiado=e.pack&&f.enemies.some(outro=>outro!==e&&outro.pack===e.pack&&outro.hp>0&&
        !outro.sealed&&!neutral(s,outro)&&dist(outro,e)<.13&&sight(s,outro,e));
      e.next=a.clock+(tactics.intervalo?.(e,action,apoiado,a)??tactics.recovery(e,action,apoiado,a.clock));
      if(!destination.follow)e.uses=(e.uses||0)+1;
      if(destination.beamWidth)e.lastBeamUse=e.uses;
      if(e.type==='boss_ithryndor'&&!destination.follow)e.openedPhase=destination.phase||1;
      if(destination.gatePhase)e.gateOpening=destination.gatePhase;
      if(!destination.follow&&(destination.chargeWidth||destination.id==='action_glacier_maw_special'||destination.id==='action_orc_warlord_special'))e.chargeReady=a.clock+action.cd;
      if(summonId&&destination.id===summonId)e.summonReady=a.clock+action.cd;
      if(destination.id==='lichRaiseBones')e.next=a.clock+action.recovery;
      if(e.elderPhase===3&&destination.id===summonId)e.coreExposed=e.landedUntil=a.clock+5;
      e.recoverUntil=a.clock+(action.recovery||.45);
      if(e.elderPhase&&destination.id==='pounce'){
        e.recoverUntil=a.clock+D.elderBalance.landing;
        e.coreExposed=Math.max(e.coreExposed||0,e.recoverUntil);
        e.next=Math.max(e.next,e.recoverUntil);
      }
      if(duel&&destination.sweepPx&&action.kind===0){
        e.recoverUntil=Math.max(e.recoverUntil,a.clock+.72);
        e.next=Math.max(e.next,e.recoverUntil);
      }
      if(e.elderPhase)e.next=a.clock+(e.next-a.clock)*D.elderBalance.interval;
      if(e.boss&&a.floor===101&&finalGuardians.includes(e.type)&&!destination.follow){
        e.recoverUntil=Math.max(e.recoverUntil,a.clock+D.sourceBalance.recovery);
        e.next=Math.max(e.next,e.recoverUntil);
      }
      if(destination.id==='sparkBreath')e.breathRestUntil=e.recoverUntil;
      if(destination.lanes)e.coreExposed=e.recoverUntil;
      if(destination.id==='action_deep_angler_special'){
        e.lureReady=a.clock+action.cd;
        e.next=a.clock+Math.max(.9,action.recovery);
      }
      if(draconicGuardian(e)){
        if(destination.id==='guardianThrust'){
          e.guardianStance='defense';e.coreExposed=e.recoverUntil;
        }else if(destination.id==='action_draconic_guardian_special'&&e.phase===2){
          e.guardianStance='offense';e.next=a.clock+.55;
        }
        // Uma ação anunciada na fase anterior ainda termina e recupera. Sua recarga
        // não pertence ao chamado de abertura da terceira fase.
        if(e.phase===3&&!e.broodCalled&&destination.id!=='guardianBrood')e.next=e.recoverUntil;
        if(destination.id==='guardianBrood'){
          for(let i=0;i<2;i++){
            const id=e.id+'-guardian-brood-'+i;
            if(f.enemies.some(other=>other.id===id))continue;
            const pad=gatePads(s,e,f).find(p=>gateFloorFree(s,e,f,p)&&caveFloor.separado(p,s));
            if(!pad)break;
            f.enemies.push(makeEnemy(action.summon,id,pad.x,pad.y,a.floor));
          }
          e.broodCalled=f.enemies.some(other=>other.id===e.id+'-guardian-brood-1');
          return '';
        }
      }
      if(action.zone){
        const distance=dist(destination,s)*1280;
        if(e.type==='enemy_abyssal_gatekeeper'){
          const safe=distance>destination.radiusPx||distance<=destination.safeRadiusPx||a.grace>a.clock;
          e.coreExposed=a.clock+(safe?1.2:.48);
          e.next=Math.min(e.next,a.clock+1.62);
        }
        if(destination.id==='gateErosion')e.gateErosions=(e.gateErosions||0)+1;
        if(distance>destination.radiusPx||distance<=(destination.safeRadiusPx||-1)||!sight(s,e,s))return '';
        if(destination.id==='heraldInversion'){
          if(a.grace<=a.clock)hostileStatus(s,'status_confusion_lite');
          return '';
        }
        if(destination.id==='gatePortal'){
          if(a.grace<=a.clock&&destination.landing&&gateFloorFree(s,e,f,destination.landing))Object.assign(s,destination.landing);
          return '';
        }
        const raw=Math.ceil(enemyDamage(e,action.damage)*.65*(1+.1*e.phase));
        const hpBefore=s.hp,damage=suffer(s,raw,action.element,e,art);
        visual(s,damage?'impact':'deflect',e,s,{...art,amount:hpBefore-s.hp,down:a.dead});
        if(damage&&!a.dead&&destination.id==='heraldRift'&&destination.landing&&gateFloorFree(s,e,f,destination.landing))Object.assign(s,destination.landing);
        return a.dead?'Você caiu. Escolha como retornar.':'';
      }
      if(destination.id==='starfallGravityWell'){
        e.gravityPullUntil=a.clock+1.5;e.gravityPullNext=a.clock;
        visual(s,'release',e,e,{art:'starfallGravityWell',element:'arcane',radiusPx:4*caveTilePixels,duration:1.5,creature:e.type});
        return '';
      }
      if(destination.id==='starfallMeteorRain'){
        const areas=destination.areas||[{x:destination.x,y:destination.y,radiusPx:24}];
        for(const [index,area] of areas.entries())(f.blasts||=[]).push({kind:'meteor',id:e.id+'-meteor-'+e.uses+'-'+index,
          creature:e.type,x:area.x,y:area.y,remaining:.45+index*.18,duration:.45+index*.18,radiusPx:area.radiusPx||24,
          damage:Math.ceil(enemyDamage(e,attack.damage)*.55),element:'arcane'});
        return '';
      }
      if(destination.id==='pyromancerWall'){
        e.wallReady=a.clock+action.cd;
        e.next=e.recoverUntil;
        const lane=destination.lanes?.[0];
        if(lane)(f.hazards||=[]).push({id:e.id+'-wall-'+e.uses,art:'pyromancerWall',x:lane.x,y:lane.y,tx:lane.tx,ty:lane.ty,
          width:8,damage:Math.ceil(enemyDamage(e,attack.damage)*.55),element:'fire',status:'status_burn',start:a.clock,end:a.clock+4,next:a.clock+.25});
        return '';
      }
      if(destination.id==='wyrmRoar'){
        e.roared=true;
        if(dist(e,s)<=.11&&sight(s,e,s)&&!(a.grace>a.clock))hostileStatus(s,'status_fear');
        return '';
      }
      if(action.kind===4){
        if(e.type==='enemy_verdant_mite'||e.type==='enemy_void_brood_larva'){
          const swarm=f.enemies.filter(other=>other.type===e.type&&other.hp>0&&!other.sealed&&dist(e,other)*1280<=3*caveTilePixels);
          if(swarm.length>=3)for(const ally of swarm){
            ally.frenzyUntil=a.clock+5;
            visual(s,'release',e,ally,{art:'status_frenzy',element:'arcane',creature:e.type});
          }
          return '';
        }
        if(destination.id==='action_orc_drummer_special'){
          e.callReady=a.clock+action.cd;
          e.next=Math.max(e.recoverUntil,a.clock+1.2);
        }
        const radius=frenzyRadius[destination.id];
        if(radius){
          const allies=f.enemies.filter(other=>other!==e&&other.hp>0&&!other.sealed&&!neutral(s,other)&&dist(e,other)<=radius*.035);
          allies.sort((x,y)=>Number(x.frenzyUntil>a.clock)-Number(y.frenzyUntil>a.clock)||x.hp/x.maxHp-y.hp/y.maxHp||dist(e,x)-dist(e,y));
          if(allies.length){
            allies[0].frenzyUntil=a.clock+5;
            visual(s,'release',e,allies[0],{art:'status_frenzy',element:'arcane',creature:e.type});
          }
          return '';
        }
        e.hp=Math.min(e.maxHp,e.hp+Math.max(2,Math.round(e.maxHp*.08)));
        e.wounded=0;return '';
      }
      if(action.kind===10){
        const images=destination.id==='images'||destination.id==='witchMirrorVeil';
        const foundry=e.type==='enemy_gravedelver_artificer_lord';
        if(foundry){
          e.summonReady=a.clock+12;
          e.coreExposed=a.clock+1.65;
          e.next=Math.max(e.next,e.coreExposed);
        }
        const minion=images?e.type:D.enemies[action.summon]?action.summon:f.enemies.find(other=>!other.boss)?.type;
        const cap=Math.max(44,(f.population?.total||0)+4);
        const available=Math.min(action.extra||1,tactics.summonRoom(f.enemies));
        for(let i=0;minion&&i<available;i++){
          // Os mortos da população original permanecem no snapshot. Só lacaios temporários cedem a vaga.
          let slot=f.enemies.length;
          if(slot>=cap){
            slot=f.enemies.findIndex(other=>other.hp===0&&/-add\d+-\d+$/.test(other.id));
            if(slot<0)break;
          }
          const pad=destination.bonePads?destination.bonePads[i]:summonPad(s,e,f,minion,i%2?-1:1);
          if(!pad||destination.bonePads&&!bonePadFree(s,e,f,pad))continue;
          const add=makeEnemy(minion,e.id+'-add'+e.uses+'-'+i,pad.x,pad.y,a.floor);
          // Uma criatura de emboscada chamada em combate já viu o alvo.
          if(D.enemies[minion].move==='movement_treasure_idle_ambush')add.provokedUntil=a.clock+4;
          if(foundry){
            // As sentinelas temporárias saem da forja em sequência, com casco incompleto.
            add.hp=add.maxHp=Math.ceil(add.maxHp*.55);
            add.next=a.clock+1.1+i*1.7;
            add.forgePrototype=true;
            add.pack=e.id+'-forge';
          }
          if(images){add.illusion=true;add.hp=add.maxHp=1;add.mirrorOf=e.id;add.mirrorX=e.x;add.mirrorY=e.y;}
          f.enemies[slot]=add;
        }
        if(destination.id==='witchMirrorVeil'){
          e.mirrorReady=a.clock+action.cd;
          e.next=e.recoverUntil;
        }
        return '';
      }
      const elderArea=e.elderPhase&&destination.radiusPx&&(destination.id==='pounce'||destination.id==='action_draconic_elder_kin_elder_breath');
      // O empurrão da investida não pode tirar a vítima do próprio impacto.
      const atContact=destination.chargeWidth||action.landingRadius?{x:s.x,y:s.y}:s;
      const guardSource=destination.chargeWidth||action.landingRadius||elderArea||destination.id==='action_ashwing_matriarch_special'?{x:e.x,y:e.y}:e;
      if(destination.flank&&(destination.id===voidBlink||action.blink)){
        e.blinkReady=a.clock+action.cd;e.lastBlinkUse=e.uses;
        if(!blinkLanding(s,e,destination))return '';
        e.x=destination.x;e.y=destination.y;
      }else if([5,6,7,11].includes(action.kind))moveOnFloor(s,e,num(destination.x,.08,.92),num(destination.y,.08,.91));
      if(destination.id==='meteorLunge'&&e.phase>=2&&s.village?.party?.length){
        const group=globalThis.GrupoCampanha||require('./grupo-campanha.js');
        const ally=group.members(s)[0];
        if(ally&&group.orderState(s)?.order!=='retreat'){
          const dx=(e.x-guardSource.x)*caveWidth,dy=(e.y-guardSource.y)*caveHeight;
          const x=(ally.x-guardSource.x)*caveWidth,y=(ally.y-guardSource.y)*caveHeight;
          const t=num((dx*x+dy*y)/(dx*dx+dy*dy||1),0,1);
          if(Math.hypot(x-t*dx,y-t*dy)<=destination.chargeWidth){
            if(a.grimWard?.id==='C23'&&a.barrier>0&&dist(s,ally)*1280<=105){
              grim.credit(a,a.grimWard);
              visual(s,'deflect',s,ally,{art:'meteorLunge',element:'physical'});
            }else{
              a.partyStunnedUntil=a.clock+2.5;
              visual(s,'impact',e,ally,{art:'meteorLunge',element:'physical'});
            }
          }
        }
      }
      if(action.landingRadius&&destination.radiusPx){
        // A colisão pode parar o atacante exatamente na borda do pouso.
        const radius=destination.radiusPx+1e-7;
        const missed=dist(atContact,destination)*1280>radius||dist(e,destination)*1280>radius||!sight(s,e,s)||a.grace>a.clock;
        if(missed){
          e.chargeMissUntil=e.recoverUntil=a.clock+action.missRecovery;
          e.next=Math.max(e.next,e.recoverUntil);return '';
        }
      }
      if(destination.id==='ashStorm'){
        if(dist(e,s)*1280<=destination.radiusPx&&sight(s,e,s)&&a.grace<=a.clock)a.ashBlindUntil=a.clock+1;
        return '';
      }
      if(destination.id==='action_ashwing_matriarch_special'){
        e.airborneUntil=0;e.landedUntil=a.clock+3;e.coreExposed=e.landedUntil;e.next=e.landedUntil;
        if(dist(e,s)*1280>(destination.radiusPx||caveTilePixels))return '';
      }
      const warlordCharge=destination.id==='action_orc_warlord_special';
      if(warlordCharge&&(dist(e,s)>.038||!sight(s,e,s))){
        e.chargeMissUntil=e.recoverUntil=a.clock+3.5;
        e.next=Math.max(e.next,e.recoverUntil);
        return '';
      }
      const count=destination.chargeWidth?1:[8,11].includes(action.kind)?(action.combo||2):([1,2].includes(action.kind)?action.projectiles||1:1);
      const legacyFlurry=destination.id==='action_veilkin_blademaster_special'&&!destination.sweepPx;
      const remaining=(destination.remaining??(legacyFlurry?D.enemyActions[destination.id].combo:count))-1;
      if(remaining>0){
        const interval=action.comboInterval||(destination.sweepPx ? .45 : .32);
        e.pending={...destination,remaining,follow:true,at:a.clock+interval,duration:interval};
        if(destination.id==='shadowDance')e.pending.returnSwing=remaining%2===0;
        if(!warlordCharge&&!destination.sweepPx&&[8,11].includes(action.kind)){e.pending.x=s.x;e.pending.y=s.y;}
      }
      const impact=[1,2,3,9].includes(action.kind)?destination:e;
      const echo=e.type==='boss_cindrathel'?mirrorBuild(s,e).power:0;
      const phasePower=meteor?1+.15*(e.phase-1):1+.10*e.phase;
      // Avisos de versões anteriores já assumiam a curva linear, inclusive em combos salvos.
      const depthBonus=destination.depthBonus??Math.max(0,(e.level||1)-1)*.16;
      const potencia=enemyDamage(e,action.damage||d.damage||4,depthBonus);
      const direto=e.boss&&e.level&&!a.festivalMatch&&action.kind===0&&!action.heavyPower;
      // A ficha dos guardiões finais já traz golpes fortes. A curva converge
      // para o multiplicador original sem inverter a ordem de força dos golpes.
      const reforco=direto?Math.min(potencia*.77,Math.max(0,(62-potencia)*.40)):0;
      const impacto=potencia*.65+reforco;
      let raw=Math.max(1,impacto*phasePower+echo*.3);
      if(monsterSchools.moves[destination.id])raw*=(action.power||1)*(1+.08*((destination.rank||1)-1));
      // Especial já em preparação num save antigo conserva o impacto anterior.
      const marked=destination.duration>=action.windup&&(!(action.groundRadius||action.targetRadius||action.landingRadius)||destination.radiusPx)&&(!action.beamWidth||destination.beamWidth)&&(!action.chargeWidth||destination.chargeWidth);
      if(action.heavyPower&&(marked||destination.sweepPx&&destination.id!=='mirrorRiposte')){
        // Golpes pesados já têm multiplicador próprio e janela de esquiva calibrada.
        const floorBonus=Math.max(0,(e.level||1)-1)*.16;
        raw=(action.damage+floorBonus)*action.heavyPower*(e.eliteAffix?1.25:1);
      }
      if(e.forgePrototype)raw*=.68;
      if(destination.voices){
        const count=f.enemies.filter(other=>other.hp>0&&!other.sealed&&destination.voices.includes(other.id)).length;
        art.fracaoCoro=count/3;
        raw*=art.fracaoCoro;
      }
      if(action.backBonus&&destination.flank){
        const axis=direction(s);
        if(axis.x*(e.x-s.x)*caveWidth+axis.y*(e.y-s.y)*caveHeight<0)raw*=action.backBonus;
      }
      if(destination.execution&&s.hp<maxHP(a)*.30)raw*=2;
      if(action.element==='fire')raw-=modifier(s,'FireHeatResistFlat')*.22+(a.ranks.survival_heat_temper||0);
      if(action.element==='ice')raw-=a.ranks.survival_cold_habit||0;
      if(!destination.beamWidth&&(action.kind===1||action.kind===2)){
        const dx=(destination.x-e.x)*caveWidth,dy=(destination.y-e.y)*caveHeight,angle=Math.atan2(dy,dx);
        const spread=count>1?(count-1-remaining-(count-1)/2)*.09:0;
        for(const offset of action.volley||[spread]){
          (f.shots||=[]).push({id:e.id,creature:e.type,boss:!!e.boss,eliteAffix:e.eliteAffix,art:destination.id,x:e.x,y:e.y,
            ...(e.elderPhase?{elderPhase:e.elderPhase,level:e.level}:{}),
            dx:Math.cos(angle+offset),dy:Math.sin(angle+offset),left:Math.max(140,Math.hypot(dx,dy)+48),
            ...(destination.id==='action_veilkin_witch_ranged'&&e.level<=50?{volleyAt:a.clock}:{}),
            magic:magicalMove(action),speed:destination.id==='beam'?700:380,damage:Math.ceil(destination.reflectedPower??raw*(destination.follow?.55:1)),element:art.element,
            statuses:[...new Set([action.debuff,...Array.isArray(action.statuses)?action.statuses:[]].filter(Boolean))]});
        }
        return '';
      }
      if(a.rites&&magicalMove(action)){
        for(const m of exposedFamiliars(s)){
          if(!sight(s,e,m))continue;
          const inside=line=>{
            const dx=(line.tx-line.x)*caveWidth,dy=(line.ty-line.y)*caveHeight,len=Math.hypot(dx,dy);
            if(len<1)return false;
            const x=(m.x-line.x)*caveWidth,y=(m.y-line.y)*caveHeight,along=(dx*x+dy*y)/len;
            return along>=0&&along<=(destination.conePx||len)&&Math.abs(x*dy-y*dx)/len<=(destination.conePx?8+.32*along:destination.beamWidth);
          };
          const hit=destination.lanes?destination.lanes.some(inside):
            destination.beamWidth||destination.conePx?inside({x:guardSource.x,y:guardSource.y,tx:destination.x,ty:destination.y}):
            destination.radiusPx&&dist(destination,m)*1280<=destination.radiusPx;
          if(hit)grim.rites.harmFamiliar(s,grimApi,m,raw*(destination.follow?.55:1),e,art);
        }
      }
      if(destination.flank&&dist(e,s)*1280>(destination.radiusPx||1.5*caveTilePixels))return '';
      if(destination.lanes){
        const hitLane=destination.lanes.some(line=>{
          const dx=(line.tx-line.x)*caveWidth,dy=(line.ty-line.y)*caveHeight,len=Math.hypot(dx,dy);
          if(len<1)return false;
          const x=(s.x-line.x)*caveWidth,y=(s.y-line.y)*caveHeight,along=(dx*x+dy*y)/len;
          return along>=0&&along<=len&&Math.abs(x*dy-y*dx)/len<=destination.beamWidth;
        });
        if(!hitLane)return '';
      }else if(destination.beamWidth||destination.chargeWidth){
        const dx=(destination.x-guardSource.x)*caveWidth,dy=(destination.y-guardSource.y)*caveHeight,len=Math.hypot(dx,dy);
        if(len<1)return '';
        const x=(atContact.x-guardSource.x)*caveWidth,y=(atContact.y-guardSource.y)*caveHeight,along=(dx*x+dy*y)/len;
        if(along<0||along>len+1e-7||Math.abs(x*dy-y*dx)/len>(destination.chargeWidth||destination.beamWidth))return '';
        if(destination.chargeWidth&&along>dist(guardSource,e)*1280+(action.tipReach||destination.chargeWidth))return '';
      }else if(destination.sweepPx){
        const forwardX=(destination.x-e.x)*caveWidth,forwardY=(destination.y-e.y)*caveHeight;
        const dx=(s.x-e.x)*caveWidth,dy=(s.y-e.y)*caveHeight;
        if(Math.hypot(dx,dy)>destination.sweepPx||dx*forwardX+dy*forwardY<0)return '';
      }else if(elderArea||(action.groundRadius||action.targetRadius)&&destination.radiusPx){
        if(dist(destination,s)*1280>destination.radiusPx)return '';
      }else if(destination.conePx){
        const dx=(destination.x-e.x)*caveWidth,dy=(destination.y-e.y)*caveHeight,len=Math.hypot(dx,dy)||1;
        const x=(s.x-e.x)*caveWidth,y=(s.y-e.y)*caveHeight,forward=(dx*x+dy*y)/len;
        if(destination.id==='action_cindershard_wyrm_special'&&e.phase===2)e.airborneUntil=a.clock+3;
        if(forward<0||forward>destination.conePx||Math.abs(x*dy-y*dx)/len>8+.32*forward)return '';
      }else{
        const reach=meleeReach(action)*1.2||(action.kind===9?.11:.075);
        // A rolagem pode ter saído completamente da mordida antes do contato.
        const roll=dodgeWindows.get(a);
        if(roll&&raw>0&&a.grace>a.clock&&dist(impact,roll.from)<=reach&&sight(s,e,roll.from))
          rewardDodge(s,destination.at);
        if(dist(impact,s)>reach)return '';
      }
      if(!sight(s,e,s))return '';
      const hpBefore=s.hp;
      const damage=suffer(s,Math.ceil(raw*(destination.follow?.55:1)),action.element,e,art,guardSource);
      const previousEnemyHP=e.hp;
      lifeSteal(e,Math.min(damage,hpBefore),action.lifeSteal);
      if(e.hp>previousEnemyHP)art.healed=e.hp-previousEnemyHP;
      visual(s,damage?'impact':'deflect',e,s,{...art,amount:hpBefore-s.hp,down:a.dead});
      if(damage){
        if(action.drainVigor&&!a.dead){
          s.energy=Math.max(0,s.energy-action.drainVigor);
          if(!s.energy&&guardActive(s))endGuard(s);
          crisis(s);
        }
        if(destination.id==='action_reality_render_special'&&destination.chargeWidth)a.silenceUntil=a.clock+2;
        if(destination.id===voidBlink&&destination.flank&&!facingAttack(s,e))a.silenceUntil=a.clock+2;
        if((!destination.sweepPx||!remaining)&&(action.statusChance==null||rng(a.world+'|'+e.id+'|'+destination.id+'|'+e.uses)()<action.statusChance)){
          const previousRoot=a.rootUntil;
          for(const status of new Set([action.debuff,...Array.isArray(action.statuses)?action.statuses:[]]))hostileStatus(s,status,e.type);
          if(action.pullTiles&&!a.dead&&a.rootUntil!==previousRoot&&a.rootUntil>a.clock){
            const gap=dist(s,e)*1280;
            const fraction=gap>0?Math.min(1,action.pullTiles*caveTilePixels/gap):0;
            moveOnFloor(s,s,s.x+(e.x-s.x)*fraction,s.y+(e.y-s.y)*fraction);
          }
        }
        if((action.pushTiles&&!a.dead||action.kind===9||action.kind===11)&&!(a.stableUntil>a.clock)){
          const factor=(1-stabilityBonus(a))*(1-modifier(s,'PostureTakenReductionPercent'))*(1-modifier(s,'KnockbackResistPercent'))*(1-[0,.15,.20,.25][rhythmRank(a,'kanthor')]);
          if(action.pushTiles){
            const gap=dist(s,e)*1280;
            if(gap>0){
              const fraction=action.pushTiles*caveTilePixels*factor/gap;
              moveOnFloor(s,s,s.x+(s.x-e.x)*fraction,s.y+(s.y-e.y)*fraction);
            }
          }else{
            const k=.012*factor/caveFloor.escala;
            moveOnFloor(s,s,num(s.x+Math.sign(s.x-e.x)*k,.08,.92),num(s.y+Math.sign(s.y-e.y)*k,.08,.91));
          }
        }
        effect(s,'hit',e,s,art);return a.dead?'Você caiu. Escolha como retornar.':'';
      }
      return '';
    }
    // A linha de frente é compartilhada por grupos diferentes. Nunca interromper
    // um aviso em curso, nem reservar vagas para inimigos atrás da parede.
    const approach=build.approach;
    const ordinary=!duel&&!a.festivalMatch;
    let crowded=false;
    if(ordinary&&!ranged&&distance*1280<140){
      let front=0;
      for(const other of group){
        if(other===e||other.hp<=0||other.sealed||neutral(s,other))continue;
        const gap=dist(s,other);
        if(gap*1280>58||gap>distance||gap===distance&&other.id>e.id||!sight(s,other,s))continue;
        if(++front>=approach.front){crowded=true;break;}
      }
    }
    if(!crowded&&distance<=range+1e-10&&a.clock>=e.next){
      const frontal=duel&&(attack.kind===0||actId==='echoBlade')&&!attack.sweep&&!attack.cone&&!attack.zone&&!attack.groundRadius&&!attack.targetRadius;
      const windup=attack.heavyPower||attack.zone||attack.pullTiles||actId==='artificerOverload'||actId==='heraldLance'||actId==='action_ember_tick_burning_bite'?attack.windup:creatureMotion.prepare(attack,e.boss)/(e.eliteAffix==='Frenzied'?1.3:1);
      // A cada terceiro ataque, uma preparação mais longa pune a esquiva por reflexo.
      const sweepTime=e.elderPhase&&actId==='action_draconic_void_wyrm_tail_swipe' ? .85 : .68;
      const telegraph=frontal?Math.max(windup,(e.uses||0)%3===2?1.04:sweepTime):windup;
      const duration=telegraph*(e.elderPhase?D.elderBalance.windup:1);
      if(attack.kind!==4&&attack.kind!==10){
        const contactAt=contactTime(a.clock,duration,distance,attack);
        // Espaçar o primeiro impacto de atacantes distintos antes de anunciar o golpe.
        // Guardiões conservam a prioridade e as sequências já anunciadas seguem até o fim.
        if(!duel&&group.length>=3){
          const prior=e.packTurn;
          const since=prior?.until>=a.clock?prior.since:a.clock;
          // Com o chefe ao alcance, abrir uma janela entre impactos de atacantes distintos.
          const siege=group.length>=7&&group.some(o=>o.boss&&o.hp>0&&dist(s,o)*1280<=120);
          const interval=siege ? .65 : .52-.14*(tactics.leitura?.(a.floor)??1);
          const blocked=group.some(other=>{
            if(other===e)return false;
            if(clashesWithPack(other,contactAt,attack,a.step,interval,siege))return true;
            const turn=other.packTurn;
            return turn?.until>=a.clock&&turn.since+1.2<a.clock&&
              (turn.since<since||turn.since===since&&other.id<e.id)&&Math.abs(turn.contact-contactAt)<interval;
          });
          if(blocked){
            e.packTurn={since,until:a.clock+.45,contact:contactAt+.16};
            e.next=a.clock+.16;
            return '';
          }
        }
        e.contactAt=contactAt;
      }
      delete e.packTurn;
      e.pending={id:actId||'',depthBonus:tactics.power(e),form:attack.kind,element:attack.element,at:a.clock+duration,duration,x:s.x,y:s.y};
      if((!duel||tactics.vaivem?.(a))&&!attack.beamWidth&&(attack.kind===1||attack.kind===2)){
        // Um conjurador comum pode mirar o familiar mais próximo no início do aviso.
        const familiar=!duel&&!e.boss&&magicalMove(attack)&&(e.uses||0)%3===0&&
          exposedFamiliars(s).filter(m=>dist(e,m)<distance&&sight(s,e,m)).sort((l,r)=>dist(e,l)-dist(e,r))[0];
        const ponto=familiar?{x:familiar.x,y:familiar.y}:tactics.antecipar?.(a,duration,caveWidth,caveHeight);
        if(ponto&&caveFloor.clear(ponto.x,ponto.y,f.nodes)&&sight(s,e,ponto))Object.assign(e.pending,ponto);
      }
      if(actId==='doomVerse'){
        const pack=e.pack?f.enemies.filter(other=>other.pack===e.pack&&other.type===e.type):[e];
        const first=Math.floor(pack.indexOf(e)/3)*3;
        e.pending.voices=pack.slice(first,first+3).map(other=>other.id);
      }
      if(attack.volley)e.pending.volley=[...attack.volley];
      if(actId==='shardCallBones')e.pending.bonePads=boneSites;
      if(attack.sweep)e.pending.sweepPx=range*1280;
      if(frontal)e.pending.sweepPx=Math.max(range*1280,contact*1280*1.2);
      if(actId==='shadowDance')e.pending.returnSwing=false;
      if(scorpionCharge)e.pending.chargeWidth=.8*caveTilePixels;
      if(attack.chargeWidth)e.pending.chargeWidth=attack.chargeWidth;
      if(e.boss&&gatePatterns[e.type]){
        e.pending.gatePhase=e.phase;
        if(attack.zone)e.pending.radiusPx=attack.zone;
        if(actId==='gateErosion')Object.assign(e.pending,{x:e.x,y:e.y,safeRadiusPx:Math.max(56,120-16*(e.gateErosions||0))});
        if(actId==='gatePortal'||actId==='heraldRift'){
          const pads=gatePads(s,e,f),index=e.gatePadIndex||0;
          for(let step=0;step<pads.length;step++){
            const next=(index+step)%pads.length,p=pads[next];
            if(dist(p,s)*1280<=attack.zone||!gateFloorFree(s,e,f,p))continue;
            e.pending.landing=p;e.gatePadIndex=(next+1)%pads.length;break;
          }
        }
      }
      if(attack.groundRadius)Object.assign(e.pending,{x:e.x,y:e.y,radiusPx:range*1280});
      if(schoolRank){
        e.pending.rank=schoolRank;
        if(attack.groundRadius)e.pending.radiusPx+=4*(schoolRank-1);
      }
      if(attack.targetRadius)e.pending.radiusPx=attack.targetRadius+(schoolRank?4*(schoolRank-1):0);
      // O salto amplo exige sair antes ou esquivar no impacto. A marca já nasce com o raio final.
      if(e.elderPhase&&actId==='pounce')e.pending.radiusPx=e.uses%2===1?76:48;
      if(e.elderPhase&&actId==='action_draconic_elder_kin_elder_breath')e.pending.radiusPx=48;
      if(attack.landingRadius)e.pending.radiusPx=attack.landingRadius;
      if(attack.meteorRain){
        const dx=(s.x-e.x)*caveWidth,dy=(s.y-e.y)*caveHeight,len=Math.hypot(dx,dy)||1,px=-dy/len,py=dx/len;
        e.pending.areas=[-24,0,24].map(offset=>({x:s.x+px*offset/caveWidth,y:s.y+py*offset/caveHeight,radiusPx:24}));
        for(const area of e.pending.areas)visual(s,'windup',e,area,{art:'starfallShard',element:'arcane',duration, radiusPx:area.radiusPx,creature:e.type});
      }
      if(attack.hazardWall){
        const dx=(s.x-e.x)*caveWidth,dy=(s.y-e.y)*caveHeight,len=Math.hypot(dx,dy)||1,px=-dy/len,py=dx/len;
        const half=1.5*caveTilePixels;
        e.pending.lanes=[{x:s.x-px*half/caveWidth,y:s.y-py*half/caveHeight,
          tx:s.x+px*half/caveWidth,ty:s.y+py*half/caveHeight}];
      }
      if(attack.beamWidth){
        // Trava a direção até a primeira parede. A largura marcada no chão também resolve o acerto.
        const dx=s.x-e.x,dy=s.y-e.y;
        const lanes=[];
        for(const offset of (actId==='artificerOverload'?[-48,0,48]:[0])){
          const length=distance*1280||1;
          const start={x:e.x-offset*dy*caveHeight/(length*caveWidth),y:e.y+offset*dx*caveWidth/(length*caveHeight)};
          let end=start;
          if(sight(s,e,start))for(let step=8;distance&&step<=range*1280;step+=8){
            const point={x:start.x+dx*step/length,y:start.y+dy*step/length};
            if(!sight(s,start,point))break;
            end=point;
          }
          if(!offset){e.pending.x=end.x;e.pending.y=end.y;}
          if(end!==start)lanes.push({x:start.x,y:start.y,tx:end.x,ty:end.y});
        }
        if(actId==='artificerOverload')e.pending.lanes=lanes;
        e.pending.beamWidth=attack.beamWidth;
      }
      if(dive){
        e.airborneUntil=e.pending.at;e.pending.radiusPx=caveTilePixels;
      }else if(actId==='ashStorm'){
        e.pending.x=e.x;e.pending.y=e.y;e.pending.radiusPx=range*1280;
      }
      if(blink){
        const p=backFlank(s,e);
        if(p){
          Object.assign(e.pending,p,{flank:true});
          if(attack.radiusPx)e.pending.radiusPx=attack.radiusPx;
        }
      }
      if(broodOpening){e.pending.x=e.x;e.pending.y=e.y;e.pending.broodOpening=true;}
      if(attack.cone||actId==='action_cindershard_wyrm_special')e.pending.conePx=range*1280;
      if(schoolRank>1)for(const k of ['conePx','sweepPx'])if(e.pending[k])e.pending[k]+=3*(schoolRank-1);
      if(actId==='wyrmRoar'){e.pending.x=e.x;e.pending.y=e.y;}
      if(actId==='action_orc_warlord_melee'&&s.hp<maxHP(a)*.30)e.pending.execution=true;
      if(e.type==='boss_ithryndor')e.pending.phase=e.phase;
      if(e.pending.execution||actId&&!basicMoves.has(actId)&&!/_(melee|ranged)$/.test(actId)&&
          (actId.endsWith('_special')||actId===set[2]||namedMoves[actId]||
           attack.kind>=3||attack.heavyPower||attack.beamWidth))enemyCue(s,e,'especial');
      effect(s,'windup',e,broodOpening?e:blink?e.pending:s,{art:actId,element:attack.element,form:attack.kind,duration:e.pending.at-a.clock,
        ...(e.pending.lanes?{lanes:e.pending.lanes}:{}),...(e.pending.areas?{areas:e.pending.areas}:{})});return '';
    }
    // A aproximação só começa depois de resolver a ação em curso.
    const angler=e.type==='enemy_deep_angler';
    const lureCooling=angler&&e.lureReady>a.clock;
    if(angler&&distance>range&&!(lureCooling&&distance<60/1280||e.provokedUntil>a.clock||e.lureRevealedUntil>a.clock))return '';
    const dx=(s.x-e.x)/(distance||1),dy=(s.y-e.y)/(distance||1);
    const intent=tactics.intent(e,move,distance,range,ranged,a.clock,group,duel,a.floor);
    let {forward:advance,lateral}=intent;
    const formation=tactics.formation(e,group,s,D.enemies,a.clock,range,ranged,intent,caveWidth,caveHeight);
    if(formation)[advance,lateral]=formation;
    if(!duel&&!formation&&!crowded&&e.next>a.clock&&distance<.1){
      if(/bat$/.test(e.type)){advance=distance<.04?-.7:.12;lateral=intent.side*.84;}
      else if(e.type.includes('goblin')&&!ranged)lateral=intent.side*.75;
    }
    if(!formation&&ranged&&advance<=0&&lateral&&!a.festivalMatch)
      lateral*=.72+.68*(tactics.leitura?.(a.floor)??.4);
    if(lureCooling&&distance<60/1280)advance=-1;
    if(crowded&&advance>=0){
      advance=num((distance*1280-approach.hold)/60,-.35,.50);
      lateral=intent.side*.56;
    }
    if(!advance&&!lateral)return '';
    if(advance>0&&!crowded&&!a.festivalMatch){
      const corte=tactics.interceptar?.(a,e,intent,distance,range,ranged,caveWidth,caveHeight)??0;
      lateral=num(lateral+corte*(formation ? .55 : 1),-1,1);
    }
    if(ordinary&&!formation&&!ranged&&!crowded&&advance>0&&distance>range&&group.length>1){
      const turn=tactics.flancoLivre(e,group,s,caveWidth,caveHeight,intent.side);
      if(turn)lateral=turn;
    }
    // Movimento do perfil em pixels, convertido para o espaço normalizado da caverna.

    const pursuit=e.pack&&!ranged&&distance>range;
    const stride=creatureMotion.pace(e.type,d);
    const lunarPace=s.scene==='cave'&&!duel&&advance>0&&distance>range&&!a.festivalMatch
      ?(globalThis.CicloLunar||require('./ciclo-lunar.js')).pursuit(s.day):1;
    // Uma criatura provocada fora do grupo ainda pode chegar ao alcance de resposta.
    const closing=ordinary&&advance>0&&!(e.slow>a.clock)&&!(distance*1280>200&&e.provokedUntil>a.clock);
    const pace=tactics.speed(e,intent,stride,a.clock,pursuit&&!closing)*a.step*lunarPace*
      (closing?approach.pace:1)/1280;
    const fromX=e.x,fromY=e.y,speed=pace/Math.max(1,Math.hypot(advance,lateral));
    const stepX=(dx*advance-dy*lateral*caveHeight/caveWidth)*speed;
    const stepY=(dy*advance+dx*lateral*caveWidth/caveHeight)*speed;
    const separate=!a.festivalMatch&&!e.boss&&!!f.terrain?.mine?.encounter;
    moveOnFloor(s,e,num(fromX+stepX,.07,.93),num(fromY+stepY,.08,.91),separate);
    if(Math.hypot(e.x-fromX,e.y-fromY)<Math.hypot(stepX,stepY)*.24)
      moveOnFloor(s,e,num(e.x-intent.side*stepY*caveHeight/caveWidth,.07,.93),
        num(e.y+intent.side*stepX*caveWidth/caveHeight,.08,.91),separate);
    return '';
  }
  function conflict(s,f){
    const a=s.adv,c=a.conflict;if(!c||c.next>a.clock)return '';
    c.next=a.clock+2.5;
    const foes=living(s).filter(e=>!neutral(s,e)&&!witness(s,e)),first=foes.find(e=>e.type===c.pair[0]),second=foes.find(e=>e.type===c.pair[1]);
    if(!first||!second){a.conflict=null;return '';}
    if(dist(first,second)>.08){
      moveOnFloor(s,first,first.x+(second.x-first.x)*.18,first.y+(second.y-first.y)*.18);
      moveOnFloor(s,second,second.x+(first.x-second.x)*.18,second.y+(first.y-second.y)*.18);return '';
    }
    for(const [attacker,defender] of [[first,second],[second,first]]){
      if(attacker.hp<=0)break;
      const damage=Math.max(1,Math.round(enemyDamage(attacker,D.enemies[attacker.type].damage||5)*.1));
      if(consumeDeathWard(s,defender,damage))continue;
      defender.hp=Math.max(0,defender.hp-damage);
      globalThis.Som?.impacto?.('normal');
      if(defender.hp>0&&!resistStatus(s,defender))defender.wounded=a.clock+6;
      if(!defender.hp){
        defender.dead=true;defender.defeatedByRival=attacker.id;ritualDeath(s,defender,false);armDeathBlasts(s,f,defender);
        enemyCue(s,defender,'morte');
        if(rng(a.world+defender.id+'rival')()<.4)f.rivalLoot=D.enemies[defender.type].drop;
      }
    }
    return 'Disputa entre '+D.enemies[first.type].name+' e '+D.enemies[second.type].name+'.';
  }
  const schoolTraps=globalThis.ArmadilhasEscolas||require('./armadilhas-escolas.js');
  function stepTrap(s,from=s){
    const a=s.adv;
    if(s.scene!=='cave'||!a||a.dead)return '';
    const f=a.visited[a.run+'-'+a.floor],p=f?.terrain?.mine?.encounter?.trap;
    if(!f?.trap||!p)return '';
    const x=(from.x-p.x)*caveWidth/14,y=(from.y-p.y)*caveHeight/9;
    const dx=(s.x-from.x)*caveWidth/14,dy=(s.y-from.y)*caveHeight/9;
    const t=num(-(x*dx+y*dy)/(dx*dx+dy*dy||1),0,1);
    if((x+t*dx)**2+(y+t*dy)**2>1)return '';
    f.trap=false;
    effect(s,'trap',p,s,{band:currentBand(a),mechanism:p.device?.kind});
    if(p.device)return schoolTraps.trigger(p,a.clock);
    const damage=suffer(s,8);
    return a.dead?'Você caiu na armadilha.':damage?'Armadilha acionada · −'+damage+' PV':'O mecanismo disparou.';
  }
  function patrolPacks(s,f,active,dt){
    const routes=f.terrain?.mine?.encounter?.packs;
    if(!routes?.length||!dt)return;
    const groups=new Map();
    for(const e of f.enemies){
      if(!e.pack||e.hp<=0||e.sealed||neutral(s,e)||witness(s,e))continue;
      if(!groups.has(e.pack))groups.set(e.pack,[]);
      groups.get(e.pack).push(e);
    }
    const engaged=new Set(active);
    for(const [i,route] of routes.entries()){
      const members=groups.get(route.id);
      if(!members)continue;
      // Ao avistar o jogador, a primeira criatura em combate guia as companheiras.
      // Se ela cair, outra viva assume; sozinhas, voltam ao posto da toca.
      const scout=members.find(e=>engaged.has(e));
      const lead=scout||members[0];
      if(!scout&&dist(lead,s)>.62)continue;
      const t=(1-Math.cos(s.adv.clock*.48+i*1.71))*.5;
      for(const e of members){
        if(engaged.has(e)||e.pending)continue;
        const x=e===lead?e.postX+route.dx*t:lead.x+(e.postX-lead.postX)*.65;
        const y=e===lead?e.postY+route.dy*t:lead.y+(e.postY-lead.postY)*.65;
        const range=Math.hypot((x-e.x)*caveWidth,(y-e.y)*caveHeight);
        if(range<5||!sight(s,e,lead))continue;
        const pace=(e.slow>s.adv.clock?18:scout?94:38)*creatureMotion.pace(e.type,D.enemies[e.type]);
        const step=Math.min(1,pace*dt/range);
        moveOnFloor(s,e,e.x+(x-e.x)*step,e.y+(y-e.y)*step,true);
      }
    }
  }
  function placeField(a,zone){
    // Nuvem e sigilos podem coexistir; trocar de andar continua descartando ambos.
    const previous=a.zone?.art===zone.art?a.zone.parallel:a.zone;
    if(previous?.end>a.clock&&previous.floor===zone.floor){
      delete previous.parallel;zone.parallel=previous;
    }
    a.zone=zone;
  }
  function pulseCloud(s,zone){
    if(zone.applied>=zone.count||s.adv.clock+1e-8<zone.next)return;
    const base=Math.floor(zone.total/zone.count);
    const damage=zone.applied===zone.count-1?base+zone.total%zone.count:base;
    zone.applied++;zone.next=zone.start+zone.interval*zone.applied;
    const targets=living(s).filter(e=>!neutral(s,e)&&dist(e,zone)<=zone.radius&&sight(s,zone,e));
    for(const foe of targets){
      const first=!zone.poisoned.includes(foe.id);
      hit(s,foe,damage,first?zone.status:'',true,zone.art,zone,0,null,false,zone.crit);
      if(first)zone.poisoned.push(foe.id);
    }
  }
  function tick(s,dt) {
    init(s);const a=s.adv;if(a.dead)return '';
    if(a.festivalMatch){
      const match=a.festivalMatch;
      if(match.lost||!match.arena.enemies.some(e=>e.hp>0)||s.scene!=='cave'||s.day!==match.day)
        return leaveFestival(s,!match.lost&&s.scene==='cave'&&s.day===match.day&&!match.arena.enemies.some(e=>e.hp>0));
    }
    if(s.village?.duel?.outcome==='active'&&!ritualHere(s))s.village.duel.outcome='abandoned';
    const previousSecond=Math.floor(a.clock+1e-8);
    dt=num(Number(dt)||0,0,.25);a.clock+=dt;
    announceTechniques(s,grim.learnEntries(a));
    // Uma aba com as táticas anteriores deve continuar processando vigor e inimigos.
    tactics.observar?.(s,dt,caveWidth,caveHeight);
    const consumed=globalThis.Mochila?.tickUse?.(s);
    grim.advance(s,grimApi);
    if(a.dead)return 'Você caiu.';
    const weaponReport=advanceWeapons(s,dt);
    if(a.spellBarrier&&a.clock+1e-9>=a.spellBarrier.until)clearSpellBarrier(a);
    const regen=a.minorRegen;
    if(regen&&a.clock+1e-9>=regen.next){
      healPlayer(s,2);regen.next++;
      if(--regen.ticks<=0)delete a.minorRegen;
    }
    const echo=a.confluence?.echo;
    if(echo){
      const due=Math.floor(echo.total*Math.min(1,(a.clock-echo.start)/echo.duration));
      s.energy=Math.min(maxEnergy(a),s.energy+Math.max(0,due-echo.delivered));echo.delivered=due;
      if(due>=echo.total)delete a.confluence.echo;
    }
    const pending=a.pendingSpell;
    if(pending){
      if(s.scene!==pending.scene||s.house!==pending.house||a.floor!==pending.floor||a.run!==pending.run)cancelSpell(s);
      else if(a.clock+1e-9>=pending.ready){
        delete a.pendingSpell;
        resolveCast(s,pending.id,D.spells[pending.id],pending, true);
      }
    }
    if(a.flyingSpells)advanceSpells(s);
    if(a.repairJob&&a.clock>=a.repairJob.finish){
      const job=a.repairJob,condition=a.durability[job.weapon];
      if(Number.isFinite(condition))a.durability[job.weapon]=Math.max(condition,Math.min(job.cap,condition+job.increase));
      delete a.repairJob;
    }
    globalThis.Mochila?.updateMeals?.(s);
    syncPoints(s);
    // O GameTimeTick das três cenas concede pontos inteiros a cada segundo ativo.
    if(Math.floor(a.clock+1e-8)>previousSecond&&s.mana<maxMana(a)){
      const earned=(a.manaCarry||0)+manaRegen(a)*regeneration(s)*recoveryFactor(a),whole=Math.floor(earned+1e-8);
      a.manaCarry=Math.max(0,earned-whole);
      s.mana=Math.min(maxMana(a),s.mana+whole);
    }
    if(s.scene!=='cave'){
      bodyContacts.delete(a);
      const activeSeconds=num(a.clock-(a.surfaceVigorReady||0),0,dt);
      s.energy=Math.min(maxEnergy(a),s.energy+activeSeconds*surfaceVigorRegen(s));
      return '';
    }
    crisis(s);if(crisisRank(s)===3&&!healingSealed(s))s.hp=Math.min(maxHP(a),s.hp+dt*regeneration(s)*recoveryFactor(a));
    const f=floorState(s);
    if(bodyContacts.get(a)?.floor!==f)bodyContacts.set(a,{floor:f,inside:false,ready:0});
    caveMerchant.caminhar?.(s,f,dt,caveFloor);
    const guardSeconds=heldGuards.has(s)?dt:num((a.guard||0)-(a.clock-dt),0,dt);
    if(guardSeconds>0){
      s.energy=Math.max(0,s.energy-18*guardCost(s)*guardSeconds*(1-.2*training(a,'breath')));
      a.surfaceVigorReady=a.clock+D.surfaceStamina.delay;
      if(!s.energy)endGuard(s);
    }
    const sinceRoll=num(a.clock-(a.rollVigorReady||0),0,dt);
    recoverVigor(s,Math.min(sinceRoll,dt-guardSeconds));
    a.step=dt;const triggered=stepTrap(s);
    if(a.dead)return triggered;
    discoveries.tick(s,f,dt);
    if(a.dead)return 'Você caiu.';
    volatileBlasts(s,f,dt);
    if(a.dead)return 'Você caiu. Escolha como retornar.';
    advanceShots(s,f,dt);
    if(a.dead)return 'Você caiu. Escolha como retornar.';
    hostileFloorEffects(s,f);
    schoolTraps.tick(s,f,caveFloor,sight,suffer,visual);
    if(a.dead)return 'Você caiu. Escolha como retornar.';
    let report=triggered||weaponReport||(a.festivalMatch?'':conflict(s,f));
    if(s.village?.party?.length&&!a.festivalMatch&&!ritualHere(s)){
      const group=globalThis.GrupoCampanha||require('./grupo-campanha.js');
      const clear=(p,q)=>{
        if(!sight(s,p,q))return false;
        const steps=Math.max(1,Math.ceil(dist(p,q)*1280/6));
        for(let j=1;j<=steps;j++)if(!caveFloor.clear(p.x+(q.x-p.x)*j/steps,p.y+(q.y-p.y)*j/steps,f.nodes))return false;
        return true;
      };
      const aid=group.advance(s,dt,caveFloor.escala,clear,{
        foes:living(s).filter(e=>!neutral(s,e)&&!e.reassembleAt&&!e.hidden),
        visible:(p,e)=>sight(s,p,e)&&sight(s,s,e),
        heal:fraction=>{
          const cap=maxHP(a);
          if(s.hp>cap*.6)return false;
          healPlayer(s,Math.round(cap*fraction),'ally');return true;
        },
        intent:(m,e,delay)=>grim.allyIntent(s,m,e,grimApi,delay),
        hit:(m,e,id,focus)=>{
          if(e.markedUntil>a.clock&&grim.rank(a,'D22')){e.markedUntil+=.3*grim.rank(a,'D22');passive(s,'D22');}
          const intent=m.attack?.intent;
          const assist=(!intent||intent==='skill')&&grim.assist(s,m,e,grimApi);
          // A técnica ofensiva ocupa esse ataque. Aplicar ambos dobrava o pico do turno.
          if(assist&&grim.catalog[m.lastTechnique].damage)return assist;
          let damage=grim.basicPower(s,m,grimApi)*(intent==='heavy'?1.5:1);
          if(focus){
            const {role,skill}=focus;
            // Pressão de postura passa pelas mesmas imunidades e recargas do jogador.
            if(role==='precision')hitPosture(a,e,10+10*skill);
            if(role==='magic'&&e.coreExposed>a.clock)damage*=1.25;
            damage*=1.12+.12*skill;
          }
          const result=hit(s,e,damage,null,/^weapon_(staff|wand)_/.test(id),'companion',m,0,null,false,0,false);
          return assist||result;
        }
      });
      if(aid)report=aid;
    }
    for(let zone=a.zone;zone;zone=zone.parallel){
      if(zone.floor!==a.floor||zone.end<a.clock||zone.next>a.clock)continue;
      if(zone.count)pulseCloud(s,zone);
      else{
        // Zonas de lentidão e campos de dano já salvos preservam seus pulsos.
        zone.next=a.clock+1;
        for(const foe of living(s).filter(e=>!neutral(s,e)&&dist(e,zone)<zone.radius&&sight(s,zone,e))){
          if(zone.damage)hit(s,foe,zone.damage,zone.status,true,zone.art||zone.status||'',zone,0,null,false);else if(!resistStatus(s,foe))foe.slow=a.clock+1.2;
        }
      }
    }
    if(a.dot){
      const activeDots=[a.dot,...(a.dot.other||[])].filter(dot=>dot.end>=a.clock);
      for(const dot of activeDots){
        if(a.dead||dot.next>a.clock)continue;
        dot.next+=1;suffer(s,dot.damage);
      }
      if(!a.dead&&a.dot&&activeDots[0]!==a.dot){
        a.dot=activeDots.shift()||null;
        if(a.dot&&activeDots.length)a.dot.other=activeDots;
      }
    }
    const exposure=a.fonteExposure;
    if(!a.dead&&!a.festivalMatch&&exposure&&a.clock>=exposure.next){
      suffer(s,1);exposure.remaining--;exposure.next+=1;
      if(exposure.remaining<=0)delete a.fonteExposure;
    }
    if(a.dead)return 'Você caiu. Escolha como retornar.';
    for(const e of f.enemies)if(e.pending&&e.type==='enemy_silence_warden'&&neutral(s,e))delete e.pending;
    const visible=f.enemies.filter(e=>e.hp>0&&!e.sealed&&!neutral(s,e)&&!witness(s,e)&&(e.pending||(e.provokedUntil>a.clock||dist(s,e)<(blessed(s,'Alihana')?.21:.30))&&sight(s,s,e)))
      .sort((x,y)=>Number(!!y.pending)-Number(!!x.pending)||Number(!!y.boss)-Number(!!x.boss)||Number(!!D.enemies[y.type]?.mini)-Number(!!D.enemies[x.type]?.mini)||dist(s,x)-dist(s,y));
    const active=selectActive(a,visible);
    updateLunar(s,active);
    if(active.length)globalThis.GestosEquipados?.threat?.(a);
    globalThis.Som?.encontro?.(s,active);
    // O projétil continua voando quando o conjurador sai do orçamento de IA do quadro.
    const group=f.enemies.filter(e=>(active.includes(e)||e.contactAt>a.clock-.38)&&dist(s,e)*1280<=240);
    for(const e of active){
      if(a.dead)break;
      reveal(s,e);report=encounter(s,f,e,group)||report;
    }
    if(dt>0&&!a.dead)touchDamage(s,active);
    if(a.dead)return 'Você caiu. Escolha como retornar.';
    // O orçamento de IA limita quem procura ou ataca, não a duração de um efeito já aplicado.
    if(!a.dead)for(const e of f.enemies){
      if(e.hp<=0||e.sealed)continue;
      const states=restorePeriodic(e);if(!states)continue;
      if(e.fever){
        if(a.clock>=e.fever.until)delete e.fever;
        else if(dist(e,e.fever)*1280>4){
          for(const id of e.fever.bleedOnly?['status_bleed']:['status_bleed','status_poison'])if(states[id])states[id].next=a.clock;
          delete e.fever;
        }
      }
      for(const [id,effect] of Object.entries(states)){
        if(e.type==='enemy_cindershard_wyrm'&&id==='status_burn'){delete states[id];continue;}
        if(a.clock+1e-9<effect.next)continue;
        effect.next=a.clock+1;
        if(--effect.remaining<=0)delete states[id];
        report=hit(s,e,effect.damage,undefined,false,'periodic',e)||report;
        if(e.hp<=0||!e.periodic)break;
      }
      if(!Object.keys(states).length)delete e.periodic;
    }
    if(inCamp(s)&&!active.length){
      if(!healingSealed(s))s.hp=Math.min(maxHP(a),s.hp+dt*regeneration(s)*recoveryFactor(a));
      s.energy=Math.min(maxEnergy(a),s.energy+2*regeneration(s)*(dt-guardSeconds));
    }
    if(dt>0&&!a.dead){
      patrolPacks(s,f,active,dt);
      const spacing=f.terrain?.mine?.encounter&&!a.festivalMatch?radiusFor:null;
      for(const e of active)if(!(e.recoverUntil>a.clock))caveFloor.acomodar(e,s,f.enemies,f.nodes,dt,spacing);
    }
    return report||consumed||'';
  }
  function arrive(s,entrance={x:.5,y:.6}){
    if(s.adv.rites&&(s.adv.rites.run!==s.adv.run||s.adv.rites.floor!==s.adv.floor))delete s.adv.rites;
    const f=floorState(s),foes=f.enemies.filter(e=>e.hp>0&&!e.sealed);
    let discoveryXp=0;
    if(s.adv.floor>s.adv.deepestXpFloor){
      s.adv.deepestXpFloor=s.adv.floor;discoveryXp=rewardXp(s,15*Math.ceil(s.adv.floor/10));
    }
    // Procurar piso livre protege a chegada inclusive ao revisitar um snapshot antigo.
    const stair=caveFloor.escadas.some(({area})=>{
      const p=caveFloor.patamar(area);
      return entrance.x===p.x&&entrance.y===p.y;
    });
    let best=-1,chosen=entrance;
    if(stair){
      s.adv.heading='down';
      // A trégua de chegada protege o patamar. Só desviar se a base estiver ocupada.
      for(const offset of [0,12,24,36,48]){
        const x=entrance.x,y=entrance.y+offset/caveHeight;
        if(caveFloor.clear(x,y,f.nodes)&&foes.every(e=>Math.hypot((x-e.x)*caveWidth,(y-e.y)*caveHeight)>=36)){
          chosen={x,y};best=Infinity;break;
        }
      }
    }
    for(let ring=0;best<150&&ring<=12;ring++){
      for(let i=0;i<(ring?24:1);i++){
        const angle=i*Math.PI/12,x=entrance.x+ring*36*Math.cos(angle)/caveWidth,y=entrance.y+ring*36*Math.sin(angle)/caveHeight;
        if(!caveFloor.clear(x,y,f.nodes))continue;
        const clearance=foes.reduce((min,e)=>Math.min(min,Math.hypot((x-e.x)*caveWidth,(y-e.y)*caveHeight)),Infinity);
        if(clearance>best){chosen={x,y};best=clearance;}
        if(best>=150)break;
      }
      if(best>=150)break;
    }
    Object.assign(s,chosen);
    const a=s.adv;a.grace=a.clock+2;
    if(a.sealNext&&f.trap){f.trap=false;a.sealNext=false;}
    if(a.patrolNextTrap&&f.trap){f.trap=false;a.patrolNextTrap=false;}
    if(a.corruption&&a.ending==='use'){
      // Saves antigos guardavam a exposição da Fonte no mesmo campo dos venenos.
      if(a.dot&&!a.dot.status)delete a.dot;
      a.fonteExposure={next:a.grace+1,remaining:Math.min(12,a.corruption*2)};
    }
    return discoveryXp;
  }
  function startFestival(s,key,stage,escort){
    const a=s.adv;
    if(a.festivalMatch||s.scene!=='town'||!s.village?.events[key])return 'Encontro indisponível.';
    const type=(escort?['enemy_cave_mite','enemy_kobold_sentry']:['enemy_kobold_sentry','enemy_rot_beetle','enemy_grimfang_packleader'])[stage];
    const level=Math.max(1,Math.min(s.level||1,35)+stage);
    const foe=makeEnemy(type,'festival-'+key+'-'+stage,.529,.605,level);
    if(!escort){
      foe.maxHp+= [24,40,48][stage];foe.hp=foe.maxHp;
      foe.arenaOpener=['action_kobold_sentry_ranged','action_rot_beetle_melee','arenaLunge'][stage];
      foe.openingRange=[0,.074,.12][stage];
    }
    const rows=Array.from({length:64},(_,y)=>Array.from({length:96},(_,x)=>x>=36&&x<60&&y>=32&&y<47?'.':'#').join(''));
    const arena={depth:a.floor,nodes:[],sites:[],enemies:[foe],layout:1,trap:false,chest:true,
      terrain:{formations:[],mine:{cell:16,rows}}};
    a.festivalMatch={key,stage,escort,day:s.day,x:s.x,y:s.y,arena,priorTarget:a.target};
    a.target=foe.id;a.charge=null;a.chargingSkill=null;a.zone=null;s.scene='cave';s.x=.482;s.y=.605;a.grace=a.clock+(escort?1:0);
    return escort?'Proteja a carga da emboscada.':'Alaric dá o sinal do duelo.';
  }
  function leaveFestival(s,won=false){
    const a=s.adv,m=a.festivalMatch;if(!m)return '';
    delete a.reactions;
    cancelSwings(a);
    cancelSpell(s);
    const record=s.village?.events[m.key];
    if(won&&record&&(record.wins||0)===m.stage)record.wins=m.stage+1;
    s.x=m.x;s.y=m.y;s.scene='town';a.target=m.priorTarget||null;a.charge=null;a.chargingSkill=null;a.zone=null;
    if(m.lost)s.hp=Math.max(1,Math.ceil(maxHP(a)*.25));
    delete a.festivalMatch;return won?'Vitória registrada na festa.':m.lost?'Os árbitros encerraram o encontro. Você pode tentar novamente.':'Você deixou o encontro.';
  }
  function go(s,floor,entrance=caveFloor.patamar('ascent')) {
    if(s.scene!=='cave')s.adv.expedition=(s.adv.expedition||0)+1;
    delete s.adv.reactions;
    delete s.adv.grimCasts;delete s.adv.grimPair;delete s.adv.grimDuos;
    if(s.adv.grimWard)delete s.adv.grimWard.duo;
    cancelSwings(s.adv);
    cancelSpell(s);
    const a=s.adv;if(a.floor!==floor&&ritualHere(s)?.outcome==='active')s.village.duel.outcome='abandoned';
    (globalThis.Continuidade||require('./continuidade')).enter(s,floor);
    a.floor=floor;a.target=null;s.scene='cave';s.x=.50;s.y=.60;
    a.grace=a.clock+1.5;a.charge=null;a.chargingSkill=null;a.zone=null;const f=floorState(s);
    const newOre=floor>=16&&floor>s.adv.deepestXpFloor;
    const discoveryXp=arrive(s,entrance);
    a.visits||={};a.fights||={};const visit=a.visits[floor]=(a.visits[floor]||0)+1;
    const roll=rng([a.world,a.run,floor,visit,'conflict'].join('|')),species=[...new Set(f.enemies.filter(e=>!e.boss&&e.hp>0).map(e=>e.type))];
    a.conflict=null;
    if(roll()<(a.fights[floor]?.005:.05)&&species.length>=2){
      const i=Math.floor(roll()*species.length),first=species.splice(i,1)[0];
      a.conflict={pair:[first,species[Math.floor(roll()*species.length)]],next:a.clock};a.fights[floor]=true;
    }
    const lockedCheckpoint=bossCheckpointFloors.has(floor)&&f.enemies.some(e=>e.boss&&e.hp>0);
    if(!lockedCheckpoint&&(floor%5===0||floor===101)&&!a.checkpoints.includes(floor))a.checkpoints.push(floor);
    return 'Andar '+floor+' · '+bands[currentBand(a)][1]+(discoveryXp?' · +'+discoveryXp+' XP':'')+(newOre?' · +1 minério de têmpera':'')+(healingSealed(s)?' · '+healingBlock(s):'');
  }
  function treeSpent(a,tree){
    return entries(a.ranks).reduce((n,[id,r])=>n+(D.nodes[id]?.tree===tree?r:0),0)-grim.freeRanks(a,tree);
  }
  const tierSpend=[0,5,11,18,26];
  function treeTier(a,tree){const n=treeSpent(a,tree);return tierSpend.filter(min=>n>=min).length;}
  const trainText=(pt,en)=>globalThis.Idioma?.escolher(pt,en)||pt;
  function trainingRequirements(s,id){
    const a=s.adv,d=D.nodes[id],rank=a.ranks[id]||0,tier=treeTier(a,d.tree),cap=Math.min(d.rank||5,tier+1,5);
    const technique=grim.actions[grim.aliases[d.action]],need=grim.threshold(technique?.id,rank);
    const check=(key,label,have,need,reason)=>({key,label,have,need,ok:have>=need,reason});
    return [
      check('level',trainText('Nível do personagem','Character level'),s.level,d.level||1,'Requer nível '+(d.level||1)),
      check('tree',trainText('Pontos investidos na árvore','Points invested in tree'),treeSpent(a,d.tree),tierSpend[d.tier-1],'Invista mais pontos nesta árvore para abrir o grau '+d.tier),
      ...(d.pre||[]).map(req=>check(req,D.nodes[req]?.name||req,a.ranks[req]||0,1,'Requer '+(D.nodes[req]?.name||req))),
      ...(rank>=cap&&rank<(d.rank||5)?[check('rankTree',trainText('Investimento para a próxima patente','Investment for the next rank'),treeSpent(a,d.tree),tierSpend[rank-1],'Patente máxima disponível')]:[]),
      ...(need?[check('practice',trainText('Usos no grimório · ','Grimoire uses · ')+technique.name,grim.practice(a,technique.id),need,'Pratique '+technique.name+' no grimório · '+grim.practice(a,technique.id)+'/'+need)]:[]),
      check('cap',trainText('Limite de patente neste grau','Rank limit at this tier'),cap,rank+1,'Patente máxima disponível'),
      check('points',trainText('Pontos disponíveis','Available points'),a.points,1,'Requer 1 ponto de habilidade')
    ];
  }
  function blockNode(s,id){return trainingRequirements(s,id).find(r=>!r.ok)?.reason||'';}
  const passiveRates={
    crafting_durable_finish:['Durabilidade do equipamento fabricado','Crafted gear durability',8,'%'],
    crafting_fast_hands:['Redução do tempo de fabricação','Craft time reduction',10,'%'],
    crafting_material_eye:['Chance de material extra','Extra material chance',5,'%'],
    crafting_repair_care:['Bônus de reparo por kit','Repair kit bonus',10,'%'],
    crafting_salvage_method:['Chance de material extra ao desmontar','Extra salvage material chance',5,'%'],
    crafting_shop_sense:['Bônus do foco de compra ou venda','Buy or sell focus bonus',5,'%'],
    crafting_station_focus:['Redução de materiais comuns','Common material reduction',5,'%'],
    magic_arcane_bolt_mastery:['Dano adicional do projétil arcano','Extra arcane bolt damage',1,''],
    magic_arcane_edge:['Dano mágico adicional','Extra magic damage',1,''],
    magic_mana_well:['Bônus de mana máxima','Maximum mana bonus',10,''],
    magic_quick_channel:['Regeneração básica de mana adicional','Base mana regeneration bonus',8,'%'],
    melee_dodge_training:['Redução do custo de esquiva','Dodge cost reduction',10,'%'],
    melee_dual_wield_flow:['Velocidade com duas lâminas leves','Attack speed with two light blades',D.attackSpeed.dualPerRank*100,'%'],
    melee_guarded_stance:['Defesa com escudo e arma corpo a corpo','Defense with shield and melee weapon',1,''],
    melee_iron_grip:['Bônus de ataque com arma corpo a corpo','Attack bonus with a melee weapon',1,''],
    melee_two_handed_momentum:['Dano adicional com arma de duas mãos','Two-handed damage bonus',5,'%'],
    ranged_kiting_steps:['Velocidade ao recuar após disparo','Retreat speed after shooting',4,'%'],
    ranged_long_sight:['Alcance adicional do arco','Extra bow range',.5*caveTilePixels,'px'],
    ranged_projectile_tuning:['Velocidade adicional do projétil','Projectile speed bonus',10,'%'],
    ranged_quick_nock:['Redução do intervalo entre disparos','Shot interval reduction',8,'%'],
    ranged_steady_hand:['Bônus de dano com arco','Bow damage bonus',1,''],
    survival_cave_lungs:['Bônus de vigor máximo','Maximum stamina bonus',10,''],
    survival_cold_habit:['Resistência ao frio','Cold resistance',1,''],
    survival_hard_skin:['Bônus de vida máxima','Maximum health bonus',5,''],
    survival_heat_temper:['Resistência ao calor','Heat resistance',1,''],
    survival_low_rations:['Redução do consumo de saciedade','Hunger drain reduction',10,'%'],
    survival_safe_step:['Penalidade de terreno recuperada','Terrain penalty recovered',15,'%'],
    survival_status_recovery:['Redução da duração de aflições','Ailment duration reduction',12,'%'],
    survival_toxic_sense:['Resistência a veneno','Poison resistance',1,'']
  };
  function trainingEffects(s,id,rank,next){
    const a=s.adv,node=D.nodes[id],d=D.skills[node.action],rows=[];
    const add=(key,pt,en,unit,value)=>rows.push({id:key,label:trainText(pt,en),unit,from:rank?value(rank):null,to:next?value(next):null});
    const rate=passiveRates[id];
    if(rate){
      const [pt,en,step,unit]=rate;rows.push({id:'bonus',label:trainText(pt,en),unit,from:rank*step,to:next?next*step:null});
    }
    if(d){
      if(d.damage)add('power','Potência antes da defesa','Power before defense','',r=>spellPower(s,node.action,d,r));
      const names={
        skill_crafting_field_patch:['Durabilidade restaurada','Durability restored','%',100],
        skill_crafting_irrigador_portatil:['Canteiros regados','Plots watered','',1],
        skill_crafting_marca_eficiencia:['Economia de vigor','Stamina saved','%',100],
        skill_survival_kit_emergencia:['Vigor máximo recuperado','Maximum stamina restored','%',100],
        skill_survival_last_breath:['Vida máxima recuperada','Maximum health restored','%',100],
        skill_survival_isca_improvisada:['Duração da distração','Distraction duration','s',1],
        skill_survival_campo_seguro:['Alívio no acampamento','Camp relief','%',100]
      };
      if(names[node.action]){
        const [pt,en,unit,factor]=names[node.action];add('magnitude',pt,en,unit,r=>valueAt(d.mag,r)*factor);
      }
      if(node.action==='skill_ranged_marked_prey')add('mark','Duração da marca','Mark duration','s',r=>d.duration+(r-1)*d.durationPerRank);
      else if(!d.damage&&node.action!=='skill_survival_isca_improvisada'&&(Array.isArray(d.durationRanks)||d.duration)&&node.action!=='skill_survival_last_breath')
        add('duration','Duração','Duration','s',r=>valueAt(d.durationRanks,r,d.duration));
      if(!rows.length)add('unlock','Habilidade ativa','Active skill','',()=>trainText('Disponível','Available'));
    }
    if(id==='crafting_pack_order')add('hotbar','Atalhos salvos e espaços reservados','Saved shortcuts and reserved slots','',()=>trainText('Habilitados','Enabled'));
    if(id==='crafting_capstone_master_artisan')add('forge','Forja Viva diária','Daily Living Forge','',r=>[
      '',trainText('Qualidade','Quality'),trainText('Qualidade ou material','Quality or material'),trainText('Qualidade ou material + potência','Quality or material + potency')][r]);
    if(id==='melee_capstone_battle_rhythm'){
      if(a.variants?.melee!=='kaand')add('kanthor','Dano de Ritmo · Kanthor','Rhythm damage · Kanthor','%',r=>[0,10,12,15][r]);
      if(a.variants?.melee!=='kanthor')add('kaand','Dano de Ritmo · Kaand','Rhythm damage · Kaand','%',r=>[0,18,24,30][r]);
    }
    if(id==='ranged_capstone_eagle_focus'){
      add('lunar','Duração do foco da presa','Prey focus duration','s',r=>[0,6,8,10][r]);
      const variant=a.variants?.ranged;
      if(!variant||variant==='alihana')add('rangeBonus','Alcance · Alihana','Range · Alihana','%',r=>100*lunarBonus[r]);
      if(!variant||variant==='senya')add('echo','Eco elemental · Senya','Elemental echo · Senya','%',r=>100*lunarBonus[r]);
      if(!variant||variant==='nyx')add('critical','Crítico contra presa isolada · Nyx','Isolated prey critical chance · Nyx','%',r=>[0,8,12,15][r]);
    }
    if(id==='magic_capstone_elemental_confluence'){
      add('confluence','Potência da próxima magia elegível','Next eligible spell power','%',r=>seedOutput[r]*100);
      const variant=a.variants?.magic;
      if(!variant||variant==='anya')add('manaSaved','Economia de mana da magia de suporte · Anya','Support spell mana saved · Anya','%',r=>[0,30,40,50][r]);
      if(!variant||variant==='senya')add('spellCrit','Crítico da magia ofensiva · Senya','Offensive spell critical chance · Senya','%',r=>100*seedCrit[r]);
    }
    if(id==='survival_capstone_caveborn')add('crisis','Duração da resposta à crise','Crisis response duration','s',r=>[0,8,9,10][r]);
    if(next&&!d){
      const current=new Map(stats(s).map(row=>[row.id,row]));
      const projected=stats({...s,adv:{...a,ranks:{...a.ranks,[id]:next}}});
      for(const row of projected){
        const old=current.get(row.id);if(!old||row.value===old.value)continue;
        rows.push({id:row.id,label:row.label,unit:row.unit,from:old.value,to:row.value});
      }
    }
    return rows;
  }
  const trainingQuotes=new WeakMap();let trainingSerial=0;
  function trainingPlan(s,id){
    const d=D.nodes[id],a=s.adv;if(!d||!a||a.dead)return null;
    const rank=a.ranks[id]||0,cap=Math.min(d.rank||5,treeTier(a,d.tree)+1,5),nextRank=rank<(d.rank||5)?rank+1:null;
    const requirements=trainingRequirements(s,id),effects=trainingEffects(s,id,rank,nextRank);
    return {id,rank,cap,maxRank:d.rank||5,nextRank,requirements,effects,cost:nextRank===null?0:1,points:a.points,after:nextRank===null?a.points:a.points-1,blocked:requirements.find(r=>!r.ok)?.reason||''};
  }
  function trainingSignature(s,q){return JSON.stringify([s.adv.tree,s.adv.selected,s.adv.variants,q]);}
  function reviewTraining(s,id){
    trainingQuotes.delete(s);const q=trainingPlan(s,id);if(!q||q.blocked)return q;
    const token=String(++trainingSerial);trainingQuotes.set(s,{id,token,key:trainingSignature(s,q)});return {...q,token};
  }
  function buyRank(a,id){a.points--;a.ranks[id]=(a.ranks[id]||0)+1;return D.nodes[id].name+' · patente '+a.ranks[id];}
  const secretGear={item_accessory_scrounger_ring:{name:'Anel do Catador'},item_accessory_wyrmling_charm:{name:'Amuleto de Dragonete'}};
  const weaponName=id=>D.weapons[id]?(globalThis.Aldeia?.label('item_'+id)||D.weapons[id].name):'Mão livre';
  const itemName=id=>secretGear[id]?.name||(id?.startsWith('item_')&&globalThis.Aldeia?.label(id)!==id?globalThis.Aldeia?.label(id):null)||D.items[id]?.name||D.weapons[id]?.name||globalThis.AldeiaDados?.items?.[id]?.name||id.replace(/^item_(material_|quest_)?/,'').replaceAll('_',' ');
  function wearSlot(id){
    if(id.startsWith('cape_'))return 'cape';
    if(id==='item_accessory_scrounger_ring')return 'ring';
    if(id==='item_accessory_wyrmling_charm')return 'amulet';
    if(D.items[id]?.source===4)return 'focus';
    if(id.includes('_armor_'))return 'armor';
    if(id.includes('_amulet_')||id.includes('_charm_')||id.includes('_relic_'))return 'amulet';
    if(id.includes('_ring_'))return 'ring';
    if(id.includes('_ammo_'))return 'ammo';
    if(id.includes('_shield_'))return 'shield';
    return null;
  }
  function itemSpell(d){const id=d.spell||d.spellId;return {spell_heal_minor:'spell_minor_heal',spell_ice_shard:'spell_ice_spike',spell_fire_spark:'spell_fireball'}[id]||id;}
  const A=(id,label,detail='',disabled='')=>({id:'av:'+id,label,detail,disabled:disabled||undefined});
  const repairKits={basic:[.25,.60],standard:[.40,.85],superior:[.60,1]};
  function fieldQuote(s,id,tier){
    const kit=chargeItem(s,'item_consumable_repair_kit_'+tier);
    if(!kit)return null;
    const [gain,cap]=repairKits[tier],max=durabilityMax(s.adv,id),current=integrity(s.adv,id);
    const bonus=1+.1*(s.adv.ranks.crafting_repair_care||0);
    const next=Math.min(Math.ceil(max*cap),current+Math.ceil(max*gain*payload(kit)*bonus));
    return next>current?{kit,next}:null;
  }
  function repairRows(s){
    const a=s.adv,rows=[],shop=atSmith(s),pieces=[];
    let total=0;
    const ids=[...Object.keys(a.durability),a.worn?.armor,a.worn?.shield];
    for(const id of new Set(ids)){
      const current=integrity(a,id),max=id&&durabilityMax(a,id);
      if(current==null||current>=max)continue;
      const title=D.weapons[id]?weaponName(id):itemName(id),price=repairPrice(s,id);
      const status=Math.ceil(current)+'/'+max;
      const disabled=!shop?trainText('Visite o balcão da ferraria','Visit the smith'):s.gold<price?trainText('Faltam ','Short by ')+(price-s.gold):'';
      rows.push(A('repair:'+id,trainText('Reparar ','Repair ')+title,status+' · '+price+trainText(' moedas',' coins'),disabled));
      pieces.push(title+' '+price);total+=price;
      if(a.repairJob)continue;
      for(const tier of Object.keys(repairKits)){
        const quote=fieldQuote(s,id,tier);
        if(quote)rows.push(A('kitRepair:'+id+':'+tier,itemName(quote.kit)+' · '+title,status+' → '+Math.ceil(quote.next)+'/'+max+' · −1'));
      }
    }
    if(shop&&total)rows.unshift(A('repairSet:'+total,trainText('Reparar conjunto','Repair set'),
      total+trainText(' moedas · ',' coins · ')+pieces.join(' + '),s.gold<total?trainText('Faltam ','Short by ')+(total-s.gold):''));
    return rows;
  }
  function leftBlocked(s,id){
    if(D.weapons[id].two)return 'Esta arma exige duas mãos';
    if(id===s.adv.right)return 'Equipada na principal';
    return weapon(s).two?'Principal exige duas mãos':'';
  }
  function itemActions(s,item,arsenal=false){
    const a=s.adv,def=D.items[item]||secretGear[item],rows=[];
    if(!a||a.dead||!def||!(s.bag[item]>0))return rows;
    const w=def.weapon,slot=wearSlot(item),spell=itemSpell(def),name=globalThis.Mochila?.nome(item)||itemName(item);
    if(D.weapons[w]){
      const lock=def.needs&&!a.ranks[def.needs]?'Requer '+(D.nodes[def.needs]?.name||def.needs):'';
      if(arsenal)rows.push(A('arm:'+item,'Preparar '+name,'Trocar exemplar do arsenal por este item',lock));
      else{
        rows.push(A('equipRight:'+item,'Equipar na principal',name,lock));
        if(!D.weapons[w].two)rows.push(A('equipLeft:'+item,'Equipar na secundária',name,lock||leftBlocked(s,w)));
      }
    }
    if(!w&&def.source!==4&&D.spells[spell]){
      const once=def.source===2,tome=def.source===3;
      const detail=once?'Conjuração única':tome?'Leituras '+(a.study?.[item]||0)+'/'+def.reads:'Aprender '+D.spells[spell].name;
      rows.push(A('read:'+item,(once?'Usar ':'Estudar ')+def.name,detail,once?castBlock(s,spell,{...D.spells[spell],mana:0}):a.grimoire.includes(spell)?'Já aprendida':''));
    }
    if(slot){
      const prefix=slot==='ring'?trainText('Primeiro anel · ','First ring · '):trainText('Equipar ','Equip ');
      rows.push(A('wear:'+item,prefix+name,'Trocar o item equipado neste espaço',slot==='shield'&&weapon(s).two?'Principal exige duas mãos':''));
    }
    if(slot==='ring')rows.push(A('wear2:'+item,trainText('Segundo anel · ','Second ring · ')+name,'O maior efeito por tipo prevalece'));
    return rows;
  }
  function stowWorn(s,slot){
    const id=s.adv.worn[slot];
    provenance.move(s,'gear','bag',id,1);
    add(s,id);delete s.adv.worn[slot];
  }
  function equipHand(s,hand,w){
    const a=s.adv;
    if(a[hand]!==w)chains.delete(a);
    if((hand==='left'||D.weapons[w].two)&&a.worn?.shield){
      stowWorn(s,'shield');
    }
    if(hand==='right'&&(D.weapons[w].two||a.left===w))a.left=null;
    a[hand]=w;reconcileSpell(a);
    return weaponName(w)+(hand==='right'?' na mão principal.':' na mão secundária.');
  }
  function equippedSpells(a){
    const physical=[a.right,a.left].filter(w=>w&&a.durability[w]>0);
    const gear=[a.worn?.focus,...physical.map(w=>a.weaponSource?.[w]||'item_'+w)];
    return [...gear.map(id=>D.items[id]).filter(Boolean).map(itemSpell),...physical.map(w=>wandProfiles[w]?.spell)].filter(id=>D.spells[id]);
  }
  function reconcileSpell(a){
    if(a.grimoire.includes(a.spell))return;
    const granted=equippedSpells(a);
    if(!granted.includes(a.spell))a.spell=granted[0]||a.grimoire[0];
  }
  function ready(s,id) {return Math.max(0,(s.adv.cooldowns[id]||0)-s.adv.clock);}
  function cooldown(s,id){
    const remaining=ready(s,id);
    return remaining?'Recarga · '+Math.max(.1,remaining).toFixed(1)+' s':'';
  }
  function weapon(s){return D.weapons[s.adv.right]||{damage:1,energy:4,cd:.35,range:1};}
  // Perfis relativos à espada de ferro inicial para preservar o ritmo e custo do protótipo.
  // Dano de aço, ataques/s, vigor leve e alcance em tiles (§5 dos baselines de equipamento).
  const weaponProfiles={
    sword:[12,1.20,25,1.35],axe:[15,.90,31,1.60],hammer:[22,.75,32,1.35],
    great:[17,.82,36,1.75],flail:[14,.95,29,1.65],mace:[13,.99,29,1.30],crossbow:[21,.68,28,7],
    spear:[11,1.05,24,2.20],dagger:[7,1.75,17,1],bow:[14,.85,22,6],
    staff:[13,.95,18,2.50],tool:[6,.75,28,1.10],wand:[12,1.08,17,3.25]
  };
  const materials={
    basic:[.65,1],apprentice:[.65,1],wood:[.55,.85],oak:[1,.85],copper:[.70,.95],iron:[.88,1],steel:[1,1],
    silver:[.95,1],mithril:[1.05,.88],bromecian:[1.10,1.05],blackstone:[1.18,1.08],meteoric:[1.12,.95]
  };
  const usable=(a,id)=>!!D.weapons[id]&&a.durability[id]>0;
  const paired=a=>usable(a,a.right)&&a.right.startsWith('weapon_dagger_');
  const weaponFamily=id=>id==='weapon_sword_blackstone'?'great':id.split('_')[1];
  const profileFor=id=>weaponProfiles[weaponFamily(id)];
  function weaponDamage(id){
    const material=id.split('_')[2],profile=profileFor(id),mult=materials[material]?.[0]||1;
    return profile?Math.round(15*profile[0]*mult/(12*.88)):D.weapons[id].damage;
  }
  const arrows={basic:2,wood:2,iron:4,steel:6,silver:4,fire:3,frost:3};
  const arrowEffectChance=.25,silverArrowBonus=.25;
  function arrow(s){
    const loaded=s.adv.worn?.ammo;
    return loaded||['item_ammo_arrow_wood','item_ammo_arrow_basic'].find(id=>s.bag[id]>0);
  }
  function arrowCount(s,id){return id?(s.bag[id]||0)+(s.adv.worn?.ammo===id?1:0):0;}
  function spendArrows(s,id,n){
    const reserve=s.bag[id]||0;
    if(n>reserve)delete s.adv.worn.ammo;
    if(reserve>n)s.bag[id]=reserve-n;else delete s.bag[id];
    s.adv.shots=(s.adv.shots||0)+1;
  }
  function arrowStatus(s,id){
    if(rng(s.adv.world+'arrow'+s.adv.shots)()>=arrowEffectChance)return '';
    return id?.endsWith('_fire')?'burn':id?.endsWith('_frost')?'chill':'';
  }
  function strike(s){
    const a=s.adv,intact=usable(a,a.right),id=intact?a.right:'unarmed',w=intact?weapon(s):{},material=id.split('_')[2];
    const profile=profileFor(id),ranged=w.type===4,left=usable(a,a.left)&&!w.two&&!D.weapons[a.left].two;
    const skill=ranged?a.ranks.ranged_steady_hand:a.ranks.melee_iron_grip;
    const offhand=left?Math.max(1,Math.round(weaponDamage(a.left)*reinforced(a,a.left)*.2)):0;
    const weights=intact&&grim.affinity(id);
    const focus=weights?grim.weighted(a,weights):0;
    // A parcela inicial da ficha continua valendo mesmo sem pontos investidos.
    let scaling=weights&&w.scaling?Math.round(w.scaling[1]+w.scaling[3]):0;
    if(w.scaling&&!weights){
      const [primary,p,secondary,q]=w.scaling;
      const bonus=(1+invested(a,attributes[primary][0]))*p+(1+invested(a,attributes[secondary][0]))*q;
      // Mathf.RoundToInt resolve empates para o inteiro par.
      const lower=Math.floor(bonus);
      scaling=Math.abs(bonus-lower-.5)<1e-8?lower+lower%2:Math.round(bonus);
    }
    const str=invested(a,'strength');
    const flat=weights?Math.round(focus*(paired(a)?.78:1)):str;
    let damage=(intact?weaponDamage(id)*reinforced(a,id)+scaling+(skill||0):D.unarmed.damage)+1+flat+offhand;
    // Os bônus planos não devem ser pagos em dobro pela cadência das duas adagas.
    if(!weights&&paired(a))damage-=Math.round(.47*(scaling+invested(a,'strength')));
    if(ranged)damage+=arrows[arrow(s)?.split('_').pop()]||0;
    if(w.two&&!ranged&&!paired(a))damage*=1+.05*(a.ranks.melee_two_handed_momentum||0);
    let tempo=profile?1.2/profile[1]:D.unarmed.cooldown/.32;
    if(ranged)tempo=w.cd/.32*(1-.08*(a.ranks.ranged_quick_nock||0));
    if(blessed(s,'Telisandra'))tempo/=1.15;
    const speed=D.attackSpeed;
    const dual=paired(a)||left&&[id,a.left].every(w=>w.startsWith('weapon_sword_'));
    const dualBonus=dual?speed.dualPerRank*Math.min(3,a.ranks.melee_dual_wield_flow||0):0;
    if(intact)tempo/=1+curve(invested(a,'dexterity'))+dualBonus;
    if(intact&&upgrade(a,id).runes.includes('swift'))tempo/=1.12;
    const baseEnergy=profile?Math.round(8*profile[2]/25*(materials[material]?.[1]||1)):D.unarmed.energy;
    const heavyWeapon=/^weapon_(axe|hammer|mace)_/.test(id)||id==='weapon_sword_blackstone';
    const efficiency=heavyWeapon?1-training(a,'strength')*build.heavySaving:1;
    const energy=attackEnergy(s,Math.max(1,Math.round(baseEnergy*staminaCost(a)*efficiency)));
    // Alcance nominal. O contato com a criatura também considera o porte dela.
    const reachTiles=id==='weapon_sword_mithril'?1.45:profile?profile[3]:D.unarmed.range;
    let range=reachTiles*caveTilePixels/1280;
    if(ranged)range=(range+.5*caveTilePixels/1280*(a.ranks.ranged_long_sight||0))*(1+lunarBonus[lunarRank(s,'alihana')]);
    const heavyScale=!intact?1.75:ranged?1.90:profile===weaponProfiles.hammer?2.12:profile===weaponProfiles.axe?2.06:1.96;
    return {id,intact,ranged,damage,range,energy,heavyScale,lightRecovery:.32*tempo,heavyRecovery:.75*tempo*(1-.15*training(a,'breath'))};
  }
  function spellPower(s,id,d,rank=1){
    if(!d.damage)return 0;
    const magical=D.spells[id]||id.includes('_magic_'),a=s.adv;
    let power=(wandProfiles[channel(s,id,d)]?.damage??d.damage)+(rank-1)*(d.perRank||0);
    if(id==='arcane_projectile')power+=(a.ranks.magic_arcane_bolt_mastery||0)+grim.fundamental(a,id).bonus;
    if(magical){
      const intellect=invested(a,'intelligence');
      // Magia de iniciação. Os três primeiros pontos ajudam, mas a potência não acompanha as árvores.
      const gain=id==='arcane_projectile'?Math.min(3,intellect):intellect;
      power=(power+gain+(a.ranks.magic_arcane_edge||0))*(1+modifier(s,'MagicDamagePercent'));
      if(id!=='arcane_projectile'&&usable(a,a.right))power*=1+grim.resonance(a,a.right,{k:2,damage:d.damage,offensiveElement:d.offensiveElement},grimApi);
    }
    return power;
  }
  function supportSpellOutput(id,spell,rank){
    const factor=1+(spell.discipline===1?seedOutput[rank||0]:0);
    return {healing:(spell.heal||(id==='spell_heal'?35:0))*factor,barrier:Math.round((spell.shield||0)*factor)};
  }
  function stats(s){
    const a=s.adv,atk=strike(s),spell=D.spells[a.spell],raw=(1+mark(s,'DamageDealtAndTakenPercent'))*(1+(a.meals?.damage?.value||0)+(a.meals?.feast?.value||0));
    const rows=[],add=(group,id,label,value,unit='',lowerBetter=false)=>rows.push({id,label,group,value:Math.round(value*100)/100,unit,lowerBetter});
    const weaponFactor=(atk.ranged?1:meleeDamageFactor(a))*(blessed(s,'Kaand')?1.18:1);
    add('Ataque','lightDamage','Dano leve bruto',Math.round(atk.damage*raw*weaponFactor));
    add('Ataque','heavyDamage','Dano pesado bruto',Math.round(atk.damage*atk.heavyScale*raw*weaponFactor));
    const gear=upgrade(a,atk.id);
    add('Ataque','baseCrit','Chance básica de crítico',critChance(a,weaponCrit(gear))*100,'%');
    add('Ataque','physicalCritDamage','Dano crítico físico',critDamage(a,false)*100,'%');
    add('Magia','magicCrit','Chance de crítico mágico',critChance(a,focusCrit(a))*100,'%');
    add('Magia','magicCritDamage','Dano crítico mágico',critDamage(a,true)*100,'%');
    add('Ataque','extraCrit','Bônus de dano crítico do colar',10*pendant(a,'kanthor'),'%');
    add('Ataque','echo','Réplica de dano',gear.runes.includes('echo')?25:0,'%');
    const siphon=gear.runes.includes('leech'),sword=swordLeech(atk.id);
    add('Ataque','leech','Dano convertido em cura',siphon?100*(sword?build.leech.sword:build.leech.base):0,'%');
    if(siphon&&sword)add('Ataque','leechFull','Sifão em crítico, pesado ou guarda aberta',100*build.leech.base,'%');
    if(atk.ranged){
      add('Ataque','aimPierce','Marca à distância ou na abertura · defesa de profundidade ignorada',100*build.archery.pierce,'%');
      add('Ataque','aimOpening','Presa marcada · dano em abertura de chefe (máx.)',100*build.archery.opening,'%');
    }
    if(atk.ranged)add('Ataque','arrows','Flechas disponíveis',arrowCount(s,arrow(s)));
    const ammo=a.worn?.ammo||(atk.ranged?arrow(s):null);
    if(ammo){
      add('Ataque','arrowDamage','Bônus de dano da flecha',arrows[ammo.split('_').pop()]||0);
      if(ammo.endsWith('_fire'))add('Ataque','arrowBurn','Chance de queimadura da flecha',100*arrowEffectChance,'%');
      if(ammo.endsWith('_frost'))add('Ataque','arrowChill','Chance de frio da flecha',100*arrowEffectChance,'%');
      if(ammo.endsWith('_silver'))add('Ataque','arrowSilver','Bônus da flecha contra sombras e mortos-vivos',100*silverArrowBonus,'%');
    }
    add('Ataque','attackEnergy','Vigor por golpe leve',atk.energy,'',true);
    add('Ataque','attackCooldown','Intervalo entre golpes leves',atk.lightRecovery,'s',true);
    add('Ataque','reach','Alcance do golpe',atk.range*1280,'px');
    add('Ataque','durability','Integridade da arma',a.durability[a.right]||0);
    add('Ataque','durabilityMax','Integridade máxima da arma',a.right?durabilityMax(a,a.right):0);
    const spellFactor=spell.discipline===2?1+seedOutput[seedRank(a,spell)]:1;
    if(spell.damage) add('Magia','spellDamage','Dano bruto da magia preparada',Math.round(spellPower(s,a.spell,spell)*spellFactor*(raw+(a.meals?.magic?.value||0)*(1+mark(s,'DamageDealtAndTakenPercent')))));
    const support=supportSpellOutput(a.spell,{...spell,...grim.fundamental(a,a.spell)},seedRank(a,spell));
    if(support.healing) add('Magia','spellHealing','Cura da magia preparada',healingReceived(s,support.healing));
    if(support.barrier) add('Magia','spellBarrier','Barreira da magia preparada',support.barrier);
    add('Magia','spellMana','Mana por conjuração',powerMana(s,a.spell,spell),'',true);
    add('Vitais','hp','Vida máxima',maxHP(a));
    add('Vitais','mana','Mana máxima',maxMana(a));
    add('Magia','focusPierce','Penetração da defesa de profundidade',magicFocus(a)?Math.round(build.focusPierce*100):0,'%');
    add('Magia','focusOpening','Magia com guarda de chefe aberta (máx.)',magicFocus(a)?Math.round(build.focusOpening*100):0,'%');
    add('Vitais','manaRegen','Recuperação de mana',manaRegen(a)*regeneration(s)*recoveryFactor(a),'/s');
    add('Vitais','energy','Vigor máximo',maxEnergy(a));
    add('Vitais','vigorRegen','Recuperação de vigor na caverna',vigorRegen(s),'/s');
    add('Vitais','surfaceVigorRegen','Recuperação de vigor na superfície',surfaceVigorRegen(s),'/s');
    add('Defesa','defense','Proteção fixa',defense(s));
    add('Defesa','fireMitigation','Redução do próximo golpe de fogo',(1-elementalHitFactor(s,'fire'))*100,'%');
    add('Defesa','iceMitigation','Redução do próximo golpe de gelo',(1-elementalHitFactor(s,'ice'))*100,'%');
    add('Defesa','poisonResistance','Resistência a veneno do equipamento',100*gearResistance(a,'poison'),'%');
    add('Defesa','stormResistance','Resistência a raios do equipamento',100*gearResistance(a,'shock'),'%');
    add('Defesa','specialResist','Resistência a golpes especiais',3*defensivePieces(a,'focus'),'%');
    add('Defesa','physicalResist','Resistência física',(armorProfile(s).resist||0)*100,'%');
    add('Defesa','blockReduction','Redução durante a guarda',(1-blockFactor(s))*100,'%');
    add('Mobilidade','dodgeCost','Vigor por esquiva',dodgeCost(s),'',true);
    add('Mobilidade','dodgeRecovery','Recarga da esquiva',dodgeRecovery(s),'s',true);
    add('Mobilidade','dodgeDistance','Distância da esquiva',dodgeDistance(s),'px');
    add('Mobilidade','speed','Velocidade de caminhada',speed(s)*100,'%');
    add('Comércio','buyDiscount','Desconto no catálogo das lojas',modifier(s,'ShopBuyReductionPercent')*100,'%');
    add('Comércio','saleBonus','Bônus nas vendas e remessas',modifier(s,'GoldGainPercent')*100,'%');
    const bonuses=[
      ['healing','Cura recebida','HealingReceivedPercent'],['food','Efeito de alimentos','FoodEffectPercent'],
      ['sturdiness','Redução de desgaste','ToolDurabilityPercent'],['loot','Chance de saque adicional','ExtraLootRollChance'],
      ['posture','Redução de abalo','PostureTakenReductionPercent'],['knockback','Resistência a empurrão','KnockbackResistPercent'],['fatigue','Redução da fadiga noturna','NightFatigueReductionPercent'],
      ['produce','Produção animal adicional','AnimalProductPercent'],['guardHeal','Vida recuperada na guarda precisa','RelicPerfectBlockHealPercent'],
      ['magicBonus','Bônus de dano mágico','MagicDamagePercent'],['manaSurcharge','Acréscimo no custo de mana','MpCostIncreasePercent'],
      ['root','Imunidade a raízes','RootImmuneChillResist',100],['chill','Redução da duração de frio','RootImmuneChillResist',50],['ember','Proteção térmica','FireHeatResistFlat',1,''],
      ['exposure','Janela de exposição adicional','RelicCritWindowExtendSeconds',1,'s'],
      ['livingWater','Usos extras de água viva por dia','RelicLivingWaterPerDay',1,''],
      ['trapSight','Detecção de armadilhas','TrapDetectionRadiusFlat',1,'']
    ];
    for(const [id,label,key,mult=100,unit='%'] of bonuses){
      const value=modifier(s,key);
      add('Efeitos',id,label,value*mult,unit,id==='manaSurcharge');
    }
    return rows;
  }
  // Raios no plano dos pés, em pixels da caverna. Independem da colisão de circulação.
  const bodyRadii={size_tiny:2,size_small:4,size_medium:7,size_large:11,size_huge:16,size_boss:21};
  const bodyRadius=e=>bodyRadii[D.enemies[e.type]?.size]??(e.boss?16:7);
  const contactEpsilon=1e-7;
  // O alcance de voo já inclui o raio de 8 px da presa pequena de referência.
  const flightRadius=e=>bodyRadius(e)+4;
  const weaponLimit=(reach,e,flight)=>reach+(flight?flightRadius(e)-8:bodyRadius(e))+contactEpsilon;
  const shoots=id=>!!timings[weaponFamily(id)]?.[2];
  function weaponTargetInReach(s,id){
    if(s.scene!=='cave'||s.adv.dead)return false;
    const e=living(s).find(e=>e.id===id);
    if(!e||neutral(s,e))return false;
    const atk=strike(s);
    return dist(s,e)*1280<=weaponLimit(atk.range*1280,e,shoots(atk.id))&&sight(s,s,e);
  }
  function contact(s,range,weaponId){
    const flight=weaponId&&shoots(weaponId);
    const mira=globalThis.MiraControle?.vetor?.(s);
    // Sem trava explícita, o ataque físico conserva o eixo da entrada.
    // O setor, a ponta ou a cabeça da arma selecionam os corpos no impacto.
    if(weaponId&&!flight&&(mira||s.adv.heading&&!s.adv.target))return;
    const near=living(s).filter(e=>!neutral(s,e)&&(weaponId?
      dist(s,e)*1280<=weaponLimit(range*1280,e,flight):dist(s,e)<=range));
    if(mira){
      let alvo,melhor=-1;
      for(const e of near){
        const dx=(e.x-s.x)*caveWidth,dy=(e.y-s.y)*caveHeight,d=Math.hypot(dx,dy);
        const cos=(dx*mira.x+dy*mira.y)/(d||1);
        const nota=cos-.04*d/(range*1280||1);
        if(cos>=.91&&nota>melhor&&sight(s,s,e)){alvo=e;melhor=nota;}
      }
      return alvo;
    }
    const marked=near.find(e=>e.id===s.adv.target);
    if(marked&&sight(s,s,marked))return marked;
    if(weaponId&&!flight&&s.adv.heading)return;
    // Um clique explícito pode virar o herói. A assistência livre respeita a frente.
    const facing=weaponId&&s.adv.heading&&direction(s);
    return near.sort((a,b)=>dist(s,a)-dist(s,b)).find(e=>
      (!facing||(e.x-s.x)*caveWidth*facing.x+(e.y-s.y)*caveHeight*facing.y>=-contactEpsilon)&&sight(s,s,e));
  }
  function direction(s){
    const dir=s.adv.heading||'down';
    const dx=Number(dir.includes('right'))-Number(dir.includes('left'));
    const dy=Number(dir.includes('down'))-Number(dir.includes('up'));
    const length=Math.hypot(dx,dy)||1;
    return {x:dx/length,y:dy/length};
  }
  function freeAim(s,range){
    const axis=globalThis.MiraControle?.vetor?.(s)||direction(s),pixels=range*1280;
    let end={x:s.x,y:s.y};
    for(let i=1,steps=Math.ceil(pixels/12);i<=steps;i++){
      const point={x:s.x+axis.x*pixels*i/(caveWidth*steps),y:s.y+axis.y*pixels*i/(caveHeight*steps)};
      if(!sight(s,s,point))break;
      end=point;
    }
    return end;
  }
  function destructibles(s){
    if(s.scene!=='cave'||s.adv.festivalMatch)return [];
    const f=floorState(s);
    const vessels=f.enemies.filter(e=>e.hp>0&&!e.deathWardUsed&&e.soulVessel?.hp).map(e=>e.soulVessel);
    return [...f.sites,...vessels].filter(p=>p.kind==='breakable'&&p.hp>0).concat((f.discoveries||[]).filter(discoveries.fragile));
  }
  function breakableInSwing(s,range,ranged){
    const axis=globalThis.MiraControle?.vetor?.(s)||direction(s),reach=range*1280;
    let nearest=null,best=Infinity;
    for(const site of destructibles(s)){
      const dx=(site.x-s.x)*caveWidth,dy=(site.y-s.y)*caveHeight,along=dx*axis.x+dy*axis.y;
      const side=Math.abs(dx*axis.y-dy*axis.x);
      if(along<0||along>reach+12||side>(ranged?11:12+Math.min(16,along*.35))||along>=best||!sight(s,s,site))continue;
      nearest=site;best=along;
    }
    return nearest;
  }
  function breakByPower(s,from,point,radius,cone=false,contains=null,fire=false){
    const dx=(point.x-from.x)*caveWidth,dy=(point.y-from.y)*caveHeight;
    const length=Math.hypot(dx,dy)||1;
    for(const p of destructibles(s)){
      if(!sight(s,from,p))continue;
      if(contains){
        if(!contains(p))continue;
      }else if(cone){
        const x=(p.x-from.x)*caveWidth,y=(p.y-from.y)*caveHeight,along=(x*dx+y*dy)/length;
        if(along<0||Math.hypot(x,y)>radius+8||Math.abs(x*dy-y*dx)/length>8+.32*along)continue;
      }else if(dist(p,point)*1280>Math.max(10,radius)||!sight(s,point,p))continue;
      if(p.kind==='discovery')discoveries.strike(s,floorState(s),p,fire);
      else damageBreakable(s,p);
    }
  }
  function damageBreakable(s,site,amount=1){
    if(site.hp<=0)return 'Restam apenas fragmentos.';
    const band=currentBand(s.adv),def=globalThis.BiomasCaverna?.catalog?.[band];
    site.hp=Math.max(0,site.hp-amount);
    visual(s,site.hp?'crack':'shatter',s,site,{band});
    if(site.lichOwner)return 'Filactério destruído. O acólito perdeu a proteção.';
    if(site.hp)return (def?.breakable||'Objeto')+' rachou. Mais um golpe.';
    const drop=['wood','spores','arcane_crystal','stone','stone','stone','arcane_crystal','iron_ore','stone'][band];
    const beforeLoot={...s.bag};
    add(s,'item_material_'+drop,1);
    const roll=rng([s.adv.world,s.adv.run,s.adv.floor,site.id,'destrocos'].join('|'))();
    let gold=0;
    if(roll<.30){
      gold=foundGold(s,2+band+Math.floor(roll*4/.30));
    }else if(roll<.55){
      const extra=roll<.45?'item_material_'+['copper_ore','copper_ore','iron_ore','iron_ore','silver_ore','mithril_ore','arcane_crystal','mithril_ore','arcane_crystal'][band]:'item_consumable_potion_hp_small';
      add(s,extra);
    }
    const text=showLoot(s,site,beforeLoot,gold);
    const excess=reserveOverflow(s);
    return (def?.brokenText||'O objeto se desfez.')+' '+text+'.'+(excess?' Saque aguardando retirada no inventário.':'');
  }
  // Estado transitório do combate. O save não leva imagens, callbacks ou referências de alvos.
  const swings=new WeakMap(),chains=new WeakMap();
  function comboInfo(s){
    const a=s?.adv;
    if(!a||a.dead||!usable(a,a.right))return null;
    const combo=D.combos[weaponFamily(a.right)];
    if(!combo)return null;
    const chain=chains.get(a);
    const valid=chain&&chain.weapon===a.right&&chain.left===a.left&&s.scene==='cave'&&
      chain.arena===a.festivalMatch?.arena&&chain.run===a.run&&chain.floor===a.floor&&a.clock<=chain.until+1e-8;
    if(chain&&!valid)chains.delete(a);
    return {keys:combo.keys,name:combo.name,effect:combo.effect,step:valid?chain.step:0};
  }
  function advanceCombo(s,cmd,recovery){
    const a=s.adv,info=comboInfo(s);
    chains.delete(a);
    if(!info||cmd==='release')return {comboStep:0,finisher:false};
    const {keys,name,step}=info;
    // Conservar o sufixo válido. Em XXQ, um terceiro X mantém XX preparado.
    const sequence=keys.slice(0,step)+(cmd==='light'?'X':'Q');
    let next=sequence.length;
    while(next&&!sequence.endsWith(keys.slice(0,next)))next--;
    const finisher=next===keys.length;
    if(next&&!finisher)chains.set(a,{weapon:a.right,left:a.left,run:a.run,floor:a.floor,
      arena:a.festivalMatch?.arena,step:next,until:a.clock+recovery+D.comboWindow});
    return {comboStep:next,comboName:name,finisher};
  }
  function interruptAttack(a){
    a.charge=null;a.chargingSkill=null;
    chains.delete(a);
    const list=swings.get(a);
    if(!list)return;
    // A origem é fixada na soltura. Uma flecha em voo já pertence ao mundo.
    for(const q of list)if(!q.origin)q.ev.cancelled=q.ev.done=true;
    const flying=list.filter(q=>q.origin);
    if(flying.length)swings.set(a,flying);else swings.delete(a);
  }
  const timings={
    sword:[.43,.64],great:[.44,.63],dagger:[.40,.64],axe:[.48,.65],
    hammer:[.51,.61],mace:[.45,.49],flail:[.53,.70],spear:[.46,.64],
    staff:[.53,.69,380],wand:[.45,.67,460],bow:[.49,.49,680],crossbow:[.32,.32,900]
  };
  function cancelSwings(a){
    delete a.flyingSpells;
    chains.delete(a);
    dodgeWindows.delete(a);
    for(const shot of swings.get(a)||[])shot.ev.done=true;
    swings.delete(a);
  }
  function prepareSwing(s,ev,attack){
    const a=s.adv,model=weaponFamily(ev.art);
    const [light,heavy,speed]=timings[model]||[.48,.60];
    const phase=attack.heavy?heavy:light,start=ev.fromDraw?(attack.ranged?phase:.44):0;
    const dx=(ev.tx-s.x)*caveWidth,dy=(ev.ty-s.y)*caveHeight,d=Math.hypot(dx,dy);
    const axis=d?{x:dx/d,y:dy/d}:direction(s);
    const delay=Math.max(0,(phase-start)/(1-start))*ev.recovery;
    Object.assign(ev,{phase,delaySeconds:delay,projectile:!!speed,elapsed:0});
    const list=swings.get(a)||[];
    list.push({...attack,model,axis,ev,delay,speed:speed*ev.flightSpeed||0,travel:0,reach:attack.range*1280,
      origin:speed&&delay===0?{x:s.x,y:s.y}:null,arena:a.festivalMatch?.arena,elapsed:0});
    swings.set(a,list);
    return list.at(-1);
  }
  // Atualiza apenas a mira durante a preparação. Depois da soltura o eixo é imutável.
  function trackAim(s,q,dt){
    const ev=q.ev;
    const target=floorState(s).enemies.find(e=>e.id===ev.target&&e.hp>0&&!e.sealed);
    if(!target||!sight(s,s,target))return;
    const dx=(target.x-s.x)*caveWidth,dy=(target.y-s.y)*caveHeight;
    const d=Math.hypot(dx,dy);
    if(!d||d>weaponLimit(q.reach,target,true)+12)return;
    const lead=Math.min(.30,d/q.speed);
    const vx=dt&&q.previous?(target.x-q.previous.x)*caveWidth/dt:0;
    const vy=dt&&q.previous?(target.y-q.previous.y)*caveHeight/dt:0;
    q.previous={x:target.x,y:target.y};
    const predict=Math.min(lead,18/(Math.hypot(vx,vy)||1));
    const x=dx+vx*predict,y=dy+vy*predict,len=Math.hypot(x,y);
    if(!len)return;
    q.axis={x:x/len,y:y/len};
    ev.x=s.x;ev.y=s.y;
    ev.tx=s.x+x/caveWidth;ev.ty=s.y+y/caveHeight;
  }
  function resolveContact(s,q,e){
    const a=s.adv,{held,heavy,heldSeconds,ammo,ranged,status,intact,damage}=q;
    if(e.kind==='discovery')return discoveries.strike(s,floorState(s),e,ammo?.endsWith('_fire')||held==='weapon_wand_fire',heavy?2:1);
    if(e.kind==='breakable')return damageBreakable(s,e);
    const bonus=q.bonus;
    let scale=q.scale;
    if(bonus?.execute&&e.hp<=e.maxHp*.5)scale*=bonus.execute;
    if(bonus?.far&&dist(q.origin,e)*1280>=build.archery.distance)scale*=bonus.far;
    if(bonus?.interrupt&&e.pending)scale*=bonus.interrupt;
    if(!ranged&&heldSeconds>=.25&&e.type==='enemy_ashwing_matriarch'&&e.pending?.id==='action_ashwing_matriarch_special')scale*=1.35;
    if(ammo?.endsWith('_silver')&&/undead|shadow/.test(D.enemies[e.type].faction))scale*=1+silverArrowBonus;
    if(q.wound>0&&!resistStatus(s,e))e.wounded=a.clock+q.wound;
    const before=e.hp;
    const massive=D.massive(e);
    const source=q.speed?q.origin:{...q.origin,contactRadius:bodyRadius(e),
      sweepAxis:q.intact&&build.sweep[q.model]&&q.model!=='spear'&&q.model!=='hammer'?q.axis:null};
    const result=hit(s,e,damage*scale,massive&&heavy&&status==='stun'?'':status,false,held,s,0,ammo,true,bonus?.crit||0,null,heavy?':heavy':':light',source,!!bonus);
    if(e.hp<before&&held&&held!=='unarmed'&&!a.festivalMatch)
      announceTechniques(s,grim.trainWeapon(a,held));
    if(e.hp<before&&(q.model==='great'||q.model==='axe')){
      // Fixar o alvo primário do golpe, inclusive no abate. Nunca gravar no save.
      q.ev.contact={id:e.id,type:e.type,x:e.x,y:e.y,at:a.clock};
      q.ev.contactHold=.04;
    }
    if(!q.speed&&e.hp<before&&(heavy||bonus))q.ev.contactHold=bonus?.055:.04;
    if(bonus?.mana&&e.hp<before)s.mana=Math.min(maxMana(a),s.mana+bonus.mana*recoveryFactor(a));
    if(intact&&!ranged&&e.hp<before&&(!massive||heavy||bonus)){
      const force=q.model==='hammer'?1.35:q.model==='axe'?1.14:q.model==='mace'?.85:1;
      const weight=heldSeconds>=1.5?2.35:heldSeconds>=.9?2:heavy?1.8:1;
      const leverage=heavy&&e.boss&&e.level>15?1+.04*(upgrade(a,held).rank||0):1;
      hitPosture(a,e,D.weapons[held].damage*weight*force*leverage*(bonus?.posture||1)*(massive?.25:1)*(1+training(a,'strength')*build.posture));
    }
    return result;
  }
  function touchesSweep(q,along,side,angle,half,radius){
    const reach=q.reach;
    if(q.model==='spear'){
      const tip=q.heavy?6:4;
      return Math.hypot(Math.max(0,along-(reach-tip)),side)<=tip+radius;
    }
    if(q.model==='hammer'){
      const head=reach*(q.heavy?.57:.5);
      return Math.hypot(along-(reach-head),side)<=head+radius;
    }
    if(angle<=half)return true;
    // A distância à borda finita do setor cobre também o canto externo.
    const x=Math.cos(half),y=Math.sin(half),t=Math.min(reach,along*x+side*y);
    return Math.hypot(along-t*x,side-t*y)<=radius;
  }
  function swingTarget(s,q,limit,edges){
    const f=floorState(s),{axis,origin,reach,speed}=q;
    const sweep=!speed&&q.intact&&build.sweep[q.model];
    const half=sweep&&(sweep[1]+(q.heavy?10:0)+(q.bonus?.arc||0))*Math.PI/180;
    let best=null,first=Infinity;
    function consider(e,object){
      if(e.kind!=='discovery'&&(!e.hp||object&&e.kind!=='breakable'||!object&&(e.sealed||neutral(s,e))))return;
      const dx=(e.x-origin.x)*caveWidth,dy=(e.y-origin.y)*caveHeight;
      const along=dx*axis.x+dy*axis.y,side=Math.abs(dx*axis.y-dy*axis.x);
      const distance=Math.hypot(dx,dy);
      if(along< -contactEpsilon||distance>(object?reach+12+contactEpsilon:weaponLimit(reach,e,speed)))return;
      let contact=distance;
      if(speed){
        const radius=object?11:flightRadius(e);
        if(side>radius)return;
        const chord=Math.sqrt(radius*radius-side*side);
        if(along+chord<q.travel)return;
        contact=Math.max(q.travel,along-chord);
        if(contact>limit)return;
      }else if(sweep&&!object){
        const angle=Math.atan2(side,along);
        if(!touchesSweep(q,along,side,angle,half,bodyRadius(e)+contactEpsilon)||!sight(s,origin,e))return;
        const edge=sweep[2]*(q.bonus?.edge||1)*(1-.25*Math.min(1,distance/reach)-.3*Math.min(1,angle/half));
        edges.push({e,edge,score:distance+angle*reach*.35});
        if(e.id===q.ev.target)contact=-1;
      }else{
        const width=q.model==='spear'?14:12+Math.min(q.heavy?24:16,along*.45);
        if(side>width+(object?0:bodyRadius(e)))return;
        if(e.id===q.ev.target)contact=-1;
      }
      if(contact>=first||((!sweep||object)&&!sight(s,origin,e)))return;
      first=contact;best=e;
    }
    for(const e of f.enemies){
      consider(e,false);
      if(e.hp>0&&!e.deathWardUsed&&e.soulVessel)consider(e.soulVessel,true);
    }
    for(const site of f.sites||[])consider(site,true);
    for(const site of f.discoveries||[])if(discoveries.fragile(site)&&(site.type!=='oil'||q.ammo?.endsWith('_fire')||q.held==='weapon_wand_fire'))consider(site,true);
    return best;
  }
  // Avança somente os golpes. O laboratório também usa este passo com a IA parada.
  function advanceWeapons(s,dt){
    const a=s.adv,list=swings.get(a);
    if(!list)return '';
    let report='';
    for(const q of list){
      const ev=q.ev;
      if(a.dead||s.scene!=='cave'||a.floor!==ev.floor||a.run!==ev.run||a.festivalMatch?.arena!==q.arena){
        ev.done=true;continue;
      }
      if(!q.origin&&q.speed&&ev.target&&q.delay>0)trackAim(s,q,dt);
      ev.elapsed=q.elapsed+=dt;
      if(q.elapsed+1e-9<q.delay)continue;
      if(!q.origin){
        q.origin={x:s.x,y:s.y};
        ev.x=s.x;ev.y=s.y;
      }
      const limit=q.speed?Math.min(q.reach,Math.max(0,q.elapsed-q.delay)*q.speed):q.reach;
      const edges=[],target=swingTarget(s,q,limit,edges);
      if(q.speed){
        q.travel=limit;
        const point={x:q.origin.x+q.axis.x*limit/caveWidth,y:q.origin.y+q.axis.y*limit/caveHeight};
        ev.flight=point;
        if(!target&&limit<q.reach&&sight(s,q.origin,point))continue;
      }
      ev.done=true;
      if(target){
        const message=resolveContact(s,q,target);
        if(edges.length>1&&target.kind!=='breakable'&&target.kind!=='discovery'){
          const cap=build.sweep[q.model][0]+Number(q.heavy)+(q.bonus?.targets||0);
          let count=1;
          for(const {e,edge} of edges.sort((x,y)=>x.score-y.score||x.e.id.localeCompare(y.e.id))){
            if(e===target||e.hp<=0)continue;
            if(count>=cap||a.dead||a.floor!==ev.floor)break;
            // Não replicar efeitos da arma, postura ou crítico nos cortes laterais.
            hit(s,e,q.damage*q.scale*edge,'',false,q.held,s,0,null,false);
            count++;
          }
        }
        if(message){
          globalThis.Estado?.nota(s,message);
          report=message;
        }
      }
    }
    const pending=list.filter(q=>!q.ev.done);
    if(pending.length)swings.set(a,pending);else swings.delete(a);
    return report;
  }
  function combatActions(s){
    const a=s.adv,atk=strike(s),light=atk.energy,empty=atk.ranged&&!arrow(s)?'Aljava vazia · equipe ou compre flechas':'';
    const rows=[A('light',reactionReady(s)?'Contra-ataque':'Ataque leve','X · '+light+' vigor',empty||cooldown(s,'weapon')||(s.energy<light?'Vigor insuficiente':'')),
      A('heavy','Ataque pesado','Q · '+(light+attackEnergy(s,3))+' vigor',empty||cooldown(s,'weapon')||(s.energy<light+attackEnergy(s,3)?'Vigor insuficiente':'')),
      a.charge?A('release','Liberar ataque carregado','Carga '+Math.min(100,Math.floor((a.clock-a.charge.start)*100))+'%',empty||(s.energy<light+attackEnergy(s,5)?'Vigor insuficiente':'')):A('charge','Preparar ataque carregado','Acumular força e liberar sobre o alvo',empty||cooldown(s,'weapon')),
      A('block','Bloquear','Guarda frontal · apare nos últimos 0,15 s · '+18*guardCost(s)+' de vigor por segundo',s.energy<guardCost(s)?'Requer 1 de vigor':''),
      A('dash','Impulso frontal','Ctrl · '+dashCost(s)+' vigor · sem proteção',a.rootUntil>a.clock?rootedMessage:cooldown(s,'dash')||(s.energy<dashCost(s)?'Vigor insuficiente':'')),
      A('dodge','Esquivar','Proteção por 0,40 s · '+dodgeCost(s).toFixed(1)+' vigor',a.rootUntil>a.clock?rootedMessage:cooldown(s,'dodge')||(s.energy<dodgeCost(s)?'Vigor insuficiente':'')),
      A('magic',D.spells[a.spell].name,'Magia preparada · '+powerMana(s,a.spell,D.spells[a.spell])+' mana',castBlock(s,a.spell,D.spells[a.spell])),
      A('breathe','Recuperar o fôlego','+16 vigor e +6 mana · recarga de 5 s · expõe à reação do alvo',cooldown(s,'breathe'))];
    prepared(a).forEach((id,i)=>{if(id)rows.push(A('slot:'+i,(i+1)+' · '+D.skills[id].name,'Habilidade equipada',castBlock(s,id,D.skills[id])));});
    return rows;
  }
  const fixedBowShots=new Set(['skill_ranged_line_piercer','skill_ranged_multishot_fan','skill_ranged_bleeding_arrow']);
  function geometry(id,d,s){
    const cone=d.shape===1||id==='skill_magic_chama_breve';
    const radial=d.shape===2||id==='skill_melee_whirl_cut';
    const grimoireProjectile=D.spells[id]&&d.shape===0&&d.damage>0;
    if(grimoireProjectile||(D.spells[id]&&radial)||id==='skill_magic_fire_spark'){
      const reach=d.range*caveTilePixels/1280;
      return {cone,radial,radius:radial?reach:0,reach};
    }
    if(d.pulses>1){
      const tile=caveTilePixels/1280;
      return {cone,radial,radius:d.range*tile,reach:d.targetingRange*tile};
    }
    const launch=s&&id.startsWith('skill_ranged_')&&d.damage>0?1+lunarBonus[lunarRank(s,'alihana')]:1;
    if(fixedBowShots.has(id)){
      const tiles=d.range+.5*(s?.adv.ranks.ranged_long_sight||0);
      return {cone:false,radial:false,radius:0,reach:tiles*caveTilePixels/1280*launch};
    }
    const units=d.maxCharge||id==='skill_ranged_marked_prey'?caveTilePixels/1280:.07;
    return {cone,radial,radius:Math.max(.13,(d.radius||1)*.06),reach:Math.max(.105,((d.range||4)+(d.dash||d.leap||0))*units)*launch};
  }
  function bowPaths(s,id,reach){
    const fan=id==='skill_ranged_multishot_fan',heading=globalThis.MiraControle?.vetor?.(s)||direction(s),base=Math.atan2(heading.y,heading.x);
    const f=floorState(s),foes=f.enemies.filter(e=>e.hp>0&&!e.sealed&&!neutral(s,e));
    const contacts=[],ends=[];
    // The visual fan orders its arrows center, left, right. The authored total spread is 28°.
    for(const degrees of fan?[0,-14,14]:[0]){
      const ray=ends.length,angle=base+degrees*Math.PI/180,x=Math.cos(angle),y=Math.sin(angle);
      let length=0,end={x:s.x,y:s.y};
      for(let step=1,steps=Math.ceil(reach/6);step<=steps;step++){
        const forward=reach*step/steps,point={x:s.x+x*forward/caveWidth,y:s.y+y*forward/caveHeight};
        if(!sight(s,end,point)||!fan&&!caveFloor.clear(point.x,point.y,f.nodes))break;
        length=forward;end=point;
      }
      ends.push(end);
      for(const foe of foes){
        const dx=(foe.x-s.x)*caveWidth,dy=(foe.y-s.y)*caveHeight,forward=dx*x+dy*y,side=dx*y-dy*x;
        const radius=foe.boss?16:10;
        if(forward<=0||Math.abs(side)>radius)continue;
        const distance=Math.max(0,forward-Math.sqrt(radius*radius-side*side));
        if(distance<=length&&sight(s,s,foe))contacts.push({foe,ray,distance});
      }
    }
    contacts.sort((a,b)=>a.distance-b.distance||a.ray-b.ray||String(a.foe.id).localeCompare(String(b.foe.id)));
    return {contacts,ends,fan};
  }
  function castTarget(s,id,d){
    const g=geometry(id,d,s);
    if(id==='skill_ranged_marked_prey'){
      if(globalThis.MiraControle?.vetor?.(s))return contact(s,g.reach);
      return living(s).filter(e=>!neutral(s,e)&&dist(s,e)<=g.reach&&sight(s,s,e))
        .sort((left,right)=>dist(s,left)-dist(s,right)||String(left.id).localeCompare(String(right.id)))[0];
    }
    return contact(s,g.radial?g.radius:g.reach);
  }
  const travelsOnCast=(id,d)=>d.dash||d.leap||id.includes('avanco')||id.includes('investida');
  function irrigationTargets(s){
    if(s.scene!=='farm'||!s.village?.plots||s.village.anexo)return [];
    const farm=globalThis.FazendaVisual||require('./fazenda-visual.js');
    return s.village.plots.flatMap((plot,index)=>{
      if(!plot.tilled||plot.watered||(plot.area||'farm')!==(s.village.farmArea||'farm'))return [];
      const p=farm.location(index,s);
      if(!p||farm.room(p)!==farm.room(s))return [];
      const distance=Math.hypot((s.x-p.x)*1500,(s.y-p.y)*1000);
      return distance<=96?[{plot,index,x:p.x,y:p.y,distance}]:[];
    }).sort((a,b)=>a.distance-b.distance||a.y-b.y||a.x-b.x||a.index-b.index);
  }
  function castBlock(s,id,d) {
    const technique=grim.actions[id]?.id;
    if(healingSealed(s)&&(d?.heal||id==='spell_heal'||id==='skill_survival_last_breath'||grim.restore.has(technique)||['S21','A5'].includes(technique)))return healingBlock(s);
    if(grim.actions[id])return grim.block(s,d,grimApi);
    const mismatch=grim.gripBlock(s.adv,grim.actions[grim.aliases[id]],usable);
    if(mismatch)return mismatch;
    if(grim.aliases[id]&&ready(s,grim.aliases[id]))return 'Em recarga.';
    if(s.adv.rootUntil>s.adv.clock&&travelsOnCast(id,d))return rootedMessage;
    if(s.adv.silenceUntil>s.adv.clock)return 'Silêncio impede a conjuração';
    if(s.adv.pendingSpell&&D.spells[id])return 'Conjuração em andamento';
    if(basicProjectiles.has(id)&&s.adv.grimReady>s.adv.clock)return 'Em recarga.';
    if(cooldown(s,id))return cooldown(s,id);
    const w=wandFor(s,id,d);
    if(w&&!charges(s.adv,w)&&!s.adv.grimoire.includes(id))return 'Varinha sem cargas · descanse para recarregar';
    if(id.startsWith('skill_ranged_')&&d.damage){
      if(!strike(s).ranged)return 'Requer um arco equipado em boas condições';
      const count=d.projectiles||1;if(arrowCount(s,arrow(s))<count)return 'Requer '+count+' flecha(s) do mesmo tipo';
    }
    if(s.mana<powerMana(s,id,d)||(!D.spells[id]&&s.energy<skillEnergy(s,d)))return 'Mana ou vigor insuficiente';
    if(supplies[id]&&!chargeItem(s,supplies[id]))return 'Requer '+itemName(supplies[id]);
    if(id==='skill_crafting_irrigador_portatil'&&!irrigationTargets(s).length)return 'Requer canteiros preparados e secos na fazenda';
    if(id.includes('repair')||id.includes('field_patch')){
      const a=s.adv;if(a.repairJob)return 'Um reparo está em andamento';
      const cap=id==='skill_crafting_quick_repair'?.85:.60;
      if(!a.right||a.durability[a.right]>=durabilityMax(a,a.right)*cap)return 'A arma equipada já tem boa integridade';
    }
    if((id==='skill_survival_kit_emergencia'||id==='skill_survival_campo_seguro')&&s.scene==='cave'&&living(s).some(foe=>!neutral(s,foe)&&dist(s,foe)<.16&&sight(s,s,foe)))return 'Afaste-se das criaturas para preparar o suprimento';
    if(id==='skill_survival_kit_emergencia'&&s.energy>=maxEnergy(s.adv)&&!(s.fatigue>0))return 'Vigor cheio e sem fadiga';
    if(id==='skill_survival_last_breath'&&(s.hp>maxHP(s.adv)*.35||s.adv.breathRun===s.adv.run))return 'Disponível uma vez por incursão, com vida baixa';
    if(id==='skill_survival_campo_seguro'&&(s.scene!=='cave'||s.adv.campRun===s.adv.run))return 'Um acampamento por incursão';
    if(id==='skill_survival_isca_improvisada'&&(s.scene!=='cave'||!target(s)))return 'Requer uma criatura na caverna';
    if(id==='skill_magic_slowing_sigils'&&s.scene!=='cave')return 'Disponível na caverna';
    if(id==='skill_melee_offhand_cut'&&!paired(s.adv)&&!usable(s.adv,s.adv.left))return 'Equipe uma arma na mão secundária ou um par de adagas';
    if((d.damage>0||d.reaction)&&s.scene!=='cave')return 'Disponível na caverna';
    if(d.pulses>1&&!sight(s,s,cloudAim(s,id,d)))return 'O ponto de mira está bloqueado.';
    if(id==='skill_ranged_marked_prey'){
      if(s.scene!=='cave'||!castTarget(s,id,d))return 'Requer uma criatura visível em até 8 tiles';
    }
    return '';
  }

  function shrine(s) {
    const a=s.adv, rows=[];
    for(const f of a.carried){
      const previous=fragments[fragments.indexOf(f)-1];
      rows.push(A('integrate:'+f,'Integrar Fragmento da '+names[f],'Desperta uma função da Fonte',previous&&!a.fragments.includes(previous)?'Integre primeiro '+names[previous]:''));
    }
    const waterBlock=!a.fragments.includes('water')?'Requer o Fragmento da Água':a.waterDay===s.day&&(a.waterUses||1)>=1+modifier(s,'RelicLivingWaterPerDay')?'Retorne amanhã':'';
    rows.push(A('water','Beber água viva','Restaura vida, vigor e mana',healingBlock(s)||waterBlock),A('bottle','Encher frasco de água viva','Adicionar à mochila · consome a carga da Fonte',waterBlock));
    if(a.fragments.includes('water'))rows.push(A('purify','Purificação menor','Recupera a barreira até 8 pontos'));
    if(a.fragments.includes('life'))rows.push(A('purifyPlus','Purificação avançada','Restaura toda a vida e recupera a barreira até 30 pontos',healingBlock(s)));
    rows.push(A('respec','Redistribuir pontos',a.respecs?'250 moedas':'Primeira redistribuição gratuita',!a.fragments.includes('memory')?'Requer o Fragmento da Memória':a.respecs&&s.gold<250?'Ouro insuficiente':''));
    if(a.confirm==='respec')rows.unshift(A('refund','Confirmar redistribuição','Reembolsa as patentes e esvazia os quatro encaixes'));
    const fee=s.village?.flags?.service_unlock_zrix_rescue_discount?30:50;
    if(a.corpse&&!a.dead)rows.push(A('recoverPaid','Pedir recuperação a Anya',fee+' moedas, descontáveis dos pertences recuperados',s.gold+(a.corpse.gold||0)<fee?'Ouro insuficiente':''));
    if(!a.ending){
      const memory=s.village?.quests?.mq_act4_04_broken_remembrance;
      const pending=memory&&!memory.done;
      const block=!a.fragments.includes('hope')||!a.gate?'Requer Esperança integrada e acesso ao nível 101':
        pending?'Conclua Lembrança quebrada no diário.':'';
      for(const [id,[label,desc]] of entries(endings))rows.push(A('ending:'+id,label+' a Fonte',desc,block));
      if(!block&&a.confirm?.startsWith('ending:'))rows.unshift(A('confirmEnding','Confirmar · '+endings[a.confirm.slice(7)][0],'A escolha persiste nesta campanha'));
    } else {
      if(!a.branchDone)rows.unshift(A('ithryndor','Encontrar Ithryndor',endings[a.ending][1]));
      const aftermath={protect:['Zelar pela nascente','Recuperar mana e colher água viva.'],seal:['Reforçar o selo','A barreira sela armadilhas e prepara a próxima expedição.'],use:['Explorar o filão bromeciano','Extrair liga tecnológica aumenta a exposição à corrupção.']};
      rows.push(A('aftermath',...aftermath[a.ending],a.epilogueDay===s.day?'Retorne amanhã':''));
    }
    if(a.confirm)rows.push(A('cancel','Voltar sem confirmar'));
    return rows;
  }
  function actions(s,area) {
    init(s);const a=s.adv,rows=[];
    if(area?.startsWith('discovery:')&&s.scene==='cave')return discoveries.options(s,floorState(s),area.slice(10));
    if(a.festivalMatch&&['mine','ascent','descent','shrine'].includes(area))return [];
    if(a.dead)return area==='corpse'||area==='battle'||area==='shrine'?[A('tear','Usar Lágrima da Deusa','Reviver aqui com vida cheia',healingBlock(s)||(!a.corpse?.items.item_goddess_tear?'Sem lágrima no corpo':'')),A('respawn','Despertar na Fonte','Nova incursão; os marcos permanecem')]:[];
    switch(area){
      case 'battle':return s.scene==='cave'?combatActions(s):[];
      case 'mine':{
        if(s.scene!=='cave')return [];
        const f=floorState(s);
        for(const n of f.nodes){
          const ore=D.ores[n.type],hits=hitsLeft(s,n,ore),auxiliary=a.pick<ore.tier;
          let reason=hits<=0?'Veio esgotado':a.pick<ore.tier-1?'Exige pelo menos picareta grau '+(ore.tier-1):
            auxiliary&&f.pedrasRetiradas?.includes(n.id)?'Pedra já retirada nesta incursão. O veio exige picareta grau '+ore.tier+'.':
            s.energy<ore.energy?'Vigor insuficiente':'';
          if(!reason&&s.pack){
            const loot=miningYield(s,n,ore);
            if(Object.keys(loot).length&&!(globalThis.Mochila||require('./mochila.js')).fitsItems(s,loot))
              reason='Libere espaço na mochila para o material extraído.';
          }
          const dx=(n.x-s.x)*caveWidth,dy=(n.y-s.y)*caveHeight;
          const sector=['leste','sudeste','sul','sudoeste','oeste','noroeste','norte','nordeste'][(Math.round(Math.atan2(dy,dx)*4/Math.PI)+8)%8];
          const steps=Math.round(Math.hypot(dx,dy)/caveTilePixels);
          const position=steps?sector+' · '+steps+(steps===1?' bloco':' blocos'):'aqui';
          const hidden=hits>0&&f.pedrasRetiradas?.includes(n.id);
          const cost=auxiliary&&!reason?'Retirar 1 pedra · minério preservado':hits+(hits===1?' golpe restante':' golpes restantes');
          rows.push(A('mine:'+n.id,ore.name,(hidden?'Veio oculto sob a pedra · ':'')+position+' · '+cost+' · ferramenta grau '+ore.tier+' · '+ore.energy+' de vigor',reason));
        }
        const cache=f.sites.find(p=>p.kind==='treasure'),reward=chestSupplies(s,f);
        const risk=['','Risco baixo','Risco médio','Risco alto'][reward.tier];
        const detail=[risk,suppliesText(reward.coins,reward.items)].filter(Boolean).join(' · ');
        const far=cache&&(dist(s,{x:cache.x,y:cache.y+18/caveHeight})*1280>64||!sight(s,s,cache));
        const encounter=f.terrain?.mine?.encounter,p=encounter?.trap;
        const guards=encounter?.cacheRisk?.guardIds;
        const guarded=cache&&!far&&!f.chest&&guards?.length&&f.enemies.some(e=>
          guards.includes(e.id)&&e.hp>0&&!e.sealed&&!neutral(s,e)&&dist(e,cache)*1280<=256&&sight(s,e,cache));
        rows.push(A('caveChest','Abrir baú do andar',detail,f.chest?'Baú vazio':far?'Aproxime-se do baú.':guarded?'Afaste ou derrote os vigias do baú.':''));
        if(f.trap&&(!encounter||p)){
          const far=p&&(dist(s,p)*1280>60||!sight(s,s,p));
          const name=schoolTraps.types[p?.device?.kind]?.name;
          rows.push(A('trap',name?'Desarmar · '+name:'Investigar armadilha',p?'Desarmar o mecanismo pela borda':a.revealUntil>a.clock||modifier(s,'TrapDetectionRadiusFlat')?'Mecanismo revelado · desarme seguro':'Tentar desarmar o mecanismo',far?'Aproxime-se do mecanismo.':''));
        }
        return rows;
      }
      case 'ascent':case 'descent':{
        if(s.scene!=='cave')return [];
        const f=floorState(s),boss=f.enemies.find(e=>e.boss&&e.hp>0);
        if(area==='descent')return [A('down','Descer ao andar '+Math.min(101,a.floor+1),`Nível recomendado: ${recommendedLevel(a.floor+1)} · Seu nível: ${s.level}`+
          (a.floor===99?trainText(' · Recupere vida e vigor antes de descer. A névoa bloqueia poções de vida e autocura.',
            ' · Restore health and stamina first. The mist blocks health potions and self-healing.'):''),a.floor>=101?'Último andar':boss?'Derrote o guardião':pace.block(s,a.floor+1)|| (a.floor===100&&(!a.gate||!a.fragments.includes('life'))?'Requer o Fragmento da Vida e o guardião derrotado':a.floor===100&&s.level<fonteLevel&&!a.visited[a.run+'-101']?'A Fonte exige nível '+fonteLevel+'. Enfrente criaturas nos andares 90 a 100.':''))];
        const landing=caveFloor.patamar('ascent'),atExit=Math.hypot((s.x-landing.x)*caveWidth,(s.y-landing.y)*caveHeight)<=64&&sight(s,s,landing);
        const exitReason=atExit?'':'Aproxime-se da escada de saída.';
        rows.push(A('up',a.floor===1?'Sair para a fazenda':'Subir ao andar '+(a.floor-1),'O estado do andar fica salvo',a.floor===1?exitReason:''));
        rows.push(A('surface','Retornar à superfície','Voltar à fazenda',exitReason));
        for(const n of a.checkpoints.filter(x=>x!==a.floor).slice().reverse())rows.push(A('check:'+n,'Marco · andar '+n,'Viajar para um marco descoberto',pace.block(s,n)));
        return rows;
      }
      case 'corpse':{
        const body=a.corpse;if(!body)return [];
        const reason=s.scene!=='cave'||a.floor!==body.floor||a.festivalMatch?'Visite o andar do corpo':
          Math.hypot((s.x-body.x)*caveWidth,(s.y-body.y)*caveHeight)>64||!sight(s,s,body)?'Aproxime-se do corpo.':'';
        return [A('recover','Recolher pertences','Corpo no andar '+body.floor,reason)];
      }
      case 'shrine':return shrine(s);
      case 'inventory':case 'characterEquipment':
        if(area==='inventory'){
          rows.push(A('equipMode',a.equipMode?'Fechar equipamento':'Equipamento e reparo','Mão principal, secundária e durabilidade'));
          if(!a.equipMode)return rows;
        }
        rows.push(...repairRows(s));
        for(const item of Object.keys(s.bag))rows.push(...itemActions(s,item,true));
        for(const [slot,id] of entries(a.worn||{}))rows.push(A('takeOff:'+slot,'Retirar '+itemName(id),'Guardar na mochila'));
        for(const id of Object.keys(a.durability)){
          const w=D.weapons[id];if(!w)continue;
          rows.push(A('right:'+id,'Principal · '+weaponName(id),'Integridade '+Math.ceil(a.durability[id])+'/'+durabilityMax(a,id)+(wandProfiles[id]?' · '+charges(a,id)+'/'+wandProfiles[id].charges+' cargas':''),a.right===id?'Equipada':''));
          if(!w.two)rows.push(A('left:'+id,'Secundária · '+weaponName(id),'Empunhadura de apoio',a.left===id?'Equipada na secundária':leftBlocked(s,id)));
        }
        if(a.left)rows.push(A('unhand','Esvaziar mão secundária'));
        return rows;
      case 'character':{
        const points=attributePoints(s);
        const balance=points===1?trainText('1 ponto disponível','1 point available'):points+trainText(' pontos disponíveis',' points available');
        for(const [id,pt,en,detailPt,detailEn] of attributes){
          const name=trainText(pt,en),current=1+invested(a,id);
          let preview=current+(points&&current<100?' → '+(current+1):'')+' · '+trainText(detailPt,detailEn);
          const progress=(pt,en,calculate,unit='%')=>{
            const before=calculate(current-1),after=calculate(current);
            const format=value=>trainText(String(value).replace('.',','),String(value))+unit;
            return ' · '+trainText(pt,en)+' '+format(before)+(points&&current<100&&after!==before?' → '+format(after):'');
          };
          const bonus=cap=>n=>+(100*curve(n)*cap/build.curve[build.curve.length-1][1]).toFixed(2);
          if(id==='constitution'||id==='willpower'){
            const hp=id==='constitution',base=(hp?maxHP(a):maxMana(a))-vitalBonus(current-1);
            preview+=' · 1–10 +4 / 11–20 +8 / 21+ +12';
            preview+=progress(hp?'Vida máxima':'Mana máxima',hp?'Maximum health':'Maximum mana',n=>base+vitalBonus(n),'');
          }
          if(id==='dexterity'){
            preview+=progress('Crítico físico e mágico','Physical and magic critical chance',n=>+(curve(n,4)*100).toFixed(2));
            preview+=progress('Movimento','Movement',n=>+(curve(n,3)*100).toFixed(2));
            preview+=progress('Cadência','Attack rate',n=>+(curve(n)*100).toFixed(2));
            preview+=progress('Esquiva','Dodge',n=>+dodgeRecovery(s,n).toFixed(3),' s');
          }
          if(id==='strength')preview+=progress('Pressão de postura','Posture pressure',bonus(build.posture))+progress('Economia com armas pesadas','Heavy weapon savings',bonus(build.heavySaving));
          if(id==='constitution')preview+=progress('Estabilidade','Stability',bonus(build.stability));
          if(id==='breath')preview+=progress('Dano crítico físico','Physical critical damage',n=>+(curve(n,5)*100).toFixed(2));
          if(id==='willpower')preview+=progress('Dano crítico mágico','Magic critical damage',n=>+(curve(n,5)*100).toFixed(2));
          if(id==='breath')preview+=progress('Economia de vigor','Stamina savings',bonus(build.staminaSaving));
          if(id==='willpower')preview+=progress('Amplitude de magias','Spell reach',grim.willBonus);
          if(id==='willpower')preview+=progress('Regeneração de mana','Mana regeneration',bonus(build.manaRegen));
          if(id==='intelligence')preview+=progress('Economia de mana','Mana savings',bonus(build.manaSaving));
          const row=A('attribute:'+id,trainText('Investir em ','Invest in ')+name,preview+' · '+balance,
            points<=0?trainText('Sem pontos de atributo','No attribute points'):current>=100?trainText('Atributo no máximo','Attribute at maximum'):'');
          row.preview=preview;rows.push(row);
        }
        a.slots.forEach((id,i)=>{if(id)rows.push(A('slot:'+i,'Usar '+D.skills[id].name,'Encaixe '+(i+1),castBlock(s,id,D.skills[id])));});
        for(const id of new Set([...a.grimoire,...equippedSpells(a)].filter(k=>D.spells[k]))){
          const d=D.spells[id],description=d.description?' · '+d.description:'';
          rows.push(A('spell:'+id,d.name,powerMana(s,id,d)+' mana · '+(powerCooldown(s,d.cd)+' s de recarga')+description,a.spell===id?'Preparada':''));
        }
        rows.push(A('cast','Conjurar '+D.spells[a.spell].name,'Usa a magia preparada',castBlock(s,a.spell,D.spells[a.spell])));
        return rows;
      }
      case 'skills':{
        syncPoints(s);
        for(const [id,name] of entries(trees))rows.push(A('tree:'+id,name,treeSpent(a,id)+' pontos investidos',a.tree===id?'Árvore aberta':''));
        for(const [id,d] of entries(D.nodes).filter(([,d])=>d.tree===a.tree)){
          rows.push(A('node:'+id,d.name,'Grau '+d.tier+' · patente '+(a.ranks[id]||0)+' · '+(d.description||'')));
        }
        const d=D.nodes[a.selected];if(d){
          rows.unshift(A('buy:'+a.selected,'Treinar '+d.name,'1 ponto por patente',blockNode(s,a.selected)));
          if(a.selected!=='crafting_shop_sense'&&a.ranks[a.selected]&&d.variants?.length)for(const variant of d.variants)rows.unshift(A('variant:'+variant,'Afinidade · '+variant,'Escolha exclusiva até o respec',a.variants?.[d.tree]?'Afinidade já escolhida':''));
          if(a.selected==='crafting_shop_sense'&&a.ranks[a.selected])for(const [key,name] of [['buy','Compra'],['sell','Venda']])rows.unshift(A('trade:'+key,'Foco · '+name,'Aplicar bônus de comércio',a.tradeFocus===key?'Ativo':''));
          if(d.action&&D.skills[d.action]&&a.ranks[a.selected]){
            for(let i=0;i<4;i++)rows.unshift(A('bind:'+i,'Encaixar '+d.name+' em '+(i+1),a.slots[i]?D.skills[a.slots[i]].name:'Vazio'));
          }
        }
        return rows;
      }
      case 'bestiary':{
        rows.push(A('bestiaryFilter',a.filter==='known'?'Ver catálogo completo':'Ver descobertos'));
        for(const [id,d] of entries(D.enemies).filter(([id])=>a.filter==='all'||a.seen[id]).sort((x,y)=>x[1].name.localeCompare(y[1].name))){
          rows.push(A('entry:'+id,d.name,a.seen[id]?'Encontrado · '+(a.kills[id]||0)+' vitórias':'Registro por descobrir'));
        }
        return rows;
      }
      case 'services':case 'workshop':{
        const upgrade=pickUpgrades[a.pick+1];
        const bonus='Um golpe a menos em veios intactos de três golpes ou mais.';
        if(upgrade){
          const {gold,item,count}=upgrade,cost=gold+' moedas e '+count+' × '+oreNames[item];
          rows.push(A('pick','Melhorar picareta · grau '+(a.pick+1),cost+(a.pick===5?' · Opcional. '+bonus:''),
            s.gold>=gold&&s.bag[item]>=count?'':'Requer '+cost));
        }else rows.push(A('pick','Picareta · grau '+a.pick,bonus,'Grau máximo'));
        const rank=a.ranks.crafting_capstone_master_artisan||0;
        if(rank>0){
          rows.push(A('forge:quality','Forja Viva · qualidade','Aplicar à próxima receita elegível',a.forgeDay===s.day?'Já usada hoje':''));
          if(rank>=2)rows.push(A('forge:material','Forja Viva · poupar material','Poupar uma unidade de ingrediente comum',a.forgeDay===s.day?'Já usada hoje':''));
          if(a.forge)rows.push(A('forge:off','Cancelar preparo da Forja Viva'));
        }
        if(a.ranks.crafting_salvage_method||grim.rank(a,'O22')){
          for(const [id,n] of entries(s.bag)){
            const recipe=salvageRecipe(id);if(n>0&&recipe)rows.push(A('salvage:'+id,'Desmontar '+itemName(id),'Recuperar 40% dos materiais comuns, arredondados para baixo'));
          }
        }
        return rows;
      }
      case 'market':{
        const village=s.village,stores=globalThis.AldeiaDados;
        const merchant=stores?.shops[village?.shop]?.npc;
        if(!merchant||village.marketTab!=='buy'||!globalThis.RotinasCidade.open(s,merchant))return rows;
        if(!globalThis.Aldeia.shopLocal(s,village.shop))return rows;
        const arms=merchant==='npc_brumdar'||merchant==='npc_shop_weapons_armor';
        if(arms)rows.push(A('forgeGuide','Armas de ligas raras','Mithril · andar 60 / Liga bromeciana · 75 / Pedra negra · 90 / Ferro meteórico · 100','Receitas de forja liberadas pelos guardiões'));
        const offered=arms?saleArms(s):[];
        const start=(a.shopPage||0)*4;
        for(const [id] of offered.slice(start,start+4)){const price=armPrice(s,id);rows.push({...A('purchase:'+id,weaponName(id),'Arma · '+price+' moedas',s.gold<price?'Ouro insuficiente':''),offer:{item:id,quantity:1,price,arsenal:true}});}
        if(offered.length>4)rows.push(A('armsPage','Outras armas','Página '+((a.shopPage||0)+1)));
        if(merchant==='npc_thalindra'){
          const divineSpells=['anya_echo','senya_rupture'];
          const commonSpells=['arcane_projectile','spell_minor_heal','spell_fireball','spell_ice_spike',
            'spell_arcane_barrier','spell_flame_cone','spell_heal','spell_ice_nova',
            'spell_counterspell','spell_mirror_image','spell_haste','spell_drain_life'];
          const magicTier=Math.max(treeTier(a,'magic'),tierSpend.filter(n=>grim.familySpent(a,2)>=n).length);
          for(const id of [...commonSpells,...divineSpells]){
            if(a.grimoire.includes(id))continue;
            const divine=divineSpells.includes(id);
            const blocked=divine&&magicTier<5?'Exige grau 5 na árvore de Magia.':s.gold<25?'Ouro insuficiente':'';
            rows.push(A('learn:'+id,'Aprender '+D.spells[id].name,(divine?'Magia de grau 5':D.spells[id].description||'Grimório')+' · 25 moedas',blocked));
          }
        }
        return rows;
      }
      default:return [];
    }
  }
  function info(s,area){
    init(s);const a=s.adv;
    const best=a.chosenBestiary&&D.enemies[a.chosenBestiary];
    switch(area){
      case 'battle':{
        if(s.scene!=='cave')return [];if(a.dead)return ['Você caiu. Uma lágrima permite reviver no local.'];
        const e=target(s);
        const vitals=e?.type==='boss_archivist_of_silence'&&e.phase>=2?'Vitalidade oculta':
          e&&(e.boss||D.enemies[e.type]?.mini)?Math.ceil(100*e.hp/e.maxHp)+'%':e?.hp+'/'+e?.maxHp+' PV';
        const rows=['Andar '+a.floor+' · '+bands[currentBand(a)][1],e?creatureName(e)+(e.level?' · Nv. '+e.level:'')+' · '+vitals+(e.boss?' · fase '+e.phase:''):'Área pacificada',weaponName(a.right)+(a.right&&!usable(a,a.right)?' quebrada · lutando com os punhos':'')+' · '+D.spells[a.spell].name];
        if(a.battleRhythm?.until>a.clock)rows.push((a.battleRhythm.variant==='kanthor'?'Julgamento de Aço':'Fúria de Aço')+' · '+Math.ceil(a.battleRhythm.until-a.clock)+' s'+(a.battleRhythm.charge?' · contra-ataque disponível':''));
        if(a.confluence?.until>a.clock)rows.push((a.variants.magic==='anya'?'Semente de Anya · cura ou barreira':'Semente de Senya · magia ofensiva')+' · '+Math.ceil(a.confluence.until-a.clock)+' s');
        return rows;
      }
      case 'mine':return ['Picareta grau '+a.pick+' · '+(a.pick>=6?'Um golpe a menos em veios intactos de três golpes ou mais.':'Um grau abaixo permite retirar uma pedra por veio a cada incursão, sem gastar o minério.')];
      case 'ascent':case 'descent':{
        const rows=['Andar '+a.floor+' · '+a.checkpoints.length+' marcos descobertos.'];
        return rows;
      }
      case 'shrine':return [(s.village?.quests?pace.status(s):'Ato '+a.chapter)+' · '+(a.fragments.map(id=>names[id]).join(' / ')||'Fonte adormecida'),a.ending?endings[a.ending][1]:'Fragmentos guardados: '+(a.carried.map(id=>names[id]).join(', ')||'nenhum')];
      case 'skills':return [a.points+' pontos disponíveis · '+trees[a.tree]+' · grau '+treeTier(a,a.tree),'Atalhos: '+a.slots.map((id,i)=>(i+1)+' '+(D.skills[id]?.name||'—')).join(' / ')];
      case 'character':return ['Nível '+s.level+' · '+Math.floor(s.xp)+'/'+nextXp(s.level)+' XP','Principal: '+weaponName(a.right)+' · secundária: '+weaponName(a.left),'Barreira '+a.barrier+' · magia preparada: '+D.spells[a.spell].name];
      case 'inventory':return ['Principal: '+weaponName(a.right)+' · '+(a.durability[a.right]||0)+' de integridade'];
      case 'corpse':{
        const corpse=a.corpse;
        if(!corpse)return [a.dead?'Derrota · escolha seu retorno':'Nenhum corpo para recuperar'];
        const inventory=Object.entries(corpse.items||{}).filter(([,n])=>n>0);
        const detail=['Andar '+corpse.floor+' · '+(corpse.gold||0)+' moedas deixadas'];
        const loss=a.lastDefeat;
        if(loss?.floor===corpse.floor){
          detail.push(loss.source+' · '+loss.damage+' de dano · '+loss.absorbed+' mitigados · '+loss.energy+' de vigor restante');
          if(loss.condition!==null)detail.push('Integridade da arma na queda · '+loss.condition);
        }
        if(corpse.lostXp>0)detail.push('Perda na derrota · '+corpse.lostXp+' XP. Seu nível foi preservado.');
        if(corpse.gear?.right)detail.push('Arma principal deixada · '+weaponName(corpse.gear.right));
        if(inventory.length){
          const sample=inventory.slice(0,3).map(([id,n])=>n+' × '+(globalThis.Aldeia?.label(id)||id));
          detail.push('Na bolsa · '+sample.join(', ')+(inventory.length>3?' e mais '+(inventory.length-3)+' tipos de item':''));
        }
        const fee=s.village?.flags?.service_unlock_zrix_rescue_discount?30:50;
        detail.push('Volte ao andar '+corpse.floor+' para recolher os pertences ou peça a Anya na Fonte por '+fee+' moedas. O ouro do corpo pode cobrir a taxa.');
        detail.push('Uma nova derrota substitui estes pertences pelos da próxima queda.');
        return detail;
      }
      case 'bestiary':{
        const rows=[Object.keys(a.seen).length+' espécies encontradas · '+Object.values(a.kills).reduce((sum,n)=>sum+n,0)+' vitórias'];
        if(best){
          const id=a.chosenBestiary,page=D.bestiary[id],seen=a.seen[id],table=D.loot[best.loot];
          rows.push(best.name,page?.description||best.name);
          if(seen){
            rows.push(page?.behavior||(/tank/.test(best.move)?'Avança lentamente, com golpes de perto.':/strafe|orbit/.test(best.move)?'Circula o alvo durante a aproximação.':'Observe o preparo antes do contato.'));
            rows.push(page?.habitat||(best.min?'Andares '+best.min+' a '+best.max:bands[(best.band||1)-1]?.[1]));
          }
          if(a.kills[id]){
            rows.push('Recebe mais dano durante a recuperação dos golpes.');
            const matrix=tactics.resistance(id);
            for(const [key,label] of [['fire','Fogo'],['ice','Gelo'],['arcane','Arcano'],['shock','Choque'],['poison','Toxina']]){
              if(matrix[key]!=null&&!(id==='enemy_cindershard_wyrm'&&key==='fire'))
                rows.push(label+' · '+Math.round(100*matrix[key])+'% do dano direto');
            }
            if(matrix.status_bleed===0&&best.faction!=='faction_undead')rows.push('Imune a sangramento e veneno.');
            if(best.faction==='faction_undead')rows.push('Imune a sangramento e veneno.');
            if(id==='enemy_rot_beetle')rows.push('Carapaça resistente a golpes físicos. Vulnerável a martelo e toxinas.');
            if(id==='enemy_undead_shambler')rows.push('Resiste a gelo. Vulnerável a fogo, prata e luz.');
            if(id==='enemy_cindershard_wyrm')rows.push('Imune a fogo e queimadura. O gelo e o núcleo exposto após o pouso causam mais dano.');
            if(id==='enemy_construct_sentry'||id==='boss_vel_karaum')rows.push('Choque abre uma janela de três segundos.');
            const drops=table?[...table.fixed,...table.entries].map(r=>r.id).concat(table.essence||[]):[best.drop];
            rows.push('Saque possível · '+[...new Set(drops.filter(Boolean))].map(itemName).join(', '));
          }
        }
        return rows.filter(Boolean);
      }
      default:return [];
    }
  }
  function cancelSpell(s){
    const a=s.adv,pending=a.pendingSpell;if(!pending)return;
    delete a.pendingSpell;
    const queue=effects(s),cast=queue.findLastIndex(event=>event.kind==='magic'&&event.art===pending.id);
    if(cast>=0){queue[cast].cancelled=true;queue.splice(cast,1);}
    s.mana=Math.min(maxMana(a),s.mana+pending.mana);
    if(pending.wand)a.wandCharges[pending.wand]=Math.min(wandProfiles[pending.wand].charges,charges(a,pending.wand)+1);
  }
  function cast(s,id,d,rank=1) {
    const a=s.adv,blocked=castBlock(s,id,d);if(blocked)return blocked;
    const wand=channel(s,id,d),castPower=spellPower(s,id,d,rank);
    let charge=0,energy=d.energy||0;
    if(d.maxCharge){
      if(a.chargingSkill?.id!==id){a.chargingSkill={id,start:a.clock};return 'Tensionando o arco · solte a tecla ou toque no atalho de novo.';}
      const held=a.clock-a.chargingSkill.start,minHold=d.minHold;
      a.chargingSkill=null;
      if(held+1e-9<minHold)return 'Disparo cancelado antes da tensão mínima.';
      charge=num((held-minHold)/(d.chargeTime-minHold),0,1);
      energy=Math.round(energy+(d.maxEnergy-energy)*charge);
      if(s.energy<skillEnergy(s,d,energy))return 'Disparo cancelado · vigor insuficiente para essa tensão.';
    }
    const ammo=id.startsWith('skill_ranged_')&&d.damage?arrow(s):null;
    if(ammo)spendArrows(s,ammo,d.projectiles||1);
    const mana=powerMana(s,id,d);
    s.mana-=mana;if(!D.spells[id])s.energy-=skillEnergy(s,d,energy);
    if(basicProjectiles.has(id))a.grimReady=a.clock+.48;
    a.cooldowns[id]=a.clock+powerCooldown(s,d.cd??1);
    if(wand){a.wandCharges??={};a.wandCharges[wand]=charges(a,wand)-1;}
    if(s.scene==='cave'&&D.spells[id])a.attackStepUntil=Math.max(a.attackStepUntil||0,a.clock+.30);
    const used=chargeItem(s,supplies[id]),potency=payload(used);
    if(used&&--s.bag[used]===0)delete s.bag[used];
    const plan={rank,castPower,wand,charge,ammo,used,potency,mana,seedRank:seedRank(a,d)};
    const base=grim.fundamental(a,id);
    if(base)Object.assign(plan,{baseRank:base.rank,evolution:base.evolution,castTime:base.castTime,range:base.range,heal:base.heal});
    if(d===D.spells[id]&&d.castTime>0){
      Object.assign(plan,{id,mana,origin:{x:s.x,y:s.y},scene:s.scene,house:s.house,run:a.run,floor:a.floor,ready:a.clock+(plan.castTime??d.castTime)});
      a.pendingSpell=plan;
    }
    const result=resolveCast(s,id,d,plan,false);
    if(ammo||id.startsWith('skill_melee_')&&d.damage)wearStrike(s,id==='skill_melee_offhand_cut');
    return result;
  }
  function cloudAim(s,id,d){
    const reach=geometry(id,d,s).reach;
    const aim=living(s).find(e=>e.id===s.adv.target&&!neutral(s,e))||castTarget(s,id,d);
    if(aim){
      const scale=Math.min(1,reach/(dist(s,aim)||1));
      return {x:s.x+(aim.x-s.x)*scale,y:s.y+(aim.y-s.y)*scale};
    }
    const axis=direction(s);
    return {x:s.x+axis.x*reach*1280/caveWidth,y:s.y+axis.y*reach*1280/caveHeight};
  }
  // A conjuração paga o custo uma vez. O voo mantém IDs e coordenadas simples
  // para que salvar e voltar no meio do trajeto não antecipe nem duplique o dano.
  const aimedSpells=new Set(['arcane_projectile','spell_fireball','spell_ice_spike','skill_magic_fire_spark']);
  function arcaneTargets(s,origin,first,reach,evolution){
    const dx=(first.x-origin.x)*caveWidth,dy=(first.y-origin.y)*caveHeight,len=Math.hypot(dx,dy)||1;
    const side=living(s).filter(o=>{
      if(o===first||neutral(s,o)||dist(origin,o)>reach||!sight(s,origin,o))return false;
      const x=(o.x-origin.x)*caveWidth,y=(o.y-origin.y)*caveHeight;
      const along=(x*dx+y*dy)/len,cross=Math.abs(x*dy-y*dx)/len;
      return evolution==='pierce'?along>len&&cross<=14:along>0&&cross<=along*.65&&dist(first,o)*1280<=90;
    }).sort((l,r)=>dist(origin,l)-dist(origin,r)).slice(0,2);
    if(evolution==='pierce')return [first,...side].map((foe,i)=>({foe,factor:[1,.6,.4][i]}));
    return [first,side[0]||first,side[1]||first].map(foe=>({foe,factor:foe===first?.4:.6}));
  }
  function advanceSpells(s){
    const a=s.adv,shots=a.flyingSpells;
    delete a.flyingSpells;
    for(const shot of shots){
      if(a.dead||s.scene!=='cave'||a.run!==shot.run||a.floor!==shot.floor||!aimedSpells.has(shot.id))continue;
      const {id,origin,point}=shot,d=D.spells[id]||D.skills[id];
      if(a.clock+1e-9<shot.at){(a.flyingSpells??=[]).push(shot);continue;}
      if(!sight(s,origin,point))continue;
      breakByPower(s,origin,point,shot.radius,false,null,d.offensiveElement==='fire');
      if(a.dead)continue;
      // Aproximar-se pelo eixo do disparo ainda acerta. Sair de lado evita o contato.
      const dx=(point.x-origin.x)*caveWidth,dy=(point.y-origin.y)*caveHeight;
      const length=Math.hypot(dx,dy)||1;
      const target=shot.target&&living(s).find(o=>{
        if(o.id!==shot.target||neutral(s,o)||o.hidden||o.reassembleAt||!sight(s,origin,o))return false;
        const x=(o.x-origin.x)*caveWidth,y=(o.y-origin.y)*caveHeight;
        const along=(dx*x+dy*y)/length;
        return along>=0&&along<=length+12&&Math.abs(dx*y-dy*x)<=(shot.evolution==='pierce'?26:12)*length;
      });
      const blast=build.blast[id];
      const others=blast&&living(s).filter(o=>o!==target&&!neutral(s,o)&&
        dist(point,o)*1280<=blast.radius+1e-7&&sight(s,point,o)&&sight(s,origin,o));
      const strike=(foe,power,status)=>hit(s,foe,power,status,true,id,s,0,null,true,shot.extraCrit,shot.critical);
      const before=target?.hp,message=target&&strike(target,shot.power,shot.status);
      if(target&&id==='arcane_projectile'&&target.hp<before&&!shot.credited){
        grim.credit(a,shot);
        for(const q of shots)if(q.id===id&&q.start===shot.start)q.credited=true;
      }
      if(message)globalThis.Estado?.nota(s,message);
      if(blast)for(const foe of others){
        const falloff=1-.5*dist(point,foe)*1280/blast.radius;
        strike(foe,shot.power*blast.edge*falloff,'');
      }
    }
  }
  function resolveCast(s,id,d,plan,release){
    const a=s.adv,{rank,castPower,wand,charge,ammo,used,potency}=plan;
    const castData=plan.baseRank?{...d,range:plan.range}:d.maxCharge?{...d,range:d.range+(d.maxRange-d.range)*charge}:d;
    const caster=release&&plan.origin?{...s,...plan.origin}:s;
    const {radius,reach,cone}=geometry(id,castData,s);
    const paths=s.scene==='cave'&&(d.maxCharge||fixedBowShots.has(id))?bowPaths(s,id,reach*1280):null;
    const singleArrow=d.maxCharge||id==='skill_ranged_bleeding_arrow';
    let e=plan.shotPath?plan.shotPath[0].foe:paths?paths.contacts[0]?.foe:s.scene==='cave'?(id==='skill_survival_isca_improvisada'?target(s):castTarget(caster,id,castData)):null;
    if(d.shape===1&&plan===a.pendingSpell){
      plan.aim=e?{x:(e.x-s.x)*caveWidth,y:(e.y-s.y)*caveHeight}:direction(s);
    }
    if(release&&plan.aim){
      const {x,y}=plan.aim,length=Math.hypot(x,y)||1;
      e=living(s).filter(foe=>{
        const dx=(foe.x-caster.x)*caveWidth,dy=(foe.y-caster.y)*caveHeight,forward=(dx*x+dy*y)/length;
        return !neutral(s,foe)&&forward>0&&Math.abs(dx*y-dy*x)/length<8+forward*.32&&
          dist(caster,foe)<=geometry(id,d).reach&&sight(s,caster,foe);
      }).sort((left,right)=>dist(caster,left)-dist(caster,right))[0];
    }
    if(id==='skill_melee_battle_dash'&&e){
      const v=direction(s),dx=(e.x-s.x)*caveWidth,dy=(e.y-s.y)*caveHeight;
      if(dx*v.x+dy*v.y<=0||Math.abs(dx*v.y-dy*v.x)>26)e=null;
    }
    const flightSpeed=id.startsWith('skill_ranged_')?arrowFlight(s):1;
    const atTarget=d.damage>0||id==='skill_ranged_marked_prey'||id==='skill_survival_isca_improvisada';
    const payloadFamily=used?.includes('fire')?'fire':used?.includes('frost')?'ice':used?.includes('shock')?'storm':used?.includes('toxic')?'venom':'earth';
    const previous=release&&effects(s).findLast(event=>event.kind==='magic'&&event.art===id);
    const offensiveSpell=d.damage>0&&(D.spells[id]||id.startsWith('skill_magic_'));
    const object=plan.shotPath?plan.aimedObject:offensiveSpell&&!e&&!(d.pulses>1)&&d.shape===0?breakableInSwing(caster,reach,true):null;
    const aimPoint=plan.destination||(d.pulses>1?cloudAim(s,id,d):atTarget?(singleArrow&&e?e:paths?.ends[0]||e||object||freeAim(s,reach)):s);
    const castEvent=previous||effect(s,'magic',s,aimPoint,{art:id,rank:plan.baseRank||grim.divineRank(a,id),evolution:plan.evolution,delaySeconds:plan.castTime,element:d.status||'',form:d.shape,projectiles:d.projectiles||1,charge,fromDraw:!!d.maxCharge,flightSpeed,payloadFamily,radiusPx:radius*1280,reachPx:reach*1280,contacts:paths?.fan?paths.ends.slice():atTarget&&e?[{x:e.x,y:e.y}]:[]});
    if(aimedSpells.has(id)&&!plan.shotPath){
      const hits=e&&plan.evolution?arcaneTargets(s,caster,e,reach,plan.evolution):[{foe:e,factor:1}];
      plan.shotPath=hits.map(({foe,factor})=>({foe:foe?{id:foe.id,x:foe.x,y:foe.y}:null,factor}));
      plan.destination={x:aimPoint.x,y:aimPoint.y};
      plan.aimedObject=!!object;
      if(e)castEvent.contacts=plan.shotPath.map(({foe})=>({x:foe.x,y:foe.y}));
    }
    if(plan===a.pendingSpell)return d.name+(atTarget&&!e?' · sem contato':' · conjurando');
    commitConfluence(s,d,plan);
    if(aimedSpells.has(id)&&s.scene==='cave'){
      const start=release?plan.ready-d.castTime:a.clock;
      const element=d.status||(wand==='weapon_wand_fire'?'burn':wand==='weapon_wand_frost'?'chill':'');
      const rank=d.discipline===2?(plan.seedRank||0):0;
      const critical=e&&D.spells[id]?rollCritical(a,critChance(a,focusCrit(a)+seedCrit[rank])):null;
      if(d.offensiveElement)a.lastOffensiveElement=d.offensiveElement;
      if(build.blast[id])castEvent.blastPx=build.blast[id].radius;
      if(e||object){
        const hits=plan.shotPath;
        // Concentração da tríade em um alvo não repete críticos, efeitos ou crédito.
        const grouped=new Map();
        for(const {foe,factor} of hits){
          const key=foe?.id;
          const group=grouped.get(key);
          if(group)group.factor+=factor;
          else grouped.set(key,{foe,factor});
        }
        for(const {foe,factor} of grouped.values()){
          const i=hits.findIndex(h=>h.foe===foe),p=foe||aimPoint;
          (a.flyingSpells??=[]).push({id,start,at:start+powerImpactDelay(id,d)/1000+(plan.evolution==='pierce'?i*.09:0),
            run:a.run,floor:a.floor,origin:{x:caster.x,y:caster.y},point:{x:p.x,y:p.y},index:i,evolution:plan.evolution,
            target:foe?.id,radius:radius*1280,power:castPower*factor*(1+seedOutput[rank]),status:element,critical,extraCrit:seedCrit[rank]});
        }
      }
      return d.name+(e||object?'':' · sem contato');
    }
    if(offensiveSpell&&s.scene==='cave'){
      const center=d.shape===2&&!(d.pulses>1)?caster:aimPoint;
      breakByPower(s,caster,center,(cone?reach:radius)*1280,cone,null,d.offensiveElement==='fire'||id.includes('fire'));
    }
    if(d.reaction){
      reactions.activate(a,d);
      return d.name+' · '+d.description;
    }
    if(d.offensiveElement)a.lastOffensiveElement=d.offensiveElement;
    if(release)castEvent.contacts=e?[{x:e.x,y:e.y}]:[];
    const support=supportSpellOutput(id,plan.baseRank?{...d,heal:plan.heal}:d,plan.seedRank);
    if(plan.evolution==='regen')a.minorRegen={ticks:4,next:a.clock+1};
    if(plan.evolution==='shield'&&!(a.spellBarrier?.points>=10)){
      clearSpellBarrier(a);
      a.spellBarrier={points:10,until:a.clock+4};a.barrier+=10;
    }
    if(support.healing){const hp=s.hp;healPlayer(s,support.healing);if(s.hp>hp)grim.credit(a,plan);}
    if(d.energy&&D.spells[id])s.energy=Math.min(maxEnergy(a),s.energy+d.energy);
    if(d.restore)s.mana=Math.min(maxMana(a),s.mana+d.restore*recoveryFactor(a));
    if(d.shield){
      clearSpellBarrier(a);
      const points=support.barrier;
      a.spellBarrier={points,until:a.clock+d.barrierSeconds};a.barrier+=points;
    }
    if(s.scene==='cave'&&travelsOnCast(id,d)&&!(a.rootUntil>a.clock)){
      const end=e?{x:s.x+(e.x-s.x)*.6,y:s.y+(e.y-s.y)*.6}:freeAim(s,Math.min(.16,reach));
      moveOnFloor(s,s,end.x,end.y);castEvent.landing={x:s.x,y:s.y};
    }
    if(id==='skill_melee_grito_desafio'){
      a.stableUntil=a.clock+2+rank;
      for(const foe of (s.scene==='cave'?living(s):[]).filter(foe=>!neutral(s,foe)&&dist(s,foe)<reach&&sight(s,s,foe))){
        foe.provokedUntil=a.stableUntil;foe.distracted=0;
      }
      return d.name+' · desafio lançado';
    }
    if(d.pulses>1){
      const zone={art:id,floor:a.floor,x:aimPoint.x,y:aimPoint.y,radius,status:d.status,start:a.clock,next:a.clock,
        end:a.clock+d.duration,interval:d.duration/d.pulses,applied:0,count:d.pulses,
        total:Math.round(castPower*(1+seedOutput[plan.seedRank||0])),crit:seedCrit[plan.seedRank||0],poisoned:[]};
      placeField(a,zone);pulseCloud(s,zone);return d.name+' · campo criado';
    }
    if(d.damage>0&&e){
      const magical=D.spells[id]||id.includes('_magic_');
      let power=castPower+(arrows[ammo?.split('_').pop()]||0);
      if(used)power*=potency;
      if(charge)power+=charge*(d.maxCharge-d.damage);
      const draconicBreak=id==='skill_melee_investida_quebra_guarda'&&shieldedGuardian(e,a.clock);
      const brokeGuard=draconicBreak||id.includes('quebra_guarda')&&['action_icebound_sentinel_glacial_guard','action_ninrorin_void_knight_phase_guard'].includes(e.pending?.id);
      if(draconicBreak){
        e.coreExposed=a.clock+2.7;e.pending=null;e.next=a.clock+2;
      }
      if(id.includes('quebra_guarda')&&!resistStatus(s,e)){
        e.wounded=a.clock+(brokeGuard?5:2);if(brokeGuard){e.pending=null;e.next=a.clock+2;}
      }
      
      let element=d.status||(wand==='weapon_wand_fire'?'burn':wand==='weapon_wand_frost'?'chill':'')||arrowStatus(s,ammo)||(used?.includes('bomb_fire')?'burn':used?.includes('bomb_frost')?'chill':used?.includes('bomb_shock')?'stun':used?.includes('bomb_toxic')?'poison':'');
      if(id==='skill_magic_chama_breve'){a.flameRolls=(a.flameRolls||0)+1;if(rng(a.world+'flame'+a.flameRolls)()>=.35)element='';}
      const delay=index=>Math.max(0,powerImpactDelay(id,d,index,flightSpeed)-(release?d.castTime*1000:0));
      const impactDelay=delay(0);
      const offensive=d.discipline===2?(plan.seedRank||0):0;
      const directPower=power*(1+seedOutput[offensive]);
      const spellCrit=D.spells[id]?rollCritical(a,critChance(a,focusCrit(a)+seedCrit[offensive])):null;
      if(D.spells[id]&&d.shape===2){
        // Uma única onda atinge o grupo presente quando a conjuração termina.
        const targets=[e,...living(s).filter(foe=>foe!==e&&!neutral(s,foe)&&dist(caster,foe)<=radius&&sight(s,caster,foe))];
        castEvent.contacts=targets.map(foe=>({x:foe.x,y:foe.y}));
        let firstHit='';
        for(const foe of targets){
          const statusRoll=rng(a.world+'|'+a.run+'|'+id+'|'+a.critRolls+'|'+foe.id)();
          const status=statusRoll<(d.statusChance??1)?element:null;
          const hp=foe.hp;
          const message=hit(s,foe,directPower,status,true,id,s,impactDelay,ammo,true,seedCrit[offensive],spellCrit);
          if(foe.hp<hp)grim.credit(a,plan);
          if(foe===e)firstHit=message;
        }
        return d.name+' · '+firstHit;
      }
      if(paths&&!singleArrow){
        const multipliers=paths.fan?[1,.5]:[1,.8,.64,.51,.41];
        const targetHits=new Map(),spentRays=new Set();
        if(!paths.fan)castEvent.contacts=[];
        let result='';
        for(const {foe,ray} of paths.contacts){
          const previous=targetHits.get(foe.id)||0;
          if(foe.hp<=0||(paths.fan?spentRays.has(ray)||previous>=2:previous>0))continue;
          const index=paths.fan?previous:targetHits.size,point={x:foe.x,y:foe.y};
          if(index>=multipliers.length)break;
          if(paths.fan){spentRays.add(ray);castEvent.contacts[ray]=point;}else castEvent.contacts.push(point);
          targetHits.set(foe.id,previous+1);
          const impact=hit(s,foe,directPower*multipliers[index],element,false,id,s,delay(paths.fan?0:index),ammo);
          if(!result)result=impact;
        }
        return d.name+' · '+result;
      }
      const hpBefore=e.hp;
      let result=hit(s,e,directPower,element,!!magical,id,s,impactDelay,ammo,true,seedCrit[offensive],spellCrit);
      if(d.drain&&e.hp<hpBefore&&s.hp>0)healPlayer(s,(hpBefore-Math.max(0,e.hp))*d.drain,'drain');
      if(d.maxCharge&&e.hp>0)hitPosture(a,e,directPower*(d.posture+(d.maxPosture-d.posture)*charge));
      if(brokeGuard)triggerRhythm(a);
      const extra=d.shape===2?3:cone?(d.targets||3):Math.max(d.targets||1,d.projectiles||1,d.pierce||1);
      const rest=living(s).filter(x=>x!==e&&!neutral(s,x)),forward=plan.aim||{x:(e.x-caster.x)*caveWidth,y:(e.y-caster.y)*caveHeight};
      const length=Math.hypot(forward.x,forward.y)||1;
      let previous=e;
      for(let i=1;i<extra;i++){
        const eligible=rest.filter(o=>{
          if(!sight(s,d.jumps?previous:caster,o))return false;
          if(d.jumps)return dist(o,previous)<d.jumps*.07;
          if(d.pierce>1||d.projectiles>1||cone){
            const dx=(o.x-caster.x)*caveWidth,dy=(o.y-caster.y)*caveHeight,projection=(dx*forward.x+dy*forward.y)/length;
            const width=Math.abs(dx*forward.y-dy*forward.x)/length;
            return projection>0&&projection<reach*1280&&width<(d.pierce>1?32:8+projection*.32);
          }
          return dist(o,d.shape===2||id.includes('whirl')?caster:e)<=radius;
        }).sort((left,right)=>dist(left,previous)-dist(right,previous));
        const next=eligible[0];if(!next)break;
        castEvent.contacts.push({x:next.x,y:next.y});
        hit(s,next,directPower*.7,element,!!magical,id,d.jumps?previous:s,delay(i),ammo,true,seedCrit[offensive],spellCrit);rest.splice(rest.indexOf(next),1);previous=next;
      }
      return d.name+' · '+result;
    }
    if(d.damage>0&&!e)return d.name+' · sem contato';
    if(!support.healing&&!d.shield&&!d.restore){
      const magnitude=valueAt(d.mag,rank),duration=valueAt(d.durationRanks,rank,d.duration||4);
      if(id.includes('repair')||id.includes('patch')){
        const max=durabilityMax(a,a.right),cap=Math.ceil(max*valueAt(d.secondary,rank,.85));
        const increase=Math.ceil(max*(magnitude||.30)*potency*(1+.1*(a.ranks.crafting_repair_care||0)));
        if(id==='skill_crafting_quick_repair')a.repairJob={weapon:a.right,finish:a.clock+duration,cap,increase};
        else a.durability[a.right]=Math.max(a.durability[a.right],Math.min(cap,a.durability[a.right]+increase));
      } else if(id==='skill_survival_kit_emergencia'){
        s.energy=Math.min(maxEnergy(a),s.energy+Math.ceil(maxEnergy(a)*(magnitude||.20)*potency));s.fatigue=Math.max(0,(s.fatigue||0)-Math.ceil(100*(magnitude||.20)*potency));
      } else if(id.includes('breath')){
        healPlayer(s,Math.ceil(maxHP(a)*(magnitude||.20)*potency));a.barrier+=Math.ceil(12*magnitude*potency);a.breathRun=a.run;
      } else if(id.includes('retirada')){a.retreatUntil=a.clock+duration;}
      else if(id.includes('campo_seguro')){
        a.campRun=a.run;a.camp={floor:a.floor,x:s.x,y:s.y,end:a.clock+duration,relief:magnitude};
      } else if(id.includes('instinto')){
        if(s.scene==='cave')for(const foe of living(s).filter(foe=>dist(s,foe)<.45)){
          reveal(s,foe);
          if(foe.type===voidAssassin&&sight(s,s,foe))exposeAssassin(s,foe);
        }
        a.revealUntil=a.clock+duration;
      } else if(id.includes('irrigador')){
        const beds=irrigationTargets(s).slice(0,magnitude||3);
        castEvent.waterTargets=[];
        for(const {plot,index} of beds){
          plot.watered=true;
          const bed=globalThis.FazendaVisual?.location(index,s);
          if(bed)castEvent.waterTargets.push({x:bed.x,y:bed.y});
        }
      } else if(id.includes('marca_eficiencia')){a.efficiencyUntil=a.clock+duration;a.efficiency=magnitude;}
      else if(id==='skill_ranged_marked_prey'){
        if(resistStatus(s,e))return d.name+' · proteção consumida';
        for(const floor of Object.values(a.visited))for(const foe of floor.enemies||[])if(foe.markedUntil>a.clock)foe.markedUntil=0;
        e.markedRank=num(rank,1,3);e.markedUntil=a.clock+d.duration+d.durationPerRank*(e.markedRank-1);reveal(s,e);markLunar(s,e);
      }
      else if(id.includes('isca')){
        const attracted=living(s).filter(foe=>dist(e||s,foe)<.3&&!foe.boss&&sight(s,e||s,foe)).sort((l,r)=>dist(e||s,l)-dist(e||s,r)).slice(0,5);
        for(const foe of attracted)if(!resistStatus(s,foe))foe.distracted=a.clock+magnitude;
      }else if(id.includes('slowing_sigils')){
        for(const foe of living(s).filter(foe=>dist(s,foe)<.3))if(!resistStatus(s,foe))foe.slow=a.clock+duration;
        placeField(a,{art:id,floor:a.floor,x:s.x,y:s.y,radius:.16,next:a.clock+1,end:a.clock+duration});
      }else if(id.includes('elemental_ward')){a.wardHits=d.hits||2;a.wardUntil=a.clock+duration;}
      else a.barrier+=6+rank*2;
    }
    return d.name+' · efeito aplicado';
  }

  const groups = {
    light:'battle',heavy:'battle',charge:'battle',release:'battle',block:'battle',dash:'battle',dodge:'battle',magic:'battle',breathe:'battle',slot:'battle',
    mine:'mine',trap:'mine',caveChest:'mine',up:'ascent',down:'descent',surface:'ascent',check:'ascent',
    recover:'corpse',tear:'corpse',respawn:'corpse',integrate:'shrine',respec:'shrine',refund:'shrine',water:'shrine',bottle:'shrine',aftermath:'shrine',
    purify:'shrine',purifyPlus:'shrine',recoverPaid:'shrine',ending:'shrine',confirmEnding:'shrine',cancel:'shrine',ithryndor:'shrine',
    repairSet:'inventory',kitRepair:'inventory',
    equipMode:'inventory',equipRight:'inventory',equipLeft:'inventory',arm:'inventory',read:'inventory',wear:'inventory',wear2:'inventory',takeOff:'inventory',right:'inventory',left:'inventory',repair:'inventory',unhand:'inventory',spell:'character',cast:'character',
    tree:'skills',node:'skills',buy:'skills',variant:'skills',trade:'skills',bind:'skills',bestiaryFilter:'bestiary',entry:'bestiary',pick:'workshop',forge:'workshop',salvage:'workshop',purchase:'market',armsPage:'market',learn:'market'
  };
  function salvageRecipe(id){
    const item=D.items[id],base=id.split('_living_forge_')[0];
    if(!item||(!item.weapon&&!wearSlot(id)))return null;
    return Object.values(globalThis.AldeiaDados?.recipes||{}).find(r=>r.output===base&&r.qty===1&&entries(r.ingredients).reduce((total,[material,n])=>total+(D.commonMaterials[material]?n:0),0)>=2);
  }
  const prepared=a=>a.slots.concat(a.reserveSlots||[null,null,null,null]);
  function slotSupply(s,key){
    const base=supplies[key]||grim.supplies[grim.actions[key]?.id];
    return base&&chargeItem(s,base);
  }
  function slotInfo(s,key){
    const a=s.adv,d=grim.actions[key];
    const blocked=castBlock(s,key,D.skills[key]||D.spells[key])||'';
    const remaining=blocked?Math.max(0,(a.cooldowns[key]||0)-a.clock,(a.cooldowns[grim.aliases[key]]||0)-a.clock):0;
    return {blocked,remaining,combo:!!d&&grim.ready(a,d.id)};
  }
  function bindSlot(a,index,key){
    const list=prepared(a);
    if(a.chargingSkill&&[key,list[index]].includes(a.chargingSkill.id))a.chargingSkill=null;
    const updated=list.map(id=>id===key||id===grim.aliases[key]||grim.aliases[id]===key?null:id);
    updated[index]=key;
    a.slots=updated.slice(0,4);a.reserveSlots=updated.slice(4);
    grim.pruneDuos(a);
    if(!key)return 'Encaixe liberado.';
    return D.skills[key].name+' equipada no encaixe '+(index+1)+'.';
  }
  function reserveOverflow(s) {
    if(globalThis.Mochila?.sync(s)!==false)return false;
    Mochila.sync(s,true);
    return true;
  }
  function recover(s) {
    const a=s.adv,c=a.corpse;provenance.reconcile(s);
    for(const [id,n] of entries(c.items)){provenance.move(s,'corpse','bag',id,n);add(s,id,n);}
    s.gold+=c.gold||0;
    if(c.gear){
      for(const [id,n] of entries(c.gear.durability)){
        const source=c.gear.weaponSource[id]||'item_'+id;
        const returned=provenance.takeTracked(s,'deadGear',source,1);
        if(Object.hasOwn(a.durability,id)){
          provenance.give(s,'bag',source,returned);add(s,source);continue;
        }
        provenance.putTracked(s,'gear',source,returned);a.durability[id]=n;
        if(c.gear.weaponMax[id])a.weaponMax[id]=c.gear.weaponMax[id];
        if(c.gear.weaponSource[id])a.weaponSource[id]=c.gear.weaponSource[id];
      }
      if(!a.right)a.right=c.gear.right;
      if(!a.left&&!a.worn?.shield&&c.gear.left!==a.right&&!D.weapons[a.right]?.two&&!D.weapons[c.gear.left]?.two)a.left=c.gear.left;
      a.worn||={};
      for(const [slot,id] of entries(c.gear.worn)){
        const returned=provenance.takeTracked(s,'deadGear',id,1);
        if(a.worn[slot]||(slot==='shield'&&(a.left||weapon(s).two))){provenance.give(s,'bag',id,returned);add(s,id);}
        else{provenance.putTracked(s,'gear',id,returned);a.worn[slot]=id;}
      }
    }
    a.corpse=null;reconcileSpell(a);
    return reserveOverflow(s)
      ?'Pertences recuperados. Retire os itens excedentes em Entregas no inventário.'
      :'Pertences recuperados.';
  }
  function act(s,id) {
    if(typeof id!=='string'||!id.startsWith('av:'))return null;
    init(s);const a=s.adv,[,cmd,arg]=id.split(':');
    if(['charge','light','heavy','slot','cast','magic','block','breathe','dash'].includes(cmd)&&globalThis.Mochila?.pendingUse?.(s))return 'Consumindo item. Esquive para cancelar.';
    if(cmd==='discover'&&s.scene==='cave'&&/^av:discover:\d+:[\w-]+$/.test(id))return discoveries.use(s,floorState(s),id);
    if(cmd==='choose'){
      const args=id.split(':');
      if(args.length!==5)return 'Escolha inválida.';
      return grim.choose(s,arg,args[3],args[4]);
    }
    if(cmd==='grim'){
      const parts=id.split(':');
      if(parts.length!==4||!/^([012])$/.test(parts[3]))return 'Treino indisponível.';
      syncPoints(s);
      return grim.buy(s,arg,Number(parts[3]));
    }
    if(cmd==='attribute'){
      const definition=attributes.find(([key])=>key===arg);
      if(!definition||a.dead||attributePoints(s)<1||invested(a,arg)>=99)return trainText('Investimento indisponível.','Investment unavailable.');
      a.attributes??={};a.attributes[arg]=invested(a,arg)+1;
      return trainText(definition[1],definition[2])+' +1';
    }
    if(cmd==='unselect'){trainingQuotes.delete(s);a.selected=null;return trainText('Seleção cancelada.','Selection cancelled.');}
    if(cmd==='train'){
      const quote=trainingQuotes.get(s);trainingQuotes.delete(s);
      const plan=quote?.token===arg&&trainingPlan(s,quote.id);
      if(!plan||plan.blocked||trainingSignature(s,plan)!==quote.key)return trainText('A habilidade mudou. Confira a prévia novamente.','The skill changed. Review the preview again.');
      return buyRank(a,quote.id);
    }
    if(cmd==='equipSkill'){
      const key=id.split(':')[3],index=Number(arg);
      if(a.dead||!/^([0-7])$/.test(arg)||!key)return 'Encaixe indisponível.';
      if(key==='empty')return bindSlot(a,index,null);
      if(grim.actions[key])return grim.slotBlock({...a,slots:prepared(a)},key)||bindSlot(a,index,key);
      if(!D.skills[key]||!entries(D.nodes).some(([node,d])=>d.action===key&&a.ranks[node]>0))return 'Treine esta habilidade primeiro.';
      return bindSlot(a,index,key);
    }
    if(cmd==='smash')return 'Ponto indisponível.';
    if(cmd==='inspect'){
      if(s.scene!=='cave'||a.dead)return 'Ação indisponível.';
      const site=floorState(s).sites.find(p=>p.id===arg);
      if(!site||!['vista','trace'].includes(site.kind))return 'Ponto indisponível.';
      if(Math.hypot((site.x-s.x)*caveWidth,(site.y-s.y)*caveHeight)>68)return 'Aproxime-se para interagir.';
      const band=currentBand(a),def=globalThis.BiomasCaverna?.catalog?.[band];
      site.seen=true;
      if(site.kind==='trace')return (def?.traces?.[site.variant]||['Vestígio',bands[band][1]]).join(' · ');
      return (def?.vista||'Marco da caverna')+' · '+(def?.description||bands[band][1]);
    }
    if(cmd==='target'){
      const e=s.scene==='cave'&&living(s).find(e=>e.id===arg);if(!e||a.dead||neutral(s,e))return 'Alvo indisponível.';
      a.target=arg;reveal(s,e);return 'Alvo · '+creatureName(e);
    }
    if(!groups[cmd])return null;
    const cmdArea=cmd==='slot'&&s.scene!=='cave'?'character':groups[cmd];
    const fromBag=['equipRight','equipLeft','wear','wear2','read'].includes(cmd);
    const source=cmdArea==='inventory'&&cmd!=='equipMode'?'characterEquipment':cmdArea;
    const row=(fromBag?itemActions(s,arg):actions(s,source)).find(r=>r.id===id);
    if(!row||row.disabled){
      if(cmd==='slot'&&a.chargingSkill?.id===prepared(a)[Number(arg)])a.chargingSkill=null;
      return row?.disabled||'Ação indisponível neste momento.';
    }
    switch(cmd){
      case 'charge':chains.delete(a);a.charge={start:a.clock};return 'Ataque em preparação.';
      case 'release':case 'light':case 'heavy':{
        const atk=strike(s),{intact,ranged,damage}=atk,heavy=cmd!=='light';
        const baseRecovery=heavy?atk.heavyRecovery:atk.lightRecovery;
        const combo=advanceCombo(s,cmd,baseRecovery);
        const bonus=combo.finisher?D.combos[weaponFamily(atk.id)]:null;
        const range=atk.range*(bonus?.reach||1),target=contact(s,range,atk.id);
        const object=breakableInSwing(s,range,ranged);
        const hitObject=object&&(!target||dist(s,object)<dist(s,target));
        const e=hitObject?null:target;
        const heldSeconds=cmd==='release'?a.clock-a.charge.start:0;
        const fraction=num(heldSeconds,0,1);a.charge=null;
        const stamina=atk.energy+attackEnergy(s,cmd==='release'?5:heavy?3:0);
        s.energy-=stamina;
        const recovery=baseRecovery*(bonus?.recovery||1);
        a.cooldowns.weapon=a.clock+recovery;
        a.attackStepUntil=Math.max(a.attackStepUntil||0,a.clock+(heavy?.40:ranged&&e?.markedUntil>a.clock?build.archery.lightStep:.22));
        wearStrike(s,false,true);
        const reply=!heavy&&reactionReady(s);
        if(reply)dodgeWindows.delete(a);
        const scale=(heavy?atk.heavyScale+fraction*1.25:reply?1.25:1)*(bonus?.damage||1);
        const ammo=ranged?arrow(s):null;
        if(ranged){spendArrows(s,ammo,1);a.kiteUntil=a.clock+2;}
        const status=(ranged&&arrowStatus(s,ammo))||(heavy?'stun':'');
        const held=intact?a.right:'unarmed',gear=upgrade(a,held);
        const ev=effect(s,heavy?'heavy':'light',s,hitObject?object:e||freeAim(s,range),{...combo,art:held,recovery,charge:fraction,fromDraw:cmd==='release',flightSpeed:(ranged?arrowFlight(s):1)*(bonus?.flight||1),element:gear.element,echo:gear.runes.includes('echo')});
        const swing=prepareSwing(s,ev,{held,heavy,heldSeconds,ammo,ranged,status,intact,damage,scale,range,bonus,
          wound:heavy?modifier(s,'RelicCritWindowExtendSeconds'):0});
        if(e||hitObject)return '';
        // A mira manual pode deixar de fixar um alvo ainda coberto pela borda do golpe.
        return swingTarget(s,{...swing,origin:s},swing.reach,[])?'':'Golpe no ar.';
      }
      case 'block':{
        interruptAttack(a);
        if(!guardActive(s)&&(a.guardRearmAt||0)<=a.clock+1e-8&&(!a.guard||a.clock-a.guard>=.4-1e-8))a.perfectGuardUntil=a.clock+.15;
        a.guard=a.clock+2;s.energy-=guardCost(s);effect(s,'block',s);return 'Guarda erguida.';
      }
      case 'dash':{
        const from={x:s.x,y:s.y};
        dashOnFloor(s,direction(s),Math.min(36,dodgeDistance(s)*.65));
        if(s.x===from.x&&s.y===from.y)return 'Caminho bloqueado.';
        s.energy-=dashCost(s);a.cooldowns.dash=a.clock+1;
        const trap=stepTrap(s,from);
        effect(s,'dodge',from,s,{actor:'player',freeDash:true});
        return trap||'Impulso frontal.';
      }
      case 'dodge':{
        interruptAttack(a);
        globalThis.Mochila?.cancelUse?.(s);
        const from={x:s.x,y:s.y},axis=direction(s);
        const distance=dodgeDistance(s),cost=dodgeCost(s);
        a.grace=Math.max(a.grace||0,a.clock+D.rollTiming.protection);
        dodgeOnFloor(s,axis,distance,true);
        if(s.scene==='cave'&&!a.festivalMatch)
          a.fadigaEsquiva={ate:a.clock+2,andar:a.floor,run:a.run,acumulos:Math.min(2,sequenciaEsquiva(a)+1)};
        dodgeWindows.set(a,{start:a.clock,key:lunarEncounterKey(s),from,cost});
        a.rollVigorReady=a.clock+D.mobilityStamina.delay;
        if(a.rites){
          delete a.rites.buffs.C01;delete a.rites.flank;
          const escape=grim.rites.buff(a,'S06');
          if(escape){if(escape.turned)delete a.rites.buffs.S06;else if(retreating(s))escape.turned=true}
        }
        s.energy-=cost;a.cooldowns.dodge=a.clock+dodgeRecovery(s);
        const triggered=stepTrap(s,from);
        effect(s,'dodge',from,s,{actor:'player'});return triggered?'Esquiva. '+triggered:'Esquiva.';
      }
      case 'magic':case 'cast':return cast(s,a.spell,D.spells[a.spell]);
      case 'slot':{
        const key=prepared(a)[Number(arg)],node=entries(D.nodes).find(([,d])=>d.action===key)?.[0];
        if(grim.actions[key]){
          const technique=grim.actions[key],before=a.cooldowns[key];
          const result=grim.cast(s,technique,grimApi);
          // O custo acompanha uma execução aceita, sem multiplicar pelo número de alvos.
          if(a.cooldowns[key]!==before&&technique.damage&&technique.k<2)wearStrike(s,technique.id==='C06');
          return result;
        }
        return cast(s,key,D.skills[key],a.ranks[node]||1);
      }
      case 'breathe':{
        const e=target(s);a.cooldowns.breathe=a.clock+5;
        s.energy=Math.min(maxEnergy(a),s.energy+16);s.mana=Math.min(maxMana(a),s.mana+6*recoveryFactor(a));
        // Quem já se comprometeu com o golpe não ganha um segundo ataque instantâneo.
        const busy=e&&(e.pending||e.recoverUntil>a.clock||e.postureStun>a.clock||e.landedUntil>a.clock);
        const damage=e&&!busy&&dist(e,s)<.1&&sight(s,e,s)?suffer(s,Math.ceil(enemyDamage(e,D.enemies[e.type].damage)*.35),'physical',e):0;
        return a.dead?'Você caiu. Escolha seu retorno.':'Fôlego recuperado.'+(damage?' Reação do inimigo: −'+damage+' PV.':'');
      }
      case 'mine':{
        const f=floorState(s),n=f.nodes.find(n=>n.id===arg),ore=D.ores[n.type];s.energy-=ore.energy;
        effect(s,'mine',s,n);
        const loot=miningYield(s,n,ore);
        for(const [id,count] of entries(loot))add(s,id,count);
        if(a.pick<ore.tier){
          (f.pedrasRetiradas??=[]).push(n.id);
          return 'Pedra recuperada. O veio exige picareta grau '+ore.tier+'.';
        }
        n.remaining=hitsLeft(s,n,ore)-1;
        if(n.remaining>0)return ore.name+(n.remaining===1?' · falta 1 golpe.':' · faltam '+n.remaining+' golpes.');
        rewardXp(s,5);return 'Veio extraído · '+itemName(ore.item);
      }
      case 'trap':{
        const f=floorState(s);f.trap=false;
        const p=f.terrain?.mine?.encounter?.trap;
        if(p)delete p.device;
        if(!f.terrain?.mine?.encounter&&f.layout%3===0&&(a.revealUntil||0)<=a.clock&&!modifier(s,'TrapDetectionRadiusFlat')){const n=suffer(s,8);return a.dead?'Você caiu na armadilha.':'Armadilha acionada · −'+n+' PV';}
        add(s,'item_material_stone',2);rewardXp(s,8);return 'Armadilha desarmada · 2 pedras.';
      }
      case 'caveChest':{
        const f=floorState(s),{coins,remainder,items}=chestSupplies(s,f);
        if(f.rivalLoot)items[f.rivalLoot]=(items[f.rivalLoot]||0)+1;
        if(rng(a.world+'|'+f.layout+'|secret')()<mark(s,'SecretItemChancePercent'))items.item_material_arcane_crystal=(items.item_material_arcane_crystal||0)+1;
        f.chest=true;a.goldRemainder=remainder;s.gold+=coins;
        for(const [id,n] of entries(items))add(s,id,n);
        return 'Baú aberto · '+suppliesText(coins,items)+'.';
      }
      case 'up':if(a.floor>1)return go(s,a.floor-1,caveFloor.patamar('descent'));
      case 'surface':globalThis.Mochila?.cancelUse?.(s);delete a.grimCasts;delete a.grimPair;delete a.grimDuos;cancelSwings(a);cancelSpell(s);a.charge=null;a.chargingSkill=null;a.zone=null;land(s,'mine');a.target=null;return 'Você retornou à fazenda.';
      case 'down':return go(s,a.floor+1,caveFloor.patamar('ascent'));
      case 'check':return go(s,Number(arg));
      case 'recover':return recover(s);
      case 'recoverPaid':{const message=recover(s);s.gold-=s.village?.flags?.service_unlock_zrix_rescue_discount?30:50;return message;}
      case 'tear':{
        if(--a.corpse.items.item_goddess_tear===0)delete a.corpse.items.item_goddess_tear;
        a.dead=false;s.hp=maxHP(a);a.grace=a.clock+5;return 'A Lágrima da Deusa restaurou sua vida. Recolha os pertences no corpo.';
      }
      case 'respawn':{
        a.run++;a.visited={};a.floor=1;a.target=null;a.dead=false;a.grace=a.clock+3;s.hp=maxHP(a);s.energy=maxEnergy(a);s.mana=maxMana(a);
        (globalThis.Continuidade||require('./continuidade')).passage(s,'fall');
        globalThis.ReacoesMoradores?.returned(s);
        land(s,'anya');
        if(s.village)(globalThis.RetornoFonte||require('./retorno-fonte.js')).start(s);
        return 'Você despertou na Fonte de Anya. Seus marcos sobreviveram.';
      }
      case 'integrate':{
        a.carried=a.carried.filter(x=>x!==arg);a.fragments.push(arg);a.points++;a.chapter=Math.min(5,a.fragments.length+1);
        return 'Fragmento da '+names[arg]+' integrado · +1 ponto de habilidade.';
      }
      case 'water':case 'bottle':{
        a.waterUses=a.waterDay===s.day?(a.waterUses||1)+1:1;a.waterDay=s.day;
        if(cmd==='bottle'){const n=s.day%28===0?2:1;add(s,'item_consumable_agua_viva',n);return n+' frasco(s) de água viva.';}
        for(const [stat,gain] of Object.entries(livingWaterGains(s)))s[stat]+=gain;
        return 'A água viva restaurou seus vitais.';
      }
      case 'purify':case 'purifyPlus':grantBlessing(a,cmd==='purify'?8:30);if(cmd==='purifyPlus')s.hp+=Math.round((maxHP(a)-s.hp)*recoveryFactor(a));return 'Purificação concluída · barreira '+a.barrier+'.';
      case 'respec':a.confirm='respec';return 'Confirme a redistribuição na Fonte.';
      case 'refund':{
        if(a.respecs&&s.gold<250)return 'Ouro insuficiente.';
        if(a.respecs)s.gold-=250;a.respecs++;a.points+=Object.values(a.ranks).reduce((sum,n)=>sum+n,0)-grim.freeRanks(a);
        if(a.confluence){if(a.pendingSpell?.seedRank)cancelSpell(s);a.confluence.ledger=[];a.confluence.until=0;a.confluence.rank=0;}
        delete s.packReservations;delete s.quickPreset;delete a.battleRhythm;if(a.lunarEncounter)a.lunarEncounter.until=0;delete a.grimPack;delete a.grimFinish;delete a.grimCasts;delete a.grimDuos;delete a.rites;delete a.specializations;delete a.evolutions;a.ranks={};a.variants={};a.tradeFocus=null;a.forge=null;a.slots=[null,null,null,null];a.reserveSlots=[null,null,null,null];a.chargingSkill=null;a.confirm=null;a.selected=null;
        grim.restoreEntries(a);
        s.hp=Math.min(s.hp,maxHP(a));s.energy=Math.min(s.energy,maxEnergy(a));s.mana=Math.min(s.mana,maxMana(a));
        return 'Pontos reembolsados.';
      }
      case 'ending':a.confirm='ending:'+arg;return endings[arg][1];
      case 'cancel':a.confirm=null;return 'Escolha cancelada.';
      case 'confirmEnding':{
        if(!a.gate||!a.fragments.includes('hope')||a.ending)return 'Escolha indisponível.';
        if(s.village)s.village.epilogue={day:s.day};
        a.ending=a.confirm.slice(7);a.confirm=null;a.chapter=5;a.points++;return endings[a.ending][1];
      }
      case 'aftermath':{
        a.epilogueDay=s.day;
        if(a.ending==='protect'){add(s,'item_consumable_agua_viva');s.mana=maxMana(a);return 'A nascente protegida concedeu água viva e restaurou sua mana.';}
        if(a.ending==='seal'){a.barrier+=30;a.sealNext=true;return 'Selo reforçado · +30 de barreira. Ao entrar em um andar com armadilha ativa, o selo a neutraliza.';}
        add(s,'item_material_bromecian_alloy');a.corruption=(a.corruption||0)+1;return 'Liga bromeciana extraída · corrupção '+a.corruption+'.';
      }
      case 'ithryndor':{
        if(a.ending==='protect'){a.branchDone=true;return 'Ithryndor aceitou a aliança.';}
        go(s,101);const f=floorState(s);
        let e=f.enemies.find(e=>e.type==='boss_ithryndor');
        if(!e){
          // O duelo acontece na clareira já conquistada, longe de grupos ainda intactos.
          const arena=f.enemies.find(o=>o.type==='boss_archivist_of_silence'&&o.hp<=0);
          const anchor=caveFloor.arenaPoint(f,arena||{x:.55,y:.57});
          if(!anchor)return 'A arena de Ithryndor está inacessível.';
          e=makeEnemy('boss_ithryndor','ending-ithryndor',anchor.x,anchor.y,a.floor,true);
          e.arenaPlaced=true;if(a.ending==='seal')e.maxHp=e.hp=32;f.enemies.unshift(e);
        }
        a.target=e.id;return a.ending==='seal'?'Duelo cerimonial de Ithryndor.':'Ithryndor desperta para o confronto final.';
      }
      case 'tree':a.tree=arg;a.selected=null;return trees[arg];
      case 'node':a.selected=arg;return D.nodes[arg].name+' · '+(D.nodes[arg].description||'');
      case 'buy':return buyRank(a,arg);
      case 'variant':a.variants||={};a.variants[D.nodes[a.selected].tree]=arg;return 'Afinidade vinculada · '+arg;
      case 'trade':a.tradeFocus=arg;return 'Foco comercial atualizado.';
      case 'forge':a.forge=arg==='off'?null:arg;return a.forge?'Forja Viva preparada.':'Preparo cancelado.';
      case 'salvage':{
        const recipe=salvageRecipe(arg),materials=entries(recipe.ingredients).filter(([id])=>D.commonMaterials[id]);
        const outputs=materials.map(([id,n])=>[id,Math.floor(n*.40)]);
        if(!outputs.some(([,n])=>n>0))outputs[0][1]++;
        a.salvages=(a.salvages||0)+1;
        if(rng(a.world+'salvage'+a.salvages)()<Math.min(.25,(a.ranks.crafting_salvage_method||0)*.05+grim.rank(a,'O22')*.03))outputs[0][1]++;
        const lots=provenance.derive(s,{[arg]:1},outputs.reduce((sum,[,n])=>sum+n,0),()=>0);
        if(--s.bag[arg]===0)delete s.bag[arg];
        for(const [id,n] of outputs)if(n){provenance.give(s,'bag',id,provenance.slice(lots,n,false));add(s,id,n);}
        return itemName(arg)+' desmontado.';
      }
      case 'bind':{
        return bindSlot(a,Number(arg),D.nodes[a.selected].action);
      }
      case 'equipMode':a.equipMode=!a.equipMode;return 'Equipamento';
      case 'equipRight':case 'equipLeft':case 'arm':case 'read':case 'wear':case 'wear2':{
        const item=D.items[arg]||secretGear[arg];
        if(cmd==='read'&&item.source===3){
          a.study||={};a.study[arg]=(a.study[arg]||0)+1;
          if(a.study[arg]<(item.reads||3))return 'Estudo registrado · '+a.study[arg]+'/'+item.reads;
        }
        provenance.reconcile(s);
        const source=provenance.take(s,'bag',arg,1,s.selectedItemSlot);
        if(--s.bag[arg]===0)delete s.bag[arg];
        const chosen=s.pack?.[s.selectedItemSlot];
        if(chosen?.id===arg&&--chosen.n===0)s.pack[s.selectedItemSlot]=null;
        if(cmd==='arm'||cmd==='equipRight'||cmd==='equipLeft'){
          const w=item.weapon;a.weaponSource||={};a.weaponMax||={};
          const previous=a.weaponSource[w],condition=Object.hasOwn(a.durability,w)?a.durability[w]/durabilityMax(a,w):1;
          const replaced=previous||(Object.hasOwn(a.durability,w)&&D.items['item_'+w]?'item_'+w:null);
          if(replaced){const lots=provenance.takeTracked(s,'gear',replaced,1);provenance.give(s,'bag',replaced,lots);add(s,replaced);}
          provenance.putTracked(s,'gear',arg,source);
          const base=D.weapons[w].durability||100,quality=arg.includes('_living_forge_q2')?1.10:arg.includes('_living_forge_q1')?1.05:1;
          const forged=quality>1&&(a.ranks.crafting_capstone_master_artisan||0)>=3?1.08:1;
          a.weaponMax[w]=Math.round(base*quality*forged*(1+.08*Math.min(3,a.ranks.crafting_durable_finish||0)));
          a.weaponSource[w]=arg;a.durability[w]=Math.round(a.weaponMax[w]*condition);
          return cmd==='arm'?itemName(arg)+' disponível no arsenal.':equipHand(s,cmd==='equipRight'?'right':'left',w);
        }
        if(cmd==='read'){
          const spell=itemSpell(item);
          if(item.source===2)return cast(s,spell,{...D.spells[spell],mana:0});
          a.grimoire.push(spell);return D.spells[spell].name+' aprendida.';
        }
        a.worn||={};const slot=cmd==='wear2'?'ring2':wearSlot(arg);if(a.worn[slot]){const old=a.worn[slot];const lots=provenance.takeTracked(s,'gear',old,1);provenance.give(s,'bag',old,lots);add(s,old);}
        provenance.putTracked(s,'gear',arg,source);a.worn[slot]=arg;
        if(slot==='shield')a.left=null;
        if(slot==='amulet')clampVitals(s);
        if(slot==='focus'||slot==='shield')reconcileSpell(a);
        return itemName(arg)+' equipado.';
      }
      case 'takeOff':stowWorn(s,arg);if(arg==='focus')reconcileSpell(a);if(arg==='amulet')clampVitals(s);return 'Equipamento guardado.';
      case 'right':case 'left':return equipHand(s,cmd,arg);
      case 'unhand':a.left=null;reconcileSpell(a);return 'Mão secundária livre.';
      case 'kitRepair':{
        const {kit,next}=fieldQuote(s,arg,id.split(':')[3]);
        if(--s.bag[kit]===0)delete s.bag[kit];
        setIntegrity(a,arg,next);return trainText('Reparo de campo concluído.','Field repair complete.');
      }
      case 'repairSet':{
        // A busca da ação acima revalida o orçamento e o saldo antes de cobrar.
        const ids=repairRows(s).filter(r=>r.id.startsWith('av:repair:')).map(r=>r.id.split(':')[2]);
        s.gold-=Number(arg);
        for(const key of ids)setIntegrity(a,key,durabilityMax(a,key));
        return trainText('Conjunto reparado.','Set repaired.');
      }
      case 'repair':s.gold-=repairPrice(s,arg);setIntegrity(a,arg,durabilityMax(a,arg));return 'Reparo concluído.';
      case 'spell':a.spell=arg;return D.spells[arg].name+' preparada.';
      case 'bestiaryFilter':a.filter=a.filter==='all'?'known':'all';return 'Filtro atualizado.';
      case 'entry':a.chosenBestiary=arg;return D.enemies[arg].name;
      case 'pick':{
        const {gold,item,count}=pickUpgrades[a.pick+1];
        s.gold-=gold;s.bag[item]-=count;provenance.changed(s.bag,item);
        a.pick++;return 'Picareta grau '+a.pick+'.';
      }
      case 'armsPage':{
        const pages=Math.ceil(saleArms(s).length/4);
        a.shopPage=((a.shopPage||0)+1)%pages;return 'Arsenal · página '+(a.shopPage+1);
      }
      case 'purchase':provenance.give(s,'gear','item_'+arg,provenance.purchased(1,armPrice(s,arg)));s.gold-=armPrice(s,arg);a.durability[arg]=D.weapons[arg].durability||100;a.shopPage=0;return weaponName(arg)+' adquirida.';
      case 'learn':s.gold-=25;a.grimoire.push(arg);return D.spells[arg].name+' adicionada ao grimório.';
    }
    return null;
  }
  function presetArea(id) {
    return {'av-cave':'battle','av-magic':'skills','av-forge':'workshop','av-gear':'inventory','av-conflict':'battle','av-memory':'shrine','av-death':'corpse','av-100':'battle','av-101':'battle','av-end':'shrine'}[id];
  }
  function preset(s,id){
    if(!presetArea(id)&&!biomePreviews.has(id))return false;delete s.adv;init(s);const a=s.adv;
    s.hp=s.energy=s.mana=100;
    if(biomePreviews.has(id)){
      const depth=biomePreviews.get(id),key=a.run+'-'+depth;
      a.visited[key]=buildFloor(s,depth,key,bandFor(depth));
      go(s,depth);
      const f=floorState(s),spot=f.sites.find(p=>p.kind==='vista');
      s.x=spot.x;s.y=spot.y+.037/caveFloor.escala;a.grace=a.clock+6;return true;
    }
    if(id==='av-cave'){go(s,1);return true;}
    if(id==='av-forge'){
      s.scene='farm';a.ranks.crafting_capstone_master_artisan=3;a.ranks.crafting_fast_hands=3;
      for(const id of ['item_material_wood','item_material_stone','item_material_iron','item_material_iron_bar','item_material_wheat','item_crop_wheat','item_material_water'])add(s,id,8);
      return true;
    }
    if(id==='av-gear'){
      s.scene='town';a.equipMode=true;
      for(const id of Object.keys(accessory))add(s,id);
      return true;
    }
    if(id==='av-conflict'){
      go(s,3);const f=floorState(s),foes=f.enemies;
      const rival=foes.find(e=>e.type!==foes[0].type)||foes[1];
      if(rival.type===foes[0].type)rival.type='enemy_cave_mite_queen';
      foes[0].x=.57;foes[0].y=.57;rival.x=.59;rival.y=.57;
      a.conflict={pair:[foes[0].type,rival.type],next:0};return true;
    }
    if(id==='av-magic'){
      s.level=30;a.awarded=15;a.points=15;a.grimoire=Object.keys(D.spells);a.tree='magic';
      const nodes=entries(D.nodes).filter(([,n])=>n.tree==='magic'&&D.skills[n.action]);
      nodes.slice(0,4).forEach(([key,n],i)=>{a.ranks[key]=1;a.slots[i]=n.action;});a.selected=nodes[0][0];go(s,26);return true;
    }
    if(id==='av-death'){go(s,5);add(s,'item_goddess_tear');add(s,'item_material_stone',2);death(s);return true;}
    if(id==='av-memory'){s.scene='town';a.fragments=['water','memory'];a.chapter=3;a.ranks.melee_iron_grip=2;return true;}
    a.fragments=['water','memory','life'];a.chapter=4;s.level=60;a.points=30;a.awarded=30;
    if(id==='av-100'){go(s,100);a.target=floorState(s).enemies[0].id;return true;}
    a.gate=true;
    if(id==='av-101'){
      go(s,101);for(const enemy of floorState(s).enemies.filter(e=>e.boss)){
        enemy.sealed=false;
        if(enemy.type==='boss_archivist_of_silence')a.target=enemy.id;
        else {enemy.dead=true;enemy.hp=0;}
      }
      return true;
    }
    s.scene='town';a.fragments.push('hope');a.chapter=5;return true;
  }
  function preview(s,group,id){
    if(!['enemies','weapons','spells','nodes'].includes(group)||!Object.hasOwn(D[group],id))return null;
    delete s.adv;init(s);const a=s.adv;
    s.hp=s.energy=s.mana=100;s.level=75;a.awarded=37;a.points=20;const d=D[group][id];
    if(group==='enemies'){
      go(s,num(d.min||[1,11,26,41,56,71,86][(d.band||1)-1]||1,1,101));
      const f=floorState(s);
      if(f.terrain?.mine){
        // Bancada do bestiário: os dois pés e a linha de ataque cabem na mesma galeria.
        const spot=f.terrain.mine.rail.find(([x,y])=>{
          const left={x:x/1536,y:y/1024},right={x:left.x+.036/caveFloor.escala,y:left.y};
          return caveFloor.clear(left.x,left.y,f.nodes)&&caveFloor.clear(right.x,right.y,f.nodes)&&sight(s,left,right);
        });
        if(spot){s.x=spot[0]/1536;s.y=spot[1]/1024;}
      }
      const e=makeEnemy(id,'prova-'+id,s.x+.036/caveFloor.escala,s.y-(f.terrain?.mine?0:.018/caveFloor.escala),a.floor,!!d.boss);
      caveFloor.move(e,e.x,e.y,f.nodes);f.enemies=[e];a.target=e.id;a.seen[id]=true;return 'battle';
    }
    if(group==='weapons'){
      if(d.type===4)add(s,'item_ammo_arrow_wood',30);
      a.durability[id]=d.durability||100;a.right=id;a.equipMode=true;go(s,1);return 'inventory';
    }
    if(group==='spells'){
      if(!a.grimoire.includes(id))a.grimoire.push(id);a.spell=id;go(s,1);return 'character';
    }
    const tree=d.tree;
    if(tree==='ranged'){a.right='weapon_bow_basic';a.durability[a.right]=80;add(s,'item_ammo_arrow_wood',30);}
    for(const [key,n] of entries(D.nodes))if(n.tree===tree&&key!==id)a.ranks[key]=Math.min(5,n.rank||1);
    for(const key of d.pre||[])a.ranks[key]=1;
    for(const item of Object.values(supplies))add(s,item,2);
    if(d.action==='skill_melee_offhand_cut'){a.right='weapon_dagger_copper';a.durability[a.right]=100;}
    a.tree=tree;a.selected=id;go(s,1);return 'skills';
  }
  const spellCost=(s,id)=>D.spells[id]?{mana:powerMana(s,id,D.spells[id]),cooldown:powerCooldown(s,D.spells[id].cd??1)}:null;
  const grimApi={upgrade,powerCooldown,skillEnergy,caveFloor,healingReceived,passive,direction,usable,reinforced,weaponDamage,strike,powerMana,buffDuration,staminaCost,modifier,arrow,arrowCount,spendArrows,
    chargeItem,itemName,durabilityMax,limits,dodgeOnFloor,effect,visual,healPlayer,grantBlessing,recoveryFactor,
    sight,hit,hitPosture,resistStatus,reveal,moveOnFloor,breakByPower,w:caveWidth,h:caveHeight,
    distance:(p,q)=>dist(p,q)*1280,
    foes:s=>living(s).filter(e=>!neutral(s,e)&&!e.hidden&&!e.reassembleAt),
    aim(s,range){
      if(globalThis.MiraControle?.vetor?.(s))return contact(s,range/1280)||freeAim(s,range/1280);
      const dir=direction(s);
      const candidates=this.foes(s).filter(e=>dist(s,e)*1280<=range&&sight(s,s,e));
      const chosen=candidates.find(e=>e.id===s.adv.target);
      if(chosen)return chosen;
      const forward=candidates.filter(e=>((e.x-s.x)*caveWidth*dir.x+(e.y-s.y)*caveHeight*dir.y)>=dist(s,e)*1280*.52);
      return forward.sort((a,b)=>dist(s,a)-dist(s,b))[0]||breakableInSwing(s,range/1280,true)||freeAim(s,range/1280);
    }
  };
  // Pés no lado transitável da soleira. A praça de Kanthor não é a fonte rural de Anya.
  const arrivals={
    cave:['cave',.5,.6,'up'], // arrive calcula o patamar livre no andar carregado.
    town:['town',.505,.848,'up'],
    farm:['farm',1336/1500,.446,'left'],
    mine:['farm',348/1500,152/1000,'down'],
    anya:['farm',255/1500,460/1000,'down']
  };
  function land(s,destination){
    if(s.adv)delete s.adv.rites;
    if(s.adv){
      delete s.adv.reactions;
      delete s.adv.grimDuos;
      if(s.adv.grimWard)delete s.adv.grimWard.duo;
    }
    const [scene,x,y,facing]=arrivals[destination];
    if(s.village&&scene!=='farm')delete s.village.fountainHelpers;
    if(scene==='cave'&&s.scene!=='cave'&&s.adv)s.adv.expedition=(s.adv.expedition||0)+1;
    Object.assign(s,{scene,x,y,house:null});
    const v=s.village;
    if(v){
      delete v.anexo;delete v.inGreenhouse;delete v.returnPose;
      v.room=null;v.door=null;v.activeCounter=null;v.farmArea='farm';v.glassRoom=0;
      if(v.home)v.home.roomId='ground';
    }
    return {x,y,facing};
  }
  const api={prepared,slotInfo,slotSupply,guardianFocus,land,recommendedLevel,frontierXp,depthDefense,restElder,grimProfile:(s,id,r,ally,choices)=>grim.profile(s,grim.catalog[id],r,grimApi,ally,choices),
    companionPower:(s,m)=>grim.basicPower(s,m,grimApi),advanceWeapons,dodgeCost,dodgeDistance,dodgeRecovery,stats,reviewTraining,nextXp,wearSlot,spellCost,cancelSpell,clearSpellBarrier,grantBlessing,itemActions,powerImpactDelay,biomeJourneys,biomeName:(floor,a)=>bands[a?.visited?.[a.run+'-'+floor]?.biomeBand??bandFor(floor)][1],attackLabel,init,limits,arrive,actions,act,preset,presets,presetArea,preview,info,view,tick,stepTrap,rewardXp,promotion,firstHarvestXp,modifier,craftPlan,commitCraft,speed,effects,sight};
  Object.assign(api,{announceTechniques,integrity,equipmentWarning,durabilityMax,reactionReady,comboInfo,healingBlock,sleepStatus,recoveryFactor,livingWaterGains});
  api.aimable=grimApi.foes;
  api.aimLanding=(s,axis,range)=>{
    const probe={...s};dodgeOnFloor(probe,axis,range);
    return {x:probe.x,y:probe.y};
  };
  api.visualMove=id=>{
    if(id==='status_frenzy')return {kind:4,element:'arcane'};
    if(id==='wargolemOverheat')return {kind:9,element:'lightning'};
    const move=namedMoves[id]||D.enemyActions[id]||(id==='blackstoneBurst'?blackstoneBurst:null);
    if(move)return {kind:move.kind,element:move.element,projectiles:move.projectiles};
  };
  Object.assign(api,{acceptPreview,previewFloor,attributePoints,startFestival,leaveFestival,weaponTargetInReach,holdGuard,endGuard,guardActive});globalThis.Aventura=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})();

