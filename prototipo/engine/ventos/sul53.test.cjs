'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),z=require('node:zlib');
const C=require('./chao53'),P=require('./pecas53'),Planta=require('./planta53');
const V=require('../../vale-sul'),A=require('../../atmosfera-rural'),s=require('./evidencia/51-partida-farm.json');
const ler=k=>fs.readFileSync(__dirname+'/materiais51/sul53'+k+'.txt','utf8');
const solo={...C.padrao(),campo:true,semente:78153,densidade:20600,tracas:ler('')};
const m={id:'south',objetos:'volta rua trilha gruta lua elmo faisca erva arco'.split(' ').map(id=>({id}))};
const p={mapas:[m],inicio:{mapa:'farm'},chao53:{south:solo},pecas53:{south:JSON.parse(ler('pecas'))}};
test('53 · Vale Sul, máscara de 9216 pontos, nove destinos e passagens',()=>{
 Planta.aplicar(p,m,{passo:8,altura:40,largura:900,foco:.5,camada:true},ler('solo'),ler('apoios'),true);
 const mask=V.snapshot(s.village);assert.equal(m.w,128);assert.equal(m.h,72);
 for(let i=0;i<m.piso.length;i++)assert.equal(m.piso[i]==='.',V.free(mask,(i%128)*8/1500,Math.floor(i/128)*8/1000));
 const visitados=new Set([m.objetos[0].i]);
 for(const i of visitados)for(const j of [i-1,i+1,i-128,i+128])if(m.piso[j]==='.')visitados.add(j);
 for(const o of m.objetos)assert.ok(visitados.has(o.i),o.id);
 assert.throws(()=>C.lerCampo('estrada 20,10 20,80'));
 assert.throws(()=>C.lerCampo('estrada 0,0 1100,1000'));
});
function tela(){
 const dados=new Uint32Array(1024*576);
 let cor,valor;
 return {dados,getContext(){return this},save(){},restore(){},scale(){},drawImage(){},
   set fillStyle(c){if(c!==cor){cor=c;valor=parseInt(c.slice(1)+(c.length===7?'ff':''),16)}},
   fillRect(x,y,w,h){
     for(let j=Math.max(0,y);j<Math.min(y+h,576);j++)dados.fill(valor,1024*j+Math.max(0,x),1024*j+Math.min(1024,x+w));
   }
 };
}
test('53 · Vale Sul, textura das quatro estações e peças independentes na posição original',()=>{
 C.validar(p);P.validar(p);
 const {fotos,linhas}=p.pecas53.south;
 assert.equal(linhas.length,46);assert.equal(fotos.length,41);
 const doc=global.document,amb=global.AtmosferaRural;
 let original;
 try{
   global.document={createElement:()=>original=tela()};
   delete global.AtmosferaRural;
   const v=tela();v.drawImage=()=>v.dados.fill(0);
   V.draw(v,s,0);
   for(let e=0;e<4;e++){
     const campo=tela();C.gerarCampo(campo,solo,e);
     const pal=new Map();
     for(let j=0;j<original.dados.length;j++){
       const cor=original.dados[j];
       if(!pal.has(cor)){
         const px=new Uint8ClampedArray([cor>>>24,(cor>>>16)&255,(cor>>>8)&255,255]);
         A.foliage(px,e);pal.set(cor,Buffer.from(px).readUInt32BE());
       }
       if(campo.dados[j]!==pal.get(cor))assert.fail('Diferença no pixel '+j+' da estação '+e);
     }
   }
   const composto=tela();
   for(const o of linhas){
     const png=Buffer.from(fotos[o.foto].split(',')[1],'base64'),w=png.readUInt32BE(16),h=png.readUInt32BE(20);
     const raw=z.inflateSync(png.subarray(41,41+png.readUInt32BE(33)));
     for(let y=0;y<h;y++)for(let x=0;x<w;x++){
       const cor=raw.readUInt32BE(y*(4*w+1)+1+x*4);
       if(cor)composto.dados[(o.y+o.dy+y)*1024+o.x+o.dx+x]=cor;
     }
   }
   assert.equal(composto.dados.findIndex((cor,i)=>v.dados[i]!==cor),-1);
 }finally{
   if(doc===undefined)delete global.document;else global.document=doc;
   if(amb===undefined)delete global.AtmosferaRural;else global.AtmosferaRural=amb;
 }
});
