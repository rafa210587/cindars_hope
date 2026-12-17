const test = require('node:test');
const assert = require('node:assert/strict');
const N = require('./narrativa.js');

function partida(c) {
  return {dia:1, ouro:0, frutas:0, colheitas:0, equipado:false, ...N.iniciar(c)};
}

test('recusa condições desconhecidas, metas inválidas, marcação e rotina sem destino', () => {
  const c = N.padrao();
  for (const mudanca of [
    {rotina:[1,2]}, {nome:'<script>'}, {despedida:''}, {missoes:[]}, {eventos:null}, {script:'alert()'}
  ]) assert.throws(() => N.iniciar({...c,...mudanca}));
  for (const regra of [
    {campo:'constructor'}, {campo:'equipado',meta:2}, {meta:0}, {meta:'3'}, {ouro:-1}
  ]) assert.throws(() => N.validar({...c,eventos:[{...c.eventos[0],...regra}]}));
});

test('rotina alterna pontos e afinidade aumenta apenas no primeiro encontro diário', () => {
  const c = N.padrao();
  c.rotina = [1,0];
  const e = partida(c);
  for (const [dia,ponto] of [[1,1],[2,0],[3,1]]) {
    e.dia = dia;
    assert.equal(N.posicao(e,c),ponto);
    assert.ok(N.interagir(e,c).includes(c.saudacao));
    N.interagir(e,c);
    assert.equal(e.afinidade,dia);
  }
  assert.equal(partida(c).afinidade,0);
});

test('missão posterior aguarda a primeira mesmo com meta atingida, prêmio único por conversa', () => {
  const c = N.padrao();
  const e = partida(c);
  e.colheitas = 1;
  N.interagir(e,c);
  assert.equal(e.ouro,0);
  e.frutas = 1;
  assert.ok(N.resumo(e,c).includes(c.nome));
  assert.ok(N.interagir(e,c).includes(c.missoes[1].titulo));
  assert.equal(e.frutas,1);
  assert.equal(e.ouro,3);
  assert.equal(e.venceu,false);
  assert.ok(N.interagir(e,c).includes(c.despedida));
  const salvo = JSON.parse(JSON.stringify(e));
  N.interagir(salvo,c);
  assert.equal(salvo.ouro,9);
  assert.equal(salvo.venceu,true);
});

test('evento por equipamento pode liberar outro evento de ouro, sem repetir no retorno', () => {
  const c = N.padrao();
  c.eventos = [
    {titulo:'Bônus',campo:'ouro',meta:2,ouro:3},
    {titulo:'Espada',campo:'equipado',meta:1,ouro:2}
  ];
  const e = partida(c);
  assert.equal(N.avaliar(e,c),'');
  e.equipado = true;
  assert.match(N.avaliar(e,c),/Espada.*Bônus/);
  const salvo = JSON.parse(JSON.stringify(e));
  assert.equal(N.avaliar(salvo,c),'');
  assert.equal(salvo.ouro,5);
  assert.deepEqual(partida(c).eventosFeitos,[]);
});
