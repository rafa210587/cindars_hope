'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('../mundo-dados');
const {collision}=require('../mundo'),{catalogo}=require('../cidade-componentes');
const {benchFeet,fences}=require('../avenidas-cidade');
const livre=(x,y)=>collision('town',x/1250,y/833);
test('os pés dos bancos e as linhas de todas as cercas resistem à passagem',()=>{
  for(const p of catalogo.filter(p=>p.tipo==='banco')){
    const {x,span,a,b}=benchFeet(p);
    for(let i=0;i<=span;i++)assert.ok(!livre(x+i,a+(b-a)*i/span),p.id);
  }
  for(const [id,paths] of Object.entries(fences))for(const path of paths)for(let i=1;i<path.length;i++){
    const [x,y]=path[i-1],[u,v]=path[i];
    for(let j=0;j<=40;j++)assert.ok(!livre(x+(u-x)*j/40,y+(v-y)*j/40),id);
  }
});
test('a rua contorna os apoios e chega até a guarda da mina',()=>{
  for(const [x,y] of [[630,55],[614,51],[616,57],[646,51],[646,57],[95,197],[477,245],[706,214],[733,214],
    [1052,222],[1000,421],[1057,419],[945,308],[956,412],[972,418],[939,414],[952,421],[976,168]]){
    assert.ok(!livre(x,y),x+','+y);
  }
  for(const [x,y] of [[631,76],[957,414.826],[1013,413]])assert.ok(livre(x,y),x+','+y);
});

const matriz=require('./matriz-colisoes-cidade.cjs');
for(const item of matriz.filter(p=>p.tipo==='animal'||p.tipo==='figurante')){
  test(item.id+' · '+item.motivo,()=>{
    assert.equal(item.estado,'AMOSTRADO',JSON.stringify(item));
    assert.equal(item.n,item.tipo==='figurante'?4:/^animal-[123]$/.test(item.id)?32:3);
    if(item.id==='figura-11'){
      assert.ok(Math.abs(item.amostras[0].x-1099)<.001);
      assert.ok(Math.abs(item.amostras[0].y-637)<.001);
    }
  });
}
test('a matriz inclui os 16 atores e verifica os pontos de apoio do catálogo',()=>{
  assert.equal(matriz.filter(p=>p.tipo==='animal'||p.tipo==='figurante').length,16);
  assert.deepEqual(matriz.filter(p=>p.estado==='REVISAR'),[]);
});

test('a viela entre alquimia e oficina permanece livre',()=>assert.ok(livre(939,349)));
