'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const P=require('./paisagem'),M=require('./mundo20'),p=require('./vale.json');
global.Paisagem=P;
class Tela {
  constructor(width,height){this.width=width;this.height=height;this.hash=0}
  getContext(){
    const registrar=(...xs)=>{
      for(const v of xs)for(const c of String(v))this.hash=Math.imul(this.hash,31)+c.charCodeAt(0)|0;
    };
    const grad=()=>({addColorStop:registrar});
    return {canvas:this,save(){},restore(){},translate:registrar,scale:registrar,
      createLinearGradient:grad,createRadialGradient:grad,
      fillRect(x,y,w,h){registrar(x,y,w,h,this.fillStyle,this.globalAlpha)},
      drawImage(t,x,y){registrar(t.hash,x,y)}};
  }
}
global.OffscreenCanvas=Tela;
function trace(fn){
  const tela=new Tela(900,700);
  fn(tela.getContext());
  return tela.hash;
}
const m=p.mapas[0],o=m.objetos[0];
function projeto(){
  return {mundo20:{pecas:{[o.id]:M.modelo()},ambientes:{[m.id]:M.bioma(m)}}};
}
test('presets conservam os comandos visuais e limpar projeto remove a configuração',()=>{
  const q=projeto(),d=q.mundo20.pecas[o.id];
  const desenhar=()=>trace(g=>{P.ceu(g,900,700,2,m);P.peca(g,m,o,2);P.atmosfera(g,m,2)});
  M.aplicar({});const base=desenhar();
  M.aplicar(q);assert.equal(desenhar(),base);
  d.escala=120;assert.equal(P.altura(o),132);
  M.aplicar({});assert.equal(desenhar(),base);
});
test('mudanças de teto, porta, vegetação e atmosfera invalidam a arte anterior',()=>{
  const q=projeto(),d=q.mundo20.pecas[o.id],a=q.mundo20.ambientes[m.id];M.aplicar(q);
  const peca=()=>trace(g=>P.peca(g,m,o,2));
  for(const par of [{porta:'dupla'},{janela:'redonda'},{cobertura:'metal'},{forma:'lampiao'},{forma:'caixas'},
    {forma:'arvore',especie:'pinheiro'},{especie:'chorona'},{forma:'mercado'},{forma:'porto'},{forma:'farol'},{forma:'moinho'}]){
    const antes=peca();Object.assign(d,par);M.validar(q);assert.notEqual(peca(),antes);
  }
  const ceu=()=>trace(g=>{P.ceu(g,900,700,1,m);P.atmosfera(g,m,1)});
  for(const par of [{clima:'neve'},{clima:'chuva'},{clima:'nevoa'},{particula:'petalas'},{intensidade:35},{tom0:'#ffffff'},{serras:0}]){
    const antes=ceu();Object.assign(a,par);M.validar(q);assert.notEqual(ceu(),antes);
  }
});
test('rejeita estilos e ambientes corrompidos',()=>{
  for(const par of [{escala:141},{forma:'constructor'},{luz:'azul'},{ritmo:-1},{x:true}]){
    const q=projeto();Object.assign(q.mundo20.pecas[o.id],par);assert.throws(()=>M.validar(q));
  }
  const q=projeto();q.mundo20.ambientes[m.id].densidade=201;assert.throws(()=>M.validar(q));
});
