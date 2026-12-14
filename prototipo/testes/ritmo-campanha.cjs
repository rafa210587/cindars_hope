'use strict';
module.exports=function meleePatrol(trace){
 const cap='melee_capstone_battle_rhythm',charge='melee.investida_quebra_guarda';
 const priority=[cap,charge,'melee_dodge_training','melee_battle_dash','melee.grito_desafio','melee.avanco_aco','melee_two_handed_momentum','melee_guarded_stance','melee_iron_grip','melee_whirl_cut','melee_dual_wield_flow','melee_leap_attack'];
 let lastCharge=0,lastGuard=0,doneCharge=trace.some(r=>r.action==='Investida usada na patrulha'),lastBuff=null,receipt=false;
 let perfectProven=trace.some(r=>r.action==='Impacto negado pela defesa precisa');
 const trained=s=>s.variants.melee==='kanthor'&&s.ranks[cap]>=3&&s.slots[0]==='skill_melee_investida_quebra_guarda';
 async function train({s,nav,map,buttons,press,close,label,read,equip,event,evaluate,click,capture,name}){
  let explicit=false;
  if(s.variants.ranged){
   if(s.scene!=='town')await map(s.scene==='cave'?'Fazenda':s.scene==='interior'?'Cindar’s Hope':'Cindar’s Hope');
   else if(s.panel!=='shrine')await nav('Fonte de Anya');
   else{
    const opts=await buttons(),op=opts.includes('Confirmar redistribuição')?'Confirmar redistribuição':'Redistribuir pontos';
    if(opts.includes(op)){await label(op);const now=await read();event('Redistribuição paga para Ritmo de Batalha',{op,from:s.variants,pointsBefore:s.points,pointsAfter:now.points,goldBefore:s.gold,goldAfter:now.gold});explicit=true;if(!now.variants.ranged)await close();}
   }
  }else{
   await close();await press('u','KeyU');await click('#tree-melee');
   const select=id=>evaluate('document.getElementById('+JSON.stringify('skill-')+'+'+JSON.stringify(id)+').click()');
   if((s.ranks[cap]||0)>=3){
    if(!s.variants.melee){await select(cap);const op='Afinidade · kanthor';if((await buttons()).includes(op)){await label(op);event('Afinidade comprada em combate corpo a corpo',{day:s.day,op,before:s.variants,after:(await read()).variants});explicit=true;}}
    else{
     await select(charge);
     explicit=await evaluate("(()=>{const el=document.querySelector('.training-detail select');if(!el||![...el.options].some(o=>o.value==='av:bind:0'))return false;el.value='av:bind:0';el.dispatchEvent(new Event('change',{bubbles:true}));return true;})()");
     if(explicit)event('Investida associada à tecla um',{slots:(await read()).slots});
    }
   }else{
    for(const id of priority){await select(id);const op=(await buttons()).find(x=>x.startsWith('Treinar '));if(op){await label(op);const next=await read();event('Treino melee na interface',{id,op,old:s.ranks[id]||0,new:next.ranks[id],pointsBefore:s.points,pointsAfter:next.points});if(id===cap&&next.ranks[id]===3)await capture('pos-correcoes/'+name+'/ritmo-de-batalha-r3');explicit=true;break;}}
   }
   await close();
  }
  return {explicit,action:'Treino de Ritmo de Batalha'};
 }
 async function fight({s,press,event,evaluate,sleep,capture,name,guardOnly=false}){
  if(guardOnly&&perfectProven)return false;
  const observed=()=>evaluate("(()=>{const s=ultimoEstadoObservado,a=s.adv,v=Aventura.view(s),e=v.enemies.filter(e=>!e.neutral&&e.hp>0&&Aventura.sight(s,s,e)).map(e=>({dt:e.pending?e.pending.at-a.clock:null,range:Math.hypot((e.x-s.x)*3072,(e.y-s.y)*2048),id:e.id})).filter(e=>e.dt!=null&&e.range<210).sort((u,v)=>u.dt-v.dt)[0];return {wall:Date.now(),barrier:a.barrier,grace:a.grace,hp:s.hp,clock:a.clock,guard:a.guard,pending:e||null,rhythm:a.battleRhythm||null,damage:Aventura.stats(s).find(x=>x.id==='lightDamage')?.value,energy:s.energy,feedback:s.history[0]?.msg};})()");
  const o=await observed(),buff=o.rhythm&&o.rhythm.until>o.clock?o.rhythm:null;
  if(buff&&(!lastBuff||lastBuff.until!==buff.until)){event('Ritmo de Kanthor ativado',{floor:s.floor,weapon:s.weapon,observed:o});lastBuff={...buff,damage:o.damage};if(!receipt){await capture('pos-correcoes/'+name+'/ritmo-ativo');receipt=true;}}
  if(!buff&&lastBuff){event('Janela de Ritmo expirada',{floor:s.floor,old:lastBuff,observed:o});lastBuff=null;}
  if(buff?.charge&&s.distance!=null&&s.distance<98&&s.energy>=7){await press('x','KeyX');await sleep(300);const after=await observed();if(!after.rhythm?.charge)event('Contra-ataque de Kanthor consumiu a carga',{before:o,after,floor:s.floor});return true;}
  if(o.pending&&o.pending.dt>=0&&o.pending.dt<=.49&&s.energy>=4&&(!guardOnly||o.clock>=o.guard+.4)&&performance.now()-lastGuard>1200){
   if(o.pending.dt>.12)await sleep((o.pending.dt-.09)*1000);
   await press('Shift','ShiftLeft');lastGuard=performance.now();await sleep(265);const after=await observed();event('Tentativa de bloqueio preciso',{before:o,after,floor:s.floor});
   const negated=await evaluate("(()=>{const s=ultimoEstadoObservado;return Aventura.effects(s).some(e=>e.kind==='deflect'&&e.at>="+JSON.stringify(o.wall)+"&&e.actor==="+JSON.stringify(o.pending.id)+"&&e.target==='player'&&e.amount===0);})()");
   if(negated&&!o.barrier&&o.grace<=o.clock&&after.hp>=o.hp&&!perfectProven){perfectProven=true;event('Impacto negado pela defesa precisa',{before:o,after,floor:s.floor});}
   return true;
  }
  if(guardOnly)return false;
  if(s.distance!=null&&s.distance<115&&s.energy>=38&&performance.now()-lastCharge>10000){
   await press('1','Digit1');lastCharge=performance.now();await sleep(320);const after=await observed();if(!doneCharge||after.rhythm){event('Investida usada na patrulha',{before:o,after,floor:s.floor,weapon:s.weapon});doneCharge=true;}return true;
  }
  return false;
 }
 return {trained,train,fight};
};
