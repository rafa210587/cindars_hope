// Cada fábrica descreve peças por âncora local. Nenhuma peça lê pixels do mapa.
(() => {
  const ink='#291a18',dark='#532b19',oak='#995323',gold='#ce863a',light='#f5bd64';
  function brush(g,pose={}){
    const box=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
    function line(c,x,y,u,v,size=1){
      const n=Math.max(1,Math.abs(u-x),Math.abs(v-y));
      for(let i=0;i<=n;i++)box(c,x+(u-x)*i/n,y+(v-y)*i/n,size,size);
    }
    // Veios seguem o comprimento da tábua. A semente é local, independente do quadro.
    function grain(x,y,w,h,seed=0){
      const horizontal=w>=h,len=Math.max(w,h),size=Math.min(w,h);
      if(size<2||len<5)return;
      const phase=(seed*17+x*7+y*3)>>>0;
      const knot=2+phase%Math.max(1,len-4),mid=Math.floor(size/2);
      const dot=(u,v,color)=>box(color,x+(horizontal?u:v),y+(horizontal?v:u),1,1);
      for(let u=0;u<len;u++){
        const bend=Math.exp(-Math.pow((u-knot)/4,2));
        for(let v=0;v<size;v++){
          const ring=(v-mid)*(1+.6*bend)+.38*Math.sin(u*.24+phase+v*.3);
          const tone=Math.sin(ring*2.5+phase)+.55*Math.sin(u*.13+v*.6+seed);
          if(tone>.55)dot(u,v,'#ffcc7133');
          else if(tone<-.55)dot(u,v,'#31130448');
        }
      }
      if(len>15&&size>=4&&phase%3===0){
        for(let u=knot-2;u<=knot+2;u++)dot(u,mid,'#371a0b99');
        dot(knot,mid-1,'#44230d99');dot(knot-1,mid+1,'#f2b55f77');
      }
    }
    function wood(x,y,w,h,seed=0){
      box(ink,x,y,w,h);box(dark,x+1,y+1,w-2,h-2);
      box(['#a45a27','#a8622c','#985023'][Math.abs(seed)%3],x+1,y+1,w-3,h-3);
      box(gold,x+1,y+1,w-3,1);box('#db9746',x+1,y+1,1,h-3);
      grain(x+1,y+1,w-3,h-3,seed);
    }
    function stone(x,y,w,h,i){
      box('#38262a',x,y,w,h);box('#5c4a49',x+1,y+1,w-2,h-2);
      box(['#928276','#837267','#a08c78'][i%3],x+1,y+1,w-3,h-3);
      box('#c7b197',x+2,y+1,w-5,1);box('#6c5952',x+w-5,y+h-4,2,1);
    }
    function shade(x,y,w,h){
      for(let i=0;i<h;i++){
        const t=(i+.5)/h*2-1,a=Math.round(w*.5*Math.sqrt(1-t*t));
        box('#1a0e1666',x-a,y+i,a*2,1);
      }
    }
    function flowers(x,y,w){
      for(let i=0;i<w-4;i+=3){
        const u=x+i,v=y+Math.round(2*Math.sin(i*4));
        box('#25301b',u,v,6,6);box('#466522',u+1,v-1,4,5);box('#95a838',u+1,v,2,2);
        if(i%2){box(i%4===1?'#e77d46':'#fff0c0',u+2,v-2,3,3);box('#ffbc44',u+3,v-1,1,1);}
      }
    }
    function windowPane(x,y,w,h){
      wood(x,y,w,h);box(ink,x+3,y+3,w-6,h-6);
      for(const u of [x+5,x+w/2+1])for(const v of [y+5,y+h/2+1]){
        box('#bc682d',u,v,w/2-6,h/2-6);box('#ffcc61',u+1,v+2,w/2-8,h/2-8);
        box('#ffed9b',u+2,v+h/2-9,2,2);
      }
      wood(x-2,y+h-2,w+4,6);
    }
    function tiles(x,y,w,rows,colors){
      for(let j=0;j<rows;j++){
        const start=x+Math.round((rows-j)*1.7),v=y+j*7,end=x+w-(start-x);
        box(ink,start,v,end-start,9);
        for(let u=start;u<end;u+=10){
          const a=Math.min(10,end-u),n=(u*7+j*3)%3;
          if(a>5){
            box(colors[0],u+1,v,a-1,8);box(colors[n+1],u+1,v+1,a-3,5);
            box(colors[4],u+2,v+3,1,2);box(colors[4],u+3,v+5,a-6,1);
            box('#29132044',u+1,v,a-1,2);
            if(n===2)box('#ffdd8850',u+3,v+4,2,1);
          }
        }
        box('#23132844',x+w/2,v,end-(x+w/2),7);
      }
      wood(x-1,y+rows*7,w+2,7);
      for(const side of [1,-1]){
        const u=side===1?x:x+w-4;
        line(ink,u+side*rows*1.7,y,u,y+rows*7,4);
        line(colors[2],u+1+side*rows*1.7,y,u+1,y+rows*7,2);
      }
      wood(x+rows*1.7-1,y-4,w-rows*3.4+2,6);
    }
    function door(arched){
      const f=pose.open||0,angle=f*f*(3-2*f)*1.44;
      wood(-17,-45,34,46);
      if(arched)for(const d of [-1,1])line('#4e2a13',-2,-51,d*17-2,-42,5);
      g.save();g.beginPath();g.roundRect(-14,-46,28,46,arched?[12,12,0,0]:0);g.clip();
      InterioresUrbanos.threshold(g,pose.house||'House_Residential_1',-14,-46,28,46);
      g.translate(-14,0);g.transform(Math.cos(angle),-.14*Math.sin(angle),0,1,0,0);
      box(ink,0,-46,28,46);
      for(let i=0;i<4;i++){
        box(i%2?'#73401c':'#603214',i*7+1,-45,6,44);
        grain(i*7+1,-45,6,44,i);
      }
      for(const y of [-32,-10]){box('#291d15',0,y,10,3);box('#987c52',2,y,2,1);}
      if(arched)for(let x=5;x<=20;x+=5)box('#f6a63a',x,-38,3,6);
      box(ink,19,-22,6,6);box('#e5a040',20,-21,4,4);box('#ffdb83',20,-21,2,1);
      box('rgba(26,13,5,'+f*.5+')',0,-46,28,46);g.restore();
      if(arched)stone(-20,0,40,6,2);
    }
    return {box,line,wood,grain,stone,shade,flowers,windowPane,tiles,door,pose};
  }
  // A porta é o ponto zero. As duas alas têm larguras diferentes, como no vale.
  function farmhouse(){
    const parts=[],add=(name,draw)=>parts.push({name,draw});
    function pane({box,line},x,y,w,h){
      box('#412815',x-2,y-2,w+4,h+4);box('#191412',x,y,w,h);
      box('#a87533',x-2,y-2,w+4,2);box('#845122',x+w/2-1,y,2,h);
      box('#794b22',x,y+h/2,w,2);
      for(const u of [x+2,x+w/2+2]){
        line('#d9b477',u,y+5,u+2,y+3);box('#fff5cf',u+1,y+3,2,2);
      }
    }
    add('Alicerce',({shade,wood})=>{
      shade(-16,-12,238,24);shade(-12,-10,212,14);
      wood(-122,-13,212,11);
    });
    add('Fachada',({box,wood,grain})=>{
      box(ink,-124,-91,216,81);
      for(let i=0;i<26;i++){
        const x=-121+i*8;
        box(['#79461d','#855020','#905923','#815121'][i%4],x,-87,8,73);
        box('#432515',x,-87,1,73);box('#aa712f',x+1,-87,1,73);
        box('#5b381b',x+4,-70+(i*17)%29,1,8+i%6);
        grain(x+1,-84,7,70,i);
      }
      for(const x of [-125,-47,39,84])wood(x,-84,8,74,3);
      box('#20110899',-124,-77,216,18);box('#29130755',-124,-59,216,5);
      box('#28190c66',-45,-60,91,49);
    });
    add('Janelas e floreiras',b=>{
      for(const x of [-98,55]){
        pane(b,x,-62,22,24);b.wood(x-6,-39,35,9);b.flowers(x-6,-43,35);
      }
    });
    add('Telhados laterais',({box,wood})=>{
      for(const [x,w,y] of [[-133,114,-151],[25,73,-157]]){
        const h=-68-y;
        box(ink,x,y,w,h);
        for(let row=0;row<7;row++){
          const v=y+Math.round(row*h/7),d=Math.round((row+1)*h/7)-Math.round(row*h/7);
          for(let u=1;u<w-1;u++){
            const a=(u+row%2*4)%10,t=Math.floor((u+row%2*4)/10);
            const color=['#9a410f','#af500f','#aa4914','#90350d'][(t*3+row)%4];
            const lip=a===0||a===9?2:a===1||a===8?1:0;
            box(a===0?'#742f0c':a===2?'#c97522':color,x+u,v+1,1,d-1-lip);
            if(a>2&&a<7)box('#f6b63c55',x+u,v+d-2,1,1);
            box('#39130970',x+u,v+1,1,2);
          }
        }
        if(x>0)box('#30140755',x,y,w,h);
        wood(x-1,y-4,w+2,7);box(ink,x,-68,w,3);
      }
    });
    add('Chaminé',({stone,box})=>{
      for(let j=0;j<5;j++){
        stone(-103,-168+j*7,20,8,j);box('#4a3528',-96+j%2*6,-168+j*7,1,7);
      }
      box('#35211966',-89,-168,6,35);
      stone(-106,-175,26,12,1);box('#1b1513',-102,-173,18,6);
      box('#cab072',-104,-168,22,1);
      box('#37160755',-83,-151,7,19);
    });
    add('Telhado central',b=>{
      for(let i=-45;i<=45;i++){
        const top=-103+Math.round(Math.abs(i)*.77);
        b.box(i%8?'#714416':'#382011',i,top,1,-52-top);
        b.box('#250e0988',i,top,1,8);
      }
      gable(b,51,-198,-106,39,-3,false);
      pane(b,-11,-85,22,20);b.wood(-20,-64,40,8);b.flowers(-20,-67,40);
    });
    add('Janelas do telhado',b=>{
      for(const x of [-81,68]){
        b.box('#230f0980',x-9,-102,30,30);
        b.box('#431c10',x-12,-102,25,28);pane(b,x-7,-94,14,16);
        b.wood(x-12,-78,25,5);
        for(let j=0;j<15;j++)b.box('#693716',x-j,-111+j,1+j*2,1);
        const local={box:(c,u,v,w,h)=>b.box(c,x+u,v,w,h),line:(c,u,v,r,t,n)=>b.line(c,x+u,v,x+r,t,n)};
        gable(local,15,-127,-112,14,x<0?3:-3,false);
      }
    });
    add('Porta',b=>b.door(false));
    add('Varanda',({box,wood,shade,line})=>{
      shade(2,5,94,18);
      for(let i=0;i<3;i++)wood(-28,14+i*6,56,8,i);
      for(let i=0;i<4;i++)wood(-43,-7+i*5,86,6,i);
      box('#28140888',-42,-8,84,10);
      for(const x of [-42,34]){
        wood(x,-43,9,54);
        line('#492410',x+2,-20,x+2,-13,4);
        wood(x-1,6,11,7);
      }
      for(let i=0;i<10;i++)wood(-122+i*8,-23,6,19,i);
      wood(-125,-26,84,6);wood(-125,-7,84,7);
      box('#1d0f07aa',-42,-46,84,24);box('#28160877',-42,-22,84,16);
      for(let j=0;j<4;j++){
        wood(-42-j,-56+j*6,84+j*2,7,j);
        box('#663e0b55',-40-j,-55+j*6,81+j*2,5);
        box(dark,-30+(j*29)%64,-55+j*6,1,5);
      }
      for(const d of [-1,1])line('#4b2409',d*37,-33,d*27,-25,3);
      box('#774b17',-12,-48,24,8);box('#c59b47',-8,-46,16,3);
    });
    add('Caminho e jardim',({stone,flowers})=>{
      flowers(-66,-5,23);flowers(53,-14,30);
      for(let j=0;j<3;j++)for(let i=0;i<3;i++)stone(-26+i*17+j%2*3,34+j*6,16,7,i+j);
    });
    return parts;
  }
  // Cumeeira no eixo de profundidade. A distância entre as duas empenas
  // define quanto telhado fica visível visto de cima.
  function gable({box,line},half,back,front,rise,drift,city){
    const depth=front-back;
    const tones=city==='shop'?['#15342a','#24503a','#336849','#679252']:
      city?['#662818','#9f4128','#b95435','#d77347']:['#682606','#923405','#b34c09','#d37a17'];
    for(let z=0;z<=depth;z++){
      const offset=Math.round(drift*(1-z/depth));
      for(let x=-half;x<=half;x++){
        const a=Math.abs(x),y=back+z+Math.round(rise*a/half);
        const u=a%11,v=(z+Math.floor(a/11)%2*3)%10;
        const edge=a===half||z===0||z===depth;
        const level=u===0||!v?0:u===2||v===8?3:u>8||v===1?1:2;
        box(edge?ink:tones[level],x+offset,y,1,2);
        if(x>0)box('#200a035c',x+offset,y,1,2);
        if(u===1&&v>1&&v<6&&x<0)box('#ffce664f',x+offset,y,1,1);
      }
      const v=z%10;
      box('#451d09',offset-5,back+z,11,1);
      if(v){box(tones[2],offset-4,back+z,8,1);box(city==='shop'?'#86a360':'#eb9a40',offset-3,back+z,2,1);}
    }
    for(const d of [-1,1]){
      line(ink,-2,front-1,d*half-2,front+rise-1,5);
      line('#9d6029',-1,front,d*half-1,front+rise,2);
    }
  }
  function townHouse(shop=false){
    const parts=[],add=(name,draw)=>parts.push({name,draw});
    add('Alicerce',({shade,stone})=>{
      shade(6,-9,192,24);shade(2,-6,166,13);
      for(let i=0;i<10;i++)stone(-80+i*16,-10,17,11,i);
    });
    add('Fachada',({box,wood,line})=>{
      box(ink,-79,-64,158,56);box('#d1a66e',-75,-62,150,52);
      for(let i=-79;i<=79;i++){
        const v=-111+Math.round(Math.abs(i)*.62);
        box('#b58958',i,v,1,-61-v);box('#45291a66',i,v,1,11);
      }
      for(const x of [-79,-24,16,71])wood(x,-66,8,58);
      for(const d of [-1,1])line(dark,d*22,-64,d*45,-85,5);
      wood(-83,-67,166,8);box('#32201c66',-78,-59,156,7);
    });
    add('Telhado',b=>gable(b,87,-178,-112,54,-6,shop?'shop':true));
    add('Chaminé',({box,stone,line})=>{
      for(let j=0;j<5;j++)stone(54,-151+j*7,20,8,j);
      stone(51,-156,26,10,1);box('#1b1513',55,-155,18,5);
      line('#32160977',71,-121,83,-108,6);
    });
    add('Janelas',({windowPane,flowers,wood,tiles})=>{
      windowPane(-11,-91,22,22);windowPane(28,-49,31,31);
      tiles(23,-57,42,1,['#193733','#28584d','#326856','#235148','#5c8875']);
      wood(25,-19,37,8);flowers(25,-22,36);
    });
    add('Porta',b=>b.door(true));
    if(shop){
      add('Balcão',({wood,box,windowPane})=>{
        windowPane(-64,-49,32,28);
        for(let j=0;j<3;j++)wood(-81,-21+j*6,60,7,j);
        wood(-83,-24,64,7);
        for(let i=0;i<6;i++){
          const x=-74+i*8;box('#302119',x,-34,6,11);box(i%2?'#95822f':'#945138',x+1,-32,4,7);
          box('#f2d891',x+2,-34,2,2);
        }
      });
      add('Cobertura da loja',({wood,tiles,box})=>{
        for(const x of [-83,76])wood(x,-61,8,65);
        box('#1f120c77',-79,-60,159,19);
        tiles(-89,-78,178,3,['#272328','#45404a','#554c45','#383638','#857b70']);
      });
      add('Barris',b=>{barrel(b,29,-4,24);barrel(b,53,0,23);});
    }else add('Estufa lateral',({box,line,wood})=>{
      for(let i=0;i<64;i++){
        const top=-54-Math.round(i*.2);
        box('#20413a',i-82,top,1,-top-6);
        box(i%13<2?'#39746a':'#23504f',i-82,top,1,17);
        box('#112f24',i-82,-24,1,18);
        for(let z=0;z<24;z++){
          const x=i-82-Math.round(z*.35);
          box(z%8===0?'#262621':z%8<3?'#57868a':'#376776',x,top-z,1,2);
        }
      }
      for(let i=0;i<=64;i+=21){
        const top=-54-Math.round(i*.2);
        wood(i-84,top,5,-top-4);line(ink,i-84,top,i-92,top-24,4);
        line('#b18a40',i-83,top,i-91,top-24,2);
      }
      for(let j=0;j<=3;j++)line('#9f7436',-83,-54+j*15,-18,-67+j*15,2);
    });
    add('Jardim',({flowers,shade})=>{
      for(const x of [-85,-57,24,54]){shade(x+14,-4,37,9);flowers(x,-9,30);flowers(x+4,-5,23);}
    });
    return parts;
  }
  function home(city){return city?townHouse(city==='shop'):farmhouse();}
  function barrel({box,grain,shade},x,y,w){
    const h=Math.round(w*1.18);
    shade(x+w/2,y-4,w+5,7);
    for(let i=0;i<w;i++){
      const r=(i-w/2)/(w/2),v=Math.round(3*r*r);
      box(ink,x+i,y-h+v,1,h-v*2);
      if(i>0&&i<w-1){
        box(i%5===0?dark:i<w*.48?oak:'#663415',x+i,y-h+v+1,1,h-v*2-2);
        for(const j of [.27,.72]){
          box('#282322',x+i,y-h*j-v,1,3);box(i<w/2?'#a4906a':'#5a5043',x+i,y-h*j-v+1,1,1);
        }
        box(gold,x+i,y-h+v,1,1);box('#452414',x+i,y-h+6-v,1,1);
      }
    }
    grain(x+2,y-h+4,w-4,h-8,w);
  }
  // Reconstituição localizada do leito sob o píer pintado no vale.
  // As bordas seguem a margem e o casco. Nada é amostrado da imagem.
  function water(b){
    const {box,line}=b;
    const rand=(x,y)=>{const v=Math.sin(x*15.183+y*92.932)*41752.4;return v-Math.floor(v);};
    for(let y=591;y<=717;y++){
      const left=964+Math.round(1.8*Math.sin(y*.36))+Math.max(0,Math.floor((y-684)*.39));
      const right=1040+Math.round(1.5*Math.cos(y*.66))-(y>648&&y<685?6:0);
      for(let x=left;x<=right;x++){
        const n=rand(x,y),a=Math.sin(x*.31+y*.7)+Math.cos(y*.82-x*.23);
        const depth=Math.min(y-591,717-y,right-x,x-left);
        if(depth<6*n)continue;
        const v=a+n*1.5;
        const c=x<left+4?'#153c39':v<-.45?'#004162':v<.35?'#004866':v<1.45?'#00516c':v<2?'#005871':'#02627b';
        box(c,x,y,1,1);
      }
    }
    for(let i=0;i<150;i++){
      const x=974+Math.floor(rand(i,1)*53),y=597+Math.floor(rand(i,2)*110);
      line(i%3?'#125c74':'#064763',x,y,x+1+i%5,y-1);
    }
    for(let i=0;i<25;i++){
      const x=965+Math.round(2*Math.sin(i)),y=603+i*4;
      box('#263727',x-3,y,5,4);box('#556023',x-3,y,3,2);
    }
  }
  function dock(){
    function deck(b,x,y,w,h,across){
      const {box,wood}=b;
      box('#241815',x,y,w,h);
      const len=across?w:h,n=Math.round(len/6);
      for(let j=0;j<n;j++){
        const a=Math.round(len*j/n),z=Math.round(len*(j+1)/n)-a+1;
        const [u,v,r,s]=across?[x+a,y,z,h]:[x,y+a,w,z];
        wood(u,v,r,s,j+5);
        for(const side of [3,across?s-5:r-5]){
          const px=u+(across?2:side),py=v+(across?side:2);
          box('#422723',px,py,2,2);box('#c69f68',px,py,1,1);
        }
      }
    }
    const anchors=[[971,545],[1008,545],[971,583],[1008,583],[971,619],[1008,619],[1031,619],[1031,647],[1031,685],[1001,685],[970,685],[938,633],[938,657]];
    return [
      {name:'Estrutura',draw({box,wood,shade}){
        box('#22162480',974,548,38,75);box('#23151b8a',970,623,67,71);
        for(const x of [970,1000,1029]){
          shade(x,699,16,5);wood(x-3,681,7,21);
          box('#5b9b96',x-5,701,10,1);box('#337776',x-3,703,7,1);
        }
        wood(967,685,67,7);wood(933,657,35,5);
      }},
      {name:'Plataforma',draw:b=>deck(b,967,615,67,73,false)},
      {name:'Acesso norte',draw:b=>deck(b,970,543,40,73,false)},
      {name:'Passarela oeste',draw:b=>deck(b,933,631,35,28,true)},
      {name:'Cabeços',draw({wood,box}){for(const [x,y] of anchors){
        wood(x-4,y-9,9,14);box(ink,x-5,y-11,11,7);box(gold,x-4,y-10,9,5);box(light,x-3,y-10,7,2);box(oak,x-1,y-9,3,2);
      }}},
      {name:'Cordas',draw({line}){for(const [a,b] of [[0,2],[2,4],[1,3],[3,5],[6,7],[7,8]]){
        const [x,y]=anchors[a],end=anchors[b][1];
        for(let j=y;j<end;j++){
          const u=x+Math.round(2*Math.sin((j-y)/(end-y)*Math.PI));
          line(ink,u-1,j-4,u+1,j-4);line(j%3?'#e8bf74':'#a57948',u,j-4,u,j-4);
        }
      }}}
    ];
  }
  globalThis.ModulosCenario={brush,home,dock,water,barrel};
})();
