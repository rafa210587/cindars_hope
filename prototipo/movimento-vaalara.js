// Complementos exclusivos da oficina. Todas as âncoras estão na escala de cada mapa.
(() => {
  const tau=Math.PI*2;
  const labels={wind:'Brisa nas copas',jets:'Jatos e respingos',flow:'Corrente e reflexos'};
  const views={pomar:['wind','jets'],lago:['flow'],rio:['wind','flow'],praca:['jets'],
    cais:['flow'],horta:['wind'],cidade:['wind'],renko:['wind'],feira:['wind'],
    portao:['wind'],curral:['wind'],oficinas:['wind']};
  function controls(id){return (views[id]||[]).map(k=>({name:labels[k]}));}
  const enabled=(id,key)=>views[id]?.includes(key);

  // Interpolar as poses do jogo e manter as junções contínuas até o tronco fixo.
  function crown(g,p,draw,t,sx,sy){
    const profile=VentoCidade.perfis.arvore,step=profile.passo;
    const phase=t*.88+p.x*.003;
    const k=Math.floor(phase/step),f=phase/step-k;
    const gust=1.15+.36*Math.sin(t*1.52-p.x*.017)+.22*Math.cos(t*.84+p.y*.03);
    function offset(y){
      const sample=i=>VentoCidade.deslocamento(p,(k+i+.5)*step,y);
      const a=sample(-1),b=sample(0),c=sample(1),d=sample(2);
      return sx*gust*(b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a))));
    }
    const ys=[p.y,p.pe-(p.pe-p.y)*profile.junta,p.pe-(p.pe-p.y)*profile.apoio,p.y+p.h];
    const dx=[offset(ys[0]),offset(ys[1]),0,0];
    const m=g.getTransform();
    const cuts=ys.map(v=>(Math.round(v*sy*m.d+m.f)-m.f)/m.d);
    for(let i=0;i<3;i++){
      const y=cuts[i],h=cuts[i+1]-y;
      if(h<=0)continue;
      const shear=(dx[i+1]-dx[i])/h;
      g.save();g.imageSmoothingEnabled=true;
      g.transform(1,0,shear,1,dx[i]-shear*y,0);
      g.beginPath();g.rect(p.x*sx,y,p.w*sx,h);g.clip();draw(g);g.restore();
    }
    // As folhas soltas terminam ainda dentro da altura da copa.
    const q=((t+p.x*.73+p.y*.52)%8)/2.1;
    if(q<1&&p.h>30){
      g.save();g.scale(sx,sy);g.globalAlpha=.78*Math.sin(q*Math.PI);
      const x=p.x+p.w*(.34+q*.35)+Math.sin(q*10)*3,y=p.y+p.h*(.25+.46*q);
      g.translate(x,y);g.rotate(q*7);g.fillStyle='#506921';g.fillRect(-1,-.5,3,1.5);
      g.fillStyle='#d8b858';g.fillRect(0,-.6,1.5,.7);g.restore();
    }
    return true;
  }
  function ring(g,x,y,r,f,alpha){
    g.save();g.globalAlpha=alpha*Math.sin(f*Math.PI);
    g.strokeStyle='#b6f6fa';g.lineWidth=.72;
    g.beginPath();g.ellipse(x,y,1+r*f,.5+r*f*.31,0,.24,2.86);g.stroke();
    g.beginPath();g.ellipse(x,y,1+r*f,.5+r*f*.31,0,3.64,5.65);g.stroke();g.restore();
  }
  function splash(g,x,y,t,size){
    for(let i=0;i<8;i++){
      const f=(t*1.65+i*.377)%1,s=i%2?1:-1;
      g.fillStyle='rgba(210,255,255,'+(.9*(1-f*f))+')';
      g.fillRect(Math.round(x+s*f*size*(.65+i*.09)),Math.round(y-4*f*(1-f)*(2+i%4)),1,1);
    }
    for(let j=0;j<2;j++)ring(g,x,y+1,size,(t*.97+j*.5)%1,.68);
  }
  function jets(g,t,city){
    const streams=city?[[634,329,345,4],[623,335,343,2],[645,335,343,2]]:
      [[251,349,404,4],[232,380,410,2],[269,380,410,2]];
    for(const [x,top,base,w] of streams){
      const h=base-top;
      for(let j=0;j<h;j++){
        const u=j/h,v=Math.sin(j*.62-t*11+x),a=.26+.28*(1+v);
        g.fillStyle='rgba(207,255,255,'+a+')';
        g.fillRect(x-.5+.56*Math.sin(t*4+u*5+x),top+j,w*.44,1);
        if(v>.68){
          g.fillStyle='#69d8e8ab';g.fillRect(x-w*.65,top+j,1,1.5);
        }
      }
      splash(g,x,base,t+x,w+2.7);
    }
  }
  function flow(g,t,city){
    // Áreas de água livre entre as margens, longe das tábuas e dos barcos.
    const pools=city?[[76,528,37,24],[75,575,48,23],[66,621,34,12],[260,653,14,19]]:
      [[1168,616,69,17],[1148,679,36,33],[1245,671,50,42],[1180,732,67,19],[1055,611,13,13]];
    for(const [x,y,w,h] of pools){
      for(let i=0;i<Math.ceil(w*.53);i++){
        const f=(t*(.28+i%3*.06)+i*.317)%1;
        const dx=Math.sin(i*47+x)*.86,dy=Math.cos(i*39+y)*Math.sqrt(1-dx*dx);
        const X=x+dx*w+(city?2:7)*(f-.5),Y=y+dy*h+(city?7:2)*(f-.5);
        g.fillStyle='rgba(144,234,248,'+(.39*Math.sin(Math.PI*f))+')';
        g.fillRect(Math.round(X),Math.round(Y),1+Math.round(5*Math.sin(Math.PI*f)),.8);
        if(i%4===0)g.fillRect(Math.round(X)-2,Math.round(Y)+1.5,2,.7);
        if(i%9===0)ring(g,X,Y,6,f,.4);
      }
    }
    const [x,y]=city?[75,478]:[1266,569];
    for(let j=-1;j<=1;j++)splash(g,x+j*7,y+1,t+j*.18+1,6);
    if(city){
      splash(g,270,594,t,7);
      // Folhas independentes no trecho de água exposto sob a antiga copa.
      for(const [u,v,r] of [[60,512,5],[64,517,4],[68,534,7],[73,538,5],[62,540,4]]){
        g.save();g.translate(u+.65*Math.sin(t*1.4+u),v+.42*Math.sin(t*2+v));
        g.scale(1,.61);g.rotate(.15*Math.sin(t+v));
        const leaf=g.createRadialGradient(-r*.36,-r*.52,.1,0,0,r);
        leaf.addColorStop(0,'#9dac34');leaf.addColorStop(.62,'#69791b');leaf.addColorStop(1,'#344916');
        for(const [y,color] of [[2,'#073842'],[0,'#374b16'],[-1,leaf]]){
          g.beginPath();g.moveTo(0,y);g.arc(0,y,r,.8,6.65);g.closePath();g.fillStyle=color;g.fill();
        }
        g.fillStyle='#c6c05c';g.fillRect(-r*.58,-r*.8,r*.56,.8);
        g.fillStyle='#243f1677';g.fillRect(-r*.77,-1,r*.53,.75);
        g.restore();
      }
    }else for(const px of [970,1000,1029])ring(g,px,702,7,(t*.62+px*.19)%1,.56);
  }
  globalThis.MovimentoVaalara={controls,enabled,labels,crown,flow,jets};
})();
