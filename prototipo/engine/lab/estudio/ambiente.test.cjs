'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('./ambiente');
function projeto() {
  const ambiente = A.padrao();
  ambiente.fontes.push({ id: 'rio', mapa: 'a', i: 12, raio: 2, som: 'riacho', volume: 80 });
  return { ambiente, sons: {}, mapas: [{ id: 'a', w: 5, h: 5, tema: 'sala' }], efeitos: { volume: 50 } };
}

test('volume respeita distância, volume global, estéreo e projeção do mapa', () => {
  const p = projeto();
  A.validar(p);
  const ouvir = pos => A.mixar(p, { mapa: 'a', pos });
  assert.deepEqual(ouvir(12), [{ id: 'rio', som: 'riacho', volume: 0.4, pan: 0 }]);
  assert.equal(ouvir(11)[0].volume, 0.1);
  assert.equal(ouvir(11)[0].pan, 1);
  assert.equal(ouvir(13)[0].pan, -1);
  assert.equal(ouvir(7)[0].pan, 0);
  p.mapas[0].tema = 'bosque';
  assert.ok(ouvir(7)[0].pan < 0);
  assert.deepEqual(ouvir(10), []);
  assert.deepEqual(A.mixar(p, { mapa: 'b', pos: 12 }), []);
  p.efeitos.volume = 0;
  assert.deepEqual(ouvir(12), []);
});

test('recusa fontes externas, importações órfãs, dados inválidos e IDs repetidos', () => {
  const p = projeto();
  const fonte = p.ambiente.fontes[0];
  for (const falha of [{ i: 25 }, { mapa: 'b' }, { som: 'passo' }, { som: 'https://example.org' },
    { raio: 0 }, { volume: 101 }, { id: '1' }]) {
    p.ambiente.fontes = [{ ...fonte, ...falha }];
    assert.throws(() => A.validar(p));
  }
  p.ambiente.fontes = [fonte, fonte];
  assert.throws(() => A.validar(p));
  p.ambiente.fontes = [fonte];
  p.ambiente.duracao = 0;
  assert.throws(() => A.validar(p));
  delete p.ambiente;
  A.validar(p);
});

test('transição só ocorre na mudança de região, expira e preserva o contexto', () => {
  const p = projeto(), s = { mapa: 'a' };
  const alpha = [];
  let nivel = 0;
  const ctx = { canvas: { width: 900, height: 590 }, save() { nivel++; }, restore() { nivel--; },
    fillRect() { alpha.push(this.globalAlpha); } };
  A.desenhar(ctx, p, s, 0);
  s.mapa = 'b';
  for (const t of [10, 235, 460]) A.desenhar(ctx, p, s, t);
  assert.deepEqual(alpha, [1, 0.5]);
  assert.equal(nivel, 0);
  A.parar();
});

test('ativação por gesto, reaproveitamento de fonte e parada imediata durante fade', () => {
  let criadas = 0, paradas = 0;
  const param = { setTargetAtTime() {} };
  class AudioContext {
    createGain() { return { gain: param, connect() {}, disconnect() {} }; }
    createStereoPanner() { return { pan: param, connect: n => n, disconnect() {} }; }
    createBuffer() { return { getChannelData: () => new Float32Array(8) }; }
    createBufferSource() { criadas++; return { connect() {}, start() {}, stop() { paradas++; } }; }
  }
  const mundo = { AudioContext, setTimeout, clearTimeout, navigator: { userActivation: { isActive: false } } };
  require('node:vm').runInNewContext(require('node:fs').readFileSync(require.resolve('./ambiente'), 'utf8'), mundo);
  const api = mundo.Ambiente, p = projeto();
  const s = { mapa: 'a', pos: 12 };
  api.ativar();
  api.atualizar(p, s);
  assert.equal(criadas, 0);
  mundo.navigator.userActivation.isActive = true;
  api.ativar();
  api.atualizar(p, s);
  api.atualizar(p, s);
  assert.equal(criadas, 1);
  s.pos = 0;
  api.atualizar(p, s);
  api.parar();
  assert.equal(paradas, 1);
});
