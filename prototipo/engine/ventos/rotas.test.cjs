'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const p=require('./vale.json'),R=require('./rotas'),M=require('./motor');
const {roteiro}=require('./motor-roteiro.cjs');
const {html,estudio}=require('./publicar.cjs');
function memoria(){
  const mapa=new Map();
  return {mapa,getItem:k=>mapa.get(k),setItem:(k,v)=>mapa.set(k,v)};
}
function visitar(j,acao,placar){
 const s=j.atual,m=p.mapas.find(m=>m.id===s.mapa);
 const o=m.objetos.find(o=>o.id===acao.objeto);
 for(const i of M.caminho(p,s,o.i))j.agir({tipo:'passo',i});
 j.agir({tipo:'acao',...acao,...(acao.id.startsWith('voar_')?{selos:placar}:{})});
}
test('distribuição sem scripts externos nem dados da campanha anterior',()=>{
 const pagina=html(p);
 assert.doesNotMatch(pagina,/<script[^>]+ src=|Cindar[’']s Hope|AldeiaDados|Vaalara\.projeto|\.\.\/arte\//);
 assert.match(pagina,/ManequimEngine.desenhar/);
 assert.match(pagina,/VaalaraGrade/);
 assert.match(estudio(p),/MoldeRotas/);
});
test('recuperação de histórico íntegro, reserva, incompatibilidade e importação entre perfis',async()=>{
 const db=memoria(),j=R.partida(p,db),a=roteiro(p);
 j.iniciar();visitar(j,a[0]);await j.salvar();
 const antigo=structuredClone(j.atual);
 visitar(j,a[1]);await j.salvar();
 const salvo=await j.exportar();
 const k=Array.from(db.mapa.keys()).find(k=>!k.startsWith('reserva'));
 db.setItem(k,'{rompido');
 const q=R.partida(p,db);assert.equal(await q.abrir(),true);assert.deepEqual(q.atual,antigo);
 const outro=R.partida({...p,id:'viagem_dois'},db);await assert.rejects(outro.importar(salvo));
 const restaurado=R.partida(p,memoria());await restaurado.importar(salvo);
 assert.deepEqual(restaurado.atual,j.atual);
 salvo.comandos.pop();await assert.rejects(q.importar(salvo));assert.deepEqual(q.atual,antigo);
});
test('pontuação limitada por destino e replay dos dois epílogos',async()=>{
 for(const final of ['rede','casa']){
   const j=R.partida(p,memoria());j.iniciar();
   for(const acao of roteiro(p,final)){
     if(acao.id.startsWith('voar_'))assert.throws(()=>visitar(j,acao,4));
     visitar(j,acao,3);
   }
   assert.equal(Object.keys(j.atual.selos).length,4);
   assert.equal(Object.values(j.atual.selos).reduce((a,b)=>a+b,0),12);
   assert.equal(R.retomar(p,(await j.exportar()).comandos).desfecho,j.atual.desfecho);
 }
});
test('conteúdo inválido e injeções de campos reservados bloqueados antes de publicar',()=>{
 const q=structuredClone(p);q.identidade.cor='#39210c" onclick="alert(1)';assert.throws(()=>html(q));
 const t=structuredClone(p);t.titulo='</script>';assert.throws(()=>html(t));
 assert.throws(()=>R.validar({...p,...JSON.parse('{"__proto__":{}}')}));
});
