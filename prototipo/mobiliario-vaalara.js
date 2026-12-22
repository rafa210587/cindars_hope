// Coordenadas de apoio na cidade de 1250 × 833. Vãos interrompem a sequência de ripas.
(() => {
  const {fences,walls}=globalThis.AvenidasCidade||require('./avenidas-cidade.js');
  function fence({g,shade},paths,key='galinheiro',continua=false){
    const aged=key.includes('horta')||key.startsWith('acesso');
    const yard=key.startsWith('curral')||key==='galinheiro';
    const step=key==='solar'?12:aged?24:yard?22:20;
    const edge='#302014',lit=aged?'#977a4c':yard?'#b38848':'#a97d47';
    const wood=aged?'#685236':yard?'#805022':'#6c4224';
    g.save();g.lineCap='round';
    function stroke(c,w,a,b){
      g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();
    }
    function oval(c,x,y,rx,ry){
      g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();
    }
    for(const path of paths){
      const posts=[];
      for(let i=1;i<path.length;i++){
        const [x,y]=path[i-1],[u,v]=path[i],n=Math.max(1,Math.round(Math.hypot(u-x,v-y)/step));
        for(let j=0;j<n;j++)posts.push([Math.round(x+(u-x)*j/n),Math.round(y+(v-y)*j/n)]);
      }
      posts.push(path.at(-1));
      for(let i=1;i<posts.length;i++){
        const [x,y]=posts[i-1],[u,v]=posts[i];
        for(const h of [4.4,9.1]){
          const start=y-h+.55*Math.sin(x+h),end=v-h+.55*Math.sin(u+h);
          const offset=Math.abs(x-u)<6?(h>5?-1.4:1.4):0;
          const point=(t,j=0)=>[x+(u-x)*t+offset,start+(end-start)*t+j];
          stroke(edge,3.15,point(0),point(1));
          stroke(wood,2.25,point(0,-.16),point(1,-.16));
          stroke(lit,.65,point(.04,-1),point(.96,-1));
          const knot=.32+.18*Math.sin(x*h);
          stroke('#341d128f',.47,point(knot,.35),point(knot+.32,.12));
          stroke('#e0b56477',.5,point(knot+.13,-.44),point(knot+.38,-.3));
          stroke('#2a170f80',2.1,point(0),point(.14));
        }
      }
      for(const [index,[x,y]] of posts.entries()){
        const seed=Math.abs(17*x+31*y),top=y-12.6-seed%3;
        const tip=x+Math.sin(seed)*(aged?1.1:.5);
        const r=1.85+(seed%4)*.15;
        // A junta comum já recebeu sombra no fim da seção anterior.
        if(!continua||index>0)shade(x+1,y-1,8,3);
        stroke(edge,2*r+1,[x,y-1],[tip,top]);
        stroke(wood,2*r-.35,[x,y-1.35],[tip,top]);
        stroke('#412315bd',1.2,[x+r-.9,y-1],[tip+r-.9,top]);
        stroke(lit,.75,[x-r+.86,y-3],[tip-r+.86,top]);
        stroke('#392314ad',.46,[x-.35,y-2],[tip+.16,top+2+seed%4]);
        oval(edge,tip,top,r+.46,1.43);
        oval(lit,tip,top-.14,r-.15,1);
        oval('#764a29',tip,top-.16,r*.55,.45);
        oval('#ffdb90',tip-.52,top-.6,.55,.23);
        if(aged||yard){
          for(const k of [0,1])stroke(k?'#805427':'#ce9f54',.71,[tip-r,top+3+k],[tip+r,top+2.35+k]);
        }else{
          oval('#231914',tip,top+3.8,.66,.7);
          oval('#bea983',tip-.2,top+3.5,.3,.24);
        }
        if(aged)stroke('#545023aa',1.8,[x-.5,y-1],[x-.9,y-2-seed%3]);
      }
    }
    g.restore();
  }
  function laundry({wood,box,line,shade,pose},x,y,w,count,part='all',heightPole=28){
    if(part==='all'||part==='pole')for(const a of w?[x,x+w]:[x]){
      shade(a,y,9,3);wood(a-2,y-heightPole,5,heightPole+1,a);box('#cb9953',a-1,y-heightPole,3,1);
    }
    if(!w)return;
    const height=i=>y-24+Math.round(4*Math.sin(i*Math.PI/w));
    if(part==='all'||part==='rope')for(let i=0;i<w;i++)line('#3a2521',x+i,height(i),x+i+1,height(i+1));
    const span=Math.floor(w/(count+1));
    for(let i=0;i<count;i++){
      if(part!=='all'&&part!==i)continue;
      const u=Math.floor(span*(.55+i)),v=height(u);
      for(let j=0;j<13;j++){
        const dx=Math.round(Math.sin(pose.time*2+i+j*.17)*j*.16);
        box('#45282a',x+u+dx,v+j,span-2,2);
        box(['#b68e86','#b6b1a6','#f6e9cf','#bda9b8'][i],x+u+1+dx,v+j,span-4,1);
        box('#44233035',x+u+Math.floor(span*.45)+dx,v+j,1,1);
        box('#fff4c944',x+u+2+dx,v+j,2,1);box('#32162e44',x+u+span-5+dx,v+j,2,1);
      }
      for(const k of [1,span-5])box('#c78a36',x+u+k,v-2,2,4);
    }
  }
  function well({box,wood,shade,line}){
    const cx=1055,cy=639;
    shade(cx,649,44,9);
    // Três fiadas com juntas alternadas ao longo da borda elíptica.
    for(let i=-18;i<=18;i++){
      const arc=Math.round(6*Math.sqrt(1-(i/18)**2));
      for(let row=0;row<3;row++){
        const u=(i+20+row%2*5)%10,y=cy+arc+row*4;
        box('#30241d',cx+i,y,1,5);
        if(u&&Math.abs(i)<18){
          box(Math.abs(i)>14?'#59483a':u<4?'#9b896a':'#85765e',cx+i,y,1,3);
          box('#cab68d',cx+i,y,1,1);
        }
      }
      box('#312a22',cx+i,cy-arc,1,2*arc+1);
      if(arc>1)box('#ad9970',cx+i,cy-arc+1,1,2*arc-1);
      if(arc>3)box('#163d4a',cx+i,cy-arc+2,1,2*arc-5);
      if(arc>4)box(i%7?'#26647a':'#6eaaae',cx+i,cy,1,1);
    }
    for(const x of [1039,1066]){
      wood(x,622,5,21);box('#e3b667',x+1,622,3,1);
    }
    wood(1037,624,36,5);
    for(let i=0;i<7;i++)box(i%2?'#966832':'#dfbd75',1051+i,624,1,5);
    line('#bc9153',1054,629,1054,641);
    line('#402614',1073,626,1075,631,2);wood(1073,631,5,3);
  }
  function bench({g,box},p){
    const {north,x,span,a,b}=AvenidasCidade.benchFeet(p);
    // Uma projeção comum ao assento, ao encosto e às ferragens.
    g.save();g.translate(x,a);g.transform(1,(b-a)/span,0,1,0,0);g.scale(.5,.5);
    const w=span*2,ink='#2b201c',metal='#48403b';
    const recuo=Math.sign(b-a)*(north?8:6);
    box('#32211255',Math.min(-3,recuo-3),-8,w+7+Math.abs(recuo),10);
    for(const u of [0,w]){
      box(ink,u+recuo-2,-20,5,14);box('#695344',u+recuo-1,-18,3,11);
      box(ink,u-2,-15,5,16);box(metal,u-1,-12,3,12);
      box('#94826a',u-1,-9,1,8);box(ink,u-3,-2,7,3);
    }
    function prancha(y,h,cor){
      box(ink,-5,y,w+11,h);
      box(cor,-4,y+1,w+9,h-3);box('#ebae60',-3,y+1,w+7,1);
      box('#683419',-4,y+h-3,w+9,2);
      for(const u of [0,w])box('#45271d',u,y+3,2,2);
      box('#ffcd795a',6,y+3,w/3,1);box('#50221677',w-13,y+4,8,1);
    }
    function encosto(){
      g.save();g.translate(north?recuo:0,0);
      const y=north?-35:-29;
      for(const u of [0,w]){
        box(ink,u-2,y+3,5,20);box(metal,u-1,y+4,3,17);
        box('#9b8366',u-1,y+5,1,15);
      }
      prancha(y,10,north?'#aa5d2b':'#874623');
      g.restore();
    }
    if(north)encosto();
    // O plano horizontal recua em direção ao centro da praça.
    for(let j=0;j<=11;j++){
      const u=Math.round(recuo*(1-j/11));
      box(ink,u-5,j-22,w+11,1);
      if(j)box(['#efb567','#c78440','#b46b31','#72401f'][j%4],u-4,j-22,w+9,1);
    }
    box(ink,-5,-11,w+11,4);box('#82401d',-4,-11,w+9,2);
    for(const u of [0,w]){
      box(ink,u-2,-22,5,12);box(metal,u-1,-22,3,9);
      box('#ad8d64',u-1,-20,1,7);
      box(ink,u-3,-23,7,4);box('#ca8943',u-2,-22,5,2);
    }
    if(!north)encosto();
    g.restore();
  }
  function cart({g,shade},disabled){
    // Duas direções de fuga no chão, eixo comum às rodas.
    function stroke(c,w,...points){
      g.beginPath();for(const p of points)g.lineTo(...p);
      g.lineWidth=w;g.strokeStyle=c;g.stroke();
    }
    function beam(a,b,tone='#975828'){
      stroke('#261911',3.4,a,b);stroke(tone,2.2,a,b);
      stroke('#d49a50',.56,[a[0],a[1]-.8],[b[0],b[1]-.8]);
    }
    function wheel(x,y){
      g.save();g.translate(x,y);g.scale(.74,1);
      for(let i=0;i<5;i++){
        const u=Math.cos(i*Math.PI/5)*7,v=Math.sin(i*Math.PI/5)*7;
        stroke('#382315',1.6,[-u,-v],[u,v]);stroke('#ad773d',.75,[-u,-v],[u,v]);
      }
      for(const [radius,c,w] of [[7.6,'#201914',3.6],[7.3,'#936236',2],[8.1,'#948573',.64],[2,'#271713',2],[1.5,'#b98c56',1.5]]){
        g.beginPath();g.arc(0,0,radius,0,Math.PI*2);g.strokeStyle=c;g.lineWidth=w;g.stroke();
      }
      g.restore();
    }
    const wheels=!disabled.has('Carroça · rodas'),body=!disabled.has('Carroça · caixa');
    if(body||wheels)shade(965,409,38,9);
    if(wheels)wheel(956,404);
    if(body){
      for(const [x,y] of [[946,404],[959,411]])beam([x-7,y+10],[x+13,y-4],'#623516');
      for(let i=0;i<6;i++)beam([947+i*2.8,401+i*1.3],[968+i*2.8,389+i*1.3],'#603717');
      for(let i=0;i<3;i++){
        beam([947,400-i*3],[968,388-i*3]);
        beam([968,388-i*3],[983,395-i*3],'#70411b');
      }
    }
    if(!disabled.has('Carroça · lenha')){
      for(const [x,y] of [[951,397],[955,399],[959,401],[953,394],[957,396]]){
        beam([x,y],[x+19,y-11],'#663a19');
        g.fillStyle='#dea35a';g.beginPath();g.arc(x,y,1.35,0,Math.PI*2);g.fill();
        g.fillStyle='#774820';g.fillRect(x-.5,y-.5,1,1);
      }
    }
    if(body){
      for(let i=0;i<3;i++){
        beam([947,401-i*3],[962,408-i*3],'#76401d');
        beam([962,408-i*3],[983,396-i*3]);
      }
      for(const [x,y] of [[947,401],[962,408],[983,396]])beam([x,y+1],[x,y-8],'#583319');
    }
    if(wheels)wheel(972,410);
  }
  function street(){
    const out=[];
    const add=(name,ids,draw,animated=false)=>out.push({name,ids,draw,animated});
    for(const [key,paths] of Object.entries(fences))out.push({
      name:'Cerca · '+key.replaceAll('-',' '),ids:['cerca-'+key],density:3,
      // A ponta da cerca sobe até o canteiro, além da área do antigo sprite.
      padding:key==='solar-horta'?20:10,draw:b=>fence(b,paths,key)
    });
    add('Varal do solar',['varal-do-solar'],b=>laundry(b,781,586,50,3),true);
    add('Varal da viela',CidadeComponentes.catalogo.filter(p=>p.id.startsWith('varal-viela-')).map(p=>p.id),b=>laundry(b,792,620,34,2),true);
    add('Poço',['poco-do-curral'],well);
    out.push({ids:['carroca-da-forja'],parts:['Carroça · caixa','Carroça · rodas','Carroça · lenha'],density:3,draw:cart});
    for(const p of CidadeComponentes.catalogo){
      if(p.tipo==='banca')out.push(...BancasVaalara.build(p));
      if(p.tipo==='poste')add(p.id.replace('poste-','Lampião · '),[p.id],null);
      if(p.tipo==='banco')add('Banco · '+p.id.slice(9,-6),[p.id],b=>bench(b,p));
    }
    return out;
  }
  // O vão entre os montantes recebe a cortina animada de porta-MarketHall.
  function market(b){
    const {pose,box,wood,stone,shade,flowers}=b;
    shade(335,324,58,8);box('#332019',310,287,44,37);
    for(let i=0;i<4;i++)stone(309+11*i,321,12,6,i);
    for(const x of [309,329,350])wood(x,291,5,34,x);
    for(const y of [310,320]){
      wood(311,y,19,5);
      for(let j=0;j<4;j++){
        const x=312+j*4,v=y-4-j%2;
        box('#412614',x,v,4,5);box(y===310?'#ce4d26':'#6d983a',x,v,3,4);
        box('#fed574',x,v,2,1);box('#769135',x+1,v-1,2,1);
      }
    }
    stone(332,325,19,4,0);ModulosCenario.barrel(b,352,330,9);flowers(304,319,10);
    wood(309,281,47,7);
    for(let row=0;row<18;row++){
      const width=43+row*.72;
      for(let i=0;i<9;i++){
        const x=Math.round(332+(i/9-.5)*width),r=Math.round(332+((i+1)/9-.5)*width);
        const y=284+row+Math.round(Math.sin(pose.time*2+i*.8)*row/32);
        box(i%2?'#f6dca5':'#b53920',x,y,r-x,2);
        box(i%2?'#fff2cb':'#ee6842',x,y,1,2);
        if(row===17){
          box('#412011',x,y+1,r-x,4);box(i%2?'#eabd77':'#8d2e1d',x,y+1,r-x-1,3);
          box('#f7bd62',x+1,y+3,r-x-3,1);
        }
      }
    }
    wood(315,277,35,6);flowers(316,276,34);
  }
  // O alpendre pertence à parede. As duas folhas móveis continuam em atores próprios.
  function porch({box,wood,stone,tiles,flowers,shade,line}){
    shade(168,368,83,9);
    for(const [x,y,w] of [[144,339,15],[181,345,17]]){
      box('#2b1913',x-6,y-3,w+12,375-y);
      for(const u of [x-5,x+w+1]){
        wood(u,y-2,5,374-y,u);
        stone(u-1,366,7,7,u);
      }
      wood(x-6,y-4,w+12,5);
      const bottom=y+(x===144?29:28);
      for(let j=0;j<2;j++){
        const left=x-2-j*2,v=bottom+j*3;
        box('#38271e',left,v,w+4+j*4,4);
        box('#967452',left+1,v,w+2+j*4,3);
        box('#dfb982',left+1,v,w+2+j*4,1);
      }
      tiles(x-8,y-15,w+16,1,['#3a211a','#8a3921','#ad5029','#934320','#e99047']);
      // Placas penduradas nas vigas: folhas do Carvalho e caneca da pousada.
      const a=x-15,v=y+3;
      wood(a-2,v-6,16,4);
      for(const u of [a+2,a+9])line('#32201a',u,v-4,u,v+2,2);
      wood(a,v,13,14);box('#3a2116',a+2,v+2,9,10);
      if(x===144){
        box('#da9244',a+6,v+6,2,5);
        box('#628339',a+3,v+4,8,4);box('#96b64d',a+5,v+2,4,5);
        box('#d6df6c',a+4,v+4,3,2);
      }else{
        box('#ca8430',a+3,v+4,6,7);box('#ffca54',a+4,v+4,2,6);
        box('#ffe7a9',a+3,v+3,6,2);box('#ecbf73',a+8,v+5,3,4);
        box('#60361b',a+9,v+6,1,2);
      }
    }
    flowers(126,369,13);flowers(163,370,13);
  }
  function patio({g,box,wood,shade}){
    shade(171,398,54,10);
    for(const x of [150,188]){
      wood(x-3,389,5,16,x);wood(x+4,389,5,16,x);
      wood(x-4,390,14,6,x);
    }
    for(const x of [156,183])wood(x,388,6,15,x);
    g.save();g.translate(171,389);g.transform(1,-.17,.3,1,0,0);
    for(let j=0;j<3;j++)wood(-19,j*4-6,39,6,j);
    for(const x of [-13,8]){
      box('#30190e',x,-9,6,8);box('#ebac43',x+1,-8,4,6);
      box('#fff1b6',x,-9,6,2);box('#ffdc79',x+5,-7,2,4);
    }
    box('#392719',-5,-4,10,6);box('#e0be89',-4,-4,8,4);box('#b36424',-3,-5,6,4);
    g.restore();
  }
  const allParts=new Set(),stands=new Map(),panels=new Map();
  const sx=1536/1250,sy=1024/833;
  function paint(g,t,draw){
    g.save();g.scale(sx,sy);
    draw(ModulosCenario.brush(g,{time:t}));
    g.restore();
  }
  // Cada vão recebe sua própria profundidade. O atlas antigo pode trazer
  // vários recortes da mesma cerca, que devem ser substituídos uma só vez.
  function sections(key,paths=fences[key]){
    if(panels.has(key))return panels.get(key);
    const result=[];
    for(const path of paths)for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],x=Math.min(a[0],b[0])-6,y=Math.min(a[1],b[1])-20;
      const tile=document.createElement('canvas');
      tile.width=3*(Math.abs(a[0]-b[0])+12);tile.height=3*(Math.abs(a[1]-b[1])+26);
      const k=tile.getContext('2d');k.scale(3,3);k.translate(-x,-y);
      fence(ModulosCenario.brush(k),[[a,b]],key,i>1);
      const depthY=(a[1]+b[1])*.5*sy;
      result.push({x:(a[0]+b[0])*.5*sx,y:depthY,depthY,draw(g){
        g.drawImage(tile,x*sx,y*sy,tile.width*sx/3,tile.height*sy/3);
      }});
    }
    panels.set(key,result);return result;
  }
  // A cerca da loja foi pintada no chão e nos primeiros pixels da muralha.
  // A trilha contorna o lote por fora. O recuo entre 915 e 944 é o acesso à loja.
  function quintal(actors,s){
    const contorno=EnderecosCidade.shopFence;
    const caminhos=[contorno.slice(0,10),[...contorno.slice(12),contorno[0]]];
    const componente={id:'cerca-loja',tipo:'cerca'};
    const parte={componente,componentId:componente.id,modularUrbano:true};
    for(const secao of sections('loja',caminhos))actors.push({...parte,...secao});
    if(globalThis.AtmosferaRural?.season(s?.day||1)===3)return;
    if(!panels.has('grama-loja')){
      const cv=document.createElement('canvas');cv.width=580;cv.height=260;
      const g=cv.getContext('2d');g.translate(-1460,-1156);
      const b=ModulosCenario.brush(g);
      for(const [x,y] of [[861,629],[862,644],[863,658],[989,657],[977,669]]){
        const u=x*2,v=y*2;
        b.line('#304115',u,v,u+1,v-28,3);
        for(const j of [-1,1])b.line('#779735',u,v-9,u+j*7,v-16,3);
        for(let i=0;i<10;i++)b.box(i%2?'#e99d26':'#ffca42',u-2+7*Math.cos(.628*i),v-30+7*Math.sin(.628*i),5,5);
        b.box('#623315',u-4,v-32,9,9);b.box('#a15b1e',u-3,v-31,5,3);
      }
      panels.set('grama-loja',cv);
    }
    const cv=panels.get('grama-loja');
    actors.push({...parte,x:880*sx,y:-8*sy,depthY:-8*sy,draw(ctx){
      ctx.drawImage(cv,730*sx,578*sy,290*sx,130*sy);
    }});
  }
  // As duas muralhas seguem os mesmos vértices dos apoios. Um trecho por
  // desnível permite ao caminhante contornar o muro sem cruzar a face da pedra.
  function muralha(id){
    if(panels.has(id))return panels.get(id);
    const path=walls[id],parts=[];
    for(let i=1;i<path.length;i++){
      const [x,y]=path[i-1],[u,v]=path[i],top=Math.min(y,v)-26;
      const tile=document.createElement('canvas');
      tile.width=(u-x+14)*2;tile.height=(Math.abs(y-v)+36)*2;
      const g=tile.getContext('2d'),b=ModulosCenario.brush(g);
      g.translate(14,(y-top)*2);
      const slope=(v-y)/(u-x),n=Math.round((u-x)/8);
      g.save();g.transform(1,slope,0,1,0,0);
      b.box('#2a221e',0,-17,(u-x)*2,17);
      for(let j=0;j<n;j++){
        const a=Math.round(j*2*(u-x)/n),w=Math.round((j+1)*2*(u-x)/n)-a;
        for(let row=0;row<2;row++){
          b.stone(a,-15+row*7,w+1,8,i+j+row);
          b.box('#30282135',a,-14+row*7,w,6);
        }
        if((i+j)%3===0)b.box('#76702b',a+3,-3,7,2);
      }
      g.restore();
      const madeira=globalThis.MuralhasCidade||require('./muralhas-cidade.js');
      madeira.paliçada(b.box,0,-16,(u-x)*2,2*(v-y)-16,x);
      // O trecho mais próximo da câmera tem que mostrar a face inteira do poste.
      for(const a of [0,u-x]){
        const base=2*slope*a;
        for(let j=0;j<2;j++)b.stone(2*a-9,base-16+j*9,18,10,i+j);
        b.stone(2*a-11,base-20,22,6,2);
        madeira.poste(b.box,2*a,base-19);
        if((i+(a?1:0))%2)ModulosCenario.foliage(b,2*a-1,base+3,i,'#e8bd55');
      }
      const depthY=(y+v)*.5*sy;
      parts.push({x:(x+u)*.5*sx,y:depthY,depthY,height:tile.height*.5*sy,draw(ctx){
        ctx.drawImage(tile,(x-7)*sx,top*sy,tile.width*.5*sx,tile.height*.5*sy);
      }});
    }
    panels.set(id,parts);return parts;
  }
  function compose(actors,t,cam,ocultos,s){
    if(!globalThis.ModulosCenario)return;
    const seen=new Set();
    if(cam&&cam.right>730*sx&&cam.left<1020*sx&&cam.bottom>578*sy&&cam.top<708*sy&&!ocultos?.has("cerca-loja"))quintal(actors,s);
    for(let i=actors.length-1;i>=0;i--){
      const actor=actors[i],p=actor.componente,id=p.id;
      if(walls[id]){
        actors.splice(i,1);
        if(!seen.has(id)){
          seen.add(id);
          for(const part of muralha(id))actors.push({...actor,...part});
        }
      }else if(p.tipo==='cerca'&&fences[id.slice(6)]){
        actors.splice(i,1);
        if(!seen.has(id)){
          seen.add(id);
          for(const part of sections(id.slice(6)))actors.push({...actor,...part});
        }
      }else if(id==='predio-taverna'){
        const original=actor.draw;
        if(!actor.fachadaPropria)actor.draw=g=>{original(g);paint(g,t,porch);};
        actors.push({componentId:id,componente:p,modularUrbano:true,x:171*sx,y:403*sy,depthY:403*sy,
          height:24*sy,draw:g=>paint(g,t,patio)});
      }else if(id==='predio-mercado'&&!actor.fachadaPropria){
        actor.modularUrbano=true;
        actor.draw=g=>paint(g,t,market);
      }else if(p.tipo==='banca'&&globalThis.BancasVaalara){
        if(!stands.has(id))stands.set(id,BancasVaalara.build(p));
        actor.bancaModular=true;
        actor.draw=g=>paint(g,t,b=>{
          for(const stand of stands.get(id))stand.draw(b,allParts,s);
          if(id==='banca-azul')ModulosCenario.barrel(b,305,393,9);
          if(id==='banca-vermelha'){
            b.shade(274,440,19,5);b.wood(266,431,14,11);
            for(const x of [266,277])b.wood(x,430,3,13);
            for(const x of [268,272,276])b.box('#ce4524',x,428,3,4);
            b.shade(283,428,12,3);b.wood(279,421,8,7);
            b.box('#a8ac42',280,419,6,3);
          }
        });
      }else if(id==='varal-do-solar'||id.startsWith('varal-viela-')){
        actor.modularUrbano=true;
        // As folhas baixas do canteiro crescem atrás da base do poste oeste.
        if(id==='varal-viela-poste-oeste')actor.depthY=(p.pe+.25)*sy;
        actor.draw=g=>paint(g,t,b=>{
          if(id==='varal-do-solar')laundry(b,p.x+8,p.pe,50,3);
          else if(id.includes('-poste-'))laundry(b,p.x+Math.floor(p.w/2),p.pe,0,0,'pole',p.h-1);
          else if(id.endsWith('corda'))laundry(b,p.x,p.y+24,34,2,'rope');
          else if(id.endsWith('rosa'))laundry(b,p.x-5,p.y+20,34,2,0);
          else laundry(b,p.x-19,p.y+20,34,2,1);
        });
      }
    }
  }
  globalThis.MobiliarioVaalara={street,fence,compose};
})();
