'use strict';
const fs=require('node:fs'),path=require('node:path'),manifest=require('./operar-manifesto.cjs');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors,capture}){
  const base=path.join(__dirname,'../evidencia/pos-correcoes'),dir=path.join(base,'campanha-45-r30/fazenda');
  fs.mkdirSync(dir,{recursive:true});
  const fase=process.env.PROTO_VENDA_CENOURA_R30;
  const log=path.join(dir,fase?'venda-'+fase+'.json':'percurso.json'),snap=path.join(dir,fase?'final-'+fase+'.json':'checkpoint.json'),resume=process.env.PROTO_RETOMAR_CENOURA_R30==='1'&&fs.existsSync(snap),rows=resume?JSON.parse(fs.readFileSync(log)):[],src=fs.readFileSync(fase?path.join(dir,'antes-da-venda.json'):resume?snap:path.join(base,'campanha-45-r29/partida-final.json'),'utf8');
  const state=()=>evaluate("(()=>{const s=heroCenoura,v=s.village;return {scene:s.scene,day:s.day,weather:v.weather,hour:s.hour,gold:s.gold,energy:s.energy,free:s.pack.filter(p=>!p).length,plot:v.plots[0],index:v.index,can:v.water,seed:s.bag.item_seed_carrot||0,crop:s.bag.item_crop_carrot||0,water:s.bag.item_material_water||0,meal:s.bag.item_consumable_food_carrot_stew||0,receipt:v.lastReceipt||0,station:v.station,msg:s.history[0]?.msg};})()");
  async function note(action,extra={}){const s=await state();rows.push({action,...s,...extra});fs.writeFileSync(log,JSON.stringify(rows,null,2));fs.writeFileSync(snap,await evaluate('JSON.stringify(heroCenoura)'));console.log(action,s.day,s.gold,s.seed,s.crop,s.meal,s.plot.age);}
  async function open(){await load();await evaluate("(()=>{const old=Aventura.limits;Aventura.limits=s=>{window.heroCenoura=s;return old(s);};})()");await click('#start');await until('!!window.heroCenoura');}
  async function close(){for(let i=0;i<8&&await evaluate("!document.querySelector('#shade').hidden");i++)await click('#close');}
  const buttons=()=>evaluate("document.querySelector('#shade').hidden?[]:[...document.querySelectorAll('#panelBody button:not(.blocked):enabled')].map(b=>b.firstChild?.textContent.trim())");
  async function btn(t){await until('!document.querySelector("#shade").hidden&&[...document.querySelectorAll("#panelBody button:not(.blocked):enabled")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(t)+')',1000);await label(t);}
  async function map(t){await close();await press('m','KeyM');await evaluate('[...document.querySelectorAll("#panelBody .linkset button")].find(x=>x.firstChild?.textContent.trim()==='+JSON.stringify(t)+').click()');}
  async function place(t,p){await map(t);await until('!document.querySelector("#shade").hidden&&document.querySelector("#shade").dataset.panel==='+JSON.stringify(p),1250);}
  async function plot(){await place('Canteiros','plots');for(let i=0;i<20&&(await state()).index!==0;i++){const idx=(await state()).index;await btn(idx>7?'Próximo canteiro':'Canteiro anterior');await until('heroCenoura.village.index!=='+idx);}}
  await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(src)+')');await open();await note('Cópia R29 retomada');
  if(!fase){
  if(!rows.some(r=>r.action==='Semente comprada')){
    if((await state()).free<3){await place('Caixa de remessas','shipping');const n=await evaluate("heroCenoura.pack.filter(p=>p?.id==='item_material_stone').slice(-3).reduce((n,p)=>n+p.n,0)");await manifest.send({evaluate,label,until},'Pedra',n);await note('Remessa para abrir espaço',{stones:n});}
    await map('Cindar’s Hope');await until("heroCenoura.scene==='town'");await place('Mercado','market');await btn('Escolher comerciante');await btn('Banca de sementes e utensílios');
    const before=await state();await click('[data-pair-source="shop"][data-pair-item="item_seed_carrot"]');const selector=await evaluate("(()=>{const b=[...document.querySelectorAll('[data-shop-buy]')].find(b=>b.dataset.shopBuy.endsWith(':item_seed_carrot'));return b?.dataset.shopBuy;})()");assert.ok(selector);await click('[data-shop-buy="'+selector+'"]');assert.equal((await state()).seed,before.seed+1);await note('Semente comprada',{price:before.gold-(await state()).gold});
  }
  if((await state()).scene!=='farm'){await map('Fazenda');await until("heroCenoura.scene==='farm'");}
  if(!rows.some(r=>r.action==='Colheita de cenouras')){
    await plot();if(!(await state()).plot.seed){await btn('Plantar Semente de cenoura');await note('Plantio no canteiro 1');}
    for(let i=0;i<8&&(await state()).plot.age<4;i++){
      const r=await state();if(!r.plot.watered){
        if(!r.can){await place('Pesca','water');await btn('Encher o regador');if(!(await state()).water)await btn('Colher água para receitas');await note('Água coletada no cais');await plot();}
        await btn('Regar');await note('Rega manual');
      }
      await place('Descanso','bed');await btn('Dormir até amanhã');await note('Dia de crescimento');const a=await state();
      if(a.plot.age>=1&&!rows.some(r=>r.action==='Cultivo preservado após recarga')){await open();assert.deepEqual((await state()).plot,a.plot);await note('Cultivo preservado após recarga');}
      await plot();
    }
    await capture('pos-correcoes/campanha-45-r30/fazenda/cenouras');const before=await state();await btn('Colher Cenoura');assert.equal((await state()).crop-before.crop,2);await note('Colheita de cenouras');
  }
  if(!rows.some(r=>r.action==='Ensopado recolhido')){
    if(!(await state()).water){await place('Pesca','water');await btn('Colher água para receitas');}
    await place('Oficina','workshop');if((await state()).station!==3)await btn('Cozinha');
    const before=await state();await click('[data-recipe-id="recipe_carrot_stew"]');const quote=await evaluate("document.querySelector('.craft-materials').innerText");await capture('pos-correcoes/campanha-45-r30/fazenda/receita');await click('#craft-confirm');await click('[data-craft-job]');const cooked=await state();assert.equal(before.crop-cooked.crop,2);assert.equal(before.water-cooked.water,1);assert.equal(cooked.meal-before.meal,1);await note('Ensopado recolhido',{quote});
  }
  fs.writeFileSync(path.join(dir,'antes-da-venda.json'),await evaluate('JSON.stringify(heroCenoura)'));
  }
  await place('Caixa de remessas','shipping');const before=await state(),q=await evaluate("Aldeia.shipmentQuote(heroCenoura,'item_consumable_food_carrot_stew',1).added"),name=await evaluate("Mochila.nome('item_consumable_food_carrot_stew')");await manifest.send({evaluate,label,until},name,1);await note('Ensopado enviado',{quote:q});await place('Descanso','bed');await btn('Dormir até amanhã');const after=await state();assert.equal(after.gold-before.gold,q);await open();assert.equal((await state()).gold,after.gold);assert.equal((await state()).meal,0);await note('Venda confirmada após recarga',{revenue:q});assert.deepEqual(errors,[]);
};
