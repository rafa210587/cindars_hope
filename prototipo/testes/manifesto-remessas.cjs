'use strict';
const {send}=require('./operar-manifesto.cjs');
module.exports=async function({load,evaluate,click,label,press,until,viewport,capture,assert,errors}){
  const fixture=await evaluate(`(()=>{
    const s=Estado.novo();s.intro=-1;s.tutorial=false;s.bag.item_crop_wheat=8;s.village.shipment.item_material_stone=2;
    Procedencia.reconcile(s);Mochila.sync(s);Estado.salvar(s,'campanha');
    return {gold:s.gold,seed:s.bag.item_seed_wheat,quote:Aldeia.shipmentQuote(s,'item_crop_wheat',3)};
  })()`);
  await load();await click('#start');
  async function visit(destination){
    if(await evaluate('!document.querySelector("#shade").hidden'))await click('#close');
    await press('m','KeyM');await label(destination);
    await until('!document.querySelector("#shade").hidden && document.querySelector("#panelTitle").textContent==='+JSON.stringify(destination),750);
  }
  async function fill(qty){
    await evaluate(`(()=>{const sel=document.querySelector('#manifest-item');sel.value='item_crop_wheat';sel.dispatchEvent(new Event('change'));
      const n=document.querySelector('#manifest-quantity');n.value=${qty};n.dispatchEvent(new Event('input'));})()`);
  }
  const stored=()=>evaluate(`(()=>{const s=Estado.carregar('campanha');return {wheat:s.bag.item_crop_wheat,seed:s.bag.item_seed_wheat,gold:s.gold,box:s.village.shipment,paid:s.village.lastReceipt}})()`);
  await visit('Caixa de remessas');await fill(3);
  await capture('manifesto-remessas-desktop');
  await viewport(412,840);await fill(9);
  assert.ok(await evaluate("document.querySelector('.manifest-send').disabled"));
  await fill(3);
  const preview=await evaluate(`(()=>{const form=document.querySelector('.manifest-form'),confirm=form.querySelector('.manifest-send').getBoundingClientRect();
    return {values:[...form.querySelectorAll('dd')].map(e=>parseInt(e.textContent,10)),width:form.scrollWidth<=form.clientWidth,
      confirm:confirm.bottom<=window.innerHeight&&confirm.height>=44}})()`);
  assert.deepEqual(preview.values,[5,fixture.quote.total-fixture.quote.added,fixture.quote.added,fixture.quote.total]);
  assert.ok(preview.width&&preview.confirm);
  await capture('manifesto-remessas-412');await label('Cancelar');
  const before=await stored();assert.equal(before.wheat,8);assert.deepEqual(before.box,{item_material_stone:2});
  await visit('Caixa de remessas');await send({evaluate,label,until},'Trigo',3);
  const after=await stored();assert.equal(after.gold,fixture.gold);assert.equal(after.seed,fixture.seed);assert.equal(after.wheat,5);assert.equal(after.box.item_crop_wheat,3);
  assert.ok(await evaluate("document.querySelector('.manifest-send').disabled"));
  await load();await click('#start');await visit('Descanso');await label('Dormir até amanhã');
  const morning=await stored();assert.equal(morning.paid,fixture.quote.total);assert.equal(morning.gold,fixture.gold+fixture.quote.total);assert.deepEqual(morning.box,{});
  assert.deepEqual(errors,[]);console.log('Manifesto confirmado em 1280 × 800 e 412 × 840',JSON.stringify({preview,after,morning}));
};
