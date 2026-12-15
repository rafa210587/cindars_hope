'use strict';
// Campanha por ações de domínio. As transições externas abstraem a caminhada entre prédios.
// Bancada acelerada. Posiciona em pisos livres com linha de visão e não simula o trajeto entre encontros.
// A vida, XP, inventário, recargas e defesa dos inimigos vêm da partida.
const assert=require('node:assert/strict'), A=require('../aventura'),V=require('../aldeia'),E=require('../estado'),P=require('../piso-caverna'),G=require('../grimorio');
let s=E.novo(),a=s.adv;
a.world=713;
const key=process.argv[3]||'solo',duo=key!=='solo',group=require('../grupo-campanha');
const result={key,stages:{}, repairs:0,rests:0,ticks:0,hurt:0,skills:0,bosses:{},endings:{}};
const log=process.argv[3]?()=>{}:console.log;
if(duo){
 // Isole a composição desde o primeiro andar, com confiança prévia e equipamento igual.
 const v=s.village;
 v.friend[key]=60;
 const quests=AldeiaDados.chains.filter(q=>q.npc===key&&q.step<=2).map(q=>q.id);
 for(const id of quests.length?quests:[1,2].map(n=>'trust_'+key+'_'+n))v.chainLog[id]={done:true};
 for(const cmd of ['recruit','follow'])V.act(s,'v:companions:'+cmd+':'+key);
 assert.deepEqual(v.party,[key],key);
 assert.ok(group.equip(v,key,{id:'weapon_sword_iron',armor:'item_armor_light_leather',shield:'',cape:'',neck:'',element:''}));
}
const act=id=>A.act(s,'av:'+id),dist=(p,q)=>Math.hypot((p.x-q.x)*3072,(p.y-q.y)*2048);
const dirs=['right','downright','down','downleft','left','upleft','up','upright'];
function face(p){a.heading=dirs[(Math.round(Math.atan2((p.y-s.y)*2048,(p.x-s.x)*3072)*4/Math.PI)+8)%8]}
const floor=()=>a.visited[a.run+'-'+a.floor];
const spells=['M01','M02','M05','M01','M06','M05','M10','M11','M15','M18','M20','M18','M22','M24','M24','M24','M06','M20','M22'];
const firstUse={};
let learned=0,stats=0,casts={},kills=0;
function train(){
 while(stats<99){const msg=act('attribute:'+(stats%2===1?'constitution':'intelligence'));if(!msg.includes('+1'))break;stats++}
 while(a.points&&learned<spells.length){
   if(!learned)act('right:weapon_staff_apprentice');
   const id=spells[learned],d=G.catalog[id],rank=G.rank(a,id),msg=act('grim:'+id+':'+rank);
   if(rank===G.rank(a,id))throw Error([id,msg,a.points]);
   if(!rank&&d.fx&&id!=='M11')act('equipSkill:'+({M01:0,M03:1,M05:1,M06:2,M15:3,M10:1,M20:1,M18:1,M24:1})[id]+':'+d.action);
   learned++;
 }
}
function use(i){
 const key=a.slots[i],d=G.actions[key];
 if(!d||a.cooldowns[key]>a.clock||a.grimReady>a.clock||s.mana<d.mana)return false;
 const msg=act('slot:'+i);
 if(msg!==d.name)return false;
 if(d.id==='M24')firstUse[G.rank(a,'M24')]??=a.floor;
 casts[d.id]=(casts[d.id]||0)+1;return true;
}
function enter(){s.scene='cave';A.arrive(s,P.patamar('ascent'))}
function surface(){
 Object.assign(s,P.patamar('ascent'));
 const message=act('surface');
 assert.equal(s.scene,'farm',message);
}
function rest(){
 result.rests++;
 surface();tick();
 V.act(s,'v:bed:sleep');
 if(process.argv[4]==='ferraria'&&a.durability[a.right]<=5){
   if(s.hour<11)E.tempo(s,11-s.hour);
   const {house}=s,{shop}=s.village;
   s.scene='interior';s.house='House_Blacksmith';s.village.shop='shop_blacksmith';
   if(act('repair:'+a.right)==='Reparo concluído.')result.repairs++;
   s.village.shop=shop;s.house=house;
 }
 enter();
}
function tick(){
 const hp=s.hp,pair=a.grimPair;
 A.tick(s,.1);
 if(a.grimPair&&pair!==a.grimPair)result.skills++;
 result.ticks++;result.hurt+=Math.max(0,hp-s.hp);
 if(a.dead)throw Error('KO '+[a.floor,s.level,s.hp,s.mana,JSON.stringify(casts)]);
}
function fight(e){
 const f=floor(),spots=[],start=result.ticks;
 // O dragão é imune ao fogo. Mantenha uma alternativa elétrica aprendida no lugar de Fagulha.
 const fallback=e.type==='enemy_cindershard_wyrm'&&G.rank(a,'M10')?'M10':'M01';
 if(G.rank(a,fallback)&&a.slots[0]!==G.catalog[fallback].action&&a.slots[1]!==G.catalog[fallback].action)
   act('equipSkill:0:'+G.catalog[fallback].action);
 for(const radius of (learned?[170,140,106,70,40]:[30,24]))for(let i=0;i<16;i++){
   const p={x:e.x+Math.cos(i*Math.PI/8)*radius/3072,y:e.y+Math.sin(i*Math.PI/8)*radius/2048};
   if(P.clear(p.x,p.y,f.nodes)&&A.sight(s,p,e)&&f.enemies.every(o=>!o.hp||P.separado(p,o)))spots.push(p);
 }
 if(!spots.length)return false;
 const near=p=>Math.min(...f.enemies.filter(o=>o.hp>0).map(o=>dist(p,o)));
 spots.sort((l,r)=>near(r)-near(l));
 Object.assign(s,spots[0]);act('target:'+e.id);
 for(let j=0;j<450&&e.hp>0;j++){
   face(e);
   if(s.hp<Math.max(74,A.limits(s).hp*.63)&&j>0)break;
   if(!A.sight(s,s,e)||dist(s,e)>218)break;
   if(e.pending&&!(a.cooldowns.dodge>a.clock)&&s.energy>18){act('dodge');}
   if(a.slots[2]&&a.barrier<5&&use(2)){}
   else if(s.hp<.6*A.limits(s).hp&&use(3)){}
   else if(!use(1)&&!use(0)&&dist(s,e)<40&&!(a.cooldowns.weapon>a.clock)&&s.energy>=10)act('heavy');
   if((s.mana<12||s.energy<10)&&!(a.cooldowns.breathe>a.clock))act('breathe');
   tick();train();
   // Após 45 s volte a escolher uma posição. O limite de tentativas por andar continua valendo.
 }
 if(e.hp<=0)kills++;
 if(e.boss){
   const id=a.ending||a.floor+'-'+e.type;
   result.bosses[id]=(result.bosses[id]||0)+result.ticks-start;
 }
 return e.hp<=0;
}
E.tempo(s,2);s.scene='town';log('Mercado',V.act(s,'v:market:buy:item_seed_wheat'),s.gold);enter();
for(let depth=1;depth<=101;depth++){
 assert.equal(a.floor,depth);train();
 if(depth%10===0||depth===101)result.stages[depth]=[s.level,result.ticks,kills];
 const f=floor();
 let fights=0;
 // Na Fonte há três guardiões consecutivos. Reserve o mesmo orçamento para cada um.
 const skipped=new Set();
 while(fights++<(depth===101?240:100)){
   const foes=f.enemies.filter(e=>e.hp>0&&!e.sealed&&!e.hidden&&!skipped.has(e.id));
   const boss=foes.find(e=>e.boss);
   const e=boss||foes.sort((l,r)=>l.hp-r.hp)[0];
   if(!e||(!boss&&depth===101)||(!boss&&s.level>=(process.argv.includes('direto')?2:Math.max(2,A.recommendedLevel(depth)))&&fights>(+process.argv[2]||8)))break;
   if(s.hp<Math.max(89,A.limits(s).hp*.85)||s.mana<30)rest();
   const before=e.hp;
   if(!fight(e)&&!boss&&before===e.hp)skipped.add(e.id);
 }
 if(a.carried.length){
   const id=a.carried[0];surface();s.scene='town';log(depth,act('integrate:'+id));enter();
 }
 if(depth%5===0||depth<3)log(depth,s.level,s.hp,learned,G.rank(a,'M24'),kills,s.day,Math.round(a.clock));
 if(depth<101){const msg=act('down');if(a.floor===depth)throw Error(depth+' '+msg+' '+f.enemies.filter(e=>e.boss).map(e=>[e.type,e.hp]))}
}
surface();s.scene='town';
assert.deepEqual(a.fragments,['water','memory','life','hope']);
result.defeated=Object.values(a.visited).reduce((sum,f)=>sum+f.enemies.filter(e=>e.hp<=0).length,0);
Object.assign(result,{kills,level:s.level,ally:duo?G.allyLevel(s,key):0});
if(duo)assert.ok(result.skills>0,key);
log({casts,firstUse,day:s.day,level:s.level,clock:a.clock});
const save=new Map(),storage={getItem:key=>save.get(key)??null,setItem:(key,value)=>save.set(key,value)};
assert.ok(E.salvar(s,'campanha',storage),'save da Fonte');
for(const choice of ['protect','seal','use']){
 s=E.carregar('campanha',storage);a=s.adv;
 assert.equal(a.floor,101);assert.equal(G.rank(a,'M24'),3);
 assert.deepEqual(s.village.party,duo?[key]:[]);
 const start=result.ticks;
 act('ending:'+choice);act('confirmEnding');assert.equal(a.ending,choice);
 log(choice,act('aftermath'),act('ithryndor'));
 for(let j=0;j<180&&!a.branchDone;j++){
   const boss=floor().enemies.find(e=>e.type==='boss_ithryndor'&&e.hp>0);
   assert.ok(boss,'Ithryndor');
   if(s.hp<A.limits(s).hp*.85||s.mana<30)rest();
   fight(boss);
 }
 assert.ok(a.branchDone,choice);log('Concluído',choice,s.hp,s.level);
 result.endings[choice]=result.ticks-start;result[choice]=s.level;
}
if(process.argv[3])console.log(JSON.stringify(result));
