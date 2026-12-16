// A fachada é estática. Cada folha continua um ator separado no pivô do endereço.
(()=>{
  const kit=ModulosCenario,sx=1536/1250,sy=1024/833;
  const cache=new Map();
  const casas=new Map([
    ['predio-solar',[676,453,110,106]],['predio-dagna',[820,465,144,116]],
    ['predio-residencia-1',[670,561,118,116]],['predio-residencia-2',[863,572,130,117]]
  ]);
  // Pivôs em pixels do mapa. A própria folha nova gira ao abrir, inclusive para NPCs.
  const modelos={
    'porta-Residential_4':{madeira:1,vidro:'fosco',tabuas:5},
    'porta-Manor':{madeira:0,dupla:true,tabuas:6},
    'porta-Residential_3':{madeira:2,travas:true,tabuas:5},
    'porta-Dagna':{madeira:1,almofada:true,tabuas:4},
    'porta-Residential_1':{madeira:0,vidro:'ambar',tabuas:4},
    'porta-Residential_2':{madeira:2,travas:true,tabuas:6}
  };
  function entalhar(p,tipo){
    const cv=document.createElement('canvas');
    const w=cv.width=p.w*3,h=cv.height=p.h*3,c=w/2;
    const g=cv.getContext('2d'),{box,line,grain}=kit.brush(g);
    const [escura,media,clara]=[
      ['#482313','#89451f','#c88642'],['#442819','#76432a','#a77448'],
      ['#452919','#885732','#bd8855']
    ][tipo.madeira];
    const ferro='#30221d',latao='#d49646';
    g.beginPath();g.roundRect(0,0,w,h,[c*.92,c*.92,0,0]);g.clip();
    box('#281912',0,0,w,h);
    for(let i=0;i<tipo.tabuas;i++){
      const x=Math.round(2+(w-4)*i/tipo.tabuas),r=Math.round(2+(w-4)*(i+1)/tipo.tabuas);
      box(i%3===1?escura:media,x,1,r-x-1,h-4);
      box(media,x+1,1,r-x-3,h-4);box(clara,x+1,1,1,h-5);
      grain(x+1,2,r-x-2,h-5,i+tipo.tabuas);
      box('#30170960',r-2,0,2,h);
    }
    function painel(x,y,a,b){
      box(escura,x,y,a,b);box(clara,x+1,y+b-2,a-2,1);
      box(media,x+2,y+3,a-4,b-6);grain(x+2,y+3,a-4,b-6,x);
      box('#331a1277',x+2,y+3,a-4,2);
    }
    if(tipo.dupla){
      for(const x of [4,Math.ceil(c)+3]){
        painel(x,19,Math.floor(c)-7,18);painel(x,46,Math.floor(c)-7,h-52);
      }
      box('#27140f',Math.floor(c)-1,1,3,h);box(clara,Math.floor(c)+2,3,1,h-6);
    }
    if(tipo.almofada){
      painel(6,15,w-12,19);painel(6,45,w-12,h-51);
    }
    if(tipo.vidro){
      const luz=tipo.vidro==='ambar',r=Math.floor(c)-7;
      for(let i=-r;i<=r;i++){
        const a=21-Math.round(Math.sqrt(r*r-i*i));
        box('#321c12',c+i,a,1,32-a);
        if(Math.abs(i)<r-2){
          box(luz?'#da7926':'#83624b',c+i,a+3,1,26-a);
          box(luz?'#ffd15d':'#c19869',c+i,a+5,1,23-a);
        }
      }
      box(escura,c-2,7,4,25);box(clara,c-1,9,1,20);
      box('#d49755',c-r,32,r*2,1);
      if(luz)for(const d of [-1,1])box('#fff2ac',c+d*7-2,19,4,7);
      else{line('#f4cd9777',c-10,22,c-5,16,2);line('#f4cd9777',c+4,24,c+9,18,2);}
    }
    if(tipo.travas){
      for(const y of [Math.round(h*.39),h-15]){
        box(escura,2,y,w-4,8);box(media,3,y+1,w-6,5);
        box(clara,3,y+1,w-6,1);grain(3,y+1,w-6,5,y);
        for(const x of [6,w-8])box(ferro,x,y+3,2,2);
      }
    }
    for(const lado of tipo.dupla?[1,-1]:[1]){
      g.save();if(lado<0){g.translate(w,0);g.scale(-1,1);}
      for(const y of [tipo.vidro?35:24,h-17]){
        box(ferro,0,y,10,4);box('#785539',1,y,8,1);
        box(ferro,9,y+1,3,2);box('#b58b55',4,y+1,2,1);
      }
      const x=tipo.dupla?Math.floor(c)-6:w-9,y=Math.round(h*.55);
      box('#30190f',x-3,y-4,7,10);box('#704322',x-2,y-3,5,7);
      box(latao,x-2,y-2,5,4);box('#ffdf89',x-1,y-2,2,2);box('#281613',x,y+3,1,2);
      g.restore();
    }
    // Sombra do arco e das ombreiras sobre a madeira.
    for(let i=0;i<w;i++){
      const d=Math.abs(i+.5-c),v=c-Math.sqrt(c*c-d*d);
      box('#1f100ea6',i,0,1,v+3);box('#26120e4d',i,v+3,1,4);
      if(d>c-4)box('#1d0e1266',i,0,1,h);
    }
    box('#28181088',0,h-5,w,5);
    return cv;
  }
  function porta(p){
    const tipo=modelos[p.id];
    if(!tipo)return null;
    if(!cache.has(p.id))cache.set(p.id,entalhar(p,tipo));
    const cv=cache.get(p.id);
    return ctx=>ctx.drawImage(cv,p.x*sx,p.y*sy,p.w*sx,p.h*sy);
  }
  function batente(b,p){
    // A moldura segue o arco da folha original do atlas, sem cobrir a dobradiça.
    const {box,stone}=b,x=2*p.x,y=2*p.y,w=2*p.w,h=2*p.h;
    const manor=p.id==='porta-Manor',raio=w/2,altura=raio*.84;
    const tons=manor?['#251510','#6b4326','#cf9b62','#945929','#462616']:
      ['#281911','#724428','#c29057','#91603b','#4a2c1b'];
    for(let i=0;i<tons.length;i++){
      const r=raio+5-i;
      for(let u=-r;u<r;u++){
        const arco=Math.sqrt(1-((u+.5)/r)**2);
        const v=Math.round(altura-(altura+5-i)*arco);
        box(tons[i],x+raio+u,y+v,1,h-v);
      }
    }
    for(const u of [x-5,x+w]){
      box('#452717',u,y+altura,5,2);
      box('#c89963',u,y+altura+2,5,1);
      stone(u-1,y+h-8,7,9,1);
    }
    stone(x-7,y+h+3,w+14,6,0);
    stone(x-4,y+h-1,w+8,6,2);
  }
  function ala(b,x,y,r,altura,cor,reboco){
    const {g,box,wood,line,stone}=b;
    g.save();g.translate(x*2,y*2);
    for(let i=-r;i<=r;i++){
      const top=-altura+Math.round(Math.abs(i)*.58);
      box(reboco,i,top,1,-top-4);
      box('#421a153e',i,top,1,12);
    }
    for(let i=-r;i<r;i+=16)stone(i,-10,Math.min(17,r-i+1),11,(i+r)/16);
    for(const u of [-r,r-7])wood(u,-64,8,60);
    wood(-r-1,-67,2*r+2,8);
    for(const d of [-1,1])line('#693a21',d*17,-63,d*36,-83,5);
    kit.gable(b,r+5,-altura-58,-altura,Math.round((r+5)*.58),-6,cor);
    g.restore();
  }
  function dupla(b,solar){
    const {box,g,wood,flowers,windowPane,stone,tiles,shade}=b;
    const x=solar?739:914,y=solar?550:570,ax=solar?704:862;
    shade((x+ax),y*2-14,solar?194:230,21);
    ala(b,x,y,solar?63:75,solar?114:119,solar?'slate':true,solar?'#c4a574':'#e5c68e');
    if(!solar){
      for(let i=0;i<7;i++)stone(1780,968+i*8,18,9,i);
      stone(1777,962,24,9,2);box('#251817',1780,963,17,3);
    }
    windowPane(x*2-11,y*2-97,22,23);
    for(const d of [-1,1]){
      const u=x*2+d*(solar?41:48)-11;
      windowPane(u,y*2-49,22,26);
      wood(u-2,y*2-18,26,8);flowers(u-3,y*2-21,28);
    }
    ala(b,ax,y-2,solar?37:45,89,solar?'shop':'slate',solar?'#b99a67':'#ca9d77');
    g.save();g.translate(ax*2,y*2);
    tiles(-29,-80,58,2,solar?['#172e20','#2c5633','#57723e','#71934a','#b1bb5b']:['#152135','#253858','#395878','#547297','#a0bdd2']);
    if(solar){
      for(let i=0;i<3;i++){
        const u=-39+i*4;
        wood(u,-26-i*4,5,26+i*4);flowers(u-4,-26-i*4,10);
      }
      tiles(44,-78,57,2,['#4b2116','#853d25','#ab5031','#c86a43','#ea9452']);
    }else{
      for(let i=0;i<3;i++){
        const u=21+i*5;box(['#833751','#3e6072','#b58141'][i],u,-43,5,34-i*4);
        box('#ffd27b',u,-14-i*4,5,2);
      }
      wood(19,-46,18,5);
    }
    g.restore();
    for(const [u,v] of [[ax*2-(solar?32:44),y*2],[x*2+(solar?60:72),y*2]])
      for(let i=0;i<6;i++)kit.foliage(b,u+Math.round(Math.sin(i)*4),v-i*8,i,solar?'#f1bf69':'#b7d6ff');
  }
  function pintar(ctx,p){
    const [x,y,w,h]=casas.get(p.id);
    if(!cache.has(p.id)){
      const cv=document.createElement('canvas');cv.width=w*2;cv.height=h*2;
      const g=cv.getContext('2d'),b=kit.brush(g);
      g.translate(-2*x,-2*y);
      if(p.id.startsWith('predio-residencia')){
        const shop=p.id.endsWith('2');
        g.save();g.translate(shop?1857:1457,shop?1354:1328);
        if(shop)g.scale(1.09,1.09);
        for(const part of kit.home(shop?'shop':true))if(part.name!=='Porta')part.draw(b);
        g.restore();
      }else dupla(b,p.id==='predio-solar');
      for(const id of p.enderecos)batente(b,CidadeComponentes.porId.get('porta-'+id));
      cache.set(p.id,globalThis.SoloCidade?.relevo?.(cv)??cv);
    }
    ctx.drawImage(cache.get(p.id),x*sx,y*sy,w*sx,h*sy);
  }
  function pintor(id){
    if(casas.has(id))return pintar;

    switch(id){
      case 'mina-norte': case 'escada-do-templo': case 'predio-templo': case 'predio-camara':return globalThis.BairroNorte;
      case 'predio-pip': case 'predio-tovin':return globalThis.BairroOeste;
      case 'cortume': case 'abrigo-do-curral':return globalThis.BairroCurral;
      case 'predio-ferraria': case 'lenha-da-forja': case 'predio-alquimia': case 'carroca-da-forja':return globalThis.BairroOficinas;
    }
  }
  globalThis.BairroResidencial={pintor,porta};
})();
