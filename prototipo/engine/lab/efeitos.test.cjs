const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('./efeitos.js');

test('efeitos recusam projetos fora dos limites ou com campos desconhecidos', () => {
  const c = E.padrao();
  E.validar(JSON.parse(JSON.stringify(c)));
  E.validar({ ...c, fps: 30, raio: 500, escurecer: 85, volume: 100, particulas: 48 });
  for (const erro of [{ fps: 0 }, { fps: 31 }, { inicio: 0 }, { fim: 77 }, { inicio: 4, fim: 3 },
    { raio: 39 }, { escurecer: 86 }, { volume: -1 }, { volume: '70' }, { particulas: 1.5 },
    { particulas: 49 }, { cor: 'url(x)' }, { modo: '__proto__' }, { onda: ['sine'] }, { script: '' }])
    assert.throws(() => E.validar({ ...c, ...erro }));
  assert.throws(() => E.validar(null));
});

test('cadência, recorte por direção, pausa e retorno sem duplicar as pontas', () => {
  const c = { ...E.padrao(), inicio: 2, fim: 4, fps: 5 };
  const indices = (modo, n) => [0, 199, 200, 400, 600, 800].map(ms => E.quadro({ ...c, modo }, ms, n));
  assert.deepEqual(indices('ciclo', 8), [1, 1, 2, 3, 1, 2]);
  assert.deepEqual(indices('volta', 4), [1, 1, 2, 3, 2, 1]);
  assert.deepEqual(indices('volta', 1), [0, 0, 0, 0, 0, 0]);
  assert.deepEqual(indices('fixo', 8), [1, 1, 1, 1, 1, 1]);
  assert.throws(() => E.quadro(c, 0, 0));
});

test('partículas expiram, chuva continua, desenho preserva o contexto', () => {
  const c = { ...E.padrao(), escurecer: 0, particulas: 7 };
  let nivel = 0, desenhos = 0;
  const ctx = { canvas: { width: 900, height: 590 }, save() { nivel++; },
    restore() { nivel--; }, fillRect() { desenhos++; } };
  E.tocar(c, 'coleta');
  E.desenhar(ctx, c, 50, 300, 400, 'sol');
  assert.equal(desenhos, 7);
  E.desenhar(ctx, c, 800, 300, 400, 'sol');
  assert.equal(desenhos, 7);
  E.desenhar(ctx, c, 900, 300, 400, 'Chuva');
  assert.ok(desenhos > 7);
  assert.equal(nivel, 0);
});

test('áudio aguarda ativação, respeita silêncio e encerra cada nota', () => {
  const vm = require('node:vm');
  let contextos = 0, notas = 0, fim = 0;
  const sandbox = { navigator: { userActivation: { isActive: false } }, AudioContext: class {
    constructor() { contextos++; this.currentTime = 0; }
    createOscillator() {
      return { frequency: {}, connect: x => x, start() { notas++; }, stop(t) { assert.ok(t > 0); fim++; } };
    }
    createGain() {
      return { gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} },
        connect() {} };
    }
  } };
  vm.runInNewContext(require('node:fs').readFileSync(require.resolve('./efeitos.js'), 'utf8'), sandbox);
  const efeitos = sandbox.Efeitos;
  efeitos.ativar();
  efeitos.tocar(E.padrao(), 'passo');
  assert.equal(contextos, 0);
  sandbox.navigator.userActivation.isActive = true;
  efeitos.ativar();
  efeitos.ativar();
  efeitos.tocar({ ...E.padrao(), volume: 0 }, 'coleta');
  assert.equal(notas, 0);
  efeitos.tocar(E.padrao(), 'vitoria');
  assert.equal(contextos, 1);
  assert.equal(notas, 4);
  assert.equal(fim, notas);
});
