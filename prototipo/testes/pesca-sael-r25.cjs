'use strict';
const fs=require('node:fs'),path=require('node:path'),manifest=require('./operar-manifesto.cjs');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors,sleep,capture}){
 const base=path.join(__dirname,'../evidencia/pos-correcoes'),dir=path.join(base,'campanha-45-r25/pesca');fs.mkdirSync(dir,{recursive:true});
 const phase=process.env.PROTO_FASE_PESCA_R25||'antes',trace=path.join(dir,phase+'.json'),checkpoint=path.join(dir,'checkpoint.json'),resume=process.env.PROTO_RETOMAR_PESCA_R25==='1'&&fs.existsSync(checkpoint);
 const source=fs.readFileSync(resume?checkpoint:path.join(base,'campanha-45-r24/partida-final.json'),'utf8');
 const rows=resume&&fs.existsSync(trace)?JSON.parse(fs.readFileSync(trace)).rows:[];
 const state=()=>evaluate("(()=>{const s=heroPesca,v=s.village,who='npc_sael';return {day:s.day,hour:s.hour,weather:v.weather,scene:s.scene,house:s.house,sael:RotinasCidade.plan(s,who).place,local:Aldeia.shopLocal(s,'shop_sael'),dayOpen:RotinasCidade.open(s,who),talk:v.daily.talknpc_sael||false,friend:v.friend.npc_sael||0,shop:v.shop,door:v.door,gold:s.gold,hunger:s.hunger,hp:s.hp,energy:s.energy,dead:s.adv.dead,free:s.pack.filter(x=>!x).length,lure:v.lure,casts:v.fishingCasts,fish:Object.fromEntries(Object.entries(s.bag).filter(([id,n])=>id.startsWith('item_fish_')&&n)),meal:s.bag.item_consumable_food_grilled_fish||0,station:v.station,receipt:v.lastReceipt||0,history:s.history[0]?.msg};})()");
 async function write(action,details={}){const s=await state();rows.push({action,...s,...details});fs.writeFileSync(trace,JSON.stringify({source:'Cópia da partida final R24; interações normais em Chromium.',rows},null,2));fs.writeFileSync(checkpoint,await evaluate('JSON.stringify(heroPesca)'));console.log(action,s.day,s.scene,s.house,s.gold,s.fish,s.history);}
 async function open(){await load();await evaluate("(()=>{const old=Aventura.limits;Aventura.limits=s=>{window.heroPesca=s;return old(s);};})()");await click('#start');await until('!!window.heroPesca');}
 const panel=()=>evaluate("document.querySelector('#shade').hidden?'':document.querySelector('#shade').dataset.panel");
 const buttons=()=>evaluate("document.querySelector('#shade').hidden?[]:[...document.querySelectorAll('#panelBody button:not(.blocked):not(:disabled)')].map(b=>b.firstChild?.textContent?.trim())");
 async function close(){for(let i=0;i<8&&await panel();i++)await click('#close');}
 async function btn(t){await until('!document.querySelector("#shade").hidden&&[...document.querySelectorAll("#panelBody button:not(.blocked):not(:disabled)")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(t)+')',1150);await label(t);}
 async function map(t){await close();await press('m','KeyM');const ok=await evaluate('(()=>{const b=[...document.querySelectorAll("#panelBody .linkset button")].find(x=>x.firstChild?.textContent.trim()==='+JSON.stringify(t)+');if(b)b.click();return !!b;})()');if(!ok)throw Error('Destino indisponível: '+t);}
 async function place(t,p){await map(t);await until('!document.querySelector("#shade").hidden&&document.querySelector("#shade").dataset.panel==='+JSON.stringify(p),1000);}
 async function travel(code,t){const r=await state();if(r.scene===code)return;if(r.scene==='interior'){await map('Cindar’s Hope');await until("heroPesca.scene==='town'");}if((await state()).scene!==code){await map(t);await until('heroPesca.scene==='+JSON.stringify(code));}}
 async function surface(){if((await state()).scene==='cave'){await map('Fazenda');await until("heroPesca.adv.dead||(!document.querySelector('#shade').hidden&&document.querySelector('#shade').dataset.panel==='ascent')",1100);
   if((await state()).dead){if(!['corpse','battle'].includes(await panel()))await place('Preparar combate','battle');await btn('Despertar na Fonte');}
   else await btn('Retornar à superfície');
 }await travel('farm','Fazenda');}
 const count=r=>Object.values(r.fish).reduce((n,v)=>n+v,0);
 const name='Sael Maré-Quieta',talk='Conversar com '+name,shop='Consultar o comércio de '+name;
 async function meet(){
   if((await buttons()).includes(talk))return;
   if((await state()).scene==='interior')await map(name);
   else{await travel('town','Cindar’s Hope');await place('Moradores','residents');await btn(name);}
   for(let i=0;i<500;i++){
     const ops=await buttons();if(ops.includes(talk))return;
     const s=await state();
     if(s.scene==='town'&&s.door==='House_Fishery'&&!(await panel())){await press('e','KeyE');await sleep(240);if((await state()).scene==='interior')await map(name);}
     else if(s.scene==='interior'&&i%65===64)await map(name);
     await sleep(120);
   }throw Error('Sael fora de alcance '+JSON.stringify(await state()));
 }
 await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(source)+')');await open();await write('Partida reaberta');
 if((await state()).day===1302){
   await surface();await place('Caixa de remessas','shipping');
   const n=await evaluate("heroPesca.pack.filter(p=>p?.id==='item_material_stone').slice(-4).reduce((n,p)=>n+p.n,0)");
   await manifest.send({evaluate,label,until},'Pedra',n);await write('Aberto espaço para o pescado',{stone:n});
   await place('Descanso','bed');await btn('Dormir até amanhã');await write('Amanhecer chuvoso');await btn('Aguardar 1 hora');
 }
 if(!rows.some(r=>r.action==='Peixe grelhado recolhido')){
 if(!rows.some(r=>r.action==='Peixes para Sael')&&count(await state())<4){
   await travel('farm','Fazenda');await place('Pesca','water');
   for(let i=0;i<8&&count(await state())<4;i++){
     const before=await state();await btn('Lançar a linha');const lure=(await state()).lure;
     await until("document.querySelector('#panelBody').innerText.includes('A boia afundou!')",75);
     await btn('Recolher a linha');const after=await state();assert.equal(count(after),count(before)+1);await write('Fisgada no cais',{hooked:lure.fish,waitWindow:lure.end-lure.bite});
   }
   await write('Peixes para Sael');await open();assert.ok(count(await state())>=4);
 }
 await meet();if(!(await state()).talk)await btn(talk);const available=(await buttons()).includes(shop);
 await write('Atendimento na peixaria',{available});await capture('pos-correcoes/campanha-45-r25/pesca/loja-'+phase);
 if(phase==='antes'){assert.equal((await state()).house,'House_Fishery');assert.equal(available,false);return;}
 assert.ok(available);await btn(shop);await btn('Vender da mochila');
 const sale=await evaluate("(()=>{const s=heroPesca,first=s.pack.findIndex(p=>p?.id.startsWith('item_fish_')),p=s.pack[first],qty=Math.min(p.n,2),field=document.querySelector('[data-sale-slot=\"'+first+'\"] input');field.value=String(qty);field.dispatchEvent(new Event('input',{bubbles:true}));const review=Aldeia.stackSaleQuote(s,'sell',[{index:first,id:p.id,quantity:qty}]);return {id:p.id,qty,value:review.total,gold:s.gold};})()");
 await click('#market-sell-confirm');const sold=await state();assert.equal(sold.gold-sale.gold,sale.value);await write('Venda ao pescador',{sale});await open();assert.equal((await state()).gold,sold.gold);assert.deepEqual((await state()).fish,sold.fish);
 await travel('farm','Fazenda');await place('Oficina','workshop');if((await state()).station!==3)await btn('Cozinha');
 if(await evaluate("heroPesca.village.jobs.some(j=>j.station===3)"))await click('[data-craft-job]');
 const beforeCook=await state();await click('[data-recipe-id="recipe_grilled_fish"]');await until("!!document.querySelector('#craft-confirm:enabled')");await click('#craft-confirm');await until("!!document.querySelector('[data-craft-job]:enabled')");await click('[data-craft-job]');await write('Peixe grelhado recolhido');
 const cooked=await state();assert.equal(count(cooked),count(beforeCook)-1);assert.equal(cooked.meal,beforeCook.meal+1);
 }
 await close();await press('i','KeyI');if((await buttons()).includes('Mochila'))await btn('Mochila');
 const slot=await evaluate("heroPesca.pack.findIndex(p=>p?.id==='item_consumable_food_grilled_fish')");
 for(let j=0;j<16&&!await evaluate('!!document.querySelector('+JSON.stringify('[data-slot="'+slot+'"]')+')');j++){
   const first=await evaluate("Number(document.querySelector('button[data-slot]')?.dataset.slot)");
   await click(first>slot?'#bag-prev':'#bag-next');
 }
 await click('[data-slot="'+slot+'"]');const prior=await state();await btn('Consumir');await write('Prato consumido',{priorHunger:prior.hunger});assert.ok((await state()).hunger>prior.hunger);await open();assert.equal((await state()).meal,prior.meal-1);await write('Venda e refeição persistiram');assert.deepEqual(errors,[]);
};
