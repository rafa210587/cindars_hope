'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),C=require('./casas30');
function projeto(){
 const casa=C.criar(),m={id:'lote',w:9,h:7,piso:'.'.repeat(63),objetos:[{tipo:'correio',id:'cabana',i:31}]};
 return {mapas:[m],inicio:{mapa:'lote',i:40},casas30:{cabana:casa}};
}
test('lote reserva somente as células do edifício e deixa a soleira acessível',()=>{
 const p=projeto(),m=p.mapas[0],a=p.casas30.cabana;
 C.validar(p);
 assert.deepEqual(C.ocupadas(p,m).sort(),[21,22,23,30,32]);
 for(const i of [40,21,32]){
   m.objetos.push({tipo:'arvore',id:'copa',i});assert.throws(()=>C.validar(p));m.objetos.pop();
 }
 m.objetos[0].i=27;assert.throws(()=>C.validar(p));
 m.objetos[0].i=31;a.porta=1;C.validar(p);assert.deepEqual(C.ocupadas(p,m).sort(),[22,23,24,32,33]);
 a.altura=1000;assert.throws(()=>C.validar(p));
});
test('quando a sala é editada o fogão e a cama precisam manter acesso e retorno',()=>{
 const l=['.C..F.','......','..##..','..##..','......'];
 C.validarSala(l);const porta=C.entrada(l);
 assert.equal(porta,27);
 for(const n of [1,4]){
   const caminho=C.buscar(l,porta,n);
   assert.ok(caminho.every(i=>l.join('')[i]==='.'));
   assert.equal(C.buscar(l,caminho.at(-1),porta).at(-1),porta);
 }
 for(const invalido of [['.C.','###','...'],['###','#B#','.#.'],['...','...','.S.'],['...','..','...'],['...','..!','...']])assert.throws(()=>C.validarSala(invalido));
});
test('fachada isométrica e planta frontal respondem à edição',()=>{
 const p=projeto(),a=p.casas30.cabana;
 const gestos=[],ctx={canvas:{}};
 for(const k of ['save','restore','translate','beginPath','moveTo','lineTo','closePath','stroke','fill','fillRect','clearRect']){
   ctx[k]=(...args)=>{assert.ok(args.every(Number.isFinite));gestos.push([k,...args])};
 }
 assert.equal(C.desenhar(ctx,p,'inexistente',0,0,0),false);
 assert.equal(C.desenhar(ctx,p,'cabana',0,0,0),true);
 const n=gestos.length,h=C.altura(p,'cabana');
 a.salas.push(['.C..F.','......','.BMVA.','......','.SL...','......']);C.validar(p);
 gestos.length=0;C.desenhar(ctx,p,'cabana',0,0,1);
 assert.ok(gestos.length>n);assert.equal(C.altura(p,'cabana'),h+a.altura);
 gestos.length=0;C.pintar(ctx,a,1,-1,1);
 assert.ok(gestos.some(e=>e[0]==='fillRect'));assert.equal(ctx.canvas.width,364);
 assert.ok(gestos.every(e=>!['rotate','scale','transform'].includes(e[0])));
});

