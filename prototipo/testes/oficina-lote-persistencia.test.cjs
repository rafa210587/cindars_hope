'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const Estado = require('../estado');
const Aldeia = require('../aldeia');
const Mochila = require('../mochila');
const Procedencia = require('../procedencia');

test('três fabricações de recargas preservam seis produtos, consumo e origem ao salvar e recolher', () => {
  const s = Estado.novo();
  const copper = 'item_material_copper_ore', water = 'item_material_water';
  const output = 'item_consumable_irrigator_charge', recipe = 'recipe_irrigator_charges';
  s.village.station = 1;
  s.bag = {[copper]: 8, [water]: 4};
  s.pack = Array(40).fill(null);
  Mochila.sync(s);
  Procedencia.create(s);
  s.origin.stores.bag[copper] = Procedencia.purchased(8, 24);
  Procedencia.syncSlots(s, s.pack);

  const quote = Aldeia.reviewCraft(s, 'workshop', recipe, 3);
  assert.equal(quote.qty, 6);
  assert.equal(s.bag[copper], 8);
  const confirm = 'v:workshop:batch:' + quote.token;
  Estado.dispatch(s, confirm);
  assert.deepEqual([s.bag[copper], s.bag[water], s.bag[output] || 0], [5, 1, 0]);
  assert.equal(s.village.jobs.length, 1);

  let saved;
  const storage = {getItem: () => saved, setItem: (_, value) => { saved = value; }};
  assert.ok(Estado.salvar(s, 'campanha', storage));
  const restored = Estado.carregar('campanha', storage);
  const [job] = restored.village.jobs;
  assert.equal(job.qty, 6);
  assert.ok(Procedencia.valid(job.originLots, 6));
  assert.ok(job.originLots.every(row => row.kind === 'derived'));
  Estado.dispatch(restored, confirm);
  const collect = 'v:workshop:collect:' + job.key;
  Estado.dispatch(restored, collect);
  Estado.dispatch(restored, collect);
  assert.equal(restored.village.jobs.length, 0);
  assert.deepEqual([restored.bag[copper], restored.bag[water], restored.bag[output]], [5, 1, 6]);
  assert.deepEqual(restored.origin.stores.bag[output], job.originLots);
});
