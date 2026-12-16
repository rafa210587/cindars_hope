// Vegetação e afloramentos de Vaalara. Duas amostras por unidade do mapa.
(()=>{
  'use strict';
  const sx=1536/1250,sy=1024/833;
  const tipos=new Set(['arvore','arbusto','flores','folhagem-baixa','tronco','toco','rocha']);
  const frutos=new Set(['arvore-urbana-18','arvore-urbana-21','arvore-urbana-23']);
  const cache=new WeakMap();
  const paleta=s=>s.split(' ').map(hex=>parseInt(hex,16));
  const folhas=[
    paleta('122819 204326 337139 68a638 96ca4e c1e573 eff7ac'),
    paleta('071b19 073322 0d512b 217639 4c9a32 88bd39 c9dc5d'),
    paleta('311e1a 51291a 713a1b 99501b c87022 e79930 ffd060'),
    paleta('1e3346 335166 638498 99bace c9dfea e5f4f8 fffff9')
  ];
  const florada=paleta('3b2335 70374d a4516b cf7388 f69fa9 ffced1 fff3dd');
  const cobre=paleta('351920 542021 882827 b03e22 de6024 f79336 ffd175');
  const agulhas=paleta('08161b 062324 063531 0d513b 157443 41934a 87b653');
  const casca=paleta('271915 422617 63391d 845025 ad7335 da9e51 edc276');
  const pedra=paleta('211e22 322e32 443f41 5b5550 7d7464 9f947c d2be94');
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
    const pinheiro=p.tipo==='arvore'&&!frutos.has(p.id)&&(p.h>p.w*1.54||p.id==='arvore-urbana-16'||p.id.includes('pinheiro'));
    const variante=r(2);
    const florir=estacao===0&&(frutos.has(p.id)||p.tipo==='arvore'&&s%4===0);
    const verde=pinheiro&&estacao!==3?agulhas:florir?florada:estacao===2&&variante?cobre:folhas[estacao];
    const tom=k=>verde[Math.min(6,Math.max(0,Math.floor(k)))];
    const inclinacao=(r(9)-4)*.014;
    function ramo(x,y,u,v,d){
      const n=Math.max(1,Math.ceil(Math.hypot(u-x,v-y)));
      const desvio=(r(3)-1)*d*.32;
      for(let j=0;j<=n;j++){
        const t=j/n,k=Math.max(3,Math.round(d*(1-t*.5)));
        const a=x+(u-x)*t+desvio*Math.sin(t*Math.PI),b=y+(v-y)*t;
        for(let i=0;i<k;i++){
          const l=i/k;
          const veio=Math.floor(2.3*i+1.5*Math.sin(t*4+l*5))%6;
          const c=i===0||i===k-1?0:l<.44?(veio<2?3:4):l<.72?(veio<2?1:2):1;
          ponto(a+i-k/2,b,casca[c]);ponto(a+i-k/2,b-1,casca[c]);
        }
      }
    }
    function raiz(d,topo){
      const base=h-4;
      ramo(cx,base,cx+inclinacao*w,topo,d);
      for(const lado of [-1,1]){
        for(let i=1;i<=2;i++){
          const x=cx+lado*d*(.15+i*.25);
          ramo(cx+lado*d*.2,base-d*.78,x,base-3+r(5),Math.ceil(d*.52));
        }
        if(p.tipo!=='arvore')continue;
        for(let j=0;j<7;j++){
          const x=cx+lado*(d*.42+r(9)),y=h-2-r(4);
          risco(x,y,x+lado*2,y-2-r(4),tom(2+r(3)),2);
        }
      }
      ramo(cx-1,base-d*.5,cx+2,h-2,Math.ceil(d*.4));
    }
    // Os cachos se sobrepõem da base ao topo. Cada folha tem barriga,
    // sombra e reflexo na face voltada para cima e à esquerda.
    function tufo(x,y,a,b,luz){
      a=Math.max(2,Math.round(a));b=Math.max(2,Math.round(b));
      disco(x,y+1,a,b,verde[0]);
      const passo=a>=13?7:a>=7?5:3;
      for(let j=b-1;j>=-b;j-=passo-1){
        const delta=a*Math.sqrt(Math.max(0,1-(j/b)**2));
        for(let i=-delta+1+r(2);i<=delta;i+=passo){
          const px=x+i+r(2),py=y+j+r(2)-1;
          const luzFolha=luz-(i/a)*1.05-(j/b)*1.77-(i*i/a/a+j*j/b/b)*1.43+r(3)*.46;
          const ra=passo>3?Math.ceil(passo*.62)+r(2):2,rb=Math.ceil(passo*.55);
          disco(px,py+1,ra,rb,tom(luzFolha-2));
          disco(px-.5,py,ra-1,rb,tom(luzFolha-.5));
          risco(px-ra+1,py-1,px-1,py-rb+1,tom(luzFolha+.75),2);
          if(luzFolha>3.8)risco(px-1,py-rb,px,py-rb+1,tom(luzFolha+1.45),2);
        }
      }
    }
    function copa(altura){
      const a=Math.max(2,Math.floor(w*.46)),b=Math.max(2,Math.floor(altura*.47));
      disco(cx,b+1,Math.round(a*.81),Math.round(b*.83),verde[0]);
      const raio=Math.max(2,Math.min(a,b,Math.round(Math.min(a,b)*.32+r(3))));
      const linhas=Math.max(1,Math.ceil(2*(b-raio)/raio));
      for(let j=0;j<=linhas;j++){
        const y=Math.round((b-raio)*(1-j*2/linhas));
        const limite=Math.floor((a-raio)*Math.sqrt(1-(y/(b-raio*.8))**2));
        const n=Math.max(1,Math.round(2*limite/(raio*1.43)));
        for(let i=0;i<=n;i++){
          const x=Math.round(limite*(2*i/n-1));
          const d=Math.max(1,Math.floor(raio*.28));
          const u=cx+x+r(2*d)-d,v=b+y+3+r(2*d)-d;
          tufo(u,v,raio-r(d),raio-r(d),3.98-x/a*.64-y/b*.71+(r(3)-1)*.32);
        }
      }
      if(estacao===1&&(frutos.has(p.id)||p.id.includes('groselha'))){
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
      const n=Math.max(4,Math.round(h/27));
      for(let j=n;j>0;j--){
        const y=Math.round(h*.73*(j-1)/n),a=Math.round((cx-3)*Math.pow(j/n,.68));
        const b=Math.round(h/n*1.6),pontas=Math.max(2,Math.round(a/9));
        const centro=cx+Math.round(inclinacao*w*(1-j/n))+r(3)-1;
        for(let i=pontas;i>=0;i--)for(const lado of i?[-1,1]:[1]){
          const d=i/pontas,lateral=lado*a*d+r(5)-2;
          const altura=Math.round(b*(1-.16*d))+r(4);
          const largura=Math.round(a/pontas*.85)+r(3);
          const brilho=(j===1?1.08:.51)-.67*lado*d+r(3)*.28;
          for(let k=0;k<altura;k++){
            const f=k/altura,u=centro+lateral*Math.pow(f,1.16),v=y+k;
            const raio=Math.max(1,Math.ceil(largura*Math.min(1,f*2,(1-f)*3.2)));
            for(let m=-raio;m<=raio;m++){
              const vale=Math.abs(m/raio),sombra=vale>.89||f>.93;
              const reluz=4.57+brilho-f*1.68-vale*1.42-m/raio*.75;
              ponto(u+m,v,sombra?verde[0]:tom(reluz+(m===-2?.8:0)));
            }
            if(k%6===2&&f>.32&&f<.86){
              risco(u-raio+3,v,u-raio-1,v+4,tom(5+brilho-f),2);
              risco(u+raio-2,v,u+raio+1,v+4,tom(4+brilho-f),2);
            }
          }
        }
      }
    }
    function jardim(){
      const cor=petalas[p.id.includes('margarida')?2:r(4)];
      const n=Math.max(2,Math.round(w/5));
      for(let i=0;i<n;i++){
        const x=(i+.5)*w/n,y=h-2-r(Math.floor(h*.28)),d=r(7)-3;
        if(p.tipo==='folhagem-baixa'&&p.x+x/2>710&&p.x+x/2<744&&p.y>650&&p.y<680)continue;
        // As duas passagens do solar dividem o mesmo tufo de grama.
        if(p.id==='cerca-solar-folhagem-baixa-1'&&
          (Math.abs(p.x+x/2-704)<10||Math.abs(p.x+x/2-741)<11))continue;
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
      // Colunas prismáticas em dois planos. As quinas se encontram na
      // frente da mesa de pedra e os blocos perdem luz junto à terra.
      const n=Math.max(2,Math.round(w/27)),passo=w/n,alto=r(n);
      for(let plano=0;plano<2;plano++)for(let i=0;i<n-plano;i++){
        const a=Math.floor(passo*.55),b=Math.floor(a*.58);
        const x=Math.round(passo*(i+.5+plano*.5));
        const y=b+2+Math.floor(h*(plano?.19+r(26)/100:i===alto?0:r(19)/100));
        const base=h-b-2-(plano?0:Math.round(h*.13)),quina=r(7)-3;
        const tam=15+r(12),desgaste=r(18),fissura=r(7)-3;
        for(let j=-a;j<=a;j++){
          const t=Math.abs(j/a),frente=Math.round(b*(1-.58*t)),topo=-frente;
          for(let v=topo;v<=base+frente-y;v++){
            const d=v-frente,fenda=(d+desgaste)%tam;
            const musgo=v<frente-2&&Math.sin((x+j)*.41)+Math.cos((v+y)*.68)>1.3;
            const face=j<quina?3:2;
            const canto=a-Math.abs(j);
            const fissurado=(j+fissura+Math.floor(v*.37)+Math.round(Math.sin(v*.8)))%13===0;
            let luz=v<frente?(j+v*1.6>-b?5:4):face;
            if(v===topo||canto===0||v===base+frente-y)luz=0;
            else if(d<0&&v===topo+1||d===0)luz=6;
            else if(d>0){
              if(fenda===0||fenda===tam-1)luz=1;
              else if(fenda<3||Math.abs(j-quina)<2||j===-a+2)luz++;
              else if(fenda>tam-4||canto<3)luz--;
              else if(j+fenda*.52<quina&&fenda<tam*.72)luz++;
              if(v+y>base-7)luz--;
              if(fissurado&&fenda<8)luz--;
            }
            const bisel=canto<2&&(fenda===0||v<topo+3);
            if(!bisel)ponto(x+j,y+v,musgo?tom(3+r(2)):pedra[Math.max(0,luz)]);
          }
        }
        if(r(3))for(let j=0;j<4;j++){
          const u=x-2+r(a),v=y+Math.round(b*.6)+r(6);
          risco(u,v,u+1,v+4+r(8),verde[1],3);
          risco(u,v,u,v+3+r(5),verde[3],2);
          if(j===0)tufo(u,v,5,4,3.4);
        }
      }
      for(let i=0;i<4;i++)tufo(r(w-10)+5,h-6-r(8),5,4,3);
    }
    if(p.tipo==='rocha')rochedo();
    else if(p.tipo==='arvore'){
      if(pinheiro)abeto();
      else{
        const d=Math.max(5,Math.round(w*.16));
        raiz(d,h*.36);
        for(const lado of [-1,1])ramo(cx,h*.82,cx+lado*w*.28,h*.55,Math.ceil(d*.58));
        copa(h*.82);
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
