'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { getEventListeners } = require('node:events');
const V = require('./voo');
const { mapas } = require('./vale.json');

test('cada destino oferece três selos alcançáveis com desvio completo em 14 segundos', () => {
  for (const m of mapas) {
    const s = V.criar(m);
    const eventos = [];
    for (let i = 0; i < 14 * 60; i++) {
      const proximo = s.objetos.find(o => o.tipo === 'selo' && o.toque === null);
      const evento = V.passo(s, 0, proximo?.y);
      if (evento) eventos.push(evento);
    }
    assert.deepEqual(eventos, ['selo', 'selo', 'selo']);
    assert.equal(s.selos, 3);
    assert.equal(s.tick, 840);
    const fim = structuredClone(s);
    V.passo(s, -1, 0);
    assert.deepEqual(s, fim);
  }
});

test('rajada empurra uma vez, conserva o placar e não tira o planador da pista', () => {
  const s = V.criar(mapas[0]);
  const rajada = s.objetos[0];
  let impactos = 0;
  for (let i = 0; i < 125; i++) {
    const evento = V.passo(s, 0, rajada.y);
    if (evento === 'rajada') {
      impactos++;
      assert.equal(Math.sign(s.impulso), Math.sign(rajada.y - .5));
    }
  }
  assert.equal(impactos, 1);
  assert.equal(s.selos, 0);
  for (const d of [-1, 1]) {
    for (let i = 0; i < 120; i++) V.passo(s, d);
    assert.equal(s.y, d < 0 ? .06 : .94);
  }
});

test('teclado determinístico em partidas independentes e nenhuma pontuação duplicada', () => {
  const a = V.criar(mapas[1]), b = V.criar(mapas[1]);
  assert.notEqual(a.objetos, b.objetos);
  for (const s of [a, b]) {
    for (let i = 0; i < V.duracao * V.hz; i++) {
      const alvo = s.objetos.find(o => o.tipo === 'selo' && o.toque === null);
      V.passo(s, alvo && Math.abs(alvo.y - s.y) > .06 ? Math.sign(alvo.y - s.y) : 0);
    }
    assert.equal(s.selos, 3);
  }
  assert.deepEqual(a, b);
});

function navegador() {
  const window = new EventTarget();
  const disparos = new Map();
  let atual = 0;
  const noop = () => {};
  const ctx = new Proxy({}, { get(obj, k) {
    if (k === 'createRadialGradient') return () => ({ addColorStop: noop });
    return obj[k] ?? noop;
  } });
  class No extends EventTarget {
    constructor(tag) { super(); this.tag = tag; this.style = {}; this.filhos = []; this.classList = { toggle: noop }; }
    append(n) { if (typeof n !== 'string') { this.filhos.push(n); n.pai = this; } }
    remove() { this.pai.filhos = this.pai.filhos.filter(n => n !== this); }
    focus() { document.activeElement = this; }
    setAttribute() {}
    getBoundingClientRect() { return { top: 550, bottom: 70 }; }
    getContext() { ctx.canvas = this; return ctx; }
    encontrar(id) { return this.id === id ? this : this.filhos.map(f => f.encontrar(id)).find(Boolean); }
  }
  const document = { body: new No('body'), createElement: tag => new No(tag), getElementById: id => document.body.encontrar(id) };
  const ambiente = { document, window, innerWidth: 920, innerHeight: 610, AbortController,
    matchMedia: () => ({ matches: false }), Paisagem: { ceu: noop, vinheta: noop },
    requestAnimationFrame: fn => { disparos.set(++atual, fn); return atual; },
    cancelAnimationFrame: id => disparos.delete(id) };
  require('node:vm').runInNewContext(require('node:fs').readFileSync(require.resolve('./voo'), 'utf8'), ambiente);
  function quadro(ms) {
    const fn = disparos.get(atual);
    disparos.delete(atual);
    fn(ms);
  }
  function limpo() {
    assert.equal(document.body.filhos.length, 0);
    assert.equal(disparos.size, 0);
    for (const tipo of ['keydown', 'keyup', 'resize', 'blur']) assert.equal(getEventListeners(window, tipo).length, 0);
  }
  return { iniciar: ambiente.VooPostal.iniciar, document, quadro, limpo };
}

test('pular depois de pontuar retorna zero uma vez e cancela todos os ouvintes', () => {
  const { iniciar, document, quadro, limpo } = navegador();
  const resultados = [];
  const cancelar = iniciar({ origem: mapas[0], destino: mapas[1], terminar: n => resultados.push(n) });
  quadro(0); quadro(12500);
  const pular = document.getElementById('pular-voo');
  pular.dispatchEvent(new Event('click'));
  pular.dispatchEvent(new Event('click'));
  cancelar();
  assert.deepEqual(resultados, [0]);
  assert.equal(getEventListeners(pular, 'click').length, 0);
  limpo();
});

test('conclusão normal entrega o resultado uma vez mesmo com poucos quadros e repetição da rota', () => {
  const { iniciar, quadro, limpo } = navegador();
  const resultados = [];
  for (let i = 0; i < 2; i++) {
    const cancelar = iniciar({ origem: mapas[0], destino: mapas[1], terminar: n => resultados.push(n) });
    quadro(500); quadro(5500); quadro(15500);
    cancelar();
    limpo();
  }
  assert.deepEqual(resultados, [1, 1]);
});
