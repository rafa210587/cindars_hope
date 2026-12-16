/* Revestimentos em coordenadas locais, com a mesma silhueta e o mesmo pé das peças editáveis. */
(() => {
  'use strict';
  const cache=new WeakMap();
  // Eixo dos paramentos em coordenadas da cidade. As quebras evitam os pilares e escadas.
  const muralhas={
    'muralha-templo-oeste':[[299,218,337,237],[337,237,358,241]],
    'muralha-templo-leste':[[442,239,498,240],[516,240,538,227]],
    'muralha-camaras-oeste':[[697,101,750,115]],
    'muralha-camaras-leste':[[961,109,996,121],[997,121,1025,122]]
  };
  const lotes={
    'predio-alquimia':{canteiros:[[56,22,19,10],[105,46,16,8]],escada:[85,12,29],patamar:22},
    'predio-padaria':{canteiros:[[27,22,15,9],[74,34,18,9]]}
  };
  function gerador(id){
    let s=1;
    for(const letra of id)s=(Math.imul(s,31)+letra.charCodeAt(0))>>>0;
    return n=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return Math.floor(n*s/4294967296);};
  }
  function tela(w,h){
    const el=document.createElement('canvas');
    el.width=w;el.height=h;
    return el.getContext('2d');
  }
  function caixa(g,x,y,w,h,cor){
    g.fillStyle=cor;g.fillRect(x,y,w,h);
  }
  function bloco(g,x,y,w,h,cor,luz,sombra){
    caixa(g,x+1,y,w-2,h,cor);
    caixa(g,x,y+1,w,h-2,cor);
    caixa(g,x+2,y,w-4,1,luz);
    caixa(g,x,y+1,1,h-3,luz);
    caixa(g,x+1,y+h-1,w-2,1,sombra);
    caixa(g,x+w-1,y+2,1,h-3,sombra);
  }
  // Duas amostras por unidade. Cada fiada tem largura, relevo e desgaste próprios.
  function pedras(g,r,muro,tampa){
    const {width:w,height:h}=g.canvas;
    const cores=muro?(tampa?['#b9ab90','#aca38b','#a79983','#c0b49e']:['#7d796c','#918778','#837c71','#756f63']):
      ['#c5a47c','#c4a27b','#bf9c74','#cea981','#b99874','#caaa83'];
    const luz=muro?(tampa?'#ead6ad':'#b5a58c'):'#dfbe92';
    const sombra=muro?'#51483e':'#a38261';
    caixa(g,0,0,w,h,muro?'#483d33':'#987754');
    for(let y=-2;y<h;){
      const altura=muro?10:7+r(3);
      for(let x=-r(13);x<w;){
        const largura=muro?15+r(7):9+r(8);
        bloco(g,x,y,largura-1,altura-1,cores[r(cores.length)],luz,sombra);
        caixa(g,x+2+r(largura-6),y+1+r(altura-4),2+r(2),1,'#fff6c539');
        caixa(g,x+2+r(largura-5),y+2+r(altura-4),2,1,'#53392130');
        if(muro&&r(4)===0)caixa(g,x,y+altura-3,2+r(4),2,'#69632f');
        x+=largura;
      }
      y+=altura;
    }
  }
  function canteiro(g,r,x,y,a,b){
    for(let j=-b*2;j<=b*2;j++){
      const d=Math.round(2*a*Math.sqrt(1-(j/(2*b))**2));
      const l=x*2-d-r(3),t=y*2+j;
      caixa(g,l,t,2*d+3,1,'#69593c');
      if(d>4)caixa(g,l+3,t,2*d-4,1,'#595124');
      for(let i=0;i<d/2;i++)caixa(g,l+r(2*d),t,1+r(3),1,['#3a311d','#837234','#74652a','#423d16'][r(4)]);
    }
  }
  function escada(g,x,y,w){
    caixa(g,x*2-2,y*2,w*2+5,40,'#382d26');
    for(let i=0;i<3;i++){
      const t=2*y+i*12;
      for(let j=0;j<2;j++){
        const l=x*2+j*w;
        bloco(g,l,t+4,w-1,7,'#786454','#af9271','#483b30');
        bloco(g,l,t,w-1,6,'#c3a685','#f4d6a4','#8f775f');
      }
    }
    for(const l of [2*x-2,2*(x+w)-5]){
      for(let t=2*y;t<2*y+35;t+=12)bloco(g,l,t,8,11,'#9a856b','#d6bf97','#5a4b40');
    }
  }
  const revestimentos=new WeakMap();
  function revestir(ctx,c,src,u,v,lote){
    // Duas vistas podem usar máscaras de estações diferentes no mesmo quadro.
    // Quando a textura sai do cache sazonal, o revestimento pode ser coletado.
    let variantes=revestimentos.get(c);
    if(!variantes){variantes=new WeakMap();revestimentos.set(c,variantes);}
    let p=variantes.get(src);
    if(!p){
      const norte=(lote?.patamar||0)*2;
      const w=c.w*2,h=c.h*2+norte,g=tela(w,h),r=gerador(c.id);
      const muro=c.tipo==='mureta',tampa=c.id.endsWith('-coroamento');
      pedras(g,r,muro,tampa);
      if(lote){
        g.save();
        g.translate(0,norte);
        for(const local of lote.canteiros)canteiro(g,r,...local);
        if(lote.escada)escada(g,...lote.escada);
        // A sombra sob a fachada começa suave e acompanha a sua largura.
        const y=c.h*1.78;
        const sombra=g.createRadialGradient(w/2,y,0,w/2,y,w*.52);
        sombra.addColorStop(0,'#321f14aa');sombra.addColorStop(1,'#321f1400');
        caixa(g,0,0,w,h,sombra);
        g.restore();
      }
      // Alpha do componente original, inclusive seus cantos e o espaço livre entre plantas.
      const mascara=tela(w,h);
      mascara.imageSmoothingEnabled=false;
      if(lote){
        mascara.drawImage(src,0,norte,w,h-norte);
        if(norte){
          // A antiga base pintada do lampião fica no encontro entre o lote e a rua.
          const margem=mascara.createRadialGradient(148,norte,23,148,norte,37);
          margem.addColorStop(0,'#000');margem.addColorStop(1,'#0000');
          caixa(mascara,0,0,w,h,margem);
        }
      }
      else mascara.drawImage(src,u,v,c.w,c.h,0,0,w,h);
      if(muro){
        // O bisel segue a curva do canteiro até nas extremidades estreitas.
        const borda=tela(w,h);
        for(const [dy,cor] of [[2,tampa?'#fff0c4aa':'#3d302691'],[-2,'#302319ab']]){
          borda.globalCompositeOperation='source-over';
          caixa(borda,0,0,w,h,cor);
          borda.globalCompositeOperation='destination-out';
          borda.drawImage(mascara.canvas,0,dy);
          g.drawImage(borda.canvas,0,0);
          borda.clearRect(0,0,w,h);
        }
      }
      // Mesmo nível de detalhe das ruas vizinhas, mantendo o alfa nativo nos limites.
      const tom=tela(w/2,h/2);
      tom.drawImage(g.canvas,0,0,w/2,h/2);
      g.globalAlpha=muro?.58:.92;
      g.drawImage(tom.canvas,0,0,w,h);
      g.globalAlpha=1;
      g.globalCompositeOperation='destination-in';
      g.drawImage(mascara.canvas,0,0);
      p={canvas:g.canvas,norte:norte/2};
      variantes.set(src,p);
    }
    ctx.save();
    ctx.imageSmoothingEnabled=true;
    ctx.drawImage(p.canvas,c.x*1536/1250,(c.y-p.norte)*1024/833,c.w*1536/1250,(c.h+p.norte)*1024/833);
    ctx.restore();
    return true;
  }
  // Textura contínua, inclusive nas juntas entre os planos de profundidade.
  function paramento(c,src,planos){
    const linhas=muralhas[c.id];
    if(!linhas)return src;
    const anterior=cache.get(c);
    if(anterior?.src===src)return anterior.canvas;
    const g=tela(src.width,src.height);
    g.drawImage(src,0,0);
    g.globalCompositeOperation='source-atop';
    g.globalAlpha=.65;
    for(const [,x,y,w,h,u,v] of planos){
      g.save();
      g.beginPath();g.rect(u,v,w,h);g.clip();g.translate(u-x,v-y);
      const r=gerador(c.id);
      for(const [x0,y0,x1,y1] of linhas){
        g.save();
        g.transform(1,(y1-y0)/(x1-x0),0,1,x0,y0);
        const paleta=['#9f957f','#988975','#aea28b','#958d81'];
        for(let a=0;a<x1-x0;){
          const resta=x1-x0-a,largura=resta<16?resta:9+r(4);
          caixa(g,a,-2,largura,6,'#3f372e');
          bloco(g,a,-2,largura-1,5,paleta[r(4)],'#e5d5b6','#675947');
          caixa(g,a+1,1,2,1,'#d1bda1');
          if(r(3)===0)caixa(g,a,3,3,1,'#777029');
          a+=largura;
        }
        g.restore();
      }
      g.restore();
    }
    cache.set(c,{src,canvas:g.canvas});
    return g.canvas;
  }
  // O lampião do templo já é móvel. O ponto de luz pintado no piso fica fixo no setor.
  function caminhoTemplo(ctx,setor){
    let piso=cache.get(setor);
    if(!piso){
      const g=tela(56,56),tom=tela(28,28);
      pedras(g,gerador('caminho-templo'),false,false);
      tom.drawImage(g.canvas,0,0,28,28);
      const limite=tom.createRadialGradient(14,14,8,14,14,14);
      limite.addColorStop(0,'#000');limite.addColorStop(1,'#0000');
      tom.globalCompositeOperation='destination-in';
      caixa(tom,0,0,28,28,limite);
      piso=tom.canvas;
      cache.set(setor,piso);
    }
    ctx.drawImage(piso,(setor.x+105)*1536/1250,(setor.y+81)*1024/833,28*1536/1250,28*1024/833);
  }
  // A viela tem a mesma linha central da circulação. Desenhar antes das
  // cercas preserva as sombras e a leitura dos pés sobre a terra batida.
  let trilhaSul;
  function vielaSul(ctx,cam){
    const ruas=globalThis.AvenidasCidade?.southAlleys;
    const sx=1536/1250,sy=1024/833;
    if(!ruas||cam.right<716*sx||cam.left>930*sx||cam.bottom<580*sy||cam.top>706*sy)return;
    if(!trilhaSul){
      const g=tela(214,126),r=gerador('viela-sul'),mapa=new Float32Array(214*126);
      for(const [largura,pontos] of ruas)for(let i=1;i<pontos.length;i++){
        const [x,y]=pontos[i-1],[u,v]=pontos[i],n=Math.ceil(Math.hypot(u-x,v-y));
        for(let j=0;j<=n;j++){
          const cx=x+(u-x)*j/n-716,cy=y+(v-y)*j/n-580;
          for(let b=Math.floor(cy)-largura;b<=cy+largura;b++)for(let a=Math.floor(cx)-largura;a<=cx+largura;a++){
            const peso=1-Math.hypot(a-cx,b-cy)/largura;
            if(peso>mapa[b*214+a])mapa[b*214+a]=peso;
          }
        }
      }
      for(let y=0;y<126;y++)for(let x=0;x<214;x++){
        const d=mapa[y*214+x];
        if(!d)continue;
        const margem=d+r(18)/100;
        g.globalAlpha=Math.min(.9,d*1.7)*Math.min(1,y/24,(214-x)/22);
        caixa(g,x,y,1,1,margem<.35?'#84703e':margem<.55?'#b88b47':'#d6a659');
        if(d>.42&&!r(39)){
          caixa(g,x-2,y,3,1,'#a67639');
          caixa(g,x-2,y-1,2,1,r(2)?'#f3c97b':'#c69851');
        }
      }
      trilhaSul=g.canvas;
    }
    ctx.drawImage(trilhaSul,716*sx,580*sy,214*sx,126*sy);
  }
  globalThis.PavimentoUrbano={
    vielaSul,
    caminhoTemplo,
    paramento,
    lote(ctx,c,src){return !!lotes[c.id]&&revestir(ctx,c,src,0,0,lotes[c.id]);},
    componente(ctx,c,src,u,v){
      return (c.tipo==='mureta'||c.tipo==='piso-canteiro')&&revestir(ctx,c,src,u,v);
    }
  };
})();
