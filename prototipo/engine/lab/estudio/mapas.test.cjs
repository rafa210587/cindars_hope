const test=require('node:test'),assert=require('node:assert/strict');
const M=require('./mundo'),T=require('./mapas'),Model=require('./modelos');
test('novo interior ligado, retorno e exclusão em par',()=>{
  const base=Model.criar();
  let p=T.adicionar(base,'Salão',13,6,'sala');
  const k=p.mapas.at(-1).id;
  assert.throws(()=>M.iniciar(p),/Conecte/);
  p=T.pintar(p,'vila',12,{tipo:'porta',dest:k});
  M.iniciar(p);
  assert.equal(M.area(p,k).objetos[0].i,71);
  p=T.redimensionar(p,k,16,8);
  assert.equal(M.area(p,k).objetos[0].i,118);
  assert.deepEqual(T.excluir(p,k),base);
});
test('preserva posições e rejeita sobreposição ou corte',()=>{
  const p=Model.criar(),r=T.redimensionar(p,'vila',25,20);
  assert.equal(r.inicio.i,130);
  assert.equal(M.area(r,'vila').piso.length,500);
  assert.throws(()=>T.redimensionar(r,'vila',5,5));
  assert.throws(()=>T.pintar(p,'vila',60,{tipo:'arvore'}));
  assert.deepEqual(T.redimensionar(r,'vila',11,11),p);
});
test('outra horta e rotina independente',()=>{
  const p=T.pintar(Model.criar(),'vila',12,{tipo:'horta'});
  assert.equal(M.area(p,'vila').objetos.filter(o=>o.tipo==='horta').length,3);
  const r=T.pintar(p,'vila',14,{tipo:'rotina',ref:'lia'});
  assert.equal(r.mapas[0].objetos.find(o=>o.ref==='lia').b,14);
  assert.throws(()=>T.pintar(p,'vila',14,{tipo:'npc',ref:'lia'}));
});
test('desenhos por semente são estáveis e transitáveis para todos os tamanhos amostrados',()=>{
  const base=Model.criar(),G=require('../../grade');
  for(const [w,h] of [[5,5],[10,12],[17,6],[64,64]])for(const tipo of ['ilhas','labirinto']){
    const criar=()=>T.gerar(base,'Arquipélago',w,h,'bosque',tipo,'mar');
    const p=criar(),m=p.mapas.at(-1);
    assert.deepEqual(p,criar());
    const cells=[...m.piso].map(c=>c!=='~');
    assert.equal(G.buscar(w,h,cells,cells.indexOf(true),null,[[1,0],[-1,0],[0,1],[0,-1]]).list.length,cells.filter(Boolean).length);
    const ligado=T.pintar(p,'vila',12,{tipo:'porta',dest:m.id});
    M.iniciar(ligado);
  }
});
