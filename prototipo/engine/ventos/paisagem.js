;(function () {
  'use strict';
  // Referência do terreno: estudio/cena.js e Oficios-do-Vale-editor.png.
  // Eixos (46,24),(-46,24), faces sudoeste/sudeste, sol à esquerda, pés em (0,0).
  // Alturas proporcionais a uma pessoa de 62 px. Todas as texturas são locais.
  const { sin, cos, floor, ceil, round, sqrt, PI } = Math;
  const tau = 2 * PI;
  const tintas = {
    correio: ['#235085','#42a6ba','#9ce0cf','#ffe3a3','#fff8d9','#a5d2c6','#5c9ea5','#32768b',
      '#348b75','#50ac79','#79c575','#b6d871','#ccef94','#255b52','#ddb373','#f8da95'],
    sal: ['#1d6dad','#63cacc','#b0f2d7','#ffebac','#fffce8','#c1e3de','#84bbca','#3e9ea6',
      '#43a39a','#79cabc','#9fdbbe','#d7e4af','#fff5d9','#31747e','#dfc99b','#fff0bf'],
    sineta: ['#573f76','#d66e69','#ffa764','#ffd199','#ffe6ad','#e39573','#b66564','#824959',
      '#926442','#bd853c','#dda742','#f6c55a','#ffea87','#78474a','#dfa067','#f6ca84'],
    bruma: ['#102343','#3d3d79','#7963a2','#c595b2','#f3e6cd','#837ba8','#514c86','#282e5e',
      '#314960','#446080','#567995','#78adae','#b9dcc7','#212846','#8e7a86','#c4a496'],
    aurora: ['#42528f','#ab7bad','#eeada2','#ffe299','#fff3cb','#dba9a3','#997599','#585a82',
      '#516878','#619184','#86ac84','#d0c476','#ffe29a','#384362','#c2966b','#f9cd8d']
  };
  const tema = m => Object.hasOwn(tintas, m?.tema ?? m?.id) ? m.tema ?? m.id : 'correio';
  let mundo;
  const configurar=d=>{mundo=d};
  const ambiente=m=>mundo?.ambientes[m?.id];
  const cores=m=>tintas[tema(m)].slice();
  const paletas=new WeakMap();
  function paleta(m){
    const cfg=ambiente(m);
    if(!cfg)return tintas[tema(m)];
    let a=paletas.get(cfg);
    if(!a||a.some((cor,i)=>cor!==cfg['tom'+i])){
      a=nomesCores.map((_,i)=>cfg['tom'+i]);
      paletas.set(cfg,a);
    }
    return a;
  }
  const nomesCores=tintas.correio;
  const estilo=o=>mundo?.pecas[o.id]||{};
  const estrutura=(o,d)=>d.forma&&d.forma!=='original'?d.forma:o.tipo;
  function tom(c,v){
    return '#'+[1,3,5].map(i=>Math.max(0,Math.min(255,parseInt(c.slice(i,i+2),16)+v)).toString(16).padStart(2,'0')).join('');
  }
  function atmosfera(ctx,m,t){
    const a=ambiente(m);
    if(!a)return;
    const w=ctx.canvas.width,h=ctx.canvas.height;
    usar(ctx,()=>{
      if(a.intensidade){g.globalAlpha=a.intensidade/100;ret(a.luz,0,0,w,h)}
      if(a.clima==='nevoa'){
        g.globalAlpha=.16;ret('#edf4ff',0,0,w,h);
        for(let i=0;i<6;i++)luzDifusa((i*323+t*20)%(w+320)-160,h*.6+sin(i*3)*h*.3,220,'#ddebff99');
      }
      const vento=t*a.vento/100;
      if(a.clima==='neve'||a.clima==='chuva'){
        const neve=a.clima==='neve';
        g.globalAlpha=.62;
        for(let i=0;i<160;i++){
          const x=(i*1531+vento*27+sin(i+t)*9+10)%w,y=(i*877+t*(neve?28:260)*(1+i%3*.2))%h;
          if(neve)ret('#ffffff',x,y,2+i%2,2+i%2);
          else linha('#b7e1ff',x,y,x-2,y-9);
        }
      }
      if(a.particula!=='nenhuma')for(let i=0;i<a.densidade;i++){
        const x=(i*751+vento*(13+i%5)+cos(i+t)*16+16)%w,y=(i*387+t*(12+i%9))%h;
        g.globalAlpha=.65+.3*sin(t+i);
        if(a.particula==='luzes'){luzDifusa(x,y,8,a.tinta+'bb');estrela(x,y,a.tinta,1)}
        else if(a.particula==='petalas')oval(a.tinta,x,y,2+sin(t+i),1);
        else ret(a.tinta,x,h-y,2,2);
      }
    });
  }
  const escuro = '#192c3d', roxo = '#353453', cobre = '#ae5c38', ouro = '#f4b644', luz = '#fff1b4';
  const alturas = { caixas:48, lampiao:82, moinho: 157, correio: 110, porto: 91, mercado: 76, arvore: 101, cristal: 48, fibra: 36, farol: 158 };
  const altura = o => {const d=estilo(o);return (alturas[estrutura(o,d)]||62)*(d.escala??100)/100};
  function pos(m, i) {
    const a = i % m.w, b = floor(i / m.w);
    if(m.frontal51&&m.planta53)return [a*m.planta53.passo,b*m.planta53.passo];
    if(frontal(m))return [a*64,b*52];
    return [(a - b) * 46, (a + b) * 24];
  }
  function sorte(seed) {
    let n = seed | 0;
    return () => ((n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296);
  }
  let g;
  const telas = new Map();
  function usar(ctx, fn) {
    const anterior = g;
    g = ctx;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    try { fn(); } finally { ctx.restore(); g = anterior; }
  }
  function em(x, y, k, fn) {
    g.save(); g.translate(round(x), round(y)); g.scale(k, k);
    fn(); g.restore();
  }
  function criar(w, h, fn) {
    const cv = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(w, h) : document.createElement('canvas');
    cv.width = w; cv.height = h;
    usar(cv.getContext('2d'), fn);
    return cv;
  }
  function estampa(id, w, h, x, y, fn) {
    if (!telas.has(id)){if(telas.size>=140)telas.delete(telas.keys().next().value);telas.set(id, criar(w,h,fn))}
    g.drawImage(telas.get(id), round(x), round(y));
  }
  function ret(c,x,y,w=1,h=1) {
    g.fillStyle = c; g.fillRect(round(x), round(y), round(w), round(h));
  }
  function linha(c,x,y,u,v,d=1) {
    const n = Math.max(1, round(Math.max(Math.abs(u-x), Math.abs(v-y))));
    g.fillStyle = c;
    for (let j=0; j<=n; j++) g.fillRect(round(x+(u-x)*j/n), round(y+(v-y)*j/n), d, d);
  }
  function oval(c,x,y,w,h) {
    g.fillStyle=c; h=Math.max(1,round(h));
    for(let j=-h;j<=h;j++){
      const r=round(w*sqrt(1-(j/(h+0.3))**2));
      g.fillRect(round(x)-r,round(y)+j,r*2+1,1);
    }
  }
  // Preenchimento por linhas de pixels para preservar as quinas sem filtro.
  function pol(c,...p) {
    let topo=Infinity,base=-Infinity;
    for(let i=1;i<p.length;i+=2){topo=Math.min(topo,p[i]);base=Math.max(base,p[i]);}
    g.fillStyle=c;
    const xs=[];
    for(let y=round(topo);y<=round(base);y++){
      xs.length=0;
      for(let j=0,k=p.length-2;j<p.length;k=j,j+=2){
        const a=p[j+1],b=p[k+1];
        if((a<=y&&b>y)||(b<=y&&a>y))xs.push(round(p[j]+(p[k]-p[j])*(y-a)/(b-a)));
      }
      xs.sort((a,b)=>a-b);
      for(let i=0;i<xs.length;i+=2)g.fillRect(xs[i],y,xs[i+1]-xs[i]+1,1);
    }
  }
  function estrela(x,y,c,k=2) {ret(c,x-k,y,k*2+1);ret(c,x,y-k,1,k*2+1);}
  function luzDifusa(x,y,r,cor) {
    const brilho=g.createRadialGradient(x,y,0,x,y,r);
    brilho.addColorStop(0,cor);brilho.addColorStop(1,cor.slice(0,7)+'00');
    ret(brilho,x-r,y-r,2*r,2*r);
  }

  function nuvem(a,n,k,x,y) {
    em(x,y,k,()=>estampa('n'+a.join('')+n,274,100,-137,-72,()=>{
      const r=sorte(507+n*67);
      const bolhas=Array.from({length:13},(_,i)=>{
        const w=10+r()*24, u=30+i*17;
        return [u,63-(1-Math.abs(u-137)/125)*r()*27,w,w*(.4+r()*.58)];
      });
      for(const [u,v,w,h] of bolhas)oval(a[5],u,v+6,w+1,h);
      oval(a[5],140,71,120,8);
      for(const [u,v,w,h] of bolhas)oval(a[3],u,v,w,h);
      for(const [u,v,w,h] of bolhas.slice().reverse()){
        oval(a[4],u-4,v-4,w*.83,h*.86);
        oval(a[3],u+4,v+4,w*.85,h*.68);
      }
      for(let i=0;i<28;i++)ret(i%3?a[5]:a[4],r()*220,65+r()*20,5+r()*43,1+r()*2);
    }));
  }
  function montanhas(a,c,n) {
    estampa('m'+a.join('')+n,760,274,0,0,()=>{
      const r=sorte(428+n*331);
      ret(c,0,205,760,69);
      for(let i=0;i<13;i++){
        const x=18+i*59,y=40+r()*130,w=48+r()*87,b=274;
        pol(c,x-w,b,x-w*.3,y+51,x-6,y+7,x,y,x+22,y+28,x+w,b);
        pol(a[n?6:5],x-w,b,x-w*.3,y+51,x-6,y+7,x,y,x-2,y+41,x+12,y+76,x-10,y+60);
        pol(a[3],x-w*.23,y+39,x-6,y+7,x,y,x+22,y+28,x+7,y+23,x+5,y+31,x-4,y+18,x-8,y+30);
        for(let j=0;j<7;j++){
          const u=x-r()*w*.52,v=y+70+r()*70;
          linha(c,u,v,u-7,v+17,2);
        }
      }
    });
  }
  function planador(x,y,k,c) {
    em(x,y,k,()=>{
      pol(escuro,-27,-5,0,-12,29,1,11,3,2,8,-10,0);
      pol(c,-24,-5,0,-11,-5,1);
      pol(luz,0,-11,25,0,10,1,-3,3);
      linha(c,1,-10,11,1,2);
      linha(escuro,-5,2,-2,10);linha(escuro,8,1,-2,10);
      ret(escuro,-4,8,7,3);ret(ouro,-4,7,5,2);
      linha('#e65f3d',-4,9,-17,6,2);
    });
  }
  function ceu(ctx,w,h,t,m) {
    usar(ctx,()=>{
      const cfg=ambiente(m),a=paleta(m),noite=!cfg||cfg.astro==='auto'?tema(m)==='bruma':cfg.astro==='noite';
      t*=(cfg?.vento??100)/100;
      const grad=g.createLinearGradient(0,0,0,h);
      grad.addColorStop(0,a[0]);grad.addColorStop(.5,a[1]);grad.addColorStop(.83,a[2]);grad.addColorStop(1,a[1]);
      ret(grad,0,0,w,h);
      const sx=w*(cfg?cfg.solX/100:.77),sy=h*(cfg?cfg.solY/100:tema(m)==='sineta'?.48:.23),r=sorte(121),unit=Math.max(.6, Math.min(w/900,h/590));
      if(noite || tema(m)==='aurora')for(let j=0;j<85;j++){
        g.globalAlpha=.36+.23*sin(j*31+t*2);
        estrela(r()*w,r()*h*.68,luz,j%11?0:2);
      }
      g.globalAlpha=1;
      if(cfg?.astro!=='nenhum'){
      luzDifusa(sx,sy,164*unit,noite?'#92dffb78':'#ffdb9399');
      oval(noite?'#def8e8':'#fff8cd',sx,sy,34*unit,34*unit);
      if(noite)oval(a[1],sx+12*unit,sy-6*unit,30*unit,31*unit);
      }
      for(let i=0;i<(cfg?.nuvens??10);i++){
        const u=(r()*(w+480)+t*(1+i%3))%(w+480)-240;
        g.globalAlpha=noite?.19:.42;
        nuvem(a,i%4,(.42+r()*.85)*unit,u,(.12+r()*.5)*h);
      }
      for(let i=0;i<(cfg?.serras??2);i++){
        g.globalAlpha=.53-i*.1;
        const k=(.8+.32*i)*unit;
        for(let x=-(t*(1+i*2)%(760*k));x<w;x+=760*k)
          em(x,h*(.42+i*.14),k,()=>{
            montanhas(a,a[6+i],i);
            ret(a[6+i],0,274,761,Math.max(0,h/k-274));
          });
      }
      g.globalAlpha=noite?.37:.76;
      const n=round((cfg?.nuvens??10)*.9);
      for(let j=0;j<n;j++){
        const u=(j*(w+600)/n+t*(6+j%4))%(w+600)-290;
        nuvem(a,j%4,unit*(1.2+j%3*.45),u,h*(.75+.24*sin(j*1.7)));
      }
      if(cfg?.fundo!=='nao'){
      g.globalAlpha=.85;
      planador((t*18+.16*w)%(w+100)-35,h*.25+sin(t*.7)*9,.74*unit,'#e77048');
      planador((t*12+.85*w)%(w+100)-50,h*.42+cos(t*.6)*5,.42*unit,'#c7403a');
      for(let i=0;i<7;i++){
        const x=(w*.26+t*14+i*12)%(w+130)-65,y=h*.18-Math.abs(i-3)*4+cos(t*1.6+i)*3;
        linha(a[7],x,y,x-4,y+sin(t*4+i)*3);linha(a[7],x,y,x+4,y+sin(t*4+i)*3);
      }
      }
      g.globalAlpha=.32;
      for(let j=0;j<18;j++){
        const x=(j*311+t*(15+j%7*6))%(w+200)-100,y=(j*177)%h+sin(j+t)*5;
        ret(a[4],x,y,8+j%5*10,1);ret(a[4],x-6,y+2,4,1);
      }
    });
  }

  function falasia(x,y,w,h,claro,r,a) {
    const sol=claro?'#bb744b':'#78525a',meio=claro?'#905249':'#59415a';
    const sombra=claro?'#664052':'#363751',fundo='#252e46';
    const d=claro?-1:1;
    const transform=(c,...p)=>pol(c,...p.map((v,i)=>i%2?y+v*h:x+v*w*d));
    transform(fundo,-.74,-.02,.7,-.02,.63,.53,.18,.97,-.17,1,-.7,.64);
    transform(sombra,-.62,0,.64,0,.55,.58,.06,.95,-.3,.69,-.52,.37);
    transform(meio,-.6,0,.52,0,.42,.47,.02,.81,-.32,.45,-.34,.22);
    transform(sol,.05,0,.55,.02,.32,.51,.14,.53,.12,.69,-.08,.32);
    for(let i=0;i<5;i++){
      const v=.03+r()*.51, u=-.45+r()*.74;
      transform(i%2?sombra:sol,u,v,u+.16,v-.04,u+.11,v+.14,u-.03,v+.18);
    }
    for(let i=0;i<18;i++){
      const u=x+(r()-.5)*w*.82,v=y+r()*h*.55;
      ret(i%3?sombra:'#d4955c',u,v,1+r()*3,2+r()*5);
    }
    oval(a[13],x,y+4,w*.6,8+r()*6);
    oval(a[8],x,y,w*.55,5+r()*4);
    if(r()<.65){
      const alto=10+r()*h*.7;
      for(let j=0;j<alto;j+=2){
        const u=x+sin(j/9)*2;
        ret(a[13],u,y+j,2,3);
        if(r()<.6)ret(j%4?a[8]:a[10],u+(j%4?-2:1),y+j,3,4);
      }
    }
    if(r()<.28)pol(fundo,x-3,y+h+7,x+4,y+h+3,x+2,y+h+11,x-1,y+h+14);
  }

  function trepadeira(x,y,h,a,r) {
    let u=x;
    for(let j=0;j<h;j+=2){
      u+=sin(j*.15)*.72;
      const v=y+j;
      ret('#1d3d46',u,v,2,3);
      if(r()>.8)continue;
      const d=r()>.5?1:-1;
      ret(a[13],u+d*2-1,v,4,5);
      ret(a[8],u+d*2-1,v,3,3);
      ret(j<h*.28?a[11]:a[10],u+d*2-1,v,2);
      if(r()<.04)ret(ouro,u+d*3,v+2,2,2);
    }
  }

  function rochedo(x,y,k,r,a) {
    em(x,y,k,()=>{
      oval(a[13],0,1,26,10);
      pol(escuro,-23,0,-18,-18,-6,-24,10,-21,21,-12,24,0,3,8);
      pol('#555268',-21,-1,-15,-17,6,-20,20,-10,20,0,4,5);
      pol('#807279',-21,-2,-15,-16,5,-20,0,2,-8,4);
      pol('#b1a08b',-18,-14,-7,-23,8,-20,14,-16,0,-11,-17,-11);
      pol(a[9],-16,-15,-6,-23,6,-20,5,-15,-6,-12);
      for(let j=0;j<11;j++)ret(j%2?a[11]:a[13],r()*15-13,-20+r()*6,3,2);
    });
  }
  function relva(x,y,a,r,flor) {
    const n=2+r()*4;
    ret(a[8],x-3,y,6,2);
    linha(a[13],x,y,x-3,y-3);linha(a[8],x,y,x+2,y-n,2);
    ret(a[11],x+2,y-n,1,3);ret(a[10],x-3,y-4,1,3);
    if(flor) {
      const cor=[luz,'#ffbf4d','#f67c53','#fff3cc'][floor(r()*4)];
      ret(cor,x,y-n-2,4,3);ret('#fff4c8',x+1,y-n-3,2,2);ret(cobre,x+1,y-n,2,1);
    }
  }

  function piso(x,y,c,a,r) {
    const tabua=c==='=', estrada=c==='p', cor=estrada?a[14]:tabua?'#9f6548':a[9];
    pol(cor,x-47,y,x,y-25,x+47,y,x,y+25);
    if(tabua) {
      for(let j=-20;j<24;j+=9){
        const u=x+j,v=y+j*24/46;
        linha('#714243',u-22,v+12,u+22,v-12);
        linha('#d99551',u-22,v+11,u+22,v-13);
        linha('#af6e46',u-12,v+3,u+14,v-11,2);
        for(const d of [-1,1])ret(escuro,u+d*18,v-d*9,2,2);
      }
      return;
    }
    for(let j=0;j<(estrada?50:84);j++){
      const u=r()*2-1,v=r()*2-1;
      const bx=x+round((u-v)*22),by=y+round((u+v)*11);
      const color=estrada?(j%6?a[15]:'#bc875f'):a[j%4===0?8:j%13?10:11];
      ret(color,bx,by,1+r()*5,1+r()*1.5);
      if(!estrada && j%3===0)ret(color,bx+1,by-1,2,1);
    }
    if(estrada) {
      for(let j=0;j<6;j++){
        const u=r()*2-1,v=r()*2-1;
        const bx=x+(u-v)*18,by=y+(u+v)*9;
        oval('#b7815c',bx,by,4,2);oval(a[15],bx,by-1,4,2);ret(luz,bx-1,by-2,3);
      }
    } else {
      for(let j=0;j<(c==='f'?19:5);j++){
        const u=r()*2-1,v=r()*2-1;
        const dx=x+(u-v)*19,dy=y+(u+v)*10;
        if(c==='f' && a===tintas.sal){
          oval('#42a9b6',dx,dy,6,2);
          ret('#f1fff4',dx-4,dy+1,6);
          if(j%5===0)pol('#fcf7db',dx-3,dy,dx,dy-7,dx+4,dy);
        } else if(c==='f' && a===tintas.sineta) {
          ret(j%3?'#dd662f':'#ae3f32',dx-2,dy-2,6,3);
          ret('#ffc15a',dx-2,dy-3,4);
        } else if(c==='f' && a===tintas.bruma){
          const h=2+r()*6;
          ret('#7cbdba',dx,dy-h,1,h);
          oval('#8d73bd',dx,dy-h,3,2);
          ret('#dbd1ff',dx-1,dy-h-1,3,2);
        } else relva(dx,dy,a,r,c==='f'||r()<.07);
      }
    }
  }
  function terreno(m,a,vale) {
    const r=sorte(328),frentes=[],tiles=[];
    for(let i=0;i<m.piso.length;i++){
      const c=m.piso[i]; if(c==='~')continue;
      const [x,y]=pos(m,i);
      tiles.push([x,y,c]);
      if(i%m.w===m.w-1||m.piso[i+1]==='~')frentes.push([x,y,1]);
      if(i+m.w>=m.piso.length||m.piso[i+m.w]==='~')frentes.push([x,y,-1]);
    }
    if(vale){
      frentes.length=0;
      for(let j=-19;j<m.h+19;j++)for(let i=-19;i<m.w+19;i++){
        if(i>=0&&i<m.w&&j>=0&&j<m.h&&m.piso[j*m.w+i]!=='~')continue;
        tiles.push([(i-j)*46,(i+j)*24,'g',true]);
      }
    }
    frentes.sort((a,b)=>a[1]-b[1]);
    for(const [x,y,d] of frentes){
      pol(escuro,x,y+22,x+d*46,y-2,x+d*46,y+48,x,y+82);
      for(let j=5;j>=0;j--){
        const u=8*j,v=y+22-u*24/46;
        const h=85+19*cos((x+d*u)*.027)+r()*26;
        falasia(x+d*u,v,21+r()*15,h,d<0,r,a);
      }
    }
    tiles.sort((a,b)=>a[1]-b[1]);
    for(const [x,y,c] of tiles) piso(x,y,c,a,r);
    for(let i=0;i<m.piso.length;i++)if(m.piso[i]==='p')em(...pos(m,i),1,()=>caminho(i,m,j=>m.piso[j]==='p',a,r,false));
    for(const [x,y,d] of frentes){
      if(r()<.64) {
        const j=5+r()*35;
        trepadeira(x+d*j,y+20-j*24/46,17+r()*56,a,r);
      }
      for(let j=0;j<46;j+=3) {
        const bx=x+d*j,by=y+23-j*24/46;
        ret(a[8],bx,by,4,r()*6+1);
        ret(a[11],bx,by-2,3,2);
        if(r()<.42)relva(bx,by-2,a,r,r()<.18);
      }
    }
    if(vale)for(const [x,y,,fora] of tiles){
      if(!fora)continue;
      if((y<220||y>(m.w+m.h)*24+50)&&r()<.42){
        g.save();g.translate(x,y);arvore(a,Math.floor(r()*1000),{folha:'#50894d'});g.restore();
      }else if(r()<.12)rochedo(x,y,.4+r()*.45,r,a);
    }
    for(const [x,y,c] of tiles)if(c==='#') {
      rochedo(x+8,y,.95+r()*.3,r,a);
      rochedo(x-15,y+7,.51,r,a);
    }
  }
  // Trechos de grama têm manchas em coordenadas de mundo. A costura só
  // ocorre quando muda o material, nunca no encontro de duas estradas.
  const frontal=m=>m?.frontal51===true;
  const campo=['#507533','#70933c','#8eaf49','#a7c84d','#dfe985','#34552d','#cca159','#eaca86'];
  function caminho(i,m,estrada,a,r,plano){
    const x=i%m.w,y=floor(i/m.w);
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
      if(x+dx>=0&&x+dx<m.w&&y+dy>=0&&y+dy<m.h&&estrada(i+dx+dy*m.w))continue;
      for(let k=-.5;k<.5;k+=.03){
        const b=.45+r()*.08,u=dx*b+dy*k,v=dy*b+dx*k;
        const px=plano?u*64:(u-v)*46,py=plano?v*52:(u+v)*24;
        ret('#714a2966',px-3,py-1,7,4);
        ret(r()<.4?a[8]:a[9],px-2,py,4,3);
        if(r()<.25)ret(a[11],px,py-2,2,3);
      }
    }
  }
  function valeFrontal(m,a,vale){
    const r=sorte(441),b=vale?11:0;
    for(let j=-b;j<m.h+b;j++)for(let i=-b;i<m.w+b;i++){
      const dentro=i>=0&&j>=0&&i<m.w&&j<m.h,n=j*m.w+i,c=dentro?m.piso[n]:'g';
      if(c==='~'&&!vale)continue;
      const x=i*64,y=j*52,estrada=c==='p',tabua=c==='=';
      ret(tabua?'#704327':estrada?a[14]:a[9],x-32,y-26,64,52);
      if(tabua){
        for(let h=-25;h<26;h+=13){ret('#a86c40',x-32,y+h,64,11);ret('#e6a65e',x-32,y+h,64,2);for(const d of [-26,26])ret('#553623',x+d,y+h+4,3,3)}
        continue;
      }
      for(let h=0;h<95;h++){
        const u=x-32+r()*62,v=y-26+r()*50;
        const q=sin(u*.091+v*.04)+cos(v*.122+u*.03)+r()*2;
        const cor=estrada?(q>1?'#ffe7a744':'#8953333b'):q>1.1?a[10]+'80':a[8]+'99';
        ret(cor,u,v,r()*6+1,2+r()*2);
        if(h%3===0)ret(estrada?a[15]:q>2?a[11]:a[8],u,v-1,2,2);
      }
      if(!estrada)for(let k=0;k<(c==='f'?16:5);k++)relva(x+r()*58-29,y+r()*46-23,a,r,c==='f'||r()<.055);
      if(c==='#')rochedo(x,y,1,r,a);
    }
    for(let i=0;i<m.piso.length;i++)if(m.piso[i]==='p')em(...pos(m,i),1,()=>caminho(i,m,j=>m.piso[j]==='p',a,r,true));
    if(vale)for(let j=-10;j<m.h+10;j++)for(let i=-10;i<m.w+10;i++){
      if(i>=-1&&j>=-1&&i<=m.w&&j<=m.h||r()>.48)continue;
      em(i*64+r()*21,j*52+r()*18,1.2,()=>arvore(a,floor(r()*2000),{folha:'#53823d'}));
    }
  }
  const campestre=tintas.correio.slice(0,8).concat(campo);
  function bordas(ctx,m,i,estrada){
    const a=paleta(m);
    usar(ctx,()=>caminho(i,m,estrada,frontal(m)&&a===tintas.correio?campestre:a,sorte(i+49),frontal(m)));
  }
  const pisos = new WeakMap();
  function solo(ctx,m,t,vale=false) {
    usar(ctx,()=>{
      const f=frontal(m),base=paleta(m),a=f&&base===tintas.correio?campestre:base;
      const x=f?(vale?-740:-36):-m.h*46-36-(vale?860:0),y=vale?-640:-56;
      let cache=pisos.get(m);
      if(!cache||cache.piso!==m.piso||cache.f!==f||cache.w!==m.w||cache.vale!==vale||cache.a!==a){
        const cv=criar(f?m.w*64-2*x:(m.w+m.h)*46+72+(vale?1720:0),f?m.h*52-2*y:(m.w+m.h)*24+216+(vale?1100:0),()=>{
          g.translate(-x,-y); if(f)valeFrontal(m,a,vale);else terreno(m,a,vale);
        });
        cache={cv,f,vale,piso:m.piso,w:m.w,a};pisos.set(m,cache);
      }
      if(vale){g.fillStyle=a[9];g.fillRect(-8000,-8000,16000,16000)}
      g.drawImage(cache.cv,x,y);
      for(let i=0;i<56;i++){
        const k=(i*157+37)%m.piso.length;
        if(m.piso[k]==='~')continue;
        const [u,v]=pos(m,k),q=t*1.8+i*7;
        const dx=u+sin(q*.3)*26,dy=v+cos(q*.8)*9-14;
        if(tema(m)==='bruma')luzDifusa(dx,dy,8,'#a2f4fd88');
        if(sin(q)>0)ret(a[12],dx,dy,2+sin(q)*2,1);
      }
    });
  }

  function bandeira(x,y,t,c,k=1) {
    ret(escuro,x-1,y,3,23*k);ret(ouro,x,y,1,23*k);oval(luz,x,y,2,2);
    for(let i=0;i<24*k;i++){
      const v=y+2+sin(t*4-i*.31)*1.6, h=(i<18*k?9:6)*k;
      ret(i%10===6?ouro:c,x+i+1,v,1,h);
      ret('#ffdb87',x+i+1,v,1);
    }
  }
  function festa(x,y,u,v,t) {
    const n=round(Math.abs(u-x)/12);
    let px=x,py=y;
    for(let i=1;i<=n;i++){
      const f=i/n, bx=x+(u-x)*f, by=y+(v-y)*f+sin(PI*f)*11;
      linha(escuro,px,py,bx,by);
      const cor=['#ec6146',luz,'#188687',ouro][i%4],d=sin(t*4+i)*2+2;
      pol(cor,px+1,py+1,bx-2,by+1,px+5+d,py+10+sin(i+t));
      px=bx;py=by;
    }
  }
  function engrenagem(x,y,r,t) {
    for(let j=0;j<10;j++){
      const a=t+j*tau/10,u=x+r*cos(a),v=y+r*sin(a);
      ret(escuro,u-2,v-2,5,5);ret(ouro,u-1,v-1,3,3);
    }
    oval(escuro,x,y,r,r);oval(cobre,x,y,r-1,r-1);oval(ouro,x,y-1,r-2,r-2);
    oval(roxo,x,y,r-4,r-4);
    for(let j=0;j<6;j++)linha(cobre,x,y,x+cos(t+j*tau/6)*(r-3),y+sin(t+j*tau/6)*(r-3),2);
    oval(ouro,x,y,3,3);ret(luz,x-1,y-1,2,2);
  }
  function janela(x,y,w,h,acesa,d={}) {
    if(d.janela==='nenhuma')return;
    if(d.janela==='redonda'){
      const u=x+w/2,v=y+h/2;
      oval(escuro,u,v,8,8);oval(ouro,u,v,6,6);oval('#3b8094',u,v,5,5);ret(luz,u-3,v-2,3,2);return;
    }
    if(d.janela==='escura')acesa=false;
    ret(escuro,x-2,y-2,w+4,h+5);
    ret(cobre,x-1,y-1,w+2,h+2);
    ret(escuro,x,y,w,h);
    ret(acesa?'#feb342':'#408197',x+1,y+1,w-2,h-2);
    ret(acesa?luz:'#82cbb9',x+1,y+1,w-2,h/2);
    ret('#633e34',x+w/2,y,1,h);ret('#633e34',x,y+h/2,w,1);
    ret(luz,x-2,y+h,w+4,2);
  }
  function portal(x,y,d={}) {
    if(d.porta==='nenhuma')return;
    if(d.porta==='reta'||d.porta==='dupla'){
      const w=d.porta==='dupla'?10:8;
      ret(escuro,x-w,y-25,w*2+1,27);ret(d.madeira,x-w+2,y-23,w*2-3,23);
      ret(ouro,x-w,y-26,w*2+1,2);
      if(d.porta==='dupla'){ret(escuro,x,y-23,1,23);ret(ouro,x-4,y-12,2,3)}
      ret(ouro,x+3,y-12,2,3);ret('#b9a68a',x-w,y,2*w+1,2);return;
    }
    oval(escuro,x,y-18,9,9);ret(escuro,x-9,y-18,19,19);
    oval(d.madeira||'#83513a',x,y-17,7,7);ret(d.madeira||'#83513a',x-7,y-17,15,16);
    for(let j=-6;j<8;j+=4)ret('#543739',x+j,y-18,1,17);
    ret(cobre,x-6,y-12,12,2);ret(cobre,x-6,y-4,12,2);
    ret(ouro,x+3,y-10,3,3);ret(luz,x+3,y-10);
    ret(escuro,x-11,y,23,4);ret('#b9a68a',x-11,y,23,2);
  }
  function torre(farol,ativo,d={}){
    const r=sorte(78),y=farol?-118:-91;
    pol(escuro,-34,-2,-19,y,18,y,33,0,13,10,-12,10);
    pol('#a66e4a',-31,-3,-17,y,16,y,30,-2,11,7,-12,7);
    pol('#edbc77',-30,-3,-17,y,4,y,11,7,-13,7);
    pol(d.parede&&d.parede!=='#ffe3a2'?d.parede:'#ffe4a2',-30,-3,-17,y,-6,y,-12,7);
    for(let i=0;i<102;i++){
      const v=r()*(y+10),u=(r()-.5)*(55+v*.22);
      ret(u<7?'#d59959':'#74433b',u,v,2+r()*4,1+r()*2);
    }
    for(let v=-28;v>y;v-=31) {
      const w=31+v*.13;
      oval(escuro,0,v,w+1,7);oval(cobre,0,v-1,w,6);
      pol(farol?'#c34339':'#7b463a',-w,v,-w+1,v-11,0,v-6,w-1,v-11,w,v,6,v+4,-9,v+4);
      linha(ouro,-w+1,v-8,0,v-5);linha('#f29c46',0,v-5,w-1,v-8);
      ret('#60363d',w*.58,v-10,4,13);
    }
    janela(-16,-49,9,14,true,d);janela(7,-51,7,12,true,d);
    portal(-5,5,d);
    if(farol) {
      ret(escuro,-17,y-21,34,23);
      ret(ativo?'#ffd464':'#448ba5',-14,y-19,28,17);
      ret(ativo?'#fff6b4':'#a6e4d3',-11,y-18,18,13);
      ret(cobre,7,y-21,3,21);ret(cobre,-8,y-21,2,21);
      oval(escuro,0,y+1,25,6);ret(ouro,-22,y-1,44,3);
    }
    const topo=farol?y-20:y+3,w=farol?21:32;
    oval(escuro,0,topo,w,8);
    if(d.cobertura==='plana'){oval(d.telha,0,topo,w-3,6);ret(ouro,-w,topo,2*w,2);return}
    if(d.cobertura==='metal'){
      pol(d.telha,-w,topo,0,topo-22,w,topo,0,topo+4);
      for(let i=-2;i<=2;i++)linha(luz,0,topo-22,i*w/2,topo);
      return;
    }
    pol(escuro,-w,topo,-15,topo-11,0,topo-24,16,topo-11,w,topo,4,topo+4);
    pol('#9e3835',-w+2,topo,-9,topo-15,0,topo-22,w-2,topo);
    pol(d.telha&&d.telha!=='#d44532'?d.telha:'#dd5436',-w+2,topo,0,topo-22,5,topo+2);
    for(let j=0;j<3;j++)linha('#ff9a48',-w+j*6+4,topo-3-j*5,1,topo-1-j*5,2);
    oval(ouro,0,topo-22,3,3);
  }

  function pas(t,ativo) {
    const ang=ativo?t*.82-.45:t*.27-.56;
    for(let j=0;j<4;j++){
      const a=ang+j*PI/2;
      const ponto=(u,v)=>[u*cos(a)-v*sin(a),-94+(u*sin(a)+v*cos(a))*.94];
      const forma=(cor,...q)=>pol(cor,...q.flatMap(([u,v])=>ponto(u,v)));
      forma(escuro,[4,-2],[61,-2],[57,16],[20,12]);
      forma('#bf7549',[13,0],[59,-1],[56,14],[22,11]);
      forma('#ffe7ae',[18,1],[58,1],[55,12],[23,10]);
      forma('#fff8db',[22,1],[45,1],[45,10],[28,8]);
      forma('#dd5136',[49,0],[56,0],[54,13],[48,12]);
      for(let i=24;i<60;i+=9)linha('#a56236',...ponto(i,1),...ponto(i-1,11));
      linha(escuro,...ponto(0,0),...ponto(62,0),3);
      linha('#bd7948',...ponto(4,-1),...ponto(61,-1),2);
      linha(luz,...ponto(4,-1),...ponto(61,-1));
    }
    engrenagem(0,-94,11,-ang);
  }

  function casa(d={}) {
    const r=sorte(123);
    pol(escuro,-43,-54,4,-74,43,-52,43,-8,3,13,-43,-11);
    pol(d.parede||'#ffe3a2',-40,-53,3,-43,3,9,-40,-12);
    pol(d.parede&&d.parede!=='#ffe3a2'?tom(d.parede,-55):'#af6745',4,-43,40,-53,40,-10,4,9);
    for(let i=0;i<45;i++){
      const x=r()*74-37;
      ret(x<3?'#e2ad65':'#914237',x,-39+r()*31-Math.abs(x)*.35,2+r()*3,2);
    }
    for(const x of [-40,1,36]) {
      ret(escuro,x,-54,5,62-Math.abs(x)*.5);ret(cobre,x+1,-52,2,58-Math.abs(x)*.5);
    }
    for(let j=0;j<2;j++){
      const v=j?-39:5;
      linha('#57353b',-40,v-18,2,v,4);
      linha('#57353b',3,v,39,v-17,4);
      linha(ouro,-40,v-18,2,v);linha(ouro,3,v,39,v-17);
    }
    janela(-34,-35,11,13,true,d);janela(12,-30,13,14,true,d);portal(-11,3,d);
    if(d.cobertura==='plana'){
      pol(escuro,-47,-57,0,-80,47,-57,3,-33);pol(d.telha,-42,-57,0,-77,42,-57,3,-37);
      linha(ouro,-46,-55,3,-33,2);linha(ouro,3,-33,46,-55,2);
      return;
    }
    ret(escuro,18,-97,13,38);ret('#a7533b',20,-96,8,34);ret(luz,20,-93,3,31);
    ret(escuro,16,-99,17,7);ret('#df844b',17,-98,15,3);
    // Faixas do telhado seguem as bases das paredes.
    pol(escuro,-52,-57,-22,-90,18,-108,51,-58,4,-33);
    pol('#f4bc79',-48,-56,-21,-87,5,-38);
    pol('#9c363a',-20,-87,17,-104,47,-60,5,-38);
    for(let j=0;j<7;j++){
      for(let i=0;i<7;i++){
        const x=-19+4*j+6*i,y=-86+6.4*j-2.95*i;
        const c=['#c33832','#ee6339','#d44532','#ed7641'][floor(r()*4)];
        pol(d.cobertura==='metal'?tom(d.telha,j%2?22:-22):d.telha&&d.telha!=='#d44532'?tom(d.telha,(i+j)%3*15-15):c,x,y,x+5,y-2,x+9,y+3,x+4,y+7);
        linha('#ffad59',x,y,x+4,y-2);
      }
    }
    linha(escuro,-51,-56,-21,-89,4);linha(escuro,-21,-89,6,-38,4);
    linha('#f39743',-50,-58,-21,-91,2);linha('#f39743',-21,-91,7,-40,2);
    linha('#ffc464',-22,-91,17,-108,3);
    linha(escuro,-22,-84,-22,-46,4);linha(escuro,-37,-60,-9,-47,3);
    if(d.sinal==='nenhum')return;
    if(d.sinal==='estrela'){oval(escuro,-23,-53,10,10);estrela(-23,-53,ouro,7);return}
    ret(escuro,-35,-61,25,17);ret('#f8eab8',-33,-59,21,13);
    linha('#ac3c36',-33,-58,-23,-51,2);linha('#ac3c36',-23,-51,-14,-58,2);
    oval('#cd3336',-23,-51,2,2);
  }

  function arvore(a,seed,d={}) {
    const r=sorte(seed+477);
    const tons=d.folha&&(d.especie!=='natural'||d.folha!=='#58a855')?[-80,-55,-28,0,31,60].map(v=>tom(d.folha,v)):seed%3===1?[a[13],'#206258','#287a57','#58a855','#99c65d','#e0db7f']:
      ['#663e3f','#9a4932','#b9642f','#e49330','#ffbf3a','#ffed82'];
    const tronco=d.madeira&&d.madeira!=='#83513a'?d.madeira:'#ad7647';
    for(const d of [-1,1]){
      pol(escuro,0,-55,d*4,-39,d*12,-26,d*5,-23,d*6,-6,d*17,2,0,-1);
      linha(tronco,d*2,-30,d*3,-4,3);
      linha(escuro,d*2,-28,d*20,-46,5);
    }
    if(d.especie==='pinheiro'){
      for(let i=0;i<4;i++){
        const y=-22-i*15,w=32-i*5;
        pol(tons[0],-w,y,0,y-35,w,y,2,y+9);
        pol(tons[2],-w+2,y-2,0,y-35,w-4,y-3,2,y+6);
        pol(tons[4],-w+2,y-2,0,y-35,-6,y-3);
        for(let j=0;j<24;j++)ret(tons[j%5],(r()-.5)*w,y-r()*13,3,2);
      }
      return;
    }
    if(d.especie==='chorona'){
      for(let i=0;i<45;i++){const x=r()*68-34;ret(tons[i%5],x,-58,2,22+r()*36)}
    }
    for(const [x,y,w] of [[21,-49,16],[-20,-44,16],[4,-47,20],[13,-68,19],[-17,-62,20],[-3,-79,18]]){
      for(let i=0;i<15;i++) {
        const dx=x+cos(i*2.4)*w*.67,dy=y+sin(i*2.4)*w*.65;
        oval(tons[0],dx,dy,w*.56,w*.5);
      }
      for(let j=1;j<=4;j++){
        const n=j===4?13:21;
        for(let i=0;i<n;i++){
          const u=x+(r()-.5)*(w*2.02-j*2)-j,v=y+(r()-.5)*(w*1.5-j*2.5)+8-j*5;
          oval(tons[j],u,v,3+r()*5,2+r()*4);
        }
      }
      for(let j=0;j<86;j++){
        const x1=x+(r()-.5)*w*1.95,y1=y+(r()-.5)*w*1.55;
        const c=tons[Math.max(1,Math.min(5,floor(3+(y-y1)/7+r()*3-1)))];
        ret(c,x1,y1,3+r()*2,2);ret(c,x1+2,y1-1,2,1);
      }
    }
  }

  function banca(d={}) {
    pol(escuro,-36,-10,-36,-50,13,-65,36,-51,36,-11,5,9);
    pol('#986044',-33,-11,-33,-48,5,-37,5,6);
    pol('#744242',7,6,7,-37,33,-48,33,-10);
    for(let j=0;j<6;j++){
      const x=-32+j*6;
      linha('#e9a55e',x,-28+j*3,x,-10+j*3,2);
      linha(ouro,10+j*4,-15-j*2,10+j*4,3-j*2);
    }
    pol(escuro,-40,-29,-10,-41,38,-29,4,-9);
    for(let j=0;j<6;j++) {
      const x=-26+j*9,y=-26+(j%3)*3;
      oval('#56333b',x,y,6,6);oval(j%2?luz:'#e67648',x,y-2,5,5);
      ret(ouro,x-3,y-4,6,2);
    }
    for(const x of [-30,28])ret('#804430',x,-56,4,35);
    for(let j=0;j<8;j++){
      const x=-40+6*j,y=-52+2.8*j;
      const c=j%2?(d.telha&&d.telha!=='#d44532'?d.telha:'#ef4d35'):(d.parede&&d.parede!=='#ffe3a2'?d.parede:'#ffe8b3');
      pol(c,x,y,x+26,y-23,x+32,y-20,x+6,y+3);
      oval(j%2?'#a33635':'#d7ab69',x+3,y+3,3,5);
      oval(c,x+3,y+2,3,4);
    }
    pol('#762c38',9,-29,34,-52,42,-48,42,-40);
    linha(escuro,-16,-76,35,-52,3);linha(ouro,-15,-76,35,-52);
  }

  function cais(t,d={}) {
    for(const x of [-27,24]){
      ret(escuro,x,-60,7,61);ret(d.parede&&d.parede!=='#ffe3a2'?d.parede:'#a35433',x+1,-59,4,57);
      ret('#fcb14d',x+1,-56,1,51);
      for(const y of [-57,-15,-12])ret(luz,x,y,7,2);
    }
    pol(escuro,-34,-7,8,-27,36,-9,-3,10);
    for(let i=0;i<7;i++) {
      const x=-30+6*i,y=-8-3*i;
      linha('#ab6238',x,y,x+25,y+14,5);linha('#e0aa62',x,y,x+25,y+14);
    }
    ret(escuro,-31,-64,68,9);ret('#ad6236',-29,-62,64,4);
    ret(ouro,-30,-64,65,2);
    engrenagem(-24,-34,11,t*.25);
    ret('#462e37',-9,-26,20,20);ret('#b56439',-7,-25,16,16);
    for(const d of [-1,1])linha('#efac58',d*7,-24,-d*7,-10,2);
    bandeira(-24,-88,t,d.telha&&d.telha!=='#d44532'?d.telha:'#ec5536');
    festa(-22,-55,27,-54,t);
    planador(32+sin(t)*4,-72+sin(t*1.6)*4,1,'#e45735');
  }
  function recursos(tipo,t,a,ativo) {
    const r=sorte(986);
    for(let i=0;i<16;i++)relva(r()*36-18,r()*10-3,a,r,false);
    if(!ativo)return;
    if(tipo==='fibra'){
      for(let i=0;i<13;i++){
        const x=r()*29-14,y=-13-r()*17,u=x+sin(t*2+i)*3+3;
        linha('#50673b',x*.8,2,u,y,2);linha(ouro,x*.8,2,u,y);
        oval('#bc8154',u,y,4,5);oval('#fff4ca',u,y-2,4,4);
        ret('#fffef9',u-2,y-4,3,3);
      }
    } else {
      for(const [x,y,w] of [[10,-26,9],[-4,-42,10],[-15,-20,6],[5,-18,8]]){
        pol(escuro,x,4,x-w-1,y+10,x-2,y,x+w,y+11,x+w-3,-1);
        pol('#167693',x,2,x-w,y+10,x-2,y+1,x+w-2,y+11,x+w-4,-1);
        pol('#4ed9d9',x,1,x-w+1,y+11,x+1,y+9);
        pol('#ccffff',x-2,y+1,x+1,y+9,x-w+1,y+11);
        linha('#83ffed',x+1,y+9,x+w-3,y+12,2);
      }
      estrela(-6,-35+sin(t)*7,luz,3);
    }
  }
  function peca(ctx,m,o,t,ativo=true) {
    const a=paleta(m),d=estilo(o),tipo=estrutura(o,d);
    t*=(d.ritmo??100)/100;
    if(!Object.hasOwn(alturas,tipo))return;
    usar(ctx,()=>{
      const escala=(d.escala??100)/100;
      g.scale(escala,escala);
      if(d.efeito==='brilho')luzDifusa(0,-alturas[tipo]*.5,52+6*sin(t*3),d.luz+'cf');
      if(d.efeito==='faiscas'||d.efeito==='fogo')for(let i=0;i<12;i++){
        const u=(i/12+t*.3)%1,y=-alturas[tipo]*(.38+u*.96),x=sin(i*21+t)*24;
        if(d.efeito==='faiscas')estrela(x,y,d.luz,1+sin(i+t*4));
        else oval(d.luz+'66',x*.45,y,3+u*5,4+u*3);
      }
      const grande=!['fibra','cristal'].includes(tipo);
      if(o.tipo==='porto'||!globalThis.Ambiente50?.sombraAtiva(m))oval('#09293758',4,1,grande?31:19,grande?11:7);
      if(tipo==='porto'){cais(t,d);return;}
      if(tipo==='lampiao'){
        ret(escuro,-4,-62,8,65);ret(d.parede,-2,-62,3,64);
        ret(escuro,-12,-74,24,23);ret(d.luz,-10,-72,20,19);
        pol(d.telha,-15,-74,0,-83,15,-74);
        luzDifusa(0,-62,32+2*sin(3*t),d.luz+'a0');return;
      }
      if(tipo==='caixas'){
        for(const [x,y] of [[-28,-27],[1,-24],[-15,-48]]){
          ret(escuro,x,y,29,22);ret(d.parede,x+2,y+2,25,18);
          pol(d.telha,x,y,x+12,y-7,x+38,y-7,x+28,y);
          pol(tom(d.parede,-65),x+29,y,x+38,y-7,x+38,y+14,x+29,y+22);
          linha(d.telha,x+2,y+2,x+25,y+18,3);linha(d.telha,x+2,y+18,x+25,y+2,3);
        }
        return;
      }
      if(!grande){recursos(tipo,t,a,ativo);return;}
      const seed=(o.i||0)%6;
      const id=(tipo==='arvore'?tipo+a.join('')+seed:tipo==='farol'?tipo+ativo:tipo)+JSON.stringify(d);
      estampa(id,152,192,-76,-172,()=>{
        g.translate(76,172);
        if(tipo==='arvore')arvore(a,seed,d);
        else if(tipo==='correio')casa(d);
        else if(tipo==='mercado')banca(d);
        else torre(tipo==='farol',ativo,d);
      });
      if(tipo==='moinho') {
        pas(t,ativo);
        engrenagem(20,-23,10,t*.63);
        const ang=(o.vento??o.inicial??0)*PI/2-PI/2;
        oval(escuro,0,-39,9,9);oval(ativo?'#37bd97':'#9d4336',0,-39,7,7);
        linha(luz,0,-40,cos(ang)*5,-40+sin(ang)*5,2);
        for(const d of [-1,1])linha(luz,cos(ang)*6,-39+sin(ang)*6,cos(ang+d*.95)*4,-39+sin(ang+d*.95)*4,2);
      } else if(tipo==='correio') {
        bandeira(37,-89,t,'#2aa598',.85);
        if(d.cobertura!=='plana')for(let j=0;j<4;j++){
          const q=(t*.56+j/4)%1;
          g.globalAlpha=(1-q)*.64;
          oval(luz,25+q*29,-100-q*36,2+q*6,2+q*4);
        }
      } else if(tipo==='farol'&&ativo){
        luzDifusa(0,-129,55+sin(t)*8,'#fff4b6df');estrela(0,-129,'#fffbd8',8);
      } else if(tipo==='arvore'){
        for(let j=0;j<4;j++){
          const q=(.27*t+.25*j+seed*.13)%1;
          ret(j%2?ouro:a[11],12+q*32+sin(q*10)*5,-69+q*67,3,2);
        }
      }
    });
  }

  function borda(a) {
    const r=sorte(147);
    for(let j=-232;j<=232;j+=7) {
      const forma=sqrt(1-(j/239)**2);
      const h=(31+forma*68+r()*41)*(1-Math.abs(j)/305);
      falasia(j,forma*51-9+sin(j*.05)*7,18+r()*24,h,j<6,r,a);
    }
    for(let j=-55;j<=55;j++){
      const w=235*sqrt(1-(j/56)**2)+sin(j*.28)*6;
      ret(j>43?a[8]:a[9],-w,j-10,2*w,1);
    }
    for(let j=0;j<3100;j++){
      const x=r()*456-228,y=r()*106-63;
      if((x/230)**2+((y+10)/54)**2>=1)continue;
      ret(j%3?a[10]:a[8],x,y,1+r()*7,1+r()*2);
      if(j%6===0)relva(x,y,a,r,j%5===0);
    }
    for(let j=-165;j<169;j+=2) {
      const y=15+sin(j*.032)*6;
      oval(a[14],j,y,5,6+r()*3);ret(a[15],j,y+3*r(),4+r()*8,2);
    }
    for(const [x,y,k] of [[-178,6,.83],[180,-6,.91],[130,-23,.52],[-125,-33,.72],[45,-35,.46]]){
      em(x,y,k,()=>arvore(a,round(x)));
    }
    for(let j=0;j<17;j++) {
      const x=j*8-66;
      ret('#502f33',x,20,4,16);ret('#ffce79',x+1,20,2,16);
    }
    ret('#654037',-68,24,135,4);ret('#efba65',-68,24,135,2);
    for(let j=0;j<180;j++)relva(r()*290-145,31+r()*8,a,r,j%4===0);
    for(let j=0;j<25;j++){
      const x=r()*410-205;
      trepadeira(x,49*sqrt(1-(x/237)**2)-11,14+r()*48,a,r);
    }
    for(let j=-168;j<175;j+=10){
      const y=16+sin(j*.032)*6;
      oval('#c49358',j,y,6,2);
      oval('#ffda90',j,y-1,5,2);ret(luz,j-3,y-2,4);
    }
  }
  function vinheta(ctx,x,y,k,t) {
    const m={tema:'correio'},a=paleta(m);
    usar(ctx,()=>{
      em(x,y+sin(t*.8)*3*k,k,()=>{
        estampa('ilha',540,360,-270,-170,()=>{g.translate(270,170);borda(a);});
        em(-28,-10,1.35,()=>peca(g,m,{tipo:'moinho',vento:1},t,true));
        em(87,-1,1.06,()=>peca(g,m,{tipo:'correio'},t,true));
        em(-136,-4,.8,()=>peca(g,m,{tipo:'mercado'},t,true));
        festa(-146,-60,-28,-51,t);
        festa(-11,-48,102,-49,t);
        em(-188,17,.76,()=>peca(g,m,{tipo:'cristal'},t,true));
        bandeira(194,-63,t,'#f75a3a',1.35);
        ret(escuro,193,-33,3,33);
        planador(168+cos(t*.84)*10,-144+sin(t*1.1)*9,1.45,'#dd4839');
        engrenagem(-106,48,13,t*.28);
        engrenagem(-85,56,9,-t*.43);
        for(let j=0;j<7;j++){
          const d=j%2?1:-1, bx=d*(150+cos(j*4)*79);
          em(bx,66+cos(j)*35+sin(t+j)*5,.62,()=>falasia(0,0,28,30,j%2,sorte(j*103),a));
        }
      });
    });
  }
  const api={ frontal, bordas, configurar, atmosfera, cores, ceu, pos, solo, peca, altura, vinheta };
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else globalThis.Paisagem=api;
})();
