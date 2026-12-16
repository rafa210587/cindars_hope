'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const cidade=require('../cidade-componentes.js');
require('../avenidas-cidade.js');
require('../solo-cidade.js');

test('a camada de chão é opaca mesmo sem imagens, com grama, calçada e passagem sul contínua',()=>{
  const anterior=global.document;
  let criado=0,imagem;
  global.document={createElement(){
    criado++;
    return {getContext:()=>({
      createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
      putImageData:im=>{imagem=im.data;},
      save(){},restore(){},translate(){},rotate(){},fillRect(){}
    })};
  }};
  try{
    const ctx={save(){},restore(){},drawImage(){}};
    for(let i=0;i<2;i++)cidade.terreno(ctx,null,src=>assert.fail(src),{estado:{day:1}});
    assert.equal(criado,1);
    for(let i=3;i<imagem.length;i+=4)if(imagem[i]!==255)assert.fail('Transparência no chão em '+i);
    function cor(x,y){
      const i=(2500*y+x)*8;
      return imagem.slice(i,i+3);
    }
    for(let y=665;y<833;y++){
      const [r,g,b]=cor(629,y);
      assert.ok(r>g&&g>b,'A estrada muda de tom no portão em '+y);
    }
    const [r,g]=cor(595,550);
    assert.ok(g>r,'gramado');
    const [l,m,n]=cor(622,280);
    assert.ok(l>m&&m>n,'calçada');
  }finally{if(anterior)global.document=anterior;else delete global.document;}
});

test('o jogo só consulta as fachadas independentes, inclusive com a cidade toda visível',()=>{
  const fontes=[];
  const atores=cidade.atores(null,src=>{fontes.push(src);return null;},{modular:true,pessoas:[]});
  assert.deepEqual(fontes.sort(),['arte/cidade/fachadas-0.webp','arte/cidade/fachadas-0.webp','arte/cidade/fachadas-1.webp']);
  assert.deepEqual(atores.filter(a=>['solo-bosque','piso-pintado'].includes(a.componente.tipo)),[]);
  assert.equal(atores.filter(a=>a.componente.tipo==='porta').length,24);
});
