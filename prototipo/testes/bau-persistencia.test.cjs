'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const Estado = require('../estado');
const Aldeia = require('../aldeia');
require('../aventura');
require('../mochila');
const Procedencia = require('../procedencia');
const campanha = require('../evidencia/pos-correcoes/campanha-45-r13/base-bau.json');

test('baú de campanha antigo conserva pilhas, valor de revenda e saldo após troca e recarga', () => {
  let saved = JSON.stringify(campanha);
  const storage = {getItem: () => saved, setItem: (_, value) => { saved = value; }};
  const s = Estado.carregar('teste', storage);
  assert.ok(s);
  const id = 'item_material_lurker_eye';
  const slots = Aldeia.chestStacks(s);
  const bagIndex = s.pack.findIndex(p => p?.id === id);
  const chestIndex = slots.findIndex(p => p?.id === id);
  const value = state => Procedencia.quote(state, 'bag', id, state.bag[id], 1000).total
    + Procedencia.quote(state, 'chest', id, state.village.chest[id], 1000).total;
  const initialValue = value(s);
  const preview = Aldeia.reviewChest(s, [
    {side: 'bag', index: bagIndex, id, quantity: 7},
    {side: 'chest', index: chestIndex, id, quantity: 3}
  ]);
  assert.deepEqual([s.bag[id], s.village.chest[id]], [153, 33]);
  assert.deepEqual([preview.bagAfter[id], preview.chestAfter[id]], [149, 37]);
  Estado.dispatch(s, 'v:chest:basket:' + preview.token);
  assert.ok(Estado.salvar(s, 'teste', storage));
  const restored = Estado.carregar('teste', storage);
  assert.deepEqual(Aldeia.chestStacks(restored), preview.chestSlots);
  assert.equal(value(restored), initialValue);
  Estado.dispatch(restored, 'v:chest:basket:' + preview.token);
  assert.deepEqual([restored.bag[id], restored.village.chest[id]], [149, 37]);
  assert.equal(restored.gold, campanha.gold);
});
