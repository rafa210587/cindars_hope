'use strict';
const fs=require('node:fs'),crypto=require('node:crypto');
module.exports=async function({c,load,evaluate,click,label,press,until,assert,errors,sleep,capture}){
 const mode=process.env.PROTO_BANDO_INICIO_R18,root='prototipo/evidencia/pos-correcoes/',dir='campanha-45-r18/inicio/';
 const healthy=mode.startsWith('descansado'),setup=mode==='descansado-origem',normal=mode.endsWith('normal'),observe=mode==='descansado-observar';
 const raw=fs.readFileSync(root+(healthy&&!setup?dir+'bando-descansado-save.json':'campanha-45/partida-final.json'),'utf8');
 await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(raw)+')');await load();
 const project=function(s,pack){
   const a=s.adv,f=a.visited[a.run+'-'+a.floor],members=(f?.enemies||[]).filter(e=>e.pack===pack);
   const threats=(f?.enemies||[]).filter(e=>e.hp>0&&!e.sealed&&Aventura.sight(s,s,e)).map(e=>({id:e.id,pack:e.pack,type:e.type,hp:e.hp,pending:!!e.pending,d:Math.hypot((e.x-s.x)*3072,(e.y-s.y)*2048),dx:(e.x-s.x)*3072,dy:(e.y-s.y)*2048})).sort((x,y)=>x.d-y.d);
   return {x:s.x,y:s.y,hp:s.hp,energy:s.energy,mana:s.mana,scene:s.scene,dead:a.dead,floor:a.floor,run:a.run,clock:a.clock,level:s.level,weapon:a.right,integrity:a.durability[a.right],spell:a.spell,
     kills:Object.values(a.kills).reduce((sum,q)=>sum+q,0),members:members.map(e=>[e.id,e.hp]),near:threats[0],cluster:threats.filter(e=>e.d<140).length,
     danger:threats.filter(e=>e.d<135&&e.pending).length,others:threats.filter(e=>e.d<140&&e.pack!==pack).map(e=>e.type)};
 };
 await evaluate('('+function(project){
   const tick=Aventura.tick,src=Estado.carregar('campanha'),f=src.adv.visited[src.adv.run+'-'+src.adv.floor];
   let nearest=(f?.enemies||[]).filter(e=>e.pack&&e.hp>0).sort((a,b)=>Math.hypot((src.x-a.x)*3072,(src.y-a.y)*2048)-Math.hypot((src.x-b.x)*3072,(src.y-b.y)*2048))[0];
   const w=window.common18={pack:nearest?.pack,initial:project(src,nearest?.pack),damage:0,actions:[],members:{},hero:null};
   Aventura.tick=function(s,dt){
     w.hero=s;const before=s.hp,out=tick(s,dt);w.damage+=Math.max(0,before-s.hp);
     const floor=s.adv.visited[s.adv.run+'-'+s.adv.floor];
     for(const e of floor?.enemies||[]){
       if(e.pack!==w.pack||!e.hp)continue;
       const dx=(s.x-e.x)*3072,dy=(s.y-e.y)*2048,d=Math.hypot(dx,dy);
       const t=w.members[e.id]||={first:d,closest:d,last:d,seen:''};
       t.closest=Math.min(t.closest,d);t.last=d;
       if(e.pending&&t.seen!==e.pending.at){w.actions.push({id:e.id,action:e.pending.id,at:s.adv.clock-w.initial.clock,range:d});t.seen=e.pending.at;}
     }
     if(s.adv.chillUntil>s.adv.clock&&!w.slowedAt)w.slowedAt=s.adv.clock-w.initial.clock;
     return out;
   };
 }.toString()+')('+project.toString()+')');
 await click('#start');await until('!!common18.hero');const read=()=>evaluate('('+project.toString()+')(common18.hero,common18.pack)');
 const menu=()=>evaluate('document.querySelector("#shade").hidden?"":document.querySelector("#shade").dataset.panel');
 async function close(){if(await menu())await click('#close');}
 async function map(n){await close();await press('m','KeyM');await label(n);}
 async function op(n){await until('[...document.querySelectorAll("#panelBody button:not(.blocked)")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(n)+')',500);await label(n);}
 if(setup){
   await map('Subir um andar');
   while(await menu()!=='ascent'){const s=await read();assert.ok(!s.dead);if(s.near?.d<125){await press('x','KeyX');await press('f','KeyF');}await sleep(140);}
   await op('Retornar à superfície');await close();await map('Descanso');await op('Dormir até amanhã');await map('Caverna');await until('common18.hero.scene==="cave"');
   await map('Combate');
   for(let i=0;i<400;i++){const s=await read();if(s.near?.pack&&s.near.d<92&&s.cluster>=2)break;await sleep(90);}
   const s=await read();assert.ok(s.near?.pack&&s.cluster>=2);
   await close();await press('Escape','Escape');await op('Salvar agora');
   fs.writeFileSync(root+dir+'bando-descansado-save.json',await evaluate('localStorage.getItem("cindars-hope.web.v1.campanha")'));
   console.log('Checkpoint após descanso e caminhada',s.floor,s.hp,s.cluster,s.near);return;
 }
 const keys={},initial=await evaluate('common18.initial'),pack=await evaluate('common18.pack'),trace=[];
 assert.ok(initial.members.length>=2&&!initial.dead);
 const initialKills=initial.kills,began=initial.clock,started=performance.now();let lastHeavy=-10,lastWalk=-10,lastMagic=-10,lastKey=-10,lastSample=-10,s;
 async function key(k,code){keys[k]=(keys[k]||0)+1;await press(k,code);}
 do{
   s=await read();
   if(s.dead||s.members.every(([,hp])=>hp<=0)||s.clock-began>=(observe?10:30))break;
   if(s.clock-lastSample>=.5){trace.push(s);lastSample=s.clock;}
   if(normal&&s.danger&&s.energy>=5&&s.clock-lastWalk>.8){await key('Shift','ShiftLeft');lastWalk=s.clock;}
   if(normal&&s.near?.d<200&&s.mana>=8&&s.clock-lastMagic>1){await key('f','KeyF');lastMagic=s.clock;}
   if(normal&&s.near?.d<80&&s.energy>=14&&s.clock-lastHeavy>2){await key('1','Digit1');lastHeavy=s.clock;}
   if(!observe&&s.clock-lastKey>=.35){await key('x','KeyX');lastKey=s.clock;}
   if(normal&&s.energy<12&&s.near?.d<85&&s.clock-lastWalk>1.2){
     const k=Math.abs(s.near.dx)>Math.abs(s.near.dy)?(s.near.dx>0?'a':'d'):(s.near.dy>0?'w':'s'),code='Key'+k.toUpperCase();keys[k]=(keys[k]||0)+1;
     await c('Input.dispatchKeyEvent',{type:'keyDown',key:k,code});await sleep(350);await c('Input.dispatchKeyEvent',{type:'keyUp',key:k,code});lastWalk=s.clock;
   }
   await sleep(100);
 }while(performance.now()-started<95000);
 const final=await read(),damage=await evaluate('common18.damage'),killed=initial.members.filter(([,hp])=>hp>0).length-final.members.filter(([,hp])=>hp>0).length;
 const observations=await evaluate('({members:common18.members,actions:common18.actions,slowedAt:common18.slowedAt??null})');
 const evidence={mode,sourceSha256:crypto.createHash('sha256').update(raw).digest('hex'),pack,initial,final,damage,packKills:killed,totalKills:final.kills-initialKills,elapsed:final.clock-began,keys,observations,trace};
 fs.writeFileSync(root+dir+'bando-'+mode+'.json',JSON.stringify(evidence,null,2));await capture('pos-correcoes/'+dir+'bando-'+mode);
 console.log(mode,pack,killed,evidence.totalKills,damage,final.hp,final.dead,evidence.elapsed);assert.deepEqual(errors,[]);
};
