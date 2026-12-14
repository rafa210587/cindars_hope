'use strict';
const {send}=require('./operar-manifesto.cjs');
const fs=require('node:fs');
module.exports=async function({load,evaluate,click,label,press,until,capture,assert,errors}){
  const dir='prototipo/evidencia/pos-correcoes/',file=dir+'vindima-organica.json',save=dir+'checkpoint-vindima.json';
  const resume=process.env.PROTO_RETOMAR_VINDIMA==='1',source=resume?save:dir+'campanha-45-r2/partida-final.json',rows=resume?JSON.parse(fs.readFileSync(file)):[],
    seed='item_seed_brigandini_grape',fruit='item_crop_brigandini_grape',wine='item_consumable_food_vale_wine';
  const state=()=>evaluate("Estado.carregar('campanha')"),seen=name=>rows.some(r=>r.action===name);
  async function note(action){
    const s=await state(),v=s.village,row={action,day:s.day,weather:v.weather,gold:s.gold,water:v.water,seeds:s.bag[seed]||0,grapes:s.bag[fruit]||0,wine:s.bag[wine]||0,
      plots:v.plots.slice(1,4).map(p=>({seed:p.seed,age:p.age,watered:p.watered})),job:v.process.wine||null,shipment:v.shipment[wine]||0,receipt:v.lastReceipt};
    rows.push(row);fs.writeFileSync(file,JSON.stringify(rows,null,2));fs.writeFileSync(save,JSON.stringify(s));console.log(action,row.day,row.gold,row.grapes,row.wine);
    return row;
  }
  async function map(n){for(let i=0;i<5&&await evaluate('!document.querySelector("#shade").hidden');i++)await click('#close');await press('m','KeyM');await label(n);}
  const panel=id=>until('!document.querySelector("#shade").hidden&&document.querySelector("#shade").dataset.panel==='+JSON.stringify(id),650);
  async function visit(n,id){await map(n);await panel(id);}
  async function button(n){await until('!document.querySelector("#shade").hidden&&[...document.querySelectorAll("#panelBody button:not(.blocked)")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(n)+')',600);await label(n);}
  async function bed(){await visit('Descanso','bed');await button('Dormir até amanhã');}
  async function reload(){await load();await click('#start');}
  async function selectPlot(i){let v=(await state()).village;while(v.index!==i){await button(v.index<i?'Próximo canteiro':'Canteiro anterior');await panel('plots');v=(await state()).village;}}
  async function winery(){await map('Vinícola');await until("Estado.carregar('campanha').village.anexo==='wine'",650);await visit('Oficina','workshop');}
  await evaluate('Estado.salvar('+fs.readFileSync(source,'utf8')+',"campanha")');await reload();await note(resume?'Retomada':'Save integral R2, fazenda no Véu');
  if(!seen('Compra em estação')){
    await bed();await map('Cindar’s Hope');await visit('Mercado','market');while((await state()).hour<10)await button('Aguardar 1 hora');
    await map('Moradores');await button('Sylveth');await until("Estado.carregar('campanha').village.door==='House_Residential_1'||(!document.querySelector('#shade').hidden&&document.querySelector('#panelBody').innerText.includes('Consultar o comércio de Sylveth'))",650);
    if((await state()).village.door==='House_Residential_1'){await press('e','KeyE');await until("Estado.carregar('campanha').scene==='interior'");await map('Sylveth');}
    await button('Consultar o comércio de Sylveth');for(let i=0;i<3;i++)await button('Semente especial · Semente de Uva Brigandini');
    const paid=await note('Compra em estação');assert.equal(paid.seeds,3);assert.equal(paid.gold,18);if((await state()).scene==='interior')await map('Cindar’s Hope');await map('Fazenda');
  }
  if((await state()).scene==='interior')await map('Cindar’s Hope');
  if((await state()).scene==='town')await map('Fazenda');
  if(!seen('Vindima')){
    while(!(await state()).village.plots.slice(1,4).every(p=>p.age>=7)){
      let s=await state();const needed=s.village.plots.slice(1,4).filter(p=>!p.watered&&p.age<7).length;
      if(s.village.water<needed){await visit('Pesca','water');await button('Encher o regador');}
      await visit('Canteiros','plots');
      for(const i of ((await state()).village.index>=2?[3,2,1]:[1,2,3])){
        await selectPlot(i);let p=(await state()).village.plots[i];
        if(!p.tilled)await button('Preparar a terra');if(!p.seed)await button('Plantar Semente de Uva Brigandini');
        if(!p.watered&&p.age<7)await button('Regar');
      }
      await bed();await note('Amanhecer no vinhedo');
    }
    await visit('Canteiros','plots');for(const i of [1,2,3]){await selectPlot(i);await button('Colher Uva Brigandini');}
    const harvest=await note('Vindima');assert.equal(harvest.grapes,6);assert.ok(harvest.plots.every(p=>p.seed===seed));
  }
  if(!seen('Barril iniciado')){
    await winery();await button('Barril de vinho · Vinho do vale');const start=await note('Barril iniciado');assert.equal(start.grapes,1);assert.equal(start.job.ready,start.day+2);
  }
  if(!seen('Vinho recolhido')){
    await reload();const restored=await note('Barril após recarga');assert.ok(restored.job);
    while((await state()).day<restored.job.ready)await bed();
    await winery();await button('Recolher · Vinho do vale');const done=await note('Vinho recolhido');assert.equal(done.wine,3);assert.equal(done.job,null);
  }
  if(!seen('Remessa paga')){
    await visit('Caixa de remessas','shipping');await send({evaluate,label,until},'Vinho do vale',3);
    const ship=await note('Três garrafas despachadas');assert.equal(ship.shipment,3);
    await bed();await reload();const paid=await note('Remessa paga');assert.ok(paid.receipt>0);assert.equal(paid.gold,paid.receipt+ship.gold);assert.equal(paid.shipment,0);
  }
  await capture('pos-correcoes/vindima-organica');assert.deepEqual(errors,[]);
};
