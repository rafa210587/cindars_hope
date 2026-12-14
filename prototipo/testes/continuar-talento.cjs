'use strict';
const fs=require('node:fs'),path=require('node:path');
module.exports=async function({load,press,click,label,until,evaluate,capture,sleep,assert,errors}){
 const dir=path.join('prototipo','evidencia','pos-correcoes'),file=path.join(dir,'campanha-talento-continuacao.json'),checkpoint=path.join(dir,'campanha-talento-checkpoint.json');
 const start=Date.now(),time=()=>(Date.now()-start)/1000,rows=[];
 async function read(){return evaluate(`(()=>{const s=Estado.carregar('campanha'),a=s.adv,v=s.scene==='cave'?Aventura.view(s):null,enemies=(v?.enemies||[]).filter(e=>!e.neutral&&Aventura.sight(s,s,e)),d=Math.min(...enemies.map(e=>Math.hypot((e.x-s.x)*3072,(e.y-s.y)*2048)));return {world:a.world,run:a.run,level:s.level,xp:s.xp,points:a.points,ranks:a.ranks,hp:s.hp,mana:s.mana,energy:s.energy,day:s.day,gold:s.gold,scene:s.scene,floor:a.floor,dead:a.dead,kills:Object.values(a.kills).reduce((a,b)=>a+b,0),enemyDistance:Number.isFinite(d)?d:null,enemies:v?.enemies.length,position:[s.x,s.y],feedback:s.history[0]?.msg,bag:s.bag};})()`);}
 async function note(action){const s=await read();rows.push({action,seconds:+time().toFixed(1),...s});fs.writeFileSync(file,JSON.stringify(rows,null,2));console.log(action,s.level,s.xp,s.points,s.kills,s.hp,s.feedback);return s;}
 async function close(){if(await evaluate("!document.querySelector('#shade').hidden"))await click('#close');}
 async function map(name){await close();await press('m','KeyM');await label(name);}
 async function snapshot(){const raw=await evaluate("localStorage.getItem('cindars-hope.web.v1.campanha')");assert.equal(JSON.parse(raw).adv.world,1492271417);fs.writeFileSync(checkpoint,raw);}
 async function train(){await close();await press('u','KeyU');await click('#tree-melee');
  for(const id of ['melee_iron_grip','melee_dodge_training','melee_guarded_stance','melee_two_handed_momentum','melee_capstone_battle_rhythm']){
   for(let i=0;i<5&&(await read()).points>0;i++){await click('#skill-'+id);if(!await evaluate("!!document.querySelector('#skill-confirm:enabled')"))break;await click('#skill-confirm');await note('Treinar '+id);}
  }await close();
 }
 if(process.env.PROTO_IMPORTAR_CHECKPOINT_TALENTO==='1'){
  const key='cindars-hope.web.v1.campanha',raw=fs.readFileSync(checkpoint,'utf8');
  assert.equal(JSON.parse(raw).adv.world,1492271417);
  assert.equal(await evaluate('localStorage.getItem('+JSON.stringify(key)+')'),null,'O destino da importação precisa ser um perfil vazio');
  await evaluate('localStorage.setItem('+JSON.stringify(key)+','+JSON.stringify(raw)+')');await load();
 }
 if(process.env.PROTO_TESTAR_PAREDE_TALENTO==='1'){
  await click('#start');if((await read()).scene!=='cave')await map('Caverna');
  const before=await read(),samples=[before];await map('Combate');
  for(let i=0;i<60&&time()<12;i++){
   await sleep(150);const current=await read();samples.push(current);
   if(current.enemyDistance!==null&&current.enemyDistance<380){await press('f','KeyF');await sleep(850);}
   if(current.kills>before.kills)break;
  }
  await close();await press('Escape','Escape');await label('Salvar agora');const end=await read();await snapshot();await load();await click('#start');
  const restored=await read();assert.equal(end.kills,restored.kills);assert.equal(end.xp,restored.xp);assert.deepEqual(end.ranks,restored.ranks);
  fs.writeFileSync(path.join(dir,'campanha-talento-rota-atras-parede.json'),JSON.stringify({before,samples,end,restored,seconds:time()},null,2));
  assert.ok(samples.some(row=>row.enemyDistance!==null));assert.ok(end.kills>before.kills);
  await capture('pos-correcoes/talento-rota-atras-parede');assert.deepEqual(errors,[]);return;
 }
 await click('#start');let s=await note('Retomar campanha existente');assert.equal(s.world,1492271417);await snapshot();
 let lastKills=s.kills,lastNav=-30,lastReport=0;
 while(time()<222){
  s=await read();
  if(s.dead){await note('Derrota');await label('Despertar na Fonte');await snapshot();await map('Caverna');lastNav=-30;continue;}
  if(s.ranks.melee_capstone_battle_rhythm)break;
  if(s.points){await train();await snapshot();lastNav=-30;continue;}
  if(s.scene!=='cave'){await map('Caverna');lastNav=-30;continue;}
  if(s.kills!==lastKills||time()-lastReport>20){await note('Combate');lastReport=time();lastKills=s.kills;await snapshot();lastNav=-30;}
  if((s.hp<23||s.energy<10&&s.mana<9)&&time()<202){
   await map('Fazenda');await map('Descanso');await until("document.querySelector('#shade').dataset.panel==='bed'&&!document.querySelector('#shade').hidden",220);
   await label('Dormir até amanhã');await note('Recuperar na fazenda');await map('Caverna');lastNav=-30;continue;
  }
  if(s.enemies===0){await map('Descer um andar');await until("document.querySelector('#shade').dataset.panel==='descent'&&!document.querySelector('#shade').hidden",210);await label('Descer ao andar '+(s.floor+1));lastNav=-30;continue;}
  if(time()-lastNav>5){await map('Combate');lastNav=time();}
  const open=await evaluate("!document.querySelector('#shade').hidden");if(open)await close();
  if(s.enemyDistance!==null&&s.enemyDistance<133&&s.energy>=8){await press('x','KeyX');await sleep(355);}
  else if(s.enemyDistance!==null&&s.enemyDistance<410&&s.mana>=8){await press('f','KeyF');await sleep(825);}
  else await sleep(200);
 }
 await train();await press('Escape','Escape');await label('Salvar agora');const end=await note('Checkpoint final');await snapshot();await load();await click('#start');const restored=await note('Checkpoint reaberto');
 assert.equal(restored.xp,end.xp);assert.deepEqual(restored.ranks,end.ranks);assert.equal(restored.world,end.world);assert.equal(restored.level,end.level);
 await press('u','KeyU');await click('#tree-melee');await click('#skill-melee_capstone_battle_rhythm');await capture('pos-correcoes/talento-continuacao');assert.deepEqual(errors,[]);
};
