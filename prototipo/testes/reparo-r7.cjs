'use strict';
const fs=require('node:fs');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors}){
  const dir='prototipo/evidencia/pos-correcoes/',source=dir+'campanha-45-r6/partida-final.json',sword='weapon_sword_mithril',item='item_weapon_sword_mithril',s=JSON.parse(fs.readFileSync(source)),rows=[];
  const state=()=>evaluate("Estado.carregar('teste')");
  const buttons=()=>evaluate('Array.from(document.querySelectorAll("#panelBody button"),b=>b.firstChild?.textContent.trim())');
  async function note(action,extra={}){const s=await state(),a=s.adv;const row={action,scene:s.scene,day:s.day,hour:s.hour,gold:s.gold,hand:a.right,condition:a.durability[sword],max:a.weaponMax[sword],origin:a.weaponSource[sword],bag:s.bag[item]||0,...extra};rows.push(row);fs.writeFileSync(dir+'reparo-r7.json',JSON.stringify({source,setup:'Cópia integral do fim da R6, navegação pela interface.',rows},null,2));console.log(action,row.gold,row.condition);}
  async function close(){for(let i=0;i<8&&await evaluate('!document.querySelector("#shade").hidden');i++)await click('#close');}
  async function map(n){await close();await press('m','KeyM');await label(n);}
  async function panel(id){await until('!document.querySelector("#shade").hidden&&document.querySelector("#shade").dataset.panel==='+JSON.stringify(id),650);}
  async function gear(){await close();await press('i','KeyI');await label('Equipamento e reparo');}
  async function select(id){return evaluate('(()=>{const el=document.querySelector(".equipment-compare select");el.value='+JSON.stringify(id)+';el.dispatchEvent(new Event("change"));return document.querySelector(".comparison-result").innerText})()');}
  async function resume(){await load();await click('#secondary');await label('Retomar a última cópia de teste');}
  await evaluate('Estado.salvar('+JSON.stringify(s)+',"teste")');await resume();await note('Chegada');
  await gear();let m=await select('av:right:'+sword);assert.match(m,/Espada de aço → Espada de mithril/);await note('Prévia da troca de aço para mithril',{comparison:m,listed:(await buttons()).filter(n=>/mithril/i.test(n))});await label('Principal · Espada de mithril');assert.equal((await state()).adv.right,sword);
  await resume();assert.equal((await state()).adv.right,sword);await note('Mithril empunhado após recarga');
  await map('Fazenda');await map('Cindar’s Hope');await map('Mercado');await panel('market');
  if(!(await buttons()).includes('Banca de armas e armaduras')&&(await buttons()).includes('Escolher comerciante'))await label('Escolher comerciante');
  await label('Banca de armas e armaduras');await label('Vender da mochila');
  assert.ok(!(await buttons()).includes('Vender · Espada de mithril'));await note('A espada empunhada fica fora dos itens vendáveis');
  await gear();
  let option=await evaluate('document.querySelector(".equipment-compare option[value=\'av:repair:weapon_sword_mithril\']").text');
  await note('Primeira cotação na banca',{option});assert.match(option,/157 moedas · faltam 16/);
  await map('Mercado');await panel('market');if((await buttons()).includes('Vender da mochila'))await label('Vender da mochila');
  const alloy=await evaluate("Aldeia.actions(Estado.carregar('teste'),'market').find(r=>r.id==='v:market:sell:item_material_bromecian_alloy').sale");
  await note('Cotação dos ingredientes da próxima liga',{available:alloy.available,unit:alloy.unit,fiveUnits:5*alloy.unit});
  for(let i=0;i<3;i++)await label('Vender · Minério de ferro');
  await gear();const before=await state();m=await select('av:repair:'+sword);await note('Prévia do reparo financiado pela venda de minério',{comparison:m});
  const entry=await evaluate("Aventura.actions(Estado.carregar('teste'),'inventory').find(r=>r.id==='av:repair:weapon_sword_mithril')");assert.ok(!entry.disabled,JSON.stringify(entry));const quote=parseInt(entry.detail);await label('Reparar Espada de mithril');
  const after=await state();assert.equal(before.gold-after.gold,quote);assert.equal(after.adv.durability[sword],after.adv.weaponMax[sword]);assert.equal(after.adv.weaponSource[sword],item);await note('Reparo aplicado',{quote});
  await resume();await gear();assert.ok(!(await buttons()).includes('Reparar Espada de mithril'));assert.equal((await state()).adv.durability[sword],100);
  m=await select('av:right:weapon_sword_steel');await label('Principal · Espada de aço');await resume();const stored=await state();assert.equal(stored.adv.right,'weapon_sword_steel');assert.equal(stored.adv.durability[sword],100);assert.equal(stored.adv.weaponSource[sword],item);await note('Guardada no arsenal após trocar para o aço e reabrir',{comparison:m});
  await map('Mercado');await panel('market');if((await buttons()).includes('Vender da mochila'))await label('Vender da mochila');assert.ok(!(await buttons()).includes('Vender · Espada de mithril'));await note('A espada no arsenal também não aparece para venda');
  // Controle do destino de venda. Na cópia, transferimos o exemplar reparado e fora das mãos do arsenal para a mochila, sem criar outra arma.
  await evaluate("(()=>{const s=Estado.carregar('teste'),w='weapon_sword_mithril',id=s.adv.weaponSource[w];delete s.adv.weaponMax[w];delete s.adv.weaponSource[w];delete s.adv.durability[w];s.bag[id]=(s.bag[id]||0)+1;Mochila.sync(s);Estado.salvar(s,'teste')})()");
  await resume();await map('Mercado');await panel('market');if((await buttons()).includes('Vender da mochila'))await label('Vender da mochila');
  const sale=await evaluate("Aldeia.actions(Estado.carregar('teste'),'market').find(r=>r.id==='v:market:sell:item_weapon_sword_mithril')");assert.ok(sale.sale.unit>0);await note('Controle isolado da espada reparada transferida à mochila',{unit:sale.sale.unit,quantity:sale.sale.available});
  const beforeSale=await state();await label('Vender · Espada de mithril');await resume();const sold=await state();assert.equal(sold.gold-beforeSale.gold,sale.sale.unit);assert.ok(!sold.bag[item]);assert.ok(!Object.hasOwn(sold.adv.durability,sword));await note('Venda do controle confirmada após recarga',{unit:sale.sale.unit});  assert.deepEqual(errors,[]);
};
