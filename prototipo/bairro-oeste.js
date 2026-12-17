// Apoios no plano da pintura (1250 × 833). A folha de cada porta continua
// independente da fachada, inclusive durante a entrada dos moradores.
(()=>{
  'use strict';
  const sx=1536/1250,sy=1024/833;
  function camada(x,y,w,h,pintar){
    let tela;
    return ctx=>{
      if(!tela){
        tela=document.createElement('canvas');
        tela.width=w*3;tela.height=h*3;
        const g=tela.getContext('2d');
        g.scale(3,3);g.translate(-x,-y);
        pintar(g);
      }
      ctx.drawImage(tela,x*sx,y*sy,w*sx,h*sy);
    };
  }
  function risco(g,c,d,x,y,u,v){
    g.strokeStyle=c;g.lineWidth=d;
    g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
  }
  function sombra(g,x,y,w,h){
    g.save();g.translate(x,y);g.scale(w,h);
    const tinta=g.createRadialGradient(0,0,0,0,0,1);
    tinta.addColorStop(0,'#190f08dc');tinta.addColorStop(.68,'#20190794');tinta.addColorStop(1,'#20190700');
    g.fillStyle=tinta;g.fillRect(-1,-1,2,2);g.restore();
  }
  function pedra(g,x,y,w,h,i){
    g.fillStyle='#30261f';g.fillRect(x,y,w,h);
    g.fillStyle=['#816852','#68584a','#8b735b'][i%3];g.fillRect(x+.4,y+.4,w-.85,h-1.1);
    g.fillStyle='#c9aa7d';g.fillRect(x+.6,y+.3,w-1.4,.65);
    g.fillStyle='#ded1ac88';g.fillRect(x+.65,y+1,.55,h-1.9);
    g.fillStyle='#392b2255';g.fillRect(x+w*.55,y+1.3,w*.21,.55);
  }
  function mato(g,x,y,flor){
    sombra(g,x,y,5,2);
    for(let i=0;i<15;i++){
      const u=x+Math.sin(i*5+x)*3.6,v=y-1-i*.39+Math.cos(i*2.4);
      g.fillStyle=['#182413','#2a461e','#447027','#758c30','#9aa644'][Math.floor(i/3)];
      g.fillRect(u-1,v,2,1.7);
      if(flor&&i%5===4){
        g.fillStyle='#442317';g.fillRect(u-.75,v-1,2,2);
        g.fillStyle=flor;g.fillRect(u-.5,v-1.3,1.65,1.65);
        g.fillStyle='#fff5aa';g.fillRect(u-.3,v-1.3,.75,.75);
      }
    }
  }
  function casa(pip,x,y){
    const fundo=camada(x-57,y-18,114,36,g=>{
      sombra(g,x-2,y-3,51,12);
      sombra(g,x,y,35,5);
      for(let i=0;i<3;i++){
        const v=y+6+i*3;
        for(let j=0;j<3;j++){
          g.fillStyle=i===2?'#bca16955':'#bda78099';
          g.fillRect(x-8+j*5.5+(i%2)*2,v,4.9,2.5);
        }
      }
    });
    const frente=camada(x-55,y-87,110,105,g=>{
      for(const lado of [-1,1]){
        const inicio=x+(lado<0?-36:12);
        for(let i=0;i<4;i++){
          pedra(g,inicio+i*6,y-3,6.1,4,i);
          pedra(g,inicio+i*6,y-4,6.1,2.2,i+2);
        }
        for(const d of [15,21,32,37]){
          mato(g,x+lado*d,y+1+Math.sin(d),d===32?null:pip?'#ec942d':'#f8e8cf');
        }
      }
      sombra(g,x,y+4,15,3);
      for(let i=1;i>=0;i--){
        const w=18+3*i;
        pedra(g,x-w/2,y+1+i*2.5,w,3.6,i);
        g.fillStyle='#d8bc90';g.fillRect(x-w/2+1,y+1.4+i*2.5,w-2,1.15);
      }
    });
    return (ctx,draw)=>{fundo(ctx);draw(ctx);frente(ctx);};
  }
  const pip=casa(true,471.5,567),tovin=casa(false,575.5,572);
  function bairro(ctx,p,draw){
    (p.id==='predio-pip'?pip:tovin)(ctx,draw);
  }
  const jardins=camada(396,493,251,112,g=>{

    for(const [x,y] of [[523,577],[528,578],[533,576],[537,577],[621,575],[622,579],
      [618,584],[615,589],[610,590],[429,574],[424,572],[419,568]]){
      mato(g,x,y,x%3===0?'#c099d9':null);
    }
  });
  function pilar(g,x,y,h){
    sombra(g,x,y,9,3);
    for(let j=0;j<h;j++){
      const v=y-4*(j+1);
      pedra(g,x-4,v,8,4.5,j);
      g.fillStyle='#32252766';g.fillRect(x-4,v,2.4,4.4);
    }
    const v=y-h*4-2;
    pedra(g,x-5,v,10,4,2);
    g.fillStyle='#c7b79b';g.fillRect(x-4,v-1,8,2);
    g.fillStyle='#ebd9b4';g.fillRect(x-4,v-1,6,.65);
  }
  function fiada(g,x,y,u,v,n){
    g.save();g.transform(1,(v-y)/(u-x),0,1,x,y);
    const passo=(u-x)/n;
    for(let j=0;j<n;j++){
      pedra(g,j*passo,0,passo,5,j);
      pedra(g,j*passo,4.5,passo,5,j+1);
      pedra(g,j*passo,-2,passo,4,2);
    }
    g.restore();
  }
  const cais=camada(321,545,65,63,g=>{
    fiada(g,329,560,347,567,3);
    fiada(g,347,567,374,587,4);
    pilar(g,329,574,4);pilar(g,347,585,6);pilar(g,374,600,4);
    const madeira=globalThis.MuralhasCidade;
    if(madeira){
      g.save();g.scale(.5,.5);
      const sobre=base=>(c,x,y,w,h)=>{
        const pe=base??(x<694?1118+(x-658)*13/36:1131+(x-694)*40/54);
        g.fillStyle=c;g.fillRect(x,pe+(y-pe)*.67,w,h*.67);
      };
      madeira.paliçada(sobre(),658,1118,694,1131,3);
      madeira.paliçada(sobre(),694,1131,748,1171,6);
      for(const [x,y] of [[658,1118],[694,1121],[748,1167]])madeira.poste(sobre(y),x,y);
      g.restore();
    }
    for(const [x,y] of [[331,574],[334,578],[340,579],[350,588],[354,589],[363,597]])mato(g,x,y);
  });
  bairro.porto=cais;
  const margem=camada(340,587,50,92,g=>{
    // O capeamento acompanha a curva da margem. A face cai para a água.
    for(let i=0;i<13;i++){
      const x=375-Math.max(0,i-4)*1.5,y=597+i*5;
      sombra(g,x,y+2,10,6);
      for(let j=0;j<3;j++){
        pedra(g,x-8+j,y+3-j*2,9,6,i+j);
        g.fillStyle='#2b261e66';
        g.fillRect(x-8+j,y+3-j*2,9,6);
      }
      pedra(g,x-4,y-2,8,5.4,i);
      if(i%3===1)mato(g,x-7,y+5);
    }
    pilar(g,361,660,4);
    mato(g,358,663);mato(g,365,661);mato(g,361,665);
  });
  const horta=camada(440,602,115,76,g=>{
    // Contorno quebrado de pedras baixas no pé das fileiras de girassóis.
    const borda=[[454,639],[477,618],[508,618],[528,622],[540,630],[538,653],[523,662],[472,662],[454,639]];
    for(let i=1;i<borda.length;i++){
      const [x,y]=borda[i-1],[u,v]=borda[i],d=Math.hypot(u-x,v-y),n=Math.round(d/6);
      g.save();g.translate(x,y);g.rotate(Math.atan2(v-y,u-x));
      for(let j=0;j<n;j++){
        const a=j*d/n;
        sombra(g,a+3,0,7,4);
        pedra(g,a,-1.5+.38*Math.sin(i+j),d/n+.2,3.2,i+j);
      }
      g.restore();
    }
    for(const [x,y] of [[455,643],[460,648],[468,663],[487,664],[521,664],[539,655],[542,644],[541,632],[469,623]]){
      mato(g,x,y,null);
    }
  });
  bairro.piso=ctx=>{jardins(ctx);horta(ctx);margem(ctx);};
  // A trilha dobra junto ao barranco. O último trecho entra sob o tabuado.
  bairro.passarela=camada(145,433,135,124,g=>{
    const curva=()=>{
      g.beginPath();g.moveTo(252,452);
      g.bezierCurveTo(230,456,200,470,181,483);
      g.bezierCurveTo(168,492,184,506,191,546);
    };
    const faixa=(c,w)=>{
      curva();g.strokeStyle=c;g.lineWidth=w;g.stroke();
    };
    g.save();
    g.beginPath();g.moveTo(145,433);g.lineTo(280,433);g.lineTo(280,507);
    g.lineTo(145,558);g.clip();
    g.lineCap='round';
    faixa('#3a381e55',23);faixa('#887439',20);faixa('#b48c4c',18);
    faixa('#cba65f',15);faixa('#d5b26e',11);
    // Desgaste e cascalho seguem a normal da trilha, inclusive no cotovelo.
    let estado=719;
    const rand=()=>((estado=Math.imul(1664525,estado)+1013904223>>>0)/4294967296);
    function trecho(a,b,c,d){
      for(let i=0;i<480;i++){
        const t=rand(),s=1-t;
        const ponto=k=>s*s*s*a[k]+3*s*s*t*b[k]+3*s*t*t*c[k]+t*t*t*d[k];
        const tangente=k=>s*s*(b[k]-a[k])+2*s*t*(c[k]-b[k])+t*t*(d[k]-c[k]);
        const ang=Math.atan2(tangente(1),tangente(0)),v=(rand()-.5)*22;
        const x=ponto(0)-Math.sin(ang)*v,y=ponto(1)+Math.cos(ang)*v;
        g.fillStyle=Math.abs(v)>8?(rand()<.5?'#67742d':'#a39a44'):rand()<.5?'#fbe29e66':'#89592755';
        g.fillRect(Math.round(x*2)/2,Math.round(y*2)/2,.5+rand()*1.6,.5+rand()*.7);
      }
    }
    trecho([252,452],[230,456],[200,470],[181,483]);
    trecho([181,483],[168,492],[184,506],[191,546]);
    // Contenção úmida entre a trilha e o lago.
    const bord=[[158,484],[165,480],[170,482],[166,493],[170,508],[176,526],[179,548],[167,550],[163,537],[160,514],[155,500]];
    g.beginPath();for(const p of bord)g.lineTo(...p);g.closePath();g.fillStyle='#343c30';g.fill();
    for(let i=0;i<13;i++){
      const y=486+i*5,x=163+Math.max(0,i-2)*1.55;
      sombra(g,x-5,y+4,7,2);
      pedra(g,x-6,y,8,6,i);pedra(g,x-3,y-2,7,6,i+1);
      g.fillStyle='#5b6c33';g.fillRect(x-4,y-1,4,1.5);
      if(i%3===0)mato(g,x-2,y,null);
      if(i%2)risco(g,'#68bdad99',.6,x-10,y+5,x-4,y+5);
    }
    g.restore();
    // Degraus maciços. O último cobre a junta entre o talude e a madeira.
    g.save();g.translate(185,519);g.transform(1,-.34,.23,1,0,0);
    const faixaMadeira=(cor,x,y,w,h)=>{g.fillStyle=cor;g.fillRect(x,y,w,h);};
    faixaMadeira('#29181188',-12,1,24,27);
    for(let j=0;j<5;j++){
      const y=j*5;
      faixaMadeira('#452515',-11,y,22,5.5);
      faixaMadeira('#82502a',-10,y+3,20,1.5);
      faixaMadeira(j%2?'#b87535':'#c38841',-10,y,20,3);
      faixaMadeira('#f0bd71',-10,y+2.3,20,.7);
      faixaMadeira('#814620',-7+j*2,y+1,4,.45);
      for(const x of [-8,8])faixaMadeira('#41291b',x,y+1,.8,.8);
    }
    for(const x of [-12,10]){
      faixaMadeira('#422410',x,-1,2.5,26);
      faixaMadeira('#c18138',x+.4,-1,1.4,25);
      faixaMadeira('#efb95f',x+.4,0,.5,24);
    }
    g.restore();
    // Corrimão do lado da água, livre do centro de passagem.
    risco(g,'#432717',3,173,514,179,538);
    risco(g,'#c38243',1.6,173,514,179,538);
    risco(g,'#f0ba69',.55,172.5,514,178.5,538);
    for(const [x,y] of [[173,523],[179,547]]){
      faixaMadeira('#372015',x-2,y-11,4,12);
      faixaMadeira('#995731',x-1.5,y-10,3,10);
      faixaMadeira('#df9e50',x-1.5,y-10,.8,10);
      faixaMadeira('#efc980',x-1.5,y-10.5,3,1.4);
      faixaMadeira('#423229',x-2,y-7,4,1.5);
    }
  });
  // Limite visível da madeira na água. Os postes do fundo terminam no piso.
  const linhaDagua=new Map([[132,594],[149,603],[168,613],[188,627],
    [207,639],[225,650],[241,641],[257,632]]);
  const estacas=camada(126,525,139,131,g=>{
    // Mesmo centro, largura e topo dos apoios usados pelo recorte de pessoas.
    for(const [x,y] of EnderecosCidade.fishBridge.postes){
      const base=y>=569?linhaDagua.get(x)??y:y;
      g.fillStyle='#321d13';g.fillRect(x-2,y-7,4,base-y+7);
      g.fillStyle='#70502c';g.fillRect(x-1.5,y-7,2.6,base-y+6.5);
      g.fillStyle='#a47643';g.fillRect(x-1.4,y-7,.75,base-y+5);
      g.fillStyle='#371d11';g.fillRect(x-1.5,y-8,3,2.6);
      g.fillStyle='#dfad69';g.fillRect(x-1.35,y-7.7,2.7,1.55);
      g.fillStyle='#895024';g.fillRect(x-.7,y-7.1,1.4,.6);
      for(const v of [y-4.8,y-3.4]){
        g.fillStyle='#35261b';g.fillRect(x-2,v,4,1.4);
        g.fillStyle='#bc9b62';g.fillRect(x-2,v,3.4,.65);
      }
    }
  });
  const ruina=camada(92,125,181,85,g=>{
    // Deixar livres os trinta pixels centrais da escadaria. O motor usa as
    // próprias faixas da ruína para pôr as muretas na frente de quem sobe.
    fiada(g,145,143,197,165,7);
    fiada(g,233,165,263,144,5);
    fiada(g,96,179,136,181,5);
    // Soleira desgastada. As lajes se espaçam ao alcançar o caminho de terra.
    for(const [x,y,w,h] of [[199,193,11,4],[210,193,10,4],[220,193,10,4],
      [201,197,6,3],[208,197,8,4],[217,197,10,4],[206,201,6,3],[214,202,7,3],[221,201,4,2],[211,205,3,2]]){
      g.fillStyle='#60432b99';g.fillRect(x,y,w,h);
      g.fillStyle='#bc9866';g.fillRect(x+.5,y,w-1,h-1);
      g.fillStyle='#e5c893';g.fillRect(x+1,y,w-2,.5);
    }
    for(const x of [197,233]){
      mato(g,x,196,'#fbe1a6');
      mato(g,x+(x<215?3:-3),199,null);
    }
    // Quatro degraus rasos continuam no plano do piso, fora dos recortes.
    for(let i=0;i<4;i++){
      const y=168+i*6.5,corte=i%2?212:220;
      for(const [x,u] of [[201,corte],[corte,229]]){
        pedra(g,x,y,u-x,6.8,i);
        g.fillStyle=i%2?'#b59d78':'#ad9571';g.fillRect(x+.4,y+.6,u-x-.8,3.5);
        g.fillStyle='#ebce9c';g.fillRect(x+.7,y+3.3,u-x-1.4,.8);
        g.fillStyle='#826645';g.fillRect(x+2+i,y+2,1.5,.5);
      }
    }
    for(const [x,y,h] of [[145,160,4],[197,193,6],[233,193,6],[137,189,3],[100,190,3]]){
      pilar(g,x,y,h);
    }
    for(const [x,y] of [[149,159],[156,160],[181,172],[190,183],[192,193],[237,193],[238,177],[246,169],[255,165]]){
      mato(g,x,y,x%3?'#e1bc50':null);
    }
  });
  bairro.estacas=estacas;
  bairro.ruina=ruina;
  globalThis.BairroOeste=bairro;
})();
