'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('./campo');

function partida(c = C.padrao(), itens = {}) {
  const s = { ...C.iniciar(c), itens: { semente: 3, ...itens }, ouro: 10 };
  const horta = (id, k = 'h1') => C.acao(s, c, id, k, 'horta', '');
  const animal = (id, k = 'a1', ref = 'galinha') => C.acao(s, c, id, k, 'animal', ref);
  const pescar = (k = 'lago') => C.acao(s, c, 'pescar', k, 'pesca', '');
  const dormir = () => C.dormir(s, c);
  function semMudanca(acao) {
    const antes = structuredClone(s);
    assert.ok(acao());
    assert.deepEqual(s, antes);
  }
  return { s, horta, animal, pescar, dormir, semMudanca };
}

test('calendário fecha o ano e reinicia os intervalos locais de chuva', () => {
  const c = C.padrao();
  c.diasEstacao = 2;
  c.chuvaCada = [2, 1, 0, 0];
  C.validar(c);
  const { s, dormir } = partida(c);
  const previsao = [];
  for (let i = 0; i < 8; i++) {
    previsao.push(s.estacao + '/' + s.clima);
    dormir();
  }
  assert.deepEqual(previsao, ['Primavera/Sol', 'Primavera/Chuva', 'Verão/Chuva', 'Verão/Chuva',
    'Outono/Sol', 'Outono/Sol', 'Inverno/Sol', 'Inverno/Sol']);
  assert.equal(s.ano, 2);
  assert.equal(s.dia, 9);
  assert.equal(s.diaEstacao, 1);
  assert.match(C.resumo(s, c), /Primavera/);
});

test('canteiros crescem separadamente, dependem de rega, chuva alcança novos plantios', () => {
  const { s, horta, dormir, semMudanca } = partida();
  horta('plantar:pomar');
  horta('plantar:trigo', 'h2');
  semMudanca(() => horta('plantar:pomar'));
  semMudanca(() => horta('colher'));
  horta('regar');
  dormir();
  horta('colher');
  assert.equal(s.itens.fruta, 2);
  semMudanca(() => horta('colher'));
  assert.equal(s.hortas.h2.crescimento, 0);
  dormir();
  assert.equal(s.clima, 'Chuva');
  horta('plantar:pomar');
  assert.equal(s.hortas.h1.regado, true);
  dormir();
  horta('colher');
  assert.equal(s.colheitas, 2);
  assert.equal(s.hortas.h2.crescimento, 1);
  for (let n = 0; n < 3; n++) {
    horta('regar', 'h2');
    dormir();
    horta('colher', 'h2');
    if (n === 0) assert.equal(s.hortas.h2.rebrotas, 0);
  }
  assert.equal(s.itens.trigo, 8);
  assert.equal(s.itens.semente, 0);
  assert.equal(s.colheitas, 4);
  assert.deepEqual(s.hortas, {});
  semMudanca(() => horta('plantar:pomar'));
});

test('estação limita a semeadura, não o crescimento e a limpeza não devolve sementes', () => {
  const c = C.padrao();
  c.diasEstacao = 1;
  const { s, dormir, horta, semMudanca } = partida(c);
  dormir();
  dormir();
  horta('plantar:trigo');
  horta('regar');
  dormir();
  assert.equal(s.estacao, 'Inverno');
  semMudanca(() => horta('plantar:trigo', 'h2'));
  assert.equal(s.hortas.h1.crescimento, 1);
  horta('limpar');
  assert.equal(s.itens.semente, 2);
  assert.deepEqual(s.hortas, {});
});

test('cada animal exige sua ração e dias de cuidado, com uma única retirada', () => {
  const c = C.padrao();
  c.animais[0].dias = 2;
  const { s, animal, dormir, semMudanca } = partida(c, { fruta: 3 });
  const vaca = id => animal(id, 'a3', 'vaca');
  semMudanca(() => vaca('alimentar'));
  semMudanca(() => animal('alimentar', 'a1', 'desconhecido'));
  s.itens.trigo = 1;
  vaca('alimentar');
  animal('alimentar');
  semMudanca(() => animal('alimentar'));
  semMudanca(() => animal('recolher'));
  animal('alimentar', 'a2');
  dormir();
  vaca('recolher');
  assert.equal(s.itens.leite, 2);
  semMudanca(() => animal('recolher'));
  animal('alimentar');
  dormir();
  dormir();
  semMudanca(() => animal('alimentar'));
  semMudanca(() => animal('recolher', 'a1', 'vaca'));
  animal('recolher');
  semMudanca(() => animal('recolher'));
  semMudanca(() => animal('recolher', 'a2'));
  assert.equal(s.coletasAnimais, 2);
  assert.equal(s.itens.ovo, 1);
  assert.equal(s.itens.fruta, 0);
  assert.equal(s.ouro, 10);
});

test('pesca cobra isca por lançamento, limita por ponto e rende mais na chuva', () => {
  const c = C.padrao();
  c.pesca.isca = 'semente';
  const { s, pescar, semMudanca, dormir } = partida(c);
  pescar();
  pescar();
  semMudanca(() => pescar());
  pescar('rio');
  assert.equal(s.pescados, 3);
  assert.equal(s.itens.peixe, 3);
  dormir();
  dormir();
  semMudanca(() => pescar());
  s.itens.semente = 1;
  pescar();
  assert.equal(s.itens.peixe, 5);
  assert.equal(s.itens.semente, 0);
});

test('transação preserva equipado e insumos, inclusive quando captura e isca coincidem', () => {
  const c = C.padrao();
  c.pesca.isca = 'espada';
  const { s, pescar, semMudanca } = partida(c, { espada: 1, peixe: Number.MAX_SAFE_INTEGER });
  s.arma = 'espada';
  semMudanca(() => pescar());
  s.itens.espada = 2;
  semMudanca(() => pescar());
  c.pesca.produto = 'espada';
  c.pesca.rendimento = 2;
  pescar();
  assert.equal(s.itens.espada, 3);
  assert.equal(s.pescados, 1);
});

test('não compartilha estado nem aceita chaves herdadas, ações trocadas ou dados estranhos', () => {
  const c = C.padrao();
  const { s, horta, semMudanca } = partida(c);
  const outra = C.iniciar(c);
  semMudanca(() => horta('plantar:pomar', '__proto__'));
  semMudanca(() => horta('plantar:pomar', 'constructor'));
  semMudanca(() => horta('pescar'));
  horta('plantar:pomar');
  assert.deepEqual(outra.hortas, {});
  assert.ok(!('itens' in outra) && !('ouro' in outra));
  assert.deepEqual(c, C.padrao());
  for (const estragar of [
    n => n.diasEstacao = 0, n => n.chuvaCada = [1], n => n.chuvaCada[0] = -1,
    n => n.animais[1].id = 'galinha', n => n.culturas[0].id = 'constructor',
    n => n.animais[0].nome = '<script>', n => n.animais[1].racao = 'nada',
    n => n.animais[0].dias = 0, n => n.pesca.limite = 1.5, n => n.pesca.isca = 'nada',
    n => n.pesca.bonusChuva = 100, n => n.culturas[0].estacoes = ['Outono', 'Outono'],
    n => n.culturas[0].estacoes = [], n => n.culturas[1].rendimento = 0,
    n => n.culturas[0].rebrotas = -1, n => n.culturas = [], n => n.aleatorio = 1
  ]) {
    const novo = C.padrao();
    estragar(novo);
    assert.throws(() => C.validar(novo), /Campo/);
  }
});

test('item criado no catálogo é aceito apenas enquanto existir', () => {
  const c = C.padrao();
  const itens = ['semente', 'fruta', 'trigo', 'ovo', 'leite', 'peixe', 'arroz'].map(id => ({ id }));
  c.culturas[1].produto = 'arroz';
  C.validar(c, itens);
  itens.pop();
  assert.throws(() => C.validar(c, itens), /item/);
});
