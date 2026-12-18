'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const C=require('./casas30'),p=require('./provas51/cindar50.json');
require('../../mundo-dados');
const salas=JSON.parse(fs.readFileSync(path.join(__dirname,'materiais51/salas53.txt'),'utf8'));
test('Salas 53 · aplicar as plantas ao catálogo existente preserva os lotes de cada mapa',()=>{
 const casas30={...p.casas30};
 for(const [id,dados] of Object.entries(salas)){
   assert.ok(casas30[id],id);
   casas30[id]={...casas30[id],...dados};
 }
 const projeto={...p,casas30};
 C.validar(projeto);
 for(const m of p.mapas)assert.deepEqual(C.ocupadas(projeto,m),C.ocupadas(p,m));
});
test('Salas 53 · preserva o catálogo de interiores do protótipo por endereço e o vínculo dos móveis',()=>{
 assert.deepEqual(Object.keys(salas).sort(),Object.keys(InterioresMundo).sort());
 let comodos=0,moveis=0;
 for(const [id,d] of Object.entries(salas)){
   const {celulas,...origem}=d.interior53;
   assert.deepEqual(origem,InterioresMundo[id],id);
   const {size:[W,H],rooms,props}=origem;
   comodos+=rooms.length;moveis+=props.length;
   const [linhas]=d.salas,w=linhas[0].length,h=linhas.length,piso=linhas.join('');
   C.validarSala(linhas);
   assert.equal(celulas.length,props.length);
   assert.equal(new Set(celulas).size,props.length);
   assert.equal(piso.replace(/[.#]/g,'').length,props.length);
   const X=x=>Math.round((x/W+.5)*w),Y=y=>Math.round((.5-y/H)*h);
   for(const [j,[nome,x,y]] of props.entries()){
     const ponto=celulas[j],msg=id+' · '+nome;
     assert.match(piso[ponto],/^[CFBMAVSL]$/,msg);
     const sala=rooms.find(([,l,t,b,d])=>x>=l&&x<l+b&&y>=t&&y<t+d);
     assert.ok(sala,msg);
     const [,l,t,b,a]=sala,col=ponto%w,lin=Math.floor(ponto/w);
     assert.ok(col>=X(l)&&col<X(l+b)&&lin>=Y(t+a)&&lin<Y(t),msg);
     assert.ok(C.buscar(linhas,C.entrada(linhas),ponto),msg);
   }
 }
 assert.deepEqual([Object.keys(salas).length,comodos,moveis],[24,102,297]);
});
