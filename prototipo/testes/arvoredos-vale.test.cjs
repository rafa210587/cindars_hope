'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const vale=require('../arvoredos-vale.js');
const fazenda=require('../fazenda-componentes.js');

const idsBorda=new Set(vale.catalogo.map(p=>p.id));
function atores(out,cam,t,s,ocultos){
  out.push(...fazenda.atores(cam,()=>null,t,ocultos,0,s).filter(a=>idsBorda.has(a.componentId)));
}

test('Vegetação das bordas tem IDs exclusivos, apoio e visibilidade por peça',()=>{
  const cam={left:0,top:0,right:1536,bottom:1024},todos=[],visiveis=[];
  const ids=new Set(fazenda.catalogo.filter(p=>!p.borda).map(p=>p.id));
  atores(todos,cam,0,{});
  assert.equal(todos.length,vale.catalogo.length);
  for(const [i,p] of vale.catalogo.entries()){
    assert.ok(!ids.has(p.id),p.id);
    ids.add(p.id);assert.ok(fazenda.editavel(fazenda.porId.get(p.id)));
    assert.equal(todos[i].componentId,p.id);
    assert.equal(todos[i].y,p.pe*(1536/1500));
  }
  const oculta=todos[0].componentId;
  atores(visiveis,cam,0,{},new Set([oculta]));
  assert.deepEqual(visiveis.map(p=>p.componentId),todos.slice(1).map(p=>p.componentId));
  const recorte=[];
  atores(recorte,{left:0,right:100,top:0,bottom:100},0,{});
  assert.ok(recorte.length>0&&recorte.length<todos.length);
});

test('A colisão acompanha o tronco e libera a lateral da copa e as flores',()=>{
  for(const p of vale.catalogo){
    const x=p.x+p.cx;
    if(p.tipo==='arvore'||p.tipo==='conifera'){
      assert.equal(fazenda.bloqueia(x,p.pe),true,p.id);
      assert.equal(vale.bloqueiaTronco(p,x,p.pe-15,4,3),false,p.id);
      assert.equal(vale.bloqueiaTronco(p,x+18,p.pe,4,3),false,p.id);
    }else assert.equal(vale.bloqueiaTronco(p,x,p.pe),false,p.id);
  }
  for(const p of fazenda.catalogo.filter(vale.temTronco)){
    assert.equal(fazenda.bloqueia(p.x+p.cx,p.pe,4,3),true,p.id);
  }
});

test('Cada copa é desenhada sem atlas, reaproveitada por quadro e renovada na estação',t=>{
  const original=global.document;
  let pixels=0;
  global.document={createElement:()=>({getContext:()=>({fillRect(){pixels++;}})})};
  t.after(()=>{if(original)global.document=original;else delete global.document;});
  for(const id of ['pinheiro-leste','macieira-centro','arbusto-5','flores-pasto','toco-fonte']){
    const p=fazenda.porId.get(id);
    const c=vale.sprite(p,0),total=pixels;
    assert.ok(total>0);
    assert.equal(c.width,p.w);
    assert.equal(c.height,p.h);
    assert.equal(vale.sprite(p,0),c);
    assert.equal(pixels,total);
    assert.notEqual(vale.sprite(p,3),c);
    assert.ok(pixels>total);
  }
});
