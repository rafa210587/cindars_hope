'use strict';
const {send}=require('./operar-manifesto.cjs');
const fs=require('node:fs');
module.exports=async function({click,label,press,evaluate,load,until,capture,assert,errors}){
  const root='prototipo/evidencia/pos-correcoes/',save=root+'checkpoint-colheita-queijaria.json',file=root+'colheita-queijaria-organica.json';
  const resume=process.env.PROTO_RETOMAR_COLHEITA==='1',log=resume?JSON.parse(fs.readFileSync(file)):[],start=Date.now();
  const state=()=>evaluate("Estado.carregar('campanha')");
  async function note(action){
    const s=await state(),v=s.village;
    const row={action,day:s.day,hour:s.hour,weather:v.weather,gold:s.gold,energy:s.energy,water:v.water,plots:v.plots.slice(0,4).map(p=>[p.seed,p.age,p.watered,p.fert]),bag:s.bag,herd:v.herd,homes:v.homesBuilt,building:v.construction,process:v.process,annex:v.anexo,shipment:v.shipment,receipt:v.lastReceipt,seconds:Math.round((Date.now()-start)/1000)};
    log.push(row);fs.writeFileSync(file,JSON.stringify(log,null,2));fs.writeFileSync(save,JSON.stringify(s));console.log(action,'dia',s.day,'ouro',s.gold,'água',v.water);return s;
  }
  async function close(){if(await evaluate('!document.querySelector("#shade").hidden'))await click('#close');}
  async function walk(name){await close();await press('m','KeyM');await label(name);}
  const panel=id=>until(`!document.querySelector('#shade').hidden&&document.querySelector('#shade').dataset.panel===${JSON.stringify(id)}`,600);
  async function visit(route,id){await walk(route);await panel(id);}
  async function button(name){await until(`!document.querySelector('#shade').hidden&&[...document.querySelectorAll('#panelBody button:not(:disabled)')].some(b=>b.firstChild?.textContent.trim()===${JSON.stringify(name)})`,420);await label(name);}
  async function bed(){await visit('Descanso','bed');await button('Dormir até amanhã');}
  async function plot(i){
    await panel('plots');
    while(true){const v=(await state()).village;if(v.index===i)return;
      const next=v.index<i?v.index+1:v.index-1;
      await button(v.index<i?'Próximo canteiro':'Canteiro anterior');await until(`Estado.carregar('campanha').village.index===${next}&&!document.querySelector('#shade').hidden`,300);
    }
  }
  async function refill(){await visit('Pesca','water');await button('Encher o regador');}
  async function ship(id){const n=(await state()).bag[id];if(n)await send({evaluate,label,until},await evaluate('Aldeia.label('+JSON.stringify(id)+')'),n);}
  async function reload(){await load();await click('#start');}
  const recorded=name=>log.some(row=>row.action===name);
  try{
    if(resume){await evaluate('Estado.salvar('+fs.readFileSync(save,'utf8')+',"campanha")');await reload();await note('Retomada orgânica');}
    else{await click('#start');await label('Continuar');await label('Pular introdução');await click('#dismiss');await note('Fazenda nova');}
    if(!recorded('Trigo colhido')){
      let s=await state();
      if(!(s.bag.item_material_wood>=8)){await visit('Bosque','forest');while(!((await state()).bag.item_material_wood>=8))await button('Derrubar árvore');}
      while(!(await state()).village.plots.slice(0,4).every(p=>p.age>=3)){
        s=await state();if(s.village.water<4)await refill();
        await visit('Canteiros','plots');
        const dir=(await state()).village.index>=2?[3,2,1,0]:[0,1,2,3];
        for(const i of dir){
          await plot(i);let p=(await state()).village.plots[i];
          if(!p.tilled)await button('Preparar a terra');
          if(!p.seed)await button('Plantar Semente de trigo');
          if(i===0&&!p.fert&&p.age<3)await button('Adubar · prata');
          p=(await state()).village.plots[i];if(!p.watered&&p.age<3)await button('Regar');
        }
        await note('Quatro canteiros cuidados');await bed();
        if(!recorded('Safra em crescimento após reabrir')){await reload();await note('Safra em crescimento após reabrir');}
      }
      await visit('Canteiros','plots');
      for(const i of [0,1,2,3]){await plot(i);await button('Colher Trigo');}
      s=await note('Trigo colhido');assert.equal(s.bag.item_crop_wheat_silver,4);assert.equal(s.bag.item_crop_wheat,9);
    }
    if(!recorded('Pão produzido')){
      await visit('Oficina','workshop');
      if((await state()).village.station!==3)await button('Cozinha');
      while(!((await state()).bag.item_consumable_food_bread>=1)){
        if(!(await state()).village.jobs.some(j=>j.id==='recipe_bread'))await button('Fabricar · Pão');
        await button('Recolher · Pão');
      }
      const s=await note('Pão produzido');assert.equal(s.bag.item_crop_wheat,7);
    }
    if(!recorded('Receita agrícola recebida')){
      await visit('Caixa de remessas','shipping');
      for(const id of ['item_consumable_food_bread','item_crop_wheat','item_crop_wheat_silver'])await ship(id);
      await note('Pão e trigo despachados');await bed();const s=await note('Receita agrícola recebida');assert.equal(s.village.lastReceipt,176);assert.equal(s.gold,276);
    }
    if(!recorded('Cabra adotada')){
      let s=await state();if(!s.village.homesBuilt.includes('barn')){
        if(!s.village.construction){await visit('Construções','buildings');await button('Construir · Celeiro');await note('Celeiro encomendado');}
        await bed();
      }
      await visit('Criação de animais','animals');await button('Adotar · Cabra');s=await note('Cabra adotada');assert.equal(s.gold,26);
    }
    if(!recorded('Leite recolhido')){
      for(let i=0;i<4;i++){const s=await state(),pet=s.village.herd.animal_goat;if(pet.stock)break;
        await visit('Criação de animais','animals');if(pet.fed!==s.day)await button('Alimentar · Cabra 1');await bed();
      }
      await visit('Criação de animais','animals');await button('Cabra 1 · recolher Leite de cabra');const s=await note('Leite recolhido');assert.equal(s.bag.item_animal_goat_milk,2);
    }
    if(!recorded('Queijo recolhido')){
      let s=await state();if(!s.village.process.cheese){
        await walk('Queijaria');await until("Estado.carregar('campanha').village.anexo==='cheese'",450);
        await visit('Oficina','workshop');await button('Queijaria · Queijo de cabra');await note('Queijo em maturação física');
        await reload();s=await note('Lote preservado após reabrir');assert.ok(s.village.process.cheese);
      }
      if(s.day<s.village.process.cheese.ready)await bed();
      await walk('Queijaria');await until("Estado.carregar('campanha').village.anexo==='cheese'",450);
      await visit('Oficina','workshop');await button('Recolher · Queijo de cabra');s=await note('Queijo recolhido');assert.equal(s.bag.item_consumable_food_goat_cheese,1);
    }
    if(!recorded('Ciclo concluído')){
      await visit('Caixa de remessas','shipping');await ship('item_consumable_food_goat_cheese');await bed();await reload();const s=await note('Ciclo concluído');
      assert.equal(s.gold,91);assert.equal(s.village.lastReceipt,65);assert.ok(s.village.herd.animal_goat);assert.ok(!s.village.process.cheese);
      await capture('pos-correcoes/fazenda-ciclo-organico');
    }
    assert.deepEqual(errors,[]);
  }catch(e){await note('Diagnóstico');throw e;}
};
