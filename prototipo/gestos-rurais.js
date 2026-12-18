/* Mãos e ferramentas do vale. Coordenadas do mundo antes do zoom.
   A ilustração nunca aplica o custo nem confirma a ação de jogo. */
(()=>{
  'use strict';
  const {round:R,cos:C,sin:S,PI,hypot}=Math;
  const borda='#362431',couro='#713a2b',pau='#b96732',mel='#f2aa53',ouro='#ffd873',luz='#fff8d0';
  const ferro='#536177',aço='#96b6bf',fio='#e0faf3',musgo='#317052',folha='#88c744',broto='#d6ed72';
  const golpes=new Set(['hoe','axe','shovel','harvest','fence']);
  const ligas=[
    [ferro,aço,fio],['#83412a','#de7942','#ffcb83'],['#344156','#8894a4','#f4f7e5'],
    ['#284669','#669acc','#cffbff'],['#512574','#bd86ff','#f6eaff']
  ];
  const intervalo=(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a)));
  const curva=t=>t*t*(3-2*t);
  const misturar=(a,b,t)=>a+(b-a)*t;
  function px(g,c,x,y,w=1,h=1){
    g.fillStyle=c;g.fillRect(R(x),R(y),w,h);
  }
  function linha(g,c,x,y,u,v,w=1){
    const n=Math.max(1,Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v))));
    const r=Math.floor(w/2);
    g.fillStyle=c;
    for(let i=0;i<=n;i++)g.fillRect(R(misturar(x,u,i/n))-r,R(misturar(y,v,i/n))-r,w,w);
  }
  // Desenha no referencial da peça, com a rotação já aplicada antes de fixar os pixels.
  function desenho(g,x,y,ang,escala=1,lado=1){
    const a=C(ang)*escala,b=S(ang)*escala;
    const ponto=(u,v)=>[x+lado*(a*u-b*v),y+b*u+a*v];
    const traço=(cor,w,u,v,l,h)=>linha(g,cor,...ponto(u,v),...ponto(l,h),Math.max(1,R(w*escala)));
    function forma(cor,...pares){
      const pontos=[];
      let teto=Infinity,piso=-Infinity;
      for(let i=0;i<pares.length;i+=2){
        const p=ponto(pares[i],pares[i+1]);pontos.push(p);
        teto=Math.min(teto,p[1]);piso=Math.max(piso,p[1]);
      }
      // Peças convexas preenchidas por linha, sem suavização nas diagonais.
      g.fillStyle=cor;
      for(let v=R(teto);v<=R(piso);v++){
        let esq=Infinity,dir=-Infinity;
        for(let i=0,j=pontos.length-1;i<pontos.length;j=i++){
          const [x1,y1]=pontos[j],[x2,y2]=pontos[i];
          if(v<Math.min(y1,y2)||v>Math.max(y1,y2))continue;
          const u=y1===y2?x1:misturar(x1,x2,(v-y1)/(y2-y1));
          esq=Math.min(esq,u);dir=Math.max(dir,u);
        }
        if(dir>=esq)g.fillRect(R(esq),v,R(dir)-R(esq)+1,1);
      }
    }
    return {ponto,traço,forma};
  }
  // Punção de Thoren no encaixe, também usada na miniatura.
  function puncao(l,y,tier){
    const esmalte=tier===4?'#b7fffa':tier===3?'#ffe193':'#f1b169';
    l(borda,5,0,y,0,y+1);
    for(let i=-2;i<=2;i+=2)l(esmalte,1,i,y-2,i,y);
    l(esmalte,1,-2,y,2,y);l(esmalte,1,0,y,0,y+2);
  }
  function ferramenta(d,tipo,comprimento,tier=0){
    const {traço:l,forma:f}=d;
    const [ferro,aço,fio]=ligas[tier];
    const b=-comprimento;
    l(borda,5,0,6,0,b);l(pau,3,0,6,0,b);l(mel,1,-1,5,-1,b+1);
    l(couro,3,0,4,0,-1);l('#da8050',1,-1,4,-1,0);
    l('#8a4028',1,1,b+5,1,-3);l(ouro,1,-1,b+5,-1,b+7);
    l(ouro,3,0,-2,0,-2);
    if(tier>=2){l(aço,2,0,-7,0,-4);l(fio,1,0,-7,0,-6);}
    if(tier===4){l(borda,4,0,6,0,7);l(aço,2,0,6,0,7);}
    if(tipo==='shovel'){
      f(borda,-5,4,5,4,4,10,-4,10);
      f(pau,-4,5,4,5,3,9,-3,9);l(borda,2,-2,7,2,7);
      f(borda,-6,b+4,-6,b-2,0,b-8,6,b-2,6,b+4);
      f(aço,-5,b+3,-5,b-2,0,b-7,5,b-2,5,b+3);
      f(ferro,0,b-6,4,b-2,4,b+2,0,b+2);
      l(fio,1,-4,b-2,0,b-6);l(fio,2,0,b-2,0,b+3);
    }else if(tipo==='harvest'){
      // Lâmina da foice com dorso largo na base e ponta em crescente.
      const arco=[[0,b+3],[-4,b+1],[-5,b-3],[-3,b-7],[2,b-9],[7,b-8],[10,b-5]];
      for(const [cor,w] of [[borda,6],[aço,4],[fio,2]]){
        for(let i=1;i<arco.length;i++){
          const ajuste=cor===fio?1:0;
          l(cor,Math.max(1,w-Math.max(0,i-3)),arco[i-1][0],arco[i-1][1]+ajuste,arco[i][0],arco[i][1]+ajuste);
        }
      }
      l(couro,4,0,b+3,0,b+5);l(ouro,3,0,b+4,0,b+4);
    }else if(tipo==='axe'){
      f(borda,-5,b-4,9,b-7,11,b-1,10,b+6,1,b+3,-5,b+3);
      f(ferro,-4,b-3,8,b-6,10,b,9,b+4,1,b+2,-4,b+2);
      f(aço,0,b-3,7,b-5,9,b+1,2,b);
      f(fio,7,b-5,9,b-4,10,b,9,b+4,7,b+3);
      l('#637987',1,3,b-1,5,b-3);
      l(luz,1,2,b-3,7,b-5);
      l(couro,4,0,b-4,0,b+3);l(mel,2,0,b-4,0,b+1);
    }else if(tipo==='hoe'){
      f(borda,-4,b-3,10,b-3,13,b+4,10,b+8,6,b+2,-4,b+2);
      f(ferro,-3,b-2,9,b-2,12,b+4,10,b+6,7,b+1,-3,b+1);
      l(aço,2,-2,b-1,8,b-1);l(fio,2,9,b,11,b+4);
      l(luz,1,7,b-2,9,b-2);l(borda,2,0,b,0,b);
      l(ouro,3,0,b+3,0,b+3);
    }else{
      l(borda,8,-6,b,6,b);l(ferro,6,-6,b,6,b);
      l(aço,2,-7,b-2,7,b-2);l(fio,2,8,b-2,8,b+2);
      l(couro,4,0,b-3,0,b+3);l(ouro,2,0,b-2,0,b);
    }
    if(tier>0)puncao(l,b+3,tier);
  }
  function regador(d,tier=0){
    const {traço:l,forma:f}=d;
    const [fundo,azul,brilho]=tier?ligas[tier]:['#285063','#3f929b','#88dfd0'];
    for(const [cor,w] of [[borda,4],[azul,2]]){
      l(cor,w,-6,-4,-4,-10);l(cor,w,-4,-10,2,-10);l(cor,w,2,-10,4,-4);
      l(cor,w,-6,-2,-10,-3);l(cor,w,-10,-3,-10,3);l(cor,w,-10,3,-6,5);
    }
    f(borda,3,1,13,-6,15,-3,6,7);
    l(azul,3,6,4,13,-4);l(brilho,1,6,2,12,-4);
    l(borda,4,12,-7,16,-3);l(ouro,2,12,-7,16,-3);l(luz,1,13,-8,16,-5);
    f(borda,-8,-5,7,-5,7,6,4,9,-6,9,-8,6);
    f(fundo,-7,-4,6,-4,6,6,4,8,-5,8,-7,6);
    f(azul,-7,-4,4,-4,4,5,2,7,-6,6);
    l(brilho,2,-5,-2,-5,4);l(fio,1,-6,-3,5,-3);
    l(mel,2,-6,6,5,6);l(ouro,1,-6,5,4,5);
    f(ouro,-2,2,0,-1,2,2,0,4);l(luz,1,-1,2,0,1);
    if(tier>=3){l(ouro,1,4,-2,4,4);l(ouro,1,-4,-2,-4,4);}
    if(tier>0)puncao(l,2,tier);
  }
  function planta(d,tipo){
    const {traço:l,forma:f}=d;
    if(tipo==='grass'){
      for(const [u,v] of [[-10,-3],[-6,-9],[1,-11],[8,-8],[12,-2]]){
        const x=R(u*.53);
        f(borda,x-3,9,u,v,x+3,9);
        f(musgo,x-2,8,u,v+2,x+2,8);
        l(folha,2,x,6,u*.85,v+3);l(broto,1,x,2,u,v+2);
      }
      l(borda,3,-9,10,9,10);l('#d18a43',2,-8,9,8,9);
    }else if(tipo==='sapling'){
      f(borda,-8,6,-5,3,5,3,8,7,6,11,-6,11);
      f(couro,-7,7,-4,4,4,4,7,7,5,10,-5,10);
      l(pau,2,-5,7,3,5);l(mel,1,-5,6,-3,6);
      l(borda,4,0,5,-1,-6);l(pau,2,0,5,-1,-6);
      f('#203d36',-1,-4,-5,-7,-12,-7,-10,-1,-5,1,-1,0);
      f(folha,-2,-4,-6,-6,-11,-6,-9,-2,-5,0,-2,-1);
      l(musgo,2,-2,-1,-8,-4);l(broto,1,-10,-6,-6,-6);
      f('#203d36',-1,-5,2,-9,11,-11,10,-4,5,0,0,0);
      f(musgo,0,-5,3,-8,10,-10,9,-4,4,-1,0,-1);
      f(folha,1,-5,3,-8,10,-10,7,-6,1,-3);
      l(broto,1,2,-6,8,-9);l(broto,1,4,-5,6,-6);
      f('#203d36',-2,-4,-6,-9,-5,-13,0,-11,1,-7);
      f(folha,-2,-5,-5,-9,-4,-12,-1,-10,0,-7);
      l(broto,1,-4,-11,-2,-8);
    }else{
      const adubo=tipo==='fert';
      if(adubo){
        f(borda,-6,-12,6,-12,3,-5,-3,-5);
        f('#d99a5d',-5,-11,5,-11,2,-6,-2,-6);
        l(couro,1,1,-11,0,-7);
        f(borda,-4,-7,4,-7,10,3,8,10,-8,10,-10,3);
        f('#945037',-3,-6,3,-6,9,3,7,9,-7,9,-9,3);
        f('#ce8c4d',-3,-6,2,-6,6,1,4,7,-7,7,-8,2);
        l(mel,2,-3,-4,-7,3);l(couro,3,-4,-6,4,-6);l(ouro,1,-4,-7,4,-7);
        f(musgo,-5,3,4,-3,4,3,-1,6,-4,6);l(broto,1,-4,6,3,-2);
        l(couro,1,7,6,4,9);l(couro,1,-5,8,-3,9);
      }else{
        f(borda,-8,-11,8,-11,8,11,-8,11);
        f('#d39952',-7,-10,7,-10,7,10,-7,10);
        f('#ffdd8a',-6,-10,5,-10,5,8,-6,8);
        l(luz,1,-6,-9,-6,7);l(couro,2,-7,-6,7,-6);
        l('#c4513a',3,-6,-8,6,-8);l('#c4513a',2,-6,8,6,8);
        f(couro,-4,-3,-1,-2,0,1,-2,3,-5,1);l(ouro,2,-3,-1,-2,1);l(luz,1,-3,-2,-2,-1);
        f(couro,1,2,4,-1,5,3,3,6,1,5);l('#bf6431',2,4,1,2,4);l(luz,1,3,1,2,2);
      }
    }
  }
  function cerca(d){
    const {traço:l,forma:f}=d;
    for(const v of [-4,5]){
      l(borda,6,-11,v,11,v);l(pau,4,-11,v,11,v);l(mel,1,-12,v-2,12,v-2);
    }
    for(const x of [-8,8]){
      f(borda,x-4,-8,x,-13,x+4,-8,x+4,12,x-4,12);
      f(pau,x-3,-8,x,-11,x+3,-8,x+3,11,x-3,11);
      l(mel,2,x-2,-8,x-2,10);l(couro,1,x+2,-7,x+2,11);
      for(const y of [-4,5]){l(borda,3,x,y,x,y);l(fio,1,x-1,y-1,x,y-1);}
    }
  }
  function icon(g,tipo,tier=0){
    g.save();g.clearRect(0,0,32,32);
    if(tipo==='fence')cerca(desenho(g,16,16,0));
    else if(golpes.has(tipo)){
      const pa=tipo==='shovel',foice=tipo==='harvest';
      ferramenta(desenho(g,pa?13:tipo==='axe'?7:9,pa?19:22,.67,foice?.89:1),tipo,foice?13:pa?12:18,tier);
    }else if(tipo==='water')regador(desenho(g,13,17,0),tier);
    else planta(desenho(g,16,16,0,1.1),tipo);
    g.restore();
  }
  function estrela(g,x,y,cor,r){
    px(g,cor,x-r,y,2*r+1);px(g,cor,x,y-r,1,2*r+1);px(g,luz,x,y);
  }
  function impacto(g,tipo,x,y,t){
    if(t<0||t>=1)return;
    const agua=tipo==='water',madeira=tipo==='axe'||tipo==='fence';
    const verde=['grass','sapling','harvest'].includes(tipo);
    const cores=agua?['#63bbdf','#d0ffff','#6be7f4']:verde?[folha,broto,musgo]:madeira?[ouro,mel,pau]:['#714131','#d19453','#ac602f'];
    g.save();g.globalAlpha*=1-intervalo(t,.58,1);
    const n=tipo==='axe'?17:12;
    if(tipo==='hoe'||tipo==='shovel'){
      const nuvem=R(1+t*3);
      for(let i=0;i<5;i++){
        const u=x+(i-2)*6*t,v=y-(3+i%3)*t;
        px(g,'#98562d9c',u-nuvem,v-nuvem,nuvem*2,nuvem+2);
        px(g,'#edb46b87',u-nuvem+1,v-nuvem-1,nuvem*2-1,nuvem);
      }
    }
    for(let i=0;i<n;i++){
      const u=intervalo(t,(i%3)*.05,.76+(i%5)*.06);
      const a=i*2.39996,d=5+i%5*2.8;
      const dx=x+C(a)*d*u,dy=y+S(a)*d*.44*u-(i%4+2)*9*u*(1-u);
      if(madeira&&i%4===0)estrela(g,dx,dy,'#ffc360',u<.4?2:1);
      else if(verde){
        const l=R(2*C(a+u*6));linha(g,cores[i%3],dx,dy,dx+l,dy+1,2);
        px(g,broto,dx,dy);
      }else{
        px(g,cores[i%3],dx,dy,i%3?2:3,2);
        px(g,agua?fio:madeira?mel:'#efb66a',dx,dy);
      }
    }
    if(agua)for(let i=0;i<26;i++){
      const a=i*PI/13,r=3+t*10;
      px(g,i%3?fio:'#8ed3df',x+C(a)*r,y+S(a)*r*.4);
    }
    g.restore();
  }
  // Referencial do corpo de 66 px. A distância à célula só afeta as partículas.
  function held(ctx,g,h,dx,dy){
    const {tool,tier,pulse}=g,side=dx<-.01?-1:1;
    if(tool==='sapling')return [h[0],h[1]];
    if(tool==='water'){
      const angle=.88*pulse+.36*dy;
      const d=desenho(ctx,h[0]+side*3,h[1]+5,angle,.77,side);
      regador(d,tier);
      return d.ponto(15,-5);
    }
    if(golpes.has(tool)){
      // Em vista frontal a lâmina sobe ao lado da cabeça.
      const lateral=Math.abs(dx)<.01 ? -dy*.82*Math.max(0,S(g.pitch)) : 0;
      const a=Math.atan2(C(g.pitch)*Math.abs(dx)+.31*Math.abs(dy)+lateral,S(g.pitch)-C(g.pitch)*dy*.34);
      const length=tool==='hoe'?20:tool==='shovel'?17:tool==='fence'?14:12;
      const d=desenho(ctx,h[0],h[1],a,1,side);
      ferramenta(d,tool,length,tier);
      return d.ponto(0,-length);
    }
    const d=desenho(ctx,h[0],h[1],1.8*pulse,.62,side);
    planta(d,tool);
    return d.ponto(0,-10);
  }
  function distribuir(g,tipo,x,y,tx,ty,t,lado,tier,targets,item,tip){
    const agua=tipo==='water',muda=tipo==='sapling',adubo=tipo==='fert',capim=tipo==='grass';
    const alcance=curva(intervalo(t,.09,.38))*(1-curva(intervalo(t,.70,.96)));
    const [mãoX,mãoY]=tip||[x+lado*(6+4*alcance),y-14+alcance*2];
    if(muda){
      const u=curva(intervalo(t,.23,.58));
      const d=desenho(g,misturar(mãoX,tx,u),misturar(mãoY,ty-6,u)-16*u*(1-u),.3*(1-u),.34,lado);
      if(u<1&&item==='item_tree_pinecone'){
        d.forma(borda,-7,4,-5,-6,0,-11,5,-6,7,4,3,10,-4,10);
        for(let i=0;i<4;i++){
          const w=i===0?3:i===3?4:6,v=i*4-6;
          d.traço(couro,4,-w,v,w,v);d.traço(mel,2,-w,v-1,-1,v);
          d.traço(pau,2,2,v,w,v-1);
        }
      }else if(u<1&&item==='item_tree_apple_seed'){
        d.forma(borda,0,-8,5,0,4,5,0,7,-5,4,-4,-1);
        d.traço(couro,4,0,-3,-1,4);d.traço(mel,1,-2,0,-2,3);
      }else planta(d,tipo);
      impacto(g,tipo,tx,ty,(t-.57)/.41);return;
    }
    const [u,v]=[mãoX,mãoY];
    if(agua&&targets?.length){
      targets.forEach((cell,i)=>{
        const a=cell.x*1.024,b=cell.y*1.024;
        const age=t-.19-.27*i/targets.length;
        if(age<0)return;
        for(let j=0;j<17;j++){
          const p=(age-j*.012)/.28;
          if(p<0||p>1)continue;
          const xx=misturar(u,a+3*C(j*2.4),p),yy=misturar(v,b+2*S(j*2.4),p)-p*(1-p)*Math.min(96,26+hypot(a-u,b-v)*.55);
          px(g,tier===4?'#af94f9':'#4eb6ee',xx,yy,2,3);px(g,'#d4fdff',xx,yy,1,2);
        }
        impacto(g,tipo,a,b,(age-.28)/.29);
      });
      return;
    }
    const n=agua?29:adubo?15:9;
    for(let i=0;i<n;i++){
      const p=(t-.25-i*.4/n)/.27;
      if(p<0||p>1)continue;
      const a=i*2.4,r=3+i%5;
      const fx=misturar(u,tx+C(a)*r,p),fy=misturar(v,ty+S(a)*r*.55,p)-(agua?6:28)*p*(1-p);
      if(agua){
        px(g,'#50b7dc',fx,fy,2,3);px(g,'#d5ffff',fx,fy,1,2);
      }else{
        px(g,capim?musgo:adubo?couro:borda,fx,fy,2,2);
        px(g,capim?broto:adubo?mel:ouro,fx,fy,1,capim?3:1);
      }
    }
    impacto(g,tipo,tx,ty,(t-.5)/.48);
  }
  function lunar(g,tipo,tx,ty,t){
    const phase=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches?.6:intervalo(t,.33,.94);
    if(!phase)return;
    for(let i=0;i<8;i++){
      const angle=PI*i/4,dx=C(angle)*(7+phase*11),dy=S(angle)*(4+phase*5);
      if(tipo==='water'){
        px(g,'#b3faff',tx+dx,ty+dy-14*(1-phase),2,4);px(g,luz,tx+dx,ty+dy-12*(1-phase));
      }else if(tipo==='hoe'){
        const a=tx+(i-4)*5,b=ty-6+2*S(angle+phase*6);
        px(g,'#9c72fc',a,b,5,2);px(g,'#fcdfeb',a+2,b-1,1,4);
      }else if(tipo==='axe'){
        px(g,musgo,tx+dx,ty+dy-18*phase,4,3);px(g,broto,tx+dx-1,ty+dy-18*phase,3,2);
      }
    }
  }
  function draw(g,tipo,x,y,tx,ty,t,tier=0,targets,enchantment,item,tip,crop,img){
    if(!(t>=0&&t<1))return;
    g.save();
    g.globalAlpha*=Math.min(intervalo(t,0,.07),1-intervalo(t,.89,1));
    const lado=tx<x?-1:1;
    // O corpo articulado já desenha o machado preso à mão.
    if(tipo==='axe')impacto(g,tipo,tx,ty-(ty>y+8?17:7),(t-.485)/.42);
    else if(golpes.has(tipo)){
      impacto(g,tipo,tx,ty-(tipo==='fence'?8:tipo==='harvest'?5:1),(t-.49)/.4);
      if(tipo==='harvest'&&t>.49){
        const u=intervalo(t,.49,.94),v=curva(u);
        const cx=misturar(tx,x+lado*7,v)+lado*9*S(PI*u),cy=misturar(ty-4,y-9,v)-40*u*(1-u);
        const row=crop?globalThis.FazendaVisual?.species.indexOf(crop.replace('item_seed_','')):-1;
        const atlas=row>=0&&img?.('arte/fazenda-culturas.png');
        if(atlas){
          const w=R(26-13*v);
          g.save();g.globalAlpha*=1-intervalo(u,.75,1);
          g.drawImage(atlas,128,row*36,32,36,R(cx-w/2),R(cy-w),w,w+2);g.restore();
        }
        estrela(g,cx+4,cy-6,ouro,1);
      }
      if(tipo==='hoe')targets?.forEach((cell,i)=>{
        if(cell.x*1.024===tx&&cell.y*1.024===ty)return;
        impacto(g,tipo,cell.x*1.024,cell.y*1.024,(t-.51-.23*i/targets.length)/.26);
      });
    }else distribuir(g,tipo,x,y,tx,ty,t,lado,tier,targets,item,tip);
    if(enchantment===tipo&&tier===4)lunar(g,tipo,tx,ty,t);
    g.restore();
  }
  const overWell=(x,y)=>Math.abs(x-619)<=24&&y>=208&&y<=275;
  function wellSurface(g,now,busy){
    g.save();g.scale(1.024,1.024);g.translate(619,254);
    for(let y=-3;y<=4;y++){
      const w=R(13*Math.sqrt(1-(y/5)**2));
      px(g,y<0?'#112e39':y<3?'#185063':'#317787',-w,y,2*w);
    }
    for(let i=0;i<5;i++)px(g,i%2?'#528d98':'#96d3d0',i*4-10+S(now*.002+i)*2,2*C(now*.003+i)+1,3);
    if(!busy){
      linha(g,couro,0,-16,0,0,2);linha(g,mel,-1,-16,-1,0);
      px(g,'#17252a',-3,0,7,3);px(g,'#839497',-2,0,5,1);
    }
    g.restore();
  }
  function fillWell(g,{can,level,state},t){
    const ease=(a,b)=>curva(intervalo(t,a,b)),lift=ease(.04,.26)-ease(.87,.99),
      reach=ease(.22,.39)-ease(.8,.92),tilt=ease(.35,.48)-ease(.73,.82),
      pour=intervalo(t,.43,.76),show=ease(.18,.35)-ease(.84,.99);
    g.save();g.scale(1.024,1.024);g.translate(619,254);
    if(state.x*1500>626)g.scale(-1,1);
    const x=15*reach,y=5-15*lift;
    const b=desenho(g,x,y,tilt*1.1),{forma:f,traço:l}=b;
    const [hx,hy]=b.ponto(0,-8);
    linha(g,borda,0,-21,hx,hy,2);linha(g,mel,0,-21,hx,hy);
    g.save();
    if(lift<.95){g.beginPath();g.rect(-20,-27,50,31);g.clip();}
    for(const side of [-1,1])l(aço,1,0,-8,6*side,-3);
    f(borda,-7,-4,7,-4,5,6,-5,6);f(pau,-6,-3,6,-3,4,5,-4,5);
    l(mel,2,-4,-2,-3,4);l(couro,2,3,-2,3,4);
    l(ferro,2,-5,3,5,3);l(aço,1,-5,3,4,3);
    l(ferro,3,-6,-3,6,-3);l(fio,1,-6,-4,6,-4);
    if(pour<1)l('#5bdcf5',2,-5+pour*9,-4,5,-4);
    g.restore();
    if(show>0){
      const u=31,v=15+R(7*(1-show)),lip=v-(can?2:8);
      g.save();g.globalAlpha=show;
      if(can)regador(desenho(g,u,v,0,.38),state.village.tools?.water);
      else{
        const d=desenho(g,u,v,0);
        d.traço(couro,2,-3,-5,-9,1);d.traço(mel,1,-9,1,-6,6);
        d.forma(borda,-3,-8,3,-8,3,-5,7,-2,7,5,4,8,-4,8,-7,5,-7,-2,-3,-5);
        d.forma('#24526b',-2,-6,2,-6,6,-1,6,4,3,7,-3,7,-6,4,-6,-1);
        const h=R(pour*9);
        if(h)px(g,'#35bde2',u-4,v+5-h,9,h);
        d.traço(fio,1,-4,-1,-4,2);d.traço(aço,1,-3,6,3,6);
        d.traço(mel,3,-3,-7,3,-7);d.traço(ouro,1,-3,-8,3,-8);
        if(pour===1)d.traço(pau,3,-1,-10,1,-10);
      }
      if(can){
        const max=globalThis.FerramentasRurais?.capacity(state.village)??5,n=level+R((max-level)*pour);
        px(g,borda,u-11,v+11,23,5);
        px(g,ferro,u-10,v+12,21,3);px(g,'#65eaff',u-10,v+12,R(n*21/max),3);
        g.save();
        if(state.x*1500>626){g.translate(2*u,0);g.scale(-1,1);}
        g.font='bold 6px "Segoe UI", system-ui, sans-serif';g.textAlign='center';
        g.lineWidth=1.5;g.strokeStyle=borda;g.strokeText(n+'/'+max,u,v+22);
        g.fillStyle=fio;g.fillText(n+'/'+max,u,v+22);g.restore();
      }
      if(t>.4&&t<.79){
        const [sx,sy]=b.ponto(6,-4);
        for(let i=0;i<=32;i++){
          const r=i/32;
          if(r>intervalo(t,.4,.45)||r<intervalo(t,.74,.79))continue;
          const xx=misturar(sx,u,r),yy=misturar(sy,lip,r*r);
          px(g,'#228dca',xx-1,yy,3,2);px(g,(i-R(t*95))%6===0?luz:'#83f2ff',xx,yy);
        }
        if(t>.45)for(let j=0;j<6;j++){
          const a=(t*10+j*.37)%1;
          px(g,j%2?fio:'#59cbff',u+(j%2?1:-1)*(2+a*6),lip-5*S(PI*a)+a*2,1,2);
        }
      }
      if(pour===1){const k=R(3*S(PI*intervalo(t,.76,.93)));px(g,luz,u+8-k,v-9,2*k+1);px(g,luz,u+8,v-9-k,1,2*k+1);}
      g.restore();
    }
    g.restore();
  }
  // Cada equipamento é desenhado no centro da sua célula. A animação só lê o
  // resultado da última irrigação, inclusive ao retomar a partida.
  const pipes=new WeakMap();
  function network(g,s,now){
    const v=s.village,all=v?.irrigation?.pieces;
    if(!all?.length)return;
    const area=globalThis.FazendaVisual?.room(s)||v.farmArea||'farm';
    const matrix=g.getTransform(),zoom=1.024;
    const visible=p=>{
      const x=matrix.e+p.x*matrix.a*zoom,y=matrix.f+p.y*matrix.d*zoom;
      return x>-80*matrix.a&&y>-60*matrix.d&&x<g.canvas.width+80*matrix.a&&y<g.canvas.height+90*matrix.d;
    };
    let state=pipes.get(v);
    const wing=area==='greenhouse'?v.glassRoom??0:null;
    if(!state||state.day!==s.day||state.all!==all||state.size!==all.length||state.area!==area||state.wing!==wing){
      const pieces=all.filter(p=>p.area===area&&(wing===null||(p.room??0)===wing));
      const grid=new Map(pieces.map(p=>[p.x+':'+p.y,p]));
      state={day:s.day,all,area,wing,size:all.length,pieces,grid,start:now};
      pipes.set(v,state);
    }
    const flow=now*.002,age=now-state.start;
    g.save();g.scale(zoom,zoom);
    for(const p of state.pieces){
      if(p.kind!=='channel'||!visible(p))continue;
      g.save();g.translate(p.x,p.y);
      const arms=[[32,0],[0,24],[-32,0],[0,-24]].filter(([x,y])=>state.grid.has((p.x+x)+':'+(p.y+y)));
      if(!arms.length)arms.push([-22,0],[22,0]);
      for(const [c,w] of [[borda,11],['#9e6934',9],['#ddae61',8],['#275065',6],['#318fad',4]]){
        for(const [x,y] of arms)linha(g,c,0,0,x/2,y/2,w);
      }
      for(const [x,y] of arms){
        const t=(flow*.46+p.id*.19)%1;
        linha(g,'#95ecf7',x*t*.44,y*t*.44,x*t*.44+x*.09,y*t*.44+y*.09);
        for(const sign of [-1,1])px(g,couro,x*.28+sign*Math.sign(y)*4,y*.28+sign*Math.sign(x)*4,2,2);
      }
      g.restore();
    }
    for(const p of state.pieces){
      if(p.kind==='channel'||!visible(p))continue;
      g.save();g.translate(p.x,p.y);
      px(g,'#2a241e55',-10,3,22,5);px(g,'#2a241e44',-8,7,16,2);
      const type=p.kind,working=p.lastUse===s.day;
      if(type==='tank'){
        // Reservatório de aduelas, cintas de ferro e tubo de nível.
        px(g,borda,-11,-16,23,21);px(g,borda,-8,-18,17,25);
        px(g,couro,-10,-15,21,19);px(g,pau,-9,-13,16,18);
        for(let i=-9;i<=7;i+=4){
          px(g,'#804024',i,-13,1,18);px(g,i<0?mel:'#d6873c',i+1,-13,1,18);
        }
        for(const y of [-11,1]){
          px(g,ferro,-11,y,23,3);px(g,aço,-10,y,20,1);
          px(g,fio,-8,y,4);px(g,borda,7,y+1);
        }
        px(g,couro,-9,-17,19,4);px(g,mel,-10,-15,21,2);
        px(g,'#1e3949',-8,-16,17,2);
        if(p.stock){px(g,'#5ed5ea',-7,-15,15);px(g,fio,-1+3*S(flow),-15,4);}
        px(g,borda,-3,-12,7,16);px(g,'#26485e',-2,-11,5,14);
        const h=R(14*p.stock/40);
        if(h){px(g,'#36c3dd',-2,3-h,5,h);px(g,fio,-2,3-h,5);}
        for(let i=0;i<3;i++)px(g,luz,-2,-1-3*i,2);
      }else if(type==='pump'){
        const lift=working?R(3*S(flow*3)):0;
        px(g,borda,-9,1,19,6);px(g,ferro,-8,2,17,4);px(g,aço,-8,2,17);
        px(g,borda,-6,-14,13,17);px(g,'#315548',-5,-13,11,15);
        px(g,'#4b9372',-4,-13,7,15);px(g,'#9cc78c',-4,-12,2,12);
        for(const y of [-12,-3]){px(g,couro,-6,y,13,3);px(g,mel,-5,y,11);}
        linha(g,borda,-1,-13,10,-18+lift,4);linha(g,pau,-1,-13,10,-18+lift,2);
        px(g,ouro,8,-19+lift,4,2);
        linha(g,ferro,-3,-9,-10,-9,5);px(g,aço,-11,-10,7,2);
        px(g,borda,-12,-10,4,6);px(g,fio,-11,-10,2,5);
        if(working)px(g,'#6debfa',-11,-4+R((flow*4)%8),2,2);
      }else{
        const [dark,mid,light]=ligas[type==='arcane'?4:type==='iron'?2:1];
        px(g,borda,-6,1,13,5);px(g,dark,-5,2,11,3);px(g,mid,-4,2,8,2);
        px(g,borda,-3,-9,7,13);px(g,mid,-2,-8,5,11);px(g,light,-2,-7,1,9);
        const r=working&&age<4000?flow*4:0;
        const u=R(7*C(r)),h=R(3*S(r));
        linha(g,borda,-u,-8-h,u,-8+h,5);linha(g,mid,-u,-8-h,u,-8+h,3);
        for(const d of [-1,1])px(g,light,d*u-1,-9+d*h,3,2);
        px(g,borda,-3,-12,7,7);px(g,mid,-2,-11,5,5);
        px(g,p.stock||working?'#91edfa':'#fabb4d',-1,-10,3,3);px(g,fio,-1,-10);
        if(working&&age<4000){
          const n=type==='simple'?4:8,len=type==='arcane'?2:1;
          for(let j=0;j<n;j++){
            const a=j*2*PI/n,dx=C(a)*32*len,dy=S(a)*24*len;
            for(let k=0;k<7;k++){
              const t=(age/760+k/7+j*.1)%1;
              if(age<760*t||age>3200+760*t)continue;
              const x=t*dx,y=misturar(-9,dy,t)-52*t*(1-t);
              px(g,'#68dbf2',x,y,2,2);px(g,fio,x,y);
            }
          }
        }
      }
      g.restore();
    }
    g.restore();
  }
  const api={icon,draw,held,liga:tier=>ligas[tier]||ligas[0],overWell,wellSurface,fillWell,network};globalThis.GestosRurais=api;
  if(typeof module!=='undefined')module.exports=api;
})();
