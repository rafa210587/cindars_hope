'use strict';

const fs=require('node:fs'),path=require('node:path');
module.exports=function rotation(){
 let next=0;
 return async function({s,phase,name,press,prepareSpell,read,evaluate,event,sleep}){
  if(phase!==2||s.scene!=='cave'||s.weapon!=='weapon_staff_meteoric'||s.panel||s.distance==null||s.distance>96||s.mana<60||performance.now()<next)return null;
  const inspect=()=>evaluate("(()=>{const s=ultimoEstadoObservado,a=s.adv,f=a.visited[a.run+'-'+a.floor],foes=f.enemies.filter(e=>e.hp>0&&!e.sealed&&!e.neutral&&Aventura.sight(s,s,e)).map(e=>({id:e.id,hp:e.hp,d:Math.hypot((s.x-e.x)*3072,(s.y-e.y)*2048)})).filter(e=>e.d<=96);return {foes,mp:s.mana,hp:s.hp,shield:a.barrier,clock:a.clock,cooldowns:{...a.cooldowns},pending:a.pendingSpell?.id||null};})()");
  const before=await inspect();if(before.foes.length<2)return null;
  const rupture=before.foes.filter(o=>o.d<=64).length>=3&&s.spells.includes('senya_rupture')&&!(before.cooldowns.senya_rupture>before.clock);
  const id=rupture?'senya_rupture':'spell_ice_nova';
  if(before.cooldowns[id]>before.clock||!before.shield&&before.cooldowns.spell_arcane_barrier>before.clock)return null;
  next=performance.now()+6000;
  if(!before.shield){
   if(!await prepareSpell('spell_arcane_barrier'))return null;
   await press('f','KeyF');
   // A barreira também tem conjuração; só contar proteção após sua resolução no jogo.
   for(let i=0;i<10;i++){await sleep(95);const pending=await inspect();if(pending.shield||pending.pending!=='spell_arcane_barrier')break;}
  }
  const defended=await inspect();if(!defended.shield){event('Barreira interrompida antes da radial',{run:s.run,floor:s.floor,before,after:defended});return {action:'Preparar barreira para magia de área',explicit:false};}
  if(!await prepareSpell(id))return null;
  const near=await inspect(),radius=rupture?64:96;
  if(near.foes.filter(e=>e.d<=radius).length<2)return null;
  const dir=path.join(__dirname,'../evidencia/pos-correcoes',name),file=path.join(dir,'antes-da-radial-'+id+'.json');
  if(!fs.existsSync(file))fs.writeFileSync(file,await evaluate("JSON.stringify(ultimoEstadoObservado)"));
  const wall=Date.now();await press('f','KeyF');await sleep(1200);const after=await inspect();
  const hits=await evaluate("Aventura.effects(ultimoEstadoObservado).filter(e=>e.at>="+wall+"&&e.actor==='player'&&e.art==="+JSON.stringify(id)+"&&e.kind==='impact').map(e=>({target:e.target,damage:e.amount}))");
  event('Conjuração radial com barreira',{run:s.run,floor:s.floor,id,before,defended,near,after,hits});
  return {action:'Conjurar magia de área após barreira',explicit:hits.length>0||after.mp<before.mp};
 };
};
