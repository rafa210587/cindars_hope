'use strict';
module.exports=async({c,load,viewport,evaluate:e,press,sleep,until,assert,errors,click})=>{
 const mode=process.env.PROTO_CONVERSA;
 const farm=mode==='farm';
 await viewport(...(mode==='touch'?[390,844]:farm?[1220,650]:[1280,800]));
 if(mode==='touch')await c('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
 await c('Page.addScriptToEvaluateOnNewDocument',{source:`
 let engine;
 Object.defineProperty(window,'Mundo',{get:()=>engine,set(value){
   engine=value;const mount=value.mount;
   value.mount=(cv,api)=>{window.partida=api.state;return mount(cv,api)};
 }});
 window.pad={index:0,connected:true,axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false}))};
 Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]});
 `});
 await load();await sleep(400);await click('#start');await sleep(450);await press('Escape','Escape');await until('!!partida()&&shade.hidden');
 if(farm)await e(`Object.assign(partida(),{scene:'farm',x:.62,y:.36,hour:6});partida().village.visitor='npc_mella';
 HabitantesAnimados.farm=()=>[{kind:'npc',key:'npc_mella',x:952,y:348,height:44,dx:0,dy:1,moving:false}];true`);
 else await e(`Object.assign(partida(),{scene:'town',x:.502,y:.69});HabitantesAnimados.town=()=>[{kind:'npc',key:'npc_pip',x:771,y:685,height:44,dx:0,dy:1,moving:false}];true`);
 await sleep(600);
 const frame=()=>e('new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(1))))');
 const btn=async i=>{for(const on of [true,false]){await e('pad.buttons['+i+'].pressed='+on);await frame()}};
 const touch=async(x,y)=>{await c('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await c('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};
 if(mode==='pad')await btn(0);
 else if(mode==='touch'){const {x,y}=await e('interact.getBoundingClientRect().toJSON()');await touch(x+15,y+15)}
 else await press('e','KeyE');
 await until('!shade.hidden&&shade.matches(".near-talk")',20);
 await sleep(550);
 const before=await e('JSON.stringify([partida().bag,partida().village.node,partida().gold])');
 console.log(await e('[partida().x,partida().y,shade.firstElementChild.getBoundingClientRect().toJSON(),panelBody.scrollWidth,panelBody.clientWidth]'));
 require('fs').writeFileSync('Library/dialog-'+mode+'.png',Buffer.from((await c('Page.captureScreenshot',{format:'png'})).data,'base64'));
 assert.ok(await e(`(()=>{
   const box=shade.firstElementChild.getBoundingClientRect();
   if(shade.hidden||panelBody.scrollWidth>panelBody.clientWidth)return false;
   return innerWidth>=1024&&innerHeight>=560
     ? box.left>innerWidth*.55&&box.right<=innerWidth&&box.top>=79&&box.bottom<=innerHeight-79
     : box.height<=innerHeight*.48&&box.top>innerHeight*.48;
 })()`));
 assert.ok(await e(`[...panelBody.querySelectorAll('.talk-options button')].some(b=>b.offsetWidth&&b.getBoundingClientRect().bottom<=panelBody.getBoundingClientRect().bottom)`));
 if(farm){
   assert.ok(await e(`panelBody.innerText.includes('Mella')&&panelBody.innerText.includes('Conversar')&&
     [...panelBody.querySelectorAll('.talk-options>button')].every(b=>b.getBoundingClientRect().bottom<=panelBody.getBoundingClientRect().bottom)
     && !!panelBody.querySelector('.talk-bye')`));
   await click('.talk-options button');
   await until("!!panelBody.querySelector('.talk-reply')");
   await click('.talk-reply');
   assert.ok(await e("!shade.hidden&&partida().village.node!=='node_greeting'"));
   assert.deepEqual(errors,[]);
   return;
 }
 if(mode==='touch')await touch(372,395);
 else {
   await e('window.originalFocus=document.activeElement;true');
   if(mode==='pad')await btn(13);else await press('ArrowDown','ArrowDown');
   assert.ok(await e('document.activeElement!==originalFocus&&!shade.hidden'));
   if(mode==='pad')await e('pad.axes[0]=1');
   else {
     await e('window.reply=document.activeElement;true');
     await press('s','KeyS');
     assert.ok(await e('document.activeElement===reply'));
     await c('Input.dispatchKeyEvent',{type:'keyDown',key:'d',code:'KeyD'});
   }
 }
 await until('shade.hidden',45);
 assert.ok(await e('partida().x>.53'));
 assert.equal(await e('JSON.stringify([partida().bag,partida().village.node,partida().gold])'),before);
 assert.deepEqual(errors,[]);
 console.log(mode,'OK');
};

