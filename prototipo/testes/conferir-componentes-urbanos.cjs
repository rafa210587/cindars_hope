'use strict';

// Recorta cada componente com seu próprio enquadramento e verifica o alfa dos
// desenhos efetivamente enviados ao Canvas, incluindo as faixas de muro e cerca.
module.exports=async function conferirComponentes(){
  const db=CidadeComponentes,imagens=new Map();
  function textura(src){
    if(!imagens.has(src)){
      const image=new Image();image.src=src;imagens.set(src,image);
    }
    return imagens.get(src);
  }
  db.atores(null,textura);
  textura('arte/cidade/barreiras.webp');
  await Promise.all([...imagens.values()].map(im=>im.decode()));
  const grupos=Map.groupBy(db.atores(null,textura,{pessoas:[]}),a=>a.componentId);
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
  const ausentes=[];
  for(const c of db.catalogo){
    const atores=grupos.get(c.id)??[];
    const box=c.tipo==='porta'?PortasCidade.posicao(c):c;
    canvas.width=box.w;canvas.height=box.h;
    ctx.setTransform(1250/1536,0,0,833/1024,-box.x,-box.y);
    for(const a of atores)a.draw(ctx);
    const pixels=ctx.getImageData(0,0,box.w,box.h).data;
    if(!atores.length||atores.some(a=>!Number.isFinite(a.depthY))||!pixels.some((v,i)=>i%4===3&&v>=128)){
      ausentes.push(c.id);
    }
  }
  return {componentes:db.catalogo.length,ausentes};
};
