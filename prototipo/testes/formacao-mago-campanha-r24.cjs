'use strict';

const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const plan={
 magic:{magic_mana_well:4,magic_arcane_edge:3,magic_fire_spark:3,magic_quick_channel:2,magic_ice_bind:1,magic_lightning_chain:2,magic_toxic_cloud:3,magic_elemental_ward:1},
 ranged:{ranged_steady_hand:4,ranged_marked_prey:3,ranged_long_sight:1,ranged_charged_shot:3,ranged_quick_nock:2,ranged_line_piercer:1},
 melee:{melee_iron_grip:2,melee_guarded_stance:2}
};
const spells=['skill_magic_lightning_chain','skill_magic_toxic_cloud','skill_magic_elemental_ward','skill_magic_fire_spark'];
module.exports=function formation(trace){
 const paidName='Pontos redistribuídos pela Fonte',doneName='Formação de magia confirmada';
 let paid=trace.some(e=>e.action===paidName),done=trace.some(e=>e.action===doneName);
 return async function setup({s,nav,map,click,close,press,label,evaluate,event,name}){
  if(done||s.scene==='cave')return null;
  const dir=path.join(__dirname,'../evidencia/pos-correcoes',name);
  const read=()=>evaluate("(()=>{const s=ultimoEstadoObservado,a=s.adv;return {points:a.points,ranks:{...a.ranks},slots:[...a.slots],gold:s.gold,respecs:a.respecs,level:s.level};})()");
  const save=async file=>{const raw=await evaluate("localStorage.getItem('cindars-hope.web.v1.campanha')");fs.writeFileSync(path.join(dir,file),raw);};
  if(!paid){
   if(s.scene!=='town'){await map('Cindar’s Hope');return {action:'Ir à cidade para redistribuir',explicit:false};}
   if(s.panel!=='shrine'){await nav('Fonte de Anya');return {action:'Ir à Fonte de Anya',explicit:false};}
   await save('antes-da-redistribuicao.json');const before=await read();
   await label('Redistribuir pontos');await label('Confirmar redistribuição');const after=await read();
   assert.equal(after.respecs,(before.respecs||0)+1);assert.equal(after.points,before.points+Object.values(before.ranks).reduce((a,b)=>a+b,0));assert.ok(before.gold>after.gold);
   event(paidName,{before,after,cost:before.gold-after.gold});paid=true;await close();return {action:paidName,explicit:true};
  }
  if(s.panel!=='skills'){await close();await press('u','KeyU');}
  for(const [tree,ranks] of Object.entries(plan)){
   if(Object.entries(ranks).every(([id,want])=>(s.ranks[id]||0)>=want))continue;
   await click('#tree-'+tree);
   for(const [id,want] of Object.entries(ranks)){
    if((s.ranks[id]||0)>=want)continue;
    await evaluate('document.getElementById('+JSON.stringify('skill-'+id)+')?.click()');
    if(!await evaluate('!!document.querySelector("#skill-confirm:not(:disabled)")'))continue;
    await click('#skill-confirm');const after=await read();
    assert.equal(after.ranks[id],(s.ranks[id]||0)+1);assert.equal(after.points,s.points-1);
    event('Ponto da formação investido',{tree,id,from:s.ranks[id]||0,to:after.ranks[id],points:after.points});return {action:'Investir ponto na formação',explicit:true};
   }
  }
  const before=await read();for(const ranks of Object.values(plan))for(const [id,want] of Object.entries(ranks))assert.equal(before.ranks[id],want,id);
  await close();await press('k','KeyK');
  for(const [i,id] of spells.entries()){
   const bound=await evaluate('(()=>{const el=document.querySelectorAll(".preparation-slots select")['+i+'];if(!el||![...el.options].some(o=>o.value==='+JSON.stringify(id)+'))return false;el.value='+JSON.stringify(id)+';el.dispatchEvent(new Event("change",{bubbles:true}));return true;})()');assert.ok(bound,id);
  }
  const after=await read();assert.deepEqual(after.slots,spells);await save('apos-formacao-magica.json');event(doneName,after);done=true;await close();return {action:doneName,explicit:true};
 };
};
