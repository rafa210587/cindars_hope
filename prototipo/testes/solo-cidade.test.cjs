'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const cidade=require('../cidade-componentes.js');
require('../avenidas-cidade.js');
require('../solo-cidade.js');

test('as 24 soleiras têm tijolos no eixo da porta e saída até a rua ou o cais',()=>{
  require('../mundo-dados.js');
  const mundo=require('../mundo.js');
  const {entries}=require('../enderecos-cidade.js');
  assert.equal(entries.length,24);
  for(const porta of entries){
    const {x,top,width,end,bottom}=SoloCidade.entradaDaCasa(porta);
    const [l,,w]=porta.opening;
    assert.equal(x,l+w/2,porta.id);
    assert.ok(width>=w-1&&bottom>top,porta.id);
    for(let i=0;i<=16;i++){
      const t=i/16;
      assert.ok(mundo.collision('town',porta.x*(1-t)+t*end/1250,porta.y*(1-t)+t*bottom/833),porta.id+' passo '+i);
    }
  }
});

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
    // A saída da peixaria usa o cais de madeira, desenhado sobre a água.
    for(const porta of require('../enderecos-cidade.js').entries){
      if(porta.id==='Fishery')continue;
      const x=Math.round(porta.x*1250),y=Math.round(porta.y*833);
      for(let dx=-3;dx<=3;dx++){
        const [r,g,b]=cor(x+dx,y);
        assert.ok(r>g&&g>b,porta.id+' precisa sair na rua em '+[x+dx,y]);
      }
    }
    const [r,g]=cor(595,550);
    assert.ok(g>r,'gramado');
    const [l,m,n]=cor(622,280);
    assert.ok(l>m&&m>n,'calçada');
  }finally{if(anterior)global.document=anterior;else delete global.document;}
});

test('o jogo dispensa os atlas da pintura, inclusive com a cidade toda visível',()=>{
  const fontes=[];
  const atores=cidade.atores(null,src=>{fontes.push(src);return null;},{modular:true,pessoas:[]});
  assert.equal(new Set(fontes).size,16);
  for(const path of fontes){
    assert.match(path,/^arte\/[a-z-]+\.png$/);
    const png=require('node:fs').readFileSync(require('node:path').resolve(__dirname,'..',path));
    assert.equal(png[25],6,path+' precisa ter transparência');
  }
  assert.deepEqual(atores.filter(a=>['solo-bosque','piso-pintado'].includes(a.componente.tipo)),[]);
  assert.equal(atores.filter(a=>a.componente.tipo==='porta').length,24);
});
