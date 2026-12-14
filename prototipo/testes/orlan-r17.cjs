'use strict';
const fs=require('node:fs'),crypto=require('node:crypto');
module.exports=async function({c,load,evaluate,click,label,press,until,assert,errors,sleep,capture}){
  const root='prototipo/evidencia/pos-correcoes',dir=root+'/campanha-45-r17/orlan',source=root+'/campanha-45-r16/partida-final.json';
  const initial=fs.readFileSync(source,'utf8'),sha256=crypto.createHash('sha256').update(initial).digest('hex');
  fs.mkdirSync(dir,{recursive:true});const checkpoint=dir+'/antes-do-servico.json',after=process.env.PROTO_ORLAN_R17==='depois';
  const state=()=>evaluate('Estado.carregar("teste")'),rows=[],wine='item_consumable_food_grape_juice',grape='item_crop_brigandini_grape',name='Orlan Pouso-Curto';
  const names='[...document.querySelectorAll("#panelBody button:not(.blocked)")].map(b=>b.firstChild?.textContent.trim())',shown=n=>names+'.includes('+JSON.stringify(n)+')';
  async function note(action){const s=await state(),v=s.village,r={action,day:s.day,hour:s.hour,scene:s.scene,house:s.house,room:v.room,gold:s.gold,
    friend:v.friend.npc_orlan||0,grapes:s.bag[grape]||0,juice:s.bag[wine]||0,wheat:s.bag.item_crop_wheat||0,
    dishes:Object.fromEntries(Object.entries(s.bag).filter(([k])=>k.startsWith('item_consumable_food_'))),served:!!v.daily.dish,effects:s.adv.meals||{},history:s.history[0]?.msg};
    rows.push(r);console.log(action,r.day,r.friend,r.gold,r.grapes,r.juice);
    fs.writeFileSync(dir+'/'+(after?'depois':'antes')+'.json',JSON.stringify({source,sha256,rows},null,2));return r;}
  async function close(){for(let i=0;i<5&&await evaluate('!document.querySelector("#shade").hidden');i++)await click('#close');}
  async function map(n){await close();await press('m','KeyM');await label(n);}
  async function op(n){await until(shown(n),650);await label(n);}
  async function resume(raw){await load();if(raw)await evaluate('Estado.salvar('+raw+',"teste")');await click('#secondary');await label('Retomar a última cópia de teste');}
  async function farm(){let s=await state();if(s.scene==='interior')await map('Cindar’s Hope');if((await state()).scene==='town')await map('Fazenda');}
  async function meet(){
    if((await state()).scene==='farm')await map('Cindar’s Hope');
    await map('Moradores');await op(name);
    for(let i=0;i<220&&!await evaluate(shown('Conversar com '+name));i++){
      const s=await state();if(s.village.door==='House_Inn'){
        await press('e','KeyE');await until('Estado.carregar("teste").scene==="interior"',220);await map(name);
      }else await sleep(160);
    }
    await op('Conversar com '+name);
  }
  async function bed(){await farm();await map('Descanso');await op('Dormir até amanhã');}
  async function counter(){
    if((await state()).scene==='town'){
      if(await evaluate(shown('Prato do dia')))return;
      await meet();return;
    }
    await close();await map('Interior');await op('Visitar · Cozinha');
    await until('Estado.carregar("teste").village.room==="kitchen"');await close();await sleep(300);
    const coords=await evaluate('(()=>{const s=Estado.carregar("teste"),spots=Mundo.interiorSpots(s);const spot=spots.find(p=>p.action==="service_orlan_daily_dish"||p.furniture==="service_orlan_daily_dish");if(!spot)return spots;const cv=document.querySelector("#world"),r=cv.getBoundingClientRect(),p=cv.getContext("2d").getTransform().transformPoint(new DOMPoint(spot.x*1536,spot.y*1024));return{x:r.left+p.x*r.width/cv.width,y:r.top+p.y*r.height/cv.height}})()');
    assert.ok(!Array.isArray(coords),'Balcão na cozinha: '+JSON.stringify(coords));
    await c('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',...coords,clickCount:1});await c('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',...coords,clickCount:1});
    for(let i=0;i<180&&!await evaluate(shown('Prato do dia'));i++){
      if(await evaluate('document.querySelector("#near").textContent.includes("Prato do dia")'))await press('e','KeyE');
      await sleep(150);
    }
  }
  await resume(after?fs.readFileSync(checkpoint,'utf8'):initial);
  if(!after){
    const start=await note('R16 restaurada');assert.equal(start.friend,0);
    await map('Canteiros');await op('Próximo canteiro');await op('Colher Uva Brigandini');const first=await note('Uvas colhidas do canteiro maduro');assert.equal(first.grapes,start.grapes+2);
    await map('Oficina');await op('Cozinha');const nm=await evaluate('Aldeia.label("'+wine+'")');await op('Fabricar · '+nm);await op('Recolher · '+nm);
    const juice=await note('Suco recolhido na cozinha');assert.equal(juice.juice,1);assert.equal(juice.grapes,first.grapes-3);
    await meet();await op('Presentear · '+nm);const gift=await note('Suco da fazenda oferecido pessoalmente');assert.equal(gift.friend,7);assert.equal(gift.juice,0);
    await op('Pedido pessoal 1/3 · '+name);await farm();await map('Bosque');
    await until(names+'.some(n=>n.startsWith("Buscar ·"))',650);
    const objective=(await evaluate(names)).find(n=>n.startsWith('Buscar ·'));for(let i=0;i<5;i++)await op(objective);
    await meet();await op('Concluir pedido 1/3');await note('Suprimentos da fazenda entregues');
    while(((await state()).village.friend.npc_orlan||0)<30){
      await bed();await meet();await op('Presentear · Trigo');await note('Conversa e presente diário');
    }
    await resume();await note('Amizade após recarga');fs.writeFileSync(checkpoint,JSON.stringify(await state()));
  }
  const before=await note('Antes de receber a refeição');await counter();await op('Prato do dia');
  const serve=await note('Prato do dia recebido');assert.equal(serve.served,true);assert.equal(serve.gold,before.gold);
  const meal=Object.keys(serve.dishes).find(id=>serve.dishes[id]===(before.dishes[id]||0)+1);assert.ok(meal);
  await resume();const restored=await note('Refeição após retomar');assert.equal(restored.dishes[meal],serve.dishes[meal]);assert.equal(restored.served,true);
  if(after){
    const dishLabel=await evaluate('Aldeia.label('+JSON.stringify(meal)+')');
    await press('i','KeyI');if(await evaluate(shown('Mochila')))await op('Mochila');
    while(await evaluate('!!document.querySelector("#bag-prev:enabled")'))await click('#bag-prev');
    for(let i=0;i<20;i++){if(await evaluate('[...document.querySelectorAll("button[data-slot]")].some(b=>{if(b.firstChild?.textContent.trim()!=='+JSON.stringify(dishLabel)+')return false;b.click();return true})'))break;
      if(!await evaluate('!!document.querySelector("#bag-next:enabled")'))break;await click('#bag-next');}
    await op('Consumir');const used=await note('Prato consumido');assert.ok(Object.keys(used.effects).length);await resume();
    assert.deepEqual((await note('Efeito do prato após nova recarga')).effects,used.effects);
    await farm();await note('Retorno à fazenda');await capture('pos-correcoes/campanha-45-r17/orlan/fazenda');
  }
  assert.deepEqual(errors,[]);
};
