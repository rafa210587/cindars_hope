'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./producao'), C = require('./campo'), A = require('./aventura');
const [h1, h2, h3, forja, b1, b2] = ['horta', 'horta', 'horta', 'forja', 'balcao', 'balcao']
  .map((tipo, i) => ({ tipo, i: i + 4, id: 'o' + i }));

function jogo(configurar = () => {}) {
  const p = { aventura: A.padrao(), campo: C.padrao(), modulos: { campo: true, oficina: true, comercio: true },
    mapas: [{ id: 'a', nome: 'Sul', w: 10, objetos: [h1, h2, forja, b1] },
      { id: 'b', nome: 'Norte', w: 10, objetos: [h3, b2] }] };
  p.producao = P.padrao(p);
  configurar(p);
  P.validar(p);
  const s = { ...A.iniciar(p.aventura), ...C.iniciar(p.campo), mapa: 'a' };
  P.iniciar(p, s);
  const acao = (o, id) => P.acao(p, s, o, id) ?? C.acao(s, p.campo, id.slice(2), o.id, o.tipo, '');
  const dormir = () => { P.antesDormir(p, s); C.dormir(s, p.campo); P.depoisDormir(p, s); };
  const opcoes = o => P.opcoes(p, s, o, []);
  const recusa = (o, id) => {
    const antes = structuredClone(s);
    assert.ok(acao(o, id));
    assert.deepEqual(s, antes);
  };
  return { p, s, acao, dormir, opcoes, recusa };
}

test('projeto legado mantém estado, ações e catálogo originais', () => {
  const { p, s } = jogo(n => { delete n.producao; });
  const lista = [{ id: 'a/comprar:fruta' }];
  assert.equal(P.opcoes(p, s, b1, lista), lista);
  assert.equal(P.acao(p, s, b1, lista[0].id), null);
  assert.equal(P.acao(p, s, h1, 'c/colher'), null);
  assert.equal(s.estoques, undefined);
  assert.equal(P.resumo(p, s), '');
  P.antesDormir(p, s);
  P.depoisDormir(p, s);
});

test('irrigação e automação por área pagam um adubo por safra e nunca duplicam a colheita', () => {
  const { p, s, acao, dormir, recusa } = jogo(n => { n.producao.raio = 2; });
  for (const h of [h1, h2, h3]) acao(h, 'c/plantar:pomar');
  recusa(h1, 'prod/adubar');
  Object.assign(s.itens, { fruta: 2, minerio: 2, madeira: 2 });
  for (const id of ['prod/adubar', 'prod/automatizar', 'prod/irrigar']) {
    acao(h1, id);
    recusa(h1, id);
  }
  dormir();
  assert.equal(s.itens.fruta, 4);
  assert.equal(s.colheitas, 1);
  assert.equal(s.hortas[h2.id].pronto, true);
  assert.equal(s.hortas[h3.id].pronto, false);
  assert.equal(s.hortas[h1.id], undefined);
  P.depoisDormir(p, s);
  recusa(h1, 'c/colher');
  acao(h2, 'c/colher');
  assert.equal(s.itens.fruta, 6);
  assert.equal(s.colheitas, 2);
});

test('regador consome durabilidade uma vez por área útil, limpeza descarta adubo', () => {
  const { s, acao, recusa } = jogo(n => { n.producao.usos = 1; });
  s.itens.minerio = 2;
  s.itens.fruta = 1;
  acao(forja, 'prod/forjar');
  recusa(forja, 'prod/forjar');
  recusa(h1, 'prod/regar');
  for (const h of [h1, h2]) acao(h, 'c/plantar:pomar');
  acao(h1, 'prod/regar');
  assert.ok(s.hortas[h1.id].regado && s.hortas[h2.id].regado);
  assert.equal(s.regador, 0);
  acao(h1, 'prod/adubar');
  acao(h1, 'c/limpar');
  assert.equal(s.adubadas[h1.id], undefined);
  acao(forja, 'prod/forjar');
  assert.equal(s.itens.minerio, 0);
});

test('preço varia com escassez por comerciante e reposição obedece intervalo, limite e dia único', () => {
  const { p, s, acao, dormir, opcoes, recusa } = jogo(n => {
    const v = n.producao.comerciantes[0];
    v.produtos = [{ item: 'minerio', estoque: 2, capacidade: 2, reposicao: 1 }];
    v.oscilacao = 50;
  });
  const comprar = 'a/comprar:minerio';
  assert.match(opcoes(b1)[0].nome, /4 ouro/);
  acao(b1, comprar);
  assert.match(opcoes(b1)[0].nome, /8 ouro/);
  acao(b1, comprar);
  assert.equal(s.ouro, 3);
  assert.equal(s.estoques[b2.id].minerio, 5);
  recusa(b1, comprar);
  recusa(b1, 'a/comprar:semente');
  dormir();
  assert.equal(s.estoques[b1.id].minerio, 0);
  dormir();
  P.depoisDormir(p, s);
  assert.equal(s.estoques[b1.id].minerio, 1);
  recusa(b1, comprar);
  acao(b1, 'a/vender:minerio');
  recusa(b1, 'a/vender:minerio');
  dormir(); dormir();
  assert.equal(s.estoques[b1.id].minerio, 2);
});

test('integração com o mundo exige alcançar o balcão e reproduz compras e colheita automática', () => {
  const M = require('./mundo');
  const p = require('./modelos').criar();
  p.producao = P.padrao(p);
  const s = M.iniciar(p);
  const log = [];
  function enviar(...cmd) {
    M.executar(p, s, cmd);
    log.push(cmd);
  }
  function visitar(tipo, ref) {
    const alvo = M.objetos(p, s).find(o => o.tipo === tipo && (!ref || o.ref === ref));
    for (const i of M.rota(p, s, alvo.i)) enviar('passo', i);
    enviar('usar', alvo.id);
    return alvo.id;
  }
  assert.throws(() => M.executar(p, s, ['acao', 'a/comprar:minerio']));
  visitar('porta', 'loja');
  const loja = visitar('balcao');
  enviar('acao', 'a/comprar:minerio');
  assert.equal(s.estoques[loja].minerio, 4);
  visitar('porta', 'loja');
  visitar('recurso', 'fruta');
  visitar('horta');
  for (const id of ['c/plantar:pomar', 'prod/adubar', 'prod/irrigar', 'prod/automatizar', 'dormir'])
    enviar('acao', id);
  assert.equal(s.colheitas, 1);
  assert.equal(s.itens.fruta, 3);
  assert.throws(() => M.executar(p, s, ['acao', 'c/colher']));
  assert.deepEqual(M.retomar(structuredClone(p), log), s);
});

test('não acessa loja remota, módulos desligados ou equipamento reservado', () => {
  const { p, s, recusa } = jogo(n => { n.producao.irrigacao = 'espada'; });
  s.itens.espada = 1;
  s.arma = 'espada';
  recusa(h1, 'prod/irrigar');
  recusa(b1, 'a/vender:espada');
  recusa(undefined, 'a/comprar:fruta');
  recusa(forja, 'a/comprar:fruta');
  s.combate = true;
  recusa(b1, 'a/comprar:fruta');
  s.combate = false;
  p.modulos.comercio = false;
  p.modulos.campo = false;
  recusa(b1, 'a/comprar:fruta');
  recusa(h1, 'prod/automatizar');
});

test('recusa catálogo duplicado, balcão órfão, preço e quantidade inválidos', () => {
  const { p } = jogo();
  for (const quebrar of [
    c => c.comerciantes[0].balcao = 'ausente',
    c => c.comerciantes[0].balcao = b2.id,
    c => c.comerciantes[0].produtos[0].item = 'ausente',
    c => c.comerciantes[0].produtos[0].estoque = 100,
    c => c.comerciantes[0].produtos.push(c.comerciantes[0].produtos[0]),
    c => c.comerciantes[0].intervalo = 0, c => c.comerciantes[0].margem = -1,
    c => c.comerciantes[0].oscilacao = 99, c => c.usos = 1.2, c => c.adubo = 'lixo'
  ]) {
    const n = structuredClone(p);
    quebrar(n.producao);
    assert.throws(() => P.validar(n), /Produção/);
  }
});
