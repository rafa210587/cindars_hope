'use strict';
module.exports=function mixedEffects(trace){
 const node='ranged_bleeding_arrow',skill='skill_'+node;
 let complete=trace.some(e=>e.action==='Sangramento e queimadura no mesmo alvo'),nextAttempt=0;
 const trained=s=>s.ranks[node]>=1&&s.slots[2]===skill;
 async function train({s,buttons,press,close,label,read,evaluate,click,event,capture,name}){
  await close();await press('u','KeyU');await click('#tree-ranged');const select=id=>evaluate('document.getElementById('+JSON.stringify('skill-'+id)+').click()');
  let explicit=false;
  if(s.ranks[node]){
   await select(node);explicit=await evaluate("(()=>{const sel=document.querySelector('.training-detail select');if(!sel)return false;sel.value='av:bind:2';sel.dispatchEvent(new Event('change',{bubbles:true}));return true;})()");
   if(explicit)event('Flecha Sangrante equipada na terceira tecla',{after:(await read()).slots});
  }else{
   for(const id of [node,'ranged_line_piercer','ranged_quick_nock','ranged_multishot_fan','ranged_kiting_steps','ranged_long_sight','ranged_charged_shot','ranged_steady_hand']){
    await select(id);const op=(await buttons()).find(x=>x.startsWith('Treinar '));if(op){await label(op);const after=await read();event('Treino orgânico para Flecha Sangrante',{id,from:s.ranks[id]||0,to:after.ranks[id],before:s.points,after:after.points});explicit=true;break;}
   }
  }
  await close();return {explicit,action:'Aprender Flecha Sangrante'};
 }
 async function combo({s,press,close,read,prepareSpell,sleep,event,capture,name,evaluate}){
  if(s.weapon!=='weapon_bow_meteoric'||s.scene!=='cave'||s.distance==null||s.distance>170||s.hp<59||s.energy<21||s.mana<30||s.arrows<1||performance.now()<nextAttempt)return false;
  if(s.spell!=='spell_flame_cone'){await prepareSpell('spell_flame_cone');return true;}
  const watch=()=>evaluate("(()=>{const s=ultimoEstadoObservado,a=s.adv;return {clock:a.clock,ammo:s.bag.item_ammo_arrow_wood||0,mana:s.mana,energy:s.energy,feedback:s.history[0]?.msg,foes:Aventura.view(s).enemies.filter(e=>e.periodic?.status_bleed||e.periodic?.status_burn).map(e=>({id:e.id,type:e.type,life:e.hp,periodic:e.periodic}))};})()");
  await close();const before=await watch();await press('3','Digit3');await sleep(160);const arrow=await watch();await press('f','KeyF');await sleep(720);const fire=await watch();
  const matches=fire.foes.filter(e=>e.periodic?.status_bleed?.remaining>0&&e.periodic?.status_burn?.remaining>0);
  event('Flecha e cone no campo',{run:s.run,floor:s.floor,before,arrow,fire,matches:matches.map(e=>e.id)});
  if(matches.length){complete=true;event('Sangramento e queimadura no mesmo alvo',{run:s.run,floor:s.floor,after:matches,arrow,fire});await capture('pos-correcoes/'+name+'/sangramento-e-chama');}
  nextAttempt=performance.now()+7200;return true;
 }
 return {trained,train,combo,done:()=>complete};
};
