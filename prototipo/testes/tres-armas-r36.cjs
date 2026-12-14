'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
function configure(raw,weapon,prepareInventory){
  const s=Estado.carregar('teste',{getItem:()=>raw}),a=s.adv,kit={espada:'weapon_sword_steel',arco:'weapon_bow_meteoric',magia:'weapon_staff_meteoric'}[weapon];
  const log=[Estado.dispatch(s,'av:right:'+kit)];
  if(weapon==='arco')for(const [i,id] of ['skill_ranged_bleeding_arrow','skill_ranged_line_piercer'].entries())log.push(Estado.dispatch(s,'av:equipSkill:'+i+':'+id));
  if(a.right!==kit||weapon==='arco'&&a.slots[0]!=='skill_ranged_bleeding_arrow')throw Error('Não equipou '+JSON.stringify(log));
  if(prepareInventory)prepareInventory(s,log);
  if(!Estado.salvar(s,'campanha'))throw Error('Falha de gravação');
  const f=a.visited[a.run+'-'+a.floor],ids=f.enemies.filter(e=>e.pack==='188-85-b4'&&e.hp>0).map(e=>e.id);
  return {weapon:kit,log,run:a.run,floor:a.floor,ids,ranks:a.ranks,attrs:a.attributes,armor:a.worn,skills:a.slots,spell:a.spell,level:s.level,hp:s.hp,mana:s.mana,energy:s.energy,stock:s.bag,gold:s.gold,
    pos:[s.x,s.y],clock:a.clock,roster:f.enemies.map(e=>[e.id,e.hp,e.x,e.y,e.pending?.id]),stats:Object.fromEntries(Aventura.stats(s).map(r=>[r.id,r.value]))};
}
function observe(ids){
 const q=window.w36={cmd:[],hits:[],ticks:[],heals:[]},tick=Aventura.tick,act=Aventura.act,seen=new WeakSet();
 q.state=s=>{const a=s.adv,f=a.visited['188-85'],group=f.enemies.filter(e=>ids.includes(e.id)),dist=e=>Math.hypot((s.x-e.x)*3072,(s.y-e.y)*2048);
  const alive=group.filter(e=>e.hp>0),near=alive.filter(e=>Aventura.sight(s,s,e)).sort((l,r)=>dist(l)-dist(r))[0]||alive.sort((l,r)=>dist(l)-dist(r))[0];
  const mobs=f.enemies.filter(e=>e.hp>0&&Aventura.sight(s,s,e)),threat=mobs.filter(e=>e.pending&&dist(e)<150).map(e=>e.pending.at-a.clock).sort((l,r)=>l-r)[0];
  return {t:a.clock,hp:s.hp,max:Aventura.limits(s).hp,v:s.energy,m:s.mana,x:s.x,y:s.y,dead:a.dead,scene:s.scene,goal:group.map(e=>[e.id,e.hp]),near:near?.id,d:near?dist(near):0,dx:near?(near.x-s.x)*3072:0,dy:near?(near.y-s.y)*2048:0,
   heading:a.heading,visible:!!near&&Aventura.sight(s,s,near),contact:!!near&&Aventura.weaponTargetInReach(s,near.id),threat:threat??null,options:a.dead?[]:Aventura.actions(s,'battle').filter(v=>!v.disabled).map(v=>v.id),
   stock:s.bag.item_consumable_potion_hp_small||0,arrows:s.bag.item_ammo_arrow_wood||0,cast:a.pendingSpell?.id,kills:Object.values(a.kills).reduce((x,y)=>x+y,0),gold:s.gold,integrity:a.durability[a.right]??0};};
 const collect=s=>{for(const e of Aventura.effects(s))if(!seen.has(e)){seen.add(e);if(e.kind==='impact'&&e.amount>0&&s.adv.clock>q.initialT)q.hits.push({t:s.adv.clock,actor:e.actor,id:e.art,target:e.target,n:e.amount});}};
 Aventura.tick=(s,dt)=>{q.s=s;q.initialT??=s.adv.clock;const r=tick(s,dt),v=q.state(s);collect(s);q.ticks.push([v.t,v.hp,v.v,v.m,v.stock,v.d,v.arrows,v.contact]);return r;};
 Aventura.act=(s,id)=>{const before=q.state(s),r=act(s,id),after=q.state(s);const command={id,r,t:before.t,m:before.m-after.m,v:before.v-after.v,arrows:before.arrows-after.arrows};
  if(id==='av:dodge')command.movement={x:(after.x-before.x)*3072,y:(after.y-before.y)*2048};
  q.cmd.push(command);collect(s);return r;};
 q.drink=()=>{const s=q.s,max=Aventura.limits(s).hp,i=s.quick.indexOf('item_consumable_potion_hp_small');if(s.hp>max*.66||s.adv.dead||!s.bag.item_consumable_potion_hp_small||i<0)return;
  const hp=s.hp,n=s.bag.item_consumable_potion_hp_small;document.querySelector('#quickHud button[title="Atalho '+(i+1)+'"]').click();if((s.bag.item_consumable_potion_hp_small||0)<n)q.heals.push({t:s.adv.clock,before:hp,after:s.hp});};
}
module.exports=async({load,evaluate,c,click,press,walk,until,sleep,assert,errors})=>{
 const mode=process.env.PROTO_ARMAS_R36,[weapon]=mode.split('-'),base=path.join(__dirname,'../evidencia/pos-correcoes'),dir=path.join(base,'campanha-45-r36/armas');fs.mkdirSync(dir,{recursive:true});
 const raw=fs.readFileSync(path.join(base,'campanha-45-r35/checkpoint-nivel-77.json'),'utf8');await load();const cfg=await evaluate('('+configure.toString()+')('+JSON.stringify(raw)+','+JSON.stringify(weapon)+')');
 assert.equal(cfg.ids.length,5);await load();await evaluate('('+observe.toString()+')('+JSON.stringify(cfg.ids)+')');await click('#start');await until('!!w36.s');
 const state=()=>evaluate('w36.state(w36.s)'),first=await state(),start=Date.now(),axis=(x,y)=>Math.abs(x)>=Math.abs(y)?x>=0?'d':'a':y>=0?'s':'w';
 let retreat=false,guard=-1e6,approach=null;
 if(mode.startsWith('arco-atira-distancia-')){
  const threshold=mode.includes('-85px-')?85:120;
  const spacing=()=>evaluate(`(()=>{
   const s=w36.s,f=s.adv.visited['188-85'],alive=f.enemies.filter(e=>e.hp>0);
   const dist=(p,e)=>Math.hypot((p.x-e.x)*3072,(p.y-e.y)*2048);
   const closest=p=>Math.min(...alive.map(e=>dist(p,e)));
   const v=w36.state(s),candidates=[['w',0,-1],['d',1,0],['s',0,1],['a',-1,0]].map(([key,x,y])=>{
    const p={x:s.x+x*90/3072,y:s.y+y*90/2048};
    return {key,score:Aventura.sight(s,s,p)?closest(p):-1000};
   }).sort((a,b)=>b.score-a.score);
   return {nearest:closest(s),group:v.d,visible:v.visible,hp:v.hp,stock:v.stock,vigor:v.v,t:v.t,goal:v.goal,x:s.x,y:s.y,key:candidates[0].key};
  })()`);
  const entry=await spacing();let current=entry;
  const steps=[];
  while(current.t-entry.t<8&&current.hp>0&&!(current.nearest>=threshold&&current.visible&&current.group<=208)){
   const key=current.key,code='Key'+key.toUpperCase(),v=await state();
   await c('Input.dispatchKeyEvent',{type:'keyDown',key,code});await sleep(55);
   if(v.options.includes('av:dodge')&&v.v>=16)await press(' ','Space');
   await sleep(110);await c('Input.dispatchKeyEvent',{type:'keyUp',key,code});
   current=await spacing();steps.push(current);
  }
  approach={threshold,entry,atFirstAttack:current,steps,reached:current.nearest>=threshold&&current.visible&&current.group<=208};
 }
 for(let i=0;Date.now()-start<90000&&i<2400;i++){
  const v=await state();if(v.dead||!v.near)break;
  if(v.hp<=v.max*.66&&v.stock)await evaluate('w36.drink()');
  if(!v.stock&&v.hp<=v.max*.35&&!retreat){
    await press('m','KeyM');await evaluate('[...document.querySelectorAll("#panelBody .linkset button")].find(b=>b.firstChild.textContent.trim()==="Subir um andar").click()');retreat=true;
  }
  if(retreat){if(await evaluate('!document.querySelector("#shade").hidden&&document.querySelector("#shade").dataset.panel==="ascent"')){await evaluate('[...document.querySelectorAll("#panelBody button")].find(b=>b.firstChild.textContent.trim()==="Retornar à superfície").click()');break;}await sleep(100);continue;}
  if(v.cast){await sleep(75);continue;}
  const toward=axis(v.dx,v.dy),away={a:'d',d:'a',w:'s',s:'w'}[toward];
  if(v.threat!==null&&v.threat>=0&&v.threat<.24&&v.v>=12&&v.options.includes('av:dodge')){
    await c('Input.dispatchKeyEvent',{type:'keyDown',key:away,code:'Key'+away.toUpperCase()});await press(' ','Space');await c('Input.dispatchKeyEvent',{type:'keyUp',key:away,code:'Key'+away.toUpperCase()});
  }else if(v.threat!==null&&v.threat>=0&&v.threat<.24&&v.v>=7&&v.t-guard>.7){
    guard=v.t;await c('Input.dispatchKeyEvent',{type:'keyDown',key:'Shift',code:'ShiftLeft'});await sleep(v.threat*1000+35);await c('Input.dispatchKeyEvent',{type:'keyUp',key:'Shift',code:'ShiftLeft'});
  }else if(weapon==='magia'&&v.visible&&v.d<=180&&['av:slot:0','av:slot:1','av:magic','av:slot:3'].some(id=>v.options.includes(id))){
    const [id,key,code]=[['av:slot:0','1','Digit1'],['av:slot:1','2','Digit2'],['av:magic','f','KeyF'],['av:slot:3','4','Digit4']].find(([id])=>v.options.includes(id));await press(key,code);
  }else if(weapon==='arco'&&v.visible){
    const along=Math.abs(v.dx)>Math.abs(v.dy),cross=along?v.dy:v.dx,shot=['av:slot:0','av:slot:1'].find(id=>v.options.includes(id));
    const fireFirst=mode.startsWith('arco-atira-');
    if(v.d<68&&v.v>=6&&(!fireFirst||!v.options.includes('av:light')&&!(shot&&Math.abs(cross)<=9))){await walk(away,95);}
    else if(shot&&v.d<=215&&Math.abs(cross)<=9){await walk(toward,38);const k=shot==='av:slot:0'?'1':'2';await press(k,'Digit'+k);}
    else if(v.contact&&v.options.includes('av:light'))await press('x','KeyX');
    else if(shot&&Math.abs(cross)>9)await walk(along?(cross>0?'s':'w'):(cross>0?'d':'a'),70);
    else if(!v.contact)await walk(toward,100);
  }else if(v.contact&&v.options.includes('av:heavy')&&v.v>=18)await press('q','KeyQ');
  else if(v.contact&&v.options.includes('av:light'))await press('x','KeyX');
  else if(!v.contact){
   const next=await evaluate(`(()=>{const s=w36.s,f=s.adv.visited['188-85'],e=f.enemies.find(e=>e.id===w36.state(s).near);return Mundo.path({nodes:f.nodes},s,e,null,true).find(p=>Math.hypot((p.x-s.x)*3072,(p.y-s.y)*2048)>8)||e;})()`);
   await walk(axis((next.x-v.x)*3072,(next.y-v.y)*2048),95);
  }
  await sleep(70);
 }
 const data=await evaluate('({last:w36.state(w36.s),cmd:w36.cmd,hits:w36.hits,ticks:w36.ticks,heals:w36.heals})'),last=data.last,healing=data.heals.reduce((n,h)=>n+h.after-h.before,0);
 const accepted=k=>data.cmd.filter(c=>c.id===k&&!/Recarga|insuficiente|indisponível/i.test(c.r));
 const result={mode,weapon,sourceSha:crypto.createHash('sha256').update(raw).digest('hex'),win:last.goal.every(e=>!e[1]),retreated:last.scene==='farm',retreatAttempt:retreat,died:last.dead,timeout:last.scene==='cave'&&!last.dead&&last.goal.some(e=>e[1]>0),
   clock:last.t-first.t,wall:(Date.now()-start)/1000,finalHp:last.hp,minHP:Math.min(...data.ticks.map(t=>t[1])),groupKills:last.goal.filter(e=>e[1]<=0).length,allKills:last.kills-first.kills,
   damage:data.hits.filter(h=>h.target!=='player').reduce((n,h)=>n+h.n,0),objectiveDamage:first.goal.reduce((n,e)=>n+e[1],0)-last.goal.reduce((n,e)=>n+e[1],0),healing,potions:data.heals.length,arrows:data.cmd.reduce((n,c)=>n+Math.max(0,c.arrows),0),
   mana:data.cmd.reduce((n,c)=>n+Math.max(0,c.m),0),vigor:data.cmd.reduce((n,c)=>n+Math.max(0,c.v),0),dodges:accepted('av:dodge').length,guards:accepted('av:block').length};
 fs.writeFileSync(path.join(dir,mode+'.json'),JSON.stringify({result,cfg,first,approach,...data}));assert.deepEqual(errors,[]);console.log(JSON.stringify(result));
};
module.exports.configure = configure;
module.exports.observe = observe;
