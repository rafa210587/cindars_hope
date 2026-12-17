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
  // O arco cedeu junto à margem oeste. Coordenadas locais a partir do primeiro pilar.
  function desabamento(g,r){
    function viga(x,y,u,v){
      line(g,ink,x,y,u,v,3);
      line(g,'#874725',x+.5,y+.5,u+.5,v+.5,2);
      line(g,'#d99548',x+.5,y+.5,u+.5,v+.5,.5);
      line(g,'#efbd74',u+.5,v+.5,u+2,v+1.5,.5);
    }
    viga(49,418,44,423);
    viga(48,430,41,436);
    viga(49,433,46,442);
    viga(21,432,31,435);
    viga(22,438,27,445);
    for(const [x,y] of [[47,429],[23,432]]){
      rect(g,ink,x,y-5,3,13);
      rect(g,'#9f592a',x+.5,y-5,2,12);
      rect(g,'#eeb363',x+.5,y-5,1,11);
      rect(g,'#422918',x,y+3,3,1);
    }
    oval(g,'#190f10a1',14,433,14,5);
    pedra(g,21,426,8,12,r);
    // Bloco principal com a face fraturada à sombra e líquen na crista.
    poly(g,'#242527',[[2,429],[4,417],[10,409],[20,408],[25,415],[27,431],[21,435],[9,435]]);
    poly(g,'#504e47',[[3,428],[5,418],[24,415],[26,430],[21,434],[9,434]]);
    poly(g,'#777261',[[3,428],[5,417],[12,418],[16,424],[14,433],[9,433]]);
    poly(g,'#979078',[[5,417],[10,410],[20,409],[24,415],[16,422],[11,418]]);
    poly(g,'#383937',[[18,425],[24,416],[26,430],[21,434],[15,434]]);
    line(g,'#cbc298',5,417,10,410);
    line(g,'#d8cfaa',10,410,19,409);
    line(g,'#b6b08d',5,417,10,418,.5);
    line(g,'#393632',15,410,12,415,.5);
    line(g,'#393632',12,415,14,416,.5);
    line(g,'#393632',14,416,11,420,.5);
    line(g,'#393632',11,420,10,427);
    for(let i=0;i<16;i++){
      const x=6+r(13),y=413+r(16);
      rect(g,y<419?'#c4b69066':'#36342d66',x,y,1+r(2),.5);
    }
    pedra(g,22,436,6,7,r);
    pedra(g,7,437,5,7,r);
    pedra(g,14,438,4,5,r);
    pedra(g,56,430,4,5,r);
    pedra(g,61,428,2.5,3,r);
  }
  function ponte(g,p){
    const r=seed(p.x),l=p.w-6,grande=p.id==='ponte-do-rio';
    const piso=i=>(grande?432:204)+Math.pow(2*i/l-1,2)*(grande?8:4);
    g.translate(p.x+3,0);
    const rompido=i=>grande&&i>=24&&i<49;
    function balaustre(z){
      for(let i=0;i<l;i+=9){
        if(rompido(i))continue;
        const y=piso(i)+z;
        rect(g,ink,i,y-8,2.5,11);rect(g,'#97643a',i+.5,y-7,1.5,9);
        rect(g,'#edba70',i+.5,y-7,.5,8);
      }
      for(let i=-1;i<=l;i++){
        if(rompido(i))continue;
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
      if(rompido(x))continue;
      const y=piso(x);
      rect(g,'#111b1e73',x,y+9,1,4+Math.sin(x*.16)*1.5);
    }
    balaustre(-11);
    for(let i=0;i<l;i++){
      if(rompido(i))continue;
      const y=piso(i);
      rect(g,ink,i,y-13,1,23);
      rect(g,['#80512d','#e3a357','#bd7638','#c67d40','#b96b31'][i%5],i,y-12,1,14);
      for(let j=0;j<3;j++)rect(g,'#48291442',i,y-12+r(10),.5,1+r(3));
      rect(g,'#62361e',i,y+3,1,5);rect(g,'#994e22',i,y+4,1,1);
    }
    balaustre(3);
    if(grande)desabamento(g,r);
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
    function fundacao(x,y,k,w,h){
      g.save();g.transform(1,k,0,1,x,y);
      rect(g,ink,0,0,w,h);
      for(let j=0;j<h;j+=5){
        for(let i=j%2?-5:0;i<w;i+=10){
          const inicio=Math.max(0,i),largura=Math.min(w,i+10)-inicio-.6;
          if(largura<=0)continue;
          rect(g,['#726051','#644b3c','#886b53'][r(3)],inicio,j,largura,4.4);
          rect(g,'#af9170',inicio,j,largura,.7);
          rect(g,'#37272266',inicio,j+3.4,largura,1);
        }
      }
      for(let i=0;i<3;i++)rect(g,'#13242f44',0,h-4-i*4,w,4+i*4);
      for(const i of [3,w-2])viga(i,0,i,h);
      g.restore();
    }
    fundacao(233,551,.48,29,12);
    fundacao(261,548,-.39,60,39);
    // O patamar acompanha o batente diagonal por cima das tábuas do cais.
    if(globalThis.SoloCidade){
      g.save();g.scale(.5,.5);
      SoloCidade.assentar(g,SoloCidade.entradaDaCasa(EnderecosCidade.byId.Fishery));
      g.restore();
    }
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
    const fachada=actor.fachadaPropria&&actor.draw;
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
      if(fachada)fachada(ctx);
      if(p.tipo==='cais')BairroOeste.estacas(ctx);
      if(p.tipo==='ruina')BairroOeste.ruina(ctx);
    };
    return true;
  }
  globalThis.AguasCidade={aplicar};
})();
