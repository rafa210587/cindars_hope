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
    function door(arched,x=0,k=1){
      g.save();g.translate(x,0);g.scale(k,k);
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
      g.restore();
    }
    return {g,box,line,wood,grain,stone,shade,flowers,windowPane,tiles,door,pose};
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
      for(const [x,w,y] of [[-133,114,-148],[25,69,-151]]){
        const h=-68-y;
        box(ink,x,y,w,h);
        for(let row=0;row<7;row++){
          const v=y+Math.round(row*h/7),d=Math.round((row+1)*h/7)-Math.round(row*h/7);
          for(let u=1;u<w-1;u++){
            const a=(u+row%2*4)%10,t=Math.floor((u+row%2*4)/10);
            const color=['#9a410f','#af500f','#aa4914','#90350d'][(t*3+row)%4];
            const lip=(a===0||a===9?3:a===1||a===8?1:0)+((t*7+row*3)%5===0?1:0);
            box(a===0?'#60250b':a===2?'#c97522':color,x+u,v+1,1,d-1-lip);
            for(let j=1;j<d-lip;j++){
              box('rgba(47,11,2,'+(.68*(1-j/d)**2)+')',x+u,v+j,1,1);
            }
            if(a>1&&a<7)box((t+row)%3?'#ffb52c80':'#ffcc5460',x+u,v+d-2-lip,1,1);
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
      farmhouseRoof(b);
      pane(b,-11,-85,22,20);b.wood(-20,-64,40,8);b.flowers(-20,-67,40);
    });
    add('Janelas do telhado',b=>{
      for(const x of [-81,66]){
        b.box('#230f0980',x-9,-102,30,30);
        b.box('#431c10',x-12,-102,25,28);pane(b,x-7,-94,14,16);
        b.wood(x-12,-78,25,5);
        for(let j=0;j<15;j++)b.box('#693716',x-j,-111+j,1+j*2,1);
        const local={box:(c,u,v,w,h)=>b.box(c,x+u,v,w,h),line:(c,u,v,r,t,n)=>b.line(c,x+u,v,x+r,t,n)};
        gable(local,13,-126,-111,14,x<0?4:-4,false);
      }
    });
    add('Porta',b=>b.door(false));
    add('Varanda',({box,wood,shade,line})=>{
      shade(2,5,94,18);
      for(let i=0;i<3;i++){
        wood(-26,14+i*6,52,8,i);
        box('#fdb93f99',-24,15+i*6,48,2);
        box('#29120599',-25,18+i*6,50,3);
      }
      for(let i=0;i<4;i++)wood(-43,-7+i*5,86,6,i);
      box('#28140888',-42,-8,84,10);
      for(const x of [-42,34]){
        wood(x,-43,9,54);
        line('#492410',x+2,-20,x+2,-13,4);
        wood(x-1,6,11,7);
      }
      for(let i=0;i<10;i++)wood(-122+i*8,-23,6,19,i);
      wood(-125,-26,84,6);wood(-125,-7,84,7);
      box('#100903aa',-37,-45,74,27);box('#190c0677',-37,-18,74,17);
      for(let j=0;j<4;j++){
        wood(-42-j,-56+j*6,84+j*2,7,j);
        box('#be8d2088',-40-j,-55+j*6,81+j*2,5);
        box(dark,-30+(j*29)%64,-55+j*6,1,5);
      }
      for(const d of [-1,1])line('#4b2409',d*37,-33,d*27,-25,3);
      box('#774b17',-12,-48,24,8);box('#c59b47',-8,-46,16,3);
    });
    add('Caminho e jardim',({g,flowers})=>{
      flowers(-66,-5,23);flowers(53,-14,30);
      for(let j=0;j<3;j++)for(let i=0;i<3;i++){
        const n=i+j*3,x=-17+i*16+Math.sin(n)*2,y=38+j*9;
        for(const [dy,c] of [[2,'#492913'],[0,['#c89353','#b68849','#d7aa6d'][n%3]],[-2,'#ffde925e']]){
          g.beginPath();g.ellipse(x,y+dy,dy<0?5:7.8,dy<0?1:3.8,Math.sin(n*4)*.18,0,7);
          g.fillStyle=c;g.fill();
        }
      }
    });
    return parts;
  }
  // O pano da direita se prolonga sobre a ala lateral, atrás da mansarda.
  function farmhouseRoof({box,line}){
    const sun=['#421804','#893504','#b25408','#eb9212','#b65205','#893504'];
    const shade=['#2e1005','#471804','#722806','#99440a','#682306','#501402'];
    for(let x=-62;x<=95;x++){
      const a=Math.abs(x),col=Math.floor(a/11),u=a%11;
      const top=-198+Math.round(.72*Math.min(a,62)+.18*Math.max(0,a-62));
      const end=a<=51?-106+Math.round(a*.765):-109+Math.round((a-51)*.68);
      for(let y=top;y<=end;y++){
        const v=(y-top+col*3+Math.round((u-6)**2/18))%14;
        const level=!u||!v||y===top?0:u===1||v===1?1:u<4?3:u<7?2:u<10?4:5;
        box((x<0?sun:shade)[level],x,y,1,1);
        if(v===13&&u>1&&u<7)box(x<0?'#ffb61f':'#b5630d',x,y,1,1);
        if(v>1&&u>1&&u<9&&y>top)box((col*7+Math.floor(y/14))%3?'#ffb41b12':'#40100038',x,y,1,1);
        if((y+col*11)%17===0&&u===3)box('#ffcf51a6',x,y,1,2);
      }
      if(a>51)box('#2c0c01aa',x,end,1,6);
    }
    for(let x=-6;x<=6;x++)for(let y=-197;y<-104;y++){
      const v=(y+198)%13;
      box(!v||Math.abs(x)===6?'#491905':x<-3?'#ae4908':x<0?(v<3?'#e48010':'#ffae22'):x<3?'#ad4405':'#7a2804',x,y+Math.round(Math.abs(x)*.7),1,1);
    }
    for(const d of [-1,1]){
      line(ink,-2,-107,d*51-2,-68,5);
      line('#935022',-1,-106,d*51-1,-67,2);
    }
  }
  // Cumeeira no eixo de profundidade. A distância entre as duas empenas
  // define quanto telhado fica visível visto de cima.
  function gable({box,line},half,back,front,rise,drift,city,barn=false){
    const depth=front-back;
    const slope=a=>Math.round(rise*(barn?.56*a/half+.44*(a/half)**4:a/half));
    // A ripa de arremate e as telhas recebem a mesma luz do alto à esquerda.
    const slate=city==='slate',green=city==='shop';
    const tones=slate?['#171617','#282629','#39383a','#545458','#85827b','#dbd1b1']:
      green?['#0e241b','#163426','#25472c','#35643b','#5b8c52','#a2b16c']:
      city?['#3f1b15','#712a1b','#973b24','#b64d30','#d76c41','#f3975b']:
      ['#4c1c06','#762a04','#964208','#b75b09','#e18614','#ffbd43'];
    const width=half<20?6:slate?10:city?9:11;
    const pitch=half<20?6:slate?10:city?8:11;
    for(let z=0;z<=depth;z++){
      const offset=Math.round(drift*(1-z/depth));
      for(let x=-half;x<=half;x++){
        const a=Math.abs(x),y=back+z+slope(a),col=Math.floor(a/width);
        const u=a%width,t=u/width;
        // Fileiras defasadas com a ponta de cada telha arredondada.
        const rowZ=z+(col%2)*Math.floor(pitch/2)+Math.round((t-.52)**2*7);
        const v=rowZ%pitch,row=Math.floor(rowZ/pitch);
        const seed=(col*137+row*67+half*3+(x>0?41:0))%31;
        let level=t<.15?1:t<.34?4:t<.65?3:2;
        if(v===pitch-1&&t>.13&&t<.77)level=4;
        if(v===1||v===2&&seed%3===1)level=Math.max(1,level-1);
        if(slate&&x<0&&v>1&&v<6&&u===2+(seed%2)&&seed%4!==0)level=5;
        if(!slate&&u===2&&v>2&&v<5&&seed%4===0)level=5;
        if(!u||!v)level=0;
        const edge=a===half||z===0||z===depth;
        box(edge?ink:tones[level],x+offset,y,1,2);
        if(!edge&&level){
          if(seed%5===0)box('#30160838',x+offset,y,1,2);
          if(seed%7===1)box('#ffce7724',x+offset,y,1,2);
          if(x>0)box(slate?'#100e126b':'#190a0659',x+offset,y,1,2);
          if(z>depth-5)box('#210f0740',x+offset,y,1,2);
        }
      }
    }
    const cap=half<20?2:slate?4:5;
    for(let z=0;z<=depth;z++){
      const mid=Math.round(drift*(1-z/depth));
      for(let i=-cap;i<=cap;i++){
        const v=z%pitch,y=back+z+Math.round(Math.abs(i)*rise/half);
        const level=!v||Math.abs(i)===cap?0:i===-2?5:i<0?4:i===0?3:i===1?2:1;
        box(tones[level],mid+i,y,1,2);
        if(v===1)box('#2e110963',mid+i,y,1,1);
        if(slate&&v===pitch-2&&i<1&&i>-cap)box('#c39250',mid+i,y,1,1);
      }
    }
    for(const d of [-1,1]){
      if(barn){
        for(let i=0;i<=half;i++){
          const y=front+slope(i);
          box(ink,d*i,y,1,5);box('#c0aa82',d*i,y+1,1,2);
        }
        continue;
      }
      line(ink,-2,front-1,d*half-2,front+rise-1,5);
      line('#9d6029',-1,front,d*half-1,front+rise,2);
    }
  }
  function townHouse(shop=false){
    const parts=[],add=(name,draw)=>parts.push({name,draw});
    add('Arbustos laterais',b=>{
      for(const d of [-1,1])for(let i=0;i<9;i++){
        const x=d*(75+Math.round(8*Math.sin(i*.7))),y=-7-i*9;
        foliage(b,x,y,i+11,shop?'#ffa7a0':'#ffdbbc');
      }
    });
    add('Alicerce',({shade,stone})=>{
      shade(1,-8,175,15);shade(2,-6,161,10);
      for(let i=0;i<10;i++)stone(-80+i*16,-10,17,11,i);
    });
    add('Fachada',({box,wood,line})=>{
      box(ink,-79,-64,158,56);box(shop?'#5a341d':'#d1a66e',-75,-62,150,52);
      if(shop)for(let j=-74;j<74;j+=9)wood(j,-62,10,54,j+74);
      for(let i=-79;i<=79;i++){
        const v=-111+Math.round(Math.abs(i)*.62);
        box('#e3c18c',i,v,1,-61-v);box('#45291a77',i,v,1,12);
        if(i%7===0)box('#53351722',i,v+9,1,4);
      }
      for(const x of [-79,-24,16,71])wood(x,-66,8,58);
      for(const d of [-1,1])line(dark,d*22,-64,d*45,-85,5);
      wood(-83,-67,166,8);box('#32201c66',-78,-59,156,7);
    });
    add('Telhado',b=>gable(b,shop?79:87,shop?-170:-181,shop?-103:-112,shop?48:54,-6,shop?'shop':true));
    add('Chaminé',({box,stone,line})=>{
      for(let j=0;j<4;j++){
        stone(48,-144+j*7,17,8,j);box('#382823',54+j%2*4,-143+j*7,1,6);
      }
      box('#301b155e',59,-143,6,26);
      stone(46,-148,21,8,1);box('#1b1513',49,-147,15,4);
      line('#32160977',60,-120,70,-112,5);
    });
    add('Janelas',({windowPane,flowers,wood,tiles})=>{
      windowPane(-11,shop?-86:-95,22,22);
      if(shop)return;
      windowPane(25,-49,31,31);
      tiles(23,-57,42,1,['#193733','#28584d','#326856','#235148','#5c8875']);
      wood(25,-19,37,8);flowers(25,-22,36);
    });
    add('Porta',b=>b.door(true));
    if(shop){
      add('Balcão',({wood,box,windowPane})=>{
        windowPane(-57,-45,29,24);
        for(let j=0;j<3;j++)wood(-66,-20+j*5,49,6,j);
        wood(-67,-23,51,6);
        for(let i=0;i<6;i++){
          const x=-63+i*7;box('#302119',x,-34,6,11);box(i%2?'#396667':'#945138',x+1,-32,4,7);
          box('#f2d891',x+2,-34,2,2);
        }
      });
      add('Cobertura da loja',({wood,line,box})=>{
        for(const x of [-69,57])wood(x,-49,7,46);
        for(let i=-69;i<=66;i++){
          const top=-61-Math.round(i*.066);
          box('#150a06aa',i,top+13,1,15);
          for(let j=0;j<16;j++){
            const u=(i+80-Math.round(j*.44))%19;
            const c=j%5===0||u===0?'#1d1614':u<4?'#3b3230':j%5===4?'#786856':'#473f3d';
            box(c,i+Math.round(j*.35)-4,top+j,1,1);
          }
        }
        line(ink,-69,-41,68,-50,3);line('#ad722f',-68,-41,68,-50);
      });
      add('Barris',b=>{barrel(b,18,-12,21);barrel(b,38,-15,22);barrel(b,34,-5,20);});
    }else add('Estufa lateral',({box,line,wood})=>{
      for(let i=0;i<64;i++){
        const top=-54-Math.round(i*.2);
        box('#20413a',i-82,top,1,-top-6);
        box(i%13<2?'#39746a':'#23504f',i-82,top,1,17);
        box('#112f24',i-82,-24,1,18);
        for(let j=0;j<5;j++){
          const y=-13-j*6-Math.round(3*Math.sin(i*.45+j*3)+i*.16);
          box(['#52702a','#284924','#406123','#1e3720','#38542b'][j],i-82,y,1,5);
          if((i*7+j*23)%19===0)box(j%2?'#df852f':'#a94120',i-82,y,2,3);
        }
        for(let z=0;z<24;z++){
          const x=i-82-Math.round(z*.35);
          box(z%8===0?'#262621':z%8<3?'#57868a':'#376776',x,top-z,1,2);
        }
      }
      for(let i=0;i<3;i++){
        const x=-79+21*i,y=-45-4*i;
        line('#b1edda44',x,y+6,x+12,y-7,2);
        line('#ccf4fa66',x+6,y+5,x+13,y-3);
        line('#c4edec88',x-5,y-19,x+4,y-28,2);
      }
      for(let i=0;i<=64;i+=21){
        const top=-54-Math.round(i*.2);
        wood(i-84,top,5,-top-4);line(ink,i-84,top,i-92,top-24,4);
        line('#b18a40',i-83,top,i-91,top-24,2);
      }
      for(let j=0;j<=3;j++)line('#9f7436',-83,-54+j*15,-18,-67+j*15,2);
    });
    add('Jardim',b=>{
      for(const d of [-1,1])for(let j=0;j<8;j++){
        const x=d*(24+j*8),y=Math.round(3*Math.sin(j*2+d));
        b.shade(x,y-2,20,6);foliage(b,x,y,j+d*3,j%3?'#ffbc28':'#fff0b9');
      }
    });
    return parts;
  }
  function foliage({box},x,y,seed,bloom){
    for(let i=0;i<18;i++){
      const u=x+Math.round(Math.sin(seed+i*2.4)*8),v=y-8+Math.round(Math.cos(seed*7+i)*5);
      box('#17200d',u-2,v,6,5);box('#28431a',u-1,v-1,4,4);
      box(i%3?'#577329':'#91a330',u,v-1,3,2);
      if(i>=15&&(seed+i)%3===0){
        box('#632d12',u-1,v-3,5,5);box(bloom,u,v-3,4,4);box('#fff6be',u,v-3,2,2);
      }
    }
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
      const {box,wood,grain}=b;
      box('#241815',x,y,w,h);
      const len=across?w:h,n=Math.round(len/6);
      for(let j=0;j<n;j++){
        const a=Math.round(len*j/n),z=Math.round(len*(j+1)/n)-a+1;
        const [u,v,r,s]=across?[x+a,y,z,h]:[x,y+a,w,z];
        wood(u,v,r,s,j+5);
        const tint=['#61330942','#db9c2742','#4b381948','#a5751244'][j%4];
        box(tint,u+1,v+1,r-2,s-2);
        grain(u+1,v+1,r-2,s-2,j*13);
        if(!across){
          for(const t of [1,r-8])box('#32210756',u+t,v+1,7,s-2);
          if(j%3===1)box('#51291191',u+6+(j*13)%(r-19),v+3,9,1);
        }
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
      {name:'Plataforma',draw:b=>{
        deck(b,967,615,67,73,false);
        for(const x of [968,1029])b.wood(x,619,4,67);
        b.wood(969,684,64,5);
      }},
      {name:'Acesso norte',draw:b=>deck(b,970,543,40,73,false)},
      {name:'Passarela oeste',draw:b=>{
        deck(b,923,631,45,28,true);
        for(const y of [650,655])b.wood(923,y,46,4);
      }},
      {name:'Cabeços',draw({wood,box,shade}){for(const [x,y] of anchors){
        shade(x+1,y,12,5);wood(x-3,y-9,7,13);
        for(let j=-4;j<=4;j++){
          const h=Math.round(3*Math.sqrt(1-j*j/16));
          box(ink,x+j,y-9-h,1,2*h+2);
          if(h)box(Math.abs(j)===2?'#95511c':gold,x+j,y-9-h+1,1,2*h-1);
          if(h>1)box(light,x+j,y-9-h+1,1,1);
        }
        for(const j of [0,2])box('#c99448',x-3,y-3+j,7,1);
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
  function annex(id){
    const barn=id==='barn',coop=id==='coop',wine=id==='wine',cheese=id==='cheese';
    const half=barn?72:coop?47:57,doorX=wine?24:cheese?36:0;
    const top=barn?-164:coop?-104:-130,front=barn?-104:coop?-72:-89;
    const rise=barn?40:coop?28:34,beam=front+rise;
    const parts=[],add=(name,draw)=>parts.push({name,draw});
    add('Base',({shade,stone})=>{
      shade(0,-6,half*2+7,14);
      for(let x=-half+5;x<half-9;x+=12)stone(x,-7,12,7,Math.abs(x));
    });
    add('Paredes e vigas',({box,wood,grain,line})=>{
      for(let x=5-half;x<half-4;x++){
        const a=Math.abs(x)/half;
        const y=front+Math.round(rise*(barn?.56*a+.44*a**4:a));
        box(cheese?'#bb9e74':barn?'#742711':'#804819',x,y,1,-y-6);
        if(!cheese&&x%7===0)box('#331a11',x,y,1,-y-6);
        box('#230d0666',x,y,1,10);
        if(!cheese&&Math.abs(x)%7===2)box('#f6ae5440',x,y+10,1,-y-17);
      }
      if(cheese){
        for(let y=beam+5;y<-7;y+=10){
          line('#815838',5-half,y,half-5,y);
          for(let x=6-half+(Math.abs((y-beam-5)/10)%2?9:0);x<half-6;x+=18){
            line('#926540',x,y,x,y+9);box('#e8c594',x+2,y+1,Math.min(12,half-x-5),1);
          }
        }
      }
      if(!cheese)for(let x=6-half;x<half-8;x+=7)grain(x,beam+2,6,-beam-8,half+x);
      for(const x of [4-half,half-10])wood(x,beam,7,-beam);
      wood(4-half,beam-1,2*half-8,6);
      box('#2b130975',6-half,beam+5,2*half-12,7);
      box('#24120d49',6-half,-10,half*2-12,7);
      for(const side of [-1,1]){
        for(let i=0;i<12;i++)box('rgba(31,13,4,'+(.42-i*.034)+')',side*(half-10-i),beam+5,1,-beam-10);
        line('#351908',side*(half-12),beam+18,side*(half-23),beam+5,4);
        line('#915322',side*(half-12),beam+18,side*(half-23),beam+5,2);
      }
    });
    add('Telhado',b=>gable(b,half,top,front,rise,-3,barn||wine?'slate':false,barn));
    if(barn||cheese||wine)add('Trilho da porta',({box,wood})=>{
      const w=barn?111:46,x=doorX-Math.floor(w/2),y=barn?-59:-52;
      wood(x,y,w,7);box('#382018',x,y+1,w,4);box('#d5c5a8',x+1,y+2,w-2,2);
      for(let j=x+3;j<x+w;j+=14)box('#322018',j,y+1,2,4);
    });
    add('Janela do sótão',({wood,box})=>{
      const y=beam-20;wood(-11,y,22,19);box('#20150d',-8,y+2,16,14);
      box('#bb8038',-1,y+2,2,14);box('#976033',-8,y+9,16,2);
    });
    if(cheese)add('Chaminé',({stone,box})=>{
      for(let j=0;j<4;j++){
        stone(-27,-135+j*7,15,8,j);
        box('#443227',-23+j%2*5,-134+j*7,1,6);
        box('#1a11094f',-17,-135+j*7,5,7);
      }
      stone(-29,-139,19,9,2);box(ink,-26,-138,12,4);
    });
    add('Porta',b=>{
      if(!barn){b.door(false,doorX,coop?.8:1);return;}
      const {box,wood,line,pose}=b;
      box('#1d110a',-32,-52,64,52);wood(-36,-57,72,7);
      for(let j=0;j<6;j++)box(['#482618','#643619','#784718'][Math.floor(j/2)],-31,-18+3*j,62,3);
      for(let i=0;i<44;i++){
        const x=Math.round(12*Math.sin(i*5)+6*Math.cos(i*7)),y=-14-Math.round(Math.sin(i*8)*4);
        line(i%2?'#a56826':'#8c4819',x,y,x+4,y-2);
      }
      for(const side of [-1,1]){
        const x=(side<0?-31:0)+side*Math.round(29*pose.open);
        for(let i=0;i<31;i++)box(i%6?'#722417':'#491a0f',x+i,-48,1,48);
        b.grain(x,-48,31,48,2);
        for(const v of [-48,-4])box('#dec492',x,v,31,3);
        for(const v of [x,x+28])box('#c4ac81',v,-47,3,45);
        for(const j of [0,1])line('#d9bd8c',x+2,-46+j*42,x+27,-4-j*42,2);
        box(ink,x+14,-27,4,5);
      }
    });
    if(wine)add('Barris',b=>{barrel(b,-48,-3,22);barrel(b,-23,-7,25);barrel(b,-32,1,22);});
    if(cheese)add('Bancada de maturação',({wood,box})=>{
      wood(-37,-40,48,41);box('#23160e',-32,-35,37,31);
      for(let j=0;j<4;j++)wood(-31+j*9,-33,10,26,j);
      box('#180d06aa',-32,-35,37,31);
      wood(-39,-6,52,6);
    });
    if(cheese)add('Queijo',({box,shade})=>{
      shade(-14,-10,37,7);
      for(let x=-16;x<=16;x++){
        const d=Math.round(7*Math.sqrt(1-(x/16)**2)),u=x-14;
        box('#472910',u,-23-d,1,13+2*d);
        if(!d)continue;
        box(x<-12?'#c4a673':x>8?'#a5804f':'#dbbc7f',u,-23+d,1,11);
        box('#f3dbac',u,-23-d,1,2*d);
        box('#fff4cd',u,-23+d,1,1);
        if(x%4===0)box('#82502255',u,-21+d,1,7);
      }
      box('#765023',-13,-15,4,2);box('#ffeaba',-12,-14,2,1);
    });
    if(coop)add('Ninhos e palha',({box,wood,line})=>{
      wood(-38,-30,20,20);box('#261b12',-35,-26,14,11);
      for(let j=0;j<25;j++)line(j%2?'#d79831':'#f2bf4c',18+j%16,-2-j%7,26+j%13,-5-j%11);
    });
    if(coop)add('Cerca do galinheiro',b=>MobiliarioVaalara.fence(b,[
      [[-22,1],[-17,36]],[[14,36],[40,36],[40,5]]
    ]));
    return parts;
  }
  globalThis.ModulosCenario={brush,home,dock,water,barrel,annex,gable,foliage};
})();
