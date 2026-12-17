// A costura e os acessórios usam o mesmo plano de apoio dos atores da cidade.
(()=>{
  'use strict';
  const sx=1536/1250,sy=1024/833,cache=new Map();
  function layer(key,x,y,w,h,paint){
    if(!cache.has(key)){
      const cv=document.createElement('canvas');cv.width=w*2;cv.height=h*2;
      const g=cv.getContext('2d');paint(ModulosCenario.brush(g));
      cache.set(key,cv);
    }
    const tile=cache.get(key);
    return ctx=>ctx.drawImage(tile,x*sx,y*sy,w*sx,h*sy);
  }
  const insignias=[
    ['...#...','..###..','...#...','##.#.##','.#####.','...#...','..###..'],
    ['..###..','.#...#.','#..#..#','#.###.#','#..#..#','.#...#.','..###..'],
    ['.#...#.','###.###','.#...#.','...#...','#######','.#####.','..###..'],
    ['..#.#..','.#...#.','#..#..#','#######','.#####.','..###..','...#...'],
    ['..###..','.##.##.','..###..','...#...','...###.','...#...','...###.'],
    ['...#...','..###..','...#...','...#...','.#####.','...#...','...#...']
  ];
  function banner(p,t){
    const pattern=insignias[+p.id.slice(-1)-1];
    const plaza=p.id==='estandarte-3'||p.id==='estandarte-4';
    const cloth=plaza?{...p,x:p.x-4,y:p.y-5,w:p.w+8,h:p.h+4}:
      p.id==='estandarte-6'?{...p,x:673,w:13,h:30}:p;
    const art=layer(p.id,cloth.x,cloth.y,cloth.w,cloth.h,({box,line})=>{
      const w=cloth.w*2,h=cloth.h*2,c=cloth.w;
      box('#362116',0,0,w,6);box('#d7973e',1,1,w-2,3);box('#fcd278',3,1,w-6,1);
      for(let x=2;x<w-2;x++){
        const end=h-2-Math.round(Math.abs(x-c)*.76);
        box('#21171b',x,5,1,end-4);
        box(x<c?'#ecb14b':'#b8772b',x,6,1,end-7);
        if(x>4&&x<w-5){
          box(['#18376b','#214782','#1a3b72','#142c57'][Math.floor(x*4/w)],x,7,1,end-11);
          box('#0c192f',x,7,1,3);
          if(x%7===0)box('#f4cd763a',x,11,1,end-17);
        }
      }
      for(const x of [6,w-10]){box('#442614',x,0,4,7);box('#ffdb78',x+1,1,2,5);}
      const top=Math.round(h*.45)-8;
      pattern.forEach((row,j)=>[...row].forEach((ch,i)=>{
        if(ch!=='#')return;
        box('#713d15',c-7+i*2,top+j*2,2,3);
        box(i<4?'#ffdb67':'#e8a633',c-7+i*2,top+j*2,2,2);
      }));
      for(const d of [-1,1])line('#f5bd53',c,top+22,c+6*d,top+18,2);
    });
    const haste=p.y<600&&layer('haste-'+p.id,p.x+p.w/2-5,cloth.y-7,10,p.pe-cloth.y+8,({box,stone,wood})=>{
      const h=(p.pe-cloth.y+7)*2;
      wood(7,9,6,h-10);stone(1,h-7,18,9,2);
      box('#382116',6,5,8,9);box('#d69237',7,4,6,7);box('#ffdf76',9,1,2,6);
    });
    return ctx=>{if(haste)haste(ctx);VentoCidade.desenhar(ctx,cloth,art,t,sx,sy);};
  }
  function placard({wood,box,shade,stone,tiles,line}){
    shade(42,79,81,13);
    for(const x of [10,64]){wood(x,28,9,57);stone(x-2,78,13,9,2);}
    for(let i=0;i<4;i++)wood(14,31+9*i,55,11,i);
    for(const [x,y,w,h] of [[20,42,13,18],[34,45,11,12],[48,40,15,20]]){
      box('#402318',x+1,y+1,w,h);box('#f1d299',x,y,w,h);
      for(let j=4;j<h-3;j+=3)box('#a5875f',x+2,y+j,w-4-(j%4),1);
      box('#42291b',x+w/2,y,2,2);box('#972c1e',x+w-5,y+h-4,4,4);
    }
    tiles(4,17,76,2,['#202435','#283755','#354d73','#4b6689','#929799']);
    line('#f2b95b',38,27,42,23,2);line('#f2b95b',42,23,46,27,2);
  }
  function tavern({wood,box,line}){
    wood(2,20,7,86);line('#352115',7,48,23,31,4);line('#ad7133',8,47,23,31,2);
    wood(4,27,52,7);
    for(const x of [15,44]){box('#352115',x,31,3,12);box('#d0a652',x+1,32,1,9);}
    for(let j=0;j<4;j++)wood(10,41+j*9,42,11,j);
    for(const x of [10,47])wood(x,40,5,39);
    box('#3c2114',20,50,19,23);box('#d18a26',22,52,15,18);box('#ffdf68',24,53,4,15);
    for(const y of [54,66])box('#67472c',21,y,17,3);
    for(const x of [19,24,29,34])box('#fff2b8',x,48+x%3,6,6);
    for(const y of [54,64])line('#f9d16a',38,y,42,y,3);
    box('#e1af45',41,55,3,10);
  }
  let benches;
  function arbusto(b,p){
    const {box,line}=b,w=p.w*2,h=p.h*2;
    let seed=0;
    for(const ch of p.id)seed=(seed*31+ch.charCodeAt(0))>>>0;
    const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const alto=h>w*1.15,fruto=seed%3===0;
    const cores=seed%2?['#1b2a11','#2e4519','#426424','#69872c','#a0af42']:['#1b2914','#2b421c','#466125','#688038','#9aab50'];
    if(alto){
      box('#2d2116',w/2-2,h*.48,5,h*.49);
      box('#8b5123',w/2-1,h*.55,2,h*.4);
      for(const lado of [-1,1])line('#58391d',w/2,h*.75,w/2+lado*w*.2,h*.5,2);
    }
    const altura=alto?h*.73:h-1;
    for(let i=0;i<7;i++){
      const a=2*Math.PI*i/6,u=i===6?w*.43:w*(.5+.26*Math.cos(a)),v=i===6?altura*.44:altura*(.51+.23*Math.sin(a));
      const rx=w*(.19+rand()*.055),ry=altura*(.2+rand()*.065);
      for(let y=-ry;y<=ry;y+=2)for(let x=-rx;x<=rx;x+=2){
        if((x/rx)**2+(y/ry)**2>1.04+rand()*.18)continue;
        const tom=Math.max(0,Math.min(4,Math.floor(1.8-y/ry-x/rx*.8+rand()*1.5-i%2*.5)));
        box(cores[tom],u+x,v+y,3,3);
        if(tom>2&&rand()<.24)box('#c2bf54',u+x,v+y,2,1);
      }
      if(fruto&&i%2===0){box('#84241a',u,v,4,4);box('#de5120',u,v,3,2);box('#ffd480',u,v,1,1);}
    }
  }
  function aplicar(actor,t,s){
    const p=actor.componente;
    // A mureta que curva por trás do banco não pode cortar os pés do assento.
    if(/^canteiro-(oeste|leste)-norte-face$/.test(p.id))actor.depthY=332*sy;
    if(p.tipo==='arbusto'&&p.id.startsWith('rua-')){
      actor.draw=layer(p.id,p.x,p.y,p.w,p.h,b=>arbusto(b,p));
      return true;
    }
    if(p.id==='tenda-violeta'){
      // A ponta decorativa do piso se estende além do balcão, até a rua.
      actor.depthY=241*sy;
      const fase=(s?.village&&globalThis.Aldeia?.bancaNyx?.(s))||'fechada';
      const base=layer(p.id+'/'+fase,p.x,p.y,p.w,p.h,b=>caravana(b,fase));
      actor.draw=ctx=>{
        base(ctx);
        if(fase==='fechada')return;
        ctx.save();ctx.translate(p.x*sx,p.y*sy);ctx.scale(sx/2,sy/2);
        const tempo=movimentoReduzido?.matches?0:(t||0);
        for(const [x,y] of [[54,36],[94,47],[134,35],[82,128],[153,168],[179,176]]){
          ctx.globalAlpha=.4+.21*Math.sin(tempo*2.2+x);
          ctx.drawImage(luzCaravana(),x-21,y-21);
        }
        if(fase==='lunar'){
          ctx.globalAlpha=.8+.18*Math.cos(tempo*2.2);
          ctx.drawImage(luzCaravana(),115,193,60,40);
        }
        ctx.restore();
      };
      return true;
    }
    if(p.id.startsWith('cerca-solar-horta-')&&p.tipo==='folhagem-baixa'){
      actor.draw=layer(p.id,p.x,p.y,p.w,p.h,b=>{
        for(let i=7;i<p.w*2-4;i+=7){
          const y=p.w>20?Math.round(27-i*.12):22;
          ModulosCenario.foliage(b,i,y+(i%3),i,'#efd597');
        }
      });
      return true;
    }
    if(p.tipo==='bandeira')actor.draw=banner(p,t);
    else if(p.id==='quadro-da-camara'){
      actor.depthY=(p.y+43)*sy;
      actor.draw=layer(p.id,p.x,p.y,p.w,p.h,placard);
    }
    else if(p.id==='letreiro-da-pousada')actor.draw=layer(p.id,p.x,p.y,p.w,p.h,tavern);
    else if(p.tipo==='banco'){
      benches??=new Map(MobiliarioVaalara.street().filter(a=>a.name?.startsWith('Banco')).map(a=>[a.ids[0],a]));
      const item=benches.get(p.id);
      if(!item)return false;
      actor.draw=ctx=>{ctx.save();ctx.scale(sx,sy);item.draw(ModulosCenario.brush(ctx));ctx.restore();};
    }else return false;
    return true;
  }
  function cobble({box},x,y,w,k){
    box('#654c349c',x,y+2,w,7);box('#816445',x+1,y,w-2,9);
    box(['#b08c5d','#c79e68','#d4b07b'][k%3],x+1,y+1,w-2,6);
    box('#ebcb93',x+2,y+1,w-5,1);box('#9b774a',x+4,y+4,2,1);
  }
  const movimentoReduzido=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  function luzCaravana(){
    if(!cache.has('luz-nyx')){
      const c=document.createElement('canvas');c.width=c.height=42;
      const g=c.getContext('2d'),halo=g.createRadialGradient(21,21,1,21,21,21);
      halo.addColorStop(0,'#fffbea');halo.addColorStop(.35,'#df83ffb0');halo.addColorStop(1,'#913cfe00');
      g.fillStyle=halo;g.fillRect(0,0,42,42);cache.set('luz-nyx',c);
    }
    return cache.get('luz-nyx');
  }
  function caravana(b,fase){
    const aberta=fase!=='fechada',lunar=fase==='lunar';
    const {g,box,line,wood,stone,shade,flowers}=b;
    let seed=37;
    const rand=n=>((seed=Math.imul(seed,1664525)+1013904223>>>0)%n);
    for(let j=0;j<24;j++){
      const y=83+j*8;
      for(let i=0;i<14;i++){
        const x=25+i*15+(j%2)*7;
        const d=Math.hypot((x-130)/108,(y-159)/119);
        if(d>.95)continue;
        g.globalAlpha=Math.min(1,(.96-d)*6);
        box('#37283c',x,y,16,9);
        box(['#604657','#775b62','#6e5761'][rand(3)],x,y,14,7);
        box('#998070',x+1,y,10,1);
        box('#543c4d',x+2+rand(7),y+3,3,1);
      }
    }
    g.globalAlpha=1;
    for(let i=0;i<5;i++)stone(149+i*15,86+i*4,17,10,i);
    function toldo(x,y,w,h,azul){
      const cores=azul?['#241b42','#342754','#483475','#604893','#8567b7','#b29bdd']:
        ['#35182d','#481f43','#612e5e','#813e72','#ab558a','#d387ad'];
      shade(x+w/2,y+h-5,w+16,20);
      box('#271528',x+5,y+38,w-10,h-38);
      if(!aberta){
        // A lona baixada cobre o vão inteiro entre as vigas.
        for(let i=11;i<w-10;i++){
          const u=x+i,k=Math.round(2+Math.cos(i*.53)+.45*Math.cos(i*.31));
          box(cores[k],u,y+49,1,h-50);
          box(cores[0],u,y+h-9,1,7);
          box('#b77643',u,y+h-8,1,2);
        }
        box(cores[0],x+w/2-2,y+52,3,h-54);
        box('#ca9755',x+w/2,y+52,1,h-56);
      }else for(let i=0;i<3;i++){
        const u=x+w*.5-13+i*13;
        box('#926038',u,y+54,1,18+i*4);
        box('#663647',u-4,y+70+i*4,9,12);
        box('#f4ac62',u-2,y+72+i*4,5,8);
        box('#fff39c',u-1,y+73+i*4,2,5);
      }
      for(const lado of [-1,1]){
        const px=lado<0?x+5:x+w-11;
        wood(px,y+32,7,h-30,px);stone(px-2,y+h-3,11,7,1);
        for(let j=0;j<h-40;j++){
          const m=j/(h-40),d=Math.round(13+(.5-m)*(.5-m)*46);
          const u=lado<0?x+12:x+w-10-d;
          box(cores[0],u,y+38+j,d,1);
          for(let k=1;k<d-1;k++){
            const f=2+Math.round(1.5*Math.cos(k*17/d+m*3));
            box(cores[f],u+k,y+38+j,1,1);
          }
          box('#d2964c',lado<0?u+d-2:u+1,y+38+j,1,1);
          if(j===Math.floor((h-40)*.6))box('#ffcf56',u,y+38+j,d,4);
        }
      }
      for(let i=0;i<w;i++){
        const u=Math.abs(2*i/w-1),haut=Math.round(37*Math.pow(u,.63));
        const bas=Math.round(52+6*Math.sin(i*8*Math.PI/w)**2);
        box('#261629',x+i,y+haut,1,bas-haut+4);
        for(let j=haut+2;j<bas;j++){
          const vol=1.9+1.2*Math.cos(Math.atan2(i-w/2,j+9)*23)+.7*(1-i/w);
          box(cores[Math.max(1,Math.round(vol))],x+i,y+j,1,1);
        }
        box('#d48a47',x+i,y+haut,1,2);box('#fdc872',x+i,y+bas,1,2);
      }
      for(let j=0;j<=8;j++){
        const u=x+j*w/8;
        box('#733f25',u-2,y+53,5,9);box('#f6ae4f',u-1,y+54,2,6);
      }
      for(let j=-6;j<=6;j++){
        const r=6-Math.abs(j);
        box('#8a492b',x+w/2-r,y+j-4,r*2+1,1);
        box('#ffd06c',x+w/2-r,y+j-4,r+1,1);
      }
      if(!aberta){
        // Fecho de latão na junção das duas abas.
        const u=x+Math.floor(w/2),v=y+h-25;
        box('#321d25',u-6,v-4,13,10);box('#bc7840',u-5,v-3,11,8);
        box('#ffdb82',u-4,v-2,9,2);box('#38202a',u-1,v,3,4);
        return;
      }
      wood(x+21,y+h-18,w-42,16);
      box('#c28240',x+20,y+h-19,w-40,5);box('#ffcf7f',x+20,y+h-18,w-40,1);
      for(let j=27;j<w-25;j+=11){
        const u=x+j,v=y+h-29+rand(5);
        box('#201627',u,v,9,11);box(['#935bbe','#bd495f','#428082'][rand(3)],u+1,v+3,7,7);
        box('#d49e57',u+3,v-2,3,4);box('#fff6c2',u+2,v+4,2,3);
      }
      if(azul){
        // Faixa da banca voltada à rua, à esquerda da copa do bosque.
        const u=x+42,v=y+h-15;
        box('#311c36',u-13,v-2,27,21);box('#df994c',u-12,v-1,25,19);
        box(lunar?'#512981':'#302352',u-10,v-1,21,17);
        for(let j=-6;j<=6;j++){
          const raio=Math.round(Math.sqrt(36-j*j));
          const recorte=Math.round(Math.sqrt(Math.max(0,25-(j+2)**2)));
          box(lunar?'#fffcdb':'#eab363',u-raio,v+8+j,Math.min(raio+3-recorte,2*raio+1),1);
        }
        if(lunar){
          box('#f3dbff',u+5,v+3,1,5);box('#ffebfc',u+3,v+5,5,1);
        }
      }
    }
    toldo(24,22,126,136,false);
    toldo(104,92,123,124,true);
    toldo(184,153,79,120,false);
    function guirlanda(x,y,l,d){
      let dernier=0;
      for(let i=0;i<=l;i++){
        const u=x+i,v=y+Math.round(i*d/l+21*Math.sin(i*Math.PI/l));
        box('#21191f',u,v,2,2);box('#bf8e5f',u,v,1,1);
        if(i-dernier<20)continue;
        dernier=i;
        box('#45243c',u-1,v,3,9);box('#da9051',u-3,v+5,7,4);
        if(!aberta){
          box('#3d233a',u-5,v+9,11,10);box('#75455f',u-3,v+9,7,8);
          box('#a97981',u-3,v+9,2,7);box('#ae6939',u-2,v+19,5,2);
          continue;
        }
        box('#763895',u-5,v+9,11,10);box('#bc75df',u-4,v+9,8,8);
        box('#fff2ee',u-2,v+10,4,5);box('#efae53',u-2,v+19,5,2);
        const halo=g.createRadialGradient(u,v+13,1,u,v+13,16);
        halo.addColorStop(0,'#f6b3ff80');halo.addColorStop(1,'#c098ff00');
        box(halo,u-16,v-3,32,32);
      }
    }
    for(const x of [32,148])wood(x,11,5,47);
    guirlanda(34,12,116,1);guirlanda(22,132,86,-49);
    for(const [x,y] of [[29,180],[54,163],[79,177],[65,194],[89,208],[79,222],[104,232],[99,241],[119,240],[140,254],[156,256],[238,141],[247,132]]){
      for(let i=0;i<7;i++)ModulosCenario.foliage(b,x+rand(21)-10,y+rand(15)-7,i,'#ffd172');
      flowers(x-8,y-8,14);
    }
  }
  function caixote({g,line,box,wood,shade},garrafa){
    const alto=garrafa?32:40;
    shade(48,91,80,16);
    for(const lado of [-1,1]){
      g.save();g.translate(48,100);g.transform(lado,-.45,0,1,0,0);
      for(let j=0;j<alto;j+=8)wood(0,-alto+j,34,9,j);
      line('#372116',1,-alto+3,28,-6,5);
      line('#ad753d',1,-alto+3,28,-6,3);
      for(const x of [0,29]){
        wood(x,-alto,6,alto,x);
        for(const y of [-alto+4,-7])box('#dab884',x+1,y,2,2);
      }
      if(lado>0)box('#30141055',0,-alto,34,alto);
      g.restore();
    }
    g.save();g.translate(48,100-alto);g.transform(1,-.45,-1,-.45,0,0);
    for(let i=0;i<34;i+=9)wood(i,0,10,34,i);
    for(const y of [0,29])wood(0,y,35,6,y);
    g.restore();
    if(garrafa){
      shade(48,52,22,6);
      box('#281914',41,37,14,17);box('#633615',43,38,10,14);
      box('#301d17',45,28,6,10);box('#b57939',46,28,3,9);
      box('#c49b59',44,42,8,6);box('#ffe4a7',44,38,2,4);
    }
  }
  function adicionar(actors,cam){
    function incluir(id,x,y,w,h,pe,pintar){
      if(cam&&(x*sx>cam.right||(x+w)*sx<cam.left||y*sy>cam.bottom||(y+h)*sy<cam.top))return;
      actors.push({componentId:id,componente:{id,tipo:'mobiliario'},modularUrbano:true,
        x:(x+w/2)*sx,y:pe*sy,height:h*sy,draw:layer(id,x,y,w,h,pintar)});
    }
    incluir('caixote-camara',1027,182,48,56,232,b=>caixote(b,false));
    incluir('cerca-lenha',950,246,46,43,278,b=>{
      b.g.scale(2,2);
      MobiliarioVaalara.fence(b,[[[7,38],[23,29],[38,20]]],'oficinas');
    });
  }
  function piso(ctx){
    layer('moita-camara',990,204,48,38,b=>{
      for(let k=0;k<35;k++){
        const x=12+Math.round(68*(.5+.5*Math.sin(k*6.4)));
        const y=18+Math.round(32*(.5+.5*Math.cos(k*7.5)))+x*.22;
        ModulosCenario.foliage(b,x,y,k,k%2?'#f8d860':'#f3e3b8');
      }
    })(ctx);
    layer('viela',770,543,86,70,b=>{
      for(let i=0;i<7;i++){
        const v=82+i*7,u=91+i*3;
        cobble(b,u,v,16,i);cobble(b,u+17,v+1,14,i+1);
        if(i<3)cobble(b,u-14,v+2,13,i+2);
      }
    })(ctx);
    layer('travessa',931,438,62,38,b=>{
      for(let i=0;i<6;i++){
        const y=17+i*4,x=7+i*17;
        cobble(b,x,y,17,i);cobble(b,x-4,y+9,18,i+1);
      }
    })(ctx);
    layer('escada',1050,444,43,30,b=>{
      const {box,shade,line}=b;
      shade(39,18,72,29);
      for(let j=0;j<3;j++){
        const u=17-j*2,v=11+j*10,w=47+j*5;
        box('#493728',u,v+3,w,10);
        box('#85705a',u+1,v+5,w-2,5);
        box('#c2a580',u+1,v,w-3,7);
        box('#e2c79c',u+2,v+5,w-4,2);
        line('#66513a',u+14+11*(j%2),v,u+13+11*(j%2),v+9);
        box('#99805c',u+w-12,v+2,5,1);
      }
      for(const [x,y] of [[11,15],[63,14],[10,26],[66,26],[8,37],[68,37]])b.stone(x,y,10,10,x%3);
      for(const [x,y] of [[6,21],[71,21],[3,33],[72,34],[6,43],[70,43],[11,45],[64,45]]){
        for(let i=0;i<10;i++){
          const h=3+(i*7+x)%6;
          line(i%2?'#58612b':'#393f1f',x+i,y+2,x+i+(i%3)-1,y-h,2);
          box('#8b933e',x+i,y-h,1,2);
        }
      }
      for(const [x,y] of [[22,45],[47,47],[36,48],[54,44]])box('#b59660',x,y,5,2);
    })(ctx);
  }
  globalThis.DetalhesUrbanos={aplicar,piso,adicionar};
})();
