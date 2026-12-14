'use strict';
const fs=require('node:fs');
module.exports=async function({load,evaluate,click,label,press,until,sleep,capture,assert,errors}){
 const mode=process.env.PROTO_INICIO_R18,depth=Number(mode.split('-')[0]),prepared=mode.endsWith('preparo'),newRun=mode.includes('nova');
 const root='prototipo/evidencia/pos-correcoes/',dir='campanha-45-r18/inicio/',starter=mode.includes('nivel5'),firstArrival=mode.includes('primeira'),source=starter?'../playtest-integral/save-partida.json':'campanha-45'+(depth===10||firstArrival?'':'-r2')+'/partida-final.json';
 fs.mkdirSync(root+dir,{recursive:true});const raw=fs.readFileSync(root+source,'utf8'),rows=[],keys={};
 await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(raw)+')');await load();
 await evaluate('(()=>{const tick=Aventura.tick;Aventura.tick=function(s,dt){globalThis.inicio=s;return tick(s,dt);}})()');
 await click('#start');await until('!!globalThis.inicio');
 const panel=()=>evaluate('document.querySelector("#shade").hidden?"":document.querySelector("#shade").dataset.panel');
 const names='[...document.querySelectorAll("#panelBody button:not(.blocked)")].map(b=>b.firstChild?.textContent.trim())',shown=n=>names+'.includes('+JSON.stringify(n)+')';
 async function close(){for(let i=0;i<5&&await panel();i++)await click('#close');}
 async function map(n){await close();await press('m','KeyM');await label(n);}
 async function key(k,code){keys[k]=(keys[k]||0)+1;await press(k,code);}
 const read=()=>evaluate('('+function(){
   const s=inicio,a=s.adv,f=a.visited[a.run+'-'+a.floor],es=f?.enemies||[],g=es.find(e=>e.boss&&!e.sealed),dist=e=>Math.hypot((s.x-e.x)*3072,(s.y-e.y)*2048);
   const nearby=es.filter(e=>!e.sealed&&e.hp>0&&dist(e)<180&&Aventura.sight(s,s,e));
   return {scene:s.scene,floor:a.floor,clock:a.clock,run:a.run,day:s.day,world:a.world,hp:s.hp,mana:s.mana,energy:s.energy,gold:s.gold,level:s.level,xp:s.xp,weapon:a.right,durability:a.durability[a.right],spell:a.spell,
     potions:s.bag.item_consumable_potion_hp_small||0,dead:a.dead,kills:Object.values(a.kills).reduce((n,x)=>n+x,0),near:nearby.length,min:nearby.length?Math.min(...nearby.map(dist)):null,
     prep:nearby.some(e=>e.pending&&e.pending.at-a.clock<.25),boss:g&&{id:g.type,hp:g.hp,max:g.maxHp,uses:g.uses||0,dist:dist(g),phase:g.phase,
       pending:g.pending?.id||null,duration:g.pending?.duration,adds:es.filter(v=>v.id.startsWith(g.id+'-add')).map(v=>v.type)},guard:a.guard>a.clock};
 }.toString()+')()');
 function save(){fs.writeFileSync(root+dir+mode+'.json',JSON.stringify({source,mode,keys,rows},null,2));}
 async function note(action){const s=await read();rows.push({action,...s});save();console.log(action,s.floor,Math.round(s.hp),s.boss?.hp,s.kills);return s;}
 async function action(n){await until(shown(n),400);await label(n);}
 async function target(){
   await evaluate('('+function(){
     const s=inicio,a=s.adv,f=a.visited[a.run+'-'+a.floor],g=f.enemies.find(e=>e.boss&&!e.sealed&&e.hp>0);
     const cv=document.querySelector('#world'),rect=cv.getBoundingClientRect(),mat=cv.getContext('2d').getTransform();
     const screen=p=>({x:(p.x*1536*mat.a+mat.e)/cv.width,y:(p.y*1024*mat.d+mat.f)/cv.height}),visible=p=>{const q=screen(p);return q.x>.04&&q.x<.96&&q.y>.05&&q.y<.95;};
     let point=g;if(!point)return;if(!visible(point)||!Aventura.sight(s,s,point)){
       globalThis.inicioNav||={nodes:f.nodes};const path=Mundo.path(inicioNav,s,g);
       point=path.findLast(p=>visible(p)&&Math.hypot((p.x-s.x)*3072,(p.y-s.y)*2048)>16);
     }
     if(point){const p=screen(point);cv.dispatchEvent(new PointerEvent('pointerdown',{button:0,bubbles:true,clientX:rect.left+p.x*rect.width,clientY:rect.top+p.y*rect.height}));}
   }.toString()+')()');
 }
 async function fight(s){if(s.prep&&!s.guard&&s.energy>4)await key('Shift','ShiftLeft');
   if(s.min!==null&&s.min<100&&s.energy>=6)await key('x','KeyX');
   if(s.min!==null&&s.mana>=8)await key('f','KeyF');
   if(s.min!==null&&s.min<75&&s.energy>15)await key('1','Digit1');
 }
 async function equipIron(){
   await close();await press('i','KeyI');await label('Equipamento e reparo');await action('Principal · Espada de ferro');await close();await note('Espada de ferro conquistada equipada');
 }
 const base=await note('Checkpoint sem alterações');if(starter)await equipIron();
 if(newRun){
   await map('Caverna');await until('inicio.scene==="cave"');await map('Combate');
   const end=performance.now()+65000;while(performance.now()<end&&!(await read()).dead){
     if(await panel())await close();await sleep(120);
   }
   assert.ok((await read()).dead);await note('Derrota deliberada no 35 para iniciar uma nova incursão');
   await action('Despertar na Fonte');await map('Fonte de Anya');await action('Pedir recuperação a Anya');await note('Equipamento recuperado na Fonte');
   await map('Fazenda');await until('inicio.scene==="farm"');
 }
 if(prepared){
   if((await read()).scene==='cave'){
     await map('Subir um andar');
     for(let i=0;i<450&&await panel()!=='ascent';i++){const s=await read();if(s.dead){await note('Derrota na retirada');return;}await fight(s);await sleep(100);}
     await action('Retornar à superfície');await close();
   }
   await until('inicio.scene==="farm"',600);
   await map('Descanso');await action('Dormir até amanhã');await close();await note('Descanso na fazenda');
   if((await read()).weapon!=='weapon_sword_iron')await equipIron();
 }
 if((await read()).scene==='farm'){await map('Caverna');await until('inicio.scene==="cave"',500);}
 if(firstArrival){
   const current=await read();assert.ok(current.floor<=18);assert.ok(!await evaluate('inicio.adv.checkpoints.includes(20)'));
   if(current.floor<15){
     await map('Subir um andar');await action('Marco · andar 15');await close();
   }
   while((await read()).floor<depth){
     const floor=(await read()).floor;await map('Descer um andar');
     for(let i=0;i<550&&await panel()!=='descent';i++){const s=await read();if(s.dead){await note('Derrota na jornada ao primeiro marco 20');return;}await fight(s);await sleep(100);}
     await action('Descer ao andar '+(floor+1));await close();await note('Descida a pé desde '+floor);
   }
 }else if((await read()).floor!==depth){
   await map('Subir um andar');
   for(let i=0;i<300&&await panel()!=='ascent';i++){const s=await read();if(s.dead){await note('Derrota no acesso ao marco');return;}await fight(s);await sleep(110);}
   await action('Marco · andar '+depth);await close();await until('inicio.adv.floor==='+depth);
 }
 let s=await note('Chegada ao marco'),start=s.clock,lastRoute=-1000,lastSample=-1000,previousMove,openerCaptured=false;const alreadyFallen=s.boss.hp<=0;
 const guardian=s.boss.id,deadline=performance.now()+125000;
 while(!s.dead&&s.boss?.hp>0&&performance.now()<deadline){
   if(await panel())await close();
   if(s.clock-lastRoute>.75){await target();lastRoute=s.clock;}
   if(s.boss?.pending&&s.boss.pending!==previousMove){rows.push({action:'Preparação visível',...s});if(!openerCaptured&&mode.includes('foto')){await capture('pos-correcoes/'+dir+mode+'-preparo');openerCaptured=true;}}
   previousMove=s.boss?.pending;
   await fight(s);if(s.clock-lastSample>=1){rows.push({action:'Combate',...s});lastSample=s.clock;}
   await sleep(100);s=await read();
 }
 await note(s.dead?'Derrota no marco':alreadyFallen?'Guardião já derrotado no snapshot':s.boss?.hp<=0?'Guardião derrotado':'Limite de observação do combate');
 if(!s.dead&&s.boss?.hp<=0){
   await map('Descer um andar');
   for(let i=0;i<520&&await panel()!=='descent';i++){s=await read();if(s.dead)break;await fight(s);await sleep(100);}
   if(!s.dead&&await panel()==='descent'){await action('Descer ao andar '+(depth+1));await close();}
   await note('Desfecho da caminhada até a saída');
 }
 await capture('pos-correcoes/'+dir+mode);save();assert.ok(guardian&&Number.isFinite(start));assert.deepEqual(errors,[]);
};
