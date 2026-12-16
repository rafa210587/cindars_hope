// Leito e estruturas do oeste em coordenadas da cidade. Desenho a dois pontos por unidade.
(()=>{
  'use strict';
  const sx=1536/1250,sy=1024/833,cache=new Map(),ink='#271c1c';
  function rect(g,c,x,y,w,h){g.fillStyle=c;g.fillRect(Math.round(x*2)/2,Math.round(y*2)/2,w,h);}
  function poly(g,c,pts){
    g.beginPath();for(const p of pts)g.lineTo(...p);g.closePath();
    if(c){g.fillStyle=c;g.fill();}else g.clip();
  }
  function oval(g,c,x,y,w,h){
    for(let i=-h;i<=h;i+=.5){
      const dx=Math.round(2*w*Math.sqrt(Math.max(0,1-i*i/(h*h))))/2;
      rect(g,c,x-dx,y+i,2*dx,.5);
    }
  }
  function line(g,c,x,y,u,v,w=1){
    const n=Math.max(1,Math.ceil(Math.hypot(u-x,v-y)*2));
    for(let i=0;i<=n;i++)rect(g,c,x+(u-x)*i/n,y+(v-y)*i/n,w,w);
  }
  function seed(s){return n=>Math.floor(n*((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296));}
  // Cada seção especifica altura, margem esquerda e direita. O leito continua sob as pontes.
  const rio=[[55,91,112],[86,80,113],[113,60,94],[144,53,81],[185,40,71],[207,39,66],[240,35,72],[300,34,58],[362,28,45],[407,35,68],[440,31,78],[473,35,106],[490,43,104]];
  const lago=[[467,34,94],[472,18,123],[478,0,140],[496,0,164],[516,0,194],[545,0,205],[562,0,320],[587,0,357],[601,0,370],[630,0,365],[650,0,359],[668,58,265],[703,152,231],[711,180,201]];
  function pedra(g,x,y,w,h,r){
    const k=r(3),a=r(3);
    const face=[[x-w,y-1],[x-w+2,y-h*.72],[x+a,y-h],[x+w-1,y-h*.7],[x+w,y],[x-w+2,y+1]];
    poly(g,'#2d3132',face);
    poly(g,['#615b4d','#656150','#514f48'][k],[[x-w+1,y-1],[x-w+2,y-h*.72],[x+a,y-h+1],[x+w-3,y-h*.62],[x+w-4,y-1]]);
    poly(g,'#918870',[[x-w+2,y-h*.7],[x+a,y-h+1],[x+w-2,y-h*.68],[x,y-h*.48]]);
    line(g,'#b5aa87',x-w+2,y-h*.7,x-1,y-h+1,.5);
    if(r(3))for(let i=0;i<w;i++){
      const u=x+r(w)-w/2,v=y-h+r(3);
      rect(g,'#4c612b',u,v,2,2);rect(g,'#91a537',u,v,1.5,.5);
    }
  }
  function leito(g,l){
    const r=seed(l===rio?37:61),cores=['#0a2d36','#0d3f50','#08516c','#0a6383','#0b7493','#1584a1','#258eab'];
    for(let i=1;i<l.length;i++){
      const [y,a,b]=l[i-1],[v,u,w]=l[i];
      for(let j=y;j<v;j++){
        const d=(j-y)/(v-y),left=Math.floor(a+(u-a)*d),right=Math.ceil(b+(w-b)*d);
        for(let x=left;x<right;x+=2){
          const m=Math.min(left?x-left:50,right-x);
          const q=Math.sin(x*.09+j*.07)+Math.cos(j*.21-x*.035)+Math.cos(x*.29+j*.8)*.45;
          const k=Math.min(6,Math.max(0,Math.floor(Math.min(4,m/4)+q*.63+r(2))));
          rect(g,cores[k],x,j,2,1);
          if(m>8&&r(43)===0)rect(g,'#8ae6df6b',x,j,1+r(5),.5);
        }
      }
    }
    for(let i=1;i<l.length;i++){
      const [y,a,b]=l[i-1],[v,u,w]=l[i];
      for(const [f,z] of [[a,u],[b,w]]){
        if(f===0&&z===0||y===545)continue;
        const n=Math.ceil(Math.hypot(z-f,v-y)/8);
        for(let j=0;j<n;j++){
          const x=f+(z-f)*j/n,t=y+(v-y)*j/n;
          if((l===rio&&t>454)||(l===lago&&t>536&&t<588))continue;
          oval(g,'#122d3280',x,t+2,7,3);
          pedra(g,x,t+2,5+r(5),5+r(8),r);
          if(!r(4))for(let k=0;k<7;k++){
            const h=4+r(12),a=x+r(8)-4;
            line(g,'#243a24',a,t+3,a+k-3,t-h,1.5);
            line(g,'#93a33b',a,t+1,a+k-3,t-h,.5);
            if(k===3)rect(g,'#bd7c39',a,t-h,1.5,4);
          }
        }
      }
    }
    if(l===lago)for(const [x,y] of [[24,534],[62,567],[26,609],[297,635],[84,646],[110,504],[183,657],[328,620]]){
      for(let i=0;i<5;i++){
        const a=x+r(26)-13,b=y+r(17)-8,d=2+r(4);
        oval(g,'#124451',a,b+1,d+1,d*.6);oval(g,'#518633',a,b,d,d*.6);
        oval(g,'#93ae43',a-.5,b-1,d*.72,d*.28);rect(g,'#145963',a,b,3,.5);
        if(i===1){oval(g,'#e8979a',a,b-2,2,1.5);rect(g,'#fff7c5',a-1,b-3,2,1.5);}
      }
    }
  }
  function brilho(g,l,t){
    const r=seed(163);
    for(let i=1;i<l.length;i++){
      const [y,a,b]=l[i-1],[v,u,w]=l[i];
      for(let k=0;k<(v-y)*(b-a)/490;k++){
        const d=r(100)/100,x=a+(u-a)*d+6+(b-a+(w-b-u+a)*d-15)*r(100)/100;
        const f=(t*.48+r(80)/80)%1;
        if(f>.64)continue;
        const j=y+(v-y)*d+f*2;
        rect(g,f>.18&&f<.48?'#bbeddebd':'#6fccdf77',x,j,1+Math.sin(f*4.9)*4,.5);
      }
    }
  }
  function queda(g,p,t){
    const [x,y,w,h,dx]=p.id==='queda-alta'?[101,66,16,45,-23]:p.id==='queda-do-templo'?[54,239,21,65,-9]:[64,450,34,35,4];
    for(let j=-1;j<=h;j++){
      const f=j/h,u=x+dx*f,b=w*(.4+.16*f+.05*Math.cos(j*.3));
      rect(g,'#13607b',u-b,y+j,2*b,1);
      for(let i=0;i<w;i++){
        const phase=Math.sin(i*4.17+f*2)+Math.sin(i*7+Math.sqrt(Math.max(0,f))*18-t*7);
        const k=Math.max(0,Math.min(5,Math.floor(2+phase*1.26+Math.pow(f,6)*2)));
        rect(g,['#12759a','#238eb3','#44b8d0','#73d8e7','#abebeb','#e2fffc'][k],u-b+i*b*2/w,y+j,1.5,1);
      }
    }
    for(let i=0;i<35;i++){
      const d=(i*.317+t*.87)%1,a=x+dx+Math.sin(i*7.3)*w*(.44+d*.24),b=y+h+Math.sin(i*4)*2;
      oval(g,'#b9f2ef',a,b,3-d,2-d);rect(g,'#f3ffff',a,b-10*d*(1-d)-1,1.5,1);
    }
  }
  function ponte(g,p){
    const r=seed(p.x),l=p.w-6,grande=p.w>90;
    const piso=i=>(grande?432:204)+Math.pow(2*i/l-1,2)*(grande?8:4);
    g.translate(p.x+3,0);
    function balaustre(z){
      for(let i=0;i<l;i+=9){
        const y=piso(i)+z;
        rect(g,ink,i,y-8,2.5,11);rect(g,'#97643a',i+.5,y-7,1.5,9);
        rect(g,'#edba70',i+.5,y-7,.5,8);
      }
      for(let i=-1;i<=l;i++){
        const y=piso(i)+z;
        rect(g,ink,i,y-8,1,4);rect(g,'#9c5527',i,y-7,1,2);rect(g,'#dc9f55',i,y-7.5,1,1);
      }
      for(const i of [0,l]){
        const y=piso(i)+z;
        rect(g,ink,i-2,y-11,5,17);rect(g,'#804422',i-1,y-10,3,15);
        rect(g,'#db8f40',i-1,y-9,1,13);rect(g,'#efbf7d',i-1,y-10,3,1);
        for(const k of [-7,1])rect(g,'#402e22',i-1.5,y+k,4,1.5);
      }
    }
    for(let x=0;x<l;x++){
      const y=piso(x);
      rect(g,'#111b1e73',x,y+9,1,4+Math.sin(x*.16)*1.5);
    }
    balaustre(-11);
    for(let i=0;i<l;i++){
      const y=piso(i);
      rect(g,ink,i,y-13,1,23);
      rect(g,['#80512d','#e3a357','#bd7638','#c67d40','#b96b31'][i%5],i,y-12,1,14);
      for(let j=0;j<3;j++)rect(g,'#48291442',i,y-12+r(10),.5,1+r(3));
      rect(g,'#62361e',i,y+3,1,5);rect(g,'#994e22',i,y+4,1,1);
    }
    balaustre(3);
  }
  function cais(g){
    const pts=EnderecosCidade.fishBridge.dockOutline;
    for(const [x,y] of [[132,594],[149,603],[168,613],[188,627],[207,639],[225,650],[241,641],[257,632]]){
      oval(g,'#0d4458',x,y,5,2);
      rect(g,'#55afb6',x-4,y+1,8,.5);
      rect(g,'#123d4755',x-1,y,2,4);
    }
    for(let k=6;k>0;k--)poly(g,k===6?ink:k===3?'#ac652e':'#603419',pts.map(([x,y])=>[x,y+k]));
    g.save();poly(g,null,pts);g.transform(1,-.39,0,1,0,0);
    const r=seed(155);
    for(let y=560;y<760;y+=5){
      rect(g,'#673b25',120,y,155,5);
      rect(g,['#b06f36','#c27a3f','#b56b32'][r(3)],120,y,155,4.5);
      rect(g,'#edaf62',120,y,155,.5);
      for(let j=0;j<15;j++)rect(g,'#6a301b70',120+r(150),y+1+r(3),1+r(8),.5);
      const x=148+r(100);rect(g,'#60361e',x,y,.5,5);rect(g,'#63371c',x+2,y+2,1,1);
    }
    g.restore();
    rect(g,ink,213,597,4,18);rect(g,'#945e31',214,599,1,14);
    for(const d of [-1,1])line(g,ink,214,599,214+5*d,590,2);
    oval(g,'#2c2620',244,606,6,6);rect(g,'#8c5124',239,600,10,9);
    for(let i=0;i<4;i++)rect(g,'#ba7937',239+i*2.5,600,1.5,9);
    for(const y of [602,607])rect(g,'#454041',238,y,12,1.5);
    oval(g,ink,244,599,6,3);oval(g,'#c88940',244,599,5,2);
  }
  function barco(g){
    oval(g,'#0e3544ad',134,618,23,7);
    for(let j=0;j<11;j++){
      const k=10-j;
      poly(g,j===0||j===10?ink:j===8?'#d99a48':j%3?'#77401e':'#9c592b',
        [[110,597+k],[118,593+k],[137,592+k],[150,598+k],[158,612+k],[141,615+k],[123,611+k],[114,604+k]]);
    }
    poly(g,'#4c2517',[[114,598],[123,595],[137,594],[147,599],[154,610],[138,612],[123,608]]);
    for(let i=0;i<3;i++){
      const x=119+i*10,y=604+i*3;line(g,ink,x,y,x+8,y-10,3);
      line(g,'#bb7437',x,y,x+8,y-10,2);line(g,'#efb569',x,y,x+8,y-10,.5);
    }
    line(g,'#412414',120,594,159,620,2);line(g,'#cf904c',120,594,159,620,1);
    line(g,'#693b20',151,615,158,620,3);
  }
  function roda(g,t){
    g.save();g.translate(303,577);g.transform(.76,-.32,0,1,0,0);
    for(const x of [-9,0]){
      for(const [c,r] of [[ink,21],['#98552a',19],['#472410',16]]){
        g.beginPath();g.arc(x,0,r,0,Math.PI*2);g.strokeStyle=c;g.lineWidth=3;g.stroke();
      }
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6+t*.64,u=Math.cos(a),v=Math.sin(a);
        if(x===0){line(g,ink,0,0,17*u,17*v,3);line(g,'#c48037',0,0,17*u,17*v,1.5);}
        else if(u<0||v>0){
          line(g,ink,x+21*u,21*v,21*u,21*v,4);
          line(g,'#bb7234',x+21*u,21*v,21*u,21*v,2);
        }
      }
    }
    oval(g,ink,0,0,5,5);oval(g,'#da923f',0,0,4,4);oval(g,'#6e4127',0,0,2,2);g.restore();
    for(let i=0;i<10;i++){
      const d=(i*.23+t)%1;
      rect(g,'#befff8',291+Math.cos(i)*8-d*6,599-16*d*(1-d),2,1);
    }
  }
  function ruina(g){
    const r=seed(117);
    g.save();
    poly(g,null,[[133,141],[165,110],[235,109],[262,145],[220,180]]);
    for(let j=106;j<180;j+=6)for(let i=125+r(9);i<268;i+=11){
      rect(g,'#6e624f',i,j,11,6);rect(g,['#aa9673','#958769','#b3a682'][r(3)],i+.5,j,10,5.5);
      rect(g,'#cec29b',i+1,j,9,.5);rect(g,'#726d42',i+1+r(6),j+1,2,1);
    }
    g.restore();
    function bloco(x,y,w,h){
      rect(g,'#36302a',x,y,w,h);rect(g,'#756c5e',x+1,y+.5,w-2,h-1);
      rect(g,['#a59b82','#ac9e84','#998e76'][r(3)],x+1,y+1,w-4,h-2);rect(g,'#e7d5a9',x+1,y+.5,w-2,1);
      rect(g,'#776e57',x+w*.7,y+1,1,h-2);
      rect(g,'#b5a186',x+w*.7+1,y+1,.5,h-2);
      for(let i=0;i<w/5;i++)rect(g,r(2)?'#574b3e66':'#f2e7bc66',x+1+r(w-4),y+1+r(h-2),1.5,.5);
    }
    for(const [x,y,h] of [[114,173,41],[144,145,48],[180,123,67],[211,116,64],[239,132,48],[260,145,32]]){
      oval(g,'#28241c69',x,y,12,4);
      for(let j=0;j<h;j+=8)bloco(x-5,y-j-8,11,8);
      bloqueBase(x,y);
      bloco(x-7,y-h-4,15,6);
      for(let i=0;i<13;i++)rect(g,i%2?'#55661b':'#909534',x-7+r(6),y-h-4+r(15),2,2);
    }
    function bloqueBase(x,y){bloco(x-9,y-4,19,5);bloco(x-7,y-9,15,5);}
    for(let j=0;j<8;j++)bloco(175+j*5,55-Math.sin(j*.34)*6,7,9);
    for(const [x,y] of [[176,56],[184,61],[207,63],[141,104],[112,135],[238,91],[259,110]]){
      const l=6+r(17);
      for(let i=0;i<l;i++){
        const u=x+Math.sin(i*.55)*1.5;
        rect(g,'#324428',u,y+i,1.5,2);
        if(i%2===0){
          const a=u+(i%4?1:-2);
          rect(g,'#5f7a28',a,y+i,2.5,2);rect(g,'#91b046',a,y+i,2,.5);
        }
      }
    }
    for(let j=0;j<3;j++)bloco(189+j*2,146-j*5,34-4*j,6);
    // Vestes de pedra e halo de bronze do guardião.
    oval(g,'#54432e',206,97,10,11);oval(g,'#b89d55',206,97,9,10);
    poly(g,'#393636',[[194,135],[200,106],[198,100],[205,89],[214,98],[211,105],[218,135]]);
    poly(g,'#8f9087',[[196,133],[200,109],[206,103],[212,107],[216,133]]);
    for(let i=-1;i<=1;i++)line(g,'#b8b6a1',205+i*3,108,205+i*7,132,2);
    oval(g,'#bcb7a3',206,99,6,7);oval(g,'#535453',206,101,4,4);
    for(const u of [204,207])rect(g,'#edc674',u,100,1,.5);
    poly(g,'#735532',[[203,106],[209,106],[206,112]]);
    poly(g,'#efc669',[[204,106],[208,106],[206,110]]);
    for(const d of [-1,1]){
      line(g,'#51504b',204+d*6,110,204+d*11,102,4);
      line(g,'#a49f90',204+d*6,110,204+d*11,102,2);
    }
  }
  function peixaria(g){
    const r=seed(699);
    function viga(x,y,u,v){
      line(g,ink,x-2,y-2,u-2,v-2,4);
      line(g,'#81451f',x-1,y-1,u-1,v-1,2.5);
      line(g,'#d99249',x-1,y-1,u-1,v-1,.7);
    }
    // Parede de alvenaria sobre o canal da roda.
    g.save();g.transform(1,-.38,0,1,271,528);
    rect(g,ink,0,0,51,55);
    for(let j=1;j<54;j+=5)for(let x=(j%2?1:5);x<50;x+=9){
      const w=Math.min(8.5,50-x);
      rect(g,['#716150','#715445','#88705c'][r(3)],x,j,w,4.5);
      rect(g,'#b29b77',x,j,w,.5);
    }
    for(const x of [1,21,46])viga(x,0,x,51);
    for(const x of [5,28]){
      rect(g,ink,x,6,13,16);rect(g,'#765236',x+1,7,11,13);
      for(const i of [2,7])for(const j of [8,14]){
        rect(g,'#f78a32',x+i,j,4,5);rect(g,'#ffda71',x+i,j,3,4);
      }
      viga(x,22,x+13,22);
    }
    g.restore();
    poly(g,'#31251f',[[275,565],[297,557],[310,561],[299,588],[277,597]]);
    for(let i=0;i<5;i++)line(g,'#704329',276,568+i*6,300,559+i*6,3);
    g.save();g.transform(1,.5,0,1,209,504);
    rect(g,ink,0,0,64,46);
    for(let x=1;x<63;x+=4){
      rect(g,['#7e411f','#884322','#9a552c'][r(3)],x,1,3.5,44);
      rect(g,'#cd8542',x,3,.5,40);
      for(let i=0;i<4;i++)rect(g,'#663619',x+1+r(2),2+r(31),.5,6);
    }
    for(const x of [2,17,38,61])viga(x,0,x,44);
    for(const j of [6,42])viga(1,j,62,j);
    for(const x of [6,43]){
      rect(g,ink,x,15,10,14);
      for(const i of [1,5])for(const j of [16,22]){
        rect(g,'#d36828',x+i,j,3,5);rect(g,'#ffdd6c',x+i,j+1,2,4);
      }
      viga(x,29,x+10,29);
    }
    g.restore();
    poly(g,'#b99a69',[[205,505],[234,483],[273,535],[208,511]]);
    viga(235,487,235,520);viga(210,505,271,536);
    oval(g,ink,235,507,6,7);oval(g,'#b9662f',235,507,4.5,5);
    rect(g,'#ffca4d',232,506,6,2);
    const plano=[[234,484],[292,467],[329,510],[272,537]];
    g.save();poly(g,null,plano);g.transform(1,-.365,.63,1,229,483);
    rect(g,ink,-5,-7,86,90);
    for(let j=-5;j<72;j+=5)for(let i=j%2?-4:0;i<76;i+=8){
      rect(g,['#8a4c22','#955225','#a7612d','#925728'][r(4)],i,j,7.5,5);
      rect(g,'#c78946',i+.5,j,6.5,1.5);
      rect(g,'#ebb866',i+1,j,4,.5);
      rect(g,'#69371c',i,j+4,7.5,.5);
    }
    g.restore();
    for(let i=0;i<4;i++)viga(...plano[i],...plano[(i+1)%4]);
    viga(203,506,234,484);
    for(const x of [214,258]){
      const y=x===214?546:568;
      rect(g,ink,x-4,y-7,9,8);rect(g,'#794320',x-3,y-6,7,6);
      for(const j of [-6,-2])rect(g,'#ad7f43',x-3,y+j,7,.7);
      oval(g,ink,x,y-7,4.5,2);oval(g,'#cf9053',x,y-7,3.5,1.5);
    }
    rect(g,ink,226,534,21,28);rect(g,'#622f18',227,535,19,26);
    rect(g,'#271914',229,537,15,24);
    for(const x of [226,244])viga(x,537,x,560);
    viga(225,536,247,536);
    rect(g,ink,224,560,24,4);rect(g,'#c6975e',225,560,22,2);
    // Insígnia entalhada sobre a porta.
    rect(g,ink,226,522,21,12);rect(g,'#296062',227,523,19,10);
    oval(g,'#e6d4a0',235,528,5.5,2.5);
    poly(g,'#d7bf86',[[238,528],[243,525],[243,531]]);
    rect(g,ink,232,527,1,1);
  }
  const estaticos={
    'predio-peixaria':peixaria,
    'agua-rio-oeste':g=>leito(g,rio),'agua-lago-do-moinho':g=>leito(g,lago),
    'ponte-das-ruinas':ponte,'ponte-do-rio':ponte,'ruina-do-santuario':ruina,
    'barco-de-pesca':barco,'cais-do-moinho':cais
  };
  function aplicar(actor,t){
    const p=actor.componente,id=p.id,paint=estaticos[id];
    if(!paint&&id!=='roda-peixaria'&&p.tipo!=='cascata')return false;
    actor.draw=ctx=>{
      ctx.save();ctx.scale(sx,sy);ctx.imageSmoothingEnabled=false;
      if(paint){
        const x=p.x-14,y=p.y-14;
        if(!cache.has(id)){
          const cv=document.createElement('canvas');cv.width=2*(p.w+28);cv.height=2*(p.h+28);
          const g=cv.getContext('2d');g.scale(2,2);g.translate(-x,-y);paint(g,p);cache.set(id,cv);
        }
        const cv=cache.get(id);
        const onda=p.tipo==='barco'?Math.round(2*Math.sin(t*1.7))*.5:0;
        ctx.drawImage(cv,x,y+onda,cv.width/2,cv.height/2);
        if(p.tipo==='agua')brilho(ctx,id==='agua-rio-oeste'?rio:lago,t);
      }else if(p.tipo==='cascata')queda(ctx,p,t);
      else roda(ctx,t);
      ctx.restore();
      if(p.tipo==='cais')BairroOeste.estacas(ctx);
      if(p.tipo==='ruina')BairroOeste.ruina(ctx);
    };
    return true;
  }
  globalThis.AguasCidade={aplicar};
})();
