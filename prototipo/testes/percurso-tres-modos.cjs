'use strict';
// PROTO_PERCURSO_TRES=1 MODE=pc|pad|touch node prototipo/testes/navegador.cjs
// Opcional: PROTO_PERFIL_DE_TESTE=cindar-playtest-xxxxxx retoma o mesmo perfil de teste.
// PROTO_TREINAR=1 na retomada tenta investir em força e treinar Pegada de Ferro.
// Roteiro padrão de descida sem presets nem despachos diretos.
// PROTO_DESFECHO_ISOLADO=1 separa explicitamente o teste do final com save anterior.
// PROTO_VENDA_ISOLADA=1 percorre plantio e venda a partir de uma campanha nova.
// A ponte observa posição e HP da própria campanha entre autosaves.
module.exports=async function({c,load,viewport,evaluate:e,press,until,sleep,stored,errors}){
 const mode=process.env.MODE;
 if(!['pc','touch','pad'].includes(mode))throw Error('MODE=pc, touch ou pad');
 const start=Date.now();
 const fs=require('node:fs'),path=require('node:path');
 const folder=path.resolve(__dirname,'../../.tmp/percurso');
 fs.mkdirSync(folder,{recursive:true});
 const duration=Number(process.env.DURATION_MS||900000);
 if(!Number.isFinite(duration)||duration<1000)throw Error('DURATION_MS inválido');
 const report=(event,state)=>console.log(JSON.stringify({event,mode,seconds:Math.round((Date.now()-start)/1000),...state}));
 await c('Page.addScriptToEvaluateOnNewDocument',{source:`
   let worldObserver;Object.defineProperty(window,'Mundo',{get:()=>worldObserver,set(api){
     worldObserver=api;const mount=api.mount;api.mount=(cv,game)=>{window.liveRun=game.state;return mount(cv,game)};
   }});`});
 await load();
 // Rodada isolada. Nunca substituir um perfil de retomada com um checkpoint.
 const finale=process.env.PROTO_DESFECHO_ISOLADO==='1';
 if(finale){
   if(process.env.PROTO_PERFIL_DE_TESTE||await stored())throw Error('Desfecho exige perfil vazio');
   const file=path.resolve(__dirname,'../evidencia/pos-correcoes/campanha-45-r17/arquivista-provisoes/travessia-101-checkpoint.json');
   if(fs.existsSync(file)){
     const raw=fs.readFileSync(file,'utf8');
     await e('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(raw)+')');
     report('checkpoint do Arquivista',{});
   }else{
     await e(`(()=>{const s=Estado.novo();s.intro=-1;s.tutorial=false;Aventura.preset(s,'av-end');
       s.x=.356;s.y=.301;return Estado.salvar(s,'campanha')})()`);
     report('preset av-end',{});
   }
   await load();
 }
 const prior=await stored();
 if(!!prior!==(finale||!!process.env.PROTO_PERFIL_DE_TESTE))throw Error('Perfil novo ou retomada incompatível com a partida');
 const frame=()=>e('new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(1))))');
 const connect=()=>e(`window.pad={index:0,connected:true,axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false}))};
   Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]});true`);
 if(mode==='pad')await connect();
 if(mode==='touch'){
   await c('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
   await viewport(390,844);await sleep(400);
 }
 async function btn(i){
   for(const on of [true,false]){await e('pad.buttons['+i+'].pressed='+on);await frame()}
 }
 const center=sel=>e('(()=>{const r=document.querySelector('+JSON.stringify(sel)+').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()');
 async function point(sel,p=undefined){
   p??=await center(sel);
   if(mode==='touch'){
     for(const type of ['touchStart','touchEnd'])await c('Input.dispatchTouchEvent',{type,touchPoints:type==='touchStart'?[p]:[]});
   }else for(const type of ['mousePressed','mouseReleased'])await c('Input.dispatchMouseEvent',{type,...p,button:'left',clickCount:1});
   await frame();
 }
 async function select(name){
   const match=/^[#.]/.test(name)?'b.matches('+JSON.stringify(name)+')':'b.firstChild?.textContent.trim()==='+JSON.stringify(name)+(name==='Cindar’s Hope'?' && b.closest(".linkset")':'');
   const idx=await e('Array.from(document.querySelectorAll("#panelBody button,#panelBody summary")).findIndex(b=>'+match+' && b.getClientRects().length && !b.disabled && !b.classList.contains("blocked"))');
   if(idx<0)throw Error(name+' ausente '+await e('document.getElementById("panelBody").innerText.slice(0,400)'));
   const target='document.querySelectorAll("#panelBody button,#panelBody summary")['+idx+']';
   if(mode==='pad'){
     for(let i=0;i<90;i++){
       if(await e(target+'===document.activeElement')){
         if(process.env.PROTO_VENDA_ISOLADA)report('foco',{name,rb:i});
         return btn(0);
       }
       await btn(5);
     }
   }else for(let i=0;i<16;i++){
     const p=await e('(()=>{const r='+target+'.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()');
     if(await e(target+'.contains(document.elementFromPoint('+p.x+','+p.y+'))')){
       return point(null,p);
     }
     const q=await center('#panelBody'),d=Math.sign(p.y-q.y);
     if(mode==='touch'){
       for(let j=0;j<=6;j++){await c('Input.dispatchTouchEvent',{type:j?'touchMove':'touchStart',touchPoints:[{x:q.x,y:q.y+d*(92-30*j)}]});await sleep(35)}
       await c('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
     }else await c('Input.dispatchMouseEvent',{type:'mouseWheel',...q,deltaY:d*220,deltaX:0});
     await sleep(350);
   }
   throw Error('Foco não alcançou '+name);
 }
 const command=(button,key,code,sel)=>mode==='pad'?btn(button):mode==='touch'?point(sel):press(key,code);
 async function close(){if(await e('!document.querySelector("#shade").hidden'))await command(1,'Escape','Escape','#close')}
 async function tab(n){
   if(mode==='pad'){
     await btn(8);
     for(let i=1;i<n;i++)await btn(5);
     await btn(0);
   }else if(mode==='touch'){
     if(!await e('document.querySelector("#dockMenus").open'))await point('#dockMenus summary');
     await point('#tools button:nth-child('+n+')');
   }else if(n===2)await press('k','KeyK');
   else await press('u','KeyU');
 }
 async function train(){
   try{
     await tab(2);
     for(let i=0;i<6&&await e('!!document.querySelector("#attribute-strength:enabled")');i++)await select('#attribute-strength');
     await close();
     await tab(3);
     if(await e('!document.querySelector("#treinos-anteriores").open'))await select('Treinos anteriores e especializações');
     await until('document.querySelector("#treinos-anteriores").open',20);
     await select('#tree-melee');
     // Em retrato o seletor é nativo do SO. Girar expõe a lista sem injetar um valor.
     if(mode==='touch'){await viewport(844,390);await sleep(400)}
     await select('#skill-melee_iron_grip');
     if(await e('!!document.querySelector("#skill-confirm:enabled")'))await select('#skill-confirm');
   }finally{
     if(mode==='touch'){await viewport(390,844);await sleep(350)}
     await close();
   }
   report('treino',await e('({strength:liveRun().adv.attributes?.strength,free:Aventura.attributePoints(liveRun()),grip:liveRun().adv.ranks.melee_iron_grip})'));
 }
 async function route(name){
   await close();
   if(mode==='touch'&&!await e('document.querySelector("#dockMenus").open'))await point('#dockMenus summary');
   await command(10,'m','KeyM','#tools button:last-child');
   await until('!document.querySelector("#shade").hidden && !!document.querySelector("#atlas-pin")',24);
   await select(name);
 }
 const snapshot=()=>e(`(()=>{const s=liveRun(),a=s.adv,f=a.visited[a.run+'-'+a.floor];
 const close=Math.min(...(f?.enemies||[]).filter(x=>x.hp>0&&!x.neutral&&!x.sealed).map(x=>Math.round(Math.hypot((s.x-x.x)*3072,(s.y-x.y)*2048))));
 const boss=f?.enemies.find(x=>x.boss&&x.hp>0);
 return {scene:s.scene,floor:a.floor,level:s.level,hp:s.hp,xp:s.xp,energy:Math.round(s.energy),x:s.x.toFixed(3),y:s.y.toFixed(3),
   kills:Object.values(a.kills).reduce((x,y)=>x+y,0),dead:a.dead,ending:a.ending,close,
   boss:boss?.type,bossHp:boss?.hp,weapon:a.right,integrity:a.durability[a.right],run:a.run,
   potions:Object.entries(s.bag).filter(([id])=>id.includes('potion_hp')).reduce((sum,[,n])=>sum+n,0),
   panel:document.querySelector('#shade').hidden?'':document.querySelector('#shade').dataset.panel}})()`);
 const play=()=>mode==='pad'?btn(0):point('#start');
 if(prior)await play();
 else if(mode==='pad')for(let i=0;i<5;i++)await btn(0);
 else{await point('#start');await select('Continuar');await select('Pular introdução')}
 await sleep(350);
 report(prior?'retomada':'início',await snapshot());
 if(finale){
   const choice=process.env.PROTO_DESTINO||'protect',verb={protect:'Proteger',seal:'Selar',use:'Usar'}[choice];
   if(!verb)throw Error('Destino inválido');
   if(process.env.PROTO_TREINAR==='1')await train();
   await command(0,'e','KeyE','#interact');
   await until('!document.querySelector("#shade").hidden && document.querySelector("#shade").dataset.panel==="shrine"',320);
   await select('Destino da Fonte');
   await select(verb+' a Fonte');
   await select('Confirmar · '+verb);
   await until('Estado.carregar("campanha").adv.ending==='+JSON.stringify(choice));
   await load();if(mode==='pad')await connect();await play();await sleep(400);
   const end=await snapshot();
   if(end.ending!==choice||errors.length)throw Error('Desfecho não persistiu '+errors.join(' '));
   report('desfecho isolado reaberto',end);
   return;
 }
 if(process.env.PROTO_VENDA_ISOLADA==='1'){
   if(prior)throw Error('Venda exige nova campanha');
   const panel=id=>until('!document.querySelector("#shade").hidden && document.querySelector("#shade").dataset.panel==='+JSON.stringify(id));
   await route('Canteiros');await panel('plots');
   for(const label of ['Preparar a terra','Plantar Semente de trigo','Regar'])await select(label);
   if(!(await stored()).village.plots[0].watered)throw Error('Canteiro não regado');
   await route('Cindar’s Hope');await until('liveRun().scene==="town"');
   await route('Mercado');await panel('market');
   await select('Aguardar 1 hora');await select('Vender da mochila');
   const gold=(await stored()).gold;
   await select('.sale-stack:has(input[aria-label*="Semente de trigo"]) .sale-step button:nth-child(3)');
   await select('#market-sell-confirm');
   const after=(await stored()).gold;
   if(after<=gold||errors.length)throw Error('Falha de venda '+errors.join(' '));
   report('plantio, rega, viagem e venda',{gold,after});
   return;
 }
 if(!prior)await route('Caverna');
 await until('liveRun().scene==="cave"',30);
 if(prior&&!prior.adv.dead&&process.env.PROTO_TREINAR==='1')await train();
 let lastAction=0,lastReport=0,prev='',reason='limite de tempo';
 try{
 while(Date.now()-start<duration){
   const s=await snapshot(),change=[s.floor,s.kills,s.panel,s.hp].join('/');
   if(change!==prev||Date.now()-lastReport>10000){report('estado',s);prev=change;lastReport=Date.now()}
   if(s.dead||s.ending||s.scene!=='cave'){reason=s.dead?'derrota':s.ending?'final':'retorno à superfície';break}
   if(s.panel==='descent'){
     const name='Descer ao andar '+(s.floor+1);
     const guard=await e('document.querySelector("#panelBody").innerText');
     if(guard.includes('Derrote o guardião')){
       report('guardião bloqueando descida',{...s,text:guard});
       await close();await route('Combate');lastAction=Date.now();
     }else{await select(name);await close();lastAction=0}
   }else if(s.panel){await close()}
   else if(s.close!==null&&s.close<135){
     if(s.hp<45&&s.potions>0)await command(12,'z','KeyZ','[data-dose="0"]');
     if(await e('liveRun().adv.dead || !document.querySelector("#shade").hidden'))continue;
     await command(2,'x','KeyX','[data-touch-action=light]');
   }else if(Date.now()-lastAction>12000){
     await route('Descer um andar');lastAction=Date.now();
   }
   await sleep(205);
 }
 report(reason,await snapshot());
 if(reason==='derrota'){
   const fallen=await stored();
   fs.writeFileSync(path.join(folder,mode+'-ko.json'),JSON.stringify(fallen));
   if(await e('document.querySelector("#shade").dataset.panel!=="corpse"'))await close();
   await until('!document.querySelector("#shade").hidden && document.querySelector("#shade").dataset.panel==="corpse"');
   if(mode==='touch')await sleep(400);
   await select('Despertar na Fonte');
   await until('!liveRun().adv.dead && liveRun().hp>0 && liveRun().adv.floor===1');
   report('despertou',await snapshot());
   await load();
   if(mode==='pad')await connect();
   await play();await sleep(400);
   const back=await snapshot();
   if(back.dead||back.hp<=0||back.floor!==1||back.level!==fallen.level)throw Error('Retomada inconsistente');
   report('reabriu após derrota',back);
 }
 }finally{
   fs.writeFileSync(path.join(folder,mode+'-save.json'),JSON.stringify(await stored()));
 }
 if(errors.length)throw Error(errors.join('\n'));
};
