'use strict';
const fs=require('node:fs'),path=require('node:path');
module.exports=async function({click,label,press,evaluate,load,until,sleep,assert,errors}){
  const folder='prototipo/evidencia/pos-correcoes',file=path.join(folder,'campanha-tovin-organica.json'),save=path.join(folder,'checkpoint-tovin-organico.json');
  const resume=process.env.PROTO_RETOMAR_TOVIN==='1',log=resume?JSON.parse(fs.readFileSync(file)):[],start=Date.now();
  const state=()=>evaluate("Estado.carregar('campanha')");
  async function record(action){
    const s=await state(),v=s.village;fs.writeFileSync(save,JSON.stringify(s));
    const row={action,seconds:Math.round((Date.now()-start)/1000),day:s.day,hour:s.hour,scene:s.scene,house:s.house,friend:v.friend.npc_tovin||0,gold:s.gold,wood:s.bag.item_material_wood,chain:Object.fromEntries(Object.entries(v.chainLog).filter(([id])=>id.includes('tovin'))),permit:!!v.flags.license,charter:!!v.flags.service_unlock_tovin_farm_charters,history:s.history[0]?.msg};
    log.push(row);fs.writeFileSync(file,JSON.stringify(log,null,2));console.log(action,row.day,row.hour,row.friend,row.gold,row.history);return s;
  }
  async function close(){if(await evaluate('!document.querySelector("#shade").hidden'))await click('#close');}
  async function walk(name){await close();await press('m','KeyM');await label(name);}
  async function button(name){await until(`!document.querySelector('#shade').hidden&&[...document.querySelectorAll('#panelBody button:not(:disabled)')].some(b=>b.firstChild?.textContent.trim()===${JSON.stringify(name)})`,600);await label(name);}
  async function meet(id){
    const name=await evaluate('AldeiaDados.people['+JSON.stringify(id)+'].name');let s=await state();
    if(s.scene==='interior'){
      if(await evaluate('RotinasCidade.plan(Estado.carregar("campanha"),'+JSON.stringify(id)+').place===Estado.carregar("campanha").house')){
        await walk(name);await button('Conversar com '+name);return;
      }
      await walk('Cindar’s Hope');
    }
    await walk('Moradores');await button(name);
    for(let i=0;i<160;i++){
      const arrived=await evaluate('!document.querySelector("#shade").hidden&&[...document.querySelectorAll("#panelBody button")].some(b=>b.firstChild?.textContent==='+JSON.stringify('Conversar com '+name)+')');
      if(arrived){await button('Conversar com '+name);return;}
      s=await state();
      if(s.village.door&&s.village.door===await evaluate('RotinasCidade.plan(Estado.carregar("campanha"),'+JSON.stringify(id)+').place')){
        await press('e','KeyE');await until("Estado.carregar('campanha').scene==='interior'",120);await walk(name);await button('Conversar com '+name);return;
      }
      await sleep(160);
    }
    throw Error('Morador mudou de local durante a caminhada: '+name);
  }
  async function morning(){
    if((await state()).scene==='interior')await walk('Cindar’s Hope');
    if((await state()).scene==='town')await walk('Fazenda');
    await walk('Descanso');await button('Dormir até amanhã');await walk('Cindar’s Hope');
  }
  try{
    if(resume){
      const checkpoint=JSON.parse(fs.readFileSync(save));await evaluate('Estado.salvar('+JSON.stringify(checkpoint)+',"campanha")');await load();await click('#start');await record('Retomada do checkpoint orgânico');
    }else{
      await click('#start');await label('Continuar');await label('Pular introdução');await click('#dismiss');await record('Campanha nova');
      await walk('Bosque');await button('Derrubar árvore');await button('Derrubar árvore');await button('Derrubar árvore');
      await walk('Cindar’s Hope');await meet('npc_tovin');await button('Presentear · Madeira');await button('Pedido pessoal 1/3 · Tovin Mãos-de-Selo');await record('Formulário solicitado');
    }
    let s=await state(),v=s.village;
    if(!v.chainLog.sq_tovin_1?.done){
      if(!s.bag.item_quest_stamped_forms){await walk('Serviços da cidade');await button('Buscar · Formulário carimbado');}
      await meet('npc_tovin');await button('Pedir que ele compare com outros lacres');await record('Formulário entregue');
    }
    if(!(await state()).village.chainLog.sq_tovin_2?.done){
      while((await state()).village.friend.npc_tovin<30){await morning();await meet('npc_tovin');await button('Presentear · Madeira');await record('Visita da manhã');}
      if(!(await state()).village.chainLog.sq_tovin_2){await meet('npc_tovin');await button('Pedido pessoal 2/3 · Tovin Mãos-de-Selo');}
      if(!(await state()).village.chainLog.sq_tovin_2.n){
        if((await state()).scene==='interior')await walk('Cindar’s Hope');
        await walk('Mercado');while((await state()).hour<20)await button('Aguardar 1 hora');
        await meet('npc_yael');await record('Testemunho noturno de Yael');
      }
      await morning();await meet('npc_tovin');await button('Aceitar o testemunho de Tovin');await record('Testemunho entregue');
    }
    if(!(await state()).village.chainLog.sq_tovin_3?.done){
      if(!(await state()).village.chainLog.sq_tovin_3){await meet('npc_tovin');await button('Pedido pessoal 3/3 · Tovin Mãos-de-Selo');}
      for(const id of ['npc_pip','npc_sylveth','npc_eiran','npc_dagna','npc_alaric']){
        if(!(await state()).village.chainLog.sq_tovin_3.contacts?.[id]){await meet(id);await record('Assinatura de '+id);}
      }
      await meet('npc_tovin');await button('Riscar as linhas com Tovin');await record('Carta comercial obtida');
    }
    await load();await click('#start');s=await record('Carta após recarregar');assert.ok(s.village.flags.service_unlock_tovin_farm_charters);
    if(s.village.flags.license){assert.deepEqual(errors,[]);return;}
    if(s.scene!=='interior'){
      await walk('Mercado');while((await state()).hour<10)await button('Aguardar 1 hora');
      await meet('npc_tovin');
    }
    const prev=await state();await walk('Licença de barraca');await button('Emitir por 130 moedas');
    s=await record('Licença emitida');assert.ok(s.village.flags.license);assert.equal(prev.gold-s.gold,130);
    await load();await click('#start');assert.ok((await record('Licença após reabrir')).village.flags.license);assert.deepEqual(errors,[]);
  }catch(e){await record('Último estado alcançado');throw e;}
};
