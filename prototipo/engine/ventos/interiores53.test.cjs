'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const I=require('./interiores53'),C=require('./casas30'),U=require('../../interiores-urbanos');
require('../../interiores-programa');
const dados=id=>JSON.parse(fs.readFileSync(path.join(__dirname,'materiais51',id+'53.txt'),'utf8'));
test('Interiores 53 · acabamentos preservam tons de origem, soleiras e acesso aos móveis',()=>{
 const casas30=dados('salas'),artes=dados('interiores');
 const antes=JSON.stringify(Object.values(casas30).map(a=>a.salas));
 I.aplicar({casas30},artes);let quantidade=0;
 for(const [id,a] of Object.entries(casas30)){
   const d=a.interior53,v=d.acabamento53;
   assert.deepEqual(v.paleta,U.palette(ProgramaInteriores[id].template,id));
   const [linhas]=a.salas,w=linhas[0].length,h=linhas.length;
   const quartos=I.planta(d,w,h);
   assert.equal(quartos.reduce((n,r)=>n+r.w*r.h,0),w*h*54*45);
   for(const [i,k] of d.celulas.entries()){
     assert.ok(v.objetos[i].startsWith('data:image/png;base64,'));
     assert.ok(C.buscar(linhas,C.entrada(linhas),k));
     quantidade++;
   }
 }
 assert.equal(quantidade,297);assert.equal(antes,JSON.stringify(Object.values(casas30).map(a=>a.salas)));
});
test('Interiores 53 · coleção inconsistente não substitui casas previamente validadas',()=>{
 const casas30=dados('salas'),artes=dados('interiores');
 artes.House_Workshop.objetos[0]='https://invalid.example/item.png';
 assert.throws(()=>I.aplicar({casas30},artes));
 for(const a of Object.values(casas30))assert.equal(a.interior53.acabamento53,undefined);
 artes.House_Workshop.objetos[0]=null;artes.House_Inn.materiais[0]='tinta';
 assert.throws(()=>I.aplicar({casas30},artes),/piso/);
 artes.House_Inn.materiais[0]='pedra';artes.House_Inn.paleta.cap='red';
 assert.throws(()=>I.aplicar({casas30},artes),/paleta/);
});
test('Interiores 53 · base estática reutilizada, posição do apoio e giro manual',t=>{
 const anteriores=[global.Image,global.document];
 t.after(()=>['Image','document'].forEach((k,i)=>{if(anteriores[i]===undefined)delete global[k];else global[k]=anteriores[i]}));
 const telas=[],desenhos=[];
 const g={fillRect(){},save(){},restore(){},translate(){},beginPath(){},rect(){},clip(){},drawImage(...a){desenhos.push(a)}};
 global.document={createElement(){const c={getContext:()=>g};telas.push(c);return c}};
 global.Image=class{complete=true;naturalWidth=100;naturalHeight=50};
 const casas30=dados('salas');I.aplicar({casas30},dados('interiores'));
 const a=casas30.House_Inn,i=a.interior53.celulas[0];
 I.fundo(g,a);I.fundo(g,a);assert.equal(telas.length,1);
 assert.ok(I.peca(g,a,i,-1,0));
 const [,x,y,l,h]=desenhos.at(-1),w=a.salas[0][0].length;
 assert.equal(x+Math.floor(l/2),i%w*54+27);assert.equal(y+h,(1+Math.floor(i/w))*45-3);
 a.giros[0][i]=1;assert.equal(I.peca(g,a,i,-1,0),false);
 a.interior53.acabamento53.paleta.cap='#ffeedd';I.fundo(g,a);assert.equal(telas.length,2);
});
