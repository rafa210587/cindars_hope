'use strict';
const {send}=require('./operar-manifesto.cjs');
module.exports=async function({load,viewport,evaluate,press,click,label,until,capture,stored,assert,errors}){
  await viewport(1120,760);await load();
  await evaluate("(()=>{const s=Estado.novo();s.intro=-1;s.tutorial=false;Estado.salvar(s,'teste')})()");
  async function resume(){await click('#secondary');await label('Retomar a última cópia de teste');await until('document.querySelector("#shade").hidden');}
  const state=()=>stored('teste');
  async function travel(name,panel){
    if(!await evaluate('document.querySelector("#shade").hidden'))await click('#close');
    await press('m','KeyM');await label(name);
    if(panel)await until('!document.querySelector("#shade").hidden&&document.querySelector("#shade").dataset.panel==='+JSON.stringify(panel),500);
  }
  async function rest(){await travel('Descanso','bed');await label('Dormir até amanhã');}
  await resume();
  for(let day=1;day<=4;day++){
    await travel('Bosque','forest');
    if(day===1)for(let i=0;i<3;i++)await label('Derrubar árvore');
    for(let i=0;i<10;i++)await label('Cortar lenha');
    assert.equal((await state()).bag.item_material_wood,32);
    await travel('Caixa de remessas','shipping');
    await send({evaluate,label,until},'Madeira',20);await rest();
    console.log('dia',day+1,'saldo',(await state()).gold);
  }
  await travel('Construções','buildings');await label('Construir · Galinheiro');
  assert.equal((await state()).village.construction.id,'coop');
  await rest();await label('Dormir até amanhã');
  await travel('Galinheiro');await until('document.querySelector("#place").textContent==="Galinheiro"',500);
  await travel('Criação de animais','animals');await label('Adotar · Galinha');
  for(let day=0;day<4;day++){
    if(day)await travel('Criação de animais','animals');
    await label('Alimentar · Galinha 1');await rest();
  }
  await travel('Galinheiro');await until('document.querySelector("#place").textContent==="Galinheiro"',500);
  await travel('Recolher ovos nos ninhos','animals');
  assert.equal(await evaluate('document.querySelector("#panelBody").innerText.includes("Adote um animal no comedouro.")'),false);
  await label('Galinha 1 · recolher Ovo');assert.equal((await state()).bag.item_animal_egg,1);
  await travel('Caixa de remessas','shipping');await send({evaluate,label,until},'Ovo');await rest();
  await load();await resume();
  assert.equal((await state()).village.lastReceipt,12);assert.deepEqual(errors,[]);
  console.log('PASS · dia', (await state()).day,'primeiro ovo pago, sem crédito de teste');
};
