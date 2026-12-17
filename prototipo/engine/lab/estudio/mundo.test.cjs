const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('./mundo');
const Modelos = require('./modelos');

// Toda mudança de estado passa pelo mesmo comando reproduzível usado pela interface.
function partida(p = Modelos.criar()) {
  const s = M.iniciar(p), log = [];
  const mapa = () => M.area(p,s.mapa);
  function executar(...cmd) {
    const msg = M.executar(p,s,cmd);
    log.push(cmd);
    return msg;
  }
  function recusar(...cmd) {
    const antes = structuredClone(s);
    assert.throws(() => M.executar(p,s,cmd));
    assert.deepEqual(s,antes);
  }
  function caminhar(i) {
    const rota = M.rota(p,s,i);
    assert.ok(rota,'Caminho ausente em '+s.mapa+' para '+i);
    for (const j of rota) executar('passo',j);
    assert.deepEqual(M.rota(p,s,i),[]);
  }
  function buscar(tipo,ref,indice=0) {
    const o = M.objetos(p,s).filter(o => o.tipo===tipo && (!ref || o.ref===ref))[indice];
    assert.ok(o,'Objeto ausente em '+s.mapa+' · '+tipo+' '+(ref || ''));
    return o;
  }
  function visitar(tipo,ref,indice) {
    const o = buscar(tipo,ref,indice);
    caminhar(o.i);
    assert.equal(M.dist(mapa(),s.pos,o.i),1);
    executar('usar',o.id);
    return o;
  }
  function agir(...ids) {
    for (const id of ids) executar('acao',id);
  }
  function retomar() {
    const copia = M.retomar(JSON.parse(JSON.stringify(p)),JSON.parse(JSON.stringify(log)));
    assert.deepEqual(copia,s);
    assert.notEqual(copia.itens,s.itens);
  }
  return {p,s,log,executar,recusar,caminhar,buscar,visitar,agir,retomar};
}

test('Pomar · duas coletas, missões em sequência, horta, mudança de rotina e vitória persistida', () => {
  const {s,visitar,agir,buscar,retomar} = partida();
  const anterior = buscar('npc','caio');
  visitar('recurso','fruta');
  visitar('recurso','fruta');
  visitar('npc','caio');
  assert.deepEqual(s.missoesFeitas,['pomar']);
  visitar('horta');
  agir('c/plantar:pomar','c/regar');
  visitar('porta','lar');
  visitar('cama');
  visitar('porta','lar');
  assert.equal(buscar('npc','caio').i,anterior.b);
  visitar('horta');
  agir('c/colher');
  assert.equal(s.venceu,false);
  visitar('npc','caio');
  agir('h/conversar');
  assert.deepEqual(s.missoesFeitas,['pomar','horta']);
  assert.deepEqual([s.venceu,s.colheitas,s.dia,s.ouro,s.itens.fruta],[true,1,2,26,4]);
  retomar();
});

test('Guarda · atravessa a trilha, forja na oficina, enfrenta o limo e conclui a defesa', () => {
  const {s,visitar,agir,retomar,recusar} = partida(Modelos.criar(true));
  visitar('porta','trilha');
  visitar('recurso','minerio');
  visitar('porta','trilha');
  visitar('porta','loja');
  visitar('forja');
  agir('a/forjar:espada','a/equipar:espada');
  visitar('porta','loja');
  visitar('npc','breno');
  assert.deepEqual(s.missoesFeitas,['guarda']);
  visitar('porta','trilha');
  const inimigo = visitar('inimigo','limo');
  agir('a/magia:faisca');
  retomar();
  agir('a/atacar');
  assert.equal(s.vitorias,1);
  assert.ok(s.removidos.includes(inimigo.id));
  recusar('usar',inimigo.id);
  recusar('acao','a/atacar');
  visitar('porta','trilha');
  visitar('npc','breno');
  assert.deepEqual([s.venceu,s.nivel,s.ouro],[true,2,33]);
  retomar();
});

test('portas em mapas retangulares devolvem o jogador à mesma célula, inclusive em viagens encadeadas', () => {
  const {s,visitar,buscar,caminhar,retomar,recusar} = partida();
  function entrar(ref) {
    caminhar(buscar('porta',ref).i);
    const origem = [s.mapa,s.pos];
    visitar('porta',ref);
    return origem;
  }
  const vila = entrar('trilha');
  const serra = entrar('mina');
  assert.equal(s.mapa,'gruta');
  visitar('porta','mina');
  assert.deepEqual([s.mapa,s.pos],serra);
  visitar('porta','trilha');
  assert.deepEqual([s.mapa,s.pos],vila);
  const fachada = entrar('lar');
  const poltrona = visitar('poltrona');
  recusar('passo',poltrona.i);
  visitar('porta','lar');
  assert.deepEqual([s.mapa,s.pos],fachada);
  assert.deepEqual(s.visitados,['vila','serra','gruta','lar']);
  retomar();
});

test('duas hortas mantêm rega e maturação separadas e a colheita alimenta o animal', () => {
  const {s,visitar,agir,recusar,retomar} = partida();
  const a = visitar('horta');
  agir('c/plantar:pomar','c/regar');
  const b = visitar('horta','',1);
  agir('c/plantar:trigo','dormir');
  assert.equal(s.hortas[a.id].pronto,true);
  assert.equal(s.hortas[b.id].crescimento,0);
  recusar('acao','c/colher');
  agir('c/regar');
  visitar('horta');
  agir('c/colher');
  visitar('animal','galinha');
  agir('c/alimentar','dormir','c/recolher');
  recusar('acao','c/recolher');
  assert.equal(s.hortas[b.id].crescimento,1);
  assert.equal(s.clima,'Chuva');
  agir('dormir');
  visitar('horta','',1);
  agir('c/colher');
  assert.deepEqual([s.itens.fruta,s.itens.ovo,s.itens.trigo,s.colheitas],[1,1,4,2]);
  retomar();
});

test('fuga, derrota, bloqueios e recuperação não removem o alvo errado', () => {
  const {p,s,visitar,agir,recusar,retomar} = partida();
  visitar('porta','trilha');
  const limo = visitar('inimigo','limo');
  assert.equal(M.rota(p,s,s.pos),null);
  recusar('usar',limo.id);
  recusar('acao','dormir');
  recusar('acao','a/comprar:fruta');
  agir('a/fugir');
  const lobo = visitar('inimigo','lobo');
  agir('a/atacar','a/atacar','a/atacar','a/atacar','a/atacar');
  assert.deepEqual([s.vida,s.combate,s.removidos],[0,false,[]]);
  recusar('usar',lobo.id);
  assert.equal(M.rota(p,s,s.pos),null);
  retomar();
  agir('dormir');
  visitar('inimigo','lobo');
  agir('a/magia:faisca','a/magia:faisca','a/magia:faisca');
  assert.deepEqual(s.removidos,[lobo.id]);
  assert.ok(M.objetos(p,s).some(o => o.id===limo.id));
  retomar();
});

test('bloqueia ação remota, colisão, alvo perdido após passo e comandos inválidos na retomada', () => {
  const {p,s,log,buscar,visitar,recusar,caminhar} = partida();
  const horta = buscar('horta');
  recusar('usar',horta.id);
  recusar('acao','c/plantar:pomar');
  recusar('acao','h/conversar');
  recusar('passo',buscar('recurso','fruta').i);
  for (const i of [-1,121,0.5,33]) assert.equal(M.rota(p,s,i),null);
  visitar('horta');
  recusar('passo',horta.i);
  caminhar(p.inicio.i);
  recusar('acao','c/plantar:pomar');
  assert.throws(() => M.retomar(p,null));
  assert.throws(() => M.retomar(p,[...log,['acao','a/recuperar']]));
  assert.throws(() => M.retomar(p,[...log,['usar',horta.id]]));
});

test('a escolha de diálogo dispara um evento uma vez e não afeta outra partida', () => {
  const p = Modelos.criar(), original = structuredClone(p);
  const {s,visitar,agir,retomar} = partida(p), outra = partida(p);
  visitar('npc','lia');
  agir('h/fala:rio','h/fala:pesca','h/fala:rio','h/fala:pesca');
  assert.deepEqual(s.eventosFeitos,['amizade']);
  assert.equal(s.ouro,18);
  visitar('pesca');
  agir('c/pescar','c/pescar');
  assert.equal(s.itens.peixe,2);
  assert.deepEqual(outra.s,M.iniciar(original));
  assert.deepEqual(p,original);
  retomar();
});

test('desativação dos módulos retira interações e bloqueia seu uso por comando', () => {
  const p = Modelos.criar();
  for (const k of Object.keys(p.modulos)) p.modulos[k] = false;
  const {s,recusar,visitar} = partida(p);
  assert.ok(!M.objetos(p,s).some(o => ['npc','animal','horta','pesca'].includes(o.tipo)));
  recusar('acao','a/comprar:fruta');
  recusar('acao','a/forjar:espada');
  visitar('porta','trilha');
  assert.ok(!M.objetos(p,s).some(o => o.tipo==='inimigo'));
});

test('rejeita mapas inválidos, referências órfãs, passagens incorretas e regiões sem acesso', () => {
  for (const mudar of [
    p => p.versao = 2,
    p => p.inicio.i = 0,
    p => p.mapas[0].w = 0,
    p => p.mapas[0].piso = 'x'.repeat(121),
    p => p.mapas[0].objetos[0].id = 'vila',
    p => p.mapas[0].objetos[0].i = p.mapas[0].objetos[1].i,
    p => p.mapas[0].objetos.find(o=>o.tipo==='npc').b = p.inicio.i,
    p => p.mapas[0].objetos.find(o=>o.tipo==='recurso').ref = 'nada',
    p => p.mapas[1].objetos[0].i = 5,
    p => p.mapas[1].objetos[0].ref = 'sem_par',
    p => p.mapas[3].objetos.find(o=>o.tipo==='inimigo').ref = 'fantasma',
    p => p.mapas.push(Modelos.mapa('isolada','Ilha',7,5,'areia')),
    p => p.modulos.campo = false,
    p => p.sons.passo = 'javascript:alert(1)',
    p => p.midia.push({id:'teste',nome:'Teste',colunas:1,altura:16,src:'data:text/html;base64,AAAA'})
  ]) {
    const p = Modelos.criar();
    mudar(p);
    assert.throws(() => M.iniciar(p),Error,String(mudar));
  }
  const p = Modelos.criar();
  const casa = M.area(p,'lar'), cama = casa.objetos.find(o => o.tipo==='cama');
  const piso = [...casa.piso];
  for (const d of [-1,1,-casa.w,casa.w]) piso[cama.i+d] = '~';
  casa.piso = piso.join('');
  assert.doesNotThrow(() => M.validar(p,false));
  assert.throws(() => M.validar(p),/sem acesso/);
});
test('balcão e forja exigem presença física e perdem acesso após sair',()=>{
  const {s,visitar,agir,recusar,retomar}=partida();
  recusar('acao','a/comprar:fruta');
  recusar('acao','a/forjar:espada');
  visitar('porta','loja');
  visitar('balcao');
  agir('a/comprar:fruta');
  assert.equal(s.itens.fruta,1);
  recusar('acao','a/forjar:espada');
  visitar('forja');
  recusar('acao','a/comprar:fruta');
  visitar('porta','loja');
  recusar('acao','a/forjar:espada');
  retomar();
});
test('metas de captura e criação precisam de fonte ativa, arte e luz precisam ser válidas',()=>{
  for (const mutacao of [
    p=>p.heroi='inexistente',
    p=>p.andar='inexistente',
    p=>p.mapas[0].luz=101,
    p=>{p.historia.missoes[0].campo='pescados';p.mapas[0].objetos=p.mapas[0].objetos.filter(o=>o.tipo!=='pesca');},
    p=>{p.historia.missoes[0].campo='coletasAnimais';p.mapas[0].objetos=p.mapas[0].objetos.filter(o=>o.tipo!=='animal');}
  ]){
    const p=Modelos.criar();mutacao(p);assert.throws(()=>M.validar(p));
  }
});
