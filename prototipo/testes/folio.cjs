'use strict';
module.exports=async({c,sleep,load,viewport,evaluate,click,press,stored,capture,until,assert,errors})=>{
 for(const w of [1280,360]){
  await viewport(w,800);
  await evaluate("(()=>{const s=Estado.novo();s.intro=-1;s.tutorial=false;s.level=6;s.xp=526;Aventura.actions(s,'skills');s.hp=81;s.energy=72;s.bag.item_acc_ring_swiftcurrent=1;s.bag.item_armor_light_leather=1;Mochila.sync(s,true);Estado.salvar(s,'campanha')})()");
  await load();await click('#start');await press('k','KeyK');await until("document.querySelector('.char-overview')");
  const shot=async name=>{
   assert.ok(await evaluate("document.querySelector('#panelTag').getBoundingClientRect().height>0"));
   await capture('folio-'+name+'-'+w,'png');
   const dims=await evaluate("(()=>{const p=document.querySelector('#panelBody');return [p.clientWidth,p.scrollWidth,p.scrollHeight,p.scrollTop]})()");
   console.log(w,name,dims);assert.ok(dims[1]<=dims[0]+1);
  };
  assert.ok(await evaluate(`[...document.querySelectorAll('.char-vitals>div')].every((row,i)=>{
    const id=['hp','mana','energy'][i],hud=document.querySelector('#meter-'+id),icon=row.querySelector('dt svg');
    return row.dataset.vital===id&&icon&&icon.isEqualNode(hud.querySelector('svg'))&&getComputedStyle(icon).color===getComputedStyle(hud.querySelector('svg')).color&&row.querySelector('meter').getBoundingClientRect().width>12;
  })&&document.querySelectorAll('.char-vitals dt svg').length===3`));
  await shot('personagem');
  await click('.folio-invest');
  const unspent=(await stored('campanha')).adv.attributes;
  await click('.attribute-seal[data-key=dexterity]');
  assert.deepEqual((await stored('campanha')).adv.attributes,unspent);
  assert.ok(await evaluate("document.querySelector('#attribute-dexterity').getClientRects().length===1"));
  await shot('atributos');
  await evaluate("document.querySelector('[data-folio=inventory]').click()");
  await shot('mochila');
  assert.equal(await evaluate("document.querySelector('#panelBody').scrollTop"),0);
  await click('#bag-empty');assert.equal(await evaluate("document.querySelectorAll('.pack .unfilled').length"),0);
  await click('#bag-empty');assert.ok(await evaluate("document.querySelectorAll('.pack .unfilled').length>0"));
  await click('[data-folio=skills]');await until("document.querySelector('#grimorio')?.style.height.endsWith('px')");
  const frame=(await c('Page.getFrameTree')).frameTree.childFrames.find(f=>f.frame.url.includes('grimorio.html'));
  const {executionContextId:contextId}=await c('Page.createIsolatedWorld',{frameId:frame.frame.id,worldName:'folio'});
  const inside=async expression=>{
    const result=await c('Runtime.evaluate',{expression,contextId,returnByValue:true});
    if(result.exceptionDetails)throw Error(result.exceptionDetails.exception.description);
    return result.result.value;
  };
  for(let i=0;i<80&&!await inside("document.body.classList.contains('campaign')");i++)await sleep(75);
  assert.equal(await inside("document.querySelector('.nd.selected').dataset.i"),'1');
  await shot('talentos');
  const before=(await stored('campanha')).adv.points;
  await inside("document.querySelector('[data-i=\"24\"]').click()");
  assert.ok(await inside("document.querySelector('#buy').disabled"));
  assert.equal((await stored('campanha')).adv.points,before);
  await inside("document.querySelector('[data-i=\"1\"]').click()");
  await shot('treino');
  assert.ok(await inside("document.documentElement.scrollWidth<=innerWidth+1"));
  await inside("document.querySelector('#buy').click()");
  await until("Estado.carregar('campanha').adv.points==="+(before-1));
  const pick=i=>inside("document.querySelectorAll('.shortcut-bar button')["+i+"].click()");
  const confirm=()=>inside("document.querySelector('.shortcut-prompt button:last-child').click()");
  const waitBar=async()=>{
    for(let i=0;i<80;i++){
      if(await inside("document.querySelectorAll('.shortcut-bar button:enabled').length===4"))return;
      await sleep(75);
    }
    throw Error(await inside("document.querySelector('#preview').innerText"));
  };
  await waitBar();await pick(0);
  await until("Estado.carregar('campanha').adv.slots[0]===Grimorio.catalog.M01.action");
  await waitBar();
  assert.equal(await inside("document.querySelector('.nd.selected kbd').textContent"),'1');
  await shot('atalhos');
  const equipped=(await stored('campanha')).adv.slots;
  await inside("document.querySelector('[data-i=\"3\"]').click()");
  await inside("document.querySelector('#buy').click()");
  await waitBar();await pick(0);
  await shot('troca');
  assert.deepEqual((await stored('campanha')).adv.slots,equipped);
  await inside("document.querySelector('.shortcut-prompt button').click()");
  assert.deepEqual((await stored('campanha')).adv.slots,equipped);
  await pick(0);await confirm();
  await until("Estado.carregar('campanha').adv.slots[0]===Grimorio.catalog.M03.action");
  await waitBar();await pick(2);await confirm();
  await until("Estado.carregar('campanha').adv.slots[2]===Grimorio.catalog.M03.action");
  assert.equal((await stored('campanha')).adv.slots[0],null);
  await waitBar();await pick(2);await confirm();
  await until("Estado.carregar('campanha').adv.slots[2]===null");
  await waitBar();await pick(1);await until("Estado.carregar('campanha').adv.slots[1]===Grimorio.catalog.M03.action");
  assert.equal((await stored('campanha')).adv.points,before-2);
  await press('Escape','Escape');await until("document.querySelector('#shade').hidden");
  await press('k','KeyK');await click('.folio-shortcuts');await click('.prepared-belt button:nth-child(2)');await shot('barra');
  const saved=(await stored('campanha')).adv.slots;
  await evaluate("(()=>{const p=document.querySelector('#prepared-slot-1');p.value=Grimorio.catalog.M01.action;p.dispatchEvent(new Event('change'))})()");
  await until("document.querySelector('.prepared-change button')");
  await press('Escape','Escape');
  assert.deepEqual((await stored('campanha')).adv.slots,saved);
  assert.ok(await evaluate("!document.querySelector('#shade').hidden&&!document.querySelector('.prepared-change button')"));
  await press('Escape','Escape');
 }
 assert.deepEqual(errors,[]);
};
