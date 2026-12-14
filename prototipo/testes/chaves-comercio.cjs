'use strict';
const {send,choices}=require('./operar-manifesto.cjs');
const fs=require('node:fs');
module.exports=async function({load,evaluate,click,label,press,until,capture,assert,errors}){
  const dir='prototipo/evidencia/pos-correcoes/',engraving='item_key_nymirian_engraving',deed='item_key_lot_deed_east',stone='item_material_stone';
  if(process.env.PROTO_COMERCIO_R9){
    const raw='item_blackstone_corrupted_shard',source='campanha-45-r8/partida-final.json',s=JSON.parse(fs.readFileSync(dir+source)),amount=s.bag[raw];
    assert.equal(amount,103);await evaluate('Estado.salvar('+JSON.stringify(s)+',"teste")');await resume();
    const title=await evaluate('Aldeia.label('+JSON.stringify(raw)+')');
    const has=verb=>evaluate('[...document.querySelectorAll("#panelBody button")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(verb+' · '+title)+')');
    const read=()=>evaluate('Estado.carregar("teste")');
    await map('Caixa de remessas');await until('document.querySelector("#shade").dataset.panel==="shipping"',650);assert.ok(!(await evaluate(choices)).includes(title));
    await map('Baú');await until('document.querySelector("#shade").dataset.panel==="chest"',650);await label('Guardar · '+title);
    assert.equal((await read()).bag[raw],amount-1);
    await load();await resume();await map('Baú');await label('Retirar · '+title);
    assert.equal((await read()).bag[raw],amount);await map('Cindar’s Hope');await map('Mercado');
    await until('document.querySelector("#shade").dataset.panel==="market"',650);
    if(!(await evaluate('document.querySelector("#panelBody").innerText')).includes('Vender da mochila'))await label('Banca de mantimentos');
    await label('Vender da mochila');assert.equal(await has('Vender'),false);
    assert.ok(await evaluate('[...document.querySelectorAll("#panelBody button")].some(b=>b.textContent.startsWith("Vender · "))'));
    const end=await read();assert.equal(end.gold,s.gold);assert.equal(end.bag[raw],amount);assert.deepEqual(errors,[]);
    fs.writeFileSync(dir+'fragmentos-comercio-r9.json',JSON.stringify({source,setup:'Cópia integral da R8, sem alterar inventário, ouro, posição ou relógio.',raw,amount,gold:end.gold,listedAtShipping:false,listedAtMarket:false,storedAndRetrievedAfterReload:true},null,2));return;
  }
  await evaluate(`(()=>{const s=Estado.novo();s.intro=-1;s.tutorial=false;s.hour=11;s.bag={item_key_nymirian_engraving:1,item_key_lot_deed_east:1,item_material_stone:3};return Estado.salvar(s,'teste')})()`);
  async function resume(){await click('#secondary');await label('Retomar a última cópia de teste');}
  async function map(route){for(let i=0;i<5&&await evaluate('!document.querySelector("#shade").hidden');i++)await click('#close');await press('m','KeyM');await label(route);}
  const panel=id=>until('!document.querySelector("#shade").hidden&&document.querySelector("#shade").dataset.panel==='+JSON.stringify(id),650);
  const state=()=>evaluate("Estado.carregar('teste')"),text=()=>evaluate('document.querySelector("#panelBody").innerText');
  const name=async id=>evaluate('Aldeia.label('+JSON.stringify(id)+')');
  const e=await name(engraving),d=await name(deed),material=await name(stone);await resume();
  await map('Caixa de remessas');await panel('shipping');const items=await evaluate(choices);assert.ok(!items.includes(e));assert.ok(!items.includes(d));
  await send({evaluate,label,until},material);assert.equal((await state()).village.shipment[stone],1);
  await map('Baú');await panel('chest');await label('Guardar · '+e);assert.equal((await state()).village.chest[engraving],1);
  await load();await resume();await map('Baú');await panel('chest');await label('Retirar · '+e);assert.equal((await state()).bag[engraving],1);
  await map('Cindar’s Hope');await map('Mercado');await panel('market');
  if(!(await text()).includes('Vender da mochila'))await label('Banca de mantimentos');
  await label('Vender da mochila');
  const menu=await text();assert.ok(!menu.includes('Vender · '+e));assert.ok(!menu.includes('Vender · '+d));
  const before=(await state()).gold;await label('Vender · '+material);const s=await state();
  assert.ok(s.gold>before);assert.equal(s.bag[engraving],1);assert.equal(s.bag[deed],1);
  await capture('pos-correcoes/chaves-comercio');assert.deepEqual(errors,[]);
  fs.writeFileSync(dir+'chaves-comercio.json',JSON.stringify({fixture:'Slot de teste, gravura, escritura leste e três pedras.',shipping:s.village.shipment,sellGold:s.gold-before,restoredEngraving:s.bag[engraving],preservedDeed:s.bag[deed],bagStone:s.bag[stone],checkedScreens:['remessa','baú antes e após recarga','loja da praça']},null,2));
};
