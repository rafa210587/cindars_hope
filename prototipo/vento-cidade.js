/* Poses do vento no espaço da arte. Os deslocamentos encadeados mantêm a
   junção dos galhos; a faixa que contém o pé fica imóvel. */
(()=>{
  'use strict';
  const perfis={
    arvore:{passo:.29,apoio:.27,junta:.66,alcance:.054,max:2.30,
      base:[0,.22,.55,.48,.21,-.18,-.37,-.19],ponta:[-.13,.37,1,.83,.31,-.41,-.70,-.49]},
    arbusto:{passo:.28,apoio:.18,junta:.60,alcance:.071,max:1.15,
      base:[0,.28,.47,.20,-.22,-.32,-.14],ponta:[-.08,.63,1,.35,-.48,-.65,-.36]},
    flores:{passo:.30,apoio:.16,junta:.57,alcance:.09,max:1.10,
      base:[-.10,.29,.51,.18,-.27,-.32],ponta:[-.16,.60,1,.42,-.61,-.75]},
    bandeira:{passo:.20,apoio:.12,junta:.57,alcance:.06,max:1.75,
      base:[-.11,.15,.44,.52,.22,-.17,-.42,-.31],ponta:[-.37,.26,.79,1,.61,-.21,-.70,-.62]}
  };
  perfis.tecido=perfis.bandeira;
  function quadro(p,t){
    const perfil=perfis[p.tipo];
    if(!perfil)return -1;
    const fase=Math.floor(p.x*.13+p.y*.07);
    return (Math.floor(t/perfil.passo)+fase)%perfil.ponta.length;
  }
  function pose(p,t){
    const perfil=perfis[p.tipo],i=quadro(p,t),pendente=perfil===perfis.bandeira;
    const ponta=pendente?p.y+p.h:p.y,pe=pendente?p.y:p.pe;
    const alcance=Math.min(perfil.max,p.h*perfil.alcance);
    return {ponta,apoio:pe+(ponta-pe)*perfil.apoio,junta:pe+(ponta-pe)*perfil.junta,
      galho:perfil.base[i]*alcance,extremo:perfil.ponta[i]*alcance,pendente};
  }
  function deslocamento(p,t,y){
    if(!perfis[p.tipo])return 0;
    const {ponta,apoio,junta,galho,extremo}=pose(p,t);
    const fracao=(a,b)=>Math.min(1,Math.max(0,(y-a)/(b-a)||0));
    return galho*fracao(apoio,junta)+(extremo-galho)*fracao(junta,ponta);
  }
  // Uma pose por planta visível. A câmera desloca o resultado sem recalcular
  // as três faixas da copa a cada passo. O atlas muda com a estação.
  const folhas=new Map();
  let area=0;
  function desenhar(ctx,p,draw,t,sx,sy,recorte,cam,texture){
    if(texture&&cam?.scale&&recorte&&perfis[p.tipo]){
      const k=cam.scale,frame=quadro(p,t);
      const w=Math.ceil((p.w+6)*sx*k),h=Math.ceil(p.h*sy*k);
      if(w*h<180000){
        let entry=folhas.get(p);
        if(entry)folhas.delete(p);
        if(!entry||entry.canvas.width!==w||entry.canvas.height!==h){
          if(entry)area-=entry.canvas.width*entry.canvas.height;
          while(area+w*h>4000000){
            const first=folhas.keys().next().value,c=folhas.get(first).canvas;
            area-=c.width*c.height;folhas.delete(first);
          }
          const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
          entry={canvas};area+=w*h;
        }
        folhas.set(p,entry);
        const left=(p.x-3)*sx,top=p.y*sy;
        if(entry.frame!==frame||entry.texture!==texture||entry.k!==k||entry.top!==top||entry.left!==left){
          const g=entry.canvas.getContext('2d');
          g.resetTransform();g.clearRect(0,0,w,h);g.imageSmoothingEnabled=false;
          g.setTransform(k,0,0,k,-left*k,-top*k);
          desenhar(g,p,draw,t,sx,sy,recorte,{scale:k,left,top});
          Object.assign(entry,{frame,texture,k,top,left});
        }
        ctx.drawImage(entry.canvas,left,top,w/k,h/k);
        return true;
      }
    }
    if(!perfis[p.tipo])return false;
    const q=pose(p,t),pendente=q.pendente;
    const x=p.x*sx,y=p.y*sy,w=p.w*sx,h=p.h*sy;
    const ponta=q.ponta*sy,apoio=q.apoio*sy,junta=q.junta*sy;
    const galho=q.galho*sx,extremo=q.extremo*sx;
    // As três faixas compartilham limites em Y e o mesmo deslocamento na
    // junção. A bandeira usa a corda superior como apoio; plantas usam o pé.
    const k=recorte&&cam?.scale;
    const tx=k?-cam.left*k:0,ty=k?-cam.top*k:0;
    function faixa(a,b,dxA,dxB){
      if(a===b)return;
      const inclinacao=(dxB-dxA)/(b-a);
      if(k){
        // As faixas já são recortadas na origem. Só a matriz varia entre elas.
        if(dxA||dxB)ctx.setTransform(k,0,k*inclinacao,k,tx+k*(dxA-inclinacao*a),ty);
        else if(a!==y&&a!==y+h)ctx.setTransform(k,0,0,k,tx,ty);
        recorte(ctx,Math.min(a,b),Math.abs(b-a));
        return;
      }
      if(recorte&&!dxA&&!dxB)return recorte(ctx,Math.min(a,b),Math.abs(b-a));
      ctx.save();
      ctx.transform(1,0,inclinacao,1,dxA-inclinacao*a,0);
      if(recorte)recorte(ctx,Math.min(a,b),Math.abs(b-a));
      else{
        ctx.beginPath();ctx.rect(x,Math.min(a,b),w,Math.abs(b-a));ctx.clip();
        draw(ctx);
      }
      ctx.restore();
    }
    faixa(pendente?y:y+h,apoio,0,0);
    faixa(apoio,junta,0,galho);
    faixa(junta,ponta,galho,extremo);
    if(k)ctx.setTransform(k,0,0,k,tx,ty);
    return true;
  }
  const api={perfis,quadro,desenhar,deslocamento};
  globalThis.VentoCidade=api;
  if(typeof module!=='undefined')module.exports=api;
})();
