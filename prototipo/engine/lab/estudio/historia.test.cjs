const test = require('node:test');
const assert = require('node:assert/strict');
const H = require('./historia');
const estado = c => ({...H.iniciar(c),dia:1,itens:{},ouro:0,colheitas:0,vitorias:0,equipado:false});
const conversar = (s,c,n='caio') => H.acao(s,c,'conversar',n);

test('ambos os modelos concluem em ordem com o personagem correto, mesmo após salvar', () => {
  for (const guerra of [false,true]) {
    const c = H.padrao(guerra), s = estado(c), id = guerra?'breno':'caio';
    s.colheitas = s.vitorias = 1;
    conversar(s,c,id);
    assert.equal(s.missoesFeitas.length,0);
    s.itens.fruta = 2;
    s.equipado = true;
    conversar(s,c,'lia');
    assert.equal(s.ouro,0);
    assert.match(H.resumo(s,c),/Fale com/);
    conversar(s,c,id);
    assert.equal(s.venceu,false);
    assert.equal(s.itens.fruta,2);
    const retorno = JSON.parse(JSON.stringify(s));
    conversar(retorno,c,id);
    conversar(retorno,c,id);
    assert.equal(retorno.ouro,guerra?14:9);
    assert.equal(retorno.venceu,true);
    assert.equal(s.missoesFeitas.length,1);
  }
});

test('rotina e amizade independentes, condição de amizade conta a visita atual', () => {
  const c = H.padrao();
  c.npcs[1].rotina = [1,0];
  c.missoes[0].campo = 'amizade:caio';
  const s = estado(c);
  for (const dia of [1,2]) {
    s.dia = dia;
    assert.equal(H.posicao(s,c,'lia'),dia%2);
    assert.equal(H.posicao(s,c,'caio'),1-dia%2);
    conversar(s,c);
    conversar(s,c);
    assert.equal(s.relacoes.caio.amizade,dia);
    assert.equal(s.relacoes.lia.amizade,0);
  }
  assert.deepEqual(s.missoesFeitas,['pomar']);
});

test('escolhas respeitam a árvore e a pessoa, não repetem afinidade nem o evento', () => {
  const c = H.padrao();
  c.eventos[0].campo = 'fala:caio:depois';
  c.eventos[0].meta = 1;
  const s = estado(c);
  H.acao(s,c,'fala:depois','caio');
  H.acao(s,c,'fala:ajuda','lia');
  assert.deepEqual(s,estado(c));
  for (let i=0;i<2;i++) {
    H.acao(s,c,'fala:ajuda','caio');
    assert.deepEqual(H.opcoes(s,c,'caio').map(o => o.id),['conversar','fala:depois']);
    H.acao(s,c,'fala:companhia','caio');
    assert.match(H.acao(s,c,'fala:depois','caio'),/Plante/);
    H.avaliar(s,c);
  }
  assert.equal(s.relacoes.caio.amizade,2);
  assert.equal(s.ouro,2);
});

test('prêmio de item personalizado dispara outro evento, ordem da lista não impede a cadeia', () => {
  const c = H.padrao();
  Object.assign(c.eventos[0],{campo:'item:rubi',meta:1});
  Object.assign(c.eventos[1],{campo:'clima:Chuva',meta:1,item:'rubi',quantidade:1});
  assert.throws(() => H.validar(c));
  const s = {...H.iniciar(c,[{id:'fruta'},{id:'rubi'}]),ouro:0,itens:{},clima:'Chuva'};
  H.avaliar(s,c);
  assert.equal(s.itens.rubi,1);
  assert.equal(s.ouro,5);
  assert.equal(H.avaliar(s,c),'');
});

test('recompensa sem espaço não altera mochila, ouro, amizade ou progresso', () => {
  const c = H.padrao();
  Object.assign(c.missoes[0],{item:'ovo',quantidade:1});
  const s = estado(c);
  s.itens = {fruta:2,ovo:Number.MAX_SAFE_INTEGER};
  const antes = structuredClone(s);
  conversar(s,c);
  assert.deepEqual(s,antes);
});

test('rejeita referência quebrada, ciclo, dados estranhos e ID duplicado', () => {
  for (const editar of [
    c => c.npcs.pop(),
    c => c.npcs[0].id='constructor',
    c => c.npcs[0].falas[0].origem='depois',
    c => c.npcs[0].falas[0].resposta='<script>',
    c => c.missoes[0].npc='ausente',
    c => c.eventos[0].campo='fala:lia:ajuda',
    c => c.eventos[0].item='ovo',
    c => c.eventos[0].ouro=-1,
    c => c.eventos[0].id=c.eventos[1].id,
    c => c.eventos[0].codigo='alert()'
  ]) {
    const c = H.padrao();
    editar(c);
    assert.throws(() => H.validar(c));
  }
});
