'use strict';
const {send}=require('./operar-manifesto.cjs');
const fs=require('node:fs');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors}){
  const base='prototipo/evidencia/pos-correcoes/',post=!!process.env.PROTO_OVELHA_POS_R12;
  const source=post?'campanha-45-r12/base-ovinocultura.json':'campanha-45-r11/partida-final.json',rows=[];
  const item='item_animal_wool',state=()=>evaluate('Estado.carregar("teste")');
  async function note(action){const s=await state(),p=s.village.herd.animal_sheep||{};
    const row={action,day:s.day,gold:s.gold,ending:s.adv.ending,branchDone:s.adv.branchDone,feed:s.bag.item_animal_feed||0,bond:p.bond||0,stock:p.stock||0,premium:p.premium||0,wool:s.bag[item]||0,fine:s.bag[item+'_premium']||0,receipt:s.village.lastReceipt||0};
    rows.push(row);console.log(action,row);fs.writeFileSync(base+(post?'ovelha-pos-jogo-r12':'ovelha-r12')+'.json',JSON.stringify({source,rows},null,2));return row;}
  async function map(n){for(let i=0;i<6&&await evaluate('!document.querySelector("#shade").hidden');i++)await click('#close');await press('m','KeyM');await label(n);}
  async function button(n){await until('[...document.querySelectorAll("#panelBody button:not(.blocked)")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(n)+')',700);await label(n);}
  async function resume(){await load();await click('#secondary');await label('Retomar a última cópia de teste');}
  async function dawn(){await map('Descanso');await button('Dormir até amanhã');}
  await evaluate('Estado.salvar('+fs.readFileSync(base+source,'utf8')+',"teste")');await resume();await note('Retomada de campanha');
  if(post)assert.ok((await state()).adv.branchDone);
  if((await state()).scene!=='farm')await map('Fazenda');
  await dawn();
  if((await state()).gold<260){
    await map('Cindar’s Hope');await map('Mercado');
    await until('!document.querySelector("#shade").hidden&&document.querySelector("#shade").dataset.panel==="market"',700);
    const visible=n=>evaluate('[...document.querySelectorAll("#panelBody button")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(n)+')');
    if(!await visible('Ver mercadorias')&&!await visible('Vender da mochila'))await button('Banca de mantimentos');
    if(await visible('Vender da mochila'))await button('Vender da mochila');
    while((await state()).gold<260)await button('Vender · Icor do vazio');await map('Fazenda');
  }
  const start=await note('Capital da produção');await map('Bosque');await button('Derrubar árvore');await button('Derrubar árvore');
  await map('Construções');await button('Construir · Celeiro');assert.equal((await note('Celeiro comprado')).gold,start.gold-70);await dawn();
  await map('Criação de animais');await button('Adotar · Ovelha');await button('Comprar ração');await button('Comprar ração');assert.equal((await note('Ovelha e dez rações compradas')).gold,start.gold-260);
  for(let i=1;i<=9;i++){
    if(i!==1)await map('Criação de animais');
    await button('Alimentar · Ovelha 1');await dawn();
    if(i===5)await resume();
    const day=await note('Cuidado '+i);assert.equal(day.bond,i);assert.equal(day.stock,3*Math.floor(i/3));
  }
  await map('Criação de animais');await button('Ovelha 1 · recolher Lã');const wool=await note('Tosa');assert.equal(wool.wool,8);assert.equal(wool.fine,1);
  await map('Caixa de remessas');await send({evaluate,label,until},'Lã',8);await send({evaluate,label,until},'Lã de primeira');
  await dawn();await resume();const end=await note('Remessa creditada após recarga');assert.equal(end.receipt,380);assert.equal(end.gold,start.gold-260+380);
  await dawn();assert.equal((await note('Segundo amanhecer')).gold,end.gold);assert.deepEqual(errors,[]);
};
