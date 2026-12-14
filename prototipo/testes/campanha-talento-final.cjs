'use strict';
const fs=require('node:fs'),path=require('node:path');
module.exports=async function({load,press,click,label,until,evaluate,capture,sleep,assert,errors}){
 const folder='pos-correcoes',file=path.join('prototipo','evidencia',folder,'campanha-talento-final.json'),runAt=Date.now(),elapsed=()=>(Date.now()-runAt)/1000;
 const rows=[],read=()=>evaluate(`(()=>{const s=Estado.carregar('campanha'),a=s.adv,f=a.visited[a.run+'-'+a.floor],foes=f?.enemies.filter(e=>e.hp>0&&!e.sealed&&Aventura.sight(s,s,e))||[];
 return {world:a.world,scene:s.scene,hp:s.hp,mana:s.mana,energy:s.energy,level:s.level,xp:s.xp,points:a.points,ranks:a.ranks,kills:a.kills,dead:a.dead,floor:a.floor,day:s.day,gold:s.gold,dist:foes.length?Math.min(...foes.map(e=>Math.hypot((e.x-s.x)*3072,(e.y-s.y)*2048))):null,feedback:s.history[0]?.msg};})()`);
 async function log(action,extras={}){const s=await read();rows.push({action,elapsed:+elapsed().toFixed(1),...s,...extras});fs.writeFileSync(file,JSON.stringify(rows,null,2));console.log(action,s.level,s.xp,s.points,s.hp,s.feedback);return s;}
 async function close(){if(await evaluate("!document.querySelector('#shade').hidden"))await click('#close');}
 async function map(name){await close();await press('m','KeyM');await label(name);}
 async function train(){
   await close();await press('u','KeyU');await click('#tree-melee');
   for(const id of ['melee_iron_grip','melee_dodge_training','melee_guarded_stance','melee_two_handed_momentum']){
     for(let i=0;i<5;i++){
       if((await read()).points<=0)break;
       await click('#skill-'+id);
       if(!await evaluate("!!document.querySelector('#skill-confirm:enabled')"))break;
       await click('#skill-confirm');await log('Treino '+id);
     }
   }
   await close();
 }
 async function probe(action){
   await close();await press('u','KeyU');await click('#tree-melee');await click('#skill-melee_capstone_battle_rhythm');
   const detail=await evaluate("document.querySelector('.training-detail').innerText"),shown=await evaluate("document.querySelector('#skill-melee_capstone_battle_rhythm').innerText");
   await log(action,{detail,shown});return detail;
 }
 await click('#start');await label('Continuar');await label('Pular introdução');await click('#dismiss');await log('Campanha nova');await probe('Gate inicial');await map('Caverna');
 let lastNav=-100,lastKills=0,lastLog=-100;
 while(elapsed()<267){
   const s=await read();
   if(s.dead){await log('Derrota');await label('Despertar na Fonte');await map('Caverna');lastNav=-100;continue;}
   if(s.points){await train();lastNav=-100;continue;}
   if(s.ranks.melee_capstone_battle_rhythm)break;
   const kills=Object.values(s.kills).reduce((a,b)=>a+b,0);
   if(kills>lastKills||elapsed()-lastLog>=30){await log('Exploração e combate');lastLog=elapsed();lastKills=kills;}
   const open=await evaluate("document.querySelector('#shade').hidden?'':document.querySelector('#shade').dataset.panel");
   if(open==='battle')await close();
   if(s.scene!=='cave'){await map('Caverna');continue;}
   if((s.hp<24||(s.mana<9&&s.energy<12))&&elapsed()<243){
     await map('Fazenda');await map('Descanso');await until("document.querySelector('#shade').dataset.panel==='bed'&&!document.querySelector('#shade').hidden",250);await label('Dormir até amanhã');
     await map('Caverna');lastNav=-100;continue;
   }
   if(s.dist!==null&&s.dist<120&&s.energy>=8){await press('x','KeyX');await sleep(350);continue;}
   if(s.dist!==null&&s.dist<430&&s.mana>=8){await press('f','KeyF');await sleep(850);continue;}
   if(elapsed()-lastNav>6){await map('Combate');lastNav=elapsed();}
   await sleep(340);
 }
 await train();const detail=await probe('Gate final antes de salvar');await capture(folder+'/campanha-talento-final');
 await close();await press('Escape','Escape');await label('Salvar agora');const before=await read();await load();await click('#start');
 const after=await read();assert.equal(after.world,before.world);assert.deepEqual(after.ranks,before.ranks);assert.equal(after.level,before.level);assert.equal(after.xp,before.xp);
 assert.equal(await probe('Gate após retomar o mesmo save'),detail);assert.deepEqual(errors,[]);
};
