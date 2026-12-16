'use strict';
module.exports=async function({c,load,viewport,evaluate,click,label,until,press,stored,capture,assert,errors}){
  const verifyPreparation=process.env.PROTO_VALIDAR_PREPARO==='1';
  await viewport(390,780);
  await c('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
  await load();
  if(process.env.PROTO_MOCHILA_ORDENADA==='1'){
    await evaluate("(()=>{const s=Estado.novo();s.intro=-1;s.level=4;s.bag.item_material_wood=8;Estado.salvar(s,'teste')})()");
    await click('#secondary');await label('Retomar a última cópia de teste');await press('u','KeyU');
    await click('#tree-crafting');
    assert.equal(await evaluate("!!document.querySelector('[id=\"skill-crafting.mecanismo_campo\"]')"),false);
    for(const node of ['crafting_fast_hands','crafting_pack_order']){await click('#skill-'+node);await click('#skill-confirm');}
    assert.equal((await stored('teste')).adv.ranks.crafting_pack_order,1);
    await press('Escape','Escape');await press('i','KeyI');
    const slot=(await stored('teste')).pack.findIndex(s=>s?.id==='item_material_wood');
    await click('.pack button[data-slot="'+slot+'"]');await label('Reservar espaço');await label('Salvar conjunto de atalhos');
    await load();await click('#secondary');await label('Retomar a última cópia de teste');await press('i','KeyI');
    await label('Restaurar atalhos');assert.equal((await stored('teste')).packReservations[slot],'item_material_wood');
    await until("document.querySelector('#toast').hidden");await capture('mochila-ordenada-celular');
    await label('Liberar espaço reservado');assert.equal((await stored('teste')).packReservations[slot],undefined);
    assert.deepEqual(errors,[]);console.log('PASS Chromium 390 × 780: treino pelo menu, reserva, conjunto, recarga de save e liberação pela mochila.');return;
  }
  await evaluate("(()=>{const s=Estado.copiaTeste(Estado.novo(),'av-magic');s.intro=-1;s.adv.grace=1e5;s.bag.item_material_wood=8;Estado.salvar(s,'teste')})()");
  await click('#secondary');await label('Retomar a última cópia de teste');await press('u','KeyU');
  await click('#treinos-anteriores>summary');
  const active=()=>evaluate("document.querySelector('[role=tab][aria-selected=true]').dataset.tree");
  for(const tree of ['melee','ranged','survival','crafting','magic']){
    await click('#tree-'+tree);assert.equal(await active(),tree);
    assert.ok(await evaluate("Array.from(document.querySelectorAll('[data-skill-node]')).every(b=>AventuraDados.nodes[b.id.slice(6)].tree==='"+tree+"')"));
  }
  await press('ArrowLeft','ArrowLeft');assert.equal(await active(),'ranged');
  await press('ArrowRight','ArrowRight');assert.equal(await active(),'magic');
  if(!verifyPreparation)await capture('arvores-habilidades-celular');
  await click('#tree-melee');await click('#skill-melee_iron_grip');
  assert.ok(await evaluate("!!document.querySelector('.training-detail')"));
  const points=(await stored('teste')).adv.points;
  await click('#skill-confirm');
  const trained=(await stored('teste')).adv;
  assert.equal(trained.ranks.melee_iron_grip,1);assert.equal(trained.points,points-1);
  if(verifyPreparation){
    await viewport(1280,800);
    await until("document.querySelector('#toast').hidden");
    await capture('habilidades-previa-desktop');
    await viewport(412,840);await capture('habilidades-previa-retrato');
    await click('#tree-crafting');
    await click('#skill-crafting_station_focus');
    assert.ok(await evaluate("document.querySelector('#skill-confirm').disabled"));
    await viewport(1280,800);await capture('habilidades-previa-bloqueada');
    await evaluate("Idioma.selecionar('en')");
    await until("document.querySelector('#skill-confirm')?.textContent==='Confirm training'");
    assert.equal(await evaluate("document.querySelector('.skill-name h3').textContent"),'Workbench Focus');
    assert.ok(await evaluate("document.querySelector('.skill-requirements').textContent.includes('Missing')"));
    await evaluate("Idioma.selecionar('pt-BR')");
    await click('#skill-cancel');
    assert.equal((await stored('teste')).adv.points,trained.points);
    await viewport(390,780);
  }
  await click('#tree-magic');
  await label('Preparar magias e habilidades');
  const initial=(await stored('teste')).adv;
  const select=async(id,value)=>evaluate("(()=>{const el=document.getElementById("+JSON.stringify(id)+");el.value="+JSON.stringify(value)+";el.dispatchEvent(new Event('change',{bubbles:true}))})()");
  const spell=initial.grimoire.find(id=>id!==initial.spell),ability=initial.slots[0];
  await select('prepared-spell',spell);await click('.prepared-belt button:nth-child(4)');await select('prepared-slot-3',ability);
  assert.deepEqual((await stored('teste')).adv.slots,initial.slots);
  await click('.prepared-change button:last-child');
  let a=(await stored('teste')).adv;assert.equal(a.spell,spell);assert.equal(a.slots[3],ability);assert.equal(a.slots[0],null);
  await select('prepared-slot-3','empty');await click('.prepared-change button:last-child');assert.equal((await stored('teste')).adv.slots[3],null);
  await click('.prepared-belt button:first-child');await select('prepared-slot-0',ability);
  await until("!document.querySelector('#toast')||document.querySelector('#toast').hidden");
  if(!verifyPreparation)await capture('preparacao-habilidades-celular');
  await viewport(320,640);
  assert.ok(await evaluate("document.querySelector('#panelBody').scrollWidth<=document.querySelector('#panelBody').clientWidth+1"));
  await viewport(1000,680);await label('Abrir árvores de habilidades');
  assert.equal(await active(),'magic');if(!verifyPreparation)await capture('arvores-habilidades-desktop');
  await load();await click('#secondary');await label('Retomar a última cópia de teste');await press('k','KeyK');
  assert.equal(await evaluate("document.querySelector('#prepared-spell').value"),spell);
  assert.equal(await evaluate("document.querySelector('#prepared-slot-0').value"),ability);
  if(verifyPreparation){
    assert.deepEqual(errors,[]);
    console.log('Cinco árvores, compra explícita e preparação de magia e atalhos persistiram após recarga.');
    return;
  }
  await press('Escape','Escape');await viewport(390,780);await click('#touchActions [data-panel="battle"]');
  assert.equal(await evaluate("document.querySelector('[data-command=\"av:magic\"]').firstChild.textContent"),
    await evaluate('AventuraDados.spells['+JSON.stringify(spell)+'].name'));
  assert.ok(await evaluate("document.querySelector('[data-command=\"av:slot:0\"]').textContent.includes(AventuraDados.skills["+JSON.stringify(ability)+"].name)"));
  await capture('golpes-e-preparacao-celular');
  await press('Escape','Escape');await press('i','KeyI');
  const tap=async sel=>{
    const pos=await evaluate("(()=>{const b=document.querySelector("+JSON.stringify(sel)+");b.scrollIntoView({block:'nearest'});const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()");
    await c('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pos]});await c('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  };
  assert.ok(await evaluate("document.querySelectorAll('.pack button').length<=6 && !document.querySelector('.pack button[aria-label*=livre]')"));
  await tap('#bag-empty');await tap('#bag-next');assert.equal(await evaluate("document.querySelector('.bag-pages span').textContent"),'2 de 7');
  await tap('#bag-prev');await tap('#bag-empty');
  const slot=await evaluate("document.querySelector('.pack button').dataset.slot");
  await tap('.pack button[data-slot="'+slot+'"]');
  const before=(await stored('teste')).pack[+slot];
  await evaluate("(()=>{const b=document.querySelector('[aria-label=\"Mover, trocar ou fundir com espaço\"]');b.value='39';b.onchange()})()");
  assert.deepEqual((await stored('teste')).pack[39],before);
  await until("document.querySelector('#toast').hidden");await capture('inventario-organizado-celular');
  await load();await click('#secondary');await label('Retomar a última cópia de teste');await press('i','KeyI');
  assert.equal(await evaluate("document.querySelector('.pack button.selected').dataset.slot"),'39');
  await label('Equipamento e reparo');assert.ok(await evaluate("!document.querySelector('.pack')"));await label('Mochila');
  assert.deepEqual(errors,[]);console.log('PASS cinco abas, navegação por setas, seleção de magia, movimento e limpeza de encaixe, persistência e largura de 320 px.');
};
