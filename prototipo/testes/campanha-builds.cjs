'use strict';
// Comparação de campanhas por ações de domínio. Nenhuma leitura do nível para escolher encontros.
const A=require('../aventura'),V=require('../aldeia'),E=require('../estado'),G=require('../grimorio'),P=require('../piso-caverna');
const [job,seed,mode='loja',route='trilha']=process.argv.slice(2);
const s=E.novo(),a=s.adv,v=s.village;
a.world=Number(seed);
const [attr,base,better]={
 C:['strength','weapon_sword_iron','weapon_sword_steel'],
 D:['dexterity','weapon_bow_basic','weapon_bow_steel'],
 M:['intelligence','weapon_staff_apprentice','weapon_staff_oak']
}[job];
const act=k=>A.act(s,'av:'+k),shop=k=>V.act(s,'v:market:'+k);
const ammo=()=>s.bag.item_ammo_arrow_wood||0;
const f=()=>a.visited[a.run+'-'+a.floor];
const dist=(p,q)=>Math.hypot((p.x-q.x)*3072,(p.y-q.y)*2048);
const potion='item_consumable_potion_hp_small',pack=require('../mochila');
const medium='item_consumable_potion_hp_medium',classic=process.argv[6]==='pequenas';
const parry=process.argv.includes('aparar');
const profile=process.argv.slice(6).find(x=>['humano','lento'].includes(x));
const human=!!profile;
const preferDodge=process.argv.includes('esquivar');
const weave=human&&job==='M'&&process.argv.includes('intercalar');
const healThreshold=human&&process.argv.includes('curar-cedo') ? .85:human&&process.argv.includes('curar') ? .65:0;
const reaction=human&&require('./reacao-combate.cjs')(Number(seed),profile==='lento',preferDodge);
const smith=process.argv.includes('forjar')?require('../equipamento-jogo'):null;
let sleepsLeft=0;
const armor='item_shop_armor_leather';
const data={job,seed,mode,route,potions:0,rests:0,repairs:0,arrows:0,spent:0,hurt:0,ticks:0,casts:{},stages:{},boss:{},start:new Date()};
function stop(reason){
 if(weave)data.weave=true;
 if(human){
  data.profile=profile;data.reaction=reaction.stats;data.preferDodge=preferDodge;
  if(a.dead)data.lastImpact=A.effects(s).findLast(ev=>ev.target==='player'&&ev.kind==='impact')?.art;
 }
 console.log(JSON.stringify({...data,attributes:a.attributes,end:new Date(),reason,floor:a.floor,lvl:s.level,hp:s.hp,xp:s.xp,gold:s.gold,weapon:a.right,durability:a.durability[a.right],kills:Object.values(a.kills).reduce((x,y)=>x+y,0)}));
 process.exitCode=0;throw finished;
}
const finished=Symbol();
function buy(id){
 for(let i=0;i<5;i++){
  if(A.actions(s,'market').some(x=>x.id==='av:purchase:'+id)){act('purchase:'+id);return}
  act('armsPage');
 }
}
function supply(){
 if(s.hour<11)E.tempo(s,11-s.hour);
 s.scene='interior';s.house='House_Blacksmith';v.shop='shop_blacksmith';v.marketTab='sell';
 for(const x of V.actions(s,'market')){
  if(x.disabled||!x.sale||!/^v:market:sell:item_(material|essence|monster)_/.test(x.id))continue;
  V.act(s,[x.id,x.sale.available,x.sale.unit,x.sale.shop].join(':'));
 }
 v.marketTab='buy';
 const gold=s.gold;
 if(job==='D'&&!Object.hasOwn(a.durability,base))buy(base);
 if(mode!=='base'&&!a.worn?.armor&&s.gold>=250){
  if(!s.bag[armor])shop('buy:'+armor);
  if(s.bag[armor])act('wear:'+armor);
  if(a.worn?.armor)data.armor=a.floor;
 }
 if(mode!=='base'&&s.gold>400&&!Object.hasOwn(a.durability,better))buy(better);
 const id=Object.hasOwn(a.durability,better)?better:base;
 if(a.right!==id)act('right:'+id);
 if(a.durability[id]<=10&&act('repair:'+id)==='Reparo concluído.')data.repairs++;
 if(smith&&id===better){
  // Comprar na ferraria com o saldo da campanha, reservando a próxima reposição.
  for(const cmd of ['focus',...(job==='M'?[]:['leech']),...Array(10).fill('plus')]){
   const q=smith.quote(s,id,cmd);
   if(q.active)continue;
   if(q.disabled||s.gold<q.price+400)break;
   smith.act(s,q.id);
   data.forge=smith.read(a,id);
  }
 }
 if(job==='D')while(ammo()<60&&s.gold>=20){
  const prev=ammo();shop('buy:item_ammo_arrow_wood');
  if(ammo()===prev)break;
  data.arrows+=ammo()-prev;
 }
 s.scene='town';s.house=null;v.shop='shop_general_store';
 for(const [id,limit] of classic||a.floor<10?[[potion,5]]:[[medium,3],[potion,1]]){
  while((s.bag[id]||0)<limit){
   const before=s.bag[id];shop('buy:'+id);
   if(s.bag[id]===before)break;
  }
 }
 data.spent+=gold-s.gold;
 s.scene='farm';s.house=null;
 if(a.right!==id)stop('arma indisponível');
 if(id===better)data.upgrade??=a.floor;
 if(!a.durability[id])stop('sem reparo');
}
const code=i=>job+String(i).padStart(2,'0');
const plan=[1,3,6,1,3,6,10,10,17,17,20,20,22,24,24,24,22,2,5,5,12,12,11,15,15,21,21,4,8,8,9,9,13,13,14,14,16,16,18,18,19,19].map(code);
let stats=0,learned=0;
function train(){
 if(mode==='sem-treino')return;
 const primary=mode==='desalinhado'?(job==='M'?'dexterity':'intelligence'):attr;
 const cycle=mode==='critico-vital'?
  (job==='M'?['intelligence','constitution','dexterity','intelligence','constitution','willpower']:
   job==='D'?['dexterity','constitution','dexterity','breath','constitution','dexterity']:
   ['dexterity','constitution','strength','dexterity','constitution','breath']):
  mode==='critico'?
  (job==='M'?['intelligence','constitution','dexterity','willpower','intelligence','constitution','dexterity','willpower']:
   job==='D'?['dexterity','constitution','dexterity','breath','dexterity','constitution','breath','dexterity']:
   ['dexterity','constitution','strength','breath','dexterity','constitution','breath','dexterity']):
  mode==='agil'?['dexterity','constitution','dexterity','strength','constitution','dexterity']:
  mode==='vitalidade'?[primary,'constitution']:mode==='hibrido'?
  [primary,'constitution',job==='D'?'breath':'dexterity',primary,'constitution',job==='M'?'willpower':'breath']:
  [primary,'constitution',primary];
 while(stats<99&&act('attribute:'+cycle[stats%cycle.length]).includes('+1'))stats++;
 while(a.points&&learned<plan.length){
  const id=plan[learned++],d=G.catalog[id],r=G.rank(a,id);
  if(G.check(a,d))continue;
  act('grim:'+id+':'+r);
  if(G.rank(a,id)===r)throw Error('compra '+id);
 }
}
function equip(e){
 const fireproof=e.type==='enemy_cindershard_wyrm';
 const slots=job==='M'?[[6],[15],[24,20,10,5,3,1],fireproof?[3,10]:[10,5,1]]:
 job==='C'?[[24,3],[20,10],[6,5],[1]]:[[1],[24,20,10],[6],[3]];
 const selected=new Set();
 for(let i=0;i<4;i++){
  const id=slots[i].map(code).find(k=>G.rank(a,k)&&!selected.has(k));
  if(!id)continue;
  selected.add(id);
  if(a.slots[i]!==G.catalog[id].action)act('equipSkill:'+i+':'+G.catalog[id].action);
 }
}
function cast(i){
 const d=G.actions[a.slots[i]];
 if(!d||a.cooldowns[d.action]>a.clock||a.grimReady>a.clock||act('slot:'+i)!==d.name)return false;
 data.casts[d.id]=(data.casts[d.id]||0)+1;return true;
}
function tick(){
 const hp=s.hp;A.tick(s,.1);data.ticks++;data.hurt+=Math.max(0,hp-s.hp);
 if(a.dead)stop('KO');
}
function surface(){
 Object.assign(s,P.patamar('ascent'));act('surface');
 if(s.scene!=='farm')stop('saída bloqueada');
 tick();
}
function enter(){s.scene='cave';A.arrive(s,P.patamar('ascent'))}
function rest(){
 if(!sleepsLeft)return false;
 surface();V.act(s,'v:bed:sleep');sleepsLeft--;data.rests++;supply();enter();return true;
}
const dirs=['right','downright','down','downleft','left','upleft','up','upright'];
// Variante de teste: reservar a magia preparada para Cura Menor.
function tryHeal(){
 if(!healThreshold||a.pendingSpell||s.hp>=healThreshold*A.limits(s).hp||a.cooldowns.spell_minor_heal>a.clock)return;
 if(!a.grimoire.includes('spell_minor_heal'))return;
 if(f().enemies.some(e=>e.hp>0&&!e.sealed&&dist(s,e)<150&&A.sight(s,s,e)))return;
 if(a.spell!=='spell_minor_heal')act('spell:spell_minor_heal');
 for(let i=0;i<3;i++)tick();
 act('magic');
 if(a.pendingSpell?.id!=='spell_minor_heal')return;
 data.casts.spell_minor_heal=(data.casts.spell_minor_heal||0)+1;
 while(a.pendingSpell)tick();
}
function castBetweenSkills(e){
 // Reserva de mana para proteção. Usa a magia preparada (F/RB) nas brechas.
 if(!weave||s.mana<32||a.pendingSpell||a.grimReady>a.clock||a.cooldowns[a.spell]>a.clock||dist(s,e)>150)return false;
 const before=s.mana;
 act('magic');
 if(s.mana>=before)return false;
 data.casts[a.spell]=(data.casts[a.spell]||0)+1;
 return true;
}
function fight(e,resume){
 if(!e.boss)return engage(e,resume);
 const key=a.floor+':'+e.id,log=data.guardians??={};
 const entry=log[key]??={type:e.type,floor:a.floor,max:e.maxHp,ticks:0,visits:0};
 const start=data.ticks;entry.visits++;
 try{return engage(e,resume)}
 finally{entry.ticks+=data.ticks-start;entry.remaining=e.hp}
}
function engage(e,resume){
 const room=f(),start=data.ticks,initial=e.hp;
 if(e.elderPhase){
  data.elder??={level:s.level,rests:data.rests,potions:data.potions,attempts:0};
  data.elder.attempts++;
 }
 equip(e);
 let spot=null;
 for(const r of job==='C'?[34,25,40]:[150,115,80,45]) {
  for(let i=0;i<12;i++){
   const p={x:e.x+Math.cos(i*Math.PI/6)*r/3072,y:e.y+Math.sin(i*Math.PI/6)*r/2048};
   if(P.clear(p.x,p.y,room.nodes)&&A.sight(s,p,e)&&room.enemies.every(o=>!o.hp||P.separado(p,o))&&(!spot||dist(p,s)<dist(spot,s)))spot=p;
  }
  if(spot)break;
 }
 if(!spot)return false;
 if(!resume)Object.assign(s,spot);
 act('target:'+e.id);
 const decide=human&&reaction.encounter();
 let last=human&&A.effects(s).at(-1);
 for(let i=0;i<400&&e.hp>0;i++){
  if(!A.sight(s,s,e)||dist(s,e)>218||s.hp<(human?.50:.40)*A.limits(s).hp||!a.durability[a.right]||job==='D'&&!ammo())break;
  a.heading=dirs[(Math.round(Math.atan2((e.y-s.y)*2048,(e.x-s.x)*3072)*4/Math.PI)+8)%8];
  if(human){
   const events=A.effects(s),signals=[];
   for(let j=events.length-1;j>=0&&events[j]!==last;j--){
    const {actor,kind,art,form}=events[j];
    if(actor===e.id&&(kind==='windup'||kind==='release'))signals.unshift({kind,art,shape:form});
   }
   last=events.at(-1);
   const input=decide(data.ticks,signals);
   if(input==='block')act('block');
   if(input==='block'||input==='hold'){tick();continue}
   if(A.guardActive(s))A.endGuard(s);
   if(input==='dodge'&&!(a.cooldowns.dodge>a.clock)&&s.energy>=A.dodgeCost(s)){
    // Saia de lado da trajetória. Não procure o lado livre consultando o mapa.
    a.heading=dirs[(dirs.indexOf(a.heading)+(reaction.stats.dodges%2?2:6))%8];
    act('dodge');tick();continue;
   }
  }else{
   const guard=parry&&e.pending?.sweepPx&&s.energy>=1&&!(a.guardRearmAt>a.clock);
   if(guard){
    if(e.pending.at-a.clock<=.1+1e-8){
     act('block');data.blocks=(data.blocks||0)+1;
     tick();A.endGuard(s);continue;
    }
   }else if(e.pending&&e.pending.at-a.clock<.32&&!(a.cooldowns.dodge>a.clock)&&s.energy>=20)act('dodge');
  }
  // O mago também tenta manter distância enquanto recupera mana, sem atravessar obstáculos.
  const kite=job==='D'&&a.cooldowns.weapon>a.clock||human&&job==='M'&&!(a.pendingSpell||A.guardActive(s));
  if(kite&&dist(s,e)<(human&&job==='D'?130:95)&&!(a.rootUntil>a.clock)){
    const k=9*A.speed(s)/Math.max(1,dist(s,e));
   const p={x:s.x+(s.x-e.x)*k,y:s.y+(s.y-e.y)*k};
   if(A.sight(s,p,e))P.move(s,p.x,p.y,room.nodes,room.enemies.filter(o=>o.hp>0&&!o.sealed));
  }
  if(job==='M'&&human&&!G.rank(a,'M01')&&s.mana>0&&!(a.cooldowns[a.spell]>a.clock)){
   // O projétil inicial já está preparado antes do primeiro ponto de talento.
   const mana=s.mana;act('cast');
   if(s.mana<mana)data.casts[a.spell]=(data.casts[a.spell]||0)+1;
  }else if(job==='C'&&dist(s,e)>42){
   const k=Math.min(1,12*A.speed(s)/dist(s,e));P.move(s,s.x+(e.x-s.x)*k,s.y+(e.y-s.y)*k,room.nodes,room.enemies.filter(x=>x.hp>0&&!x.sealed));
  }else if(!(job==='D'&&e.boss&&!(e.markedUntil>a.clock)&&cast(0))&&!(job!=='D'&&a.barrier<5&&cast(0))&&!(job==='M'&&s.hp<.68*A.limits(s).hp&&cast(1))&&
    !(job!=='M'&&cast(1))&&!cast(2)&&!cast(3)&&!castBetweenSkills(e)&&!(a.cooldowns.weapon>a.clock)&&s.energy>12&&(job!=='M'||dist(s,e)<40))act('light');
  if((s.energy<14||job==='M'&&s.mana<10)&&!(a.cooldowns.breathe>a.clock))act('breathe');
  if(e.elderPhase)Object.assign(data.elder,{hp:e.hp,phase:e.elderPhase});
  tick();
 }
 if(e.boss)data.boss[a.floor]=(data.boss[a.floor]||0)+data.ticks-start;
 if(e.elderPhase)Object.assign(data.elder,{hp:e.hp,phase:e.elderPhase});
 if(human&&A.guardActive(s)&&(!e.hp||!e.boss))A.endGuard(s);
 return e.hp<initial;
}
// Corredor geométrico entre as escadas. A seleção usa apenas as posições de entrada.
function encounters(){
 const u=P.patamar('ascent'),v=P.patamar('descent');
 const dx=(v.x-u.x)*3072,dy=(v.y-u.y)*2048;
 const list=[];
 for(const e of f().enemies){
  if(!e.hp||e.hidden||e.boss)continue;
  const x=(e.x-u.x)*3072,y=(e.y-u.y)*2048,t=(x*dx+y*dy)/(dx*dx+dy*dy);
  if(route==='explorar'||(t>=0&&t<=1&&Math.hypot(x-dx*t,y-dy*t)<(route==='atalho'?75:185)))list.push({e,t});
 }
 return list.sort((x,y)=>x.t-y.t).map(o=>o.e);
}
function main(){
 supply();enter();
 for(let depth=1;depth<=101;depth++){
  if(depth===1||depth%10===0||depth===101)data.stages[depth]=[s.level,data.ticks,data.rests];
  const list=encounters();
  // Um descanso por andar, acumulável. Cada guardião concede mais duas tentativas.
  sleepsLeft+=1+2*f().enemies.filter(o=>o.boss&&o.hp>0).length;
  let previous;
  for(let turn=0;turn<150;turn++){
   const e=list.shift()||f().enemies.find(o=>o.hp>0&&o.boss&&!o.sealed);
   if(!e)break;
   if(e.hp<=0||e.sealed)continue;
   train();
   if(a.durability[a.right]<=2||job==='D'&&!ammo()){
    previous=null;
    surface();supply();enter();
    if(job==='D'&&!ammo()&&sleepsLeft)rest();
    if(job==='D'&&!ammo())stop('sem flechas');
   }
   if(job==='D'&&!ammo())stop('sem flechas');
   if(previous!==e&&job!=='M')tryHeal();
   const dose=s.hp<A.limits(s).hp*(e.boss?.55:.51)&&s.bag[medium]&&!classic?medium:potion;
   if(s.hp<A.limits(s).hp*.65&&s.bag[dose]&&!pack.useInfo(s,dose).blocked){
    // Ainda no confronto, perceber a queda de vida e escolher a dose custa uma reação.
    if(human&&previous===e){
     for(let i=0;i<(profile==='lento'?4:3);i++)tick();
     if(A.guardActive(s))A.endGuard(s);
     if(dist(s,e)<72&&s.energy>=A.dodgeCost(s)&&!(a.cooldowns.dodge>a.clock)){
      a.heading=dirs[(Math.round(Math.atan2((s.y-e.y)*2048,(s.x-e.x)*3072)*4/Math.PI)+8)%8];
      act('dodge');tick();
     }
    }
    const count=s.bag[dose];pack.act(s,'pack:food:'+dose);
    // O mundo continua durante o preparo. Nenhuma leitura do golpe pendente.
    while(pack.pendingUse(s))tick();
    if((s.bag[dose]||0)<count){
     data.potions++;
     if(dose===medium)data.medium=(data.medium||0)+1;
    }
   }
   if(s.hp<A.limits(s).hp*(human?.50:.40)){
    if(!rest())stop('recuo por vida baixa');
    previous=null;
   }
   const hit=fight(e,human&&previous===e&&A.sight(s,s,e)&&dist(s,e)<=218);
   previous=e;
   if(!hit&&e.boss&&s.hp>=A.limits(s).hp*.4&&a.durability[a.right]>2&&(job!=='D'||ammo())&&rest())previous=null;
  }
  if(a.carried.length){const id=a.carried[0];surface();s.scene='town';act('integrate:'+id);enter()}
  if(depth===101)return stop(a.fragments.includes('hope')?'Fonte vencida':'guardiões vivos');
  const msg=act('down');if(a.floor===depth)return stop(msg);
 }
}
try{main()}catch(e){if(e!==finished)throw e}
