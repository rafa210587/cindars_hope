// O grimório usa os pontos, inventário e relógio de Aventura. Nenhum estado de jogo vive na prévia.
(function(){
'use strict';
const data=globalThis.GrimorioDados||require('./grimorio-dados.js');
const D=globalThis.AventuraDados||require('./aventura-dados.js');
const codes='CDMSO', trees=['melee','ranged','magic','survival','crafting'];
const catalog=Object.create(null),actions=Object.create(null),kits=new Map(data.kits.map(k=>['npc_'+k.key,k]));
const key=(k,i)=>codes[k]+String(i).padStart(2,'0');
// IDs preexistentes preservam o investimento e os efeitos nativos dos saves anteriores.
const old=[
 'melee.avanco_aco melee_iron_grip - melee_dual_wield_flow melee_whirl_cut melee_offhand_cut - melee.grito_desafio melee_two_handed_momentum - melee_battle_dash melee_dodge_training melee_leap_attack melee_guarded_stance - melee.investida_quebra_guarda melee_capstone_battle_rhythm',
 'ranged_marked_prey ranged_long_sight ranged_charged_shot ranged_quick_nock ranged_multishot_fan ranged_bleeding_arrow ranged_steady_hand ranged_line_piercer ranged_kiting_steps - - - - ranged_projectile_tuning - - ranged_capstone_eagle_focus',
 'magic_fire_spark magic_arcane_edge magic_ice_bind magic_mana_well magic.chama_breve magic_elemental_ward magic_quick_channel magic.rajada_gelida magic_arcane_bolt_mastery magic_lightning_chain magic_toxic_cloud - magic_slowing_sigils',
 'survival.instinto_sobrevivencia survival_cave_lungs survival.isca_improvisada survival_hard_skin survival.kit_emergencia survival.sinal_retirada survival_safe_step - survival_low_rations survival.campo_seguro - survival_cold_habit - survival_heat_temper - - survival_toxic_sense survival_last_breath survival_status_recovery',
 'crafting_field_patch crafting_fast_hands crafting.bomba_improvisada crafting_material_eye crafting.irrigador_portatil crafting_quick_repair crafting_pack_order - crafting_repair_care - - crafting_station_focus - crafting_salvage_method crafting.marca_eficiencia - crafting_durable_finish - crafting_shop_sense'
].map(row=>row.split(' '));
const supplies={O01:'item_consumable_repair_kit_basic',O06:'item_consumable_repair_kit_standard',O05:'item_consumable_irrigator_charge',O03:'item_consumable_bomb_physical',O20:'item_consumable_bomb_physical',S03:'item_consumable_improvised_lure',S05:'item_consumable_field_dressing',S10:'item_consumable_camp_supply'};
const attack=[
 [1,5,6,10,11,13,15,16,18,20,21],[3,5,6,8,10,11,13,16,18,20,21,23,24],
 [1,3,5,8,10,11,18,20,21,23,24],[20],[3,6,18,20,21,23]
];
const areas=new Set('C05 C06 C08 C10 C13 C15 C20 C21 D10 D15 D23 M05 M11 M13 M18 M20 M23 M24 S03 S20 S23 O03 O05 O06 O11 O13 O18 O20 O21'.split(' '));
const showers=new Set(['M24','D10','O20','O21']);
const firstImpactRadius=37;
const willSpells=new Set(['M05','M08','M11','M18','M20','M23','M24']);
const willBonus=points=>Math.min(8,Math.floor(Math.max(0,points)/5))*3;
function areaProfile(d,r,a){
 const id=d.id,up=r>=2;
 const baseRadius=id==='M01'&&up?40:id==='M24'?[0,40,60,72][r]:(up?50:36)+2*d.tier;
 const sculpture=['M11','M13','M20'].includes(id)?rank(a,'M12')*3:0;
 const willPoints=willSpells.has(id)?a.attributes?.willpower||0:0;
 const areaBonus=willBonus(willPoints),normalRadius=baseRadius+sculpture;
 const radius=normalRadius+(id==='M08'?0:baseRadius*areaBonus/100);
 return {normalRadius,radius,areaBonus,willPoints};
}
const self=new Set('C03 C05 C08 C13 C20 C21 C23 C24 D23 M06 M15 S01 S05 S06 S10 S11 S13 S15 S16 S18 S21 S23 S24 O01 O06 O10 O15 O16 O24'.split(' '));
const elements={M01:'fire',M05:'fire',M03:'ice',M08:'ice',M10:'lightning',M11:'poison',M18:'lightning',M23:'ice',M24:'fire',O23:'lightning'};
for(const [k,tree] of data.trees.entries())for(const node of tree.nodes){
 const i=node.id,id=key(k,i),prior=old[k][i-1];
 const storage=D.nodes[prior]?prior:'grim_'+id;
 const action=node.fx?'skill_'+trees[k]+'_grim_'+id+'_'+(elements[id]||'art'):null;
 const tier=data.rows.findIndex(row=>row.includes(i));
 const cost=[6,7,8,10,12,15,21][tier];
 const d=catalog[id]={...node,id,i,k,storage,action,tier,maxRank:i===24?3:2,name:node.label,damage:attack[k].includes(i)?1:0,
    mana:k===2?cost+(i===24?12:0):0,energy:k===2?0:k===1?cost-2:cost,cd:id==='M06'?6:[2,3,4,6,7,10,24][tier],
    offensiveElement:elements[id],radius:self.has(id)||i>=10?2:0};
 if(action){
   actions[action]=d;
   // Lookup de atalhos, sem duplicar os treinos na lista de compatibilidade.
   Object.defineProperty(D.skills,action,{value:d,configurable:true});
 }
}
const rank=(a,id)=>catalog[id]?Math.min(catalog[id].maxRank,a.ranks[catalog[id].storage]||0):0;
const aliases=Object.create(null);
for(const d of Object.values(actions)){
 const other=D.nodes[d.storage]?.action;
 if(other){aliases[d.action]=other;aliases[other]=d.action;}
}
function linkBonus(s,q){
 const a=s.adv,pair=a.grimPair,kit=kits.get(pair?.key);
 if(q.ally||!kit||pair.until<=a.clock||pair.run!==a.run||pair.floor!==a.floor||s.village?.party?.[0]!==pair.key)return 1;
 return kit.start===pair.id&&kit.finish===q.id?1.35:1.15;
}
const points=a=>data.trees.map((tree,k)=>[0,...tree.nodes.map(n=>rank(a,key(k,n.id)))]);
function check(a,d){
 const p=points(a)[d.k],i=d.i,need=data.needs[i];
 if(p[i]>=d.maxRank)return 'Patente máxima.';
 if(!(a.points>0))return 'Pontos insuficientes.';
 if(p.reduce((x,y)=>x+y,0)<data.gates[d.tier])return 'Invista mais pontos nesta árvore.';
 if((i===20&&!p[10])||(i===24&&!p[20])||(need.length&&!need.some(j=>p[j])))return 'Pré-requisito pendente.';
 return '';
}
function buy(s,id,expected){
 const a=s.adv,d=catalog[id];
 if(!Object.hasOwn(catalog,id)||a.dead||rank(a,id)!==expected)return 'Treino indisponível.';
 const reason=check(a,d);if(reason)return reason;
 a.points--;a.ranks[d.storage]=expected+1;
 if(id==='O07')a.grimPack=true;
 return d.name+' · patente '+(expected+1);
}
function slotBlock(a,action){
 const d=actions[action];
 if(!d||!rank(a,d.id))return 'Treine esta habilidade primeiro.';
 return d.i===24&&a.slots.some(k=>k!==action&&actions[k]?.i===24)?'Retire a outra suprema primeiro.':'';
}
// Desbloqueios e melhorias são derivados do XP. Nenhum ponto ou atalho do herói é utilizado.
function kitRank(level,index){
 if(index<0||index>=data.levels.length||level<data.levels[index])return 0;
 return level>=data.upgradeLevels[index]?2:1;
}
function allyRank(s,npc,id){
 return kitRank(allyLevel(s,npc),kits.get(npc)?.ids.indexOf(id)??-1);
}
function companionFactor(s,m,api,school){
 const level=allyLevel(s,m.key),weapon=m.gear?.id;
 const weaponPower=D.weapons[weapon]?api.weaponDamage(weapon):0;
 const skills=kits.get(m.key)?.ids||[];
 const mastery=skills.reduce((sum,id,i)=>{
   const d=catalog[id];
   return sum+(!d.fx&&(school==null||d.k===school)?kitRank(level,i):0);
 },0);
 // No máximo +3 p.p. de equipamento, +2 de treino e +3 de afinidade.
 return Math.min(.88,.8+Math.min(30,weaponPower)/1000+Math.min(1,level/Math.max(1,s.level))*.02+mastery*.005);
}
function basicPower(s,m,api){
 return api.strike(s).damage*companionFactor(s,m,api);
}
function unlocked(s,npc){
 const kit=kits.get(npc);
 if(!kit)return [];
 const level=allyLevel(s,npc);
 return kit.ids.filter((_,i)=>data.levels[i]<=level);
}
function allyLevel(s,npc){return Math.min(100,1+Math.floor(Math.sqrt((s.village?.companionXp?.[npc]||0)/12)))}
function reward(s,xp){
 const v=s.village,npc=v?.party?.[0];
 if(!kits.has(npc)||s.scene!=='cave'||s.adv.dead||s.adv.festivalMatch||xp<=0)return;
 const bank=v.companionXp??={};bank[npc]=Math.min(120000,(bank[npc]||0)+Math.floor(xp));
}
const coefficients={M11:.24,M18:.58,M21:.44,D10:.68,D24:.72,O18:.58,O20:.8,O21:.7,C18:.7,C21:.78,C20:.73};
const perHit=(d,p)=>p.power*(coefficients[d.id]||1);
const restore=new Set(['S05','S13','M15','S16','S18']);
const shield=new Set(['C03','C23','C24','M06','S10','O01','O10','O16','S24','O24']);
const reference=(d,r,level=1,willpower=0)=>profile({level,adv:{ranks:{},attributes:{willpower}}},d,r,{
 usable:()=>false,reinforced:()=>1,strike:()=>({damage:0}),modifier:()=>0,powerMana:()=>d.mana
});
function profile(s,d,r,api,ally=null){
 r=Math.min(r,d.maxRank);
 const a=s.adv,k=d.k,id=d.id,up=r>=2,level=s.level;
 if(ally){
   // A técnica equivalente do herói define o teto, incluindo a sequência inteira.
   const p=profile(s,d,r,api);
   const learned=rank(a,id);
   const hero=learned&&learned<r?profile(s,d,learned,api):p;
   const factor=companionFactor(s,ally,api,k);
   const power=hero.power*factor*hero.count/p.count;
   const heal=Math.floor(hero.heal*factor);
   return {...p,power,heal,repair:Math.floor(hero.repair*factor),factor,weapon:ally.gear.id,mana:0,energy:0};
 }
 const weapon=api.usable(a,a.right)?a.right:'';
 const w=D.weapons[weapon],staff=/^weapon_(wand|staff)_/.test(weapon);
 const agile=k===0&&d.damage&&w&&(weapon.startsWith('weapon_dagger_')||!w.two&&weapon.startsWith('weapon_sword_'))&&
   (a.attributes?.dexterity||0)*D.build.finesse>(a.attributes?.strength||0);
 const attribute=agile?'dexterity':['strength','dexterity','intelligence','constitution','intelligence'][k];
 const stat=(a.attributes?.[attribute]||0)*(agile?D.build.finesse:1);
 const affinity=weapon==='weapon_wand_fire'&&elements[id]==='fire'||weapon==='weapon_wand_frost'&&elements[id]==='ice';
 const tool=(w?api.weaponDamage(weapon):0)*api.reinforced(a,weapon)*(affinity?1.25:1);
 const bonus=k<2?api.strike(s).damage*.46:k===2&&staff?tool*.58:k===4&&weapon.includes('hammer')?tool*.45:0;
 const base=(8+level*.23+stat*.48+bonus+(id==='M10'?rank(a,'M09'):0))*[1,1.14,1.29,1.46,1.66,1.9,2.22][d.tier]*[0,1,1.25,1.52][r];
 const raw=id==='M24'?[0,26,34,43][r]+(level*.18+stat*.34+bonus*.67)*[0,1,1.1,1.22][r]:base;
 // Armas de entrada convertem menos do poder de níveis altos. Reforços recuperam a diferença.
 const starter=!weapon||k===2&&!staff||/_(basic|apprentice|wood|copper|iron|simple)$/.test(weapon);
 const reforco=weapon?Math.round(100*(api.reinforced(a,weapon)-1)):0;
 const mastery=starter?1-Math.min(1,Math.max(0,(level-12)/40))*Math.max(0,30-2*reforco)/100:1;
 const power=Math.max(1,Math.round(raw*(k===1&&d.damage?1.22:1)*(k<=2?mastery:1)*(k===2?1+api.modifier(s,'MagicDamagePercent'):1)));
 const ward=id==='M06'&&r===1 ? .80 : 1;
 const healingStat=agile?(a.attributes?.strength||0):stat;
 const heal=Math.round(([0,22,30,41][r]+level*.18+healingStat*.27)*(1+.075*d.tier)*ward);
 const area=areaProfile(d,r,a);
 const count=({C20:up?3:2,D10:up?20:14,M18:up?5:3,M21:up?5:3,M24:[0,8,14,20][r],S21:up?4:3,O20:up?5:3,M11:6,D24:3,O21:3,O18:3,C18:2,C21:2})[id]||1;
 const duration=id==='M24'?[0,4,6,8][r]:id==='M11'?5:count>1?Math.min(2.4,.38*(count-1)):0;
 const magic=k===2;
 const mana=magic?Math.max(1,api.powerMana(s,d.action,d)-(rank(a,'M02')||0)):0;
 const vow=id==='C24'||id==='O24'?[0,18,24,32][r]:0;
 const baseSeconds=id==='S24'?[0,10,13,16][r]:vow?(id==='C24'?8:10)+2*(r-1):
   id==='S06'||id==='S11'?(up?5:3):id==='S16'?(up?6:4):0;
 const seconds=baseSeconds*(api.buffDuration?.(a)??1);
 const repair=Math.round(heal*(1+.1*rank(a,'O09')));
 const cost=d.energy-(k===4?rank(a,'O07'):0)-(k===3&&s.village?.party?.length?rank(a,'S22'):0);
 const energy=Math.max(0,Math.round(cost*(k<2?(api.staminaCost?.(a)??1):1)));
 return {power,mastery:k<=2?mastery:1,heal,repair,vow,seconds,...area,count,duration,attribute,weapon,bonus,energy,mana,cd:d.cd};
}
function block(s,d,api){
 const a=s.adv,id=d.id;
 if(!rank(a,id)||a.dead)return 'Talento não aprendido.';
 if(a.clock<a.cooldowns[aliases[d.action]]||a.clock<a.cooldowns[d.action]||a.grimReady>a.clock)return 'Em recarga.';
 if(a.pendingSpell||a.chargingSkill||a.silenceUntil>a.clock)return 'Ação interrompida.';
 if(s.scene!=='cave'&&!['O01','O05','O06','O10','O15','O24','M15','S05','S13'].includes(id))return 'Disponível na caverna.';
 if(d.k===1&&d.damage&&(!api.strike(s).ranged||!api.arrowCount(s,api.arrow(s))))return 'Equipe um arco e leve flechas.';
 if(d.k===0&&d.damage&&(!api.usable(a,a.right)||api.strike(s).ranged))return 'Equipe uma arma de corpo a corpo.';
 if(a.rootUntil>a.clock&&['M16','S11','C01','C11','C13','C16','D11'].includes(id))return 'Movimento impedido.';
 if(id==='O05'&&s.scene!=='cave'&&(s.scene!=='farm'||!s.village?.plots?.some(p=>p.tilled&&!p.watered)))return 'Prepare canteiros secos na fazenda.';
 if(['O01','O06'].includes(id)&&(!a.right||!(a.durability[a.right]<api.durabilityMax(a,a.right))))return 'Sem reparo necessário.';
 if(id==='O24'&&a.grimForgeDay===s.day)return 'Forja usada hoje.';
 if(id==='S24'&&a.grimRescue===a.run)return 'Resgate usado nesta expedição.';
 if(id==='S18'&&(s.hp>=api.limits(s).hp*.3||a.grimBreath===a.run))return 'Exige vida abaixo de 30% e uma nova incursão.';
 if(supplies[id]&&!api.chargeItem(s,supplies[id]))return 'Requer '+api.itemName(supplies[id]);
 const cost=profile(s,d,rank(a,id),api);
 if(s.mana<cost.mana||s.energy<cost.energy)return 'Mana ou vigor insuficiente.';
 return '';
}
// Mira transitória da confirmação de um atalho. A prévia nunca entra no save.
const aiming=new WeakMap();
const aimRange=d=>d.k===0?85:218;
const steps={C01:38,C11:54,C13:62,C16:47,D11:-36,S11:56,M16:91};
const forward={D05:'fan',D08:'line',D20:'fan',D21:'line',M08:'fan'};
const forwardRange=238;
const halfWidth=(id,distance,p)=>forward[id]==='line'?18:
 (distance*.53+12)*(id==='M08'?1+(p?.areaBonus||0)/100:1);
function insideForward(q,e,api){
 const dx=(q.x-q.from.x)*api.w,dy=(q.y-q.from.y)*api.h,len=Math.hypot(dx,dy)||1;
 const x=(e.x-q.from.x)*api.w,y=(e.y-q.from.y)*api.h,u=(x*dx+y*dy)/len;
 return u>0&&u<forwardRange&&Math.abs(x*dy-y*dx)/len<halfWidth(q.id,u,q.p);
}
function insideWall(q,e,api){
 const dx=(q.x-q.from.x)*api.w,dy=(q.y-q.from.y)*api.h,len=Math.hypot(dx,dy);
 const x=(e.x-q.x)*api.w,y=(e.y-q.y)*api.h;
 const c=len?dx/len:1,s=len?dy/len:0;
 return Math.hypot((x*c+y*s)/q.p.normalRadius,(y*c-x*s)/q.p.radius)<=1.00001;
}
function withAim(s,d,point,dispatch){
 aiming.set(s,{d,point});
 try{return dispatch();}finally{aiming.delete(s);}
}
// Unidades de simulação em pixels de mundo, tempo em segundos do relógio de combate.
function cast(s,d,api,ally=null,foe=null){
 const a=s.adv,id=d.id,r=ally?allyRank(s,ally.key,id):rank(a,id),up=r>=2,origin=ally||s;
 if(ally&&!r)return '';
 if(!ally){const reason=block(s,d,api);if(reason)return reason;}
 const cursor=!ally&&s.scene==='cave'&&!self.has(id)&&aiming.get(s);
 const pick=cursor?.d===d?cursor.point:null;
 if(pick&&(!(pick.x>=0&&pick.x<=1&&pick.y>=0&&pick.y<=1)||api.distance(s,pick)>aimRange(d)+1e-6||!api.sight(s,s,pick)))return 'Mira fora do alcance ou obstruída.';
 const p=profile(s,d,r,api,ally),axis=api.direction(s);
 const departure=id==='M16'?{x:origin.x,y:origin.y}:null;
 const ammo=!ally&&d.k===1&&d.damage?api.arrow(s):null;
 const item=!ally&&supplies[id]&&api.chargeItem(s,supplies[id]);
 if(!ally){
   if(ammo)api.spendArrows(s,ammo,1);
   if(item&&--s.bag[item]===0)delete s.bag[item];
   a.cooldowns[d.action]=a.clock+p.cd;a.grimReady=a.clock+.48;
   s.energy-=p.energy;s.mana-=p.mana;
   if(s.scene==='cave'){
     const step=steps[id];
     if(step)api.dodgeOnFloor(s,{x:axis.x*Math.sign(step),y:axis.y*Math.sign(step)},Math.abs(step));
   }
 }
 const here=s.scene==='cave',target=here&&!self.has(id)?(foe||pick||api.aim(s,aimRange(d))):null;
 const aim=target||origin;
 const q={id,...(departure?{departure}:{}),from:{x:origin.x,y:origin.y},x:aim.x,y:aim.y,start:a.clock,run:a.run,floor:a.floor,
   ally:ally?.key||'',rank:r,ammo,step:0,p,target:target?.id||null,impacts:{}};
 if(!ally)api.effect(s,'grim',s,aim,{art:d.action,rank:r,areaBonus:p.areaBonus,radius:p.radius,...(departure?{departure}:{})});
 else api.visual(s,'grim',origin,aim,{art:d.action,ally:ally.key,rank:r,areaBonus:p.areaBonus,radius:p.radius});
 if(restore.has(id))api.healPlayer(s,p.heal*(a.linkUntil>a.clock?1.35:1),ally?'ally':'self');
 if(shield.has(id))api.grantBlessing(a,p.heal);
 switch(id){
 case 'S01':case 'S15':a.revealUntil=a.clock+(up?14:9);break;
 case 'S05':case 'S13':{
   if(id==='S13')a.antidoteUntil=a.clock+(up?6:4);
   if(a.dot){
     const active=[a.dot,...(a.dot.other||[])].filter(dot=>!(id==='S05'?/bleed/:/poison|toxic/).test(dot.status));
     a.dot=active.shift()||null;if(a.dot)a.dot.other=active;
   }break;
 }
 case 'S06':case 'S11':a.retreatUntil=a.clock+p.seconds;a.grace=Math.max(a.grace,a.clock+.6);break;
 case 'S10':a.camp={floor:a.floor,x:s.x,y:s.y,end:a.clock+(up?24:15),relief:.3};break;
 case 'M16':if(ally)a.grace=Math.max(a.grace,a.clock+.5);break;
 case 'S16':a.linkUntil=a.clock+p.seconds;break;
 case 'S18':if(!ally)a.grimBreath=a.run;s.energy=Math.min(api.limits(s).energy,s.energy+p.heal);a.chillUntil=0;break;
 case 'S24':a.dot=null;a.grimRescue=a.run;a.rescueUntil=a.clock+p.seconds;a.retreatUntil=a.rescueUntil;break;
 case 'C24':a.vowUntil=a.clock+p.seconds;a.vowBonus=p.vow;break;
 case 'C18':a.cooldowns.weapon=a.clock;break;
 case 'C11':a.guard=a.clock+.75;break;
 case 'O01':case 'O06':case 'O10':
   if(a.right&&Number.isFinite(a.durability[a.right]))a.durability[a.right]=Math.min(api.durabilityMax(a,a.right),a.durability[a.right]+p.repair);break;
 case 'O05':if(s.scene==='farm')for(const b of s.village.plots.filter(b=>b.tilled&&!b.watered).slice(0,up?5:3))b.watered=true;break;
 case 'O15':a.efficiencyUntil=a.clock+(up?45:30);a.efficiency=up?.25:.15;break;
 case 'O24':a.grimForgeDay=s.day;if(!here){a.forge='quality';a.grimFinish=r;}else {a.vowUntil=a.clock+p.seconds;a.vowBonus=p.vow;}break;
 }
 if(here){
   (a.grimCasts??=[]).push(q);
   if(ally){a.grimPair={key:ally.key,id,rank:r,run:a.run,floor:a.floor,until:a.clock+4};}
 }
 return (ally?kits.get(ally.key).name+' · ':'')+d.name;
}
function assist(s,m,e,api){
 const a=s.adv,list=unlocked(s,m.key),skills=list.map(id=>catalog[id]).filter(d=>d.fx);
 if(!skills.length||m.techAt>a.clock)return '';
 const i=(m.techIndex||0)%skills.length;
 m.techAt=a.clock+Math.max(3.6,6-list.length*.2);m.techIndex=i+1;
 return cast(s,skills[i],api,m,e);
}
// Primeiro pulso no centro, os demais cobrem o círculo sem depender do FPS.
function scatter(i){return i===0?0:i%4===0?.24:Math.sqrt((i*7%13+.7)/14)}
function windMs(d){return ['M24','O20','D10'].includes(d.id)?250:d.k===1?420:320}
function pulseDelay(p,step){return step*p.duration/Math.max(1,p.count-1)}
// Mesma dispersão e raio para a resolução da ação e a simulação do grimório.
function pulsePoint(id,p,index,origin,w,h){
 const {x,y}=origin;
 if(!showers.has(id))return {x,y,radius:p.radius};
 const angle=index*2.4+.26,r=p.radius*scatter(index);
 const radius=index===0?firstImpactRadius:id==='M24'?34:27;
 return {x:x+Math.cos(angle)*r/w,y:y+Math.sin(angle)*r/h,radius};
}
function impact(s,q,api,index){
 const d=catalog[q.id],id=q.id,p=q.p,a=s.adv,up=q.rank>=2;
 function refund(code,stat,value){
   const before=s[stat];
   s[stat]=Math.min(api.limits(s)[stat],before+value*(stat==='mana'?api.recoveryFactor(a):1));
   if(s[stat]>before)api.passive(s,code);
 }
 const units=api.foes(s).filter(e=>api.sight(s,q.from,e));
 const {x,y,radius}=pulsePoint(id,p,index,q,api.w,api.h);
 const point={x,y},dist=api.distance,spread=showers.has(id);
 if(spread&&!api.sight(s,q,point))return;
 const focus=units.find(e=>e.id===q.target);
 if(focus&&['D24','M21','D18'].includes(id)&&dist(q.from,focus)<256)Object.assign(point,{x:focus.x,y:focus.y});
 const shape=id==='M08'?insideForward:id==='M23'&&p.areaBonus?insideWall:null;
 if(!q.ally&&d.damage&&index===0)api.breakByPower(s,q.from,point,d.radius||spread?radius:0,false,shape?e=>shape(q,e,api):null);
 let victims=units.filter(e=>dist(point,e)<=radius+.0001&&(id!=='M23'||!p.areaBonus||insideWall(q,e,api))&&api.sight(s,point,e)).sort((l,r)=>dist(l,point)-dist(r,point));
 if(['C01','C11','C16','C18','D01','D03','D06','D11','D13','D16','D18','D24','M01','M03','M21','S08','O08'].includes(id))victims=victims.slice(0,1);
 const spark=id==='M01'&&up&&victims[0];
 if(spark){
   point.x=spark.x;point.y=spark.y;
   const nearby=units.filter(e=>e!==spark&&dist(spark,e)<=radius&&api.sight(s,spark,e));
   victims.push(...nearby.sort((a,b)=>dist(spark,a)-dist(spark,b)).slice(0,2));
 }
 if(forward[id]){
   victims=units.filter(e=>insideForward(q,e,api)).sort((l,r)=>dist(q.from,l)-dist(q.from,r)).slice(0,id==='D20'?5:3);
 }
 if(id==='M10'||id==='O23'||id==='D16'){
   let prev=point;victims=[];
   for(let j=0;j<(id==='M10'?4:3);j++){
     const near=units.filter(e=>!victims.includes(e)&&dist(e,prev)<(e.wetUntil>a.clock?125:86)&&api.sight(s,prev,e)).sort((x,y)=>dist(prev,x)-dist(prev,y))[0];
     if(!near)break;victims.push(near);prev=near;
   }
 }
 if(id==='S21')api.healPlayer(s,Math.ceil(p.heal/p.count),q.ally?'ally':'self');
 const bound=['S08','O08'].includes(id)?victims[0]:null;
 api.visual(s,'grimPulse',q.from,bound||point,{...(q.departure?{departure:q.departure}:{}),art:d.action,code:id,areaBonus:p.areaBonus,radius,chained:id==='M10'&&victims.length>0,ally:q.ally,rank:q.rank,step:index});
 let last=q.from;
 for(const e of victims){
   if(e.hp<=0)continue;
   const link=linkBonus(s,q);
   const wet=e.wetUntil>a.clock,oil=e.pitchUntil>a.clock;
   const discharge=e.conductorUntil>a.clock&&elements[id]==='lightning';
   if(discharge)e.conductorUntil=0;
   const reaction=discharge||wet&&['M10','M18','M03','M08','O23'].includes(id)||oil&&['M01','M05','M24','O03'].includes(id);
   const control=['M03','M08','M13','M23','S08','S20','O08','O11','D13'].includes(id);
   if(id==='M24'&&index===0&&!e.boss)e.distracted=a.clock+.85;
   if(id==='D01'||id==='D18'){e.markedRank=q.rank;e.markedUntil=a.clock+8+rank(a,'D12');}
   if(id==='O05'||id==='M03'||id==='M08')e.wetUntil=a.clock+4+rank(a,'M14');
   if(id==='O13')e.conductorUntil=a.clock+8;
   if(id==='O11')e.pitchUntil=a.clock+6;
   if(id==='S01'||id==='S15')api.reveal(s,e);
   if(id==='C08')e.provokedUntil=a.clock+2;
   if(control||['S03','D15','S23'].includes(id)){
     if(!api.resistStatus(s,e)){
       e.slow=a.clock+(up?3:2);
       if(!e.boss&&['S03','D15','S08','O08'].includes(id))e.distracted=a.clock+(up?2:1);
     }
   }
   if(['C05','C13','S23','C21','M20'].includes(id)&&!D.massive(e)){
     const factor=(['M20','C21'].includes(id)?-1:1)*Math.min(.65,22/Math.max(1,dist(e,q.from)));
     const ref=id==='M20'?q:q.from;
     api.moveOnFloor(s,e,e.x+(e.x-ref.x)*factor,e.y+(e.y-ref.y)*factor);
   }
   if(!d.damage)continue;
   const repeat=q.impacts[e.id]||0;q.impacts[e.id]=repeat+1;
   const attenuation=spread&&repeat?Math.max(.2,(id==='M24'?.76:.60)**repeat):1;
   const bonus=link*(reaction?1.32:1)*(a.vowUntil>a.clock?1+(a.vowBonus||18)/100:1);
   const raw=perHit(d,p)*attenuation*bonus*(spark&&spark!==e ? .4 : 1);
   if(reaction){
     if(oil&&['M01','M05','M24','O03'].includes(id))e.pitchUntil=0;
     if(!q.ally&&rank(a,'M19'))refund('M19','mana',rank(a,'M19'));
   }
   if(['C10','C15','C16','M24','O18'].includes(id))api.hitPosture(a,e,Math.round(raw*.65));
   if(id==='M10'||id==='O23')api.visual(s,'grimPulse',last,e,{art:d.action,code:'chain',radius:10,...(id==='M10'?{rank:q.rank,step:victims.indexOf(e)}:{})});
   if(id==='D16'&&last!==q.from)api.visual(s,'grimPulse',last,e,{art:d.action,code:'ricochet',step:victims.indexOf(e),rank:q.rank});
   last=e;
   const status=id==='D06'?'bleed':id==='M11'?'poison':elements[id]==='fire'?'burn':null;
   api.hit(s,e,raw,status,d.k===2,d.action,q.from,0,q.ammo,!q.ally,0,q.ally?false:null);
   if(link>1&&index===0)api.visual(s,'grimPulse',q.from,e,{code:'link',radius:18});
 }
 if(!q.ally&&victims.length&&d.damage&&d.k===1&&rank(a,'D19')&&!q.vigorBack){refund('D19','energy',rank(a,'D19'));q.vigorBack=true;}
 if(!q.ally&&victims.length>=3&&d.k===2&&rank(a,'M22')&&!q.manaBack){refund('M22','mana',rank(a,'M22')*3);q.manaBack=true;}
}
function advance(s,api){
 const a=s.adv;
 if(a.grimPair&&(a.dead||s.scene!=='cave'||a.grimPair.until<=a.clock||a.grimPair.floor!==a.floor||a.grimPair.key!==s.village?.party?.[0]))delete a.grimPair;
 if(!a.grimCasts)return;
 a.grimCasts=a.grimCasts.filter(q=>{
   if(!q?.p||!Number.isInteger(q.p.count)||q.p.count<1||q.p.count>20||!Number.isInteger(q.step)||q.step<0)return false;
   if(a.dead||s.scene!=='cave'||q.run!==a.run||q.floor!==a.floor||!actions[catalog[q.id]?.action]||q.ally&&q.ally!==s.village?.party?.[0])return false;
   const p=q.p,wind=windMs(catalog[q.id])/1000;
   while(q.step<p.count&&a.clock+1e-8>=q.start+wind+pulseDelay(p,q.step))impact(s,q,api,q.step++);
   return q.step<p.count;
 });
 if(!a.grimCasts.length)delete a.grimCasts;
}
const grim={willSpells,willBonus,windMs,pulseDelay,pulsePoint,withAim,aimRange,steps,forward,forwardRange,halfWidth,kitRank,allyRank,basicPower,areas,showers,firstImpactRadius,perHit,reference,restore,shield,supplies,self,aliases,linkBonus,scatter,data,catalog,actions,kits,points,rank,check,buy,slotBlock,allyLevel,unlocked,reward,profile,block,cast,assist,advance};
globalThis.Grimorio=grim;if(typeof module!=='undefined')module.exports=grim;
})();
