'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const P=require('./paisagem'),C=require('./casas30'),F=require('./fisica30');
function lote(){
 const m={id:'vila',w:9,h:7,piso:'.'.repeat(31)+'p'.repeat(3)+'.'.repeat(29),objetos:[{tipo:'correio',id:'loja',i:31}]};
 return {mapas:[m],inicio:{mapa:m.id,i:40},casas30:{loja:C.criar()},fisica30:{vila:F.padrao()}};
}
function tela(){
 const registro=[];
 return new Proxy({registro},{get(o,k){return k in o?o[k]:(...args)=>{if(k==='drawImage'||k==='translate'||k==='rect')registro.push([k,...args])}}});
}
test('51 · mudar a projeção mantém colisões e a entrada no mesmo lote',()=>{
 const p=lote(),m=p.mapas[0],l=C.ocupadas(p,m);
 assert.deepEqual(P.pos(m,31),[46,168]);m.frontal51=true;
 assert.deepEqual(P.pos(m,31),[256,156]);assert.deepEqual(P.pos(m,40),[256,208]);
 C.validar(p);assert.deepEqual(C.ocupadas(p,m),l);
 p.casas30.loja.acabamento='inexistente';assert.throws(()=>C.validar(p),/Acabamento/);
});
test('51 · cache de fachada, alinhamento e troca de piso sem girar a câmera',t=>{
 global.Paisagem=P;global.OffscreenCanvas=class{getContext(){return tela()}};
 t.after(()=>{delete global.Paisagem;delete global.OffscreenCanvas});
 const p=lote(),m=p.mapas[0],g=tela();m.frontal51=true;
 const pintar=()=>{C.desenhar(g,p,'loja',...P.pos(m,31),0);return g.registro.at(-1)};
 const primeira=pintar();assert.equal(primeira[2],256-96-8);assert.equal(primeira[1],pintar()[1]);
 p.casas30.loja.acabamento='jardim';C.validar(p);assert.notEqual(primeira[1],pintar()[1]);
 p.fisica30.vila.piso={40:'trilha',41:'agua',42:'terra'};F.validar(p);
 F.pintar(g,p,m,0,false);assert.ok(g.registro.some(a=>a.join()==='rect,-32,-26,64,52'));
 P.solo(g,m,0);const plano=g.registro.at(-1);assert.equal(plano[0],'drawImage');
 m.frontal51=false;P.solo(g,m,0);assert.notEqual(g.registro.at(-1)[1],plano[1]);
});
