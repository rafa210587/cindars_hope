'use strict';
module.exports=async({load,evaluate,click,label,until,sleep,assert,errors,capture,viewport,press})=>{
  await viewport(1280,800);await load();
  await evaluate(`(()=>{
    const s=Estado.novo();s.intro=-1;s.tutorial=false;Aventura.actions(s,'skills');
    s.bag.item_material_wood=13;Mochila.sync(s,true);
    s.selectedItemSlot=s.pack.findIndex(x=>x?.id==='item_material_wood');
    Estado.salvar(s,'teste');
    const resume=Estado.carregar;
    Estado.carregar=(...args)=>window.demo=resume(...args);
    window.pad={index:0,connected:true,axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false,value:0}))};
    Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]});
  })()`);
  const tap=async i=>{
    await evaluate('pad.buttons['+i+'].value=1');await sleep(160);
    await evaluate('pad.buttons['+i+'].value=0');await sleep(220);
  };
  const check=async()=>{
    assert.ok(await evaluate("document.querySelector('#panelBody').scrollWidth<=document.querySelector('#panelBody').clientWidth+1"));
    assert.equal(await evaluate("Array.from(document.querySelectorAll('#panelBody select')).filter(s=>s.getClientRects().length).length"),0);
  };
  await click('#secondary');await label('Retomar a última cópia de teste');await press('i','KeyI');await until("document.querySelector('.bag-bindings')");
  const src=await evaluate('demo.selectedItemSlot');
  await click('[data-bind="2"]');assert.equal(await evaluate('demo.quick[2]'),'item_material_wood');
  await check();await capture('mochila-troca','png');
  await click('.bag-commands button:nth-child(2)');await click('.split-step button:last-child');
  assert.equal(await evaluate('document.querySelector(".split-step output").value'),'7');
  await capture('mochila-divisao','png');
  await click('#split-confirm');assert.equal(await evaluate('demo.pack[demo.selectedItemSlot].n'),6);
  await evaluate("document.querySelector('.bag-commands button').focus()");
  await tap(0);await until("document.querySelector('.targeting')");
  await tap(1);await until("document.querySelector('.bag-commands')&&!document.querySelector('.targeting')&&!document.querySelector('#shade').hidden");
  await click('.bag-commands button');await click('#bag-next');
  const dest=await evaluate("Number(document.querySelector('.pack .unfilled').dataset.slot)");
  await click('.pack .unfilled');assert.ok(await evaluate('!demo.pack['+src+']&&demo.pack['+dest+'].n===6'));
  await click('.bag-switch button:last-child');await check();await capture('mochila-equipar','png');
  await click('[data-folio=character]');await click('.folio-shortcuts');await check();
  await click('.spell-tiles [data-choice=spell_minor_heal]');assert.equal(await evaluate('demo.adv.spell'),'spell_minor_heal');
  await viewport(360,800);await sleep(350);await check();
  await click('[data-folio=inventory]');await click('.bag-switch button:first-child');await check();
  await evaluate("document.querySelector('.bag-detail-heading').scrollIntoView()");
  await capture('mochila-estreita','png');
  assert.deepEqual(errors,[]);console.log('OK mochila, controle, equipamento e grimório');
};
