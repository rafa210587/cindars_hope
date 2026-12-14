'use strict';
const {send}=require('./operar-manifesto.cjs');
const fs=require('node:fs');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors}){
  const base='prototipo/evidencia/pos-correcoes/',source='campanha-45-r14/antes-da-escolha.json',rows=[];
  const alloy='item_material_bromecian_alloy',veil='item_veil_that_does_not_exist',title='Festival dos Véus';
  const state=()=>evaluate('Estado.carregar("teste")');
  async function note(action,extra={}){const s=await state(),row={action,day:s.day,hour:s.hour,scene:s.scene,gold:s.gold,xp:s.xp,ending:s.adv.ending,epilogueDay:s.adv.epilogueDay,
    corruption:s.adv.corruption||0,alloy:s.bag[alloy]||0,chest:s.village.chest[alloy]||0,shipment:s.village.shipment[alloy]||0,receipt:s.village.lastReceipt||0,
    alloyOrigin:s.origin.stores.bag[alloy]||[],veil:s.bag[veil]||0,veilOrigin:s.origin.stores.bag[veil]||[],done:!!s.village.events.fq_veus_y6?.done,...extra};
    rows.push(row);console.log(action,row.day,row.gold,row.alloy,row.corruption);
    fs.writeFileSync(base+'campanha-45-r14/usar-veus.json',JSON.stringify({source,rows},null,2));return row;}
  async function close(){for(let i=0;i<6&&await evaluate('!document.querySelector("#shade").hidden');i++)await click('#close');}
  async function map(n){await close();await press('m','KeyM');await label(n);}
  const visible=(n,blocked=false)=>'[...document.querySelectorAll("#panelBody button'+(blocked?'.blocked':':not(.blocked)')+'")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(n)+')';
  async function button(n){await until(visible(n),700);await label(n);}
  async function resume(){await load();await click('#secondary');await label('Retomar a última cópia de teste');}
  async function waitNight(){await close();await press('Escape','Escape');await button('Calendário');while((await state()).hour<20)await button('Aguardar 1 hora');}
  await evaluate('Estado.salvar('+fs.readFileSync(base+source,'utf8')+',"teste")');await resume();const start=await note('Antes da escolha, com liga da campanha');
  await map('Fazenda');await map('Baú');
  const selector='input[aria-label="Quantidade · Guardar · Liga bromeciana"]';
  await until('!!document.querySelector('+JSON.stringify(selector)+')',700);
  await evaluate('document.querySelector('+JSON.stringify(selector)+').closest(".sale-row").lastElementChild.click()');await button('Guardar · Liga bromeciana');
  const clear=await note('Ligas antigas isoladas no baú');assert.equal(clear.alloy,0);
  await map('Cindar’s Hope');await map('Fonte de Anya');await button('Usar a Fonte');await button('Confirmar · Usar');await button('Explorar o filão bromeciano');
  await resume();const first=await note('Primeira extração após recarga');assert.equal(first.alloy,1);assert.equal(first.alloyOrigin[0].kind,'earned');assert.equal(first.corruption,start.corruption+1);assert.equal(first.gold,start.gold);
  await map('Fonte de Anya');await until(visible('Explorar o filão bromeciano',true),700);
  await map('Fazenda');await map('Caixa de remessas');await send({evaluate,label,until},'Liga bromeciana');await map('Descanso');await button('Dormir até amanhã');await resume();
  const paid=await note('Remessa da liga diária');assert.equal(paid.receipt,90);assert.equal(paid.gold,start.gold+90);assert.equal(paid.chest,start.alloy+start.chest);
  await map('Cindar’s Hope');await map('Fonte de Anya');await button('Explorar o filão bromeciano');const second=await note('Extração do dia seguinte');assert.equal(second.alloy,1);assert.equal(second.corruption,first.corruption+1);
  await map('Fazenda');await map('Descanso');while((await state()).day<637)await button('Dormir até amanhã');
  await map('Cindar’s Hope');await map(title);await button('Participar · '+title);assert.ok(await evaluate(visible('Adquirir o véu dos ausentes',true)));
  await waitNight();await map(title);const before=await note('Yael chegou à feira');await button('Adquirir o véu dos ausentes');await resume();const purchased=await note('Véu comprado após recarga');assert.equal(purchased.gold,before.gold-15);assert.equal(purchased.veil,1);assert.equal(purchased.veilOrigin[0].cap,14);
  await map(title);await until(visible('Adquirir o véu dos ausentes',true),700);await button('Entregar · '+title);await resume();
  const finished=await note('Recompensa da feira após recarga');assert.ok(finished.done);assert.equal(finished.gold-before.gold,45);assert.equal(finished.xp-before.xp,80);
  await map('Fazenda');await map('Baú');await until('!document.querySelector("#shade").hidden&&document.querySelector("#shade").dataset.panel==="chest"',700);
  const display=await evaluate('[...document.querySelectorAll("#panelBody .action")].map(x=>x.firstChild.textContent).find(t=>t.toLowerCase().includes("véu")||t.includes("veil_that"))');
  await note('Nome do véu na mochila do baú',{display});assert.equal(display,'Guardar · Véu dos ausentes');assert.deepEqual(errors,[]);
};
