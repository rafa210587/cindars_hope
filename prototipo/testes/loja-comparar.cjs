'use strict';
module.exports=async function({c,load,viewport,evaluate,click,label,press,stored,capture,until,assert,errors}){
  await viewport(1280,800);
  await evaluate(`(()=>{const s=Estado.novo();s.intro=-1;s.tutorial=false;s.scene='town';s.hour=12;s.village.shop='shop_weapons_armor';s.village.marketTab='buy';s.gold=500;Estado.salvar(s,'campanha')})()`);
  await load();await click('#start');await press('m','KeyM');await label('Mercado');await until("document.querySelector('#shade').dataset.panel==='market'",750);
  if(!await evaluate("!!document.querySelector('.shop-gear [data-pair-source=shop][data-pair-item^=weapon_]')")){
    await label('Escolher comerciante');await label('Banca de armas e armaduras');
  }
  const quoted=await evaluate(`(()=>{
    const s=Estado.carregar('campanha');
    return Aventura.actions(s,'market').filter(a=>a.offer?.arsenal&&!a.disabled).map(a=>({id:a.id,...a.offer}))
  })()`);
  assert.ok(quoted.length>=2,JSON.stringify(quoted));
  const shop=id=>'.shop-gear [data-pair-source="shop"][data-pair-item="'+id+'"]',equipped='.shop-gear [data-pair-source="worn"]';
  const state=()=>stored('campanha'),before=await state();
  const unchanged=s=>[s.gold,s.bag,s.village.stock,s.adv.durability,s.adv.right,s.adv.left,s.adv.worn];
  const [first,second]=quoted;
  async function hover(sel){
    const xy=await evaluate(`(()=>{const el=document.querySelector(${JSON.stringify(sel)});el.scrollIntoView({block:'center'});const r=el.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
    await c('Input.dispatchMouseEvent',{type:'mouseMoved',...xy});
  }
  assert.equal(await evaluate("document.querySelector('[data-shop-buy]')===null"),true);
  await click(shop(first.item));
  assert.ok((await evaluate("document.querySelector('.market-baseline').textContent")).includes('Espada de ferro'));
  assert.ok(await evaluate("document.querySelector('.market-projection > table tbody tr')!==null"));
  await capture('loja-oferta-equipada-desktop');
  assert.deepEqual(unchanged(await state()),unchanged(before));
  if(await evaluate("document.querySelector('#market-slot option[value=left]')!==null")){
    await evaluate("(()=>{const slot=document.querySelector('#market-slot');slot.value='left';slot.dispatchEvent(new Event('change'));})()");
    assert.ok((await evaluate("document.querySelector('.market-baseline').textContent")).includes('Espaço livre'));
  }
  await click('#market-pin');await hover(shop(second.item));
  await until("document.querySelector('.shop-gear .char-pair-names')?.innerText.split('Loja').length===3");
  assert.deepEqual(unchanged(await state()),unchanged(before));
  await capture('loja-comparar-pecas');
  await evaluate(`document.querySelector(${JSON.stringify(equipped)}).focus()`);
  assert.ok(await evaluate("document.querySelector('.shop-gear .char-pair-names').innerText.includes('Equipado')"));
  await viewport(412,840);
  const ammo=await evaluate("document.querySelector('.shop-gear [data-pair-item^=item_ammo]').dataset.pairItem");
  await click(shop(ammo));assert.equal(await evaluate("document.querySelector('.shop-gear .char-pair-result').childElementCount"),0);
  await click(shop(second.item));assert.deepEqual(unchanged(await state()),unchanged(before));
  const buy='.shop-gear [data-shop-buy="'+second.id+'"]';assert.ok(await evaluate(`document.querySelector(${JSON.stringify(buy)}).textContent.startsWith('Comprar')`));
  await click(buy);const after=await state();assert.equal(after.gold,before.gold-second.price);
  assert.ok(after.adv.durability[second.item]>0);assert.equal(after.adv.right,before.adv.right);
  await click('#brand');await evaluate("(()=>{const x=document.querySelector('#title-language');x.value='en';x.dispatchEvent(new Event('change',{bubbles:true}));})()");
  await load();await click('#start');await press('m','KeyM');await label('Market');await until("document.querySelector('.shop-gear .shop-gear-card')",750);
  const affordable=await evaluate("Aldeia.actions(Estado.carregar('campanha'),'market').find(a=>a.offer?.item.startsWith('item_ammo')&&!a.disabled)");
  const ammoRows=await evaluate("[...document.querySelectorAll('.shop-gear [data-pair-source=shop][data-pair-item^=item_ammo]')].map(v=>v.dataset.pairItem)");
  await c('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  for(const id of ammoRows.slice(0,2)){
    const xy=await evaluate(`(()=>{const b=document.querySelector(${JSON.stringify(shop(id))});b.scrollIntoView({block:'center',inline:'center'});const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()`);
    assert.equal(await evaluate(`document.elementFromPoint(${xy.x},${xy.y})?.closest('[data-pair-item]')?.dataset.pairItem`),id,JSON.stringify(xy));
    await c('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[xy]});await c('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    if(id===ammoRows[0])await click('#market-pin');
    await until("document.querySelector('.shop-gear-card[aria-current=true]').dataset.pairItem==="+JSON.stringify(id),20);
  }
  await until("document.querySelector('.char-pair-names')");
  await c('Emulation.setTouchEmulationEnabled',{enabled:false});
  assert.ok(await evaluate("document.querySelector('.char-pair-names').textContent.includes('Pinned · Shop')"));
  assert.deepEqual(await evaluate("[...document.querySelectorAll('.char-pair-result [data-stat=arrowDamage] td')].map(c=>c.textContent)"),['2','4','+2']);
  assert.ok(await evaluate("document.querySelector('.shop-gear-price').textContent.includes('coins')"));
  await capture('loja-comparar-412-en');
  assert.deepEqual(unchanged(await state()),unchanged(after));
  await click(shop(affordable.offer.item));
  const buyAmmo='.shop-gear [data-shop-buy="'+affordable.id+'"]';assert.ok(await evaluate(`document.querySelector(${JSON.stringify(buyAmmo)}).textContent.startsWith('Buy')`));
  await click(buyAmmo);const finished=await state(),id=affordable.offer.item;
  assert.equal(finished.gold,after.gold-affordable.offer.price);
  assert.equal(finished.bag[id],(after.bag[id]||0)+affordable.offer.quantity);
  const stockKey=finished.village.shop+'/'+id;
  assert.equal(finished.village.stock[stockKey],(after.village.stock[stockKey]||0)+1);
  async function catalogShop(shopId,language){
    await click('#brand');
    await evaluate(`(()=>{const x=document.querySelector('#title-language');x.value=${JSON.stringify(language)};x.dispatchEvent(new Event('change',{bubbles:true}));})()`);
    await click('#secondary');
    await evaluate("document.querySelector('#panelBody button.action').click()");
    await evaluate(`(()=>{const category=document.querySelector('.catalog-filters select'),search=document.querySelector('.catalog-filters input');category.value='shops';category.dispatchEvent(new Event('change'));search.value=${JSON.stringify(shopId)};search.dispatchEvent(new Event('input'));document.querySelector('#panelBody .action-list button').click()})()`);
    await until("!!document.querySelector('.market-counter')");
  }
  await viewport(1280,800);await catalogShop('shop_brumdar','pt-BR');
  const portrait=await evaluate("document.querySelector('.market-header img')?.getAttribute('src')");
  assert.ok(portrait?.includes('brumdar'),portrait);
  const steel=await evaluate("document.querySelector('[data-pair-item^=weapon_]').dataset.pairItem");await click(shop(steel));
  await until("document.querySelector('#toast').hidden");
  await capture('loja-brumdar-oferta-desktop');
  await viewport(412,840);await capture('loja-brumdar-oferta-retrato');
  await catalogShop('shop_eiran','en');
  assert.equal(await evaluate("document.querySelectorAll('.market-counter [data-pair-item^=weapon_]').length"),0);
  const wheat='item_seed_wheat';await click(shop(wheat));
  assert.equal(await evaluate("!!document.querySelector('.market-baseline, #market-slot, .market-projection table')"),false);
  assert.ok(await evaluate("document.querySelector('.market-projection').textContent.includes('In backpack')"));
  await capture('loja-sementes-412-en');
  const groceries=await stored('teste'),purchase=await evaluate("Aldeia.actions(Estado.carregar('teste'),'market').find(a=>a.offer?.item==='item_seed_wheat')");
  await click('[data-shop-buy="'+purchase.id+'"]');const groceriesAfter=await stored('teste');
  assert.equal(groceriesAfter.gold,groceries.gold-purchase.offer.price);assert.equal(groceriesAfter.bag[wheat],groceries.bag[wheat]+purchase.offer.quantity);
  // Isolated catalog fixture: the shipped stalls do not currently stock rings.
  await evaluate("AldeiaDados.shops.shop_brumdar.stock.item_acc_ring_swiftcurrent=[2,1,30,'']");
  await catalogShop('shop_brumdar','pt-BR');await click(shop('item_acc_ring_swiftcurrent'));
  assert.deepEqual(await evaluate("[...document.querySelector('#market-slot').options].map(o=>o.value)"),['ring','ring2']);
  await evaluate("(()=>{const x=document.querySelector('#market-slot');x.value='ring2';x.dispatchEvent(new Event('change'))})()");
  assert.equal(await evaluate("document.querySelector('#market-slot').value"),'ring2');
  assert.ok(await evaluate("document.querySelector('.market-projection [data-stat=dodgeCost]')!==null"));
  assert.deepEqual(errors,[]);console.log('Loja PT/EN: Brumdar e banca, comparação automática e A/B, dois espaços de anel, retrato, compras em lote e loja de sementes.');
};
