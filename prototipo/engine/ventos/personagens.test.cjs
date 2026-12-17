'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const P=require('./personagens'),R=require('./rotas'),p=require('./vale.json');
const A=require('../lab/estudio/arquivo');
test('migração V11 e identidade por personagem independente da posição da ilha',()=>{
 const {elenco,...antigo}=structuredClone(p);
 assert.deepEqual(P.completar(antigo).elenco,elenco);
 antigo.mapas.reverse();
 assert.deepEqual(P.completar(antigo).elenco,elenco);
 assert.deepEqual(Object.keys(elenco),['player','neri','talo','uma']);
});
test('troca de modelo, validação das medidas e cópia sem referências',()=>{
 const a={tipo:'personagem',versao:1,visual:structuredClone(p.elenco.neri),medidas:{arms:1.27}};
 const b=P.ler(a);b.visual.cabelo='#ff3322';b.medidas.arms=1;
 assert.notEqual(a.visual.cabelo,b.visual.cabelo);
 assert.equal(a.medidas.arms,1.27);
 for(const dados of [{versao:2},{tipo:'projeto'},{medidas:{arms:2}},{medidas:null},{extra:true}])
   assert.throws(()=>P.ler({...a,...dados}));
 for(const dados of [{nome:'<a>'},{piscar:.1},{piscar:11},{pele:'rosa'},{olhos:'constructor'},{capa:'sim'},{extra:true}]){
   const visual={...a.visual,...dados};
   assert.throws(()=>P.ler({...a,visual}));
   assert.throws(()=>R.validar({...p,elenco:{player:visual}}));
 }
 assert.throws(()=>P.tabela({constructor:a.visual}));
 for(const [k,op] of Object.entries(P.opcoes))for(const valor in op)P.validar({...a.visual,[k]:valor});
});
test('gravação anterior, alterações puramente visuais e importação com medidas legadas',async()=>{
 const {elenco,...antes}=p;
 const dados=new Map(),storage={getItem:k=>dados.get(k),setItem:(k,v)=>dados.set(k,v)};
 const atual=structuredClone(p);atual.elenco.player.penteado='ondas';atual.medidas={player:{arms:1.2}};
 const j=R.partida(atual,storage);
 const original=R.partida(p,storage);
 await original.importar(await A.pacote(antes,[]));
 const pacote=await original.exportar();
 await j.importar(pacote);
 assert.deepEqual(await j.exportar(),pacote);
 const outro=R.partida(p,storage);await outro.abrir();assert.deepEqual(j.atual,outro.atual);
 dados.clear();
 const legado=await A.pacote({...antes,medidas:atual.medidas},[]);
 dados.set('vaalara.rotas.v11.'+p.id+'.'+legado.projeto,JSON.stringify(legado));
 await j.abrir();await j.importar(legado);
 await assert.rejects(j.importar({...legado,assinatura:'inválida'}));
});
