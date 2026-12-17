const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./sistemas.js');

function partida(opcoes) {
  const c = {...S.padrao(), ...opcoes};
  const s = S.iniciar(c);
  const jogar = (...acoes) => acoes.map(tipo => S.acao(s, tipo, c)).at(-1);
  const bloquear = (...acoes) => {
    const antes = {...s};
    for (const tipo of acoes) {
      assert.ok(jogar(tipo));
      assert.deepEqual(s, antes, tipo);
    }
  };
  return {c, s, jogar, bloquear};
}

test('configuração completa sobrevive ao JSON e recusa valores e chaves estranhas', () => {
  const c = S.padrao();
  assert.deepEqual(S.validar(JSON.parse(JSON.stringify(c))), c);
  for (const valor of [null, [], {}, {...c, vida: 0}, {...c, ataque: 0.5},
    {...c, ouro: '1'}, {...c, sementes: -1}, {...c, premio: Infinity},
    {...c, custoMagia: c.mana + 1}, {...c, script: 'texto'}])
    assert.throws(() => S.validar(valor));
});

test('loja e forja descontam só no sucesso e preservam outras partidas', () => {
  const {c, s, jogar, bloquear} = partida({ouro: 0, sementes: 0, custoForja: 2, precoFruta: 5});
  const outra = S.iniciar(c);
  bloquear('equipar', 'forjar', 'comprar', 'plantar', 'alimentar', 'vender');
  jogar('fruta', 'vender', 'comprar', 'minerio');
  assert.deepEqual([s.ouro, s.sementes, s.frutas, s.minerio], [2, 1, 0, 1]);
  bloquear('forjar');
  jogar('minerio', 'forjar', 'equipar', 'minerio', 'minerio');
  assert.equal(s.minerio, 2);
  assert.equal(s.equipado, true);
  bloquear('forjar');
  jogar('encontrar', 'atacar');
  assert.equal(s.vidaInimigo, c.vidaInimigo - c.ataque - c.bonusEspada);
  assert.deepEqual(outra, S.iniciar(c));
});

test('a muda cresce uma vez por dia regado e a chuva substitui a rega', () => {
  const {s, jogar, bloquear} = partida({diasCultivo: 2});
  jogar('plantar', 'dormir');
  assert.equal(s.crescimento, 0);
  jogar('regar');
  bloquear('regar', 'plantar', 'colher');
  jogar('dormir');
  assert.deepEqual([s.clima, s.crescimento, s.regado], ['Chuva', 1, true]);
  jogar('dormir', 'colher');
  assert.deepEqual([s.colheitas, s.frutas, s.crescimento], [1, 2, 0]);
  bloquear('colher', 'regar');
});

test('a galinha consome uma fruta e rende um único pagamento ao amanhecer', () => {
  const {s, c, jogar, bloquear} = partida();
  jogar('fruta', 'fruta', 'alimentar');
  bloquear('alimentar');
  jogar('dormir', 'dormir');
  assert.deepEqual([s.frutas, s.ovos, s.ouro], [1, 1, c.ouro + c.precoOvo]);
});

test('o inimigo anuncia o golpe forte, falta de mana não gasta turno e fuga limpa o encontro', () => {
  const {s, c, jogar, bloquear} = partida({mana: 4});
  jogar('encontrar', 'magia');
  assert.equal(s.mana, 0);
  assert.match(S.resumo(s), /Golpe duplo/);
  bloquear('magia', 'dormir', 'encontrar', 'fruta', 'comprar');
  jogar('atacar');
  assert.equal(s.vida, c.vida - 3 * c.danoInimigo);
  jogar('fugir');
  assert.deepEqual([s.combate, s.vitorias, s.ouro], [false, 0, c.ouro]);
  jogar('encontrar');
  assert.equal(s.vidaInimigo, c.vidaInimigo);
});

test('vitória concede recompensa uma vez e impede retaliação após o golpe final', () => {
  const {s, c, jogar, bloquear} = partida();
  jogar('encontrar', 'magia', 'magia');
  assert.deepEqual([s.combate, s.vitorias, s.ouro, s.vida],
    [false, 1, c.ouro + c.premio, c.vida - c.danoInimigo]);
  bloquear('atacar', 'magia', 'fugir');
});

test('derrota encerra o combate e dormir permite lutar novamente', () => {
  const {s, c, jogar, bloquear} = partida({vida: 1});
  jogar('encontrar', 'magia');
  assert.deepEqual([s.combate, s.vida, s.vitorias], [false, 0, 0]);
  bloquear('encontrar', 'atacar', 'plantar');
  jogar('dormir', 'encontrar');
  assert.deepEqual([s.vida, s.mana, s.dia, s.combate], [c.vida, c.mana, 2, true]);
});
