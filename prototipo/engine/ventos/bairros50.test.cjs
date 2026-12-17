'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const bairros=require('./bairros50.cjs'),pessoas=require('../../aldeia-dados').people;
test('Decoração de Cindar usa silhuetas originais completas sem encobrir portas e ruas',()=>{
 const c=bairros(()=>'.',pessoas),antes=structuredClone(c),camadas=bairros.camadas(c);
 assert.deepEqual(c,antes);assert.deepEqual(camadas,bairros.camadas(c));assert.ok(camadas.length>70);
 const paginas={};
 for(const nome of ['natureza-1','natureza-2']){
   const b=fs.readFileSync(path.join(__dirname,'../../arte/cidade',nome+'.webp'));
   assert.equal(b.toString('ascii',12,16),'VP8L');
   paginas[nome]=[(b.readUInt32LE(21)&16383)+1,((b.readUInt32LE(21)>>>14)&16383)+1];
 }
 const piso=c.piso.replaceAll('\n','');
 for(const [alvo,p,u,v,l,h,dx,dy,w,a] of camadas){
   assert.equal(alvo,'@town');assert.ok(paginas[p]);
   assert.ok(u>=0&&v>=0&&l>0&&h>0&&u+l<=paginas[p][0]&&v+h<=paginas[p][1]);
   assert.ok([u,v,l,h,dx,dy,w,a].every(Number.isInteger));
   function livre(x,y){assert.ok(x<dx||x>dx+w||y<dy||y>dy+a)}
   for(const [,,,i,j] of c.pecas)livre(46*(i-j),24*(i+j-2));
   for(let i=0;i<piso.length;i++)if(piso[i]==='p')livre(46*((i%c.w)-Math.floor(i/c.w)),24*((i%c.w)+Math.floor(i/c.w)));
 }
});
