/* Rebanho do vale. Vista em três quartos, centro dos cascos em (0,0).
   Cabeça e articulações usam coordenadas inteiras na malha de cada espécie. */
(()=>{
  'use strict';
  const tinta='#432934',preto='#241c2c',leite='#fff5d9',luz='#fffff3',rosa='#f68b80';
  const peles={
    cow:    {altura:33,pelo:'#fff0d2',meio:'#e8cdac',sombra:'#b1897b',mancha:'#52414b',marca:'#78606a'},
    goat:   {altura:35,pelo:'#e9a555',meio:'#c3783d',sombra:'#854837',mancha:'#713e32',marca:'#af633b'},
    sheep:  {altura:31,pelo:'#fff1d1',meio:'#efd1a3',sombra:'#bd8e74',mancha:'#845340',marca:'#ae7251'},
    chicken:{altura:27},duck:{altura:26},rabbit:{altura:33},
    pig:{altura:30,pelo:'#ffbca1',meio:'#ed8d81',sombra:'#ba5f67'}
  };
  const {round:R,sin:S,cos:C,max:M}=Math;
  const reactions=new Map();
  function care(id,kind){
    const now=performance.now();
    for(const [key,r] of reactions)if(now-r.start>=1350)reactions.delete(key);
    reactions.set(id,{kind,start:now});
  }
  function bloco(g,c,x,y,w=1,h=1){
    g.fillStyle=c;g.fillRect(x,y,w,h);
  }
  // Elipses discretas, sem bordas translúcidas entre os pixels da pelagem.
  function oval(g,c,x,y,rx,ry=rx){
    g.fillStyle=c;
    for(let i=-ry;i<=ry;i++){
      const r=R(rx*Math.sqrt(1-(i/(ry+.26))**2));
      g.fillRect(x-r,y+i,r*2+1,1);
    }
  }
  function bola(g,c,x,y,rx,ry=rx){
    oval(g,tinta,x,y,rx,ry);oval(g,c,x,y,rx-1,ry-1);
  }
  function haste(g,c,x,y,u,v,w=1){
    const n=M(1,Math.abs(u-x),Math.abs(v-y));
    g.fillStyle=c;
    for(let i=0;i<=n;i++)g.fillRect(x+R((u-x)*i/n),y+R((v-y)*i/n),w,w);
  }
  function olho(g,x,y,fechado,longe=false){
    if(fechado){
      bloco(g,preto,x-2,y,4);bloco(g,preto,x-1,y+1,2);bloco(g,preto,x-2,y-1);
      return;
    }
    const raio=longe?1:2;
    oval(g,preto,x,y,raio,2);
    bloco(g,'#995342',x,y+1,raio);
    bloco(g,luz,x-raio+1,y-1,raio,longe?1:2);
    if(!longe){bloco(g,'#fff5cc',x+1,y+1);bloco(g,preto,x-3,y-1,2);}
  }
  function pose(a){
    const t=Math.floor((a.clock||0)*12)/12,b=a.behavior||'idle';
    const sono=b==='sleep',deitado=sono||b==='rest',anda=a.moving||b==='walk'||b==='follow';
    const passo=t*(a.key==='chicken'?15:a.young?12:9);
    const respira=S(t*(a.lunarMood==='serene'?1.5:sono?2:a.lunarMood==='alert'?5:3.3)),salto=b==='hop'||a.key==='rabbit'&&anda?R(8*M(0,S(t*7))):0;
    const baixa=b==='graze'||b==='drink'||b==='peck';
    const bico=b==='peck'?M(0,S(t*11)):baixa?.87+.13*S(t*5):0;
    const sobe=anda?R(Math.abs(S(passo))):R(M(0,respira));
    const reaction=reactions.get(a.bodyId),age=reaction?(performance.now()-reaction.start)/1350:2;
    if(reaction&&age>=1)reactions.delete(a.bodyId);
    const happy=age<1&&(reaction.kind==='pet'||reaction.kind==='brush');
    const nod=happy?R(3*S(Math.PI*age)):0;
    return {t,b,anda,deitado,sono,salto,passo,bico,sobe,respira,nod,age,kind:reaction?.kind,
      pisca:sono||happy||a.tired&&t%2<1||(t%3.75)<.14,orelha:S(t*9)>.8?-2:0,
      mastiga:b==='chew'||b==='graze'?R(M(0,S(t*13))):0,
      olha:b==='look'?R(2*S(t*3)):0};
  }
  function casco(g,p,x,y,ritmo,longe,pele){
    const fase=p.passo+ritmo;
    const apoio=x+(p.anda?R(3*C(fase)):0),pe=(longe?-2:0)-p.salto-(p.anda?R(3*M(0,S(fase))):0);
    const joelho=R((apoio+x)/2)+(x<0?-1:1);
    const cor=longe?pele.sombra:pele.meio;
    for(const borda of [1,0]){
      const c=borda?tinta:cor,w=3+borda*2;
      haste(g,c,x-1-borda,y-1-borda,joelho-1-borda,pe-6-borda,w);
      haste(g,c,joelho-1-borda,pe-6-borda,apoio-1-borda,pe-4-borda,w);
    }
    bloco(g,tinta,apoio-2,pe-3,6,3);
    bloco(g,longe?'#574047':'#815953',apoio-1,pe-3,3);
    if(!longe)bloco(g,leite,apoio-1,pe-5,2,2);
  }
  function rabo(g,a,p,y){
    const balanco=R(3*S(p.t*(p.anda?8:4)));
    if(a.key==='cow'){
      const ponta=-23+R(2*C(p.t*4)),fim=y+(p.deitado?2:5)+balanco;
      haste(g,tinta,-17,y-5,-22,y-3,3);haste(g,tinta,-22,y-3,ponta,fim,3);
      haste(g,'#f8dfa9',-16,y-4,-21,y-2);haste(g,'#f8dfa9',-21,y-2,ponta+1,fim+1);
      bola(g,'#695361',ponta+1,fim+1,3,3);bloco(g,'#8c7477',ponta,fim,2);
    }else{
      const fim=y-6+balanco;
      bola(g,a.key==='goat'?'#f8c679':leite,-19,fim,4,3);
      oval(g,luz,-20,fim-1,2,1);
    }
  }
  function la(g,y){
    const cachos=[[-16,0,5],[-13,-5,5],[-7,-7,5],[-1,-7,5],[5,-5,5],[6,1,6],[2,6,5],[-5,7,5],[-12,5,5]];
    for(const [x,dy,r] of cachos)oval(g,tinta,x,y+dy,r);
    for(const [x,dy,r] of cachos)oval(g,'#ba8e78',x,y+dy,r-1);
    oval(g,'#efd4ab',-5,y,13,9);
    for(const [x,dy,r] of cachos){
      oval(g,'#f2d9ac',x,y+dy-1,r-1,r-2);
      oval(g,leite,x,y+dy-2,r-2,r-3);
      bloco(g,luz,x-2,y+dy-3,3);
    }
    for(const [x,dy] of [[-14,-2],[-9,-5],[-3,-4],[-10,1],[-5,3],[0,0]]){
      oval(g,leite,x,y+dy,4,3);oval(g,luz,x-1,y+dy-1,2,1);
      bloco(g,'#e6c396',x-2,y+dy+2,2);bloco(g,'#e6c396',x-3,y+dy+1);
    }
  }
  function corpo(g,a,p,y,pele){
    if(a.key==='sheep'){
      if(a.wool===0){
        bola(g,pele.sombra,-5,y,14,8);oval(g,pele.meio,-5,y-1,13,6);
        oval(g,pele.pelo,-6,y-2,11,4);
        for(let i=0;i<4;i++)bloco(g,'#cd996e',-14+i*4,y-3+i%2,2);
      }else{
        g.save();g.translate(-5,y);
        if(a.wool===1)g.scale(.9,.82);
        g.translate(5,0);la(g,0);g.restore();
      }
      return;
    }
    const r=a.young?12:14;
    bola(g,pele.sombra,-5,y,r,10);
    oval(g,pele.meio,-5,y-1,r-1,8);
    oval(g,pele.pelo,-5,y-2,r-2,7);
    if(a.key==='cow'){
      oval(g,pele.mancha,-12,y-2,5,5);
      oval(g,pele.mancha,-8,y-5,4,3);
      oval(g,pele.marca,-11,y-5,3,1);
      oval(g,pele.mancha,-2,y+3,3,2);bloco(g,pele.marca,-3,y+2,3);
      oval(g,pele.mancha,2,y-5,3,3);
      bloco(g,luz,-6,y-9,6);
      if(!a.young&&!p.deitado){
        bola(g,'#ef9b93',-9,y+8,4,3);bloco(g,'#ffc5a1',-11,y+7,4,2);
      }
    }else{
      oval(g,leite,-5,y+5,8,3);oval(g,pele.pelo,-5,y+2,8,3);
      oval(g,pele.mancha,-9,y-6,6,2);
      oval(g,pele.marca,-5,y-7,6,2);
      tufo(g,-12,y-3);
      tufo(g,-6,y-4);
    }
  }
  function tufo(g,x,y){
    bloco(g,'#ffdf99',x,y,3);bloco(g,'#ffdf99',x+2,y+1,2);bloco(g,'#bb743a',x+1,y+2,2);
  }
  function chifre(g,x,y,grande){
    const n=grande?7:5;
    for(let i=0;i<n;i++){
      const dx=x+(grande?-Math.floor(i*i/7):Math.sign(x)*Math.floor(i/2)),dy=y-i,w=i<n-2?4:3;
      bloco(g,tinta,dx-1,dy,w+1,2);bloco(g,grande?'#bd8a55':'#ffdfa2',dx,dy+1,w-1);
      if(i%2===0)bloco(g,'#fff1b8',dx,dy+1);
    }
  }
  function cabeca(g,a,p,x,y,pele){
    const vaca=a.key==='cow',ovelha=a.key==='sheep',cabra=a.key==='goat',pequeno=a.young;
    g.save();g.translate(x,y-p.nod);if(p.nod)g.rotate(p.nod*.07);
    const perto=ovelha?'#855042':pele.mancha;
    const top=pequeno?-9:-8;
    if(!ovelha&&!pequeno){
      chifre(g,-7,top+1,cabra);chifre(g,4,top,cabra);
    }
    for(const lado of [1,-1]){
      const ex=lado*(vaca?10:9),ey=-4+(lado<0?p.orelha:0);
      bola(g,perto,ex,ey,5,3);oval(g,'#e98674',ex,ey+1,3,1);
      bloco(g,'#ffb495',ex-2,ey,3);
    }
    const cor=ovelha?'#9e624b':pele.pelo;
    bola(g,ovelha?'#754033':pele.sombra,0,0,10,pequeno?10:9);
    oval(g,cor,0,-1,9,pequeno?9:8);
    if(vaca){
      oval(g,pele.mancha,-5,-2,4,5);oval(g,pele.marca,-6,-4,2,2);
      oval(g,luz,1,-5,3,4);
      oval(g,tinta,-1,top,4,3);oval(g,leite,-1,top+1,4,3);bloco(g,luz,-3,top-1,4);
      if(!pequeno){
        bloco(g,tinta,-13,-3+p.orelha,4,5);bloco(g,'#ffc552',-12,-3+p.orelha,2,4);
      }
    }else if(cabra){
      oval(g,leite,2,-2,2,6);oval(g,'#ffe2a7',-2,-7,4,2);
      if(!pequeno&&y<-11){
        bloco(g,tinta,-2,6,6,5);bloco(g,tinta,-1,10,3,2);
        bloco(g,'#ffd393',-1,7,4,3);bloco(g,leite,-1,8,2,3);
      }
    }else{
      const franja=[[-7,-6],[-4,-9],[1,-9],[6,-7]];
      for(const [cx,cy] of franja)oval(g,tinta,cx,cy,4,3);
      for(const [cx,cy] of franja){
        oval(g,'#eac997',cx,cy,3,2);oval(g,luz,cx,cy-1,3,1);
      }
      oval(g,leite,0,-7,5,2);
    }
    const face=p.olha;
    olho(g,-4+face,-1,p.pisca);olho(g,6+Math.min(1,face),-1,p.pisca,true);
    bloco(g,rosa,-8,2,4,2);bloco(g,rosa,6,2,3,2);
    bloco(g,'#ffccad',-7,2,2);
    if(vaca){
      const my=5+p.mastiga;
      bola(g,'#d77f77',2,my,7,4);
      oval(g,'#ffb49b',2,my-1,6,3);
      bloco(g,'#ffe0b8',0,my-3,4);bloco(g,'#784046',-2,my-1,2,2);bloco(g,'#784046',5,my-1,2,2);
      bloco(g,'#a65354',1,my+2,3);
    }else{
      oval(g,leite,2,5,5,3);bloco(g,tinta,0,3,4,2);bloco(g,tinta,1,5,2);
      bloco(g,'#b46252',0,6+p.mastiga,2);bloco(g,'#b46252',3,6+p.mastiga,2);
    }
    g.restore();
  }
  function quadrupede(g,a,p){
    const pele=peles[a.key],base=(p.deitado?-11:-16)-p.salto-p.sobe;
    rabo(g,a,p,base);
    if(!p.deitado){
      casco(g,p,-8,base+5,Math.PI,true,pele);
      casco(g,p,9,base+5,0,true,pele);
    }else{
      bola(g,pele.meio,-11,-4,6,3);bola(g,pele.meio,5,-4,6,3);
    }
    corpo(g,a,p,base,pele);
    if(!p.deitado){
      casco(g,p,-14,base+5,0,false,pele);
      casco(g,p,2,base+6,Math.PI,false,pele);
    }
    const curva=p.sono?4:p.deitado?1:p.b==='look'?-7:-5;
    const x=10+(a.young?-2:0)+R(p.bico*3)+(p.b==='sniff'?R(S(p.t*7)*2):0);
    const y=Math.min(-9,base+curva+R(13*p.bico)+(p.b==='sniff'?R(3+S(p.t*7)*2):0));
    // A bandana acompanha o pescoço e o sino pende sob o queixo.
    const cor=a.key==='cow'?'#bc4236':a.key==='goat'?'#268779':'#ad5168';
    bola(g,cor,6,base,6,7);
    const sino=6+(p.anda?R(S(p.passo)*2):0);
    bola(g,'#d28333',sino,base+7,3,3);bloco(g,'#ffdb5d',sino-2,base+6,5,2);
    bloco(g,luz,sino-1,base+5,2);bloco(g,tinta,sino,base+8);
    cabeca(g,a,p,x,y,pele);
  }
  function galinha(g,a,p){
    const jovem=a.young,cor=jovem?'#ffd559':'#fff3da',sombra=jovem?'#e99b35':'#d29461';
    const y=(p.deitado?-8:-12)-p.salto-p.sobe;
    if(!p.deitado)for(const lado of [-1,1]){
      const x=lado*3+(p.anda?R(2*lado*C(p.passo)):0);
      const pe=-p.salto-(p.anda?R(3*M(0,lado*S(p.passo))):0);
      haste(g,tinta,lado*3,y+5,x,pe-3,2);
      haste(g,'#ec8f28',lado*3,y+5,x,pe-3);
      bloco(g,tinta,x-1,pe-2,6,2);bloco(g,'#ffbb44',x,pe-2,4);
    }
    if(!jovem)for(let i=0;i<3;i++){
      const fy=y-7+i*4+R(S(p.t*4));
      bola(g,i===1?'#be4d2d':'#823d34',-10-i,fy,4,3);
      bloco(g,'#eb8b43',-12-i,fy-1,4);
    }
    bola(g,sombra,-2,y,10,8);
    oval(g,cor,-2,y-1,9,7);oval(g,jovem?'#fff69f':luz,0,y-3,6,4);
    const asa=p.b==='flap'?R(7*S(19*p.t)):0;
    const wx=-6-Math.abs(asa);
    for(let i=0;i<3;i++){
      const fx=wx+i*2,fy=y+asa+2-i;
      bola(g,jovem?'#ffbe37':'#e39a51',fx,fy,4,3);
      oval(g,jovem?'#ffec81':'#ffe4a8',fx,fy-1,3,2);
    }
    const x=5+R(6*p.bico),hy=Math.min(-6,y-(p.deitado?2:6)+R(14*p.bico))-p.nod;
    if(!jovem){
      bola(g,'#d33532',x+2,hy+5,3,4);
      for(const [dx,dy] of [[-4,-6],[0,-8],[4,-6]]){
        bola(g,'#d73b33',x+dx,hy+dy,3,3);bloco(g,'#ff8770',x+dx-1,hy+dy-2,2);
      }
    }else{
      oval(g,'#f9b031',x-3,hy-7,4,2);bloco(g,'#ffec80',x-6,hy-9,4);
    }
    bola(g,cor,x,hy,8,7);oval(g,jovem?'#fff384':luz,x-1,hy-4,5,2);
    olho(g,x-2,hy,p.pisca);olho(g,x+5,hy,p.pisca,true);
    bloco(g,rosa,x-6,hy+2,3,2);
    const by=hy+3;
    bloco(g,tinta,x,by-1,7,4);bloco(g,'#ea8127',x+1,by,5,2);
    bloco(g,'#ffd748',x+1,by-1,5,2);bloco(g,'#fff897',x+2,by-1,2);
    if(p.bico>.7){
      bloco(g,'#ffb832',x+2,by+2,3,2);
      bloco(g,'#79352a',x+3,by+4);
    }
  }
  function pato(g,a,p){
    const agua=p.b==='splash',y=(p.deitado?-7:-10)-p.sobe+(agua?2:0),novo=a.young;
    const bico='#ffa535',pluma=novo?'#ffdf6c':'#f5ecd2',cabeca=novo?'#ffdf6c':'#26695c';
    if(agua){
      oval(g,'#397d9c',0,-2,17,4);oval(g,'#79cdd4',0,-3,14,3);
      for(let i=0;i<6;i++){
        const u=(p.t*1.8+i*.21)%1;
        bloco(g,i%2?'#cefbff':'#68e2fa',R((i%2?-1:1)*(8+u*9)),-3-R(9*S(u*Math.PI)),2,2);
      }
    }else if(!p.deitado)for(const side of [-1,1]){
      const step=p.anda?R(2*S(p.passo)*side):0,x=side*4+step;
      bola(g,bico,x,-2-M(0,step),4,2);bloco(g,'#ffd156',x-2,-3-M(0,step),4);
    }
    bola(g,pluma,-10,y-3,5,3);bola(g,novo?'#e1a43f':'#ad7551',-2,y,11,7);
    oval(g,pluma,-2,y-1,10,5);oval(g,novo?'#fff2a3':luz,-2,y-3,8,3);
    const flap=p.b==='flap'||agua?R(4*S(p.t*14)):0;
    bola(g,novo?'#edb344':'#92604c',-6,y+flap,7,4);
    oval(g,novo?'#ffe674':'#c79058',-6,y-1+flap,6,2);
    bloco(g,novo?'#fffab2':'#347b91',-10,y+1+flap,6,2);bloco(g,leite,-11,y+3+flap,6);
    const x=6+R(6*p.bico),hy=y-(p.deitado?3:8)+R(10*p.bico)-p.nod;
    bola(g,leite,5,y-3,5,4);bola(g,cabeca,x,hy,8,7);
    oval(g,novo?'#fff5b5':'#43987a',x-2,hy-3,5,3);
    bloco(g,novo?'#fffada':'#83c395',x-5,hy-5,6);
    olho(g,x-2,hy,p.pisca);olho(g,x+5,hy,p.pisca,true);
    bloco(g,rosa,x-6,hy+2,3,2);
    bola(g,bico,x+5,hy+3,6,2);bloco(g,'#ffde72',x+1,hy+2,9);
    bloco(g,'#aa4a23',x+5,hy+3,2);
  }
  function coelho(g,a,p){
    const y=(p.deitado?-7:-10)-p.salto-p.sobe,cor=a.young?'#ffefc5':'#e8d4c0';
    bola(g,luz,-11,y+R(S(p.t*6)),4);
    bola(g,'#bc8872',-3,y,10,8);oval(g,cor,-3,y-2,9,6);oval(g,luz,1,y+2,5,4);
    for(const side of [-1,1]){
      const x=side*6-R(p.salto*.23);
      bola(g,cor,x,-p.salto-3,side<0?6:4,3);bloco(g,leite,x-1,-p.salto-4,4,2);
    }
    const x=4+p.olha,hy=y-(p.deitado?2:5)-p.nod;
    for(const side of [-1,1]){
      const bx=x+side*3,tx=bx+(p.deitado?-11:side*2)+p.orelha,ty=hy-(p.deitado?5:a.young?12:16);
      for(const [c,w] of [[tinta,7],[cor,5],['#f5a09d',3]]){
        const d=Math.floor(w/2);
        haste(g,c,bx-d,hy-4-d,tx-d,ty-d,w);
      }
      bloco(g,luz,tx-1,ty-2,2);
    }
    bola(g,cor,x,hy,9,8);oval(g,luz,x-1,hy-4,6,3);
    olho(g,x-3,hy,p.pisca);olho(g,x+5,hy,p.pisca,true);
    bloco(g,rosa,x-7,hy+2,3,2);oval(g,luz,x+1,hy+4,5,3);
    const n=p.b==='sniff'?R(S(p.t*13)):0;
    bloco(g,'#d4666d',x,hy+2+n,3,2);bloco(g,tinta,x+1,hy+4+n,1,2);
    bloco(g,'#a86959',x-1,hy+5+n,2);bloco(g,'#a86959',x+2,hy+5+n,2);
  }
  function porco(g,a,p){
    const skin=peles.pig,y=(p.deitado?-10:-14)-p.sobe,dig=p.b==='dig';
    const twist=R(S(p.t*5)*2);
    bola(g,skin.meio,-18,y-3+twist,4,3);oval(g,tinta,-19,y-3+twist,2,1);
    bloco(g,skin.pelo,-19,y-3+twist,3);
    if(!p.deitado)for(const x of [-8,8])casco(g,p,x,y+5,x<0?Math.PI:0,true,skin);
    bola(g,skin.sombra,-3,y,15,10);oval(g,skin.meio,-3,y-1,14,8);
    oval(g,skin.pelo,-4,y-3,12,6);oval(g,'#ffe0ba',-6,y-6,7,2);
    for(const x of [-11,-7,-9])bloco(g,'#eb8f76',x,y-2+x%3,2,2);
    if(!p.deitado)for(const x of [-13,3])casco(g,p,x,y+5,x<0?0:Math.PI,false,skin);
    const low=dig?7+R(2*S(p.t*15)):p.b==='sniff'?4+R(2*S(p.t*8)):0;
    const hx=10+p.olha,hy=Math.min(-9,y-3+low)-p.nod;
    for(const side of [-1,1]){
      const ear=hx+side*8,ey=hy-7+(side<0?p.orelha:0);
      bola(g,skin.meio,ear,ey,5,5);oval(g,'#bc5365',ear,ey+1,3,3);
      bloco(g,skin.pelo,ear-2,ey-4,4,2);
    }
    bola(g,skin.sombra,hx,hy,11,9);oval(g,skin.pelo,hx,hy-1,10,8);
    oval(g,'#ffddba',hx-2,hy-6,5,2);
    olho(g,hx-4,hy-2,p.pisca);olho(g,hx+6,hy-2,p.pisca,true);
    bloco(g,'#f57677',hx-8,hy+1,3,2);
    bola(g,'#e96d80',hx+2,hy+4,7,4);oval(g,'#ff9a9a',hx+2,hy+3,6,2);
    bloco(g,'#953642',hx-1,hy+3,2,3);bloco(g,'#953642',hx+4,hy+3,2,3);
    if(dig)for(let i=0;i<7;i++){
      const u=(p.t*2+i*.17)%1;
      bloco(g,i%2?'#a66339':'#59382d',hx+3+R(10*u),-2-R((4+i%4)*S(Math.PI*u)),2,2);
    }
  }
  function aviso(g,a,p){
    const y=-peles[a.key].altura-5-p.salto;
    if(p.age<1){
      const u=p.age,h=y-R(7*u);
      if(p.kind==='collect'&&a.key==='sheep'){
        for(let i=0;i<5;i++){
          const x=-13+i*6-R(6*u),dy=R(-12*(1-u)+y*.4-8*S(u*Math.PI+i*.3));
          bola(g,leite,x,dy,3,2);bloco(g,luz,x-2,dy-1,3);
        }
      }else if(p.kind==='collect'&&(a.key==='cow'||a.key==='goat')){
        bloco(g,tinta,-11,-10,13,10);bloco(g,'#7e9ba9',-10,-9,11,8);
        const n=R(u*8);bloco(g,leite,-9,-1-n,9,n);
        bloco(g,luz,-5,-15,1,6);bloco(g,luz,-10,-9,11);
      }else if(p.kind==='feed'){
        for(let i=0;i<3;i++){bola(g,'#ffcd53',-3+3*i,h+2*(i%2),2,3);bloco(g,luz,-3+3*i,h-1);}
      }else if(p.kind==='collect'){
        bola(g,leite,0,h,4,5);oval(g,luz,-1,h-2,2,2);
      }else{
        if(p.kind==='brush'){
          const x=R(7*S(u*13))-7;
          bloco(g,tinta,x-5,y+3,11,7);bloco(g,'#d9884c',x-4,y+4,9,3);
          for(let i=-3;i<=3;i+=2)bloco(g,leite,x+i,y+7,1,2);
        }
        for(const [i,w] of [3,5,5,4,3,2,1].entries())bloco(g,'#a1364d',-w,h+i,w*2+1);
        for(const side of [-1,1])oval(g,'#ff5968',side*2,h+2,2,2);
        bloco(g,'#ff5968',-2,h+3,5,2);bloco(g,luz,-3,h+1,2);
      }
    }else if(a.tired){
      bola(g,'#ffbd51',0,y,5,5);bloco(g,tinta,0,y-3,1,4);bloco(g,tinta,0,y+2);
    }else if(a.focused){
      const h=y+R(S(4*p.t)*2);
      for(let i=0;i<4;i++)bloco(g,'#ffe582',i-4,h+i,9-i*2);
    }else if(a.lunarMood==='serene'){
      const x=R(5*S(p.t)),h=y-2-R(2*C(p.t*2));
      bloco(g,'#82bad9',x-2,h,5);bloco(g,'#b3e7fa',x,h-2,1,5);bloco(g,luz,x,h);
    }else if(a.lunarMood==='alert'&&!p.sono&&S(p.t*4)>.15){
      for(const side of [-1,1]){
        const x=side*8;bloco(g,'#514276',x-1,y-3,3,5);
        bloco(g,'#e0ccff',x,y-2,1,3);bloco(g,'#fff6cf',x+side,y-4);
      }
    }
  }
  const sprites={chicken:galinha,duck:pato,rabbit:coelho,pig:porco};
  let tela;
  function draw(ctx,a){
    const modelo=peles[a.key];if(!modelo||!a.height)return false;
    const p=pose(a),escala=a.height/modelo.altura;
    const desenhar=sprites[a.key]||quadrupede;
    ctx.save();ctx.translate(R(a.x),R(a.y));ctx.scale(a.dx<0?-escala:escala,escala);
    if(typeof document!=='undefined'){
      // A grade dupla limita a suavização nas bordas, inclusive no focinho e nos olhos.
      if(!tela){
        const canvas=document.createElement('canvas');canvas.width=144;canvas.height=112;
        tela=canvas.getContext('2d');tela.scale(2,2);tela.translate(36,52);
      }
      tela.clearRect(-36,-52,72,56);desenhar(tela,a,p);aviso(tela,a,p);
      // Suavizar apenas a pose completa na escala do mapa.
      ctx.imageSmoothingEnabled=!!a.world;
      if(a.world)ctx.imageSmoothingQuality='low';
      ctx.drawImage(tela.canvas,-36,-52,72,56);
    }else {desenhar(ctx,a,p);aviso(ctx,a,p);}
    ctx.restore();return true;
  }
  const api={draw,care};globalThis.ArteRebanho=api;
  if(typeof module!=='undefined')module.exports=api;
})();
