'use strict';
const fs=require('node:fs');
module.exports=async function({load,evaluate,click,label,press,until,capture,assert,errors}){
  const name='Nimble Galhobaixo',dir='prototipo/evidencia/pos-correcoes/',rows=[];
  const state=()=>evaluate("Estado.carregar('campanha')");
  async function record(action){
    const s=await state(),v=s.village,row={action,day:s.day,scene:s.scene,house:s.house,gold:s.gold,
      friendship:v.friend.npc_nimble||0,wood:s.bag.item_material_wood||0,pocketLevel:s.bag.nimble_pocket_level||0,
      service:!!v.flags.service_unlock_nimble_move_discount,coop:v.homesBuilt.includes('coop'),construction:v.construction,
      quests:[1,2,3].map(i=>!!v.chainLog['sq_nimble_'+i]?.done)};
    rows.push(row);console.log(action,row.day,row.gold,row.friendship);fs.writeFileSync(dir+'nimble-organico.json',JSON.stringify(rows,null,2));return row;
  }
  async function button(n){await until('[...document.querySelectorAll("#panelBody button")].some(b=>!document.querySelector("#shade").hidden&&b.firstChild?.textContent.trim()==='+JSON.stringify(n)+')',600);await label(n);}
  async function map(n){if(await evaluate('!document.querySelector("#shade").hidden'))await click('#close');await press('m','KeyM');await label(n);}
  async function farm(){const s=await state();if(s.scene==='interior')await map('Cindar’s Hope');if((await state()).scene==='town')await map('Fazenda');}
  async function meet(){
    if((await state()).scene==='farm')await map('Cindar’s Hope');
    if((await state()).scene==='town'){
      if((await state()).hour<10){await map('Mercado');while((await state()).hour<10)await button('Aguardar 1 hora');}
      await map('Moradores');await button(name);
      await until("Estado.carregar('campanha').village.door==='House_Workshop'",650);
      await press('e','KeyE');await until("Estado.carregar('campanha').scene==='interior'");
    }
    await map(name);await button('Conversar com '+name);
  }
  async function growFriend(target){
    while(((await state()).village.friend.npc_nimble||0)<target){
      await farm();await map('Descanso');await button('Dormir até amanhã');await map('Bosque');await button('Cortar lenha');await meet();await button('Presentear · Madeira');
    }
  }
  await click('#start');await label('Continuar');await label('Pular introdução');await click('#dismiss');await record('Campanha nova');
  await map('Bosque');for(let i=0;i<3;i++)await button('Derrubar árvore');for(let i=0;i<2;i++)await button('Cortar lenha');
  await meet();await button('Presentear · Madeira');await button('Pedido pessoal 1/3 · '+name);await button('Oferecer ajuda para serrar');await record('Entrega de dez madeiras');
  await growFriend(30);await button('Pedido pessoal 2/3 · '+name);await farm();await map('Bosque');await button('Buscar · Amostra de madeira regenerativa');
  await meet();await button('Guardar o segredo da tábua');await record('Amostra encontrada no bosque e entregue');
  await growFriend(60);await button('Pedido pessoal 3/3 · '+name);await farm();
  // Reserve o custo da obra e da mudança antes de buscar o desconto.
  for(let day=0;day<60;day++){
    const s=await state();
    if(s.gold>=310&&(s.bag.item_material_wood||0)>=16)break;
    assert.ok(day<59,'Recursos insuficientes para construir e mudar o galinheiro');
    await map('Bosque');for(let i=0;i<2;i++)await button('Cortar lenha');
    const count=(await state()).bag.item_material_wood||0;
    if(count>16){await map('Caixa de remessas');await require('./operar-manifesto.cjs').send({evaluate,label,until},'Madeira',count-16);}
    await map('Descanso');await button('Dormir até amanhã');
  }
  await map('Construções');await button('Construir · Galinheiro');
  for(let i=0;i<2;i++){await map('Descanso');await button('Dormir até amanhã');}
  await map('Realocar e pintar');await button('Galinheiro');await button('Confirmar · Galinheiro');
  await map('Descanso');await button('Dormir até amanhã');
  await meet();await button('Marcar até onde a raiz chegou');
  let row=await record('Nível de bolso recebido');assert.ok(row.service);assert.equal(row.pocketLevel,1);
  await load();await click('#start');row=await record('Retomada do serviço');assert.ok(row.service);
  assert.ok(row.coop);assert.equal(await evaluate("Aldeia.projectPrice(Estado.carregar('campanha'),'coop')"),200);
  await capture('pos-correcoes/nimble-organico');assert.deepEqual(errors,[]);
};
