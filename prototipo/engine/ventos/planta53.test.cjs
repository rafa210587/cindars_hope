'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const P=require('./planta53'),M=require('./motor'),p=require('./provas51/cindar50.json');
test('Planta em escala · abertura dos dois exteriores e chegada ao pé de cada porta',()=>{
 const s=M.iniciar(p);
 for(const [j,quantidade] of [[0,3],[1,24]]){
   const m=p.mapas[j];
   P.validar(m);
   s.mapa=m.id;if(j===1)s.pos=m.objetos.find(o=>o.id==='estrada').i+m.w;
   const casas=m.objetos.filter(o=>p.casas30[o.id]);assert.equal(casas.length,quantidade);
   for(const o of casas){
     const caminho=M.caminho(p,s,o.i);
     assert.ok(caminho,o.id);assert.equal(caminho.at(-1)??s.pos,o.i+m.w);
     for(const i of caminho)assert.equal(m.piso[i],'.');
   }
 }
});
test('Planta em escala · câmara central e limites com prévia de todo o mapa',()=>{
 const m=p.mapas[0],a=P.camera(m,1360,784,[750,600],1);
 assert.equal(a.k,4);assert.equal(a.x+750*a.k,680);assert.equal(a.y+600*a.k,423);
 const b=P.camera(m,900,600,null,1);assert.equal(b.k,.6);assert.equal(b.x,0);assert.equal(b.y,0);
 const c=P.camera(m,400,700,[0,0],1);assert.equal(c.x,0);assert.equal(c.y,0);
});
test('Planta em escala · recusa posição inválida, sobreposição e escala inválida',()=>{
 const m={id:'x',objetos:[{id:'a',i:0}],w:5,h:5},j={inicio:{mapa:'x',i:5}},a=p.mapas[0].planta53;
 const grade=Array(5).fill('.....').join('\n');
 for(const dados of ['a\t40\t40','a\t0\t0\nplayer\t0\t0','a\t0\t0\nplayer\t0\t8000'])assert.throws(()=>P.aplicar(j,m,a,grade,dados,false));
 assert.equal(j.inicio.i,5);
 assert.throws(()=>P.validar({...m,planta53:{...a,passo:0}}));
});
