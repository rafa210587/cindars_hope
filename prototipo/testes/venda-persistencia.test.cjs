'use strict';

const {test} = require('node:test');
const assert = require('node:assert/strict');
const Estado = require('../estado');
const Aldeia = require('../aldeia');
const Mochila = require('../mochila');
const Procedencia = require('../procedencia');

test('venda parcial preserva as pilhas e lotes ao recarregar e paga só no balcão', () => {
  const s = Estado.novo();
  const id = 'item_consumable_potion_hp_small';
  Aldeia.preview(s, 'shops', 'shop_mella');
  s.village.marketTab = 'sell';
  s.pack = Array(40).fill(null);
  s.pack[2] = {id, n: 4};
  s.bag = {[id]: 4};
  Procedencia.create(s);
  Procedencia.give(s, 'bag', id, Procedencia.purchased(7, 14));
  s.bag[id] += 7;
  s.pack[9] = {id, n: 4};
  s.pack[21] = {id, n: 3};
  Mochila.sync(s);

  const initialGold = s.gold;
  const selections = [{index: 2, id, quantity: 2}, {index: 21, id, quantity: 1}];
  const quote = Aldeia.reviewSale(s, 'sell', selections);
  // Duas poções obtidas no jogo valem 24 cada. A comprada por 2 tem teto de revenda de 1.
  assert.equal(quote.total, 49);
  assert.equal(s.gold, initialGold);
  assert.equal(s.bag[id], 11);
  Estado.dispatch(s, 'v:market:basket:' + quote.token);

  let saved;
  const storage = {getItem: () => saved, setItem: (_, value) => { saved = value; }};
  assert.ok(Estado.salvar(s, 'campanha', storage));
  const restored = Estado.carregar('campanha', storage);
  assert.equal(restored.gold, initialGold + 49);
  assert.equal(restored.bag[id], 8);
  assert.deepEqual([2, 9, 21].map(index => restored.pack[index]), [
    {id, n: 2}, {id, n: 4}, {id, n: 2}
  ]);
  for (const index of [9, 21]) {
    assert.deepEqual(restored.origin.slots[index].rows, Procedencia.purchased(restored.pack[index].n, restored.pack[index].n * 2));
  }
  assert.equal(restored.origin.slots[2].rows[0].kind, 'earned');
  const previousDay = restored.day;
  Estado.dispatch(restored, 'v:market:basket:' + quote.token);
  Estado.dispatch(restored, 'v:bed:sleep');
  assert.equal(restored.day, previousDay + 1);
  assert.equal(restored.gold, initialGold + 49);
  assert.equal(restored.bag[id], 8);
});
