'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),A=require('./ambiente50'),C=require('./casas30'),F=require('./fisica30');
function mundo(){
 const r={id:'rio',w:11,h:8,piso:'.'.repeat(88),objetos:[{id:'casa',tipo:'peca',i:38},{id:'arvore',tipo:'arvore',i:8}]};
 return {mapas:[r],inicio:{mapa:'rio',i:49},ambiente50:{rio:A.padrao()},fisica30:{rio:F.padrao()},casas30:{casa:C.criar()}};
}
function contexto(){
 const ctx={canvas:{width:800,height:600},tracos:[]};
 for(const k of ['save','restore','translate','beginPath','moveTo','lineTo','closePath','stroke','fill','fillRect','clearRect','setTransform','ellipse','clip','transform']){
   ctx[k]=(...args)=>{assert.ok(args.every(Number.isFinite));ctx.tracos.push([k,...args])};
 }
 ctx.createRadialGradient=()=>({addColorStop:(n,c)=>ctx.tracos.push(['cor',n,c])});
 return ctx;
}
test('A hora por passos, as quatro estações e oito fases dependem apenas da partida',()=>{
 const p=mundo(),a=p.ambiente50.rio;
 A.validar(p);assert.equal(A.tempo(a).hora,12);a.passosHora=2;
 const s={dia:5,passos50:24};
 assert.deepEqual(A.tempo(a,s),{hora:0,lua:4,luar:1,clima:'chuva',noite:1,estacao:'primavera'});
 assert.deepEqual([1,8,15,22,29].map(dia=>A.tempo(a,{dia}).estacao),['primavera','verao','outono','inverno','primavera']);
 assert.equal(A.tempo(a,{dia:9}).lua,0);
 for(const invalido of [{lua:8},{hora:24},{clima:'outro'},{diasEstacao:0},{luzes:{ausente:{raio:44,cor:'#abcdef'}}}])assert.throws(()=>A.validar({...p,ambiente50:{rio:{...a,...invalido}}}));
});
test('Clima e luz local preservam a transformação e o estado de jogo',()=>{
 const p=mundo(),a=p.ambiente50.rio,s={dia:5,passos50:2},m=p.mapas[0];
 a.luzes.arvore={raio:60,cor:'#ff7700'};a.hora=22;
 globalThis.Paisagem={pos:(m,i)=>[(i%m.w-Math.floor(i/m.w))*46,(i%m.w+Math.floor(i/m.w))*24]};
 try{
   for(const clima of ['sol','nevoa','chuva','neve']){
     a.clima=clima;A.validar(p);const g=contexto();
     A.fundo(g,p,m,s,2);A.frente(g,p,m,s,2);
     assert.ok(g.tracos.some(t=>t[0]==='cor'&&t[2]==='#ff7700'));
     assert.equal(g.tracos.filter(t=>t[0]==='save').length,g.tracos.filter(t=>t[0]==='restore').length);
   }
   assert.deepEqual(s,{dia:5,passos50:2});
 }finally{delete globalThis.Paisagem}
});
test('Pincéis de bioma guardam o relevo e distinguem piso transitável de barreiras',()=>{
 const p=mundo(),m=p.mapas[0],a=p.fisica30.rio;
 a.piso=['areia','trilha','neve','bosque','lava','rio','colina'].reduce((r,k,i)=>({...r,[i]:k}),{});
 F.validar(p);assert.deepEqual(F.ocupadas(p,m),[4,5,6]);
 globalThis.Paisagem={...require("./paisagem"),pos:()=>[0,0]};
 try{const g=contexto();F.pintar(g,p,m,1,false);assert.ok(g.tracos.some(t=>t[0]==='translate'&&t[2]===-26))}finally{delete globalThis.Paisagem}
});
test('Ala em L compartilha a soleira e reserva o lote real sem atravessar a rua',()=>{
 const p=mundo(),m=p.mapas[0],a=p.casas30.casa;
 a.anexos=[{x:2,y:0,largura:1,profundidade:3,altura:65,telhado:'alto',telha:'#efac70'}];
 C.validar(p);assert.equal(C.ocupadas(p,m).length,8);assert.ok(C.ocupadas(p,m).includes(18));
 const g=contexto();C.desenhar(g,p,'casa',100,100,1);
 assert.equal(g.tracos.filter(t=>t[0]==='translate').length,2);
 for(const [x,y] of [[1,0],[3,0],[0,1],[6,0]]){a.anexos[0].x=x;a.anexos[0].y=y;assert.throws(()=>C.validar(p))}
});
test('Quatro vistas de mobiliário com pés apoiados no piso frontal e caminho preservado',()=>{
 const p=mundo(),a=p.casas30.casa;
 a.salas=[['CFBALMSV','........','........']];
 const quadros=[];
 for(let j=0;j<4;j++){
   a.giros=[Object.fromEntries(Array.from({length:8},(_,i)=>[i,j]))];
   C.validar(p);const g=contexto();C.pintar(g,a,0,-1,1);
   assert.ok(!g.tracos.some(t=>t[0]==='transform'));quadros.push(JSON.stringify(g.tracos));
   assert.ok(C.buscar(a.salas[0],C.entrada(a.salas[0]),1));
 }
 assert.equal(new Set(quadros).size,4);
 a.giros[0][12]=1;assert.throws(()=>C.validar(p));
});
