const fazenda=require('../fazenda-componentes.js');
const test=require('node:test');
const assert=require('node:assert/strict');
const rochas=require('../rochas-vale.js');
const afloramentos=require('../afloramentos-arte.js');

const idsBorda=new Set(rochas.catalogo.map(p=>p.id));
function atores(out,cam,t,s,ocultos){
  out.push(...fazenda.atores(cam,()=>null,t,ocultos,0,s).filter(a=>idsBorda.has(a.componentId)));
}

test('cada formação do vale tem identidade e profundidade próprias, com recorte de câmera',()=>{
  const itens=rochas.catalogo;
  assert.equal(new Set(itens.map(p=>p.id)).size,itens.length);
  const cam={left:80,right:180,top:639,bottom:700},out=[];
  atores(out,cam,0,{day:1});
  assert.ok(out.length>0&&out.length<itens.length);
  const p=itens.find(p=>p.id===out[0].componentId);
  assert.equal(out[0].y,p.pe*(1024/1000));
  const semP=[];
  atores(semP,cam,0,{day:1},new Set([p.id]));
  assert.equal(semP.length,out.length-1);
  assert.ok(!semP.some(a=>a.componentId===p.id));
});

test('as bases bloqueiam, cascalho e acessos a mina, minérios, casa, cais e ponte ficam livres',()=>{
  const bloqueada=(...args)=>rochas.catalogo.some(p=>rochas.bloqueiaBase(p,...args));
  assert.equal(bloqueada(127,674,7,4),true);
  for(const [x,y] of [[127,647],[389,763],[348,152],[460,185],[581,185],[680,187],[1006,302],[1285,448],[1006,638]])
    assert.equal(bloqueada(x,y,7,4),false,[x,y].join(','));
  for(const x of [976,990,1004])for(let y=533;y<=646;y++)
    assert.equal(bloqueada(x,y,8,4),false,[x,y].join(','));
});

test('os três estados dos minérios são distintos e preservam os pixels ampliados',t=>{
  const noop=()=>{};
  const ctx={save:noop,restore:noop,translate:noop,fillRect:noop,beginPath:noop,ellipse:noop,fill:noop};
  t.mock.method(ctx,'fillRect');
  const antes=globalThis.document;
  t.after(()=>{if(antes===undefined)delete globalThis.document;else globalThis.document=antes;});
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  const desenhos=new Set();
  for(const id of ['east','west','copper'])for(let hits=0;hits<=2;hits++){
    const destino={...ctx,imageSmoothingEnabled:true,drawImage(sprite){
      assert.equal(this.imageSmoothingEnabled,false);desenhos.add(sprite);
    }};
    afloramentos.draw(destino,{id,hits,x:0,y:0,copper:id==='copper'},0);
  }
  assert.equal(desenhos.size,9);
  assert.ok(ctx.fillRect.mock.callCount()>0);
});
