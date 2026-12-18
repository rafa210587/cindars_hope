'use strict';
module.exports=async function({c,load,viewport,evaluate,until,sleep,capture,stored,assert,errors}){
 const inject=()=>evaluate(`(()=>{
   window.pad={index:0,connected:true,axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false}))};
   Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]});
   const dispatch=Estado.dispatch;
   window.runs=[];Estado.dispatch=(s,id)=>{runs.push(id);return dispatch(s,id)};
 })()`);
 const button=async(i,ms=0)=>{
   await evaluate('pad.buttons['+i+'].pressed=true');
   await frames();if(ms)await sleep(ms);
   await evaluate('pad.buttons['+i+'].pressed=false');await frames();
 };
 const frames=()=>evaluate('new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(true))))');
 const modal=id=>until('!document.querySelector("#shade").hidden && document.querySelector("#shade").dataset.panel==='+JSON.stringify(id),25);
 await viewport(1280,800);await inject();await button(0);await modal('intro');
 for(let i=0;i<6&&await evaluate('!document.querySelector("#shade").hidden');i++)await button(0);
 await until('document.querySelector("#shade").hidden',20);
 await button(9);await modal('inventory');
 await button(1);await button(8);await button(0);await modal('inventory');await button(1);
 await button(2);await until('!document.querySelector(".rural-box").hidden',20);
 await button(5);await button(2);
 await evaluate(`(()=>{
   const s=Estado.novo();s.tutorial=false;s.intro=-1;Aventura.preset(s,'av-cave');
   const a=s.adv,f=a.visited[a.run+'-'+a.floor];f.enemies=[];s.hp=55;s.mana=40;
   for(const n of ['hp_small','mp_small','hp_medium'])s.bag['item_consumable_potion_'+n]=4;
   Mochila.sync(s,true);s.quick=['item_consumable_potion_hp_medium','item_consumable_potion_mp_small',null,null,null,null];
   a.slots=['M06','S06','C24','S16'].map(id=>{const d=Grimorio.catalog[id];a.ranks[d.storage]=1;return d.action});
   if(!Estado.salvar(s,'campanha'))throw Error('save');
 })()`);
 await load();await inject();await button(0);
 await until('document.querySelector("#touchDeck").classList.contains("in-cave")',25);
 await button(12);await until('runs.includes("pack:food:item_consumable_potion_hp_small")',20);
 await sleep(550);await evaluate('pad.buttons[7].pressed=true');await button(0);
 await evaluate('pad.buttons[7].pressed=false');await frames();
 assert.ok(await evaluate('runs.includes("av:slot:0")'));
 await button(3);assert.ok(await evaluate('runs.includes("av:heavy")'));
 await evaluate('pad.buttons[12].pressed=true');await until('!document.querySelector(".roda-itens").hidden',30);
 await evaluate('pad.axes[3]=-1');await frames();await capture('controle-roda','png');
 await evaluate('pad.buttons[12].pressed=false;pad.axes[3]=0');await frames();
 assert.equal(await evaluate('Estado.lerExtra("controles-v1",{}).belt[0]'),0);
 await evaluate('pad.buttons[4].pressed=true');await frames();await evaluate('pad.connected=false');await frames();
 assert.ok(await evaluate('!document.body.classList.contains("usando-pad")'));
 await c('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
 await viewport(844,390);await until('matchMedia("(any-pointer: coarse)").matches');
 const rect=sel=>evaluate('(()=>{const b=document.querySelector('+JSON.stringify(sel)+').getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2}})()');
 const tap=(type,pts)=>c('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:pts});
 await sleep(400);await capture('controle-toque','png');
 const stick=await rect('#moveStick'),dash=await rect('[data-touch-action=dodge]');
 await tap('Start',[{...stick,x:stick.x+25,id:1}]);
 await tap('Start',[{...stick,x:stick.x+25,id:1},{...dash,id:2}]);await frames();await tap('End',[]);
 assert.ok(await evaluate('runs.includes("av:dodge")'));
 const spell=await rect('[data-touch-slot="1"]');
 await tap('Start',[spell]);await tap('Move',[{x:spell.x-47,y:spell.y}]);await frames();await tap('End',[]);
 await until('runs.includes("av:slot:1")',20);
 await tap('Start',[await rect('[data-dose="1"]')]);await tap('End',[]);
 await until('runs.includes("pack:food:item_consumable_potion_mp_small")',20);
 await viewport(390,844);await capture('controle-retrato','png');
 console.log('Combate · gamepad simulado e multitoque OK',await evaluate('runs'));
 // O trecho da Fonte é isolado. A obtenção do fragmento é medida em campanha-builds.
 const end=async()=>{
   await evaluate(`(()=>{const s=Estado.carregar('campanha');s.intro=-1;
     Aventura.preset(s,'av-end');s.x=.356;s.y=.301;
     if(!Estado.salvar(s,'campanha'))throw Error('save final')})()`);
   await load();await inject();
 };
 const choose=async text=>{
   const seen=[];
   for(let i=0;i<20;i++){
     seen.push(await evaluate('document.activeElement.innerText.slice(0,24)'));
     if(await evaluate('document.activeElement.textContent.includes('+JSON.stringify(text)+')')){await button(0);return}
     await button(5);
   }
   throw Error('Opção não alcançada '+text+' · '+seen.join('|')+' · '+await evaluate('document.querySelector("#panelBody").innerText.slice(-300)')+errors.join('|'));
 };
 await viewport(1280,800);
 await evaluate(`(()=>{const s=Estado.carregar('campanha');Aventura.preset(s,'av-death');
   if(!Estado.salvar(s,'campanha'))throw Error('save derrota')})()`);
 await load();await inject();await button(0);await modal('corpse');
 await choose('Despertar na Fonte');
 assert.equal((await stored()).adv.dead,false);
 await evaluate(`(()=>{const s=Estado.carregar('campanha');s.scene='farm';s.x=.232;s.y=.152;
   if(!Estado.salvar(s,'campanha'))throw Error('save entrada')})()`);
 await load();await inject();await button(0);await button(0);
 await until('document.querySelector("#touchDeck").classList.contains("in-cave")',25);
 await end();await button(0);await button(0);await modal('shrine');
 await choose('Destino da Fonte');await choose('Proteger a Fonte');await choose('Confirmar · Proteger');
 assert.equal((await stored()).adv.ending,'protect');
 await end();await viewport(844,390);
 async function touch(sel){
   const p=await rect(sel);await tap('Start',[p]);await tap('End',[]);await frames();
 }
 await touch('#start');await until('document.querySelector("#shade").hidden && !document.querySelector("#game").hidden',25);
 await touch('#interact');await modal('shrine');
 await evaluate('document.querySelector(".source-choice summary").scrollIntoView({block:"center"})');await frames();
 await touch('.source-choice summary');await until('document.querySelector(".source-choice").open',20);
 for(const name of ['Proteger a Fonte','Confirmar · Proteger']){
   await evaluate('(()=>{const b=[...document.querySelectorAll("#panelBody button")].find(b=>b.innerText.includes('+JSON.stringify(name)+'));b.id="endingChoice";b.scrollIntoView({block:"center"})})()');
   await frames();await touch('#endingChoice');
 }
 await until('Estado.carregar("campanha").adv.ending==="protect"',25);
 assert.deepEqual(errors,[]);
 console.log('Fonte · escolha e confirmação pelo controle e por toque OK');
};
