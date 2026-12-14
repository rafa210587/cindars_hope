'use strict';
const fs=require('node:fs');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors}){
  const dir='prototipo/evidencia/pos-correcoes/',source=dir+'campanha-45-r7/partida-final.json',snapshot=JSON.parse(fs.readFileSync(source)),item='item_shop_weapon_sword_iron',ore='item_material_iron_ore',rows=[];
  const state=()=>evaluate("Estado.carregar('teste')");
  const buttons=()=>evaluate('Array.from(document.querySelectorAll("#panelBody button"),b=>b.firstChild?.textContent.trim())');
  async function note(action,extra={}){const s=await state();const row={action,scene:s.scene,day:s.day,gold:s.gold,occupied:s.pack.filter(Boolean).length,ore:s.bag[ore]||0,bag:s.bag[item]||0,chest:s.village.chest[item]||0,jobs:s.village.jobs.map(j=>j.id),...extra};rows.push(row);fs.writeFileSync(dir+'estoque-r8.json',JSON.stringify({source,setup:'Cópia integral do fim da R7 no slot de teste. Nenhum item, local ou desbloqueio alterado.',rows},null,2));console.log(action,row.occupied,row.bag,row.chest);return row;}
  async function close(){for(let i=0;i<8&&await evaluate('!document.querySelector("#shade").hidden');i++)await click('#close');}
  async function map(n){await close();await press('m','KeyM');await label(n);}
  async function button(n){await until('!document.querySelector("#shade").hidden&&[...document.querySelectorAll("#panelBody button:not(.blocked)")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(n)+')',650);await label(n);}
  async function resume(){await load();await click('#secondary');await label('Retomar a última cópia de teste');}
  await evaluate('Estado.salvar('+JSON.stringify(snapshot)+',"teste")');await resume();const initial=await note('Campanha orgânica carregada');assert.equal(initial.occupied,40);
  await map('Fazenda');await map('Oficina');if((await state()).village.station!==2)await button('Forja');
  await button('Fabricar · Espada de ferro');const job=await note('Pedido de espada na forja cheia');assert.equal(initial.ore-job.ore,2);
  await button('Recolher · Espada de ferro');const feedback=await evaluate('document.querySelector("#toast").textContent');assert.match(feedback,/Mochila cheia/);const blocked=await note('Coleta com mochila cheia',{feedback});assert.deepEqual(blocked.jobs,job.jobs);assert.equal(blocked.bag,initial.bag);
  await resume();await map('Baú');const space=await evaluate('Aldeia.label("item_essence_arcane")');await button('Guardar · '+space);await map('Oficina');await button('Recolher · Espada de ferro');const got=await note('Pedido recolhido depois de liberar uma vaga');assert.equal(got.bag,1);assert.equal(got.jobs.length,0);
  await map('Baú');await button('Guardar · Espada de ferro');await resume();const stored=await note('Espada guardada após recarga');assert.equal(stored.chest,1);assert.equal(stored.bag,0);
  await map('Baú');await button('Retirar · Espada de ferro');await resume();const taken=await note('Espada retirada após recarga');assert.equal(taken.chest,0);assert.equal(taken.bag,1);
  await map('Cindar’s Hope');await map('Mercado');await until('!document.querySelector("#shade").hidden&&document.querySelector("#shade").dataset.panel==="market"',650);
  if(!(await buttons()).includes('Banca de armas e armaduras')&&(await buttons()).includes('Escolher comerciante'))await label('Escolher comerciante');
  await button('Banca de armas e armaduras');await button('Vender da mochila');const quote=await evaluate("Aldeia.actions(Estado.carregar('teste'),'market').find(r=>r.id==='v:market:sell:item_shop_weapon_sword_iron').sale.unit");
  await button('Vender · Espada de ferro');await resume();const end=await note('Espada vendida uma vez e recarregada',{quote});assert.equal(end.gold-initial.gold,quote);assert.equal(end.bag+end.chest,0);assert.deepEqual(errors,[]);
};
