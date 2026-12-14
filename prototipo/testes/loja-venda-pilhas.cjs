'use strict';
module.exports=async function({load,viewport,evaluate,click,label,stored,capture,until,assert,errors}){
  const id='item_material_leather';
  await viewport(1280,800);
  await evaluate(`(()=>{
    const s=Estado.novo(),id='item_material_leather';s.intro=-1;s.tutorial=false;s.gold=2000;
    s.bag[id]=14;s.pack=[{id,n:6},{id,n:8},...Array(38).fill(null)];s.seedStacksMigrated=true;
    Procedencia.create(s);s.origin.stores.bag[id]=[...Procedencia.plain('earned',6),...Procedencia.purchased(8,24)];
    s.origin.slots[0]={id,rows:Procedencia.plain('earned',6)};s.origin.slots[1]={id,rows:Procedencia.purchased(8,24)};
    Mochila.sync(s,true);Estado.salvar(s,'campanha');
  })()`);
  await load();
  async function open(language){
    await evaluate(`(()=>{const x=document.querySelector('#title-language');x.value=${JSON.stringify(language)};x.dispatchEvent(new Event('change',{bubbles:true}));})()`);
    await click('#secondary');await evaluate("document.querySelector('#panelBody button.action').click()");
    await evaluate("(()=>{const category=document.querySelector('.catalog-filters select'),search=document.querySelector('.catalog-filters input');category.value='shops';category.dispatchEvent(new Event('change'));search.value='shop_brumdar';search.dispatchEvent(new Event('input'));document.querySelector('#panelBody .action-list button').click()})()");
    await label(language==='en'?'Sell from backpack':'Vender da mochila');await until("!!document.querySelector('.market-sale')");
  }
  await open('pt-BR');const before=await stored('teste');
  const expected=await evaluate(`(()=>{const st=Estado.carregar('teste');return Aldeia.stackSaleQuote(st,'sell',[{index:0,id:'${id}',quantity:2},{index:1,id:'${id}',quantity:5}]);})()`);
  assert.ok(expected);assert.equal(expected.rows[0].remaining,4);assert.equal(expected.rows[1].remaining,3);assert.equal(expected.rows[0].bagRemaining,7);
  assert.ok(expected.rows[0].value/2>expected.rows[1].value/5);
  const enter=(slot,value)=>evaluate(`(()=>{const input=document.querySelector('[data-sale-slot="${slot}"] input');input.value='${value}';input.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  const projected=()=>evaluate("document.querySelector('.sale-receipt .market-receipt dd').textContent");
  assert.ok(await evaluate("document.querySelector('#market-sell-confirm').disabled"));
  await enter(0,2);await enter(1,5);
  assert.ok((await projected()).startsWith(String(expected.total)));
  const specific=s=>[s.gold,s.bag,s.pack,s.origin.slots];
  assert.deepEqual(specific(await stored('teste')),specific(before));
  await click('.sale-receipt button:last-child');assert.deepEqual(specific(await stored('teste')),specific(before));
  await enter(0,2);await enter(1,5);await until("document.querySelector('#toast').hidden");
  await capture('loja-venda-pilhas-desktop');await viewport(412,840);await capture('loja-venda-pilhas-retrato');
  assert.ok(await evaluate("(()=>{const e=document.querySelector('.sale-receipt'),r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth;})()"));
  await click('#market-sell-confirm');
  const after=await stored('teste');assert.equal(after.gold,before.gold+expected.total);assert.equal(after.bag[id],7);assert.deepEqual(after.pack.slice(0,2),[{id,n:4},{id,n:3}]);assert.equal(after.origin.slots[1].rows[0].kind,'purchased');
  await click('#brand');await open('en');await enter(0,2);
  assert.equal(await evaluate("document.querySelector('#market-sell-confirm').textContent"),'Confirm sale');
  assert.ok(await evaluate("document.querySelector('.sale-left').textContent.includes('Left in stack')"));
  // Keep the panel open while the wallet changes, as if another shop action completed.
  await evaluate("(()=>{const original=Aldeia.reviewSale;Aldeia.reviewSale=function(state,...args){globalThis.saleTestState=state;return original(state,...args);};})()");
  await enter(0,3);await evaluate("saleTestState.gold+=1");
  const staleBefore=await stored('teste');await click('#market-sell-confirm');
  const staleAfter=await stored('teste');assert.equal(staleAfter.gold,staleBefore.gold+1);
  assert.deepEqual(staleAfter.pack,staleBefore.pack);assert.deepEqual(staleAfter.origin.slots,staleBefore.origin.slots);
  assert.ok(await evaluate("document.querySelector('#toast').textContent.includes('The sale changed')"));
  assert.ok(await evaluate("document.querySelector('#market-sell-confirm').disabled"));
  await click('#brand');
  await evaluate(`(()=>{const s=Estado.carregar('campanha'),id='${id}';s.origin.slots[0].rows=[...Procedencia.plain('invalid',2),...Procedencia.plain('earned',4)];s.origin.stores.bag[id]=[...s.origin.slots[0].rows,...s.origin.slots[1].rows].map(r=>({...r}));Estado.salvar(s,'campanha');})()`);
  await load();await open('pt-BR');
  assert.equal(await evaluate("document.querySelector('[data-sale-slot] input').max"),'4');
  assert.ok(await evaluate("document.querySelector('[data-sale-slot]').textContent.includes('Protegidas por origem: 2')"));
  await click('[data-sale-slot="0"] .sale-step button:last-child');assert.ok(await evaluate("document.querySelector('.sale-left').textContent.includes('Fica na pilha 2')"));
  await click('#market-sell-confirm');const restricted=await stored('teste');
  assert.deepEqual(restricted.origin.slots[0].rows,[{kind:'invalid',n:2,basis:0,cap:0}]);assert.equal(restricted.pack[1].n,8);
  assert.deepEqual(errors,[]);console.log('Loja: preço por origem em duas pilhas físicas, totais, cancelar, confirmar, persistir e PT/EN no Chromium.');
};
