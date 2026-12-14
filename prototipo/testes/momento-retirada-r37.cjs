'use strict';
const fs=require('node:fs'), path=require('node:path'), crypto=require('node:crypto');
const {configure,observe}=require('./tres-armas-r36.cjs');

function reading(){
 const s=w36.s, a=s.adv, f=a.visited['188-85'], v=w36.state(s), stairs=PisoCaverna.patamar('ascent');
 const distance=p=>Math.hypot((s.x-p.x)*3072,(s.y-p.y)*2048);
 const panel=document.querySelector('#shade');
 return {...v, panel:panel.hidden?'':panel.dataset.panel, stairs:distance(stairs), run:a.run,floor:a.floor,
   pressure:f.enemies.filter(e=>e.hp>0&&distance(e)<180&&Aventura.sight(s,s,e)).length};
}

module.exports=async({load,evaluate,c,click,press,walk,until,sleep,assert,errors},experiment={})=>{
 const mode=experiment.mode||process.env.PROTO_RETIRADA_R37;
 const limit=experiment.limit??(mode.startsWith('cedo')?1:9);
 const root=path.join(__dirname,'../evidencia/pos-correcoes');
 const out=path.join(root,experiment.out||'campanha-45-r37/retirada');
 fs.mkdirSync(out,{recursive:true});
 const raw=fs.readFileSync(path.join(root,experiment.source||'campanha-45-r35/checkpoint-nivel-77.json'),'utf8');
 await load();
 const cfg=await evaluate('('+configure.toString()+')('+JSON.stringify(raw)+',"arco",'+(experiment.prepareInventory||'null')+')');
 await load();await evaluate('('+observe.toString()+')('+JSON.stringify(cfg.ids)+')');
 await click('#start');await until('!!w36.s');
 const read=()=>evaluate('('+reading.toString()+')()');
 async function option(text){
  return evaluate('(()=>{const button=[...document.querySelectorAll("#panelBody button")].find(b=>b.firstChild?.textContent?.trim()==='+JSON.stringify(text)+');if(button)button.click();return !!button;})()');
 }
 async function navigate(text){
  const v=await read();if(v.panel)await click('#close');
  await press('m','KeyM');assert.ok(await option(text),text);
 }
 const first=await read(),started=Date.now(),samples=[],maneuvers=[],signals=[];
 let decision=null,arrival=null,reentered=null,last=first,lastRoute=0,reroutes=0;
 async function blocked(v,reason='bloqueio'){
  const record={t:v.t,hp:v.hp,energy:v.v,pressure:v.pressure,stairs:v.stairs};
  record.reason=reason;
  if(experiment.escape&&v.options.includes('av:dodge')){
   const heading=experiment.signal&&!maneuvers.some(m=>m.command)?{key:'s'}:await evaluate('('+experiment.escape.toString()+')()'),key=heading.key,code='Key'+key.toUpperCase();
   record.input=key;record.projected=heading;
   await c('Input.dispatchKeyEvent',{type:'keyDown',key,code});await sleep(38);
   await press(' ','Space');await c('Input.dispatchKeyEvent',{type:'keyUp',key,code});
   const after=await read();record.delta=Math.hypot((after.x-v.x)*3072,(after.y-v.y)*2048);record.afterEnergy=after.v;
   const command=await evaluate('w36.cmd.filter(x=>x.id==="av:dodge").at(-1)');if(command&&command.t>=v.t)record.command=command;
  }
  maneuvers.push(record);
 }
 if(experiment.startBlocked){
  decision=first;
  if(!experiment.signal)await blocked(first);
  await navigate('Subir um andar');lastRoute=Date.now();
 }
 while(Date.now()-started<110000){
  const v=last=await read();samples.push({t:v.t,x:v.x,y:v.y,stairs:v.stairs,hp:v.hp,potions:v.stock,pressure:v.pressure,scene:v.scene});
  if(v.dead)break;
  if(v.scene==='farm'){
   arrival=v;await navigate('Caverna');await until("w36.s.scene==='cave'");reentered=await read();break;
  }
  if(v.panel==='ascent'){assert.ok(await option('Retornar à superfície'));continue;}
  if(v.hp<=v.max*.66&&v.stock&&!v.panel)await evaluate('w36.drink()');
  if(!decision&&first.stock-(await read()).stock>=limit){
   decision=await read();await navigate('Subir um andar');lastRoute=Date.now();continue;
  }
  if(decision){
   if(experiment.signal&&!signals.length){
    const signal=await evaluate('('+experiment.signal.toString()+')()');
    if(signal){
     signals.push(signal);
     if(experiment.react&&v.options.includes('av:dodge')){
      await blocked(v,'rasgo');await navigate('Subir um andar');lastRoute=Date.now();
     }
    }
   }
   if(Date.now()-lastRoute>2200&&!v.panel){
    const prev=samples.filter(row=>row.t<=v.t-1.8).at(-1);
    if(prev&&Math.hypot((v.x-prev.x)*3072,(v.y-prev.y)*2048)<6){
     if(experiment.captureBlock){
      await click('#settings');assert.ok(await option('Salvar agora'));
      const saved=await evaluate('localStorage.getItem("cindars-hope.web.v1.campanha")');
      fs.writeFileSync(path.join(out,mode+'-comum.json'),saved);
      fs.writeFileSync(path.join(out,mode+'-origem.json'),JSON.stringify({cfg,first,decision,blocked:v,samples,sourceSha:crypto.createHash('sha256').update(raw).digest('hex')}));
      console.log('Bloqueio salvo',mode,v.hp,v.stairs,v.pressure);return;
     }
     if(experiment.startBlocked)await blocked(v);
     await navigate('Subir um andar');lastRoute=Date.now();reroutes++;
    }
   }
   await sleep(85);continue;
  }
  if(!v.near)break;
  const along=Math.abs(v.dx)>=Math.abs(v.dy),cross=along?v.dy:v.dx;
  const toward=along?v.dx>=0?'d':'a':v.dy>=0?'s':'w',away={a:'d',d:'a',w:'s',s:'w'}[toward];
  if(v.threat!==null&&v.threat>=0&&v.threat<.24&&v.v>=12&&v.options.includes('av:dodge')){
   const code='Key'+away.toUpperCase();await c('Input.dispatchKeyEvent',{type:'keyDown',key:away,code});await press(' ','Space');await c('Input.dispatchKeyEvent',{type:'keyUp',key:away,code});
  }else if(v.visible){
   const shot=['av:slot:0','av:slot:1'].find(id=>v.options.includes(id));
   if(shot&&v.d<215&&Math.abs(cross)<=9){await walk(toward,38);const k=shot==='av:slot:0'?'1':'2';await press(k,'Digit'+k);}
   else if(v.contact&&v.options.includes('av:light'))await press('x','KeyX');
   else if(v.d<68)await walk(away,95);
   else if(!v.contact)await walk(toward,90);
  }else await walk(toward,90);
  await sleep(75);
 }
 const data=await evaluate('({hits:w36.hits,heals:w36.heals,cmd:w36.cmd})');
 if(experiment.restore){
  await click('#settings');assert.ok(await option('Salvar agora'));
  const snapshot=await evaluate('JSON.parse(localStorage.getItem("cindars-hope.web.v1.campanha"))');
  const extract=f=>cfg.ids.map(id=>[id,f.enemies.find(e=>e.id===id).hp]);
  const recorded={floor:snapshot.adv.floor,run:snapshot.adv.run,ko:snapshot.adv.dead,stock:snapshot.bag.item_consumable_potion_hp_small||0,
    hp:snapshot.hp,group:extract(snapshot.adv.visited['188-85'])};
  await load();await evaluate('('+observe.toString()+')('+JSON.stringify(cfg.ids)+')');
  await click('#start');
  let restored;
  if(recorded.ko){
   await until('document.querySelector("#shade").dataset.panel==="corpse"&&!document.querySelector("#shade").hidden');
   restored=await evaluate('(()=>{const s=Estado.carregar("campanha"),a=s.adv;return {hp:s.hp,stock:s.bag.item_consumable_potion_hp_small||0,dead:a.dead,floor:a.floor,run:a.run,goal:'+JSON.stringify(cfg.ids)+'.map(id=>[id,a.visited["188-85"].enemies.find(e=>e.id===id).hp])}})()');
  }else{await until('!!w36.s');restored=await read();}
  assert.equal(recorded.ko,restored.dead);assert.equal(recorded.stock,restored.stock);
  assert.deepEqual(recorded.group,restored.goal);assert.equal(recorded.floor,restored.floor);assert.equal(recorded.run,restored.run);
  data.restore={recorded,after:{hp:restored.hp,stock:restored.stock,ko:restored.dead,run:restored.run,floor:restored.floor,group:restored.goal}};
 }
 const r={mode,sourceSha:crypto.createHash('sha256').update(raw).digest('hex'),limit,decision:!!decision,returned:!!arrival,reentered:!!reentered,
  ko:last.dead,elapsed:(Date.now()-started)/1000,exitTime:arrival&&decision?arrival.t-decision.t:null,remainingHp:last.hp,spent:first.stock-last.stock,
  distanceAtDecision:decision?.stairs,goldChange:last.gold-first.gold,groupAtDecision:decision?.goal,groupAtReturn:reentered?.goal,reroutes};
 fs.writeFileSync(path.join(out,mode+'.json'),JSON.stringify({result:r,cfg,first,decision,arrival,reentered,last,samples,maneuvers,signals,...data}));
 assert.deepEqual(errors,[]);console.log(JSON.stringify(r));
};
