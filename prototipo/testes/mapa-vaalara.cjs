'use strict';

module.exports = async function ({c, load, viewport, evaluate, click, until, press, stored, capture, assert, errors}) {
  const supplies = 'quest_first_supplies_for_cindar';
  const marker = type => '[data-map-marker="' + type + '"]';
  const visible = selector => '!!document.querySelector(' + JSON.stringify(selector) + ')?.getClientRects().length';

  await viewport(1280, 800);
  await load();
  await evaluate(`(() => {
    const s = Estado.novo(); s.intro = -1; s.tutorial = false;
    Aldeia.init(s); Estado.dispatch(s, 'v:quests:accept:${supplies}');
    s.bag.item_material_wood = 2; s.bag.item_material_stone = 1;
    Mochila.sync(s); Aldeia.trackQuest(s, '${supplies}'); Estado.salvar(s, 'campanha');
  })()`);
  await load();
  await click('#start');
  await until("!document.querySelector('#world').hidden");
  const before = await stored();
  await press('m', 'KeyM');
  await until(visible(marker('player')));
  await until(visible(marker('objective')));
  assert.match(await evaluate("document.querySelector('#atlas-objective').innerText"), /pedra/i);
  await click('#atlas-pin');
  const pt = await evaluate(`(() => {const el = document.querySelector('canvas.map-view');
    el.scrollIntoView({block:'center'});const r = el.getBoundingClientRect();
    return {x:r.left+r.width*.67,y:r.top+r.height*.52};})()`);
  for(const type of ['mousePressed','mouseReleased'])
    await c('Input.dispatchMouseEvent',{type,...pt,button:'left',clickCount:1});
  await until(visible(marker('destination')));
  const after = await stored();
  assert.ok(after.mapDestination);
  assert.deepEqual([after.scene,after.x,after.y,after.village.trackedQuest],
    [before.scene,before.x,before.y,supplies]);
  await until("document.querySelector('#toast').hidden");
  await capture('mapa-vaalara-desktop');
  await load();
  await click('#start');
  await until("!document.querySelector('#world').hidden");
  await viewport(412, 820);
  await press('m','KeyM');
  await until(visible(marker('destination')));
  assert.deepEqual((await stored()).mapDestination, after.mapDestination);
  assert.ok(await evaluate("document.querySelector('#panelBody').scrollWidth<=document.querySelector('#panelBody').clientWidth+1"));
  await capture('mapa-vaalara-retrato');
  await press('Escape','Escape');
  await evaluate("Idioma.selecionar('en')");
  await press('m','KeyM');
  await until("document.querySelector('#atlas-objective') && /stone/i.test(document.querySelector('#atlas-objective').innerText)");
  await click('.atlas-tabs button:last-child');
  assert.equal(await evaluate(visible(marker('player'))),false);
  assert.equal((await stored()).scene,before.scene);
  await click('#atlas-objective button');
  await until(visible(marker('objective')));
  assert.equal(await evaluate(visible(marker('player'))),true);
  await click('#atlas-clear');
  await until('!('+visible(marker('destination'))+')');
  assert.ok(!(await stored()).mapDestination);
  await press('Escape','Escape');
  await press('j','KeyJ');
  await until("document.querySelector('#quest-track')?.getAttribute('aria-pressed')==='true'");
  await click('#quest-track');
  await press('Escape','Escape');
  await press('m','KeyM');
  await until(visible(marker('player')));
  assert.equal(await evaluate(visible(marker('objective'))),false);
  assert.deepEqual(errors,[]);
  console.log('PASS · posição, objetivo, marcação independente, recarga, remoção e idiomas');
};
