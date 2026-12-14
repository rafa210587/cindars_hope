'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const Estado = require('../estado');
const Aventura = require('../aventura');
const Aldeia = require('../aldeia');
require('../mochila');

test('uma prévia perde validade após alterar os pontos e os requisitos bloqueados permanecem consultáveis', () => {
  const s = Estado.novo();
  s.level = 6;
  Aventura.actions(s, 'skills');
  Estado.dispatch(s, 'av:tree:crafting');
  Estado.dispatch(s, 'av:node:crafting_fast_hands');
  const preview = Aventura.reviewTraining(s, 'crafting_fast_hands');
  assert.ok(preview.token);
  s.adv.points += 1;
  const updatedPoints = s.adv.points;
  Estado.dispatch(s, 'av:train:' + preview.token);
  assert.equal(s.adv.ranks.crafting_fast_hands || 0, 0);
  assert.equal(s.adv.points, updatedPoints);
  const blocked = Aventura.reviewTraining(s, 'crafting_station_focus');
  assert.ok(!blocked.token);
  const missing = blocked.requirements.filter(r => !r.ok).map(r => r.key);
  assert.ok(missing.includes('tree') && missing.includes('crafting_material_eye'));
});

test('cada patente prevista no catálogo tem uma mudança de efeito consultável', () => {
  const s = Estado.novo();
  for(const [id, definition] of Object.entries(AventuraDados.nodes)){
    for(let rank=0;rank<definition.rank;rank++){
      s.adv.ranks[id]=rank;
      const q=Aventura.reviewTraining(s,id);
      assert.ok(q.effects.length,id);
      for(const e of q.effects){
        assert.ok(e.label && e.to != null,id);
        if(typeof e.to==='number')assert.ok(Number.isFinite(e.to),id);
      }
    }
    delete s.adv.ranks[id];
  }
});

test('treinar Mãos Ágeis altera o tempo da receita uma vez e preserva a melhoria após recarga', () => {
  const state = Estado.novo();
  const node = 'crafting_fast_hands';
  const recipe = 'recipe_forge_blackstone_axe';
  state.level = 6;
  state.village.station = 2;
  Aventura.actions(state, 'skills');
  const initialPoints = state.adv.points;
  Estado.dispatch(state, 'av:tree:crafting');
  Estado.dispatch(state, 'av:node:' + node);
  const inspect = () => Aventura.reviewTraining(state, node);
  const craftTime = s => Aldeia.reviewCraft(s, 'workshop', recipe, 1).duration;
  const base = craftTime(state);
  assert.ok(base > 0);
  for (const rank of [1, 2]) {
    const preview = inspect();
    assert.equal(preview.rank, rank - 1);
    assert.equal(preview.nextRank, rank);
    assert.equal(preview.cost, 1);
    const change = preview.effects.find(effect => effect.id === 'bonus');
    assert.deepEqual([change.from, change.to, change.unit], [(rank - 1) * 10, rank * 10, '%']);
    assert.equal(state.adv.points, initialPoints - rank + 1);
    const command = 'av:train:' + preview.token;
    Estado.dispatch(state, command);
    Estado.dispatch(state, command);
    assert.equal(state.adv.ranks[node], rank);
    assert.equal(state.adv.points, initialPoints - rank);
    assert.ok(Math.abs(craftTime(state) - base * (1 - change.to / 100)) < 1e-9);
  }
  let raw;
  const storage = {getItem: () => raw, setItem: (_, value) => { raw = value; }};
  assert.ok(Estado.salvar(state, 'campanha', storage));
  const restored = Estado.carregar('campanha', storage);
  assert.ok(restored);
  assert.equal(restored.adv.ranks[node], 2);
  assert.equal(restored.adv.points, initialPoints - 2);
  assert.equal(craftTime(restored), craftTime(state));
});
