// Fachadas do bairro do moinho. Portas, soleiras e alpendres são atores próprios.
(()=>{
  'use strict';
  const telas=new Map(),ink='#271815';
  const ardosia=['#19181e','#353238','#45424a','#58555b','#89817a'];
  const barro=['#391e19','#853520','#a34728','#ba5630','#eb9855'];
  function fachada(p){
    const cv=document.createElement('canvas');
    cv.width=p.w*2;cv.height=p.h*2;
    const g=cv.getContext('2d'),b=ModulosCenario.brush(g);
    const {box,wood,stone,line,windowPane,flowers}=b;
    function viga(x,y,u,v){
      line(ink,x,y,u,v,7);line('#78401f',x+1,y+1,u+1,v+1,5);
      line('#c3823d',x+1,y+1,u+1,v+1,2);
    }
    // Cada água usa fiadas alternadas e telhas com lascas claras na borda.
    function agua(x,y,w,h,dx,dy,cores,escura=false){
      g.save();g.translate(x,y);g.transform(1,dy/w,dx/h,1,0,0);
      box(cores[0],-2,-2,w+4,h+5);
      for(let j=0;j<h;j+=9)for(let i=-(j%2)*6;i<w;i+=12){
        const u=Math.max(0,i),a=Math.min(i+12,w)-u;
        const k=(i*71+j*131+x*3)%11;
        box(cores[1+k%3],u,j,a-1,8);
        box(cores[4],u+1,j+6,a-3,1);
        box('#1a101947',u,j,a-1,3);
        if(k<4)box('#ffe1a445',u+2,j+3,2,2);
      }
      if(escura)box('#110b1950',0,0,w,h);
      wood(-3,h,w+7,8);wood(0,-4,w+1,7);g.restore();
    }
    function oitão(x,y,w,h,cor){
      for(let i=0;i<h;i++){
        const a=Math.round(i*w/h);
        box(cor,x-a,y+i,2*a+1,1);
        for(let u=x-a;u<x+a;u++)if((u-x)%11===0)box('#361e1655',u,y+i,1,1);
      }
      for(const lado of [-1,1])viga(x-3,y-3,x+lado*w-3,y+h-3);
      wood(x-w,y+h,w*2,8);
    }
    if(p.id==='predio-tovin'){
      // O eixo da empena é também o da folha de Tovin.
      box(ink,11,116,154,69);box('#bd8c55',13,121,150,61);
      for(let i=0;i<10;i++)stone(12+i*15,174,16,11,i);
      for(const x of [12,56,99,152])wood(x,126,10,49,x);
      for(const x of [27,117]){
        windowPane(x,141,28,27);
        wood(x-4,139,36,5);
      }
      box('#311d17',66,134,31,51);
      agua(9,54,78,72,0,-43,ardosia);
      agua(87,11,82,72,4,45,ardosia,true);
      for(let j=0;j<10;j++)stone(82,7+j*7,11,9,j);
      oitão(81,81,76,50,'#904622');
      windowPane(69,100,24,26);
      for(const lado of [-1,1]){
        viga(78,77,78+lado*76,126);
        viga(lado<0?6:168,125,lado<0?6:166,54);
      }
    }else{
      // Fachadas em planos opostos. Os batentes ficam na face maior.
      box('#66381f',23,130,78,49);
      g.save();g.transform(1,.35,0,1,23,145);
      box(ink,0,0,74,132);box('#9c6838',3,2,69,127);
      for(let j=0;j<2;j++)for(const x of [10,41])windowPane(x,12+61*j,25,32);
      wood(0,53,74,10);wood(0,0,9,130);
      for(let i=0;i<5;i++)stone(i*15,120,16,12,i);
      flowers(5,49,65);g.restore();
      g.save();g.transform(1,-.19,0,1,95,164);
      box(ink,0,0,166,146);box('#c39456',3,0,160,142);
      for(let j=0;j<11;j++)stone(j*15,134,16,12,j);
      for(let x=0;x<=150;x+=50)wood(x,0,10,136,x);
      for(let i=0;i<3;i++){
        const x=14+i*50;
        windowPane(x,17,32,34);wood(x-3,14,38,6);flowers(x-1,56,34);
      }
      wood(0,63,166,10);
      for(let i=0;i<4;i++)wood(i*50,69,13,10,i);
      windowPane(120,91,28,33);g.restore();
      oitão(49,98,42,47,'#b58243');
      agua(48,99,181,72,47,-43,barro);
      agua(15,138,32,9,1,-40,barro,true);
      viga(43,93,5,144);viga(44,93,91,167);
      viga(224,49,272,123);
      // Frontão da hospedaria, florido acima do alpendre.
      g.save();g.translate(180,0);g.transform(1,-.19,0,1,0,0);
      oitão(0,99,45,54,'#c38e4a');
      windowPane(-12,121,24,26);wood(-45,151,9,66);wood(36,151,9,66);
      windowPane(-20,164,40,37);flowers(-22,207,46);
      g.restore();
      for(let j=0;j<7;j++){
        const y=53+j*9;
        box('#43231c',84,y,31,10);
        for(let i=0;i<2;i++){
          const x=85+i*15;
          box((i+j)%2?'#a14c2e':'#873a21',x,y+1,14,7);
          box('#d07844',x+1,y+1,12,2);
        }
      }
      wood(81,47,37,10);box('#281818',86,49,27,4);
    }
    return globalThis.SoloCidade?.relevo?.(cv)??cv;
  }
  function desenhar(ctx,p){
    if(!telas.has(p.id))telas.set(p.id,fachada(p));
    const sx=1536/1250,sy=1024/833;
    ctx.drawImage(telas.get(p.id),p.x*sx,p.y*sy,p.w*sx,p.h*sy);
  }
  globalThis.CasasOeste={desenhar};
})();
