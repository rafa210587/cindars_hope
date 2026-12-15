'use strict';
// Pontos isolados da auditoria. A campanha contínua usa percurso-tres-modos.cjs.
module.exports=async function({c,load,viewport,evaluate:e,press,until,sleep,stored,assert,errors}){
 await c('Page.addScriptToEvaluateOnNewDocument',{source:`
   let worldAPI;
   Object.defineProperty(window,'Mundo',{get:()=>worldAPI,set(api){
     worldAPI=api;const mount=api.mount;
     api.mount=(cv,game)=>{window.live=game.state;return window.worldTest=mount(cv,game)};
   }});
 `});
 await e(`(()=>{
   const s=Estado.novo();s.tutorial=false;s.intro=-1;Aventura.preset(s,'av-cave');
   const a=s.adv;a.visited[a.run+'-'+a.floor].enemies=[];
   s.hp=55;s.mana=100;
   s.bag.item_consumable_potion_hp_medium=3;Mochila.sync(s,true);
   s.quick=['item_consumable_potion_hp_medium',null,null,null,null,null];
   a.slots=['M06','S06','C24','S16'].map(id=>{const d=Grimorio.catalog[id];a.ranks[d.storage]=1;return d.action});
   a.handSets=['weapon_staff_apprentice','weapon_sword_iron'].map(right=>({right,left:null}));
   Estado.salvarExtra('controles-v1',{bind:['x','b','a','y','lb','rb','lt','rt','view','start','ls','rs','up','down','left','right']});
   return Estado.salvar(s,'campanha');
 })()`);
 await load();
 await e(`window.pad={index:0,connected:true,axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false}))};
 Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]});
 window.eventsTest=[];const send=Estado.dispatch;Estado.dispatch=(s,id)=>{eventsTest.push(id);return send(s,id)};true`);
 const frames=()=>e('new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(true))))');
 const pad=async(i,on)=>{await e('pad.buttons['+i+'].pressed='+on);await frames()};
 const key=(key,code,on)=>c('Input.dispatchKeyEvent',{type:on?'keyDown':'keyUp',key,code});
 const move=p=>c('Input.dispatchMouseEvent',{type:'mouseMoved',...p});
 const center=sel=>e('(()=>{const b=document.querySelector('+JSON.stringify(sel)+').getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2}})()');
 await pad(0,true);await pad(0,false);
 await until('document.querySelector("#touchDeck").classList.contains("in-cave")');
 await until('document.querySelector(".pad-skills kbd")?.textContent==="X"');
 const zoom=()=>e('worldTest.pointer({clientX:460,clientY:300}).x-worldTest.pointer({clientX:300,clientY:300}).x');
 const before=await zoom();
 await pad(6,true);await pad(12,true);await pad(12,false);await pad(6,false);await sleep(200);
 assert.ok(await zoom()<before,'LT + cima aumenta zoom');
 await pad(7,true);await pad(1,true);
 assert.ok(await e('MiraControle.active(live())'));
 await pad(11,true);await pad(11,false);await pad(1,false);await pad(7,false);
 assert.ok(await e('!MiraControle.active(live())&&!eventsTest.length'),'R3 cancela RT+B sem usar dose ou técnica');
 await key('z','KeyZ',true);await until('!document.querySelector(".roda-itens").hidden');
 await move(await center('.roda-itens span'));await frames();
 await key('z','KeyZ',false);
 assert.equal(await e('Estado.lerExtra("controles-v1",{}).belt[0]'),0);
 const p=await center('#world');
 await key('1','Digit1',true);await move(p);await frames();
 assert.ok(await e('MiraControle.active(live())&&!eventsTest.length'));
 for(const type of ['mousePressed','mouseReleased'])await c('Input.dispatchMouseEvent',{type,...p,button:'right',clickCount:1});
 await key('1','Digit1',false);
 assert.ok(await e('!MiraControle.active(live())&&!eventsTest.length'));
 await key('1','Digit1',true);
 await move({x:p.x+18,y:p.y});await frames();await key('1','Digit1',false);
 assert.deepEqual(await e('eventsTest'),['av:slot:0']);
 await press('5','Digit5');assert.equal((await stored()).adv.right,'weapon_staff_apprentice');
 await press('6','Digit6');assert.equal((await stored()).adv.right,'weapon_sword_iron');
 await c('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
 await viewport(390,844);await sleep(350);
 async function tap(sel){
   await c('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[await center(sel)]});
   await c('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await frames();
 }
 await tap('.troca-maos');assert.equal((await stored()).adv.right,'weapon_staff_apprentice');
 await tap('.troca-maos');assert.equal((await stored()).adv.right,'weapon_sword_iron');
 await tap('#dockMenus summary');await tap('#tools button:nth-child(2)');
 await until('!!document.querySelector(".equipar-conjunto")',20);
 await tap('.equipar-conjunto');assert.equal((await stored()).adv.right,'weapon_staff_apprentice');
 assert.deepEqual(errors,[]);
 console.log('PASS · remapeamento, zoom, cancelar RT+B, roda via Z, mira do mouse e conjuntos no PC e toque');
};
