/* As peças usam coordenadas da ilustração do vale e profundidade no seu apoio. */
(()=>{
  'use strict';
  const source=globalThis.FazendaComponentesDados||(typeof require==='function'&&require('./fazenda-componentes-dados.js'));
  const original=new Map(source.map(p=>[p.id,p]));
  const catalogo=source.map(p=>({...p}));
  const porId=new Map(catalogo.map(p=>[p.id,p])),ajustes=new Map();
  const chave='componentes-fazenda-v1',sx=1536/1500,sy=1024/1000;
  let revisao=0;
  function aplicar(id,v){
    const p=porId.get(id),base=original.get(id);
    if(!p||v&&(!Number.isInteger(v.x)||!Number.isInteger(v.y)))return false;
    p.x=v?Math.max(0,Math.min(1500-p.w,v.x)):base.x;
    p.y=v?Math.max(0,Math.min(1000-p.h,v.y)):base.y;
    p.pe=base.pe+p.y-base.y;
    if(v?.removida||p.x!==base.x||p.y!==base.y)ajustes.set(id,{x:p.x,y:p.y,removida:!!v?.removida});
    else ajustes.delete(id);
    revisao++;
    return true;
  }
  for(const [id,v] of Object.entries(globalThis.Estado?.lerExtra(chave,{})||{}))aplicar(id,v);
  function editar(id,v){
    if(!aplicar(id,v))return false;
    return globalThis.Estado?.salvarExtra(chave,Object.fromEntries(ajustes))??true;
  }
  const removida=id=>ajustes.get(id)?.removida===true;
  function toca(x,y,poly){
    let dentro=false;
    for(let i=0,j=poly.length-1;i<poly.length;j=i++){
      const [ax,ay]=poly[i],[bx,by]=poly[j];
      if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)dentro=!dentro;
    }
    return dentro;
  }
  function pecaNoMapa(x,y,ocultos,t=0){
    let frente=null;
    for(const p of catalogo){
      if(removida(p.id)||ocultos?.has(p.id)||frente&&frente.pe>p.pe)continue;
      if(x<p.x-3||x>=p.x+p.w+3||y<p.y||y>=p.y+p.h)continue;
      const dx=globalThis.VentoCidade?.deslocamento(p,t,y)||0;
      if(p.contornos.some(poly=>toca(x-p.x-dx,y-p.y,poly)))frente=p;
    }
    return frente;
  }
  function bloqueia(x,y,rx,ry,s){
    for(const p of catalogo){
      // O editor conserva sua geometria. Na partida a base depende da fase da árvore.
      if(s&&(p.tipo==='arvore'||p.tipo==='toco'))continue;
      if(!p.rx||Math.abs(y-p.pe)>ry+p.ry||removida(p.id))continue;
      if(((x-p.x-p.cx)/(rx+p.rx))**2+((y-p.pe)/(ry+p.ry))**2<1)return true;
    }
    return false;
  }
  function solo(ctx,get){
    // Só expor o chão quando a folha de sprites também estiver pronta.
    const image=get('arte/fazenda/chao-sob-pecas.png'),atlas=get('arte/fazenda/pecas.png');
    if(image&&atlas)ctx.drawImage(image,0,0,1536,1024);
  }
  function atores(cam,get,t,ocultos){
    const img=get('arte/fazenda/pecas.png');
    if(!img||!get('arte/fazenda/chao-sob-pecas.png'))return [];
    const out=[];
    for(const p of catalogo){
      if(removida(p.id)||ocultos?.has(p.id)||p.x*sx-3>cam.right||(p.x+p.w)*sx+3<cam.left||
        p.y*sy>cam.bottom||(p.y+p.h)*sy<cam.top)continue;
      out.push({componentId:p.id,x:(p.x+p.cx)*sx,y:p.pe*sy,height:(p.pe-p.y)*sy,draw(ctx){
        const draw=g=>g.drawImage(img,p.u,p.v,p.w,p.h,p.x*sx,p.y*sy,p.w*sx,p.h*sy);
        if(!globalThis.VentoCidade?.desenhar(ctx,p,draw,t,sx,sy))draw(ctx);
      }});
    }
    return out;
  }
  const api={catalogo,porId,editavel:p=>!!p&&porId.has(p.id),editar,removida,alterada:id=>ajustes.has(id),
    bloqueia,pecaNoMapa,solo,atores,get revisao(){return revisao;}};
  globalThis.FazendaComponentes=api;
  if(typeof module!=='undefined')module.exports=api;
})();
