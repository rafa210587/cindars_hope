/* As peças usam coordenadas da ilustração do vale e profundidade no seu apoio. */
(()=>{
  'use strict';
  const atlasData=globalThis.FazendaComponentesDados||(typeof require==='function'&&require('./fazenda-componentes-dados.js'));
  // Os recipientes do jardim são pinturas locais. A edição usa a mesma âncora,
  // remoção e seleção das peças do atlas, sem bloquear a rota da varanda.
  const pots=[
    ['barril-varanda','Barril da varanda',929,333,'tampa'],
    ['vaso-melissa','Melissa',1076,334,'ervas'],
    ['vaso-agua','Tina de água',1098,333,'agua'],
    ['vaso-margaridas','Margaridas',1120,334,'brancas'],
    ['vaso-calendulas','Calêndulas',1192,333,'laranjas'],
    ['barril-mina','Barril da entrada da mina',395,149,'tampa'],
    ['barril-casa','Barril do jardim',907,308,'tampa'],
    ['vaso-casa','Jardineira da varanda',926,304,'brancas'],
    ['vaso-abrigo','Ervas do celeiro',716,749,'ervas'],
    ['vaso-queijaria','Margaridas da queijaria',774,749,'brancas'],
    ['vaso-vinicola','Calêndulas da vinícola',868,747,'laranjas']
  ].map(([id,nome,x,pe,plant])=>({
    id,nome,plant,tipo:plant==='tampa'?'barril':'vaso',x:x-11,y:pe-32,
    pe,w:22,h:35,cx:11,rx:0,ry:0,
    contornos:[[[1,14],[4,plant==='tampa'||plant==='agua'?9:3],[18,plant==='tampa'||plant==='agua'?9:3],[21,14],[19,30],[15,33],[6,33],[3,30]]]
  }));
  pots.push({id:'banco-sede',nome:'Banco do jardim',plant:'banco',tipo:'banco',x:856,y:216,pe:269,w:44,h:55,cx:22,
    rx:0,ry:0,contornos:[[[1,6],[41,6],[43,49],[39,54],[1,54]]]});
  const layers=globalThis.CamadasVale||(typeof require==='function'&&require('./camadas-vale.js'));
  const source=atlasData.concat(pots,layers.catalogo);
  const original=new Map(source.map(p=>[p.id,p]));
  const catalogo=source.map(p=>({...p}));
  const porId=new Map(catalogo.map(p=>[p.id,p])),ajustes=new Map();
  const chave='componentes-fazenda-v1',sx=1536/1500,sy=1024/1000;
  let revisao=0;
  function aplicar(id,v){
    const p=porId.get(id),base=original.get(id);
    if(!p||p.fixed||v&&(!Number.isInteger(v.x)||!Number.isInteger(v.y)))return false;
    p.x=v?Math.max(0,Math.min(1500-p.w,v.x)):base.x;
    p.y=v?Math.max(0,Math.min(1000-p.h,v.y)):base.y;
    p.pe=base.pe+p.y-base.y;
    if(v?.removida||p.x!==base.x||p.y!==base.y)ajustes.set(id,{x:p.x,y:p.y,removida:!!v?.removida});
    else ajustes.delete(id);
    revisao++;
    return true;
  }
  for(const [id,v] of Object.entries(globalThis.Estado?.lerExtra(chave,{})||{}))aplicar(id,v);
  function editar(id,v){
    if(!aplicar(id,v))return false;
    return globalThis.Estado?.salvarExtra(chave,Object.fromEntries(ajustes))??true;
  }
  const removida=id=>ajustes.get(id)?.removida===true;
  function toca(x,y,poly){
    let dentro=false;
    for(let i=0,j=poly.length-1;i<poly.length;j=i++){
      const [ax,ay]=poly[i],[bx,by]=poly[j];
      if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)dentro=!dentro;
    }
    return dentro;
  }
  function pecaNoMapa(x,y,ocultos,t=0){
    let frente=null;
    for(const p of catalogo){
      if(p.fixed||removida(p.id)||ocultos?.has(p.id)||frente&&(frente.under===p.under?frente.pe>p.pe:p.under))continue;
      if(x<p.x-3||x>=p.x+p.w+3||y<p.y||y>=p.y+p.h)continue;
      const dx=p.camada?layers.brisa(p,t)*(1-(y-p.y)/p.h):globalThis.VentoCidade?.deslocamento(p,t,y)||0;
      if(p.contornos.some(poly=>toca(x-p.x-dx,y-p.y,poly)))frente=p;
    }
    return frente;
  }
  // Uma visita à sede. O editor e a partida salva nunca recebem os cacos.
  const visits=new WeakMap();
  let serial=0;
  const fragil=p=>p?.tipo==='vaso'||p?.tipo==='barril';
  const aderecos=new Set(['barril-casa','vaso-casa','barril-varanda','vaso-melissa','vaso-agua','vaso-margaridas']);
  const recolhido=(s,p)=>s?.village?.cabana&&!s.village.cabana.legacy&&aderecos.has(p.id)&&!ajustes.has(p.id);
  const intacto=(s,p)=>fragil(p)&&!recolhido(s,p)&&!removida(p.id)&&!visits.get(s)?.ids.has(p.id);
  const revision=s=>visits.get(s)?.revision||0;
  function sair(s){visits.delete(s);}
  function quebrar(s,p,t){
    if(!s||porId.get(p?.id)!==p||!intacto(s,p))return false;
    const visit=visits.get(s)||{ids:new Set(),fx:[]};
    visit.ids.add(p.id);visit.revision=++serial;visit.fx.push({p,t});
    visits.set(s,visit);return true;
  }
  function pedacos(ctx,p,f){
    const x=p.x+p.cx;
    const cores=p.plant==='agua'?['#9be9ed','#56999f','#cdffff']:
      p.tipo==='vaso'?['#aec442','#4b852f','#ffeb9a']:['#d39043','#995126','#ffdb91'];
    ctx.save();ctx.scale(sx,sy);ctx.translate(x,p.pe);
    ctx.globalAlpha=Math.min(1,(1-f)*3);
    // As aduelas e os aros seguem arcos diferentes dos respingos.
    const burst=Math.min(1,f*1.55);
    ctx.fillStyle='#29181766';
    ctx.beginPath();ctx.ellipse(0,0,10+burst*10,4,0,0,Math.PI*2);ctx.fill();
    if(f<.19){
      const r=Math.round(13*(1-f/.19));
      ctx.fillStyle='#fff3ad';ctx.fillRect(-r,-14,2*r,3);ctx.fillRect(-1,-13-r,3,2*r);
    }
    for(let i=0;i<7;i++){
      const side=i%2?1:-1,ring=i%3===0;
      const lift=burst<1?4*burst*(1-burst)*(11+i%4*4):Math.sin((f-1/1.55)*Math.PI*1.55/.55)*3;
      ctx.save();ctx.translate(side*(5+f*(10+i*3)),Math.round(-10*(1-burst)-lift));
      ctx.rotate(side*(i+2)*burst);
      ctx.fillStyle='#361f1c';ctx.fillRect(-2,-6,5,11);
      ctx.fillStyle=ring?'#827273':'#ad5828';ctx.fillRect(-1,-5,3,9);
      ctx.fillStyle=ring?'#dbccad':'#ffbf62';ctx.fillRect(-1,-5,1,7);
      ctx.restore();
    }
    for(let i=0;i<14;i++){
      const u=Math.round(((i*17)%35-17)*f*1.6);
      const y=Math.round(-10*(1-f)-4*f*(1-f)*(9+(i*7)%17));
      const w=i%3?3:5;
      ctx.fillStyle='#392218';ctx.fillRect(u-1,y-1,w+1,4);
      ctx.fillStyle=i%2?cores[i%3]:'#ae6634';ctx.fillRect(u,y,w,2);
      ctx.fillStyle='#ffe195';ctx.fillRect(u,y,1,1);
    }
    ctx.restore();
  }
  const solids=catalogo.filter(p=>fragil(p)||p.rx||p.line?.length||p.pillar);
  // Uma rota consulta milhares de pontos. Só as bases vizinhas podem tocar a sola.
  // A quebra continua dinâmica e o editor invalida o índice ao mover uma peça.
  const bins=new Map(),empty=[];
  let indexed=-1;
  function nearby(x,y,rx,ry){
    if(rx>8||ry>8)return solids;
    if(indexed!==revisao){
      bins.clear();
      for(const p of solids){
        const line=p.camada&&!p.pillar,cx=p.x+p.cx;
        const w=8+(p.rx||9),h=8+Math.max(p.ry||0,8);
        const left=line?p.x-14:cx-w,right=line?p.x+p.w+14:cx+w;
        const top=line?p.y-14:p.pe-h,bottom=line?p.y+p.h+14:p.pe+h;
        for(let j=Math.floor(top/64);j<=Math.floor(bottom/64);j++){
          for(let i=Math.floor(left/64);i<=Math.floor(right/64);i++){
            const key=j*64+i;
            if(!bins.has(key))bins.set(key,[]);
            bins.get(key).push(p);
          }
        }
      }
      indexed=revisao;
    }
    return bins.get(Math.floor(y/64)*64+Math.floor(x/64))||empty;
  }
  function bloqueia(x,y,rx,ry,s){
    for(const p of nearby(x,y,rx,ry)){
      if(fragil(p)){
        if(Math.abs(y-p.pe)<ry+8&&intacto(s,p)&&((x-p.x-p.cx)/(rx+(p.rx||9)))**2+((y-p.pe+2)/(ry+(p.ry||5)))**2<1)return true;
        continue;
      }
      if(p.camada){
        if(s&&p.id==='cerca-pasto-norte'&&!ajustes.has(p.id)&&globalThis.Pastagem?.opening(s,x,y))continue;
        if(!removida(p.id)&&(p.pillar?((x-p.x-p.cx)/(8+rx))**2+((y-p.pe)/(4+ry))**2<1:layers.collision(p,x,y,rx,ry)))return true;
        continue;
      }
      // O editor conserva sua geometria. Na partida a base depende da fase da árvore.
      if(s&&(p.tipo==='arvore'||p.tipo==='toco'))continue;
      if(!p.rx||Math.abs(y-p.pe)>ry+p.ry||removida(p.id))continue;
      if(((x-p.x-p.cx)/(rx+p.rx))**2+((y-p.pe)/(ry+p.ry))**2<1)return true;
    }
    return false;
  }
  const gardenGround=new WeakMap(),gardenSprites=new Map();
  const footprints=pots.concat([
    {x:581,cx:0,y:719},{x:658,cx:0,y:718},{x:755,cx:0,y:717},{x:804,cx:0,y:715}
  ]);
  function restoreGarden(g,land){
    let tiles=gardenGround.get(land);
    if(!tiles){
      tiles=footprints.map((p,i)=>{
        const tile=document.createElement('canvas'),bench=p.plant==='banco';
        tile.width=bench?54:34;tile.height=bench?61:41;
        const brush=tile.getContext('2d');
        const {width:w,height:h}=tile;
        // Amostras da relva limpa no centro do pasto. A faixa do pomar contém cercas.
        brush.drawImage(land,bench?245:252+i%9,614+i%5,w,h,0,0,w,h);
        // Limite orgânico, com a base e a sombra antigas cobertas por inteiro.
        brush.globalCompositeOperation='destination-out';
        for(let y=0;y<h;y++)for(let x=0;x<w;x++){
          const distance=Math.max(Math.abs(x-w/2)-w/2+6,Math.abs(y-h/2)-h/2+5,
            Math.hypot((x-w/2)*h/w,y-h/2)-h*.51);
          if(distance<1)continue;
          brush.globalAlpha=Math.min(1,(distance+((17*x+43*y)%7)*.19)/5);
          brush.fillRect(x,y,1,1);
        }
        return tile;
      });
      gardenGround.set(land,tiles);
    }
    for(const [i,p] of footprints.entries()){
      const tile=tiles[i];
      g.drawImage(tile,(p.x+p.cx-tile.width/2)*sx,p.y*sy,tile.width*sx,tile.height*sy);
    }
  }
  function vessel(plant,season){
    const key=plant+season;
    if(gardenSprites.has(key))return gardenSprites.get(key);
    const sprite=document.createElement('canvas');sprite.width=plant==='banco'?46:24;sprite.height=plant==='banco'?56:36;
    const g=sprite.getContext('2d');
    function dot(c,x,y,w=1,h=1){g.fillStyle=c;g.fillRect(x,y,w,h);}
    function oval(c,x,y,w,h){
      for(let i=-h;i<=h;i++){
        const dx=Math.round(w*Math.sqrt(1-(i/(h+.35))**2));
        dot(c,x-dx,y+i,1+2*dx);
      }
    }
    const ink='#392316',gold='#eab561';
    if(plant==='banco'){
      oval('#26162366',23,48,22,7);
      for(const x of [4,36]){
        dot(ink,x,5,6,48);dot('#995023',x+1,6,4,45);dot(gold,x+1,5,3,2);
        dot('#67341c',x+2,22,3,22);
      }
      for(const y of [10,18,26,31,36,41]){
        const seat=y>26,l=seat?1:5,w=seat?44:36;
        dot(ink,l,y,w,seat?7:8);dot('#99502d',l+1,y+1,w-2,seat?4:6);
        dot(seat?'#dea457':'#bc7534',l+1,y+1,w-2,seat?2:3);
        dot('#75411e',l+9,y+3,7+y%5,1);
        for(const u of [7,38])dot('#efc381',u,y+2,2,2);
      }
      if(season===3)dot('#eefaff',5,9,36,3);
      gardenSprites.set(key,sprite);return sprite;
    }
    oval('#2419135c',12,31,11,4);
    oval(ink,12,29,8,4);dot(ink,3,15,19,13);dot(ink,4,26,17,5);
    for(let i=0;i<6;i++){
      const x=4+i*3,h=12+(i===2||i===3?3:i===1||i===4?2:0);
      dot(['#804428','#b26c32','#cb863e','#a75b29','#834425','#63341d'][i],x,17,i===5?2:3,h);
      dot('#55331f',x,17,1,h);dot('#f7c46d88',x+1,20,1,i%3+3);
    }
    for(const y of [20,27])for(let x=-8;x<=8;x++){
      const b=y+2-Math.round(x*x/32);
      dot('#332323',12+x,b,1,3);dot(x<3?'#8a8d7b':'#536063',12+x,b+1);
      if(x===-4||x===4)dot(gold,12+x,b+1);
    }
    oval(ink,12,15,9,5);oval('#a9662f',12,15,8,4);
    dot(gold,6,13,4);dot('#f8c474',10,11,6);
    oval('#482818',12,15,7,3);
    if(plant==='tampa'){
      oval('#b87a36',12,15,6,3);
      dot('#774124',7,14,10);dot('#774124',7,16,10);dot(gold,9,13,6);dot('#563522',14,15,2,2);
    }else if(plant==='agua'){
      oval('#235053',12,15,6,2);dot('#539589',8,15,9,2);dot('#b9f7dc',9,15,4);dot('#d4ffed',15,14,2);
    }else{
      const leaves=season===2?['#60431f','#aa702b','#f2bd59']:['#324422','#638035','#a7bd4a'];
      for(const [x,y] of [[7,12],[17,10],[9,8],[14,12],[6,15],[12,15],[16,16]]){
        oval(leaves[0],x,y,3,2);dot(leaves[1],x-2,y-1,4,2);dot(leaves[2],x-2,y-2,2);
      }
      if(plant!=='ervas'&&season!==3){
        for(const [x,y] of (plant==='brancas'?[[6,10],[12,5],[17,12]]:[[8,9],[16,7],[13,13]])){
          const c=plant==='brancas'?'#fff7cd':'#ff9033';
          dot('#6a411a',x-1,y,3,3);dot(c,x-2,y-1,5,3);dot(c,x-1,y-2,3,5);dot('#c4661e',x,y);dot('#ffe771',x-1,y-1);
        }
      }
    }
    if(season===3){oval('#a9dada',11,12,7,2);oval('#eefaff',10,11,6,2);}
    gardenSprites.set(key,sprite);return sprite;
  }
  function base(ctx,get){
    // Só expor o chão quando a folha de sprites também estiver pronta.
    const image=get('arte/fazenda/chao-sob-pecas.png'),atlas=get('arte/fazenda/pecas.png');
    if(image&&atlas){
      ctx.drawImage(image,0,0,1536,1024);
      const land=get('referencias/vale.webp');
      if(land&&typeof document!=='undefined')restoreGarden(ctx,land);
    }
  }
  function solo(ctx,get,season=0){
    return layers.prepare(ctx,get,season,base);
  }
  function atores(cam,get,t,ocultos,season=0,s){
    const img=get('arte/fazenda/pecas.png');
    if(!img||!get('arte/fazenda/chao-sob-pecas.png'))return [];
    const out=[],batch=layers.batch(get),visit=visits.get(s);
    if(visit?.fx.length){
      visit.fx=visit.fx.filter(f=>t-f.t<.72);
      for(const f of visit.fx)out.push({x:(f.p.x+f.p.cx)*sx,y:(f.p.pe+1)*sy,height:38,draw:g=>pedacos(g,f.p,Math.max(0,t-f.t)/.72)});
    }
    for(const p of catalogo){
      if(recolhido(s,p)||visit?.ids.has(p.id)||removida(p.id)||ocultos?.has(p.id)||p.x*sx-3>cam.right||(p.x+p.w)*sx+3<cam.left||
        p.y*sy>cam.bottom||(p.y+p.h)*sy<cam.top)continue;
      if(p.camada){
        const a=layers.actor(p,batch,t,s);
        if(a)out.push(a);
        continue;
      }
      out.push({componentId:p.id,x:(p.x+p.cx)*sx,y:p.pe*sy,height:(p.pe-p.y)*sy,draw(ctx){
        if(p.plant){
          const piece=vessel(p.plant,season);
          ctx.drawImage(piece,(p.x-1)*sx,p.y*sy,piece.width*sx,piece.height*sy);
          return;
        }
        const draw=g=>g.drawImage(img,p.u,p.v,p.w,p.h,p.x*sx,p.y*sy,p.w*sx,p.h*sy);
        const bush=batch?.sprites.get(p.id);
        const render=bush?g=>g.drawImage(bush,p.x*sx,p.y*sy,p.w*sx,p.h*sy):draw;
        if(!globalThis.VentoCidade?.desenhar(ctx,p,render,t,sx,sy))render(ctx);
      }});
    }
    return out;
  }
  const api={catalogo,porId,editavel:p=>!!p&&!p.fixed&&porId.has(p.id),editar,removida,alterada:id=>ajustes.has(id),
    bloqueia,pecaNoMapa,base,solo,atores,intacto,quebrar,sair,revision,get revisao(){return revisao;}};
  globalThis.FazendaComponentes=api;
  if(typeof module!=='undefined')module.exports=api;
})();
