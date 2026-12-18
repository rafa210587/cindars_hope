'use strict';
// Textura de solo baseada em distâncias a curvas poligonais. Cada mapa guarda apenas as linhas de autoria.
(()=>{
 const W=1500,H=1000;
 const padrao=()=>({tracas:'',semente:0,trilha:39,rio:34,densidade:37000});
 const ok=(cond,msg)=>{if(!cond)throw Error('Terreno · '+msg)};
 const inteiro=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
 const limite=(n,max)=>Math.min(max,Math.max(0,n));
 const objeto=x=>x&&typeof x==='object'&&!Array.isArray(x);
 function ler(s){
   ok(typeof s==='string'&&s.length<=32000,'lista de caminhos muito longa.');
   if(!s.trim())return [];
   let custo=0,lagos=0;
   const linhas=s.trim().split(/\r?\n/).filter(l=>l.trim());
   ok(linhas.length<=200,'limite de 200 traçados.');
   return linhas.map((l,i)=>{
     const [tipo,...pares]=l.trim().split(/\s+/),msg='confira a linha '+(i+1)+'.';
     ok(['trilha','rio','lago'].includes(tipo)&&pares.length>=2&&pares.length<=512,msg);
     if(tipo==='lago')ok(pares.length===2&&++lagos<=32,msg);
     const pontos=pares.map((t,j)=>{
       ok(/^\d{1,4},\d{1,4}$/.test(t),msg);
       const [x,y]=t.split(',').map(Number),min=tipo==='lago'&&j?1:0;
       ok(inteiro(x,min,W)&&inteiro(y,min,H),msg);return [x,y];
     });
     for(let j=1;j<pontos.length;j++){
       const [x,y]=pontos[j-1],[u,v]=pontos[j];
       custo+=(Math.abs(x-u)+220)*(Math.abs(y-v)+220);
     }
     ok(custo<=180000000,'divida os traçados em mapas menores.');
     return {tipo,pontos};
   });
 }
 function validar(p){
   if(p.chao53===undefined)return;
   ok(objeto(p.chao53),'coleção inválida.');
   for(const [id,a] of Object.entries(p.chao53)){
     ok(p.mapas.some(m=>m.id===id)&&objeto(a)&&inteiro(a.semente,0,99999)&&inteiro(a.trilha,2,150)&&inteiro(a.rio,2,150)&&inteiro(a.densidade,0,100000),'confira as medidas de '+id+'.');
     ok((a.urbano===undefined||a.urbano===true)&&(a.campo===undefined||a.campo===true)&&!(a.urbano&&a.campo),'modo inválido.');(a.campo?lerCampo:a.urbano?lerCidade:ler)(a.tracas);
   }
 }
 function distancias(curvas,tipo,pad){
   const d=new Float32Array(W*H).fill(1e6);
   for(const c of curvas)if(c.tipo===tipo)for(let j=1;j<c.pontos.length;j++){
     const [x,y]=c.pontos[j-1],[u,v]=c.pontos[j],dx=u-x,dy=v-y,den=dx*dx+dy*dy||1;
     const x0=limite(Math.min(x,u)-pad,W-1),x1=limite(Math.max(x,u)+pad,W-1);
     const y0=limite(Math.min(y,v)-pad,H-1),y1=limite(Math.max(y,v)+pad,H-1);
     for(let b=y0;b<=y1;b++)for(let a=x0;a<=x1;a++){
       const f=limite(((a-x)*dx+(b-y)*dy)/den,1),rx=a-x-f*dx,ry=b-y-f*dy,i=a+b*W;
       d[i]=Math.min(d[i],rx*rx+ry*ry);
     }
   }
   return d;
 }
 const paleta=s=>s.split(' ').map(hex=>0xff000000|parseInt(hex.slice(4,6)+hex.slice(2,4)+hex.slice(0,2),16));
 const relva=[
   '172e1e 243e20 334c20 475b20 52691f 647920 748525 81952c 91a538 a4b33e b4bc50 bdc466',
   '203319 384817 48581b 59651c 68751e 768326 858e28 94992d a3a83a b7b546 ccc456 d6d571',
   '3e341d 544320 654d1d 745824 836323 946e2a a07c2a b78d32 c99d3f d2a44a e3b665 e9c772',
   '526888 607c98 7894a9 8fa9bc a3bccd b4ceda c5dbe4 d0e6f0 dcecf4 e3f1f9 ecf8ff f5ffff'
 ].map(paleta);
 const cor=(p,i)=>p[limite(Math.floor(i),p.length-1)];
 const ruido=(x,y,seed)=>{
   const m=Math.imul(x+seed,374761393)+Math.imul(y,668265263),h=Math.imul(m^(m>>>13),1274126177);
   return ((h^(h>>>16))>>>0)/4294967296;
 };
 function malha(x,y,l,s){
   const a=Math.floor(x/l),b=Math.floor(y/l),fx=x/l-a,fy=y/l-b;
   return (ruido(a,b,s)*(1-fx)+ruido(a+1,b,s)*fx)*(1-fy)+(ruido(a,b+1,s)*(1-fx)+ruido(a+1,b+1,s)*fx)*fy;
 }
 function gerar(g,a,periodo){
   const curvas=ler(a.tracas),lagos=curvas.filter(c=>c.tipo==='lago').map(c=>c.pontos);
   const terra=distancias(curvas,'trilha',Math.ceil(a.trilha/2)+12),rio=distancias(curvas,'rio',Math.ceil(a.rio/2)+37);
   const grama=relva[periodo],neve=periodo===3;
   const seco=paleta(neve?'5b6571 7a8184 8b9090 a3988a b6aa91 c9bfa7 d4ceb6 ddd9c2':'6d4b23 845923 996828 b47a2f cb8f39 d99f47 e2ac56 efbd6a');
   const agua=paleta(neve?'1b3d5b 234e70 2a5b7f 356f91 4685a3 5c9ab9 80b9d0 96d4ea':'083347 073e53 054660 05536b 075e75 106c77 1a8485 3e9a8c');
   const mapa=g.createImageData(W,H),pixels=new Uint32Array(mapa.data.buffer),s=a.semente;
   const raio=a.trilha/2,leito=a.rio/2;
   function lago(x,y){
     let m=1e6;
     for(let j=0;j<lagos.length;j++){
       const l=lagos[j];m=Math.min(m,((x-l[0][0])/l[1][0])**2+((y-l[0][1])/l[1][1])**2);
     }
     return m;
   }
   for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){
     const u=malha(x,y,35,s),v=malha(x,y,7,s),n=ruido(x>>1,y>>1,s),k=ruido(x,y,s);
     const margem=Math.min((Math.sqrt(lago(x,y))-1)*125,Math.sqrt(rio[i])-leito-8*u)+(v-.5)*5+(u-.5)*11+(n-.5)*3;
     if(margem<0){
       pixels[i]=cor(agua,1+1.3*u+2*ruido(x>>2,y>>1,s)+Math.max(0,4+margem*.26)+(k>.97?.9:0));continue;
     }
     const d=Math.sqrt(terra[i])+u*7+v*5+n*3;
     const erosao=d>raio-5.5&&d<raio+5.5?ruido(x>>2,y>>1,s)*4+n*2+k*1.6-3.8:0;
     if(d+erosao<raio){
       const pedra=ruido(x>>2,Math.floor(y/3),s)<.057;
       pixels[i]=cor(seco,2.7+v*1.6+n*1.5+k*.7+u*1.2-Math.max(0,d-(raio-6.5))*.48-(pedra?2.1:0));continue;
     }
     const luz=limite((Math.min(x-75,W-80-x,y-119,H-160-y)+u*60)/92,1);
     const tom=1.3+u*3.3+v*2.4+n*1.9+k*.9-4.1*(1-luz)+malha(x,y,17,s);
     pixels[i]=cor(grama,tom-Math.max(0,7-margem)*.65-Math.max(0,raio+3.5-d)*.27);
   }
   g.putImageData(mapa,0,0);
   const detalhe=(cor,x,y,w,h)=>{g.fillStyle=cor;g.fillRect(x,y,w,h)};
   for(let i=0;i<a.densidade;i++){
     const x=Math.floor(ruido(i,2,s)*W),y=Math.floor(ruido(i,3,s)*H),j=y*W+x,l=lago(x,y);
     if(rio[j]<(leito+13)**2||l<1.09){
       if(l<.84||rio[j]<210*(leito/17)**2)detalhe(i%8?'#24425b33':'#74dcd25c',x,y,3+i%6,1);
     }else if(terra[j]>230*(raio/19.5)**2){
       const h=2+i%3;
       detalhe('#292a1638',x,y,3,1);detalhe('#24392242',x+1,y-h,1,h);
       detalhe(neve?'#ffffffac':'#f4ee864f',x,y-h,1,h-1);
       if(i%2)detalhe('#e5da8054',x+2,y-h+1,1,h-1);
     }else if(i%4===0){
       detalhe('#67402269',x,y,3,1);detalhe('#ffe59696',x+1,y-1,3,1);
     }
   }
 }

 // Malha urbana. A unidade do editor corresponde a 2 × 2 pixels da textura.
 const urbanas={rua:'Rua de terra',pedra:'Rua de pedra',jardim:'Jardim',acesso:'Acesso',passeio:'Calçada',praca:'Praça',guia:'Meio-fio',flores:'Flores',soleira:'Soleira'};
 const oval=k=>['lago','praca','flores'].includes(k);
 function lerCidade(s){
   ok(typeof s==='string'&&s.length<=64000,'lista urbana muito longa.');
   if(!s.trim())return [];
   let custo=0,plantas=0,pracas=0;
   const linhas=s.trim().split(/\r?\n/).filter(l=>l.trim());
   ok(linhas.length<=500,'limite de 500 traçados.');
   return linhas.map((l,i)=>{
     const msg='confira a linha urbana '+(i+1)+'.';
     const [tipo,w,a,...pares]=l.trim().split(/\s+/),largura=+w,inclinacao=+a;
     ok(Object.hasOwn(urbanas,tipo)&&inteiro(largura,1,80)&&inteiro(inclinacao,-10,10)&&pares.length>=2&&pares.length<=256,msg);
     const pontos=pares.map((par,j)=>{
       const [x,y]=par.split(',').map(Number),min=oval(tipo)&&j?1:0;
       ok(/^\d{1,4}(?:\.5)?,\d{1,4}$/.test(par)&&x>=min&&x<=1250&&y>=min&&y<=880&&(tipo==='soleira'||Number.isInteger(x)),msg);
       return [x,y];
     });
     if(oval(tipo)||tipo==='soleira')ok(pontos.length===2,msg);
     if(tipo==='flores')plantas+=pontos[1][0]*pontos[1][1];
     if(tipo==='praca')ok(++pracas<=32,msg);
     for(let j=1;j<pontos.length;j++){
       const [x,y]=pontos[j-1],[u,v]=pontos[j];
       custo+=(Math.abs(x-u)+184)*(Math.abs(y-v)+184);
       if(tipo==='jardim')plantas+=Math.ceil(Math.hypot(x-u,y-v)/10)*largura*(largura+2);
     }
     ok(custo<=120000000&&plantas<=500000,'reduza a extensão dos traçados urbanos.');
     return {tipo,largura,inclinacao,pontos};
   });
 }
 function via(linhas,tipo){
   const d=new Float32Array(1250*833).fill(-100);
   for(const l of linhas)if(l.tipo===tipo)for(let j=1;j<l.pontos.length;j++){
     const [x,y]=l.pontos[j-1],[u,v]=l.pontos[j],dx=u-x,dy=v-y,r=l.largura,pad=r+12;
     const first=Math.max(0,Math.min(x,u)-pad),last=Math.min(1249,Math.max(x,u)+pad),den=dx*dx+dy*dy||1;
     for(let b=Math.max(0,Math.min(y,v)-pad);b<=Math.min(832,Math.max(y,v)+pad);b++)for(let a=first;a<=last;a++){
       const z=limite(((a-x)*dx+(b-y)*dy)/den,1),i=a+1250*b;
       d[i]=Math.max(d[i],r-Math.sqrt((x+z*dx-a)**2+(y+z*dy-b)**2));
     }
   }
   return d;
 }
 const tonsCidade=[
   '18301f 274822 396029 4f782e 689338 85ae42 a0c358 b4d971 d1e991',
   '30391a 39451e 485320 576225 626d29 717c2d 818931 929b3b a8ac47',
   '382e1c 4a381e 5c4622 6f5328 805e2a 906d30 ad8037 c6913a dfa344',
   '58778f 7693a8 90acbf adc7da c6ddec def0fa eefaff f6fcff fffffa'
 ];
 function gerarCidade(g,a,e){
   const linhas=lerCidade(a.tracas),rua=via(linhas,'rua'),pedra=via(linhas,'pedra'),verde=via(linhas,'jardim');
   const acesso=via(linhas,'acesso'),passeio=via(linhas,'passeio'),pracas=linhas.filter(l=>l.tipo==='praca');
   const mapa=g.createImageData(2500,1666),dados=new Uint32Array(mapa.data.buffer);
   const dot=(x,y,c)=>dados[x+2500*y]=c;
   const folha=paleta(tonsCidade[e]),barro=paleta('796035 97713a aa8041 bc944c caa159 d1aa60 dab76e e2c17d ebcb87');
   const laje=paleta(e===3?'536073 647282 798894 929da9 a9b3bb bbc4ca c9d2da dce5ea ecf5f9':'614c35 806342 957651 a68860 b49870 bea47d c7ad85 d2bb91 e1cca5');
   const [rosa,branco,lilas,base,caule,luz,miolo,ocre,ouro]=paleta('ffacca fff4dc d6b0ff 315326 44752c 85bf48 ffbd42 a3421e e7a43b');
   const idx=n=>limite(Math.floor(n),8),seed=a.semente;
   function h(x,y){
     const m=Math.imul(x+seed,1597334677)^Math.imul(y,3812015801),v=Math.imul(m^(m>>>16),0x45d9f3b);
     return ((v^(v>>>16))>>>0)/4294967296;
   }
   function amostra(x,y,t){
     const i=Math.floor(x/t),j=Math.floor(y/t),fx=x/t-i,fy=y/t-j;
     return (h(i,j)*(1-fx)+h(i+1,j)*fx)*(1-fy)+(h(i,j+1)*(1-fx)+h(i+1,j+1)*fx)*fy;
   }
   function ladrilho(x,y,v,f,u,k,p){
     const b=y+Math.round(3*v+2*f),linha=Math.floor(b/8),a=x+Math.floor(h(linha,5)*13);
     const inicio=i=>10*i+Math.floor(h(linha,i)*4);
     let i=Math.floor(a/10);if(a<inicio(i))i--;
     const l=inicio(i),r=inicio(i+1),dx=Math.min(a-l,r-a-1),dy=b%8;
     const cor=idx(2.5+h(linha,i)*1.9+v*1.7+u+Math.min(0,k-6)*.38);
     const junta=dy===7||dx===0&&(a===l||dy===0||dy>=5)||dx===1&&(dy===0||dy===6);
     const relevo=dy===0||a===l+1&&dy<5?1:dy>=6||a===r-1?-1:0;
     return laje[idx(cor+(junta?-2:relevo)-(p<.09?1:0))];
   }
   for(let y=0,n=0;y<833;y++)for(let x=0;x<1250;x++,n++){
     const X=x*2,Y=y*2,r=h(x,y),p=h(y+7,x),v=amostra(x,y,26),u=amostra(x,y,6),f=amostra(x,y,3);
     const onda=(u-.5)*5+(f-.5)*2+(r-.5)*2;
     const d=Math.max(acesso[n]+onda*.25,Math.min(rua[n]+onda,-verde[n]+onda*.5));
     let superficie=pedra[n];
     for(const pr of pracas){
       const [c,b]=pr.pontos;
       superficie=Math.max(superficie,50*(1-((x-c[0])/b[0])**2-((y-c[1])/b[1])**2));
     }
     const k=Math.max(passeio[n]+onda*.14,Math.min(superficie+onda*.6,-verde[n]+onda*.3));
     const sombra=limite(Math.max((y-676)/47,(94-y)/58,(x-1178)/44),1);
     const grama=idx(.1+v*3.2+u*2+f*1.4+r-2.55*sombra+Math.min(0,-Math.max(d,k)-4)*.38);
     const terra=idx(2.3+u+v*1.4+f+r*.9+Math.min(0,d-8)*.5);
     for(let j=0;j<2;j++)for(let i=0;i<2;i++){
       let c=d>0?barro[terra]:folha[grama];
       if(k>0&&!(d>0&&k<r*3))c=ladrilho(X+i,Y+j,v,f,u,k,p);
       if(e===3&&Math.max(d,k)>0){
         const neve=Math.max(d,k)-u*10-v*5-f*5+5+r*1.7;
         if(neve<0)c=folha[idx(3.2+v*2+r+Math.min(2.5,-neve*.4))];
         else if(k<=0)c=laje[idx(terra-1)];
       }else if(e===2&&p<.025&&Math.max(d,k)<7&&i+j<2)c=r<.42?ocre:ouro;
       dot(X+i,Y+j,c);
     }
     if(k>0||x<=2)continue;
     if(e===0&&d<-3&&r<.014&&v>.5&&y>4){
       const flor=p<.35?rosa:p<.7?branco:lilas;
       dot(X,Y,base);dot(X,Y-1,caule);dot(X+1,Y-1,luz);
       dot(X-1,Y-3,flor);dot(X+1,Y-3,flor);dot(X,Y-2,flor);dot(X,Y-4,flor);dot(X,Y-3,miolo);
     }else if(d<=0&&r<.052&&y>2){
       const tom=idx(grama+2);dot(X,Y,folha[idx(grama-2)]);dot(X,Y-1,folha[tom]);dot(X+1,Y-2,folha[tom]);
       if(p<.55){dot(X-1,Y-1,folha[tom]);dot(X-2,Y-2,folha[idx(tom+1)])}
     }else if(e!==3&&d>0&&r<.042&&y>1){
       dot(X-1,Y,barro[2]);dot(X,Y,barro[2]);dot(X+1,Y,barro[3]);dot(X,Y-1,barro[p<.4?8:4]);
       if(p<.26)dot(X-2,Y-1,barro[7]);
     }
   }
   g.putImageData(mapa,0,0);

   const rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
   const canteiros=linhas.filter(l=>l.tipo==='flores').map(l=>l.pontos.flat());
   for(const l of linhas)if(l.tipo==='guia'||l.tipo==='jardim')for(let j=1;j<l.pontos.length;j++){
     const [x,y]=l.pontos[j-1],[u,v]=l.pontos[j],dx=u-x,dy=v-y,d=Math.hypot(dx,dy);
     const n=Math.ceil(d/(l.tipo==='guia'?6:10)),w=d/n;
     for(let i=0;i<n;i++){
       if(l.tipo==='jardim'){
         canteiros.push([Math.round(x+dx*i/n),Math.round(y+dy*i/n),l.largura+2,l.largura]);continue;
       }
       const t=(i+.5)/n,X=x+dx*t,Y=y+dy*t,escuro=h(Math.round(X),Math.round(Y))<.4;
       g.save();g.translate(Math.round(X*2),Math.round(Y*2));g.rotate(Math.atan2(dy,dx));
       rect('#221a1580',-w-1,-4,2*w+2,10);rect('#594833',-w,-4,2*w,8);
       rect(escuro?'#857457':'#a28e6d',-w+1,-3,2*w-1,6);rect(escuro?'#baab88':'#d0bc91',-w+2,-3,2*w-3,2);
       g.restore();
     }
   }
   for(const l of linhas)if(l.tipo==='soleira'){
     const [[x,y],[u,v]]=l.pontos,w=l.largura,n=Math.round((v-y)/3.5);
     for(let i=0;i<n;i++){
       const centro=2*(x+(u-x)*(i/n)),left=Math.round(centro-w),right=Math.round(centro+w);
       const cols=Math.max(3,Math.round(w/6)),passo=(right-left)/cols,q=cols+i%2;
       const limite=j=>!j?left:j===q?right:left+Math.round((j-(i%2)*.5)*passo);
       for(let j=0;j<q;j++){
         const a=limite(j),b=limite(j+1),z=l.inclinacao*((a+b)/2-centro)/w;
         const linha=k=>Math.round(2*(y+(v-y)*k/n)+z*(1-k/n));
         const top=linha(i),altura=linha(i+1)-top,larg=b-a,borda=!j||j===q-1,cor=Math.floor(h(a,top)*4);
         rect('#583a2680',a-1,top+1,larg+1,altura);
         const base=borda?'#856343':'#9c7a52';rect(base,a+1,top,larg-2,altura-1);rect(base,a,top+1,larg-1,altura-2);
         rect(borda?'#b29066':['#cab083','#c2a377','#d2b78c','#bc9d70'][cor],a+1,top,larg-2,altura-2);
         rect('#edd3a4',a+1,top,larg-3,1);rect('#75503066',a+2,top+2,Math.min(larg-4,1+cor),1);
       }
     }
   }
   const folhas=tonsCidade[e].split(' ').map(s=>'#'+s);
   const flores=e===0?['#ff99bb','#fff4ea','#e585c2','#dbb0ff']:['#ffd45a','#f4ebe0','#ed7650','#ffad30'];
   for(const [cx,cy,w,r] of canteiros)for(let i=0;i<w*r*.12;i++){
     const dx=2*h(i,cx)-1,dy=2*h(cy,i)-1;
     if(dx*dx+dy*dy>1)continue;
     const x=Math.round(cx+w*dx),y=Math.round(cy+r*dy),n=y*1250+x;
     if(acesso[n]>-2||passeio[n]>-2||verde[n]<0&&(rua[n]>2||pedra[n]>4))continue;
     const X=x*2,Y=y*2;
     rect('#19170d68',X-6,Y,15,5);
     for(let j=0;j<8;j++){
       const u=X+Math.floor(h(x+i,j)*13)-8,v=Y-Math.floor(h(y,j+i)*8);
       rect(['#132712','#293614','#4e2c12','#36404b'][e],u,v,6,6);
       rect(folhas[3+j%4],u,v-1,5,4);rect(folhas[7],u,v-1,3,2);
     }
     if(!e||e===1&&i%2){
       rect('#643921',X-2,Y-10,6,6);
       const flor=flores[(cx+i)%4];rect(flor,X-2,Y-9,6,2);rect(flor,X,Y-11,2,6);rect('#ffe689',X,Y-9,2,2);
     }
   }
 }

 function lerCampo(texto){
   ok(typeof texto==='string'&&texto.length<=8000,'traçados de campo inválidos.');
   if(!texto.trim())return [];
   const lista=texto.trim().split(/\r?\n/).filter(l=>l.trim());
   ok(lista.length<=64,'máximo de 64 estradas.');
   return lista.map((l,i)=>{
     const [tipo,...pares]=l.trim().split(/\s+/),msg='confira os dois cantos da estrada '+(i+1)+'.';
     ok(tipo==='estrada'&&pares.length===2,msg);
     const pontos=pares.map(s=>{
       const [x,y]=s.split(',').map(Number);
       ok(/^\d{1,4},\d{1,3}$/.test(s)&&inteiro(x,0,1024)&&inteiro(y,0,576),msg);
       return [x,y];
     });
     const [[x,y],[u,v]]=pontos;ok(Math.min(Math.abs(x-u),Math.abs(y-v))>=5,msg);
     return {tipo,pontos};
   });
 }
 const coresCampo=[
   'a7ce75 b7da87 9bc56a 9bc76d a5cd74 84ac5c b4df7d cbf38a fff1bd e6b3c6 eba936 ae824a cca55d e8c478 be8e4d a78351 edd79c 8db863 a8cd6e e0ee7e 3f603b 5d8f4e 85b760 beed7b',
   '8db44d 9bbf5c 83ac45 84ae47 8bb34d 70963b 98c353 acd45b fff1bd e6b3c6 eba936 ae824a cca55d e8c478 be8e4d a78351 edd79c 78a141 8eb346 c9d95d 36532a 4f7d35 71a03f a1cf4e',
   'ff7a3d ff8647 ff7237 ff7238 ff793c ec612f ff8441 ff9448 fff1bd e6b3c6 eba936 ae824a cca55d e8c478 be8e4d a78351 edd79c fc6833 ff7a38 ffb751 832f1f bd4629 f66232 ff8b3f',
   'f3ffff faffff eeffff efffff f2ffff e2f2ff fbffff ffffff fff1bd e6b3c6 eba936 ae824a cca55d e8c478 be8e4d a78351 edd79c e8f9ff f3ffff f9ffe2 9ba8b7 d2e1ef e6f6ff ffffff'
 ].map(l=>l.split(' ').map(c=>'#'+c));
 function gerarCampo(g,a,e){
   const cores=coresCampo[e],estradas=lerCampo(a.tracas).map(({pontos:[[x,y],[u,v]]})=>[Math.min(x,u),Math.min(y,v),Math.abs(u-x),Math.abs(v-y)]);
   let seed=a.semente||1;
   const sorte=n=>Math.floor((seed=seed*16807%2147483647)*n/2147483647);
   const ret=(c,x,y,w,h)=>{g.fillStyle=cores[c];g.fillRect(x,y,w,h)};
   const mancha=(c,x,y,w,h)=>{
     for(let j=-h;j<=h;j++){
       const r=Math.round(w*Math.sqrt(1-(j/h)**2));ret(c,x-r,y+j,r*2+1,1);
     }
   };
   ret(0,0,0,1024,576);
   for(let i=0;i<4400;i++)mancha(1+sorte(4),sorte(1024),sorte(576),3+sorte(24),2+sorte(8));
   for(let i=0;i<a.densidade;i++){
     const x=sorte(1024),y=sorte(576),h=1+sorte(4);
     ret(5,x,y,2+sorte(4),1);ret(6,x,y-h,1,h);ret(7,x+2,y-h+1,1,h);
     if(!sorte(34)){ret(9-sorte(2),x-1,y-h,3,2);ret(10,x,y-h,1,1)}
   }
   for(const [x,y,w,h] of estradas){
     ret(11,x,y,w,h);ret(12,x+2,y+2,w-4,h-4);
     for(let j=0;j<2000;j++){
       const u=x+sorte(w),v=y+sorte(h);ret(14-sorte(2),u,v,1+sorte(6),1+sorte(2));
       if(!sorte(7)){ret(15,u,v,4,2);ret(16,u,v,3,1)}
     }
     const vertical=h>w;
     for(let i=0;i<Math.max(w,h);i++)for(const sinal of [-1,1]){
       const u=x+(vertical?(sinal>0?w:0):i),v=y+(vertical?i:(sinal>0?h:0));
       const largura=1+sorte(7),c=18-sorte(2),offset=sinal*(sorte(4)-4);
       if(vertical)ret(c,u+offset,v,largura,2);else ret(c,u,v+offset,2,largura);
       if(!sorte(3))ret(19,u,v,1,3);
     }
   }
   for(let y=0;y<576;y+=8)for(let x=0;x<1024;x+=8){
     if(x>8&&x<1010&&y>12&&y<558)continue;
     if(estradas.some(([u,v,w,h])=>x>=u&&x<u+w&&y>=v&&y<v+h))continue;
     const r=7+sorte(8);
     mancha(20,x,y,r,8);mancha(21,x,y-5,r-1,7);mancha(22,x-1,y-8,r-2,5);ret(23,x-4,y-11,5,2);
   }
 }
 const cache=new WeakMap();
 function textura(a,periodo){
   let registro=cache.get(a);
   const chave=[a.campo,a.urbano,periodo,a.semente,a.densidade,a.rio,a.trilha,a.tracas].join('|');
   if(registro?.chave!==chave){
     const cv=document.createElement('canvas');cv.width=a.campo?1024:a.urbano?2500:W;cv.height=a.campo?576:a.urbano?1666:H;
     (a.campo?gerarCampo:a.urbano?gerarCidade:gerar)(cv.getContext('2d'),a,periodo);registro={chave,cv};cache.set(a,registro);
   }
   return registro.cv;
 }
 function desenhar(ctx,p,m,t,estacao=0){
   const a=p.chao53?.[m.id];if(!a)return false;
   const n=typeof estacao==='number'?estacao:['primavera','verao','outono','inverno'].indexOf(estacao);
   ctx.drawImage(textura(a,inteiro(n,0,3)?n:0),0,0,a.campo?1024:a.urbano?1250:W,a.campo?576:a.urbano?833:H);return true;
 }
 function editar({p,raiz,el,btn,mapa,mudar,aviso}){
   const m=mapa(),a=p.chao53?.[m.id];
   const W=a?.campo?1024:a?.urbano?1250:1500,H=a?.campo?576:a?.urbano?833:1000,parse=a?.campo?lerCampo:a?.urbano?lerCidade:ler;
   el(raiz,'p',m.nome+' · Solo de '+W+' × '+H+'. A pintura altera a aparência. Configure os bloqueios na aba Física.');
   if(!a){
     btn(raiz,'Criar solo',()=>mudar(()=>{(p.chao53??={})[m.id]=padrao()})).id='ativar-chao53';
     btn(raiz,'Criar campo',()=>mudar(()=>{(p.chao53??={})[m.id]={...padrao(),campo:true,semente:78153,densidade:20600}})).id='ativar-campo53';
     btn(raiz,'Criar solo urbano',()=>mudar(()=>{(p.chao53??={})[m.id]={...padrao(),urbano:true}})).id='ativar-urbano53';
     return;
   }
   const linha=el(raiz,'div','');linha.className='pares';
   const campos={};
   for(const [k,t,min,max] of [['semente','Variação',0,99999],['trilha','Largura de caminho',2,150],['rio','Largura de rio',2,150],['densidade','Detalhes',0,100000]]){
     if(a.urbano&&k!=='semente'||a.campo&&!['semente','densidade'].includes(k))continue;
     const f=el(el(linha,'label',t),'input','');f.id=k+'-chao53';f.type='number';f.min=min;f.max=max;f.value=a[k];campos[k]=f;
   }
   const largura=el(el(linha,'label','Raio de via ou largura da soleira'),'input',''),inclinacao=el(el(linha,'label','Desnível da soleira'),'input','');
   largura.type=inclinacao.type='number';largura.value=10;inclinacao.value=0;largura.min=1;largura.max=80;inclinacao.min=-10;inclinacao.max=10;
   largura.id='largura53';inclinacao.id='desnivel53';
   if(!a.urbano){largura.parentElement&&(largura.parentElement.hidden=true);inclinacao.parentElement&&(inclinacao.parentElement.hidden=true)}
   const modo=el(el(raiz,'label','Ferramenta'),'select','');modo.id='ferramenta-chao53';
   for(const [k,t] of [...(a.campo?[['estrada','Estrada']]:a.urbano?Object.entries(urbanas):[['trilha','Caminho'],['rio','Rio'],['lago','Lago']]),['mover','Mover ponto'],['excluir','Apagar traçado']])modo.add(new Option(t,k));
   el(raiz,'p',a.campo?'Marque dois cantos opostos da estrada e aplique o solo.':'Clique nos pontos do caminho. Para um lago, praça ou flores, marque o centro e um canto. Termine o traçado e aplique o solo para atualizar a cena.');
   const cv=el(raiz,'canvas','');cv.id='solo53';cv.width=W;cv.height=H;
   cv.style.cssText='display:block;width:100%;touch-action:none;cursor:crosshair;image-rendering:pixelated';
   const g=cv.getContext('2d'),base=textura(a,0);
   const ferramentas=el(raiz,'div','');ferramentas.className='pares';
   const dados=el(raiz,'details','');el(dados,'summary','Traçados por coordenadas');
   const lista=el(dados,'textarea','');lista.id='tracas53';lista.rows=6;lista.value=a.tracas;
   const nota=el(raiz,'output','');
   let linhas=parse(a.tracas),ativo=[],arraste;
   const marcar=(c,pontos)=>({tipo:c,pontos,largura:largura.valueAsNumber,inclinacao:inclinacao.valueAsNumber});
   const pontos=l=>l.pontos.map(([x,y],i)=>oval(l.tipo)&&i?[l.pontos[0][0]+x,l.pontos[0][1]+y]:[x,y]);
   function mostrar(){
     g.drawImage(base,0,0,W,H);
     for(const l of [...linhas,marcar(modo.value,ativo)]){
       if(!l.pontos.length)continue;
       g.strokeStyle=l.tipo==='trilha'?'#fff8a5':'#76edff';g.lineWidth=4;g.beginPath();
       if(l.tipo==='estrada'&&l.pontos.length===2)g.rect(...l.pontos[0],l.pontos[1][0]-l.pontos[0][0],l.pontos[1][1]-l.pontos[0][1]);
       else if(oval(l.tipo)&&l.pontos.length===2)g.ellipse(...l.pontos[0],...l.pontos[1],0,0,Math.PI*2);
       else for(const [x,y] of l.pontos)g.lineTo(x,y);
       g.stroke();
       for(const [x,y] of pontos(l)){g.fillStyle='#291935';g.fillRect(x-10,y-10,20,20);g.fillStyle=g.strokeStyle;g.fillRect(x-6,y-6,12,12)}
     }
     nota.textContent=linhas.length+' traçados · '+ativo.length+' pontos em edição';
   }
   function sincronizar(){
     lista.value=linhas.map(l=>[l.tipo,...(a.urbano?[l.largura,l.inclinacao]:[]),...l.pontos].join(' ')).join('\n');mostrar();
   }
   function terminar(){
     if(ativo.length===1){nota.textContent='Marque pelo menos dois pontos.';return false}
     if(ativo.length>1)linhas.push(marcar(modo.value,ativo));
     ativo=[];sincronizar();return true;
   }
   function coord(e){
     const r=cv.getBoundingClientRect();
     return [limite(Math.round((e.clientX-r.left)*W/r.width),W),limite(Math.round((e.clientY-r.top)*H/r.height),H)];
   }
   const raio=([x,y],[u,v])=>[Math.max(1,Math.min(Math.abs(x-u),W-x||1)),Math.max(1,Math.min(Math.abs(y-v),H-y||1))];
   cv.onpointerdown=e=>{
     const [x,y]=coord(e);
     if(modo.value==='mover'||modo.value==='excluir'){
       let melhor=32,alvo;
       linhas.forEach((l,i)=>pontos(l).forEach(([a,b],j)=>{
         const d=Math.hypot(a-x,b-y);if(d<melhor){melhor=d;alvo={i,j}}
       }));
       if(!alvo)return;
       if(modo.value==='excluir'){linhas.splice(alvo.i,1);sincronizar();return}
       arraste=alvo;cv.setPointerCapture(e.pointerId);
     }else if((modo.value==='soleira'||modo.value==='estrada')&&ativo.length){ativo.push([x,y]);terminar()}else if(oval(modo.value)&&ativo.length){
       ativo.push(raio(ativo[0],[x,y]));terminar();
     }else{ativo.push([x,y]);mostrar()}
   };
   cv.onpointermove=e=>{
     if(!arraste||!cv.hasPointerCapture(e.pointerId))return;
     const {i,j}=arraste,l=linhas[i],v=coord(e);
     if(oval(l.tipo)&&j)l.pontos[j]=raio(l.pontos[0],v);
     else if(oval(l.tipo))l.pontos[0]=[Math.min(v[0],W-l.pontos[1][0]),Math.min(v[1],H-l.pontos[1][1])];
     else l.pontos[j]=v;
     sincronizar();
   };
   cv.onlostpointercapture=()=>{arraste=null};
   modo.onchange=()=>{ativo=[];mostrar()};
   lista.oninput=()=>{
     try{linhas=parse(lista.value);ativo=[];mostrar()}catch(e){nota.textContent=e.message}
   };
   btn(ferramentas,'Terminar traçado',terminar).id='terminar-chao53';
   btn(ferramentas,'Retirar último ponto',()=>{ativo.pop();mostrar()});
   btn(raiz,'Aplicar solo',()=>{
     if(ativo.length&&!terminar())return;
     mudar(()=>{a.tracas=lista.value;for(const [k,f] of Object.entries(campos))a[k]=f.valueAsNumber});
   }).id='aplicar-chao53';
   btn(raiz,'Remover solo',()=>mudar(()=>{delete p.chao53[m.id];if(!Object.keys(p.chao53).length)delete p.chao53}));
   mostrar();
 }
 const api={padrao,validar,editar,desenhar,gerar,ler,gerarCidade,lerCidade,gerarCampo,lerCampo};
 if(typeof module!=='undefined')module.exports=api;else globalThis.Chao53=api;
})();
