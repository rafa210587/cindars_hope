'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const Pecas=require('./pecas53'),Atlas=require('./atlas50'),cidade=require('../../cidade-componentes'),enderecos=require('../../enderecos-cidade');
const ler=id=>JSON.parse(fs.readFileSync(path.join(__dirname,'materiais51',id+'53.txt'),'utf8'));
const town=ler('cidade'),farm=ler('pecas'),m={id:'town'},p={mapas:[m,{id:'farm'}],pecas53:{town,farm}};
const lista=Pecas.extras(p,m);
test('Cidade 53 · as coleções da cidade e da fazenda coexistem e mantêm o recorte da sua região',()=>{
 Pecas.validar(p);
 assert.equal(lista.length,1998);assert.equal(town.fotos.length,1955);
 assert.equal(Pecas.extras(p,p.mapas[1]).length,872);
 for(const o of lista){
   const {w,h}=Atlas.imagem(town.fotos[o.foto]);
   assert.equal(o.mapa,'town');assert.equal(o.escala,1);
   assert.ok(o.x+o.dx>=-.01&&o.x+o.dx+w<=1250.01,o.nome);
   assert.ok(o.y+o.dy>=-.01&&o.y+o.dy+h<=833.01,o.nome);
   assert.ok(w<1250&&h<833,o.nome);
 }
});
test('Cidade 53 · todas as construções têm o apoio da referência e figura própria',()=>{
 const predios=cidade.catalogo.filter(c=>c.tipo==='predio');
 assert.equal(predios.length,17);
 const fotos=new Set();
 for(const c of predios){
   const o=lista.find(l=>l.nome===c.id&&l.z>0);
   assert.ok(o,c.id);
   assert.equal(o.x,c.x+c.w/2,c.id);assert.equal(o.y,c.pe,c.id);
   const {w,h}=Atlas.imagem(town.fotos[o.foto]);
   assert.ok(w>50&&h>45,c.id);fotos.add(o.foto);
 }
 assert.equal(fotos.size,predios.length);
});
test('Cidade 53 · as 24 portas cobrem os acessos e preservam as fachadas compartilhadas',()=>{
 assert.equal(enderecos.entries.length,24);
 const fachadas=new Set();
 for(const e of enderecos.entries){
   const id='porta-'+e.id,ref=cidade.porId.get(id);
   const portas=lista.filter(l=>l.nome===id);
   assert.equal(portas.length,1,id);
   const porta=portas[0],predio=lista.find(l=>l.nome===ref.pai&&l.z>0);
   assert.ok(predio,id);fachadas.add(ref.pai);
   const {w,h}=Atlas.imagem(town.fotos[porta.foto]);
   const x=e.x*1250-porta.x-porta.dx,y=e.y*833-porta.y-porta.dy;
   assert.ok(x>=0&&x<=w,id+' · acesso fora da largura da porta');
   const centro=e.opening[1]+e.opening[3]/2-porta.y-porta.dy;
   assert.ok(centro>=0&&centro<=h&&y>=centro,id+' · folha fora da abertura');
   assert.ok(porta.z>=predio.z,id+' · porta encoberta pela fachada');
 }
 assert.equal(fachadas.size,17);
});


