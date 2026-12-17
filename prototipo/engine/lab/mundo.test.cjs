const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('./mundo');
const N = require('./narrativa');
const [pomar, guarda] = require('./modelos');

function partida(p) {
  const s = M.iniciar(p);
  function avaliar(resultado) {
    N.avaliar(s, p.narrativa);
    return resultado;
  }
  const agir = tipo => avaliar(M.acao(p, s, tipo));
  const passo = i => avaliar(M.passo(p, s, i));
  const tocar = i => avaliar(M.interagir(p, s, i));
  const mapa = () => M.mapa(p, s);
  function ir(alvo) {
    const i = typeof alvo === 'string' ? mapa().indexOf(alvo) : alvo;
    const rota = M.rota(p, s, i);
    assert.ok(rota, 'Sem caminho para ' + alvo);
    for (const j of rota) assert.ok(passo(j), 'Passo recusado em ' + j);
    assert.deepEqual(M.rota(p, s, i), []);
    return i;
  }
  const visitar = alvo => tocar(ir(alvo));
  return {s, agir, ir, passo, tocar, mapa, visitar};
}

test('Pomar · coleta, conversa, cultivo, pernoite, retorno e prêmio final único', () => {
  const {s, agir, ir, visitar, mapa} = partida(pomar);
  ir('*');
  ir('*');
  visitar('N');
  assert.equal(s.etapa, 1);
  ir('F');
  agir('plantar');
  agir('regar');
  ir('H');
  const saida = s.pos;
  assert.equal(visitar('H'), pomar.locais[1]);
  assert.equal(s.pos, pomar.mapas[1].join('').indexOf('@'));
  visitar('B');
  assert.deepEqual([s.dia, s.pronto, s.eventosFeitos], [2, true, [0]]);
  visitar('D');
  assert.deepEqual([s.zona, s.pos], [0, saida]);
  assert.equal(mapa().indexOf('N'), pomar.mapas[0].join('').indexOf('n'));
  ir('F');
  agir('colher');
  assert.equal(s.venceu, false);
  visitar('N');
  assert.deepEqual([s.venceu, s.colheitas, s.afinidade], [true, 1, 2]);
  assert.equal(visitar('N'), pomar.narrativa.despedida);
  assert.equal(s.ouro, pomar.sistemas.ouro + 3 + 2 + 8);
});

test('Guarda · viagem, minério, forja, equipamento, combate e retorno ao NPC', () => {
  const {s, agir, ir, visitar, mapa, passo} = partida(guarda);
  ir('P');
  const saida = s.pos;
  visitar('P');
  assert.equal(s.zona, 2);
  ir('M');
  agir('forjar');
  agir('equipar');
  visitar('P');
  assert.deepEqual([s.zona, s.pos], [0, saida]);
  visitar('N');
  assert.equal(s.etapa, 1);
  visitar('P');
  const monstro = ir('X');
  visitar(monstro);
  assert.ok(s.combate);
  assert.equal(M.rota(guarda, s, s.pos), null);
  assert.equal(passo(s.pos - 1), false);
  agir('dormir');
  assert.equal(s.dia, 1);
  agir('magia');
  agir('atacar');
  assert.deepEqual([s.combate, s.vitorias, mapa()[monstro]], [false, 1, '.']);
  visitar('P');
  visitar('N');
  assert.ok(s.venceu);
  assert.equal(s.ouro, guarda.sistemas.ouro + guarda.sistemas.premio + 4 + 10);
});

test('distância, obstáculos, borda de linha e base dos móveis impedem passagem e uso remoto', () => {
  const {s, tocar, agir, ir, visitar, mapa, passo} = partida(pomar);
  const antes = structuredClone(s);
  for (const c of ['N', 'H', 'P']) assert.equal(tocar(mapa().indexOf(c)), '');
  for (const tipo of ['conversar', 'plantar', 'encontrar', 'alimentar']) agir(tipo);
  for (const i of [-1, 81, 0.5, mapa().indexOf('T'), mapa().indexOf('~')]) {
    assert.equal(M.rota(pomar, s, i), null);
    assert.equal(passo(i), false);
  }
  assert.deepEqual(s, antes);
  ir(44);
  assert.equal(passo(45), false);
  visitar('H');
  for (const c of ['A', 'C', 'B', 'D']) {
    const i = ir(c);
    assert.ok(M.perto(pomar, s, c));
    assert.equal(passo(i), false);
    assert.notEqual(s.pos, i);
  }
});

test('edição move porta e início em par, preserva projeto e aceita travessia', () => {
  const original = structuredClone(pomar);
  const porta = M.pintar(pomar, 1, 72, 'D');
  assert.equal(porta.mapas[1][7][0], '@');
  const movido = M.pintar(porta, 1, 71, '@');
  assert.equal(movido.mapas[1][8][8], 'D');
  assert.throws(() => M.pintar(movido, 1, 40, 'D'));
  assert.throws(() => M.pintar(movido, 1, 80, '.'));
  const {s, visitar} = partida(movido);
  visitar('H');
  assert.equal(s.pos, 71);
  visitar('D');
  assert.equal(s.zona, 0);
  assert.deepEqual(pomar, original);
});

test('validação rejeita casa isolada, saída desalinhada e missões sem fonte', () => {
  const casa = pomar.mapas[0].join('').indexOf('H');
  const fechado = [1, -1, 9, -9].reduce((p,d) => M.pintar(p, 0, casa + d, 'T'), pomar);
  assert.doesNotThrow(() => M.validar(fechado, false));
  assert.throws(() => M.iniciar(fechado), /acesso bloqueado/);
  const torto = structuredClone(pomar);
  torto.mapas[1][8] = '...D.....';
  assert.throws(() => M.iniciar(torto), /saída/);
  for (const simbolo of ['X','M']) {
    const sem = structuredClone(guarda);
    sem.mapas[2] = sem.mapas[2].map(l => l.replaceAll(simbolo, '.'));
    assert.throws(() => M.validar(sem), /missão/);
  }
});

test('coleta vale uma vez por dia, sem compartilhar remoções nem eventos entre partidas', () => {
  const a = partida(pomar), b = partida(pomar);
  const i = a.ir('*');
  a.ir('@');
  a.ir(i);
  assert.deepEqual([a.s.frutas, a.mapa()[i], b.s.frutas, b.mapa()[i]], [1, '.', 0, '*']);
  a.agir('dormir');
  a.ir('@');
  a.ir(i);
  assert.equal(a.s.frutas, 2);
  assert.deepEqual(b.s, M.iniciar(pomar));
});

test('após fuga o encontro por ação remove apenas o inimigo atual', () => {
  const {s, visitar, ir, agir, mapa} = partida(guarda);
  visitar('P');
  const primeiro = mapa().indexOf('X'), segundo = mapa().lastIndexOf('X');
  visitar(primeiro);
  agir('fugir');
  ir(segundo);
  agir('encontrar');
  agir('magia');
  agir('magia');
  assert.equal(s.vitorias, 1);
  assert.deepEqual([mapa()[primeiro], mapa()[segundo]], ['X', '.']);
});

test('derrota bloqueia deslocamento até dormir e o encontro continua disponível', () => {
  const p = structuredClone(guarda);
  p.sistemas.vida = 1;
  const {s, visitar, ir, agir, mapa} = partida(p);
  visitar('P');
  const i = ir('X');
  visitar(i);
  agir('atacar');
  assert.deepEqual([s.vida, s.combate, mapa()[i]], [0, false, 'X']);
  assert.equal(M.rota(p, s, mapa().indexOf('P')), null);
  agir('dormir');
  assert.deepEqual([s.vida, s.dia], [1, 2]);
  visitar('P');
  assert.equal(s.zona, 0);
});

test('ao mudar de dia o NPC não ocupa a mesma célula que o jogador', () => {
  const {s, ir, agir, mapa} = partida(pomar);
  const destino = pomar.mapas[0].join('').indexOf('n');
  ir(destino);
  agir('dormir');
  assert.equal(mapa()[destino], 'N');
  assert.equal(mapa()[s.pos], '@');
});

test('com dois inimigos adjacentes o clique seleciona o alvo exato', () => {
  const p = M.pintar(M.pintar(M.pintar(guarda, 2, 46, '.'), 2, 28, 'X'), 2, 38, 'X');
  const {visitar, agir, mapa} = partida(p);
  visitar('P');
  visitar(38);
  agir('magia');
  agir('magia');
  assert.deepEqual([mapa()[28], mapa()[38]], ['X', '.']);
});
