// A porta fica em (1006,302) no vale em todas as obras. Eixos do chão
// horizontais e verticais como em moradia-fachada, com cumeeira recuada.
(()=>{
  'use strict';
  const ativa=s=>!!s?.village?.cabana&&!s.village.cabana.legacy;
  const fases=[[6,5],[9,7],[13,8],[13,11]].map(([w,h],fase)=>{
    const step=16,door=[w>>1,h-1],bed=[2,3],edit=[w-1,h-2];
    const blocked=[],targets=[door,bed,edit],x=1006-door[0]*step-8,y=302-h*step;
    for(let r=0;r<3;r++)for(let c=1;c<=2;c++)blocked.push([c,r]);
    const stove=fase<2?[w-1,2]:null;
    if(stove){
      blocked.push([w-1,0]);
      targets.push(stove);
    }
    if(fase>=2){
      for(let c=8;c<=12;c++)for(let r=0;r<=1;r++)blocked.push([c,r]);
      targets.push([9,2],[12,2],[5,0]);
    }
    if(fase===3){
      for(let r=6;r<9;r++)for(let c=0;c<2;c++)blocked.push([c,r]);
      targets.push([2,8]);
    }
    return {w,h,step,x,y,door,bed,leito:{c:1,r:0,use:2},edit,stove,blocked,targets,fase};
  });
  const plantas=new WeakMap();
  function grade(s){
    if(!ativa(s))return null;
    const ids=s.village.homesBuilt||[];
    const g=fases[ids.includes('pantry')?3:ids.includes('kitchen')?2:ids.includes('expansion')?1:0];
    const p=s.village.cabana.bedPlace;
    if(!p||typeof p!=='object')return g;
    const q=plantas.get(p);
    if(q?.fase===g.fase&&q.leito.c===p.c&&q.leito.r===p.r&&q.leito.use===p.use&&q.leito.facing===p.facing&&q.leito.turn===p.turn)return q;
    const nova=comCama(g,p);
    if(nova)plantas.set(p,nova);
    return nova||g;
  }
  // A ordem dos lados faz parte dos saves. Acesso é independente da orientação.
  function perimetro({c,r},w,h){
    const out=[];
    for(let x=c;x<c+w;x++)out.push([x,r+h],[x,r-1]);
    for(let y=r;y<r+h;y++)out.push([c-1,y],[c+w,y]);
    return out;
  }
  function giroValido(o){
    if(o.facing===undefined)return o.turn===undefined||o.turn===false||
      (o.turn===true&&['chair','table','rug'].includes(o.kind));
    return Number.isInteger(o.facing)&&o.facing>=0&&o.facing<4&&o.turn===!!(o.facing%2);
  }
  function posicaoCama({c,r,use,facing,turn}){
    return facing===undefined?{c,r,use}:{c,r,use,facing,turn};
  }
  function comCama(g,p){
    const {c,r,use}=p;
    const [w,h]=p.turn?[3,2]:[2,3];
    if(!giroValido(p)||![c,r,use].every(Number.isInteger)||c<0||r<0||c+w>g.w||r+h>g.h)return null;
    const bed=perimetro(p,w,h)[use];
    if(!bed||bed[0]<0||bed[1]<0||bed[0]>=g.w||bed[1]>=g.h)return null;
    const blocked=g.blocked.slice(6),targets=g.targets.filter(a=>a!==g.bed);
    if(targets.some(([x,y])=>x===bed[0]&&y===bed[1]))return null;
    for(let y=r;y<r+h;y++)for(let x=c;x<c+w;x++){
      if(blocked.some(([a,b])=>x===a&&y===b))return null;
      blocked.unshift([x,y]);
    }
    return {...g,bed,leito:posicaoCama(p),blocked,targets:[...targets,bed]};
  }
  function alvo(q,area,label,[c,r]){
    return {area,label,x:(q.x+16*c+8)/1500,y:(q.y+16*r+8)/1000,cabana:true};
  }
  function alvos(s){
    const q=grade(s);
    const list=[alvo(q,'bed',s.village.cabana.restaurada?'Cama restaurada':'Cama velha',q.bed),
      alvo(q,'cabEdit','Mobiliar a casa',q.edit)];
    if(q.stove)list.push(alvo(q,'oldStove','Cozinha velha · fogão a lenha',q.stove));
    if(q.fase>=2){
      list.push(alvo(q,'kitchen','Cozinha da casa',[9,2]),alvo(q,'domestic','Geladeira · ingredientes',[12,2]));
      if(s.village.home&&globalThis.CasaAmpliada?.rooms(s).includes('hall'))list.push(alvo(q,'homeDoor:hall','Hall da casa',[5,0]));
    }
    if(q.fase===3)list.push(alvo(q,'pantry','Despensa',[2,8]));
    for(const p of globalThis.MobiliaCabana?.alvos(s)||[])list.push({...p,cabana:true});
    return list;
  }
  // Resolve a planta antes das colisões exteriores, inclusive nas células
  // ganhas com a despensa que ficavam acima do limite da casa antiga.
  function livre(s,x,y,aberta){
    const q=grade(s),u=x-q.x,v=y-q.y;
    if(u< -4||u>q.w*16+4||v< -4||y>316)return;
    if(y>=299)return y>305||(aberta||y>=302)&&Math.abs(x-1006)<=10;
    if(!aberta||u<4||u>q.w*16-4||v<3||y>=296&&Math.abs(x-1006)>10)return false;
    for(const [c,r] of q.blocked)
      if(Math.abs(u-c*16-8)<12&&Math.abs(v-r*16-8)<10)return false;
    return !globalThis.MobiliaCabana?.bloqueado(s,x,y);
  }
  const tinta='#301b1c',ferro='#413338',sombra='#573021',marrom='#854523',mel='#c47b3d',ouro='#e9ad59',luz='#ffdb85';
  function pincel(g){
    const r=(cor,x,y,w,h)=>{g.fillStyle=cor;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
    const caixa=(x,y,w,h,c,a=mel,b=sombra)=>{
      r(tinta,x,y,w,h);r(b,x+1,y+1,w-2,h-2);r(c,x+1,y+1,w-3,h-3);
      r(a,x+1,y+1,w-3,1);r(a,x+1,y+1,1,h-3);
    };
    function janela(x,y,noite){
      caixa(x-2,y-3,23,28,marrom);
      caixa(x,y,19,21,noite?'#ffb238':'#91b7b5',sombra);
      for(let i=0;i<2;i++)for(let j=0;j<2;j++){
        const a=x+2+i*8,b=y+2+j*9;
        r(noite?'#ffe07a':'#c9ede6',a,b,6,6);r(noite?'#fff8b1':'#e5ffff',a,b+1,4,2);
        r(tinta,a+6,b-1,2,10);r(tinta,a-1,b+7,9,2);
      }
      tora(x-4,y+20,27,5);
    }
    function tora(x,y,w,h){caixa(x,y,w,h,marrom,ouro);}
    return {r,caixa,janela};
  }
  const hash=(x,y)=>((Math.imul(x,73856093)^Math.imul(y,19349663))>>>0)%101;
  function piso(g,s){
    const q=grade(s),w=q.w*16,h=q.h*16,e=q.door[0]*16+8;
    const {r,caixa,janela}=pincel(g);
    r('#1d1619',0,0,1500,1000);
    g.save();g.translate(q.x,q.y);
    r('#22161cac',-6,-46,w+13,h+54);
    r(tinta,-4,-45,w+8,h+49);
    for(let j=0;j<h;j+=8){
      for(let i=-(j%24);i<w;i+=36){
        const x=Math.max(0,i),k=Math.min(i+35,w)-x,n=hash(i,j);
        r(['#8c522f','#a46538','#96572d','#a46740'][n%4],x,j,k,7);
        r('#c88c51',x,j,k,1);
        r('#7a452a',x+1,j+3,Math.min(k-1,n%13+2),1);
        if(k>12)r('#633820',x+k-3,j+5,1,1);
      }
    }
    for(let j=-44;j<0;j+=7){
      r('#5d3829',0,j,w,7);r('#865237',0,j,w,5);r('#ab7045',0,j,w,1);
      for(let i=0;i<w;i+=26)r('#634028',i+hash(i,j)%6,j+3,15,1);
    }
    for(let x=0;x<w;x+=48)caixa(x-3,-44,7,44,marrom);
    caixa(-4,-46,w+8,6,marrom);caixa(0,-5,w,6,marrom);
    for(const x of [-6,w])caixa(x,-44,6,h+47,marrom);
    for(const [x,n] of [[-5,e-8],[e+13,w-e-8]])caixa(x,h-2,n,6,marrom);
    for(let i=0;i<8;i++)r('#160c101c',0,0,w,2+i*2);
    r('#1c0e1a39',0,0,5,h-2);r('#1c0e1a29',w-4,0,4,h-2);
    const noite=s.hour>=18||s.hour<6;
    janela(14,-35,noite);if(q.fase>0)janela(q.stove?w-68:w-36,-35,noite);
    if(!noite){
      for(let i=0;i<36;i++)r('#ffdf7c20',17+i,0,1,8+i/2);
    }
    if(q.fase>=2&&s.village.home&&globalThis.CasaAmpliada?.rooms(s).includes('hall')){
      caixa(74,-42,28,43,marrom);r(tinta,77,-38,22,38);
      for(let i=0;i<3;i++)r(mel,77,-i*4-3,22,2);
    }
    // O degrau continua no mesmo eixo da soleira exterior.
    for(let j=0;j<3;j++)caixa(e-14-j,h-2+j*5,28+2*j,6,'#965c33','#ecaf59');
    for(let i=-4;i<=4;i++)r(luz,e+i,h+8-Math.abs(i),1,2);
    // Placa com o símbolo de marcenaria no batente, sem criar novo móvel.
    caixa(w-6,h-34,8,11,marrom,mel);
    r(luz,w-5,h-32,5,2);r(ouro,w-3,h-30,1,4);
    g.restore();
  }
  // A mesma moldura do atlas exibida no cartão de descanso. Pés centrados no leito de 2 × 3.
  function cama(g,x,y,restaurada){
    g.save();
    g.translate(x+16,y);g.imageSmoothingEnabled=false;MoveisVale.bedView(g,0,restaurada);
    g.restore();
  }
  function fogaoVelho(g,t,livre){
    const {r,caixa}=pincel(g);
    r('#28151666',-8,-4,16,6);
    if(livre){
      // Prateleira suspensa com tigelas de barro e concha de cobre.
      caixa(-23,-38,15,4,marrom,mel);
      for(const x of [-22,-15]){
        r(tinta,x,-42,6,4);r('#b66035',x+1,-41,4,3);r('#f2bb76',x,-42,6,1);
      }
      r(tinta,-20,-34,2,9);r(mel,-20,-33,1,7);
      caixa(-22,-27,6,6,'#a15126',ouro);
      r(tinta,-13,-34,2,12);r(ouro,-14,-31,4,1);
    }
    // Chaminé de ferro com duas abraçadeiras e parede de tijolos chamuscados.
    caixa(-3,-55,7,34,'#484047','#89715b');
    for(const y of [-52,-36])caixa(-4,y,9,5,ferro,'#bca17a');
    for(let i=0;i<4;i++)for(let j=0;j<2;j++){
      const x=-8+j*7+(i%2);
      caixa(x,-32+i*4,8,5,(i+j)%2?'#8a442c':'#71342a','#bd7552');
    }
    caixa(-8,-18,16,18,'#70554b','#ac8864');
    for(const x of [-8,4])caixa(x,-5,4,5,ferro,'#98805c');
    caixa(-7,-15,14,12,ferro,'#a98e6b');
    r('#2d1414',-5,-12,10,7);
    for(let i=0;i<10;i++){
      const h=3+Math.round(1.5*Math.sin(t*5+i*2));
      r('#d14d1f',i-5,-6-h,1,h);r('#ffae32',i-5,-7,1,2);
    }
    for(const x of [-3,0,3])r(ferro,x,-12,1,7);
    r(ouro,5,-14,2,2);
    caixa(-8,-22,16,7,ferro,'#a39076');
    // Panela de ferro batido, tampa e pegadores.
    caixa(-6,-29,12,10,'#484044','#938777');
    r(tinta,-8,-28,16,2);r('#c4a483',-5,-30,10,2);
    r(tinta,-2,-32,4,2);r('#bea284',-4,-25,2,3);
    for(let i=0;i<2;i++)r('#fff1cf66',-4+i*5+Math.sin(t*2+i),-34-(t*5+i*4)%9,2,3);
  }
  function atores(s,t){
    const q=grade(s),lista=[];
    function por(x,y,h,desenhar){
      lista.push({x:(q.x+x)*1.024,y:(q.y+y)*1.024,height:h,draw(g){
        g.save();g.scale(1.024,1.024);g.translate(q.x+x,q.y+y);desenhar(g);g.restore();
      }});
    }
    if(q.stove){
      const livre=!s.village.home?.items.some(o=>o.room==='ground'&&o.r===0&&
        (o.kind==='art'&&o.c===q.w-2||o.kind==='wardrobe'&&o.c===q.w-3));
      por(q.stove[0]*16+8,16,56,g=>fogaoVelho(g,t,livre));
    }
    const [w,h]=q.leito.turn?[3,2]:[2,3],restaurada=s.village.cabana.restaurada;
    por((q.leito.c+w/2)*16,(q.leito.r+h)*16,48,g=>{
      if(q.leito.facing)MoveisVale.paint(g,s,{...q.leito,kind:'bed',restaurada},true,w,h);
      else cama(g,-16,0,restaurada);
    });
    if(q.fase>=2){
      por(149,32,58,g=>{
        const {r}=pincel(g);
        MoveisVale.sprite(g,'kitchen_counter',3,0,35,52);
        for(let i=0;i<2;i++){
          const x=-11+5*i;
          r('#ffc26177',x,-24,4,2);r('#ffed94',x+1,-24,2,1);
        }
        for(let i=0;i<3;i++)r('#fff2d15c',-12+i*4+Math.sin(t*3+i),-28-(t*6+4*i)%8,2,3);
      });
      por(191,32,65,g=>globalThis.CasaAmpliada?.fridge(g,0,0,s));
    }
    if(q.fase===3)por(16,144,60,g=>MoveisVale.sprite(g,'cupboard',0,0,40));
    globalThis.MobiliaCabana?.atores(s,lista);
    return lista;
  }
  // As telhas acompanham a inclinação de cada água. O corte frontal
  // preserva a vertical dos pilares e a linha de apoio de portas e janelas.
  function estrutura(g,q,noite){
    const {r,caixa,janela}=pincel(g),f=q.fase;
    const l=q.x-1006,w=q.w*16;
    const telhas=['#8d3820','#a54823','#b55226','#994421','#ac4821'];
    function telhado(x,y,w,h){
      for(let i=0;i<h;i+=6){
        const k=i/6;
        for(let j=0;j<w;j++){
          const u=Math.floor((j+k%2*4)/9),s=(j+k%2*4)%9,n=hash(u,i);
          const a=x+j,b=y+i;
          r(tinta,a,b,1,9);
          r(s===0?tinta:s===1?'#6e2b15':s===3?'#cc6727':telhas[n%5],a,b,1,s===1||s===8?6:7);
          if(s>1&&n%3===0)r('#ffd99248',a,b+2,1,2);
          if(s>1)r(s<6?'#ee983f':'#c9672d',a,b,1,1);
          if(s>1&&s<7)r('#713116',a,b+6,1,1);
        }
      }
      tora(x-1,y-3,w+2,5);
    }
    function tora(x,y,w,h){caixa(x,y,w,h,marrom,ouro);}
    function alvenaria(x,y,w,h){
      for(let j=0;j<h;j+=6)for(let i=0;i<w;i+=10){
        caixa(x+i,y+j,Math.min(w-i,11),7,['#735748','#796358','#89705a'][hash(i,j)%3],'#c5a275','#51403d');
      }
    }
    function flor(x,y){
      tora(x-14,y,28,7);
      for(let i=-13;i<13;i++){
        const n=hash(x+i,y),b=y-n%5;
        r('#21351b',x+i,b,2,y-b+3);r('#668126',x+i,b-1,2,2);r('#a5ad36',x+i,b-2,1,1);
        if(n%5===0){r(n%2?'#ef8843':'#fff4b8',x+i,b-4,3,3);r(ouro,x+i+1,b-3,1,1);}
      }
    }
    r('#26182255',l-4,-5,w+8,10);
    for(let j=0;j<8;j++){
      const y=j*6+1;
      const dx=j>3?(j-3)*6:0;
      for(let i=0;i<3;i++){
        const x=dx-18+i*12;
        caixa(x,y,13,7,['#b3885d','#ba946a','#b39775'][hash(i,j)%3],'#e4c186','#725233');
        r('#946947',x+3+hash(i,j)%6,y+3,2,1);
      }
    }
    const h=[49,56,60,70][f];
    tora(l,-h,w,h);
    for(let j=-h+2;j< -7;j+=6){
      r('#96502c',l+2,j,w-4,5);r('#c7833a',l+2,j,w-4,1);
      for(let i=4;i<w-17;i+=17)r('#673623',l+i,j+2,hash(i,j)%10+3,1);
    }
    alvenaria(l,-12,w,12);
    for(const x of [l,l+w-6,-17,11])tora(x,-h,6,h);
    for(const x of [-35,30,...(f>0?[-57,57]:[]),...(f>=2?[-87,87]:[])]){
      if(x-11<l||x+12>=l+w||Math.abs(x)===57&&f>=2)continue;
      const a=f>=2&&Math.abs(x)<40?x*1.35:x;
      floreira(Math.round(a),-h+12);
    }
    function floreira(x,y){
      janela(x-9,y,noite);
      if(f>0)flor(x,y+24);
    }
    const base=-h-5,altura=[36,48,54,66][f];
    telhado(l-5,base-altura,w+10,altura);
    tora(l-6,base,w+12,6);
    if(f>=2){
      alvenaria(l+19,base-altura-16,19,48);
      tora(l+16,base-altura-20,25,8);r(tinta,l+20,base-altura-19,17,3);
    }
    const largura=[24,31,37,41][f],teto=base-largura+8;
    // Duas águas vistas do alto, com caibros nos extremos e beiral sombreado.
    for(let i=0;i<largura+1;i++){
      // A sombra é paralela à empena e acompanha o recuo do telhado.
      for(const d of [-1,1]){
        r('#260f1575',d*i,teto+i-14,1,4);
        r('#552713',d*i,teto+i-11,1,3);r('#bc5c28',d*i,teto+i-10,1,1);
      }
    }
    for(let i=0;i<6;i++)r('#311d1533',l,base+6+i,w,6-i);
    for(let i=-largura;i<=largura;i++){
      const top=teto+Math.abs(i);
      r(tinta,i,top-6,1,base+18-top);
      r(i%7===0?sombra:'#ae6830',i,top,1,base+9-top);
      r('#482321',i,top-9,1,11);r('#8d381d',i,top-8,1,5);
      r('#ee8e36',i,top-8,1,1);r('#d38b47',i,top-2,1,2);
    }
    tora(-largura,base+8,largura*2,5);
    if(f)janela(-9,base-16,noite);
    else{caixa(-6,base-5,12,11,marrom);r(tinta,-4,base-3,8,6);r(ouro,-3,base-2,6,4);}
    if(!f){
      for(let j=0;j<2;j++){
        for(let i=0;i<13;i++){
          const x=17+i,y=-33+12*j+Math.floor(i*.45);
          r(tinta,x,y,1,6);r(marrom,x,y+1,1,4);r(mel,x,y+1,1,1);
        }
        r(ferro,19,-30+12*j,2,2);r(ferro,26,-27+12*j,2,2);
      }
    }
    if(f===3){
      for(const x of [l+7,l+w-13])tora(x,-h,6,h);
      for(const x of [l+5,19])for(const j of [-19,-8])tora(x,j,w/2-23,5);
    }
    for(let j=0;j<3;j++)caixa(-17-j,-1+j*4,34+j*2,5,'#ac7847','#f9cf80');
    // Portal com arco e dobradiças. A folha é animada fora da camada em cache.
    for(let i=-15;i<=15;i++){
      const top=-31-Math.round(Math.sqrt(225-i*i)*.65);
      r(tinta,i,top,1,-top);r(Math.abs(i)>12?mel:ouro,i,top+1,1,3);
      if(Math.abs(i)>=12)r(Math.abs(i)===14?mel:marrom,i,-31,1,30);
    }
  }
  const cache=new Map();
  function fachada(g,s,pose){
    const q=grade(s),noite=s.hour>=18||s.hour<6,key=q.fase*2+Number(noite);
    if(!cache.has(key)){
      const c=document.createElement('canvas');c.width=240;c.height=226;
      const p=c.getContext('2d');p.translate(120,172);estrutura(p,q,noite);cache.set(key,c);
    }
    g.save();g.translate(1006,302);g.imageSmoothingEnabled=false;g.drawImage(cache.get(key),-120,-172);
    const {r,caixa}=pincel(g);
    // Batente e soleira imóveis. A ponta livre recua para o interior da casa.
    g.save();
    g.beginPath();g.moveTo(-10,0);g.lineTo(-10,-30);
    g.quadraticCurveTo(0,-42,11,-30);g.lineTo(11,0);g.closePath();g.clip();
    if(pose){
      r('#241619',-10,-36,21,36);
      for(let j=0;j<4;j++)r(['#714529','#543320','#432820','#331d19'][j],-10,-2-j*3,21,2);
    }
    const angle=pose*1.45;
    g.translate(-10,0);g.transform(Math.cos(angle),-.22*Math.sin(angle),0,1,0,0);
    for(let i=0;i<21;i++){
      const top=-30-Math.round(Math.sqrt(100-(i-10)**2)*.6);
      r(i%5===0?sombra:i%5===1?mel:'#97522b',i,top,1,-top);
    }
    for(const y of [-26,-9]){caixa(0,y,10,4,ferro,'#a98c65');r(ouro,2,y+1,1,1);}
    caixa(14,-18,5,6,ouro,luz);
    if(pose){r('rgba(30,13,12,'+pose*.36+')',0,-36,21,36);r('#522b17',20,-30,1,30);}
    g.restore();
    if(['expansion','kitchen','pantry'].includes(s.village.construction?.id)){
      const x=q.x-1018;
      for(const u of [x,x+19])caixa(u,-65,5,66,marrom);
      for(let i=0;i<5;i++)caixa(x-3,-61+12*i,30,5,mel,ouro);
    }
    g.restore();
  }
  // Apenas apresentação. O amanhecer já resolveu a obra e escolheu a cama.
  const noites=new WeakMap();
  function iniciarSono(s,agora=performance.now()){
    noites.delete(s);
    if(s.scene!=='farm'||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
    const quarto=s.village.anexo;
    let x,y,f=0;
    if(quarto==='houseSuite'){
      const suite=globalThis.CasaAmpliada.plan(s),cama=suite.objetos.find(o=>o.sprite==='bed');
      if(!cama)return;
      x=(1536-suite.largura)/2+cama.x-5;y=(1024-suite.profundidade)/2+cama.y-44;
    }else{
      const q=grade(s);
      if(!q||quarto||!s.village.farmHouseDoor)return;
      const p=q.leito;
      f=p.facing||0;
      // Centro de cada travesseiro na folha direcional, relativo ao pé.
      const [u,v]=[[0,-32],[12,-22],[0,-24],[-12,-22]][f];
      x=(q.x+p.c*16+(p.turn?24:16)+u)*1.024;
      y=(q.y+p.r*16+(p.turn?32:48)+v)*1.024;
    }
    noites.set(s,{x,y,f,quarto,px:s.x,py:s.y,inicio:agora});
  }
  function sono(s,agora){
    const n=noites.get(s);if(!n)return;
    const dt=Math.max(0,agora-n.inicio);
    if(dt>=1700||s.scene!=='farm'||s.village.anexo!==n.quarto||s.x!==n.px||s.y!==n.py){
      noites.delete(s);return;
    }
    const u=Math.min(1,dt/340,(1700-dt)/380),k=u*u*(3-2*u);
    return {...n,k,dt};
  }
  function repousar(ctx,n,x,y,h,pintar){
    const {k,dt,f}=n,respirar=.48*Math.sin(dt*.009);
    const tx=x+(n.x-x)*k,ty=y+(n.y+h*.79+respirar-y)*k;
    ctx.save();
    // A colcha oculta o corpo progressivamente. Os pés e a sombra somem juntos.
    ctx.beginPath();ctx.rect(tx-h,ty-h*1.4,h*2,h*(1.6-.79*k));ctx.clip();
    ctx.translate(tx,ty-h*.79);
    ctx.rotate(k*[0,.68,0,-.68][f]);
    ctx.translate(-x,-y+h*.79);
    pintar(ctx);ctx.restore();
    if(k>.96){
      ctx.save();ctx.translate(n.x+4,n.y-10);ctx.scale(.5,.5);
      globalThis.HabitantesAnimados?.sono(ctx,0,0,dt/1000,'colono');
      ctx.restore();
    }
  }
  const api={iniciarSono,sono,repousar,perimetro,giroValido,posicaoCama,comCama,cama,ativa,grade,alvos,livre,piso,atores,fachada};
  globalThis.PlantaCabana=api;
  if(typeof module!=='undefined')module.exports=api;
})();
