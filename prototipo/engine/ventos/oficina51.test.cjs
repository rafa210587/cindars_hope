'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const plan=require('./planilhas51'),M=require('./motor'),P=require('./paisagem'),R=require('./rotas');
const projeto=require('./provas51/cindar50.json');
test('Caderno reproduz registros, aceita colunas reordenadas e recusa nomes inválidos',()=>{
 for(const [k,r] of Object.entries(projeto.vida50)){
   const f=fs.readFileSync(path.join(__dirname,'materiais51','Tabelas',k+'.tsv'),'utf8');
   assert.deepEqual(plan.ler(k+'.tsv',f),[k,r]);
   assert.equal(plan.gravar(k,r),f);
 }
 assert.deepEqual(plan.ler('falas.tsv','texto\tnpc\tid\nOlá\tflor\t1')[1][0],{npc:'flor',id:'1',texto:'Olá'});
 for(const n of ['__proto__','constructor','falas'])assert.throws(()=>plan.ler(n+'.tsv','id\tid'));
});
test('Projeção reversível e clique no centro de cada célula em todos os mapas',()=>{
 const a={Paisagem:P,Planta53:require('./planta53')};require('node:vm').runInNewContext(fs.readFileSync(require.resolve('./vista'),'utf8'),a);
 const p=structuredClone(projeto),v=a.VistaRotas;
 for(const m of p.mapas){
   assert.equal(m.frontal51,true);
   for(const f of [false,true]){
     plan.projetar(p,m,f);
     const cam=v.camera(m,1360,900,1.4,[180,245],{projecao:.84});
     for(let i=0;i<m.piso.length;i++){
       const [x,y]=P.pos(m,i);
       assert.equal(v.celula(m,cam,x*cam.k+cam.x,y*cam.k*cam.sy+cam.y),i);
     }
   }
 }
 p.atlas50.recortes.forEach((r,i)=>r.forEach((x,j)=>assert.ok(typeof x==='string'?x===projeto.atlas50.recortes[i][j]:Math.abs(x-projeto.atlas50.recortes[i][j])<1e-7)));
});
test('Estoque, telas e câmera opcionais configurados nos controles',()=>{
 assert.equal(projeto.telas30.moldura51,'classica');
 assert.ok(projeto.rpg50.itens.every(x=>x.vidaId));
 assert.equal(projeto.rpg50.limite,require('./evidencia/51-partida-farm.json').village.plots.length);
 const trigo=projeto.vida50.cultivos.find(x=>x.id==='item_seed_wheat');
 const cultura=projeto.rpg50.cultivos[0];
 assert.equal(cultura.dias,trigo.dias);
 assert.equal(projeto.rpg50.itens[cultura.semente-1].vidaId,trigo.id);
 assert.equal(projeto.rpg50.itens[cultura.produto-1].vidaId,trigo.fruto);
 const orla=require('./provas51/orla50.json');assert.equal(orla.mapas[0].frontal51,undefined);
 for(const k of ['cindar','orla']){
   const a=require('./provas51/'+k+'50-autoria.json');
   assert.equal(a.operacoes[0][0],'#livre30');assert.ok(!a.operacoes.some(([q])=>['#abrir','#arquivo','#base','#novo'].includes(q)));
 }
});
for(const id of ['farm','town','cave'])test('Conversão parcial e restauração web · '+id,async()=>{
 const v=require('./evidencia/51-partida-'+id+'.json');
 const db=new Map(),b={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)};
 const r=R.partida(projeto,b);r.iniciar();
 const antes=structuredClone(r.atual);
 await assert.rejects(r.converter({...v,bag:{inexistente:1}}));
 await assert.rejects(r.converter({...v,day:0}));
 assert.deepEqual(r.atual,antes);
 await r.importar(await r.converter(v));
 const s=r.atual;assert.equal(s.mapa,v.scene);assert.equal(s.dia,v.day);assert.equal(s.moedas,v.gold);assert.deepEqual(s.vida50.bolsa,v.bag);
 const novo=R.partida(projeto,b);await novo.abrir();assert.deepEqual(novo.atual,s);
 assert.throws(()=>M.retomar(projeto,[M.origem51(projeto,v),M.origem51(projeto,v)]));
});
