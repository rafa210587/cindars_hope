// Coordenadas de apoio na cidade de 1250 × 833. Vãos interrompem a sequência de ripas.
(() => {
  const fences={
    'solar':[[[669,567],[690,569],[721,567]],[[750,566],[758,566]]],
    'solar-horta':[[[686,668],[706,677],[716,677]],[[746,677],[768,674],[782,665],[797,649]]],
    'curral-interna':[[[1013,564],[1090,566]],[[1147,561],[1193,554]]],
    'curral-sul':[[[1011,618],[1035,627],[1108,631],[1158,626],[1197,615]]],
    'curral-norte':[[[1087,484],[1126,490],[1164,489],[1195,480]]],
    'curral-lateral':[[[1117,414],[1097,431],[1099,478]]],
    'oficinas':[[[948,425],[987,441],[1024,440]]],
    'curtume':[[[963,452],[1000,461],[1028,454],[1041,439]]],
    'horta-norte':[[[424,599],[470,605],[510,614],[558,613]]],
    'horta-oeste':[[[411,642],[451,666],[502,670],[549,666]]],
    'acesso-sul-oeste':[[[507,757],[545,771],[597,792]]],
    'acesso-sul-leste':[[[682,795],[717,776],[741,763]]]
  };
  function fence(b,paths){
    const {wood,line,box,shade}=b;
    for(const path of paths){
      const posts=[];
      for(let i=1;i<path.length;i++){
        const [x,y]=path[i-1],[u,v]=path[i],n=Math.ceil(Math.hypot(u-x,v-y)/18);
        for(let j=0;j<n;j++)posts.push([Math.round(x+(u-x)*j/n),Math.round(y+(v-y)*j/n)]);
      }
      posts.push(path.at(-1));
      for(let i=1;i<posts.length;i++){
        const [x,y]=posts[i-1],[u,v]=posts[i];
        line('#1b140e55',x,y,u,v,2);
        for(const z of [6,11]){
          line('#351c13',x,y-z,u,v-z,3);line('#995424',x,y-z,u,v-z,2);
          line('#db9640',x,y-z,u,v-z);
        }
      }
      for(const [x,y] of posts){
        shade(x+1,y-1,9,3);wood(x-2,y-15,5,16,x);
        box('#3d2413',x-2,y-16,5,4);box('#f6be65',x-1,y-15,3,2);
        box('#291c17',x,y-10,1,1);
      }
    }
  }
  function laundry({wood,box,line,shade,pose},x,y,w,count){
    for(const a of [x,x+w]){shade(a,y,9,3);wood(a-2,y-28,5,29,a);box('#cb9953',a-1,y-28,3,1);}
    const height=i=>y-24+Math.round(4*Math.sin(i*Math.PI/w));
    for(let i=0;i<w;i++)line('#3a2521',x+i,height(i),x+i+1,height(i+1));
    const span=Math.floor(w/(count+1));
    for(let i=0;i<count;i++){
      const u=Math.floor(span*(.55+i)),v=height(u);
      for(let j=0;j<13;j++){
        const dx=Math.round(Math.sin(pose.time*2+i+j*.17)*j*.16);
        box('#45282a',x+u+dx,v+j,span-2,2);
        box(['#b7706a','#7b9aaf','#f3d9aa','#bda9b8'][i],x+u+1+dx,v+j,span-4,1);
        box('#fff4c944',x+u+2+dx,v+j,2,1);box('#32162e44',x+u+span-5+dx,v+j,2,1);
      }
      for(const k of [1,span-5])box('#c78a36',x+u+k,v-2,2,4);
    }
  }
  function well({box,wood,stone,tiles,shade}){
    shade(1057,652,49,9);
    for(let j=0;j<2;j++)for(let i=0;i<5;i++)stone(1038+i*7,645+j*5-Math.round(Math.abs(i-2)**2),8,6,i+j);
    for(let x=-16;x<=16;x++){
      const d=Math.round(5*Math.sqrt(1-(x/16)**2));
      box('#35251e',1056+x,641-d,1,2*d+2);box('#77695c',1056+x,642-d,1,2*d);
      if(d>1)box('#154054',1056+x,643-d,1,2*d-3);
    }
    box('#388987',1048,643,8,1);
    for(const x of [1038,1069])wood(x,628,5,21);
    wood(1041,633,30,4);box('#542914',1054,636,1,6);wood(1051,639,8,7);
    tiles(1033,616,46,2,['#282829','#444051','#504952','#595459','#98836b']);
  }
  function stall(b,p){
    const {line,wood,box,shade,pose}=b;
    function booth(x,y,w,h,dir,color,goods){
      const side=Math.round(w*.25),face=w-side,rise=Math.round(w*.21),depth=Math.round(w*.23);
      const bottom=y+h-3;
      const point=(u,v,z)=>[Math.round(x+(dir>0?u+side-v:w-u-side+v)),Math.round(bottom-rise*u/face-depth*v/side-z)];
      function beam(a,c,z){
        line('#311d13',...a,...c,z);line('#915226',a[0],a[1]+1,c[0],c[1]+1,z-2);
        line('#c98e44',a[0],a[1]+1,c[0],c[1]+1);
      }
      shade(x+w*.5,bottom-10,w,10);
      const top=h-rise-depth-5;
      for(const u of [1,face-3])for(const v of [0,side-1]){
        const [a,c]=point(u,v,top);wood(a-2,c,5,top+1,u+v);
      }
      for(const z of [12,8,4]){
        beam(point(0,0,z),point(face,0,z),5);beam(point(0,side,z),point(0,0,z),5);
      }
      for(let j=0;j<side;j++)line('#694019',...point(0,j,13),...point(face,j,13),2);
      for(let j=side-2;j>=0;j-=4)for(let i=2;i<face-2;i+=5){
        const [a,c]=point(i,j,15),tone=goods[Math.floor(i*goods.length/face)];
        box('#452811',a-2,c-2,5,4);box(tone,a-1,c-3,3,4);box('#ffe8a6',a-1,c-3,2,1);
        if((i+j)%3)box('#618432',a+1,c-4,2,1);
      }
      beam(point(0,0,13),point(face,0,13),3);
      for(let j=side;j>=0;j--)for(let i=0;i<=face;i++){
        const f=j/side,fold=Math.sin(pose.time*2.4+i*.22)*Math.pow(1-f,2);
        const [a,c]=point(i,j,top+3*f+fold);
        const stripe=i%12<6?color:'#d9c598';
        if(!j)box('#39221a',a-1,c,3,4);
        box(stripe,a,c,2,2);
        if(i%6===0)box('#34200d55',a,c,1,2);
        if(j<=2)box('#24142c55',a,c+1,2,2);
        if(j===side)box('#351f18',a,c-1,2,1);
      }
      for(const u of [1,face-2]){
        const [a,c]=point(u,0,13);box('#e1ae54',a,c+2,1,1);
      }
    }
    const {x,y,w,h}=p;
    const fruit=['#bf3921','#739e30','#f1ad24'],fish=['#6a9eaf','#c99747','#749465'];
    if(p.id==='banca-dupla'){
      booth(x+31,y+2,50,54,-1,'#b7472b',fruit);
      booth(x+2,y+19,64,60,1,'#31568a',fish);
    }else{
      const blue=p.id==='banca-azul';
      booth(x+3,y+1,w-7,h-2,blue?1:-1,blue?'#36659a':p.id==='banca-verde'?'#547c2a':'#b84122',blue?fish:fruit);
    }
  }
  function bench({line,shade,wood},p){
    const x=p.x+3,y=p.y+p.h-5,s=p.id.includes('oeste')?-1:1;
    const a=y-(s>0?6:0),b=a+s*6;
    shade(x+10,y-3,25,6);
    for(const [u,v] of [[x,a],[x+17,b]])wood(u,v-12,4,15);
    for(const z of [0,4,11]){
      line('#342318',x-1,a-z,x+19,b-z,4);
      line('#98532b',x-1,a-z,x+19,b-z,3);
      line('#dfa053',x-1,a-z,x+19,b-z);
    }
  }
  function street(){
    const out=[];
    const add=(name,ids,draw,animated=false)=>out.push({name,ids,draw,animated});
    for(const [key,paths] of Object.entries(fences))add('Cerca · '+key.replaceAll('-',' '),['cerca-'+key],b=>fence(b,paths));
    add('Varal do solar',['varal-do-solar'],b=>laundry(b,781,581,50,4),true);
    add('Varal da viela',CidadeComponentes.catalogo.filter(p=>p.id.startsWith('varal-viela-')).map(p=>p.id),b=>laundry(b,792,620,34,2),true);
    add('Poço',['poco-do-curral'],well);
    for(const p of CidadeComponentes.catalogo){
      if(p.tipo==='banca')add(p.id.replace('banca-','Banca · '),[p.id],b=>stall(b,p),true);
      if(p.tipo==='poste')add(p.id.replace('poste-','Lampião · '),[p.id],null);
      if(p.tipo==='banco')add('Banco · '+p.id.slice(9,-6),[p.id],b=>bench(b,p));
    }
    return out;
  }
  globalThis.MobiliarioVaalara={street};
})();
