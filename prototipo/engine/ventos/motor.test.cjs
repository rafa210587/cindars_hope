'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const M=require('./motor.js');
const base=require('./vale.json');
const {roteiro}=require('./motor-roteiro.cjs');

function viagem(p=base) {
  const s=M.iniciar(p),log=[];
  const mapa=()=>p.mapas.find(m=>m.id===s.mapa);
  const objeto=id=>mapa().objetos.find(o=>o.id===id);
  function agir(cmd) {
    const resultado=M.agir(p,s,cmd);
    log.push(cmd);
    return resultado;
  }
  function ir(id) {
    const trilha=M.caminho(p,s,objeto(id).i);
    assert.ok(trilha,'Sem acesso a '+id+' em '+s.mapa);
    for (const i of trilha) agir({tipo:'passo',i});
    assert.deepEqual(M.caminho(p,s,objeto(id).i),[]);
  }
  function usar(objeto,id) {
    ir(objeto);
    return agir({tipo:'acao',objeto,id});
  }
  function negar(cmd) {
    const antes=structuredClone(s);
    assert.throws(()=>M.agir(p,s,cmd));
    assert.deepEqual(s,antes);
  }
  return {s,log,mapa,objeto,ir,usar,negar};
}
for (const final of ['rede','casa']) test('campanha até o final '+final+' e reprodução após recarregar',()=>{
  const p=structuredClone(base);
  const {s,log,usar,objeto,negar}=viagem(p);
  for (const cmd of roteiro(p,final)) {
    assert.equal(M.alvo(p,s),cmd.objeto);
    const o=objeto(cmd.objeto);
    if (o.carta) assert.ok(M.descricao(p,s,o.id).includes(o.carta));
    if (o.dica) assert.ok(M.descricao(p,s,o.id).includes(o.dica));
    usar(cmd.objeto,cmd.id);
    assert.ok(s.moedas>=0 && s.cristal>=0 && s.fibra>=0);
    if (cmd.id==='construir') assert.deepEqual(M.retomar(p,JSON.parse(JSON.stringify(log))),s);
  }
  assert.equal(s.final,final==='rede'?'Um céu de janelas':'A ilha que criou raízes');
  assert.equal(M.alvo(p,s),null);
  assert.equal(s.rotas.length,5);
  assert.deepEqual(s.cartas,['neri','talo','uma']);
  for (const id of s.cartas) {
    const pessoa=p.mapas.flatMap(m=>m.objetos).find(o=>o.id===id);
    assert.ok(s.desfecho.includes(pessoa.respostas.find(r=>r.id===s.respostas[id]).eco));
  }
  negar({tipo:'acao',objeto:'luz',id:final});
  negar({tipo:'passo',i:s.pos+1});
  assert.deepEqual(M.retomar(p,log),s);
  assert.deepEqual(p,base);
});
test('viagens de retorno são grátis e não reaplicam entregas nem custos',()=>{
  const {s,usar,negar}=viagem();
  for (const {objeto,id} of roteiro(base)) {
    usar(objeto,id);
    if (objeto==='neri') break;
  }
  const antes=structuredClone(s);
  negar({tipo:'acao',objeto:'neri',id:'espelhos'});
  usar('cais_sal','voar_correio');
  assert.equal(M.alvo(base,s),'cais_correio');
  negar({tipo:'acao',objeto:'cais_correio',id:'construir'});
  usar('cais_correio','voar_sal');
  for (const k of ['moedas','cristal','fibra','rotas','respostas','cartas']) assert.deepEqual(s[k],antes[k]);
  assert.deepEqual(M.opcoes(base,s,'neri'),[]);
});
test('a economia pode recomeçar sem dinheiro nem materiais e sem acesso a outra ilha',()=>{
  const p=structuredClone(base);
  p.mapas[0].custo={fibra:3,cristal:4,moedas:12};
  const {s,usar,negar}=viagem(p);
  usar('loja_correio','dormir');
  negar({tipo:'acao',objeto:'loja_correio',id:'comprar_fibra'});
  usar('linho_correio','colher');
  negar({tipo:'acao',objeto:'linho_correio',id:'colher'});
  usar('loja_correio','vender_fibra');
  usar('loja_correio','comprar_fibra');
  assert.equal(s.moedas,0);
  for (let i=0;i<3;i++) {
    usar('veio_correio','colher');
    usar('loja_correio','vender_cristal');
    usar('loja_correio','vender_cristal');
    usar('loja_correio','dormir');
  }
  assert.equal(s.moedas,12);
  assert.equal(s.cristal,0);
  usar('malote','abrir');
  usar('girassol','horario');
  usar('linho_correio','colher');
  usar('veio_correio','colher');
  usar('loja_correio','dormir');
  usar('veio_correio','colher');
  usar('cais_correio','construir');
  assert.equal(s.moedas,0);
  assert.equal(s.cristal,0);
  assert.equal(s.fibra,1);
});
test('correias giram em conjunto, sem permitir construir com a roda secundária desalinhada',()=>{
  const {s,usar,ir,negar}=viagem();
  for (const {objeto,id} of roteiro(base)) {
    usar(objeto,id);
    if (objeto==='talo') break;
  }
  const antes=s.ventos.madeira;
  usar('cobre','horario');
  assert.equal(s.ventos.madeira,(antes+1)%4);
  usar('cobre','horario');
  assert.equal(M.alvo(base,s),'madeira');
  ir('cais_sineta');
  negar({tipo:'acao',objeto:'cais_sineta',id:'construir'});
});
test('ações remotas, passos sobre objetos, atalhos e replay adulterado falham sem mutação',()=>{
  const {s,negar,ir}=viagem();
  assert.equal(M.caminho(base,s,0),null);
  assert.equal(M.caminho(base,s,-1),null);
  negar({tipo:'acao',objeto:'malote',id:'abrir'});
  negar({tipo:'passo',i:40});
  ir('malote');
  negar({tipo:'passo',i:43});
  ir('cais_correio');
  negar({tipo:'acao',objeto:'cais_correio',id:'voar_aurora'});
  negar({tipo:'acao',objeto:'cais_correio',id:'construir'});
  assert.throws(()=>M.retomar(base,[{tipo:'passo',i:0}]));
});
test('dados inválidos não iniciam campanhas com rotas ou economia inviáveis',()=>{
  for (const mutar of [
    p=>p.id='constructor',
    p=>p.abertura='<script>',
    p=>p.precos.venda.fibra=3,
    p=>p.mapas[0].objetos[0].tipo='malote',
    p=>p.mapas[0].objetos[0].i=p.inicio.i,
    p=>p.mapas[2].objetos.find(o=>o.id==='madeira').liga='cobre',
    p=>p.mapas[2].objetos.find(o=>o.tipo==='moinho').liga='lua',
    p=>p.mapas[0].objetos=p.mapas[0].objetos.filter(o=>o.tipo!=='mercado'),
    p=>p.mapas[0].piso=[...p.mapas[0].piso].map((t,i)=>[71,97,83,85].includes(i)?'~':t).join('')
  ]) {
    const p=structuredClone(base);
    mutar(p);
    assert.throws(()=>M.iniciar(p));
  }
});

