// Traçados ao pé dos muros. Os dois vãos da margem oeste deixam passar
// a queda e a ponte. Os remates da mina encontram os corrimãos da escada.
(()=>{
  'use strict';
  const sx=1536/1250,sy=1024/833,cache=new Map();
  const linhas={
    'muralha-oeste-da-escada':[[[465,104],[517,98],[557,99],[595,115]]],
    'muralha-leste-da-escada':[[[665,116],[679,102],[694,104]]],
    'muralha-camaras-oeste':[[[693,105],[715,109],[753,120],[769,108]]],
    'muralha-camaras-leste':[[[955,114],[989,125],[1022,123],[1055,144]]],
    'muralha-norte-templo':[[[0,180],[34,172]],[[84,160],[93,159]]],
    'muralha-ruinas-leste':[[[94,192],[103,196]]],
    'muralha-templo-oeste':[[[248,211],[286,217],[307,229]],[[340,242],[365,246]]],
    'muralha-templo-leste':[[[440,244],[490,251],[516,242],[539,228]]],
    'muralha-leste-carcere':[[[1050,155],[1076,171]],[[1078,226],[1095,246]]]
  };
  // Em pixels duplos. A testa do tronco acompanha o declive do trecho,
  // mas cada tábua fica a prumo sobre o embasamento de pedra.
  function paliçada(box,x,y,u,v,seed){
    const n=Math.max(1,Math.round((u-x)/9));
    for(let i=0;i<n;i++){
      const a=x+Math.round(i*(u-x)/n),w=x+Math.round((i+1)*(u-x)/n)-a;
      const k=i+seed,c=['#8f5029','#a85e2c','#945327','#aa6630','#9b572b'][k%5];
      const topo=Math.round(y+((a+w/2)-x)*(v-y)/(u-x))-19-k%3;
      for(let j=0;j<w;j++){
        const h=Math.round(y+(a+j-x)*(v-y)/(u-x));
        const t=topo+Math.round(5*Math.abs((2*j+1)/w-1));
        box('#321d16',a+j,t,1,h-t+1);
        if(j===0)continue;
        box(j===1?'#db9149':j>=w-2?'#67391f':c,a+j,t+1,1,h-t-1);
        box(j<w/2?'#f2b55d':'#c17d37',a+j,t+1,1,2);
        if(j===3||j===w-3)box('#723c206e',a+j,t+4+k%5,1,6);
        box('#4b2a19',a+j,h-2,1,2);
      }
    }
    for(let j=x;j<u;j++){
      const h=Math.round(y+(j-x)*(v-y)/(u-x));
      box('#351e16',j,h-9,1,6);box('#7e4421',j,h-8,1,3);
      box('#c98943',j,h-8,1,1);
      if((j-x)%18===5)box('#ebbf77',j,h-7,1,2);
    }
  }
  function poste(box,x,y){
    box('#301c15',x-7,y-26,15,27);
    box('#905024',x-6,y-24,13,23);box('#ce883e',x-6,y-24,2,23);
    box('#653721',x+3,y-24,4,23);box('#a7652c',x-3,y-19,2,12);
    box('#301c15',x-6,y-27,13,6);box('#dda355',x-5,y-26,11,4);
    box('#ffe39c',x-5,y-26,10,1);box('#93552c',x-3,y-25,7,2);
    for(const j of [-20,-6]){
      box('#28201f',x-8,y+j,17,5);box('#6c6051',x-7,y+j+1,15,2);
      box('#c7b28b',x-7,y+j+1,10,1);box('#f7d184',x-3,y+j+2,2,2);
    }
  }
  function construir(id){
    const c=document.createElement('canvas'),g=c.getContext('2d');
    const paths=linhas[id],xs=paths.flat().map(p=>p[0]),ys=paths.flat().map(p=>p[1]);
    const left=Math.min(...xs)-6,top=Math.min(...ys)-25;
    c.width=2*(Math.max(...xs)-left+7);c.height=2*(Math.max(...ys)-top+4);
    g.translate(-2*left,-2*top);
    const depth=new Map();
    const box=(cor,x,y,w,h)=>{g.fillStyle=cor;g.fillRect(x,y,w,h);};
    const dark='#392e28',lip='#dbc798',warm=id.includes('templo');
    const tones=warm?['#927a5d','#977f61','#a48d70','#8b785e']:['#817563','#80796c','#93897a','#968774'];
    const mur=2;
    function pilar(x,y){
      const u=x*2,v=y*2;
      for(let i=x-4;i<=x+4;i++)depth.set(i,y);
      box(dark,u-8,v-17,18,18);
      for(let j=2;j<4;j++){
        const a=v-31+j*8;
        box(tones[(x+j)%4],u-7,a,16,7);
        box('#584636',u+4,a,5,7);box('#c9b48c',u-7,a,2,6);
        box('#ad9876',u-5,a,9,1);
      }
      box(dark,u-10,v-20,22,6);box('#857762',u-9,v-19,20,4);
      box(lip,u-9,v-19,16,2);poste(box,u,v-19);
      box(dark,u-9,v-5,20,7);box('#a8987d',u-8,v-4,18,4);
      box('#6c604c',u+4,v-4,6,4);
      // Líquen nas juntas, sem duplicar a sombra ao pé das colunas.
      for(let j=0;j<5;j++){
        const a=u-8+((x*7+j*5)%15),b=v-1-((y*3+j*7)%6);
        box('#35421d',a,b,4,4);box('#697829',a,b,3,2);box('#9ca744',a,b,1,1);
      }
    }
    for(const path of paths){
      for(let i=1;i<path.length;i++){
        const [x,y]=path[i-1],[end,last]=path[i];
        for(let u=2*x;u<=2*end;u++){
          const v=Math.round(2*y+(u-2*x)*(last-y)/(end-x));
          depth.set(u>>1,Math.round(v/2));
          box(dark,u,v-7*mur-7,1,7*mur+8);
          for(let j=0;j<mur;j++){
            const a=v-7*(j+1),offset=u+7*(j%2),k=offset%15;
            if(!k)continue;
            box(tones[(Math.floor(offset/15)+j*3)%4],u,a,1,6);
            box(k===1?'#ceb78c':'#b19f80',u,a,1,k===1?5:1);
            if((u+3*j)%13<3)box('#675844',u,a+4,1,1);
            if((u+j*3)%31<5)box('#62702d',u,a+5,1,2);
          }
          box('#978469',u,v-16,1,2);
        }
        paliçada(box,2*x,2*y-16,2*end,2*last-16,x);
      }
    }
    if(id==='muralha-leste-carcere'){
      for(let y=168;y<=226;y+=6){
        box(dark,2147,y*2,18,13);box('#a69b7e',2148,y*2+1,16,10);
        box(lip,2148,y*2+1,3,9);box('#615444',2159,y*2+1,5,10);
      }
      // Na lateral vertical predominam os topos dos troncos.
      for(let v=324;v<432;v+=8){
        box('#301d17',2149,v,12,13);box('#75401e',2150,v+1,10,11);
        box('#a96a31',2150,v+1,4,10);box('#e1a65c',2150,v+1,10,6);
        box('#92511f',2152,v+2,6,4);box('#ba7a33',2153,v+3,4,2);
      }
      for(let x=1073;x<=1082;x++)depth.set(x,225);
    }
    for(const path of paths)for(const [x,y] of path)pilar(x,y);
    // Um desenho contínuo, dividido pelas profundidades dos planos de colisão.
    const planos=globalThis.PlanosBarreiras?.[id]?.map(p=>p[0])||[];
    const parts=[];
    for(let x=left;x<left+c.width/2;x++){
      const y=depth.get(x)??depth.get(x+1)??depth.get(x-1);
      if(y==null)continue;
      const pe=planos.reduce((a,b)=>Math.abs(a-y)<Math.abs(b-y)?a:b,planos[0]??y);
      const prev=parts.at(-1);
      if(prev&&prev.pe===pe&&prev.x+prev.w===x)prev.w++;
      else parts.push({x,w:1,pe});
    }
    return {c,left,top,parts};
  }
  function obter(id){
    if(!cache.has(id))cache.set(id,construir(id));
    return cache.get(id);
  }
  function atores(p,cam,out){
    if(!linhas[p.id])return false;
    const {c,left,top,parts}=obter(p.id);
    for(const {pe,x,w} of parts){
      if(cam&&(x*sx>cam.right||(x+w)*sx<cam.left))continue;
      out.push({key:p.id,componentId:p.id,componente:p,x:(x+w/2)*sx,
        y:pe*sy,depthY:pe*sy,height:c.height*sy/2,muralhaLocal:true,
        draw(ctx){ctx.drawImage(c,(x-left)*2,0,w*2,c.height,x*sx,top*sy,w*sx,c.height*sy/2);}});
    }
    return true;
  }
  function aplicar(actor){
    if(actor.muralhaLocal)return true;
    const id=actor.componente.id;
    if(!linhas[id])return false;
    const {c,left,top}=obter(id);
    actor.draw=ctx=>ctx.drawImage(c,left*sx,top*sy,c.width*sx/2,c.height*sy/2);
    return true;
  }
  globalThis.MuralhasCidade={atores,aplicar,paliçada,poste};
  if(typeof module!=='undefined')module.exports={linhas,paliçada,poste};
})();
