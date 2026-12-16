// Vegetação e afloramentos de Vaalara. Duas amostras por unidade do mapa.
(()=>{
  'use strict';
  const sx=1536/1250,sy=1024/833;
  const tipos=new Set(['arvore','arbusto','flores','folhagem-baixa','tronco','toco','rocha']);
  const frutos=new Set(['arvore-urbana-18','arvore-urbana-21','arvore-urbana-23']);
  const cache=new WeakMap();
  const paleta=s=>s.split(' ').map(hex=>parseInt(hex,16));
  const folhas=[
    paleta('162519 1e3618 314d17 48661c 628526 87a634 b6c755'),
    paleta('11251c 18361e 264823 376627 578431 80a83e b1c556'),
    paleta('311e1a 51291a 713a1b 99501b c87022 e79930 ffd060'),
    paleta('182836 243b49 385567 536e79 77979c b5cace f0f6e8')
  ];
  const agulhas=paleta('0d2021 143129 20452e 305c32 49793a 729444 abc557');
  const casca=paleta('271915 422617 63391d 845025 ad7335 da9e51 edc276');
  const pedra=paleta('262329 383438 484346 5f5752 786f61 9b9079 cbc0a4');
  const petalas=[paleta('752e33 d45345 ff9784'),paleta('463654 8165a5 c2a7f4'),
    paleta('887857 d6c6a8 fff8e6'),paleta('93512a e99924 ffda58')];
  function pintar(p,estacao){
    const w=p.w*2,h=p.h*2,cx=p.w;
    const tela=document.createElement('canvas');tela.width=w;tela.height=h;
    const g=tela.getContext('2d'),imagem=g.createImageData(w,h),dados=imagem.data;
    let s=11;
    for(const c of p.id)s=(Math.imul(s,31)+c.charCodeAt(0))>>>0;
    function r(n){s=(Math.imul(s,1664525)+1013904223)>>>0;return Math.floor(s*n/4294967296);}
    function ponto(x,y,c){
      x=Math.round(x);y=Math.round(y);
      if(x<0||x>=w||y<0||y>=h)return;
      const i=(w*y+x)*4;
      dados[i]=c>>16;dados[i+1]=(c>>8)&255;dados[i+2]=c&255;dados[i+3]=255;
    }
    function risco(x,y,u,v,c,l=1){
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))));
      for(let i=0;i<=n;i++)for(let j=0;j<l;j++)ponto(x+(u-x)*i/n+j,y+(v-y)*i/n,c);
    }
    function disco(x,y,a,b,c){
      for(let j=-b;j<=b;j++){
        const d=Math.round(a*Math.sqrt(1-(j/b)**2));
        risco(x-d,y+j,x+d,y+j,c);
      }
    }
    const pinheiro=p.tipo==='arvore'&&(p.h>p.w*1.63||p.id==='arvore-urbana-16');
    const verde=pinheiro&&estacao!==3?agulhas:folhas[estacao<2?r(2):estacao];
    const tom=k=>verde[Math.min(6,Math.max(0,Math.floor(k)))];
    function ramo(x,y,u,v,d){
      for(let i=0;i<d;i++)risco(x+i-d/2,y,u+i-d/2,v,casca[i===0||i===d-1?0:i<d*.4?4:i<d*.65?3:1]);
    }
    function raiz(d,topo){
      for(const lado of [-1,1])for(let i=1;i<=2;i++)
        ramo(cx,h-d,cx+lado*d*i*.57,h-2-r(4),Math.ceil(d*.4));
      ramo(cx,h-3,cx,topo,d);
      for(let j=0;j<d;j++){
        const x=cx-d*.4+r(Math.ceil(d*.8)),y=h-4-r(Math.max(1,h-topo-4));
        risco(x,y,x+r(3)-1,y-3-r(5),casca[r(3)+1]);
      }
    }
    // Cada ramo tem uma face iluminada, sombra interna e folhas avulsas na borda.
    function tufo(x,y,a,b,luz){
      disco(x,y,a,b,tom(luz-2));
      const n=Math.ceil(a*b*.42);
      for(let i=0;i<n;i++){
        const u=r(2*a+1)-a,v=r(2*b+1)-b;
        if((u/a)**2+(v/b)**2>1)continue;
        const cor=luz-u/a*.75-v/b*1.4+r(3)-1;
        const px=x+u,py=y+v;
        risco(px-1,py+1,px+1,py,tom(cor-1),2);
        risco(px-1,py,px,py-1,tom(cor),2);
        if(!r(3))ponto(px,py-1,tom(cor+1));
      }
    }
    function copa(altura){
      const a=Math.max(2,Math.floor(w*.48)),b=Math.max(2,Math.floor(altura*.48));
      disco(cx,b+1,Math.round(a*.81),Math.round(b*.83),verde[0]);
      const raio=Math.max(3,Math.round(Math.min(a,b)*.36));
      const linhas=Math.max(1,Math.ceil(2*(b-raio)/raio));
      for(let j=0;j<=linhas;j++){
        const y=Math.round((b-raio)*(1-j*2/linhas));
        const limite=Math.floor((a-raio)*Math.sqrt(1-(y/(b-raio*.8))**2));
        const n=Math.max(1,Math.round(2*limite/(raio*1.43)));
        for(let i=0;i<=n;i++){
          const x=Math.round(limite*(2*i/n-1));
          const d=Math.max(1,Math.floor(raio*.22));
          tufo(cx+x+r(2*d)-d,b+y+1+r(2*d)-d,raio-r(d),raio-r(d),3.6-x/a*.59-y/b*1.5);
        }
      }
      if(estacao<2&&(frutos.has(p.id)||p.id.includes('groselha'))){
        const tamanho=p.tipo==='arvore'?4:2;
        for(let i=0;i<11;i++){
          const x=cx+(i%4-1.5)*a*.43+r(5),y=b+(Math.floor(i/4)-1)*b*.58+r(8);
          disco(x,y,tamanho,tamanho,0x541f1a);disco(x,y-1,tamanho-1,tamanho-1,0xc5331c);
          ponto(x-1,y-2,0xffcb69);risco(x,y-tamanho,x+1,y-tamanho-2,casca[0]);
        }
      }
    }
    function abeto(){
      raiz(Math.max(4,Math.floor(w*.12)),Math.floor(h*.38));
      const n=Math.max(4,Math.round(h/21));
      for(let j=n;j>0;j--){
        const y=h*.78*(j-1)/n,a=Math.round((cx-2)*Math.pow(j/n,.78)),b=Math.round(h*.27);
        for(let i=-a;i<=a;i++){
          const d=Math.abs(i)/a;
          const fim=b*(.65+d*.28)+Math.sin(i*.59)*3+r(3);
          for(let k=Math.round(b*d*.68);k<=fim;k++){
            const l=4.9-k/b*3.9-i/a*.76+Math.sin(i*.53+k*.39)*.72+r(2);
            ponto(cx+i,y+k,tom(k>fim-2?0:l));
          }
        }
        for(let i=0;i<2*a;i++){
          const u=r(2*a)-a,v=Math.round(b*(.7*Math.abs(u)/a+.07))+r(4);
          risco(cx+u,y+v,cx+u+Math.sign(u)*2,y+v+3,tom(4+r(3)-u/a),2);
        }
      }
    }
    function jardim(){
      const cor=petalas[p.id.includes('margarida')?2:r(4)];
      const n=Math.max(2,Math.round(w/5));
      for(let i=0;i<n;i++){
        const x=(i+.5)*w/n,y=h-2-r(Math.floor(h*.28)),d=r(7)-3;
        if(p.tipo==='folhagem-baixa'&&p.x+x/2>710&&p.x+x/2<744&&p.y>650&&p.y<680)continue;
        const topo=Math.max(2,y-h*.42-r(Math.floor(h*.31)));
        risco(x,y,x+d,topo,verde[1],2);
        for(const lado of [-1,1]){
          const u=x+lado*(2+r(4)),v=y-h*.24-r(4);
          risco(x,y,u,v,verde[2],3);risco(x,y-2,u,v,verde[4+r(2)],2);
        }
        if(p.tipo==='flores'&&i%2===0&&estacao!==3){
          disco(x+d,topo,3,2,cor[0]);disco(x+d,topo-1,2,2,cor[1]);
          risco(x+d-1,topo-2,x+d+1,topo-2,cor[2]);ponto(x+d,topo-1,0xffdc69);
        }
      }
    }
    function rochedo(){
      const fendas=[.22+r(17)/100,.58+r(20)/100];
      const pico=.25+r(51)/100,corte=.12+r(18)/100,altura=.6+r(40)/100;
      for(let i=0;i<w;i++){
        const u=i/w,l=Math.abs(u-.49);
        const declive=u<pico?1-u/pico:(u-pico)/(1-pico);
        const base=h*(.99-l*.16)-r(2);
        const topo=Math.min(base-2,h*(1-altura+altura*(declive*corte+Math.max(0,declive-.6)*1.12))+.9*Math.sin(i*.21)+r(2));
        for(let j=Math.floor(topo);j<base;j++){
          const v=(j-topo)/(base-topo),k=u+v*.15+.025*Math.sin(j*.15);
          const veio=fendas.some(q=>Math.abs(q-k)<.012&&v>.17);
          const face=k<fendas[0]?4:k<fendas[1]?3:2;
          const luz=v<.19+.07*Math.sin(i*.09);
          const cor=j<topo+1||j>base-2||veio?0:luz?5:face-(v>.72?1:0);
          const musgo=v<.16+.08*Math.sin(i*.34)&&Math.sin(i*.13+pico*18)+Math.cos(j*.29)>.6;
          ponto(i,j,musgo?tom(4-v*12+r(2)):pedra[cor+(cor&&!r(22)?1:0)]);
        }
      }
      for(let i=0;i<3;i++)tufo(r(w-8)+4,h-5,4,3,2.2);
    }
    if(p.tipo==='rocha')rochedo();
    else if(p.tipo==='arvore'){
      if(pinheiro)abeto();
      else{
        const d=Math.max(5,Math.round(w*.14));
        raiz(d,h*.36);
        for(const lado of [-1,1])ramo(cx,h*.82,cx+lado*w*.28,h*.55,Math.ceil(d*.58));
        copa(h*.78);
      }
    }else if(p.tipo==='arbusto')copa(h);
    else if(p.tipo==='toco'||p.tipo==='tronco'){
      const tronco=p.tipo==='tronco',x=tronco?w*.77:cx,y=tronco?h*.59:h*.23;
      if(tronco)for(let j=0;j<h*.65;j++)risco(w*.19,h*.1+j,x,y-h*.32+j,casca[j<2||j>h*.58?0:1+r(4)]);
      else raiz(Math.round(w*.59),y);
      for(let j=0;j<5;j++)disco(x,y,(tronco?w*.18:w*.31)*(1-j*.2),Math.max(1,Math.round(h*(tronco?.34:.21)*(1-j*.2))),casca[[0,5,3,6,3][j]]);
    }else jardim();
    g.putImageData(imagem,0,0);return tela;
  }
  function aplicar(actor,t,s,cam){
    const p=actor.componente;
    if(!tipos.has(p.tipo))return false;
    const estacao=globalThis.AtmosferaRural?.season(s?.day||1)||0;
    let item=cache.get(p);
    if(!item||item.estacao!==estacao||item.tela.width!==p.w*2||item.tela.height!==p.h*2){
      item={estacao,tela:pintar(p,estacao)};cache.set(p,item);
    }
    const {tela}=item;
    const desenhar=ctx=>ctx.drawImage(tela,p.x*sx,p.y*sy,p.w*sx,p.h*sy);
    const faixa=(ctx,y,h)=>ctx.drawImage(tela,0,2*(y/sy-p.y),tela.width,2*h/sy,p.x*sx,y,p.w*sx,h);
    actor.texture=tela;actor.faixa=faixa;
    actor.draw=ctx=>{
      const suavizar=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false;
      if(!globalThis.VentoCidade?.desenhar(ctx,p,desenhar,t,sx,sy,faixa,cam?.origin||cam,tela))desenhar(ctx);
      ctx.imageSmoothingEnabled=suavizar;
    };
    return true;
  }
  globalThis.MataCidade={aplicar};
})();
