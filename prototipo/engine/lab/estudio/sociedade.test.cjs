const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./sociedade');
const H = require('./historia');
const Modelos = require('./modelos');
function projeto() {
  const p = Modelos.criar(false);
  p.sociedade = S.padrao(p);
  return p;
}
function partida(p) {
  S.validar(p);
  const s = {...H.iniciar(p.historia),dia:1,minuto:480,mapa:'vila',pos:60,itens:{},ouro:0,vida:20};
  S.iniciar(p,s);
  return s;
}
function lista(p,s) {
  const m=p.mapas.find(m => m.id===s.mapa);
  return S.objetos(p,s,m,m.objetos) || m.objetos;
}
function perto(p,s,id) {
  const o=lista(p,s).find(o => o.ref===id);
  s.pos=o.i+1;
  s.alvo=o.id;
  return o;
}
test('projetos anteriores e história desligada mantêm o contrato do mundo', () => {
  for (const p of [Modelos.criar(),projeto()]) {
    if (p.sociedade) p.modulos.historia=false;
    const s=partida(p);
    S.tick(p,s);
    assert.equal(S.objetos(p,s,p.mapas[0],[]),null);
    assert.equal(S.dialogos(p),p.historia);
    assert.equal(s.sociedade,undefined);
    assert.deepEqual(S.opcoes(p,s,null),[]);
  }
});
test('dois finais exclusivos, progresso persistente e sem prêmio duplicado', () => {
  for (const [rota,entrega,item,final,ouro] of [
    ['feira','entrega','fruta','bancas',5],['trilha','mapa','madeira','ponte',8]
  ]) {
    const p=projeto(),s=partida(p);
    const caio=perto(p,s,'caio');
    H.acao(s,S.dialogos(p),'conversar','caio');
    assert.deepEqual(s.missoesFeitas,[]);
    S.acao(p,s,caio,'soc/'+rota);
    assert.match(S.resumo(p,s),/Lia/);
    assert.ok(S.avaliar(p,s));
    assert.equal(S.avaliar(p,s),'');
    const salvo=JSON.parse(JSON.stringify(s));
    S.acao(p,s,caio,'soc/feira');
    assert.deepEqual(s,salvo);
    const lia=perto(p,salvo,'lia');
    assert.deepEqual(S.opcoes(p,salvo,lia),[]);
    salvo.itens[item]=1;
    S.acao(p,salvo,lia,'soc/'+entrega);
    S.acao(p,salvo,lia,'soc/'+entrega);
    assert.equal(salvo.sociedade.final,final);
    assert.equal(salvo.venceu,true);
    assert.equal(salvo.ouro,ouro);
    assert.deepEqual(salvo.sociedade.marcas,[rota,entrega]);
    assert.equal(s.venceu,false);
  }
});
test('posição forjada, prêmio inválido e escolha remota não alteram o estado', () => {
  const p=projeto(),s=partida(p);
  const o=lista(p,s).find(o => o.ref==='caio');
  const antes=structuredClone(s);
  S.acao(p,s,o,'soc/trilha');
  S.acao(p,s,{...o,i:59},'soc/trilha');
  assert.deepEqual(s,antes);
  Object.assign(p.sociedade.nos[0].escolhas[0],{item:'fruta',quantidade:1,ouro:3});
  s.itens.fruta=Number.MAX_SAFE_INTEGER;
  perto(p,s,'caio');
  const cheio=structuredClone(s);
  S.acao(p,s,o,'soc/feira');
  assert.deepEqual(s,cheio);
});
test('rota cruza a porta a pé, sem sobreposição e com reprodução determinística', () => {
  const p=projeto(),s=partida(p);
  const copia=structuredClone(s);
  for (let t=540;t<=660;t+=10) {
    const antes={...s.sociedade.posicoes.lia};
    for (const atual of [s,copia]) {
      atual.minuto=t;
      S.tick(p,atual);
    }
    assert.deepEqual(s,copia);
    const depois=s.sociedade.posicoes.lia;
    const area=p.mapas.find(m => m.id===depois.mapa);
    const dist=(i,j,w) => Math.abs(i%w-j%w)+Math.abs(Math.floor(i/w)-Math.floor(j/w));
    if (antes.mapa===depois.mapa) assert.equal(dist(antes.i,depois.i,area.w),1);
    else {
      assert.equal(dist(antes.i,29,11),1);
      assert.equal(dist(depois.i,38,7),1);
    }
    assert.equal(area.objetos.some(o => o.i===depois.i),false);
    assert.notEqual(area.piso[depois.i],'~');
    assert.ok(depois.mapa!==s.mapa || depois.i!==s.pos);
  }
  assert.equal(lista(p,s).some(o => o.ref==='lia'),false);
  s.mapa='loja';
  assert.equal(lista(p,s).find(o => o.ref==='lia').i,17);
});
test('marca de escolha altera a agenda e morador espera se o jogador ocupa o destino', () => {
  const p=projeto();
  p.sociedade.rotinas[0].horarios[1].marca='feira';
  const s=partida(p);
  s.minuto=540;
  S.tick(p,s);
  assert.equal(s.sociedade.posicoes.lia.i,80);
  S.acao(p,s,perto(p,s,'caio'),'soc/feira');
  s.mapa='loja'; s.pos=17;
  for (let i=0;i<20;i++) S.tick(p,s);
  assert.notEqual(s.sociedade.posicoes.lia.i,17);
  s.pos=22;
  for (let i=0;i<20;i++) S.tick(p,s);
  assert.equal(s.sociedade.posicoes.lia.i,17);
});
test('recusa ciclos, nós soltos em partida, referência quebrada e destino inacessível', () => {
  const p=projeto();
  p.sociedade.nos.pop();
  assert.throws(() => S.validar(p,false));
  for (const editar of [
    c => c.nos[0].escolhas[0].destino='convite',
    c => c.nos[0].escolhas.pop(),
    c => c.nos[0].titulo='<script>',
    c => c.nos[0].npc='desconhecido',
    c => c.nos[0].escolhas[0].item='ausente',
    c => c.rotinas[0].horarios[1].minuto=480,
    c => c.rotinas[0].horarios[1].marca='inexistente',
    c => c.rotinas[0].horarios[1].i=38
  ]) {
    const q=projeto();
    editar(q.sociedade);
    assert.throws(() => S.validar(q));
  }
  const q=projeto();
  q.mapas[2].objetos=q.mapas[2].objetos.filter(o => o.tipo!=='porta');
  assert.throws(() => S.validar(q),/sem acesso/);
});
