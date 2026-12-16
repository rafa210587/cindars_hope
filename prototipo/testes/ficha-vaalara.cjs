'use strict';
module.exports=async function({c,load,viewport,evaluate,click,press,stored,capture,until,assert,errors}){
  await viewport(1280,800);
  if(process.env.PROTO_ESTILOS==='1'){
    for(const width of [1280,360]){
      await viewport(width,800);
      await evaluate(`(()=>{
        const s=Estado.novo();s.intro=-1;s.tutorial=false;s.level=32;
        s.adv.attributes={dexterity:29,breath:1};Estado.salvar(s,'campanha');
      })()`);
      await load();await click('#start');await press('k','KeyK');
      await until("!!document.querySelector('#attribute-dexterity')");
      await click('.attribute-seal[data-key=dexterity]');
      const row="document.querySelector('#attribute-dexterity').closest('.char-attr-row')";
      await evaluate(row+".scrollIntoView({block:'center'})");
      assert.match(await evaluate(row+'.textContent'),/26,2% → 27%/);
      assert.match(await evaluate(row+'.textContent'),/11,7% → 12%/);
      assert.match(await evaluate(row+'.textContent'),/13,7% → 14%/);
      for(const [id,expected] of [['breath',/151% → 152%/],['willpower',/150% → 151%/]]){
        await click('.attribute-seal[data-key='+id+']');
        const stat="document.querySelector('#attribute-"+id+"').closest('.char-attr-row')";
        assert.match(await evaluate(stat+'.textContent'),expected);
        assert.ok(await evaluate(stat+'.scrollWidth<='+stat+'.clientWidth+1'));
      }
      assert.ok(await evaluate(row+'.scrollWidth<='+row+'.clientWidth+1'));
      await click('.attribute-seal[data-key=dexterity]');
      await capture('estilos-atributos-'+width,'png');
      await click('#attribute-dexterity');
      await until("document.querySelector('#attribute-dexterity')?.disabled===true");
      assert.equal((await stored('campanha')).adv.attributes.dexterity,30);
    }
    assert.deepEqual(errors,[]);return;
  }
  await evaluate(`(()=>{
    const s=Estado.novo();s.intro=-1;s.tutorial=false;s.xp=27;s.hp=81;s.energy=72;
    s.bag.item_acc_ring_swiftcurrent=1;s.bag.item_acc_ring_alihana=1;s.bag.item_ammo_arrow_basic=9;
    s.adv.durability.weapon_bow_wood=75;s.adv.durability.weapon_axe_iron=100;s.adv.grimoire.push('spell_arcane_barrier');s.adv.meals={damage:{value:.1,until:s.day*24+s.hour+2}};
    s.bag.item_armor_light_leather=1;s.bag.item_acc_amulet_anya=1;s.bag.item_acc_ring_thoren=1;
    Mochila.sync(s,true);for(const id of ['item_armor_light_leather','item_acc_amulet_anya','item_acc_ring_thoren'])Estado.dispatch(s,'av:wear:'+id);
    Estado.salvar(s,'campanha');
  })()`);
  await load();await click('#start');await press('k','KeyK');
  await until("document.querySelector('.char-overview')");
  const read=key=>evaluate("document.querySelector("+JSON.stringify(key)+").textContent");
  const change=async command=>evaluate(`(()=>{const el=document.querySelector('.char-gear .equipment-compare select');el.value=${JSON.stringify(command)};if(!el.value)throw Error('Missing '+${JSON.stringify(command)});el.dispatchEvent(new Event('change'));})()`);
  const state=()=>stored('campanha'),gear=s=>[s.bag,s.adv.worn,s.adv.left,s.adv.right,s.adv.equipMode,s.gold,s.adv.durability];
  const initial=await state();
  const delta=()=>evaluate("Array.from(document.querySelectorAll('.comparison-result tbody tr'),r=>[r.dataset.stat,...Array.from(r.cells).slice(1).map(cell=>cell.textContent)])");
  assert.ok((await read('.char-gear-grid')).includes('Espada de ferro'));
  await capture('ficha-vaalara-desktop');
  assert.equal(await evaluate("document.querySelectorAll('.char-paperdoll [data-slot]').length"),10);
  assert.ok(await evaluate("!!document.querySelector('.char-paperdoll [data-slot=cape]')"));
  async function hoverPoint(selector){
    await evaluate(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'nearest'})`);
    const xy=await evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
    await c('Input.dispatchMouseEvent',{type:'mouseMoved',...xy});
  }
  const heroWeapon='.char-paperdoll [data-slot=right]',candidate='[data-pair-item=weapon_axe_iron]';
  await click(heroWeapon);await hoverPoint(candidate);await until("document.querySelector('#char-pair-apply')");
  assert.deepEqual(gear(await state()),gear(initial));await capture('ficha-corpo-hover-desktop');
  await click('#char-pair-apply');assert.equal((await state()).adv.right,'weapon_axe_iron');
  await click(heroWeapon);await hoverPoint('[data-pair-item="'+initial.adv.right+'"]');await click('#char-pair-apply');
  assert.deepEqual(gear(await state()),gear(initial));
  await until("document.querySelector('#toast').hidden");
  await viewport(412,840);await capture('ficha-corpo-retrato');
  assert.ok(await evaluate("(()=>{const hero=document.querySelector('.char-portrait').getBoundingClientRect(),left=document.querySelector('.char-paperdoll [data-slot=right]').getBoundingClientRect(),right=document.querySelector('.char-paperdoll [data-slot=left]').getBoundingClientRect();return left.right<=hero.left&&hero.right<=right.left})()"));
  await click('.char-paperdoll [data-slot=shield]');
  assert.ok((await read('.char-pair-hint')).includes('Nenhuma outra peça compatível'));
  await click('.char-paperdoll [data-slot=ring2]');
  await click('[data-pair-item=item_acc_ring_swiftcurrent]');
  assert.ok((await read('.char-pair-names')).includes('Livre'));
  assert.ok(await evaluate("!document.querySelector('#char-pair-apply').disabled"));
  assert.deepEqual(gear(await state()),gear(initial));
  await evaluate("window.previousGearConfirmation=document.querySelector('#char-pair-apply')");await click('[data-pair-item=item_acc_ring_alihana]');
  await evaluate("previousGearConfirmation.click()");assert.deepEqual(gear(await state()),gear(initial));
  await click('#char-pair-apply');assert.equal((await state()).adv.worn.ring2,'item_acc_ring_alihana');
  await change('av:takeOff:ring2');await click('#char-apply');assert.deepEqual(gear(await state()),gear(initial));
  await viewport(320,700);
  await capture('ficha-vaalara-320');
  await click('.char-see-stats');
  await evaluate("[...document.querySelectorAll('.stat-categories button')].find(e=>e.textContent==='Defesa').click()");
  assert.ok(await evaluate("document.querySelector('.character-stats [data-stat=fireMitigation]').checkVisibility()"));
  assert.ok(await evaluate("!document.querySelector('.character-stats [data-stat=lightDamage]').checkVisibility()"));
  await capture('ficha-defesa-320');
  await click('.character-stats summary');
  await change('av:wear2:item_acc_ring_swiftcurrent');
  const ring=await delta();assert.ok(ring.some(([id,,,diff])=>id==='dodgeCost'&&diff.startsWith('−')));
  assert.deepEqual(gear(await state()),gear(initial));
  const piece=id=>'[data-pair-item="'+id+'"]';
  const primary=piece(initial.adv.right),bow=piece('weapon_bow_wood'),ringA=piece('item_acc_ring_swiftcurrent'),ringB=piece('item_acc_ring_alihana');
  async function point(selector){
    return evaluate(`(()=>{const b=document.querySelector(${JSON.stringify(selector)});b.scrollIntoView({block:'center'});const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()`);
  }
  await click(primary);assert.equal(await evaluate("document.querySelector('#char-apply')===null"),true);
  await c('Input.dispatchMouseEvent',{type:'mouseMoved',...await point(bow)});
  await until("document.querySelector('.char-pair-result tr[data-stat=arrows]')");
  await capture('ficha-peca-fixada-pt');
  assert.ok(await evaluate(`!document.querySelector(${JSON.stringify(ringA)}).checkVisibility()`));
  const amulet='.char-paperdoll [data-slot=amulet]';await c('Input.dispatchMouseEvent',{type:'mouseMoved',...await point(amulet)});
  assert.equal(await evaluate("document.querySelector('.char-pair-result').childElementCount"),0);
  await click('.char-unpin');await click(ringA);await evaluate(`document.querySelector(${JSON.stringify(ringB)}).focus()`);
  assert.ok((await read('.char-pair-result')).includes('Anel de Alihana'));
  const expected=await evaluate("(()=>{const x=Estado.carregar('campanha');Estado.dispatch(x,'av:wear:item_acc_ring_swiftcurrent');return Aventura.stats(x).find(r=>r.id==='dodgeCost').value})()");
  assert.equal(await read('.char-pair-result [data-stat=dodgeCost] td'),expected.toLocaleString('pt-BR'));
  await click('.char-unpin');
  await c('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  for(const id of [ringB,ringA]){
    const p=await point(id);await c('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[p]});await c('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }
  await until("document.querySelector('.char-pair-names')?.textContent.includes('Anel da correnteza')");
  await c('Emulation.setTouchEmulationEnabled',{enabled:false});assert.deepEqual(gear(await state()),gear(initial));
  await change('av:wear2:item_acc_ring_swiftcurrent');assert.equal(await read('.char-pair-result'),'');
  await click('#char-cancel');assert.deepEqual(gear(await state()),gear(initial));
  assert.equal(await evaluate("document.querySelector('.char-gear .equipment-compare select').value"),'');
  await change('av:right:weapon_bow_wood');
  const bowRows=await delta(),arrow=bowRows.find(([id])=>id==='arrows');assert.ok(arrow);assert.equal(arrow[1],'—');
  await evaluate("document.querySelector('.comparison-result').scrollIntoView({block:'start'})");
  assert.ok(await evaluate("document.querySelector('#panelBody').scrollWidth<=document.querySelector('#panelBody').clientWidth+1"));
  await capture('ficha-comparacao-320');
  await press('Escape','Escape');assert.deepEqual(gear(await state()),gear(initial));await press('k','KeyK');
  await change('av:right:weapon_bow_wood');await click('#char-apply');assert.equal((await state()).adv.right,'weapon_bow_wood');
  await click('.character-stats summary');
  assert.ok((await read('.character-stats')).includes('2 h'));
  const actual=await evaluate("Object.fromEntries([...document.querySelectorAll('.character-stats dd')].map(e=>[e.dataset.stat,e.textContent]))");
  for(const [id,,expected] of bowRows)assert.equal(actual[id],expected,id);
  await change('av:right:'+initial.adv.right);const removed=(await delta()).find(([id])=>id==='arrows');assert.equal(removed[2],'—');await click('#char-cancel');
  await click('#brand');
  await evaluate("(()=>{const el=document.querySelector('#title-language');el.value='en';el.dispatchEvent(new Event('change',{bubbles:true}))})()");
  await load();await click('#start');await press('k','KeyK');await viewport(412,840);
  assert.ok((await read('.char-gear-grid')).includes('Wooden Bow'));
  await change('av:wear2:item_acc_ring_swiftcurrent');assert.equal(await read('#char-apply'),'Confirm swap');
  await evaluate("document.querySelector('.char-gear .equipment-compare').scrollIntoView({block:'start'})");await capture('ficha-comparacao-en');
  await click('#char-apply');const equipped=await state();assert.equal(equipped.adv.worn.ring2,'item_acc_ring_swiftcurrent');
  for(const [id,label] of [['spell_minor_heal','Spell healing'],['spell_arcane_barrier','Spell barrier']]){
    await evaluate(`(()=>{const el=document.querySelector('#prepared-spell');el.value=${JSON.stringify(id)};el.dispatchEvent(new Event('change'))})()`);
    assert.ok((await read('.char-key-stats')).includes(label));
  }
  assert.equal(equipped.adv.equipMode,initial.adv.equipMode);assert.deepEqual(errors,[]);
  await evaluate(`(()=>{
    const s=Estado.novo();s.intro=-1;s.tutorial=false;s.gold=350;
    s.bag.cape_1=1;s.bag.item_armor_light_leather=1;s.bag.item_weapon_mace_steel=1;Mochila.sync(s,true);
    Estado.dispatch(s,'av:wear:item_armor_light_leather');Estado.salvar(s,'campanha');
  })()`);
  await load();await click('#start');await press('k','KeyK');
  await click('.gear-forge summary');await until("document.querySelector('.gear-forge select')");
  const upgrade=async (group,cmd)=>{
    await click('.gear-forge [data-group='+group+']');
    await click('.gear-forge [data-command='+cmd+']');
    await click('.forge-confirm');
  };
  await upgrade('element','fire');await upgrade('rune','swift');
  for(let i=0;i<6;i++)await upgrade('rank','plus');
  assert.equal((await state()).gold,25);
  assert.equal(await evaluate("document.querySelector('.gear-forge [data-command=plus]').disabled"),true);
  await evaluate("(()=>{const el=document.querySelector('.gear-forge select');el.value='item_armor_light_leather';el.dispatchEvent(new Event('change'))})()");
  await upgrade('dye','ocean');assert.equal((await state()).adv.dye,'ocean');
  await change('av:wear:cape_1');await click('#char-apply');
  await load();await click('#start');await press('k','KeyK');
  assert.equal((await state()).adv.worn.cape,'cape_1');
  assert.ok((await read('.char-paperdoll [data-slot=right]')).includes('+10'));
  await click('.gear-forge summary');await until("document.querySelector('.gear-forge select')");
  await click('.gear-forge [data-group=rune]');
  await viewport(320,700);await evaluate("document.querySelector('.gear-forge').scrollIntoView({block:'center'})");
  assert.ok(await evaluate("document.querySelector('#panelBody').scrollWidth<=document.querySelector('#panelBody').clientWidth+1"));
  await capture('ficha-forja-320');assert.deepEqual(errors,[]);
  assert.ok((await read('.gear-forge')).includes('Remove Agility'));
  await evaluate("Idioma.selecionar('pt-BR')");
  await viewport(1280,920);await click('.gear-forge summary');await until("document.querySelector('.gear-forge select')");
  await click('.gear-forge [data-group=rune]');
  await evaluate("document.querySelector('.gear-forge').scrollIntoView({block:'center'})");await capture('ficha-forja-pt');
  await click('[data-folio=inventory]');
  const slot=(await state()).pack.findIndex(row=>row?.id==='item_weapon_mace_steel');
  await click('.bag-slots [data-slot="'+slot+'"]');await click('.bag-detail .gear-forge summary');
  await until("!!document.querySelector('.bag-detail .gear-forge [data-command=plus]')");
  await upgrade('rank','plus');assert.equal((await state()).adv.upgrades.weapon_mace_steel.rank,1);
  assert.equal((await state()).gold,15);assert.deepEqual(errors,[]);
  console.log('Ficha PT/EN: vitais, efeitos, anel 2, arco, flechas, cancelar e confirmar no fluxo normal; todos os valores previstos conferem. 320/412/1280 px OK.');
};
