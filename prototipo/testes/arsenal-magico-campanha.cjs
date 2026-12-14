'use strict';
module.exports=function createArsenal(trace){
 const ids=['magic.chama_breve','magic.rajada_gelida','magic_lightning_chain','magic_elemental_ward'];
 const actions=ids.map(id=>'skill_'+id.replace('.','_'));
 const recorded=new Set(trace.filter(e=>e.action==='Atalho mágico executado').map(e=>e.id));
 let lastSlot=0,lastBossClick=0;
 const needsTraining=s=>Boolean(s.points&&((s.ranks.magic_mana_well||0)<5||!s.ranks[ids[0]]||!s.ranks[ids[1]]||(s.ranks.magic_arcane_edge||0)<5)||ids.some((id,i)=>s.ranks[id]&&s.slots[i]!==actions[i]));
 async function train({s,press,close,label,read,event,evaluate,click,buttons,capture,name}){
  const rank=key=>s.ranks[key]||0;
  await close();await press('u','KeyU');await click('#tree-magic');
  const select=id=>evaluate('document.getElementById('+JSON.stringify('skill-'+id)+').click()');
  const want=s.points&&[...ids.slice(0,2).filter(id=>!rank(id)),...(rank('magic_mana_well')<5?['magic_mana_well']:[]),...(rank('magic_arcane_edge')<5?['magic_arcane_edge']:[])][0];
  let explicit=false;
  if(want){
   await select(want);const op=(await buttons()).find(x=>x.startsWith('Treinar '));
   if(op){await label(op);const now=await read();event('Ponto investido na expedição',{id:want,before:rank(want),after:now.ranks[want],pointsBefore:s.points,pointsAfter:now.points});explicit=true;}
  }else{
   const slot=ids.findIndex((id,i)=>rank(id)&&s.slots[i]!==actions[i]);
   if(slot>=0){await select(ids[slot]);explicit=await evaluate("(()=>{const el=document.querySelector('.training-detail select');if(!el||![...el.options].some(o=>o.value==='av:bind:"+slot+"'))return false;el.value='av:bind:"+slot+"';el.dispatchEvent(new Event('change',{bubbles:true}));return true;})()");const now=await read();event('Atalho mágico preparado',{id:ids[slot],slot:slot+1,after:now.slots});if(now.slots.every(Boolean))await capture('pos-correcoes/'+name+'/quatro-atalhos-magicos');}
  }
  await close();return {action:'Preparação mágica no menu',explicit};
 }
 async function castSkill({s,press,event,read,sleep,capture,name}){
  if(performance.now()-lastSlot<1900||s.distance==null||s.distance>475||s.mana<(s.floor===100&&s.hp<80?48:18))return false;
  const available=actions.map((id,index)=>({id,index})).filter(o=>s.slots[o.index]===o.id&&s.slotCooldowns[o.index]<=s.gameClock);
  const chosen=available.find(o=>!recorded.has(o.id))||available.find(o=>o.index===(s.threat?3:s.distance<120?0:2))||available[0];if(!chosen)return false;
  await press(String(chosen.index+1),'Digit'+(chosen.index+1));await sleep(350);const after=await read();lastSlot=performance.now();
  if(after.slotCooldowns[chosen.index]>s.slotCooldowns[chosen.index]||after.mana<s.mana-2){
   event('Atalho mágico executado',{id:chosen.id,slot:chosen.index+1,run:s.run,floor:s.floor,before:s.mana,after:after.mana,cdBefore:s.slotCooldowns[chosen.index],cdAfter:after.slotCooldowns[chosen.index],feedback:after.feedback});
   if(!recorded.has(chosen.id)&&chosen.index===1)await capture('pos-correcoes/'+name+'/rajada-gelida');recorded.add(chosen.id);return true;
  }return false;
 }
 async function locateGuardian({evaluate,event,s,nav,close}){
  await evaluate("(()=>{if(globalThis.observeDrawnGuardian)return;const draw=CombateAnimado.drawEnemy;globalThis.observeDrawnGuardian=true;CombateAnimado.drawEnemy=function(ctx,state,view,t,enemy,x,y,...rest){if(enemy.boss&&enemy.hp>0&&!enemy.sealed){const matrix=ctx.getTransform(),px=matrix.a*x+matrix.c*y+matrix.e,py=matrix.b*x+matrix.d*y+matrix.f,can=ctx.canvas,rect=can.getBoundingClientRect();if(px>=12&&px<can.width-12&&py>=22&&py<can.height-4)globalThis.recentVisibleBoss={id:enemy.id,cx:rect.left+px*rect.width/can.width,cy:rect.top+(py-4)*rect.height/can.height,at:performance.now()};}return draw.call(this,ctx,state,view,t,enemy,x,y,...rest);};})()");
  const seen=await evaluate("(()=>{const p=globalThis.recentVisibleBoss;return p&&performance.now()-p.at<250?p:null})()");
  if(!seen)return false;
  if(performance.now()-lastBossClick<2400)return true;
  if(s.panel)await close();
  const hit=await evaluate("(()=>{const p=globalThis.recentVisibleBoss;if(!p||performance.now()-p.at>250)return false;document.querySelector('#world').dispatchEvent(new PointerEvent('pointerdown',{button:0,pointerType:'mouse',bubbles:true,clientX:p.cx,clientY:p.cy}));return true;})()");
  if(hit)event('Guardião avistado e apontado no mapa',{floor:s.floor,run:s.run,id:seen.id,hp:s.hp,mana:s.mana,guardians:s.guardians});lastBossClick=performance.now();return hit;
 }
 return {needsTraining,train,castSkill,locateGuardian};
};
