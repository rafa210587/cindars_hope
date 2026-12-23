// O grimório usa os pontos, inventário e relógio de Aventura. Nenhum estado de jogo vive na prévia.
(function(){
'use strict';
const paths=globalThis.Especializacoes||require('./especializacoes.js');
const evo=globalThis.Evolucoes||require('./evolucoes.js');
const specialties=paths.specialties,evolutions=evo.options;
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
 const baseRadius=({N6:r===1?40:50,A4:r===1?40:52,N7:r>1?80:54,P1:r>1?80:60,L2:up?75:62,E1:up?135:120})[id]|| (id==='M01'&&up?40:id==='M24'?[0,40,60,72][r]:(r===3?58:up?50:36)+2*d.tier);
 const sculpture=['M11','M13','M20'].includes(id)?rank(a,'M12')*3:0;
 const willPoints=willSpells.has(id)?a.attributes?.willpower||0:0;
 const areaBonus=willBonus(willPoints),normalRadius=baseRadius+sculpture;
 const radius=normalRadius+(id==='M08'?0:baseRadius*areaBonus/100);
 return {normalRadius,radius,areaBonus,willPoints};
}
const self=new Set('C03 C05 C08 C13 C20 C21 C23 C24 D23 M06 M15 S01 S05 S06 S10 S11 S13 S15 S16 S18 S21 S23 S24 O01 O06 O10 O15 O16 O24'.split(' '));
const elements={M01:'fire',M05:'fire',M03:'ice',M08:'ice',M10:'lightning',M11:'poison',M18:'lightning',M23:'ice',M24:'fire',O23:'lightning'};
// Recarga em segundos por técnica. Impedir que proteção, controle ou cura
// longa sejam renovados a cada golpe. Os ritos têm tempos próprios no catálogo.
const recovery={
 C01:3,C03:7,C05:4,C06:4,C08:6,C10:6,C11:6,C13:7,C15:7,C16:7,C18:7,C20:10,C21:10,C23:12,C24:24,
 D01:6,D03:3,D05:4,D06:5,D08:4,D10:7,D11:6,D13:6,D15:7,D16:7,D18:8,D20:10,D21:10,D23:10,D24:24,
 M01:2,M03:5,M05:4,M06:6,M08:6,M10:6,M11:8,M13:7,M15:9,M16:7,M18:9,M20:10,M21:8,M23:10,M24:24,
 S01:25,S03:6,S05:9,S06:10,S08:6,S10:42,S11:10,S13:12,S15:25,S16:12,S18:30,S20:10,S21:15,S23:10,S24:24,
 O01:12,O03:4,O05:6,O06:10,O08:6,O10:14,O11:7,O13:8,O15:75,O16:9,O18:8,O20:10,O21:10,O23:10,O24:24
};
for(const [k,tree] of data.trees.entries())for(const node of tree.nodes){
 const i=node.id,id=key(k,i),prior=old[k][i-1];
 const storage=D.nodes[prior]?prior:'grim_'+id;
 const action=node.fx?'skill_'+trees[k]+'_grim_'+id+'_'+(elements[id]||'art'):null;
 const tier=data.rows.findIndex(row=>row.includes(i));
 const cost=[6,7,8,10,12,15,21][tier];
 const d=catalog[id]={...node,id,i,k,storage,action,tier,maxRank:node.fx?3:2,name:node.label,damage:attack[k].includes(i)?1:0,
    mana:k===2?cost+(i===24?12:0):0,energy:k===2?0:k===1?cost-2:cost,cd:recovery[id]??0,
    offensiveElement:elements[id],radius:self.has(id)||i>=10?2:0};
 if(action){
   actions[action]=d;
   // Lookup de atalhos, sem duplicar os treinos na lista de compatibilidade.
   Object.defineProperty(D.skills,action,{value:d,configurable:true});
 }
}
const book=globalThis.EscolasCatalogo||require('./escolas-catalogo.js');
const schools=book.install(data,D,catalog,actions,self,areas);
const bySchool=Object.fromEntries(schools.map(t=>[t.id,t]));
const rank=(a,id)=>catalog[id]?Math.min(catalog[id].maxRank,a.ranks[catalog[id].storage]||0):0;
const aliases=Object.create(null);
for(const d of Object.values(actions)){
 const other=D.nodes[d.storage]?.action;
 if(other){aliases[d.action]=other;aliases[other]=d.action;}
}
// A empunhadura é verificada no uso. Trocar de arma não altera a árvore nem os atalhos.
const gripLabels={heavy:'Arma pesada de duas mãos',light:'Arma leve de uma mão ou dupla',single:'Arma leve de uma mão, sem segunda arma',dual:'Duas armas leves ou par de adagas',ranged:'Arco ou besta'};
function weaponGrip(id){
 const w=D.weapons[id];
 if(!w||id==='weapon_tool_shovel')return '';
 if(/^weapon_(bow|crossbow)_/.test(id))return 'ranged';
 if(/^weapon_(staff|wand)_/.test(id))return 'magic';
 if(id.startsWith('weapon_dagger_'))return 'dual';
 return w.two?'heavy':'single';
}
function grip(d){
 if(!d?.action)return '';
 if(d.id==='C06'||d.id==='C21')return 'dual';
 if(d.id==='L1')return 'single';
 return d.k===0||d.k===1?d.school:'';
}
function gripBlock(a,d,usable){
 const need=grip(d);
 if(!need)return '';
 let held=usable(a,a.right)?weaponGrip(a.right):'';
 if(held==='single'&&a.left){
   held=usable(a,a.left)&&weaponGrip(a.left)==='single'?'dual':'';
 }
 if(held===need||need==='light'&&(held==='single'||held==='dual'))return '';
 return 'Requer '+gripLabels[need].toLowerCase()+'.';
}
const affinityElements={fire:'fire',frost:'ice',storm:'lightning',venom:'poison'};
function resonance(a,weapon,d,api){
 if(!weapon||d.k!==2||!d.damage)return 0;
 const element=affinityElements[api.upgrade?.(a,weapon)?.element];
 if(!element)return 0;
 if(element===d.offensiveElement)return .08;
 if(d.offensiveElement==='water'&&(element==='ice'||element==='lightning'))return .04;
 return 0;
}
function linkBonus(s,q){
 const a=s.adv,pair=a.grimPair,kit=kits.get(pair?.key);
 if(q.link)return !q.ally&&q.link.until>a.clock&&q.link.key===s.village?.party?.[0]&&q.link.run===a.run&&q.link.floor===a.floor?q.link.factor:1;
 if(q.ally||!kit||pair.until<=a.clock||pair.run!==a.run||pair.floor!==a.floor||s.village?.party?.[0]!==pair.key)return 1;
 if(pair.used)return 1;
 const factor=[kit,kit.previous].some(x=>x&&x.start===pair.id&&x.finish===q.id)?1.35:1.15;
 // Só o impacto de uma técnica real consome a oportunidade. Consultas de UI são puras.
 if(q.p&&catalog[q.id]?.damage){
   pair.used=true;
   q.link={key:pair.key,until:pair.until,run:a.run,floor:a.floor,factor};
 }
 return factor;
}
const points=a=>schools.map(tree=>[0,...tree.rows.flat().map(id=>rank(a,id))]);
// A patente gratuita de uma técnica de entrada não conta como investimento na árvore.
const freeRank=(a,id)=>a.entryLearned?.[id]&&rank(a,id)>0?1:0;
const invested=(a,id)=>rank(a,id)-freeRank(a,id);
const spent=(a,t)=>t.rows.flat().reduce((sum,id)=>sum+invested(a,id),0);
const familySpent=(a,k)=>Object.values(catalog).reduce((sum,d)=>sum+(d.k===k?invested(a,d.id):0),0);
const prepared=new Set(['anya_echo','senya_rupture']);
const fundamentals={
 arcane_projectile:[
  {id:'triple',name:'Tríade Astral',en:'Astral Triad'},
  {id:'pierce',name:'Lança do Éter',en:'Aether Lance'}],
 spell_minor_heal:[
  {id:'regen',name:'Seiva Vital',en:'Lifebloom'},
  {id:'shield',name:'Cristal da Guarda',en:'Ward Crystal'}]
};
function fundamental(a,id){
 if(!Object.hasOwn(fundamentals,id))return null;
 const uses=practice(a,id),rank=1+Number(uses>=40)+Number(uses>=100);
 const options=fundamentals[id],evolution=rank===3?options.find(o=>o.id===a.evolutions?.[id])?.id:null;
 const d=D.spells[id],advanced=rank>=2;
 return {uses,rank,options,evolution,castTime:id==='spell_minor_heal'&&advanced?.9:d.castTime,
   range:d.range+(id==='arcane_projectile'&&advanced?1:0),heal:d.heal+(id==='spell_minor_heal'&&advanced?6:0),
   bonus:id==='arcane_projectile'&&advanced?2:0};
}
const rare=new Set(['O24','S18','S24']);
function threshold(id,current){
 if(current!==1&&current!==2)return 0;
 if(prepared.has(id))return current===1?10:25;
 if(Object.hasOwn(fundamentals,id))return current===1?40:100;
 if(!catalog[id]?.fx)return 0;
 return rare.has(id)?(current===1?3:8):(current===1?40:100);
}
function practice(a,id){
 const value=a.grimPractice?.[id];
 return Number.isSafeInteger(value)&&value>0?value:0;
}
// Técnicas de entrada. Aprendidas pela prática real ou pelo primeiro pedido de um mestre,
// recebem só a patente I gratuita. O resto continua custando pontos.
const entryTechniques=[
 {id:'C01',source:'light',need:60,master:'npc_hund'},
 {id:'L2',source:'light',need:120},
 {id:'P1',source:'heavy',need:60,master:'npc_alaric'},
 {id:'D01',source:'ranged',need:60,master:'npc_yael'},
 {id:'M01',source:'arcane_projectile',need:60,master:'npc_thalindra'},
 {id:'E1',source:'spell_minor_heal',need:60,master:'npc_corvus'}];
const entrySources={light:['arma leve','light weapon'],heavy:['arma pesada','heavy weapon'],ranged:['arco ou besta','bow or crossbow']};
function entryProgress(a,e){
 if(Object.hasOwn(fundamentals,e.source))return Math.min(e.need,practice(a,e.source));
 const value=a.weaponPractice?.[e.source];
 return Number.isSafeInteger(value)&&value>0?Math.min(e.need,value):0;
}
function teach(a,id,how){
 const d=catalog[id];
 if(!d||!entryTechniques.some(e=>e.id===id)||rank(a,id)||a.entryLearned?.[id])return '';
 a.ranks[d.storage]=1;(a.entryLearned??={})[id]=how;
 return d.name;
}
function learnEntries(a){
 const learned=[];
 for(const e of entryTechniques)if(entryProgress(a,e)>=e.need){const name=teach(a,e.id,'pratica');if(name)learned.push(name);}
 return learned;
}
function trainWeapon(a,weapon){
 const held=weaponGrip(weapon),source=held==='single'||held==='dual'?'light':held;
 if(!entrySources[source])return [];
 const p=a.weaponPractice??={};
 p[source]=Math.min(120,(Number.isSafeInteger(p[source])?p[source]:0)+1);
 return learnEntries(a);
}
const masterEntry=npc=>entryTechniques.find(e=>e.master===npc)?.id||null;
const freeRanks=(a,tree)=>Object.keys(a.entryLearned||{}).reduce((sum,id)=>
 sum+(!tree||D.nodes[catalog[id]?.storage]?.tree===tree?freeRank(a,id):0),0);
function restoreEntries(a){
 for(const id of Object.keys(a.entryLearned||{}))if(catalog[id])a.ranks[catalog[id].storage]=Math.max(1,a.ranks[catalog[id].storage]||0);
}
function entryHint(a,id){
 const e=entryTechniques.find(x=>x.id===id);
 if(!e||rank(a,id))return '';
 const spell=Object.hasOwn(fundamentals,e.source);
 const what=spell?'usos efetivos de '+D.spells[e.source].name:'acertos com '+entrySources[e.source][0];
 const master=e.master?' · ou conclua o primeiro pedido de '+(globalThis.AldeiaDados?.npcs?.[e.master]?.name||e.master.slice(4).replace(/^./,c=>c.toUpperCase())):'';
 return 'Aprende sem ponto · '+entryProgress(a,e)+'/'+e.need+' '+what+master;
}
const divineRank=(a,id)=>prepared.has(id)?1+Number(practice(a,id)>=10)+Number(practice(a,id)>=25):1;
function allyOpening(a,q){
 if(!q?.ally||q.opened||q.run!==a.run||q.floor!==a.floor)return;
 q.opened=true;
 const pair=a.grimPair,kit=kits.get(q.ally);
 if(!kit||pair?.key===q.ally&&!pair.used&&pair.run===a.run&&pair.floor===a.floor&&
    pair.until>a.clock&&(pair.id===kit.start||pair.id===kit.previous?.start))return;
 a.grimPair={key:q.ally,id:q.id,rank:q.rank,run:q.run,floor:q.floor,until:a.clock+4};
}
function credit(a,q){
 if(q?.ally)return allyOpening(a,q);
 if(!q||q.ally||q.credited||!threshold(q.id,2))return;
 if(q.serial){
   const t=a.rites;
   const copies=[...(a.grimCasts||[]),...Object.values(t?.buffs||{}),...Object.values(t?.summons||{}),...(t?.zones||[]),a.grimWard].filter(other=>other?.serial===q.serial);
   if(copies.some(other=>other.credited)){q.credited=true;return}
   for(const other of copies)other.credited=true;
 }
 q.credited=true;
 // A barreira e a bênção da mesma suprema são cópias independentes após salvar.
 if(q.castNo)for(const pending of [a.grimWard,a.grimVow,a.grimRescueUse]){
   if(pending?.castNo===q.castNo)pending.credited=true;
 }
 const total=practice(a,q.id);
 if(total<threshold(q.id,2))(a.grimPractice??={})[q.id]=total+1;
}
const combo=(globalThis.GrimorioDuplas||require('./grimorio-duplas.js')).create(catalog,credit,perHit);
const rites=(globalThis.EscolasRitos||require('./escolas-ritos.js')).create({catalog,rank,credit,combo,summons:book.summons,familiars:book.familiars,D});
function absorb(a,shield){
 if(!a.grimWard||!shield)return;
 if(a.grimWard.id==='C23'&&a.grimWard.duo){combo.ward(a);delete a.grimWard.duo;}
 credit(a,a.grimWard);
 if(a.barrier<=(a.spellBarrier?.points||0))delete a.grimWard;
}
function check(a,d){
 const tree=bySchool[d.school],current=rank(a,d.id),need=tree.needs[d.id];
 if(current>=d.maxRank)return 'Patente máxima.';
 const needed=threshold(d.id,current);
 if(practice(a,d.id)<needed)return 'Prática insuficiente · '+practice(a,d.id)+'/'+needed+' usos.';
 if(!(a.points>0))return 'Pontos insuficientes.';
 if(!current){
   if(spent(a,tree)<tree.gates[d.row])return 'Invista mais pontos nesta árvore.';
   if(!tree.legacy&&d.ultimate&&familySpent(a,d.k)<13)return 'Invista 13 pontos em '+(d.k?'magia.':'combate corpo a corpo.');
   if(tree.legacy&&(d.i===20&&!rank(a,key(d.k,10))||d.i===24&&!rank(a,key(d.k,20)))||
      need.length&&!need.some(id=>rank(a,id)))return 'Pré-requisito pendente.';
 }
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
function specialty(a,key,preview=false){
 const id=a.specializations?.[key];
 return id&&specialties[key]?.some(o=>o.id===id)&&(preview||spent(a,bySchool[key])>=15)?id:null;
}
function choiceBlock(s,kind,key,id){
 const a=s.adv,options=kind==='spec'?specialties:kind==='evo'?evolutions:kind==='base'?fundamentals:null;
 if(!options||!Object.hasOwn(options,key)||id!=='none'&&!options[key].some(o=>o.id===id))return 'Escolha inválida.';
 if(a.dead||a.festivalMatch)return 'Escolha indisponível agora.';
 if(kind==='spec'&&spent(a,bySchool[key])<15)return 'Invista 15 pontos nesta árvore.';
 if(kind==='base'&&(fundamental(a,key).rank!==3||!a.grimoire.includes(key)))return 'Requer patente III.';
 if(kind==='evo'&&rank(a,key)!==3)return 'Requer patente III.';
 if(s.scene==='cave'){
   const f=a.visited?.[a.run+'-'+a.floor];
   if(a.pendingSpell||a.chargingSkill||a.grimCasts?.length||a.grimReady>a.clock||a.rites?.summons?.hero?.until>a.clock||
     f?.shots?.length||f?.enemies?.some(e=>e.hp>0&&!e.sealed&&(e.pending||Math.hypot((s.x-e.x)*globalThis.PisoCaverna.width,(s.y-e.y)*globalThis.PisoCaverna.height)<384)))
     return 'Escolha fora de combate, longe de criaturas e sem invocação ativa.';
 }
 return '';
}
function choose(s,kind,key,id){
 const reason=choiceBlock(s,kind,key,id);
 if(reason)return reason;
 const field=kind==='spec'?'specializations':'evolutions',map=s.adv[field]??={};
 if(id==='none'){delete map[key];return 'Escolha removida.'}
 map[key]=id;
 return (kind==='spec'?specialties:kind==='base'?fundamentals:evolutions)[key].find(o=>o.id===id).name+' · ativada';
}
function slotBlock(a,action){
 const d=actions[action];
 if(!d||!rank(a,d.id))return 'Treine esta habilidade primeiro.';
 return d.ultimate&&a.slots.some(k=>k!==action&&actions[k]?.ultimate)?'Retire a outra suprema primeiro.':'';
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
   return sum+(!d.fx&&(school==null||d.school===school)?kitRank(level,i):0);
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
const coefficients={L4:.61,N3:.28,M11:.24,M18:.58,M21:.44,D10:.68,D24:.72,O18:.58,O20:.8,O21:.7,C18:.7,C21:.78,C20:.73};
// A chuva divide a potência entre as quedas. Bombas têm dano em área mesmo sem um alvo central.
function perHit(d,p){
 const scale=({M21:1,D10:.39,D05:.72,D06:.79,D08:.78,O20:.62,O21:.62,O03:.8,O18:.72})[d.id]||
   ({conjuration:1.42,necromancy:1.22})[d.school]||1;
 return p.power*(coefficients[d.id]||1)*(p.factor==null?scale:1);
}
const restore=new Set(['S05','S13','M15','S16','S18']);
const shield=new Set(['C03','C23','C24','M06','S10','O01','O10','O16','S24','O24']);
const reference=(d,r,level=1,willpower=0,choices)=>profile({level,adv:{ranks:{},attributes:{willpower}}},d,r,{
 usable:()=>false,reinforced:()=>1,strike:()=>({damage:0}),modifier:()=>0,powerMana:()=>d.mana
},null,choices);
function profile(s,d,r,api,ally=null,choices=null,baseOnly=false){
 if(choices)s={...s,adv:{...s.adv,specializations:choices.specializations,evolutions:choices.evolutions}};
 r=Math.min(r,d.maxRank);
 const a=s.adv,k=d.k,id=d.id,up=r>=2,level=s.level;
 if(ally){
   // A técnica equivalente do herói define o teto, incluindo a sequência inteira.
   const p=profile(s,d,r,api,null,null,true);
   const learned=rank(a,id);
   const hero=learned&&learned<r?profile(s,d,learned,api,null,null,true):p;
   const factor=companionFactor(s,ally,api,d.school);
   const power=hero.power*factor*hero.count/p.count;
   const heal=Math.floor(hero.heal*factor);
   return {...p,power,heal,repair:Math.floor(hero.repair*factor),factor,weapon:ally.gear.id,mana:0,energy:0};
 }
 const weapon=api.usable(a,a.right)?a.right:'';
 const w=D.weapons[weapon],staff=/^weapon_(wand|staff)_/.test(weapon);
 const primary=['strength','dexterity','intelligence','constitution','intelligence'][k];
 const family=weapon.split('_')[1];
 const usesWeapon=k===0&&d.damage&&!['staff','wand','bow','crossbow'].includes(family)||k===1&&family==='bow'||k===2&&staff;
 const weights=(usesWeapon&&paths.affinity(weapon))||{[primary]:1};
 const [attribute,secondaryAttribute]=Object.keys(weights);
 const stat=paths.weighted(a,weights);
 const affinity=weapon==='weapon_wand_fire'&&elements[id]==='fire'||weapon==='weapon_wand_frost'&&elements[id]==='ice';
 const tool=(w?api.weaponDamage(weapon):0)*api.reinforced(a,weapon)*(affinity?1.25:1);
 const imbued=d.school==='conjuration'&&specialty(a,'conjuration',!!choices)==='blade'&&['sword','dagger','axe','spear','hammer','mace','flail'].includes(family);
 const bonus=imbued?tool*.55:k<2?api.strike(s).damage*.46:k===2&&staff?tool*.58:k===4&&weapon.includes('hammer')?tool*.52:0;
 const base=(8+level*.23+stat*.48+bonus)*[1,1.14,1.29,1.46,1.66,1.9,2.22][d.tier]*[0,1,1.25,1.52][r];
 const raw=id==='M24'?[0,26,34,43][r]+(level*.18+stat*.34+bonus*.67)*[0,1,1.1,1.22][r]:base;
 // Armas de entrada convertem menos do poder de níveis altos. Reforços recuperam a diferença.
 const starter=!weapon||k===2&&!staff||/_(basic|apprentice|wood|copper|iron|simple)$/.test(weapon);
 const reforco=weapon?Math.round(100*(api.reinforced(a,weapon)-1)):0;
 const mastery=starter?1-Math.min(1,Math.max(0,(level-12)/40))*Math.max(0,30-2*reforco)/100:1;
 const resonanceBonus=resonance(a,weapon,d,api);
 const power=Math.max(1,Math.round(raw*(1+resonanceBonus)*(['M10','M18'].includes(id)?1+.05*rank(a,'M09'):1)*(k===1&&d.damage?1.22:1)*(k<=2?mastery:1)*(k===2?1+api.modifier(s,'MagicDamagePercent'):1)));
 const ward=id==='M06'&&r===1 ? .80 : 1;
 const support=shield.has(id)||restore.has(id)||id==='S21'||id==='A5';
 const maxLife=api.limits&&support?api.limits(s).hp:100+5*(a.attributes?.constitution||0);
 const vitality=support?Math.min(24,Math.max(0,maxLife-100)*.04+Math.min(75,a.attributes?.willpower||0)*.12):0;
 const healingStat=a.attributes?.[primary]||0;
 const heal=Math.round(([0,22,30,41][r]+level*.18+healingStat*.27+vitality)*(1+.075*d.tier)*ward);
 const area=areaProfile(d,r,a);
 const count=({L4:up?3:2,N3:up?5:4,A5:up?3:2,E1:r===3?2:1,M20:r===3?3:1,C20:up?3:2,D10:up?20:14,M18:up?5:3,M21:up?5:3,M24:[0,8,14,20][r],S21:up?4:3,O20:up?5:3,M11:6,D24:3,O21:3,O18:3,C18:2,C21:2})[id]||1;
 const duration=id==='A5'?(up?6:4):id==='N3'?count-1:id==='M24'?[0,4,6,8][r]:id==='M11'?5:count>1?Math.min(2.4,.38*(count-1)):0;
 const magic=k===2;
 const mana=magic?Math.max(1,api.powerMana(s,d.action,d,rank(a,'M02')||0)):0;
 const vow=id==='C24'||id==='O24'?[0,18,24,32][r]:0;
 const baseSeconds=id==='S24'?[0,10,13,16][r]:vow?(id==='C24'?8:10)+2*(r-1):
   id==='S06'||id==='S11'?(r===3?7:up?5:3):id==='S16'?(r===3?8:up?6:4):0;
 const seconds=baseSeconds*(api.buffDuration?.(a)??1);
 const repair=Math.round((heal-Math.round(vitality*(1+.075*d.tier)*ward))*(id==='O01'?1.5:1)*(1+.1*rank(a,'O09')));
 const cost=d.energy-(k===4?rank(a,'O07'):0)-(k===3&&s.village?.party?.length?rank(a,'S22'):0);
 const energy=Math.max(0,Math.round(cost*(k<2?(api.staminaCost?.(a)??1):1)));
 const p={weights,secondaryAttribute,gripReason:gripBlock(a,d,api.usable),resonanceBonus,rank:r,power,mastery:k<=2?mastery:1,heal,repair,vow,seconds,...area,count,duration,attribute,weapon,bonus,energy,mana,cd:id==='M16'?[0,7,5,4][r]:d.cd};
 if(!baseOnly){
   paths.adjust(s,d,p,specialty(a,d.school,!!choices),api);
   evo.apply(s,d,p);
   if(api.powerCooldown)p.cd=api.powerCooldown(s,p.cd);
   if(api.skillEnergy)p.energy=api.skillEnergy(s,d,p.energy);
 }
 return p;
}
function block(s,d,api){
 const a=s.adv,id=d.id;
 if(!rank(a,id)||a.dead)return 'Talento não aprendido.';
 if(s.scene==='cave'&&rites.canRepeat(a,id)&&a.grimReady<=a.clock&&!a.pendingSpell&&!(a.rootUntil>a.clock)&&!(a.silenceUntil>a.clock))return '';
 const mismatch=gripBlock(a,d,api.usable);if(mismatch)return mismatch;
 const reason=rites.block(a,d);if(reason)return reason;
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
const forward={P1:'line',L2:'fan',E1:'fan',D05:'fan',D08:'line',D20:'fan',D21:'line',M08:'fan'};
const forwardRange=238;
const halfWidth=(id,distance,p)=>id==='P1'?(p?.rank===3&&distance>42?distance*.43:13):
 id==='E1'||id==='L2'?distance*(p?.rank>=2?1.2:.7)+8:id==='D20'&&p?.rank===3?forwardRange:forward[id]==='line'?(id==='D21'&&p?.rank>1?26:18):
 ['D20','D05'].includes(id)&&p?.rank>1?distance*(p.rank===3?1.35:.85)+12:
 (distance*.53+12)*(id==='M08'?1+(p?.areaBonus||0)/100:1);
function insideForward(q,e,api){
 const dx=(q.x-q.from.x)*api.w,dy=(q.y-q.from.y)*api.h,len=Math.hypot(dx,dy)||1;
 const x=(e.x-q.from.x)*api.w,y=(e.y-q.from.y)*api.h,u=(x*dx+y*dy)/len;
 return u>0&&u<(['L2','P1','E1'].includes(q.id)?q.p.radius:forwardRange)&&Math.abs(x*dy-y*dx)/len<halfWidth(q.id,u,q.p);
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
 if(ally&&(!r||rites.block(a,d,ally.key)))return '';
 if(!ally){const reason=block(s,d,api);if(reason)return reason;}
 const cursor=!ally&&s.scene==='cave'&&!self.has(id)&&aiming.get(s);
 const pick=cursor?.d===d?cursor.point:null;
 if(!ally&&rites.canRepeat(a,id))return rites.repeat(s,d,api,pick);
 if(pick&&(!(pick.x>=0&&pick.x<=1&&pick.y>=0&&pick.y<=1)||api.distance(s,pick)>aimRange(d)+1e-6||!api.sight(s,s,pick)))return 'Mira fora do alcance ou obstruída.';
 const p=profile(s,d,r,api,ally),axis=api.direction(s);
 const startPoint={x:origin.x,y:origin.y};
 const advanceTarget=!ally&&!pick&&s.scene==='cave'&&['C01','C11','C16'].includes(id)?api.aim(s,aimRange(d)):null;
 const departure=id==='M16'||id==='S11'||id==='D11'?startPoint:null;
 const ammo=!ally&&d.k===1&&d.damage?api.arrow(s):null;
 const item=!ally&&supplies[id]&&api.chargeItem(s,supplies[id]);
 if(!ally){
   if(ammo)api.spendArrows(s,ammo,1);
   if(item&&--s.bag[item]===0)delete s.bag[item];
   a.cooldowns[d.action]=a.clock+p.cd;
   a.grimReady=a.clock+.48;
   s.energy-=p.energy;s.mana-=p.mana;
   if(s.scene==='cave'){
     const step=steps[id]*(r>=2&&['C01','C16','D11'].includes(id)?1.2:1);
     if(step){
       const mark=pick||advanceTarget;
       const distance=step>0&&mark?.id?Math.min(step,Math.max(0,api.distance(s,mark)-14)):Math.abs(step);
       api.dodgeOnFloor(s,{x:axis.x*Math.sign(step),y:axis.y*Math.sign(step)},distance);
     }
   }
 }
 const here=s.scene==='cave',target=here&&!self.has(id)?(foe||pick||(advanceTarget?.id&&advanceTarget)||api.aim(s,aimRange(d))):null;
 const aim=target||origin;
 const q={id,...(departure?{departure}:{}),from:{x:origin.x,y:origin.y},x:aim.x,y:aim.y,start:a.clock,run:a.run,floor:a.floor,
   ally:ally?.key||'',rank:r,ammo,step:0,p,target:target?.id||null,impacts:{}};
 if(!ally)api.effect(s,'grim',s,aim,{art:d.action,rank:r,evolution:p.evolution,areaBonus:p.areaBonus,radius:p.radius,...(departure?{departure}:{})});
 else api.visual(s,'grim',origin,aim,{art:d.action,ally:ally.key,rank:r,areaBonus:p.areaBonus,radius:p.radius});
 combo.cast(s,q,api);
 if(here){if(!ally)q.serial=a.riteSerial=(a.riteSerial||0)+1;rites.cast(s,q,api);if(!ally){paths.cast(s,q,api);evo.cast(s,q,api,rites)}}
 const hp=s.hp,durability=a.durability[a.right],dot=a.dot;
 if(restore.has(id))api.healPlayer(s,p.heal*(a.linkUntil>a.clock?1.35:1),ally?'ally':'self');
 if(id==='M15'&&p.spec==='priest'&&here&&api.healingReceived(s,p.heal,'self')>0){
   const excess=hp+api.healingReceived(s,p.heal*(a.linkUntil>a.clock?1.35:1),'self')-api.limits(s).hp;
   if(excess>=2){const before=a.barrier;api.grantBlessing(a,Math.floor(Math.min(excess*.5,api.limits(s).hp*.15)));if(a.barrier>before)a.grimWard={id,serial:q.serial,rank:r}}
 }
 if(!ally&&['C24','O24','S24'].includes(id)&&here){
   q.castNo=a.grimCastNo=(a.grimCastNo||0)+1;
   const token={id,rank:r,castNo:q.castNo};
   if(id==='S24')a.grimRescueUse=token;
   else a.grimVow=token;
 }
 if(shield.has(id)&&(id!=='O24'||here)){
   const before=a.barrier;
   api.grantBlessing(a,p.heal);
   if(a.barrier>before&&!ally)a.grimWard={id,serial:q.serial,rank:r,start:a.clock,castNo:q.castNo,...(id==='C23'&&q.duo?{duo:true}:{})};
 }
 switch(id){
 case 'S01':case 'S15':
   a.revealUntil=a.clock+[0,9,14,20][r]+(p.revealSeconds||0);
   if(r===3&&id==='S01')a.threatUntil=a.revealUntil;
   if(id==='S15'){
     a.beaconUntil=a.revealUntil;a.beaconRank=r;
     a.retreatUntil=Math.max(a.retreatUntil||0,a.revealUntil);
   }
   {
     const floor=a.visited?.[a.run+'-'+a.floor];
     if(floor?.trap||floor?.sites?.some(site=>api.distance(s,site)<576&&api.sight(s,s,site)))credit(a,q);
   }
   break;
 case 'S05':case 'S13':{
   if(id==='S13')a.antidoteUntil=a.clock+[0,4,6,8][r];
   if(a.dot){
     const active=[a.dot,...(a.dot.other||[])].filter(dot=>!(id==='S05'?/bleed/:/poison|toxic/).test(dot.status));
     a.dot=active.shift()||null;if(a.dot)a.dot.other=active;
   }break;
 }
 case 'S06':case 'S11':a.retreatArt=id;a.retreatUntil=a.clock+p.seconds;a.grace=Math.max(a.grace,a.clock+.6);break;
 case 'S10':a.camp={floor:a.floor,x:s.x,y:s.y,end:a.clock+[0,15,24,33][r],relief:.3};break;
 case 'M16':if(ally)a.grace=Math.max(a.grace,a.clock+.5);break;
 case 'S16':a.linkUntil=a.clock+p.seconds;break;
 case 'S18':if(r===3)a.rootUntil=0;if(!ally)a.grimBreath=a.run;s.energy=Math.min(api.limits(s).energy,s.energy+p.heal);a.chillUntil=0;break;
 case 'S24':a.dot=null;a.grimRescue=a.run;a.rescueUntil=a.clock+p.seconds;a.retreatUntil=a.rescueUntil;break;
 case 'C24':a.vowUntil=a.clock+p.seconds;a.vowBonus=p.vow;break;
 case 'C18':a.cooldowns.weapon=a.clock;break;
 case 'C11':a.guard=a.clock+(up?.9:.75);break;
 case 'O01':case 'O06':case 'O10':
   if(a.right&&Number.isFinite(a.durability[a.right]))a.durability[a.right]=Math.min(api.durabilityMax(a,a.right),a.durability[a.right]+p.repair);break;
 case 'O05':if(s.scene==='farm')for(const b of s.village.plots.filter(b=>b.tilled&&!b.watered).slice(0,[0,3,5,8][r])){b.watered=true;credit(a,q)};break;
 case 'O15':a.efficiencyUntil=a.clock+[0,30,45,60][r]+(p.workSeconds||0);a.efficiency=[0,.15,.25,.35][r]+(p.workBonus||0);a.grimWork={id,rank:r,ally:q.ally};break;
 case 'O24':a.grimForgeDay=s.day;if(!here){a.forge='quality';a.grimFinish=r;}else {a.vowUntil=a.clock+p.seconds;a.vowBonus=p.vow;}break;
 }
 if(r===3&&id==='M15'&&/burn|poison|toxic/.test(a.dot?.status||''))a.dot=null;
 if(here&&!ally&&p.spec==='smith'&&a.durability[a.right]>durability){
   a.rites.temper=a.rites.forgedUntil=a.clock+8;
   api.healPlayer(s,Math.ceil(api.limits(s).hp*.05),'forge');
 }
 if(s.hp>hp||a.durability[a.right]>durability||dot&&dot!==a.dot)credit(a,q);
 if(a.grimWard?.id===id&&!ally&&q.credited)a.grimWard.credited=true;
 if(here){
   if(['M16','S06','S11'].includes(id)&&api.foes(s).some(e=>api.distance(e,startPoint)<=160&&api.sight(s,startPoint,e))&&
     (id==='S06'||api.distance(s,startPoint)>1))credit(a,q);
   (a.grimCasts??=[]).push(q);
   if(ally&&(book.summons.has(id)||shield.has(id)||['A1','A2','A3','A4','L1','N6','S06','S11','M16','S15','S01'].includes(id)))allyOpening(a,q);
 }
 return (ally?kits.get(ally.key).name+' · ':'')+d.name;
}
// A intenção não gasta recursos. No impacto assist revalida alvo, custos e urgências.
function allyIntent(s,m,e,api,delay){
 const kit=kits.get(m.key);
 if(!kit)return 'light';
 const tactics=globalThis.EscolasAliados||require('./escolas-aliados.js');
 const pick=tactics.choose(s,m,e,api,kit,unlocked(s,m.key),catalog);
 if(pick?.reason==='Socorro')return 'skill';
 if(e.hp<=basicPower(s,m,api)*.6)return 'light';
 const open=Math.max(e.weakUntil||0,e.coreExposed||0,e.recoverUntil||0,e.postureStun||0);
 if(!e.pending&&open>s.adv.clock+.001)return open>=s.adv.clock+delay?'heavy':'light';
 if(pick)return 'skill';
 // Um leve conectado abre uma continuação curta contra o mesmo alvo.
 // Um atirador fora do alcance imediato pode aproveitar o golpe
 // dirigido ao herói. Não presumir segurança em áreas múltiplas.
 const far=/^weapon_(bow|staff|wand|crossbow)_/.test(m.gear.id)&&
   e.pending&&!e.pending.areas&&Number.isFinite(e.pending.x)&&Number.isFinite(e.pending.y)&&
   api.distance(m,e)>50&&api.distance(m,e.pending)>Math.max(50,e.pending.radiusPx||0);
 if((!e.pending||far)&&m.quickTarget===e.id&&m.quickUntil>s.adv.clock&&
    s.hp>api.limits(s).hp*.35)return 'heavy';
 return 'light';
}
function assist(s,m,e,api){
 const tactics=globalThis.EscolasAliados||require('./escolas-aliados.js');
 return tactics.assist(s,m,e,api,kits.get(m.key),unlocked(s,m.key),catalog,cast);
}
// Primeiro pulso no centro, os demais cobrem o círculo sem depender do FPS.
function scatter(i){return i===0?0:i%4===0?.24:Math.sqrt((i*7%13+.7)/14)}
// Fração da preparação em que a corda solta. O resto é tempo de voo.
const bowRelease=.55;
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
   if(stat==='mana'){
     value=Math.min(value,Math.floor(p.mana*.75)-(q.refunded||0));
     if(value<=0)return;
     q.refunded=(q.refunded||0)+value;
   }
   s[stat]=Math.min(api.limits(s)[stat],before+value*(stat==='mana'?api.recoveryFactor(a):1));
   if(s[stat]>before)api.passive(s,code);
 }
 const units=api.foes(s).filter(e=>api.sight(s,q.from,e));
 const {x,y,radius}=pulsePoint(id,p,index,q,api.w,api.h);
 const point={x,y},dist=api.distance,spread=showers.has(id);
 if(spread&&!api.sight(s,q,point))return;
 if(q.rank===3&&((id==='D10'&&index>=p.count-4)||(id==='O20'&&index===p.count-1))){
   const candidates=units.filter(o=>dist(q,o)<=p.radius&&api.sight(s,q,o)&&!q.focused?.includes(o.id));
   if(id==='O20')candidates.sort((a,b)=>(b.posture||0)-(a.posture||0));
   const target=candidates[0];
   if(target){point.x=target.x;point.y=target.y;(q.focused??=[]).push(target.id)}
 }
 const focus=units.find(e=>e.id===q.target);
 if(focus&&['D24','M21','D18'].includes(id)&&dist(q.from,focus)<256)Object.assign(point,{x:focus.x,y:focus.y});
 const shape=id==='M08'?insideForward:id==='M23'&&p.areaBonus?insideWall:null;
 if(!q.ally&&d.damage&&index===0)api.breakByPower(s,q.from,point,d.radius||spread?radius:0,false,shape?e=>shape(q,e,api):null,elements[id]==='fire');
 let victims=units.filter(e=>dist(point,e)<=radius+.0001&&(id!=='M23'||!p.areaBonus||insideWall(q,e,api))&&api.sight(s,point,e)).sort((l,r)=>dist(l,point)-dist(r,point));
 if(id==='O18'&&q.rank===3&&index===p.count-1)victims=units.filter(e=>insideForward(q,e,api)&&dist(e,q.from)<=dist(point,q.from)+p.radius);
 if(['L3','N1','N2','N3','N5','C01','C11','C16','C18','D01','D03','D06','D11','D13','D16','D18','D24','M01','M03','M21','S08','O08'].includes(id))victims=victims.slice(0,1);
 if(book.summons.has(id)||['A1','A2','A3','A4','A5','L1','N6','N7'].includes(id))victims=[];
 if(id==='L4')victims=units.filter(e=>dist(q.from,e)<=100).sort((l,r)=>(q.impacts[l.id]||0)-(q.impacts[r.id]||0)||dist(l,point)-dist(r,point)).slice(0,1);
 if(id==='N1'&&victims.length&&dist(q.from,victims[0])>(up?60:40))victims=[];
 if(q.rank===3&&['M21','D24'].includes(id)&&!focus&&!victims.length)victims=units.filter(e=>dist(e,q.from)<218).slice(0,1);
 const spark=id==='M01'&&up&&victims[0];
 if(spark){
   point.x=spark.x;point.y=spark.y;
   const nearby=units.filter(e=>e!==spark&&dist(spark,e)<=radius&&api.sight(s,spark,e));
   victims.push(...nearby.sort((a,b)=>dist(spark,a)-dist(spark,b)).slice(0,2));
 }
 if(forward[id]){
   victims=units.filter(e=>insideForward(q,e,api)).sort((l,r)=>dist(q.from,l)-dist(q.from,r)).slice(0,id==='D08'?2+q.rank:id==='D20'?5:d.newSkill?8:3);
 }
 if(id==='M10'||id==='O23'||id==='D16'){
   let prev=point;victims=[];
   const jumps=id==='M10'?(up?5:4):up?4:3;
   for(let j=0;j<jumps+(id==='M10'&&q.rank===3&&victims.some(e=>e.wetUntil>a.clock)?1:0);j++){
     const near=units.filter(e=>!victims.includes(e)&&dist(e,prev)<(e.wetUntil>a.clock?125:86)&&api.sight(s,prev,e)).sort((x,y)=>(id==='D16'&&q.rank===3&&j===jumps-1?Number(y.markedUntil>a.clock)-Number(x.markedUntil>a.clock):0)||dist(prev,x)-dist(prev,y))[0];
     if(!near)break;victims.push(near);prev=near;
   }
 }
 if(q.rank===3)rites.finish(s,q,api,index,units,point,victims);
 if(id==='S21'||id==='A5')rites.areaHeal(s,q,api,index);
 const bound=['S08','O08'].includes(id)?victims[0]:null;
 api.visual(s,'grimPulse',q.from,bound||point,{...(q.departure?{departure:q.departure}:{}),art:d.action,code:id,evolution:p.evolution,areaBonus:p.areaBonus,radius,chained:id==='M10'&&victims.length>0,ally:q.ally,rank:q.rank,step:index});
 const solar=combo.trigger(s,q,api,index,point,units,victims);
 let last=q.from;
 for(const e of victims){
   if(e.hp<=0)continue;
   const link=linkBonus(s,q);
   if(!q.ally)evo.contact(s,q,api,rites,e,index,units,point);
   const wet=e.wetUntil>a.clock,oil=e.pitchUntil>a.clock;
   const discharge=e.conductorUntil>a.clock&&elements[id]==='lightning';
   if(discharge){
     e.conductorUntil=0;
     if(e.arc){
       e.arc=false;
       const next=units.find(o=>o!==e&&dist(e,o)<80&&api.sight(s,e,o));
       if(next)rites.damage(s,api,q,next,p.power*.3,null,e);
     }
   }
   const reaction=discharge||wet&&['M10','M18','M03','M08','O23'].includes(id)||oil&&['M01','M05','M24','O03'].includes(id);
   const specialtyBonus=q.ally?1:paths.contact(s,q,api,rites,e,units,point,reaction);
   rites.contact(s,q,api,e,index,units,point);
   if(p.spec==='storm'&&wet&&['M10','M18'].includes(id)&&!q.storm){q.storm=true;refund(id,'mana',2)}
   const control=['M03','M08','M13','M23','S08','S20','O08','O11','D13'].includes(id);
   if(id==='M24'&&index===0&&!e.boss)e.distracted=a.clock+.85;
   if(['D01','P1','N3','E1'].includes(id)||id==='N2'&&e.distracted>a.clock)combo.prep(a,q,e);
   if(id==='D06'&&q.rank===3&&!(e.fever?.until>a.clock))e.fever={x:e.x,y:e.y,until:a.clock+4,bleedOnly:true};
   if(id==='D01'||id==='D18'){e.transferMark=id==='D01'&&q.rank===3;e.markedRank=q.rank;e.markedUntil=a.clock+8+rank(a,'D12');}
   if(id==='O05'||id==='M03'||id==='M08')e.wetUntil=a.clock+(id==='O05'?3+q.rank:4)+rank(a,'M14');
   if(id==='O13'){e.conductorUntil=a.clock+[0,8,10,13][q.rank];e.arc=q.rank===3}
   if(id==='O11')e.pitchUntil=a.clock+[0,6,8,10][q.rank];
   if(id==='S01'||id==='S15')api.reveal(s,e);
   if(id==='C08'){e.provokedUntil=a.clock+q.rank+1;e.provokedRank=q.rank}
   if(control||['S03','D15','S23'].includes(id)){
     if(!api.resistStatus(s,e)){
       e.slow=a.clock+q.rank+1;
       if(!d.damage)credit(a,q);
       if(!e.boss&&['S03','D15','S08','O08'].includes(id))e.distracted=a.clock+q.rank;
     }
   }
   if(['C05','C13','S23','C21','M20'].includes(id)&&!D.massive(e)){
     const factor=(['M20','C21'].includes(id)?-1:1)*Math.min(.65,22/Math.max(1,dist(e,q.from)));
     const ref=id==='M20'?q:q.from;
     const beforePull=dist(e,ref);
     api.moveOnFloor(s,e,e.x+(e.x-ref.x)*factor,e.y+(e.y-ref.y)*factor);
     if(id==='M20'&&dist(e,ref)<beforePull)combo.prep(a,q,e);
   }
   if(!d.damage||id==='E1'&&index>0||id==='M20'&&index>0){
     if(['C08','D01','S01','S15','O05','O11','O13'].includes(id))credit(a,q);
     continue;
   }
   const repeat=q.impacts[e.id]||0;q.impacts[e.id]=repeat+1;
   const attenuation=spread&&repeat?Math.max(.2,(id==='M24'?.76:.60)**repeat):1;
   const bonus=link*(reaction?1.32:1)*(a.vowUntil>a.clock?1+(a.vowBonus||18)/100:1);
   const crowd=!q.ally&&victims.indexOf(e)>=3?({crafting:.55,heavy:.72})[d.school]||1:1;
   const raw=specialtyBonus*crowd*perHit(d,p)*(id==='M05'&&q.rank===3?.82:1)*attenuation*bonus*(spark&&spark!==e ? .4 : 1);
   if(reaction){
     if(oil&&['M01','M05','M24','O03'].includes(id))e.pitchUntil=0;
     if(!q.ally&&rank(a,'M19')&&!(q.reacted||=[]).includes(e.id)){
       q.reacted.push(e.id);refund('M19','mana',rank(a,'M19'));
     }
   }
   if(['C10','C15','C16','M24','O18'].includes(id))api.hitPosture(a,e,Math.round(raw*.65*(a.clock-(a.rites?.still??a.clock)>=1?1+.08*rank(a,'PP1'):1)));

   if(id==='M10'||id==='O23')api.visual(s,'grimPulse',last,e,{art:d.action,code:'chain',...(q.ally?{chainAlly:q.ally}:{}),wet:!!wet,radius:10,...(id==='M10'?{rank:q.rank,step:victims.indexOf(e)}:{})});
   if(id==='D16'&&last!==q.from)api.visual(s,'grimPulse',last,e,{art:d.action,code:'ricochet',step:victims.indexOf(e),rank:q.rank});
   last=e;
   const status=id==='D06'||id==='C06'&&q.rank===3&&dist(e,point)<20?'bleed':id==='M11'||id==='N3'?'poison':elements[id]==='fire'?'burn':null;
   const beforeHp=e.hp;
   api.hit(s,e,raw,status,d.k===2,d.action,q.from,0,q.ammo,!q.ally,0,q.ally?false:null,'',null,false,solar!=null&&solar===e.id);
   if(id==='D06'&&up&&e.periodic?.status_bleed)e.periodic.status_bleed.remaining++;
   if(e.hp<beforeHp){
     rites.onDamage(s,q,api,e);
     credit(a,q);
     if(!q.ally&&a.vowUntil>a.clock)credit(a,a.grimVow);
   }
   if(link>1&&index===0)api.visual(s,'grimPulse',q.from,e,{code:'link',radius:18});
 }
 if(!q.ally&&victims.length&&d.damage&&d.k===1&&rank(a,'D19')&&!q.vigorBack){refund('D19','energy',rank(a,'D19'));q.vigorBack=true;}
 if(!q.ally&&victims.length>=3&&d.k===2&&rank(a,'M22')&&!q.manaBack){refund('M22','mana',rank(a,'M22')*3);q.manaBack=true;}
}
function advance(s,api){
 combo.prune(s.adv);rites.tick(s,api);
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
const grim={spent,entryTechniques,entryProgress,teach,learnEntries,trainWeapon,masterEntry,freeRanks,restoreEntries,entryHint,bowRelease,resonance,weaponGrip,grip,gripLabels,gripBlock,fundamental,specialties,evolutions,specialty,choiceBlock,choose,affinity:paths.affinity,weighted:paths.weighted,describe:book.describe,rites,schools,familySpent,duos:combo.duos,ready:combo.ready,pruneDuos:combo.prune,practice,threshold,divineRank,credit,absorb,willSpells,willBonus,windMs,pulseDelay,pulsePoint,withAim,aimRange,steps,forward,forwardRange,halfWidth,kitRank,allyRank,allyIntent,basicPower,areas,showers,firstImpactRadius,perHit,reference,restore,shield,supplies,self,aliases,linkBonus,scatter,data,catalog,actions,kits,points,rank,check,buy,slotBlock,allyLevel,unlocked,reward,profile,block,cast,assist,advance};
globalThis.Grimorio=grim;if(typeof module!=='undefined')module.exports=grim;
})();
