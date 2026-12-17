'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
require('../../aldeia');
require('../../aventura');
require('../../mochila');
const Estado = require('../../estado');
const S = require('./saves');
const key = 'cindars-hope.web.v1.campanha';
const codigo = fs.readFileSync(require.resolve('./saves'), 'utf8');

function disco() {
  const dados = new Map();
  return {
    getItem(k) { return dados.get(k) ?? null; },
    setItem(k, v) { dados.set(k, String(v)); },
    removeItem(k) { dados.delete(k); },
    key(i) { return [...dados.keys()][i] ?? null; },
    get length() { return dados.size; }
  };
}

function partida(day, andares = 0) {
  const d = disco(), s = Estado.novo();
  s.day = day;
  for (let i = 1; i <= andares; i++) s.adv.visited[s.adv.run + '-' + i] =
    { depth: i, enemies: [], nodes: [], sites: [], nota: 'Chave ~abc; com acento · ' + i };
  assert.ok(Estado.salvar(s, 'campanha', d));
  return d.getItem(key);
}

test('boot incompleto ou ID inválido impedem leitura e escrita de chaves reais', () => {
  const real = disco();
  real.setItem(key, 'original');
  const host = { localStorage: real };
  vm.runInNewContext(codigo, host);
  assert.throws(() => host.localStorage.getItem(key), /disponível/);
  assert.throws(() => host.SavesNativos.instalar('a.b'), /Identificador/);
  assert.throws(() => host.localStorage.setItem(key, 'invasor'), /disponível/);
  assert.equal(real.getItem(key), 'original');
});

test('antes do boot todos os acessos a localStorage ficam isolados, incluindo idioma e preferências', () => {
  const real = disco();
  real.setItem(key, 'original');
  real.setItem('cindars-hope.language', 'en');
  const host = { localStorage: real };
  vm.runInNewContext(codigo, host);
  const copia = host.SavesNativos.instalar('vale');
  assert.equal(copia, host.localStorage);
  assert.equal(host.SavesNativos.instalar('vale'), copia);
  assert.throws(() => host.SavesNativos.instalar('outro'));
  assert.equal(copia.getItem(key), null);
  assert.equal(copia.getItem('cindars-hope.language'), null);
  copia[key] = 'cópia';
  copia.setItem('cindars-hope.language', 'pt');
  assert.equal(real.getItem(S.prefixo('vale') + key), 'cópia');
  assert.equal(copia.length, 2);
  assert.equal(copia.key(0), key);
  assert.deepEqual(Object.keys(copia), [key, 'cindars-hope.language']);
  delete copia[key];
  assert.equal(copia.length, 1);
  copia.clear();
  assert.equal(real.length, 2);
  assert.equal(real.getItem(key), 'original');
  assert.equal(real.getItem('cindars-hope.language'), 'en');
});

test('projeto, outro ID de mesmo prefixo, prévia e teste não compartilham partidas', () => {
  const d = disco();
  const a = S.criar(d, 'abc'), b = S.criar(d, 'abc-2'), previa = S.criar(d, 'abc', true);
  for (const id of ['', '.', 'abc.x', 'arquivo/externo', '<texto>']) assert.throws(() => S.criar(d, id));
  for (const [i, jogo] of [a, b, previa].entries()) {
    const s = Estado.novo();
    s.day = i + 4;
    assert.ok(Estado.salvar(s, 'campanha', jogo.storage));
    assert.equal(jogo.ler('teste'), null);
  }
  assert.throws(() => a.ler('outro'));
  a.storage.clear();
  assert.equal(a.ler('campanha'), null);
  assert.equal(Estado.carregar('campanha', b.storage).day, 5);
  assert.equal(Estado.carregar('campanha', previa.storage).day, 6);
});

test('JSON nativo com andares compactados preserva os bytes e o inventário sem escrever no original', () => {
  const d = disco(), banco = S.criar(d, 'cidade');
  const raw = partida(31, 21);
  assert.equal(JSON.parse(raw).adv.visited.codec, 'floor-tokens-1');
  d.setItem(key, raw);
  assert.equal(banco.ler('campanha'), null);
  assert.equal(banco.importar('campanha', banco.original('campanha'), null).dia, 31);
  assert.equal(banco.ler('campanha'), raw);
  const aberto = Estado.carregar('campanha', banco.storage);
  assert.deepEqual(aberto, Estado.carregar('campanha', d));
  assert.equal(Object.keys(aberto.adv.visited).length, 21);
  assert.equal(d.getItem(key), raw);
  assert.throws(() => banco.storage.setItem(key, 'autosave antigo'), /Recarregue/);
  assert.equal(banco.ler('campanha'), raw);
  const reaberto = S.criar(d, 'cidade');
  assert.ok(Estado.salvar(aberto, 'campanha', reaberto.storage));
  assert.equal(d.getItem(key), raw);
});

test('importação mantém versão antiga intacta para a migração do jogo', () => {
  const legado = JSON.parse(partida(2));
  legado.version = 1;
  delete legado.origin;
  const raw = JSON.stringify(legado);
  const banco = S.criar(disco(), 'legado');
  assert.equal(banco.importar('teste', raw, null).versao, 1);
  assert.equal(banco.ler('teste'), raw);
  assert.equal(Estado.carregar('teste', banco.storage).version, 2);
});

test('validação recusa inventário impossível, chaves reservadas e dados truncados, mantendo a partida', () => {
  const banco = S.criar(disco(), 'mundo');
  const raw = partida(2);
  banco.storage.setItem(key, raw);
  const s = JSON.parse(raw);
  s.bag.item_inexistente = 1;
  const visitados = JSON.parse(partida(2, 20));
  Object.values(visitados.adv.visited.floors)[0].packed = '~zzzzzz;';
  for (const entrada of [raw.slice(0, -2), JSON.stringify(s), '{"__proto__":{},"a":2}', JSON.stringify(visitados), '{"version":2}']) {
    assert.throws(() => banco.importar('campanha', entrada, raw));
    assert.equal(banco.ler('campanha'), raw);
    assert.equal(banco.ler('campanha', true), null);
  }
});

test('restauração recupera falha sem trocar reserva íntegra por conteúdo corrompido', () => {
  const d = disco(), banco = S.criar(d, 'rio');
  const antiga = partida(1), nova = partida(3);
  banco.storage.setItem(key, antiga);
  banco.importar('campanha', nova, antiga);
  assert.equal(banco.ler('campanha', true), antiga);
  d.setItem(S.prefixo('rio') + key, 'corrompido');
  assert.throws(() => banco.backup('campanha', 'corrompido'));
  banco.importar('campanha', banco.ler('campanha', true), 'corrompido');
  assert.equal(banco.ler('campanha'), antiga);
  assert.equal(banco.ler('campanha', true), antiga);
});

test('outra aba, gravação sem espaço e bloqueio do navegador não causam falsa confirmação', () => {
  const d = disco(), banco = S.criar(d, 'rio');
  const antiga = partida(1), nova = partida(2);
  banco.storage.setItem(key, antiga);
  banco.backup('campanha', antiga);
  banco.storage.setItem(key, nova);
  assert.throws(() => banco.importar('campanha', antiga, antiga), /Outra aba/);
  const escrever = d.setItem;
  d.setItem = (k, v) => {
    if (k === S.prefixo('rio') + key) throw Error('quota');
    escrever(k, v);
  };
  assert.throws(() => banco.importar('campanha', antiga, nova), /quota/);
  assert.equal(banco.ler('campanha'), nova);
  assert.equal(banco.ler('campanha', true), antiga);
  const host = {};
  vm.runInNewContext(codigo, host);
  host.SavesNativos.instalar('bloqueado');
  assert.equal(Estado.inspecionar('teste', host.localStorage).status, 'indisponivel');
  assert.equal(Estado.salvar(Estado.novo(), 'campanha', host.localStorage), false);
});
