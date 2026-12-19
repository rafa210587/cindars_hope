'use strict';
const fs=require('node:fs');
module.exports=async function({load,evaluate,click,label,press,until,capture,assert,errors}){
  const dir='prototipo/evidencia/pos-correcoes/',file=dir+'yael-organica.json',save=dir+'checkpoint-yael.json',name='Yael Noite-Mansa';
  const resume=process.env.PROTO_RETOMAR_YAEL==='1',source=resume?save:dir+'campanha-45-r2/partida-final.json',rows=resume?JSON.parse(fs.readFileSync(file)):[],gift='Presentear · '+await evaluate('Aldeia.label("item_fish_mirrorfin")');
  const state=()=>evaluate("Estado.carregar('campanha')");
  async function note(action){
    const s=await state(),v=s.village,row={action,day:s.day,hour:s.hour,gold:s.gold,friend:v.friend.npc_yael||0,
      quests:[1,2,3].map(i=>v.chainLog['sq_yael_'+i]?.done||false),rarity:s.bag.nightmarket_rarity||0,service:!!v.flags.service_unlock_yael_book_order,book:v.book,tome:s.bag.tome_ice_studies||0,known:s.adv.grimoire};
    rows.push(row);console.log(action,row.day,row.hour,row.gold,row.friend);fs.writeFileSync(file,JSON.stringify(rows,null,2));fs.writeFileSync(save,JSON.stringify(s));return row;
  }
  async function close(){if(await evaluate('!document.querySelector("#shade").hidden'))await click('#close');}
  async function map(route){await close();await press('m','KeyM');await label(route);}
  async function button(n){await until('!document.querySelector("#shade").hidden&&[...document.querySelectorAll("#panelBody button:not(.blocked)")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(n)+')',600);await label(n);}
  async function visit(){
    if((await state()).scene==='farm')await map('Cindar’s Hope');
    await map('Moradores');await button(name);await button('Conversar com '+name);
  }
  async function waitUntil(time){
    if((await state()).scene==='farm')await map('Cindar’s Hope');
    await map('Mercado');
    for(let i=0;i<25;i++){if(Math.floor((await state()).hour)===time)return;await button('Aguardar 1 hora');}
    throw Error('Horário não alcançado.');
  }
  async function giftToday(){
    if(!(await state()).village.daily.giftnpc_yael){await button(gift);await note('Presente e conversa pessoal');}
  }
  async function bond(required){
    while(((await state()).village.friend.npc_yael||0)<required){
      await waitUntil(0);await visit();await giftToday();
      if(((await state()).village.friend.npc_yael||0)<required){await waitUntil(20);await visit();await giftToday();}
    }
  }
  await evaluate('Estado.salvar('+fs.readFileSync(source,'utf8')+',"campanha")');await load();await click('#start');
  let s=await state(),v=s.village;await note(resume?'Retomada orgânica':'Cópia integral da campanha R2, sem ajustes');
  if(!v.chainLog.sq_yael_1?.done){
    if(s.scene==='farm'){await map('Descanso');await button('Dormir até amanhã');}
    await waitUntil(20);await visit();await giftToday();
    if(!(await state()).village.chainLog.sq_yael_1)await button('Pedido pessoal 1/3 · '+name);
    await button('Conversar com '+name);assert.equal((await state()).village.chainLog.sq_yael_1.n,0);
    await waitUntil(0);await visit();await giftToday();await button('Não perguntar');await note('Testemunho após meia-noite');
  }
  if(!(await state()).village.chainLog.sq_yael_2?.done){
    await bond(30);await visit();if(!(await state()).village.chainLog.sq_yael_2)await button('Pedido pessoal 2/3 · '+name);
    await map('Fazenda');await map('Bosque');
    while(!((await state()).bag.item_quest_dark_stone_buyer_lead>=3))await button('Buscar · Pista do comprador de pedra escura');
    await waitUntil(20);await visit();await giftToday();await button('Deixar a pedra com Yael');await note('Três pistas entregues');
  }
  if(!(await state()).village.chainLog.sq_yael_3?.done){
    await bond(60);await waitUntil(20);await visit();await button('Pedido pessoal 3/3 · '+name);await button('Conversar com '+name);await button('Avisar as famílias em particular');await note('Insígnia recebida');
  }
  if(!rows.some(r=>r.action==='Tomo encomendado')){
    await load();await click('#start');await waitUntil(20);await visit();const before=await note('Insígnia após reabrir');
    await button('Encomenda de livro');const paid=await note('Tomo encomendado');
    assert.equal(before.gold-paid.gold,100);assert.equal(paid.book.ready,paid.day+1);
  }
  if((await state()).village.book){
    await map('Fazenda');await map('Descanso');await button('Dormir até amanhã');await load();await click('#start');
    const done=await note('Tomo de gelo recebido após reabrir');assert.equal(done.tome,rows.find(r=>r.action==='Insígnia após reabrir').tome+1);
  }
  await close();await press('i','KeyI');await button('Equipamento e reparo');const study='Estudar '+await evaluate('AventuraDados.items.tome_ice_studies.name');
  for(let i=0;i<3;i++)await button(study);
  await load();await click('#start');assert.ok((await note('Três estudos, magia no grimório após reabrir')).known.includes('spell_ice_spike'));
  await capture('pos-correcoes/yael-organica');assert.deepEqual(errors,[]);
};
