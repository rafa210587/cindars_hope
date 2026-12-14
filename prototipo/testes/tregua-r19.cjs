'use strict';
const fs=require('node:fs'),path=require('node:path');
module.exports=async function({load,evaluate,click,label,press,walk,until,sleep,capture,assert,errors}){
 const mode=process.env.PROTO_TREGUA_R19,legacy=/antigo|remoto/.test(mode),source='prototipo/evidencia/pos-correcoes/campanha-45-r'+(legacy?9:mode.includes('equipado')?18:16)+'/partida-final.json';
 const folder='prototipo/evidencia/pos-correcoes/campanha-45-r19/tregua';fs.mkdirSync(folder,{recursive:true});
 const log={mode,source,steps:[],errors},write=()=>fs.writeFileSync(path.join(folder,mode+'.json'),JSON.stringify(log,null,2));
 const bind=(fn,...args)=>evaluate('('+fn.toString()+')('+args.map(x=>JSON.stringify(x)).join(',')+')');
 const close=async()=>{for(let i=0;i<6&&!await evaluate("document.querySelector('#shade').hidden");i++)await click('#close');};
 const map=async name=>{await close();await press('m','KeyM');await label(name);};
 const ready=async name=>{await until("[...document.querySelectorAll('#panelBody button:not(.blocked):not(:disabled)')].some(b=>b.firstChild?.textContent.trim()==="+JSON.stringify(name)+")",500);await label(name);};
 const read=()=>evaluate('tr19.read()'),note=async action=>{const state=await read();log.steps.push({action,state});write();return state;};
 const options=()=>evaluate("[...document.querySelectorAll('#panelBody button:not(.blocked):not(:disabled)')].map(b=>b.firstChild?.textContent.trim())");
 async function drink(){
  await close();await press('i','KeyI');if((await options()).includes('Mochila'))await label('Mochila');
  while(await evaluate("!!document.querySelector('#bag-prev:enabled')"))await click('#bag-prev');
  for(let i=0;i<20;i++){
   const picked=await evaluate("Array.from(document.querySelectorAll('button[data-slot]')).some(b=>{if(tr19.s.pack[Number(b.dataset.slot)]?.id!=='item_consumable_potion_hp_small')return false;b.click();return true;})");
   if(picked){if((await options()).includes('Consumir'))await label('Consumir');break;}
   if(!await evaluate("!!document.querySelector('#bag-next:enabled')"))break;await click('#bag-next');
  }await close();
 }
 async function stairs(name,action){
  await map(name);for(let i=0;i<900;i++){
   if((await options()).includes(action)){await label(action);await close();return;}
   const s=await read();if(s.dead)throw Error('Derrota antes de '+action);
   if(s.hp<68&&s.potions){await drink();await map(name);}else if(s.imminent&&!s.guard&&s.energy>8)await press('Shift','ShiftLeft');
   if(s.mana>10)await press('f','KeyF');await sleep(80);
  }throw Error('Escada inacessível: '+action);
 }
 async function hook(){await bind(function(){
  const w=window.tr19={};const get=Estado.carregar;Estado.carregar=function(...args){const s=get(...args);if(args[0]==='campanha')w.s=s;return s;};const tick=Aventura.tick;Aventura.tick=function(s,dt){w.s=s;return tick(s,dt);};
  w.read=()=>{const s=w.s,a=s.adv,f=a.visited[a.run+'-'+a.floor],chief=f?.enemies.find(e=>e.type==='enemy_goblin_warchief');
   const data=e=>({id:e.id,type:e.type,hp:e.hp,pack:e.pack||'',distance:Math.round(Math.hypot((e.x-s.x)*3072,(e.y-s.y)*2048)),sight:Aventura.sight(s,s,e),uses:e.uses||0});
   return {scene:s.scene,x:s.x,y:s.y,floor:a.floor,run:a.run,hp:s.hp,dead:!!a.dead,clock:a.clock,mana:s.mana,energy:s.energy,guard:a.guard>a.clock,imminent:f?.enemies.some(e=>e.pending&&e.pending.at-a.clock<.23),weapon:a.right,condition:a.durability[a.right],potions:s.bag.item_consumable_potion_hp_small||0,target:a.target,reach:chief&&Aventura.weaponTargetInReach(s,chief.id),crest:(s.bag.item_accessory_warchief_crest||0)+(s.deliveries?.item_accessory_warchief_crest||0),crestDeliveries:s.deliveries?.item_accessory_warchief_crest||0,feedback:document.querySelector('#toast')?.textContent,duel:s.village.duel||null,done:!!s.village.flags.scq_goblin_truce,chief:chief&&data(chief),members:chief?.pack?f.enemies.filter(e=>e!==chief&&e.pack===chief.pack).map(data):[],others:f?.enemies.filter(e=>e!==chief&&(!chief?.pack||e.pack!==chief.pack)&&e.hp>0&&!e.sealed).map(data).sort((a,b)=>a.distance-b.distance).slice(0,5),options:[...document.querySelectorAll('#panelBody button')].map(b=>b.firstChild?.textContent.trim()).filter(x=>/goblin|trégua|ritual|Duelo/.test(x))};};
 });}
 async function move(id,attack){const direction=await bind(function(id,attack){
  const s=tr19.s,a=s.adv,f=a.visited[a.run+'-'+a.floor],e=f.enemies.find(e=>e.id===id),c=document.querySelector('#world'),r=c.getBoundingClientRect(),m=c.getContext('2d').getTransform();
  const point=p=>({x:(p.x*1536*m.a+m.e)/c.width,y:(p.y*1024*m.d+m.f)/c.height}),on=p=>{const q=point(p);return q.x>.04&&q.x<.96&&q.y>.05&&q.y<.95;},dist=(a,b)=>Math.hypot((a.x-b.x)*3072,(a.y-b.y)*2048);
  if(!attack&&!e.pack){
   const nav=tr19.nav||(tr19.nav={nodes:f.nodes}),candidates=[];
   for(const distance of [150,105])for(let i=0;i<12;i++){
    const angle=i*Math.PI/6,goal={x:e.x+distance*Math.cos(angle)/3072,y:e.y+distance*Math.sin(angle)/2048};
    if(!PisoCaverna.clear(goal.x,goal.y,f.nodes)||!Aventura.sight(s,goal,e))continue;
    candidates.push(goal);
   }
   candidates.sort((a,b)=>dist(s,a)-dist(s,b));
   for(const goal of candidates){
    const path=Mundo.path(nav,s,goal);if(!path.length)continue;
    const dest=on(goal)&&f.enemies.every(o=>!o.hp||dist(o,goal)>36)?goal:path.findLast(p=>on(p)&&dist(s,p)>20&&f.enemies.every(o=>!o.hp||dist(o,p)>36));
    if(!dest)continue;const p=point(dest);c.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0,clientX:r.left+r.width*p.x,clientY:r.top+r.height*p.y}));return;
   }
  }
  let toward=e;if(!on(e)||!Aventura.sight(s,s,e)||!attack){const nav=tr19.nav||(tr19.nav={nodes:f.nodes}),route=Mundo.path(nav,s,e);toward=route.findLast(p=>on(p)&&dist(s,p)>16&&(attack||dist(p,e)>47)&&Aventura.sight(s,s,p));if(!toward&&on(e)&&Aventura.sight(s,s,e)){const d=dist(s,e),k=Math.min(.9,Math.max(0,(d-60)/d));toward={x:s.x+(e.x-s.x)*k,y:s.y+(e.y-s.y)*k};}}
  if(!toward)return;if(!attack&&(!on(e)||!Aventura.sight(s,s,e))&&dist(toward,e)>100&&f.enemies.every(o=>o.hp<=0||dist(toward,o)>48)){const p=point(toward);c.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0,clientX:r.left+r.width*p.x,clientY:r.top+r.height*p.y}));return;}if(!attack){const x=(toward.x-s.x)*3072,y=(toward.y-s.y)*2048;return Math.abs(x)>Math.abs(y)?x>0?'d':'a':y>0?'s':'w';}const p=point(toward);c.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0,clientX:r.left+r.width*p.x,clientY:r.top+r.height*p.y}));
 },id,attack);if(direction)await walk(direction,115);}
 try{
  const raw=fs.readFileSync(source,'utf8');await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(raw)+')');await load();await hook();await click('#start');await until('!!tr19.s');let s=await note('Origem');
  if(mode.includes('remoto')){await map('Preparar combate');s=await note('Ações no andar 84 sem chefe');if(mode.startsWith('antes')){await label('Desafiar o chefe goblin');await note('Ritual aceito à distância');}else assert.ok(!s.options.includes('Desafiar o chefe goblin'));return;}
  if(mode.includes('compras')){
   await map('Cindar’s Hope');await until("tr19.s.scene==='town'");await map('Mercado');await until("document.querySelector('#shade').dataset.panel==='market'&&!document.querySelector('#shade').hidden",600);
   for(let i=0;i<80&&(await read()).potions<10;i++){
    const selector='[data-pair-source=shop][data-pair-item=item_consumable_potion_hp_small]';
    if(await evaluate('!!document.querySelector('+JSON.stringify(selector)+')'))await click(selector);
    const ops=await options(),shop=await evaluate('tr19.s.village.shop');
    const item=ops.find(x=>/^Comprar · Poção (pequena )?de vida$/i.test(x))||(shop!=='shop_general_store'&&(ops.find(x=>x==='Banca de mantimentos')||ops.find(x=>x==='Escolher comerciante')))||ops.find(x=>x==='Ver mercadorias')||ops.find(x=>x==='Aguardar 1 hora')||ops.find(x=>x==='Banca de mantimentos');
    if(!item)throw Error('Sem acesso à banca: '+ops);await label(item);
   }
   await note('Compra de provisões');await map('Fazenda');await until("tr19.s.scene==='farm'");
   await close();await press('i','KeyI');await ready('Equipamento e reparo');const bow=(await options()).find(x=>/^Principal · Arco básico/.test(x));assert.ok(bow);await label(bow);await close();
  }
  if(mode.includes('equipado')){
   await close();await press('i','KeyI');await ready('Equipamento e reparo');const bow=(await options()).find(x=>/^Principal · Arco .*mete[oó]rico/i.test(x));assert.ok(bow,JSON.stringify(await options()));await label(bow);await close();
  }
  if(mode.includes('guarda')||mode.includes('equipado')||mode.includes('compras')||legacy){await close();await press('k','KeyK');await evaluate("(()=>{const p=document.querySelector('#prepared-spell');p.value='spell_arcane_barrier';p.dispatchEvent(new Event('change',{bubbles:true}));})()");await close();}
  if(s.scene!=='cave'){await map('Caverna');await until("tr19.s.scene==='cave'");}
  if(legacy){for(const n of [83,82]){await stairs('Subir um andar','Subir ao andar '+n);await note('Andar '+n);}}
  else {await map('Subir um andar');await ready('Marco · andar 85');await close();}
  s=await note('Encontro encontrado');assert.ok(s.chief);if(mode.includes('guarda')||mode.includes('equipado')||mode.includes('compras')||legacy)await press('f','KeyF');
  for(let i=0;i<200&&!s.dead&&(s.chief.distance>190||!s.chief.sight);i++){if(s.hp<78&&s.potions)await drink();if(s.imminent&&!s.guard&&s.energy>7)await press('Shift','ShiftLeft');await move(s.chief.id,false);await sleep(legacy?160:40);s=await read();}
  await map('Preparar combate');await note('Chefe ao alcance');await ready('Desafiar o chefe goblin');await note('Desafio aceito');await capture('pos-correcoes/campanha-45-r19/tregua/'+mode+'-desafio');await close();
  s=await read();
  if(legacy){
   await click('#settings');await label('Salvar agora');const stored=await evaluate("localStorage.getItem('cindars-hope.web.v1.campanha')");
   fs.writeFileSync(path.join(folder,'legado-apos-desafio-save.json'),stored);await close();
   await press('k','KeyK');await evaluate("(()=>{const p=document.querySelector('#prepared-spell');p.value='arcane_projectile';p.dispatchEvent(new Event('change',{bubbles:true}));})()");await close();
   await map('Preparar combate');if((await options()).includes('Recuperar o fôlego'))await label('Recuperar o fôlego');await close();
  }
  if(mode.includes('estranho')){
   const foe=s.others.find(e=>e.sight&&e.distance<200);assert.ok(foe);await note('Criatura alheia próxima: '+foe.id);
   const inspect=()=>bind(id=>{const s=tr19.s,a=s.adv;return a.visited[a.run+'-'+a.floor].enemies.find(e=>e.id===id).hp;},foe.id);
   for(let i=0;i<100&&await inspect()>0&&!s.dead;i++){
    if(s.hp<74&&s.potions)await drink();await move(foe.id,true);if((await read()).target===foe.id)await press('q','KeyQ');
    await sleep(100);s=await read();
   }
   log.other={id:foe.id,type:foe.type,hp:await inspect()};await note('Abate de outro grupo');assert.equal(log.other.hp,0);assert.equal(s.duel.outcome,'active');return;
  }
  const toKill=mode.includes('falha')?s.members[0]:s.chief;assert.ok(toKill);
  for(let i=0;i<180&&!s.dead&&s.duel?.outcome==='active';i++){
    if(s.hp<74&&s.potions)await drink();if(!legacy&&s.imminent&&!s.guard&&s.energy>7)await press('Shift','ShiftLeft');
    if(mode.includes('falha')){if(i%3===0)await move(toKill.id,true);}else if(!s.reach)await move(toKill.id,false);
    if(!mode.includes('falha')){if(s.mana>=10)await press('f','KeyF');if(s.reach)await press('q','KeyQ');if(i===0||legacy&&i%10===0)await press('1','Digit1');}
    await sleep(82);s=await read();
  }
  s=await note('Resolução do combate');if(mode.includes('falha')){assert.equal(s.duel.outcome,'failed');assert.equal(s.crest,0);return;}
  assert.equal(s.duel.outcome,'won');await map('Preparar combate');await ready('Firmar trégua com o bando');s=await note('Pagamento');assert.equal(s.crest,1);assert.ok(s.done);
  await close();await click('#settings');await label('Salvar agora');await load();await hook();await click('#start');await until('!!tr19.s');await map('Preparar combate');s=await note('Reaberto');assert.equal(s.crest,1);assert.ok(s.done&&!s.options.includes('Firmar trégua com o bando'));await capture('pos-correcoes/campanha-45-r19/tregua/'+mode+'-concluido');assert.deepEqual(errors,[]);
 }catch(e){log.failure=e.message;try{await note('Interrupção');}catch{}throw e;}finally{write();}
};


