const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('./aventura');

function partida(c = A.padrao()) {
  const s = A.iniciar(c);
  const agir = (...ids) => ids.map(id => A.acao(s,c,id)).at(-1);
  const lutar = id => A.encontrar(s,c,id);
  const opcoes = () => A.opcoes(s,c).map(a => a.id);
  const bloquear = (...ids) => {
    const antes = structuredClone(s);
    for (const id of ids) {
      assert.ok(agir(id));
      assert.deepEqual(s,antes,id);
    }
  };
  return {s,c,agir,lutar,opcoes,bloquear};
}

test('configuração serializável, projetos e mochilas isolados', () => {
  const c = A.padrao();
  const copia = JSON.parse(JSON.stringify(c));
  assert.deepEqual(A.validar(copia),c);
  const a = partida(c), b = partida(c);
  a.agir('comprar:minerio','forjar:espada','equipar:espada');
  assert.ok(a.s.equipado);
  assert.deepEqual(b.s,A.iniciar(copia));
  assert.deepEqual(c,copia);
  copia.itens[0].nome = 'Maçã';
  assert.notDeepEqual(copia,A.padrao());
});

test('importação rejeita scripts, tipos, IDs, produtos, ingredientes e loot inválidos', () => {
  for (const mudar of [
    c => c.heroi.vida = 0,
    c => c.heroi.ataque = Infinity,
    c => c.heroi.ouro = -1,
    c => c.itens[0].nome = '<script>',
    c => c.itens[1].id = 'constructor',
    c => c.itens.push(c.itens[0]),
    c => c.itens[1].inicial = 1.2,
    c => c.itens[0].tipo = 'toString',
    c => c.itens[0].compra = '4',
    c => c.itens[0].venda = -3,
    c => c.itens.splice(2,1),
    c => c.receitas[0].produto = 'nada',
    c => c.receitas[0].ingredientes = [],
    c => c.receitas[0].ingredientes[0].item = 'nada',
    c => c.receitas[0].ingredientes.push({item:'madeira',qtd:2}),
    c => c.receitas[0].qtd = -5,
    c => c.magias[0].custo = 9999,
    c => c.magias[0].efeito = 'console',
    c => c.inimigos[0].ia = 'teste',
    c => c.inimigos[0].loot[0].item = 'desconhecido',
    c => c.inimigos[0].loot[0].qtd = 0,
    c => c.inimigos[0].codigo = 'script'
  ]) {
    const c = A.padrao();
    mudar(c);
    assert.throws(() => A.iniciar(c), Error, String(mudar));
  }
});

test('loja e oficina não cobram parcialmente nem consomem a última peça em uso', () => {
  const c = A.padrao();
  c.receitas.push({id:'desmontar',nome:'Desmontar',produto:'minerio',qtd:1,ingredientes:[{item:'espada',qtd:1}]});
  const {s,agir,bloquear,opcoes} = partida(c);
  bloquear('forjar:espada','comprar:espada','equipar:espada','vender:fruta','comprar:minerio:extra');
  agir('comprar:minerio');
  bloquear('comprar:minerio','forjar:colete');
  agir('forjar:espada','equipar:espada');
  assert.deepEqual([s.ouro,s.itens.madeira,s.itens.minerio,s.itens.espada,s.arma],[7,0,0,1,'espada']);
  assert.ok(!opcoes().includes('vender:espada'));
  bloquear('vender:espada','forjar:desmontar');
  agir('guardar:espada','vender:espada');
  assert.deepEqual([s.ouro,s.itens.espada,s.equipado],[15,0,false]);
});

test('espada e armadura são independentes, mitigam dano e alteram o resultado da luta', () => {
  const c = A.padrao();
  for (const id of ['colete','espada']) c.itens.find(v=>v.id === id).inicial = 1;
  const {s,agir,lutar,bloquear} = partida(c);
  agir('equipar:colete');
  assert.equal(s.equipado,false);
  agir('equipar:espada');
  lutar('limo');
  bloquear('guardar:colete','vender:espada','comprar:madeira','recuperar','forjar:espada');
  agir('atacar');
  assert.deepEqual([s.vida,s.vidaInimigo,s.intencao],[23,8,'Fúria']);
  agir('atacar');
  assert.deepEqual([s.vitorias,s.nivel,s.vida,s.vidaMax,s.manaMax],[1,2,26,27,13]);
});

test('magia, custo de turno, poção e ação inválida durante combate', () => {
  const {s,c,agir,lutar,opcoes,bloquear} = partida();
  agir('comprar:pocao','comprar:elixir');
  lutar('sentinela');
  bloquear('magia:cura','usar:pocao','usar:elixir','magia:outra');
  assert.ok(opcoes().includes('usar:pocao'));
  agir('magia:faisca');
  assert.equal(s.mana,8);
  assert.match(A.resumo(s,c),/Defender/);
  agir('usar:pocao');
  assert.deepEqual([s.vida,s.itens.pocao],[24,0]);
  agir('magia:faisca','magia:faisca');
  bloquear('magia:faisca','magia:cura');
  agir('usar:elixir');
  assert.deepEqual([s.mana,s.itens.elixir],[8,0]);
  agir('magia:cura');
  assert.deepEqual([s.vida,s.mana],[13,5]);
});

test('investida anunciada, fuga sem prêmio, derrota e recuperação', () => {
  const {s,agir,lutar,opcoes,bloquear} = partida();
  lutar('lobo');
  agir('atacar');
  assert.deepEqual([s.intencao,s.vida],['Investir',24]);
  lutar('limo');
  assert.equal(s.inimigo,'lobo');
  agir('atacar');
  assert.equal(s.vida,14);
  agir('fugir');
  assert.deepEqual([s.vitorias,s.ouro,s.combate],[0,15,false]);
  lutar('sentinela');
  agir('atacar','atacar','atacar');
  assert.deepEqual([s.vida,s.combate,s.vitorias,opcoes()],[0,false,0,[]]);
  bloquear('comprar:fruta','atacar','fugir');
  lutar('limo');
  assert.equal(s.combate,false);
  agir('recuperar');
  assert.equal(s.vida,24);
  lutar('limo');
  agir('magia:faisca','magia:faisca');
  assert.equal(s.vitorias,1);
});

test('inimigo criado pelo autor paga ouro, XP e lote exatamente uma vez', () => {
  const c = A.padrao();
  c.inimigos.push({id:'rato',nome:'Rato',vida:2,ataque:4,ia:'furia',ouro:11,xp:23,
    loot:[{item:'leite',qtd:2},{item:'ovo',qtd:3}]});
  const {s,agir,lutar,bloquear} = partida(c);
  lutar('desconhecido');
  assert.equal(s.combate,false);
  lutar('rato');
  agir('atacar');
  assert.deepEqual([s.vitorias,s.nivel,s.xp,s.ouro,s.itens.leite,s.itens.ovo],[1,3,3,26,2,3]);
  bloquear('atacar','magia:faisca','fugir');
});

test('item e receita do autor aparecem na oficina e a troca de arma libera o equipamento anterior', () => {
  const c = A.padrao();
  c.itens.push({id:'cajado',nome:'Cajado',compra:0,venda:12,tipo:'arma',poder:7,inicial:0});
  c.receitas.push({id:'entalhar',nome:'Entalhar',produto:'cajado',qtd:1,
    ingredientes:[{item:'madeira',qtd:1},{item:'semente',qtd:2}]});
  c.itens.find(v => v.id === 'espada').inicial = 1;
  const {s,agir,lutar,opcoes} = partida(c);
  assert.ok(opcoes().includes('forjar:entalhar'));
  agir('equipar:espada','forjar:entalhar');
  assert.deepEqual([s.itens.semente,s.itens.madeira,s.itens.cajado],[1,0,1]);
  assert.ok(opcoes().includes('equipar:cajado'));
  agir('equipar:cajado');
  assert.ok(opcoes().includes('vender:espada'));
  assert.ok(!opcoes().includes('vender:cajado'));
  assert.match(A.resumo(s,c),/Cajado × 1 em uso/);
  lutar('limo');
  agir('atacar');
  assert.equal(s.vidaInimigo,5);
});
