'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const api=require('./pecas53'),m={id:'farm'},dados=JSON.parse(fs.readFileSync(path.join(__dirname,'materiais51/pecas53.txt'),'utf8'));
const p={mapas:[m],pecas53:{farm:dados}};
test('Peças 53 · apoios do vale, separação de terreno e ordem de oclusão',()=>{
 api.validar(p);
 const lista=api.extras(p,m);
 assert.equal(lista.length,872);assert.equal(dados.fotos.length,673);
 assert.strictEqual(lista,api.extras(p,m));
 assert.deepEqual(api.extras(p,{id:'outro'}),[]);
 for(const [nome,x,y] of [['Cabana',1006,302],['Caixa de remessas',1170,396],['Posto dos animais',429,592]]){
   const o=lista.find(o=>o.nome===nome);
   assert.deepEqual([o.x,o.y,o.z],[x,y,y]);
   assert.equal(api.mover(o,22,80).z,80);assert.equal(o.y,y);
 }
 const canteiros=lista.filter(o=>/^Canteiro [0-9]+$/.test(o.nome));
 assert.equal(canteiros.length,10);
 for(const o of canteiros)assert.equal(api.mover(o,0,0).z,-5);
});
test('Peças 53 · rejeita referências órfãs, localização inválida, URL remota e escala imprópria',()=>{
 const q=d=>api.validar({mapas:[m],pecas53:{farm:d}});
 for(const k of [{foto:-1},{foto:dados.fotos.length},{x:Infinity},{z:null},{escala:0},{escala:99}]){
   assert.throws(()=>q({...dados,linhas:[{...dados.linhas[0],...k}]}));
 }
 assert.throws(()=>q({fotos:['https://invalid.example/t.png'],linhas:[]}));
 assert.throws(()=>api.validar({...p,mapas:[]}));
});
test('Peças 53 · recarrega ao substituir uma coleção, sem editar o registro da primeira versão',()=>{
 const mapa={mapas:[m],pecas53:{farm:dados}};
 const antiga=api.extras(mapa,m),nova=api.mover(dados.linhas[0],19,24);
 mapa.pecas53.farm={...dados,linhas:[nova]};
 const lista=api.extras(mapa,m);assert.notStrictEqual(lista,antiga);
 assert.equal(lista.length,1);assert.equal(lista[0].x,19);
 assert.equal(antiga[0].x,dados.linhas[0].x);
});
test('Peças 53 · posiciona a figura pelo apoio e deslocamento em escala',t=>{
 const anterior=global.Image;
 global.Image=class{complete=true;naturalWidth=20;naturalHeight=40};
 t.after(()=>{if(anterior===undefined)delete global.Image;else global.Image=anterior});
 const chamadas=[],ctx={drawImage:(img,...args)=>chamadas.push(args)};
 const o={...api.extras(p,m)[1],x:50,y:70,dx:-10,dy:-40,escala:1.5};
 assert.ok(api.desenhar(ctx,p,o,0));assert.deepEqual(chamadas,[[35,10,30,60]]);
});

