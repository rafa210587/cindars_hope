'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const round=Number(process.env.PROTO_CAMPANHA_RODADA||26);
assert.ok([26,27,28,29,30,31,32,33,34,35,36,37,38,39].includes(round));
const folder=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r'+round);
const read=name=>fs.readFileSync(path.join(folder,name),'utf8');
const rows=name=>read(name).trim().split(/\r?\n/).filter(Boolean).map(JSON.parse);
const events=rows('eventos.jsonl'),attacks=rows('pressao.jsonl');
const phases=JSON.parse(read('frentes.json'));
const weapons=['weapon_sword_steel','weapon_bow_meteoric','weapon_staff_meteoric'];
const asMs=x=>Math.round(x);
const groups=phases.map((phase,index)=>{
 const start=index*900000,end=(index+1)*900000+(index===2?10000:0);
 const window=events.filter(e=>e.activeMs>=start&&e.activeMs<end);
 const potions=window.filter(e=>e.action.startsWith('Uso de poção ')&&e.applied);
 const guards=window.filter(e=>e.action==='Guarda direcionada por teclado');
 const dodge=window.filter(e=>e.action==='Esquiva');
 const impacts=attacks.filter(e=>e.weapon===weapons[index]&&['impact','deflect'].includes(e.kind));
 const guarded=impacts.filter(e=>e.guarded),intervals=[];
 for(let j=1;j<potions.length;j++){
  const prev=potions[j-1],cur=potions[j];
  if(cur.run===prev.run&&cur.floor===prev.floor)intervals.push(cur.activeMs-prev.activeMs);
 }
 assert.equal(potions.length,phase.potionsUsed);
 for(const row of potions)assert.equal(row.beforeCount-row.afterCount,1);
 const examples=guarded.slice().sort((a,b)=>b.damage-a.damage).slice(0,2)
  .map(({run,floor,creature,art,kind,damage})=>({run,floor,creature,art,kind,damage}));
 return {phase:phase.build,weapon:weapons[index],directionalGuardInputs:guards.length,dodgeCommands:dodge.length,
  dodgeFeedback:dodge.filter(e=>e.feedback==='Esquiva.').length,
  guardedWithDamage:guarded.filter(e=>e.kind==='impact').length,guardedWithoutDamage:guarded.filter(e=>e.kind==='deflect').length,
  otherDeflections:impacts.filter(e=>!e.guarded&&e.kind==='deflect').length,observedGuardExamples:examples,
  potionCount:potions.length,netHpAcrossPotionInputs:potions.reduce((n,e)=>n+e.afterHP-e.beforeHP,0),
  fastestSameFloorPotionIntervalMs:intervals.length?asMs(Math.min(...intervals)):null,
  intervalsUnderFourSeconds:intervals.filter(ms=>ms<4000).length};
});
const report={method:'Comandos por janela de quinze minutos. Impactos por arma equipada no piso observado. Deflexões sem marca de guarda têm causa indeterminada. A variação de PV no intervalo da poção pode incluir dano simultâneo.',groups,
  festival:events.filter(e=>e.action==='Visita ao estande do festival'),
  conversation:events.filter(e=>e.action==='Entrega da colheita ao morador')};
fs.writeFileSync(path.join(folder,'defesa-e-consumo.json'),JSON.stringify(report,null,2)+'\n');
console.table(groups);
require('../aldeia.js');
const adventure=require('../aventura.js');
require('../mochila.js');
function checkRestore(file){
 const bytes=read(file),saved=JSON.parse(bytes);
 const restored=require('../estado.js').carregar('campanha',{getItem:()=>bytes});
 assert.ok(restored);
 for(const field of ['level','xp','gold','hp','energy','mana','scene','bag'])assert.deepEqual(restored[field],saved[field]);
 for(const field of ['attributes','right','floor','run','slots','points','ranks','checkpoints','worn'])assert.deepEqual(restored.adv[field],saved.adv[field]);
 const total=field=>Object.values(restored.adv[field]).reduce((sum,n)=>sum+n,0);
 return {file,sha256:require('node:crypto').createHash('sha256').update(bytes).digest('hex'),restored:true,
  scene:restored.scene,run:restored.adv.run,floor:restored.adv.floor,level:restored.level,xp:restored.xp,hp:restored.hp,
  gold:restored.gold,limits:adventure.limits(restored),attributes:restored.adv.attributes,unspentAttributePoints:restored.level-1-total('attributes'),
  skillPoints:restored.adv.points,purchasedRanks:total('ranks'),slots:restored.adv.slots,weapon:restored.adv.right};
}
const restored={final:checkRestore('partida-final.json')};
if(fs.existsSync(path.join(folder,'checkpoint-primeiro-91.json')))restored.first91=checkRestore('checkpoint-primeiro-91.json');
if(round===27){
 for(const n of [92,95,98,100]){
  const file='checkpoint-primeiro-'+n+'.json';
  if(fs.existsSync(path.join(folder,file)))restored['first'+n]=checkRestore(file);
 }
 if(fs.existsSync(path.join(folder,'checkpoint-101-cajado.json')))restored.staff101=checkRestore('checkpoint-101-cajado.json');
}
if(round>=28){
 for(const file of fs.readdirSync(folder).filter(n=>/^checkpoint-(andar|nivel)-\d+\.json$/.test(n)))restored[file]=checkRestore(file);
}
fs.writeFileSync(path.join(folder,'reabertura-atributos.json'),JSON.stringify(restored,null,2)+'\n');
