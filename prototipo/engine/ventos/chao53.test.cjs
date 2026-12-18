'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const C=require('./chao53');
const tracas=fs.readFileSync(__dirname+'/materiais51/chao53.txt','utf8');
const solo=()=>({...C.padrao(),tracas});
test('53 · o terreno é opcional e aceita curvas, lagos e limites de pintura',()=>{
 const m={id:'mapa'},p={mapas:[m]};
 C.validar(p);assert.equal(C.desenhar({},p,m,0),false);
 p.chao53={mapa:solo()};C.validar(p);
 assert.equal(C.ler(tracas).length,17);
 for(const linha of ['rio 2,2','rio 2,2 0,1001','lago 3,3 0,4','trilha 3,3 1501,0','texto 1,1 2,2']){
   p.chao53.mapa.tracas=linha;assert.throws(()=>C.validar(p),/linha/);
 }
 p.chao53={mapa:{...solo(),rio:999}};assert.throws(()=>C.validar(p));
 p.chao53={semMapa:solo()};assert.throws(()=>C.validar(p));
});
// Compara todos os pixels opacos e a sequência completa de detalhes translúcidos.
function superficie(){
 const hash=crypto.createHash('sha256');
 const ctx={
   createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}},
   putImageData(m){this.base=crypto.createHash('sha256').update(m.data).digest('hex')},
   fillRect(x,y,w,h){hash.update([this.fillStyle,x,y,w,h].join(',')+'\n')},
   save(){hash.update('save')},restore(){hash.update('restore')},rotate(a){hash.update('r'+a)},translate(x,y){hash.update('t'+x+','+y)},
   resultado(){return [this.base,hash.digest('hex')]}
 };
 return {getContext(){return ctx}};
}
test('53 · textura procedural de 1500 × 1000 igual à referência em cada estação',()=>{
 const doc=global.document;
 try{
   global.document={createElement:superficie};
   const referencia=require('../../solo-vale');
   for(let n=0;n<4;n++){
     const g=superficie().getContext();C.gerar(g,solo(),n);
     assert.deepEqual(g.resultado(),referencia.solo(n).getContext().resultado(),'estação '+n);
   }
 }finally{if(doc===undefined)delete global.document;else global.document=doc}
});
test('53 · controles permitem desenhar, mover vértices e excluir curvas sem editar texto',()=>{
 const doc=global.document,opt=global.Option;
 try{
   global.document={createElement:superficie};
   global.Option=class{constructor(text,value){this.text=text;this.value=value}};
   const m={id:'um',nome:'Primeiro'},p={mapas:[m]},nodes=[];
   const el=(pai,tag,texto)=>{
     const g={drawImage(){},beginPath(){},fillRect(){},lineTo(){},stroke(){},ellipse(){}};
     const node={tag,texto,style:{},getContext:()=>g,add(o){this.value??=o.value},
       get valueAsNumber(){return Number(this.value)},getBoundingClientRect:()=>({left:10,top:20,width:750,height:500}),
       setPointerCapture(){},hasPointerCapture(){return true}};
     nodes.push(node);return node;
   };
   const btn=(pai,t,fn)=>Object.assign(el(pai,'button',t),{onclick:fn});
   const ui=()=>C.editar({p,raiz:{},mapa:()=>m,mudar(fn){fn();C.validar(p)},el,btn});
   const buscar=id=>nodes.find(el=>el.id===id);
   ui();buscar('ativar-chao53').onclick();ui();
   const cv=buscar('solo53'),f=buscar('ferramenta-chao53');
   const trocar=v=>{f.value=v;f.onchange()};
   const clicar=(clientX,clientY)=>cv.onpointerdown({clientX,clientY});
   clicar(15,30);clicar(70,40);buscar('terminar-chao53').onclick();
   trocar('lago');clicar(140,90);clicar(180,110);
   trocar('mover');clicar(15,30);cv.onpointermove({clientX:20,clientY:32});cv.onlostpointercapture();
   buscar('aplicar-chao53').onclick();
   assert.equal(p.chao53.um.tracas,'trilha 20,24 120,40\nlago 260,140 80,40');
   trocar('excluir');clicar(140,90);buscar('aplicar-chao53').onclick();
   assert.equal(p.chao53.um.tracas,'trilha 20,24 120,40');
 }finally{
   if(doc===undefined)delete global.document;else global.document=doc;
   if(opt===undefined)delete global.Option;else global.Option=opt;
 }
});
test('53 · 232 traçados urbanos coincidem com a textura base e a decoração nas quatro estações',()=>{
 const a={...solo(),urbano:true,tracas:fs.readFileSync(__dirname+'/materiais51/soloCidade53.txt','utf8')};
 C.validar({mapas:[{id:'m'}],chao53:{m:a}});
 assert.equal(C.lerCidade(a.tracas).length,232);
 const doc=global.document,amb=global.AtmosferaRural;
 require('../../avenidas-cidade');require('../../solo-cidade');
 try{
   global.document={createElement:superficie};
   for(let n=0;n<4;n++){
     const g=superficie().getContext();C.gerarCidade(g,a,n);
     global.AtmosferaRural={season:()=>n};
     let esperado;
     global.SoloCidade.desenhar({save(){},restore(){},drawImage(cv){esperado=cv.getContext().resultado()}},null,{day:1});
     assert.deepEqual(g.resultado(),esperado,'estação '+n);
   }
 }finally{
   if(doc===undefined)delete global.document;else global.document=doc;
   if(amb===undefined)delete global.AtmosferaRural;else global.AtmosferaRural=amb;
 }
});
