/* Vale de Dornécia, 1500 × 1000. A crista sobe para a direita, com topo
   iluminado a noroeste e o flanco leste escuro. A profundidade vem do pé. */
(()=>{
  'use strict';
  const sx=1536/1500,sy=1024/1000;
  const atlas=new Map(),catalogo=[];
  const seco=['#18171a','#292220','#392e29','#483c32','#5a5042','#6a6051','#807563','#948971','#b7a983','#e1cb99'];
  const umido=['#122024','#1c2527','#262d30','#333739','#424741','#535a54','#70716b','#86877c','#afa994','#dfd7bb'];
  function lapidar(g,id){
    let seed=177;
    for(const letra of id)seed=(Math.imul(seed,31)+letra.charCodeAt(0))>>>0;
    const rnd=n=>Math.floor((seed=(Math.imul(seed,1664525)+1013904223)>>>0)*n/4294967296);
    const r=(c,x,y,w=1,h=1)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
    const linha=(c,a,b)=>{
      const dx=b[0]-a[0],dy=b[1]-a[1],n=Math.max(1,Math.abs(dx),Math.abs(dy));
      for(let i=0;i<=n;i++)r(c,a[0]+dx*i/n,a[1]+dy*i/n);
    };
    function face(c,...p){
      const yy=p.map(v=>v[1]);
      for(let y=Math.min(...yy);y<=Math.max(...yy);y++){
        let l=Infinity,h=-Infinity;
        for(let a=p.at(-1),i=0;i<p.length;a=p[i++]){
          const b=p[i];
          if(y<Math.min(a[1],b[1])||y>Math.max(a[1],b[1]))continue;
          const x=a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]||1);
          l=Math.min(l,x);h=Math.max(h,x);
        }
        if(h>=l)r(c,Math.round(l),y,Math.round(h)-Math.round(l)+1);
      }
    }
    function mancha(c,x,y,w,h){
      for(let i=-h;i<=h;i++){
        const u=Math.round(w*Math.sqrt(1-i*i/((h+.15)**2)));
        r(c,x-u,y+i,u*2+1);
      }
    }
    function bloco(x,y,w,h,tom,cor){
      if(w<=7){mancha(cor[1],x,y-2,w>>1,2);r(cor[5],x-1,y-3,3,2);r(cor[8],x-1,y-4,2);return;}
      const tomDe=i=>cor[Math.min(9,Math.max(0,i+tom))];
      const d=Math.min(Math.floor(w*.52),Math.floor(h*.57));
      const pt=(a,b)=>[Math.round(x+(a-.5)*w),Math.round(y-h+b*d)];
      const A=pt(.34+rnd(23)/100,0),B=pt(.71+rnd(15)/100,.13),C=pt(.97,.48),D=pt(.64+rnd(12)/100,.9),
        E=pt(.23,1),F=pt(.03,.55),H=pt(.22,.16);
      const L=[F[0]-1,y-Math.round(d*.4)],M=[E[0]+rnd(4)-2,y-1],N=[D[0]+rnd(4)-2,y-2],O=[C[0],L[1]-2];
      face(tomDe(2),F,C,O,N,M,L);face(tomDe(4),F,E,M,L);face(tomDe(3),E,D,N,M);
      const P=[D[0]-rnd(5)-2,y-3-rnd(Math.max(1,h-d-4))];
      face(tomDe(4),E,D,P,[M[0]+1,y-4]);
      face(tomDe(5),E,pt(.52,.8),[M[0],y-4]);
      face(tomDe(5),H,A,B,C,D,E,F);
      face(tomDe(6),A,B,pt(.48,.67),E,F,H);
      face(tomDe(7),H,A,pt(.47,.32),F);face(tomDe(7),B,pt(.85,.45),pt(.59,.7));
      linha(tomDe(8),F,E);linha(tomDe(7),E,D);linha(tomDe(5),D,C);
      linha(tomDe(2),D,N);linha(tomDe(3),E,M);
      for(let j=0;j<w*h/22;j++){
        const u=x-Math.floor(w*.39)+rnd(Math.floor(w*.77)),v=y-h+Math.ceil(.35*d)+rnd(Math.max(1,h-d-1));
        const topo=v<y-h+d*.75,valor=topo?6:u>x+w*.2?2:4;
        r(tomDe(valor+rnd(3)-1),u,v,1+rnd(3),1+rnd(2));
      }
      if(w>17&&h>23){
        for(let i=0;i<2;i++){
          const mid=Math.round(E[1]+(M[1]-E[1])*(i+1)/3);
          const Q=[L[0]+1,mid-3],R=[M[0]+2,mid],S=[N[0],mid-3],T=[O[0],mid-7];
          face(tomDe(2),Q,R,S,[S[0],mid], [Q[0],mid+2]);
          linha(tomDe(1),Q,R);linha(tomDe(1),R,S);linha(tomDe(1),S,T);
          linha(tomDe(6),[R[0],mid+2],[R[0]+3,mid+1]);
          linha(tomDe(2),[R[0]+3,mid-1],[R[0]+5,mid-6]);
        }
      }
      const q=Math.round((A[0]+B[0])/2);
      linha(tomDe(4),[q,A[1]+1],[q-2,A[1]+3]);linha(tomDe(5),[q-2,A[1]+3],[q+1,D[1]-1]);
      if(w>15){
        const y0=Math.floor((M[1]+E[1])/2),u=M[0]+rnd(4);
        linha(tomDe(2),[u,y0],[u+3,y0-4]);linha(tomDe(6),[u+1,y0],[u+3,y0-2]);
        r(tomDe(9),E[0]+2,E[1]-1,3);r(tomDe(8),H[0],H[1],2);
      }
      const borda=[A,B,C,O,N,M,L,F,H,A];
      for(let i=1;i<borda.length;i++)linha(cor[i>=8?3:1],borda[i-1],borda[i]);
    }
    function pedra(p,inverno){
      const w=p.w-2,h=p.pe-p.y-1,x=w>>1,y=h+1,cor=p.rio?umido:seco;
      mancha('#170e1659',x+1,y-1,x,Math.max(1,Math.min(5,w>>3)));
      const grande=w>36&&h>26;
      if(h>1.6*w){
        // Os estratos se sobrepõem em alturas diferentes, quebrando as linhas verticais.
        let base=0;
        while(base<h){
          const largura=w-3-rnd(5),altura=Math.min(h-base,Math.round(w*(.84+rnd(173)/100)));
          const fim=h-base-altura<w*.5?h:base+altura;
          const centro=x+1+rnd(w-largura+1)-((w-largura)>>1);
          bloco(centro,fim+1,largura,fim-base+(base?7+rnd(6):0),rnd(3)-1,cor);
          if(base&&rnd(3)===1){
            for(let j=0;j<9;j++){
              const a=centro-6+rnd(11),b=base+1+rnd(5);
              r(inverno?'#a0bac2':'#344020',a,b,2,2);
              r(inverno?'#eaf6fe':'#66732a',a,b-1,2);
            }
          }
          base=fim;
        }
        bloco(x+5-rnd(10),y+1,Math.floor(w*.63),Math.floor(w*.49)+rnd(6),0,cor);
      }else if(w>76){
        for(let i=0;i<4;i++){
          const local= Math.round(w*(i+.5)/4);
          bloco(local,y-4,Math.round(w*.29),Math.round(h*(.63+.28*Math.sin((i+.6)*.93))),i===3?-1:0,cor);
        }
        for(let i=0;i<3;i++)bloco(Math.round(w*(i+1)/4),y,Math.round(w*.26),Math.round(h*(.37+.13*Math.cos(i))),0,cor);
      }else if(grande){
        bloco(x+Math.round(w*.24),y-4,Math.round(w*.44),Math.round(h*.69),-1,cor);
        bloco(x- Math.round(w*.11),y-2,Math.round(w*.6),h-3,0,cor);
        bloco(Math.round(w*.17),y,Math.round(w*.28),Math.round(h*.4),0,cor);
        bloco(Math.round(w*.64),y+1,Math.round(w*.33),Math.round(h*.44),0,cor);
      }else bloco(x+1,y,w-1,h,0,cor);
      const musgo=p.musgo||p.id.includes('musgo')||rnd(3)!==0;
      if(w>=14&&musgo){
        // Líquen na face iluminada e ramos descendo pelas juntas da escarpa.
        const tons=inverno?['#576971','#7b8d99','#b8d2db','#e1f6fa','#fbffff']:
          ['#253313','#394c17','#596b1c','#819325','#bbbc3d'];
        g.save();g.globalCompositeOperation='source-atop';
        const n=Math.max(1,Math.round(h/30));
        for(let j=0;j<n;j++){
          const a=Math.round(w*(.16+rnd(51)/100)),b=Math.round(h*(j+.22)/n);
          const rx=Math.min(13,Math.round(w*.25)),ry=2+rnd(4);
          for(let k=0;k<rx*2;k++){
            const u=a+rx-rnd(2*rx),v=b+rnd(ry);
            const d=rnd(4)===0?rnd(p.rio?3:10):0;
            r(tons[0],u,v,2,4+d);
            r(tons[1],u,v,2,3+d);
            r(tons[2],u,v-1,3,3);
            r(tons[3],u,v-1,2);
            if(rnd(3)===0)r(tons[4],u,v-2,2);
          }
        }
        g.restore();
      }
      if(p.rio){
        // Líquen rente às fendas laterais e cascalho na linha úmida da base.
        const lado=rnd(2)?1:-1;
        for(let j=0;j<Math.floor(w*.45);j++){
          const a=x+lado*(Math.round(w*.22)+rnd(5)),b=y-2-rnd(5);
          r('#222918',a,b,3,3);r(inverno?'#77949a':'#526121',a,b,2,2);
          if(j%2)r(inverno?'#d4e7ec':'#a2a344',a,b-1);
        }
        for(let j=0;j<4;j++){
          const a=x+Math.round(w*(j-1.5)*.26),b=y-1+rnd(3);
          r('#112a28ab',a-2,b,5,2);
          r(j%2?'#756e50':'#424839',a-1,b,3);
          if(j%2)r('#a69c76',a-1,b-1);
        }
      }
      if(w<=76&&inverno){
        const cx=x-(grande?Math.round(w*.1):0),cy=grande?8:3;
        for(let i=0;i<w*.6;i++){
          const a=cx+rnd(Math.max(2,w>>1))-(w>>2),b=cy+rnd(Math.max(2,Math.min(7,h>>2)));
          r('#a0bac2',a,b,2,2);
          r('#e7f7fe',a,b-1,2);
        }
      }
    }
    function portal(p,t,inverno){
      const esc='#211716',ferro='#4b4040',metal='#8b8376',ouro='#df9b46';
      function caixa(x,y,w,h,c,b){
        r(esc,x,y,w,h);r(c,x+1,y+1,w-2,h-2);
        r(b,x+1,y+1,w-2,1);r(b,x+1,y+2,1,h-3);
        r('#17131978',x+2,y+h-3,w-3,2);
      }
      function barrote(x,y,w,h){
        caixa(x,y,w,h,'#784321','#b87a34');
        for(let j=0;j<12;j++){
          const a=x+2+rnd(w-4),b=y+2+rnd(h-4),l=2+rnd(8);
          r(rnd(2)?'#542b1c':'#925122',a,b,w<h?1:Math.min(l,x+w-2-a),w<h?Math.min(l,y+h-2-b):1);
        }
      }
      function cintar(x,y,w){
        caixa(x,y,w,6,ferro,metal);r('#f5d595',x+2,y+2,2,2);r('#c69751',x+w-4,y+2,2,2);
      }
      if(p.id==='quadro-mina'){
        for(const x of [2,46])barrote(x,8,7,43);
        caixa(4,6,48,36,'#69371e','#a7612c');barrote(1,3,55,8);barrote(4,38,48,6);
        for(const [x,y,w,h] of [[8,15,10,14],[21,12,12,11],[32,16,15,17],[14,25,12,11]]){
          r('#38261e',x+1,y+2,w,h);r('#d4ae70',x,y,w,h);r('#f4dea5',x+1,y,w-2,h-2);
          for(let j=3;j<h-2;j+=3)r('#927042',x+2,y+j,w-5,1);
          r('#613824',x+(w>>1),y,2,2);
        }
        if(inverno)r('#e6f5ff',2,2,53,3);
        return;
      }
      // A trilha continua entre as ombreiras e escurece para dentro da galeria.
      r('#0e0b0b',9,16,64,43);
      for(let y=54;y<84;y++){
        const d=y-54,w=20+Math.min(6,d>>1);
        for(let x=40-w;x<=40+w;x++){
          const fade=Math.min(1,(30-d)/11)*(1-Math.max(0,Math.abs(x-40)-20)/7);
          if(rnd(100)>=fade*100)continue;
          const k=Math.min(6,Math.floor((d+rnd(5))/5));
          r(['#110d0b','#21150f','#352114','#503118','#78491f','#9c642d','#c38d42'][k],x,y);
        }
      }
      for(let i=0;i<24;i++){
        const x=22+rnd(35),y=67+rnd(14);
        r('#49271277',x,y,2,1);r('#ffd07755',x,y-1);
      }
      for(const side of [1,-1]){
        g.save();if(side<0){g.translate(81,0);g.scale(-1,1);}
        face(esc,[10,42],[10,17],[35,17]);face('#724423',[11,36],[11,18],[30,18]);
        linha('#d19245',[13,32],[27,18]);
        barrote(6,15,12,64);cintar(4,23,16);cintar(4,60,16);
        caixa(3,69,17,11,'#4b3930','#9b865e');
        bloco(6,81,12,10,0,seco);bloco(16,82,9,7,0,seco);
        r('#613214',5,43,9,3);caixa(3,37,7,12,ferro,ouro);
        r('#fa9321',4,39,5,7);r('#fff5ae',5,40,3,5);
        g.restore();
      }
      barrote(1,14,80,13);for(const x of [7,31,41,62])caixa(x,13,8,15,ferro,metal);
      for(let i=0;i<8;i++)bloco(8+i*9,16,11,8+rnd(6),0,seco);
      if(inverno)for(let i=0;i<8;i++)r('#e0f3fb',4+i*9,4+rnd(4),9,3);
    }
    return {pedra,portal};
  }
  // Cada linha acompanha o pé visível da escarpa na referência. A altura
  // varia por coluna e por camada para manter o desnível atrás das copas.
  function incluir(id,x,pe,w,h,rio=false,musgo=false){
    const cx=w>>1,rx=Math.max(2,Math.floor(w*.41)),ry=Math.max(2,Math.min(10,h>>2));
    catalogo.push({id,tipo:'rocha',nome:'Pedra do vale · '+id,x:x-cx,y:pe-h,w,h:h+5,pe,cx,rx,ry,rio,musgo});
  }
  const escarpas=[
    [[191,87,80],[282,120,139],[393,112,144],[487,122,167],[560,139,137],[640,154,174],[743,132,157],[810,98,164],[914,92,116]],
    [[202,112,44],[286,133,74],[344,121,90],[420,134,65],[484,155,81],[552,164,119],[620,161,87],[659,150,63],[751,169,121],[794,171,66]],
    [[832,124,50],[893,133,71],[935,116,88]],
    [[1071,44,75],[1151,61,111]],
    [[1197,97,48],[1242,77,63],[1316,79,119],[1373,125,76],[1414,118,58]],
    [[1401,184,36],[1447,229,101],[1498,255,127]]
  ];
  for(const [i,path] of escarpas.entries()){
    let n=0;
    for(let j=1;j<path.length;j++){
      const [x,y,h]=path[j-1],[X,Y,H]=path[j],count=Math.ceil((X-x)/22);
      for(let k=0;k<count;k++){
        const f=k/count,col=Math.round(x+(X-x)*f),pe=Math.round(y+(Y-y)*f)+Math.round(4*Math.sin(n*5)),
          alto=Math.round(h+(H-h)*f)+Math.round(12*Math.sin(n*4));
        if(i===4&&col>1234&&col<1291)continue;
        incluir('escarpa-'+i+'-'+n,col,col>=290&&col<=472?Math.min(125,pe):pe,29+Math.round(11*(1+Math.cos(n*2.16+i))),alto,false,(++n+i)%4===0);
      }
    }
  }
  const morros=[
    [63,125,57,81],[232,219,31,30],[124,303,33,36],[81,381,21,22],[149,386,27,23],
    [51,547,26,22],[88,569,31,27],[180,558,27,19],[219,564,27,26],[127,676,55,32],
    [20,801,72,76],[68,887,53,44],[143,768,22,20],[194,840,94,68],[191,854,59,56],
    [293,958,148,82],[259,955,71,59],[341,961,57,67],[358,992,55,44],[414,932,30,22],
    [503,1000,103,78],[543,977,47,45],[836,919,112,92],[862,934,48,51],[873,958,39,42],
    [998,962,55,64],[1105,906,47,37],[1144,1001,88,61],[1187,1008,41,58],[1418,1017,84,68],
    [1478,886,76,83],[1394,866,58,59],[1349,851,88,78],[1297,843,40,46],[1266,934,54,63],
    [1232,886,57,53],[1341,780,60,59],[1429,762,57,65],[1441,665,41,65],[1394,574,58,63],
    [1416,525,31,31],[1370,418,59,55],[1471,412,54,59],[1393,271,27,34],[1118,153,42,42]
  ];
  for(const [i,a] of morros.entries())incluir('morro-'+i,...a,false,i%3===1);
  // Sem degraus minerais nas passagens do cais e da ponte.
  const margem=[
    [1226,142,18],[1219,117,31],[1236,96,21],[1286,122,21],[1303,139,24],[1315,151,26],
    [1250,165,24],[1260,193,21],[1312,204,31],[1269,239,24],[1327,228,24],[1345,233,29],[1333,251,25],
    [1337,274,25],[1350,295,25],[1336,324,24],[1285,308,26],[1276,339,24],[1283,353,20],
    [1266,379,20],[1270,403,15],[1257,420,15],[1326,398,22],[1338,417,16],
    [1251,486,13],[1329,513,25],[1249,540,20],[1232,558,26],[1294,576,22],[1317,550,28],
    [1186,568,14],[1089,574,15],[1066,574,24],[1024,582,17],[947,589,17],[935,603,15],
    [939,611,22],[924,623,27],[917,639,17],[927,687,20],[952,701,16],[960,720,24],
    [962,762,31],[1001,773,25],[1061,804,25],[1107,806,21],[1175,803,33],[1221,798,25],
    [1249,788,24],[1279,776,29],[1307,767,27],[1384,716,25],[1373,697,18],[1380,626,25],[1404,611,36]
  ];
  for(const [i,[x,y,d]] of margem.entries())incluir('seixo-margem-'+i,x,y,d,Math.round(d*.87),true,i%6===1);
  const cascalho=[[88,549],[143,530],[177,553],[200,557],[225,548],[95,670],[147,666],[194,759],[389,763],[417,144],[459,159],[488,161],[520,159],[547,171],[627,166],[683,151],[742,174],[770,186],[830,158],[916,140],[977,546],[946,594],[1106,560],[1183,560],[1232,405],[1358,408]];
  for(const [i,[x,y]] of cascalho.entries())for(let j=0;j<4;j++)
    incluir('fragmento-'+i+'-'+j,x+j*5,y+Math.round(Math.sin(i+j)*4),5+(i+j*3)%6,5+(i+j)%5);
  const reduzido=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  function corrente(g,p,t){
    const dentro=globalThis.SoloVale?.molhado;
    if(!dentro)return;
    const x=p.x+p.cx,y=p.pe,w=Math.floor(p.w*.45);
    // A corrente dobra na face de montante e deixa dois rastros rumo à foz.
    const rio=y<600&&x>1200;
    const tempo=reduzido?.matches?0:(t||0);
    const pixel=(cor,a,b)=>{
      if(!dentro(a,b))return;
      g.fillStyle=cor;g.fillRect(a,b,1,1);
    };
    g.save();g.scale(sx,sy);
    for(let u=-w;u<=w;u++){
      const h=Math.round(3*(u/w)**2),a=x+u,b=y-3-h;
      if(!dentro(a,y))continue;
      for(let j=0;j<=5+h;j++)pixel(j<2?'#092f3e91':'#075065af',a,b+j);
      pixel('#329296',a,b+2);
      if(Math.sin(u*.6+tempo*3+x)>.2)pixel('#90d8c8',a,b+1);
    }
    for(const lado of [-1,1])for(let i=0;i<3;i++){
      const passo=(tempo*(rio?10:3)+x+i*7+lado*3)%21;
      const a=x+lado*Math.round(w-1+2*Math.sin(passo*.24));
      const b=y-9+Math.floor(passo);
      for(let j=0;j<4;j++){
        const cor=j===1?'#a3e4daaa':'#52b6bb99';
        if(rio)pixel(cor,a-(b>y+1?1:0),b+j);
        else pixel(cor,a+j-2,y+2+Math.floor(passo*.22));
      }
    }
    g.restore();
  }
  function desenhar(g,p,s,t){
    const inverno=Math.floor(((s?.day||1)-1)/28)%4===3;
    const key=p.id+'/'+inverno;
    let c=atlas.get(key);
    if(!c){
      c=document.createElement('canvas');c.width=p.w+6;c.height=p.h+10;
      const ctx=c.getContext('2d');ctx.translate(2,2);
      const art=lapidar(ctx,p.id);
      if(p.id==='entrada-mina'||p.id==='quadro-mina')art.portal(p,t,inverno);
      else art.pedra(p,inverno);
      atlas.set(key,c);
    }
    g.save();g.imageSmoothingEnabled=false;
    const agua=(p.rio||p.tipo==='pedra')&&globalThis.SoloVale?.molhado?.(p.x+p.cx,p.pe);
    if(agua){
      // A linha de água permanece na âncora de colisão mesmo quando a peça é movida.
      const corte=Math.min(8,Math.floor(p.w*.23)),h=p.pe-p.y+2-corte;
      g.drawImage(c,0,0,c.width,h,(p.x-2)*sx,(p.y-2+corte)*sy,c.width*sx,h*sy);
    }else g.drawImage(c,(p.x-2)*sx,(p.y-2)*sy,c.width*sx,c.height*sy);
    if(agua) corrente(g,p,t);
    if(p.id==='entrada-mina'){
      for(const dx of [6,75]){
        const x=(p.x+dx)*sx,y=(p.y+43)*sy;
        const luz=g.createRadialGradient(x,y,1,x,y,16+Math.sin((t||0)*6+dx));
        luz.addColorStop(0,'#ffbe4299');luz.addColorStop(1,'#ff821700');
        g.fillStyle=luz;g.fillRect(x-18,y-18,36,36);
      }
    }
    g.restore();
  }
  function bloqueiaBase(p,x,y,rx,ry){
    return p.w>=13&&((x-p.x-p.cx)/(rx+p.rx))**2+((y-p.pe+2)/(ry+p.ry))**2<1;
  }
  const api={desenhar,catalogo,bloqueiaBase};
  globalThis.RochasVale=api;if(typeof module!=='undefined')module.exports=api;
})();
