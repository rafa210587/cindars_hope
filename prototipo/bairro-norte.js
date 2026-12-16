// Anexos da praça alta, em pixels da pintura de 1250 × 833. Cada folha continua
// sendo um ator independente, com o mesmo pivô de interação e de animação.
(()=>{
  'use strict';
  const anexos={
    'predio-templo':[['Archive',323,210,-31,17]],
    'predio-camara':[['Registry',815,218,-26,19],['Prison',928,218,-27,16]]
  };
  const cache=new Map();
  function construir(id,l,r){
    const cv=document.createElement('canvas'),g=cv.getContext('2d');
    cv.width=240;cv.height=300;g.scale(3,3);g.translate(44,90);
    const arquivo=id==='Archive',prisao=id==='Prison';
    const ink='#261b19',ouro='#d19a42',luz='#ffdf94',sombra='#694028';
    function box(c,x,y,w,b){g.fillStyle=c;g.fillRect(x,y,w,b);}
    function poly(c,...pts){
      g.beginPath();for(const v of pts)g.lineTo(...v);g.closePath();
      g.fillStyle=c;g.fill();
    }
    function line(c,w,a,b,x,y){
      g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(a,b);g.lineTo(x,y);g.stroke();
    }
    function viga(x,y,w){
      box(ink,x,y,w,3);box(sombra,x+.5,y+.4,w-1,1.8);
      box(ouro,x+.5,y+.4,w-1,.9);box(luz,x+1,y+.4,w*.63,.45);
    }
    const pedra=prisao?['#897e72','#9d907e','#ab9e8d','#afa594']:['#b59a70','#b69977','#d6bb91','#c6a882'];
    function bloco(x,y,w,b,i){
      box('#493731',x,y,w,b);box(pedra[i%4],x+.25,y+.25,w-.55,b-.65);
      box('#f6dfb6',x+.4,y+.3,w-.95,.45);box('#6a5346',x+w-.9,y+1,.5,b-1.3);
      if(i%3===0)box('#5b372b65',x+1,y+b*.6,1.3,.55);
    }
    box(ink,l,-44,r-l,44);
    for(let j=0;j<11;j++){
      for(let x=l+1,i=0;x<r-1;i++){
        const w=Math.min(r-1-x,!i&&j%2?4:8);
        bloco(x,j*4-44,w,4,j*7+i);x+=w;
      }
    }
    box('#342a2680',l,-43,6,42);box('#3e251b66',r-5,-43,5,42);
    box('#23160fc0',l,-43,r-l,6);box('#26150e60',l,-37,r-l,3);
    for(const x of [l-1,r-4]){
      for(let j=0;j<8;j++)bloco(x,-40+5*j,5,5,j);
      viga(x-1,-38,7);bloco(x-1,-4,7,4,1);
    }
    // Vão em arco de cantaria e chave saliente. A folha ocupa [-7,7] × [-29,0].
    for(const x of [-11,7])for(let j=0;j<5;j++)bloco(x,-22+4.4*j,4,4.4,j+2);
    for(let i=0;i<11;i++){
      const pt=(a,d)=>[Math.cos(a)*d,-21.7-Math.sin(a)*d],u=i*Math.PI/11,v=(i+1)*Math.PI/11;
      const d=i===5?13:11;
      poly(ink,pt(u,6.7),pt(u,d),pt(v,d),pt(v,6.7));
      poly(i===5?ouro:pedra[(i+1)%4],pt(u+.025,7.5),pt(u+.025,d-.5),pt(v-.025,d-.5),pt(v-.025,7.5));
      line(luz,.5,...pt(u+.04,d-.65),...pt(v-.04,d-.65));
    }
    box('#1c1312',-7,-22,14,22);g.beginPath();g.arc(0,-22,7,Math.PI,2*Math.PI);g.fillStyle='#1c1312';g.fill();
    for(const x of [-11.8,6.3]){viga(x,-23,5.5);bloco(x,-4,5.5,4,0);}
    // Os anexos agora dividem a cornija com a fachada, mantendo a leitura
    // contínua da nave e do andar nobre da Câmara.
    const wx=(l-8)/2;
    for(const [a,b,c] of [[6,22,ink],[5,21,'#e3c28e'],[4,20,'#241c2c']]){
      box(c,wx-a,-10-b+a,2*a,b-a);
      g.beginPath();g.arc(wx,-10-b+a,a,Math.PI,Math.PI*2);g.fillStyle=c;g.fill();
    }
    for(let x=0;x<2;x++)for(let j=0;j<4;j++){
      const v=-26+4*j,u=wx-3.45+x*3.8;
      box(prisao?'#143354':arquivo?['#2463bd','#3e2782'][j%2]:'#e88d23',u,v,3,3.5);
      box(prisao?'#527594':arquivo?'#94b7ff':'#fff095',u+.4,v+.5,1.1,2.6);
    }
    for(const d of prisao?[-1.6,1.6]:[0])box('#3a2517',wx+d-.6,-29,1.2,19);
    box(ink,wx-4,-22,8,1);viga(wx-6,-11,12);
    if(arquivo){
      for(let i=0;i<6;i++)bloco(l+8*i,-44,8,4.7,i);
      for(const u of [-25,-16,-7,2,11]){
        bloco(u,-39.8,4.5,4.5,1);box('#4a24187a',u,-35.3,5,1.5);
      }
    }else{
      for(let i=l+2;i<r-2;i+=5){
        bloco(i,-46,3.5,6,2);box('#6f4f39',i+.5,-42,2,.7);
      }
      viga(l-1,-48,r-l+2);
    }
    viga(l-1,-41,r-l+2);
    // Brasões do livro, do registro selado e da chave.
    const escudo=(w,y,b,c)=>poly(c,[-w,y],[w,y],[w,y+b-3],[0,y+b],[-w,y+b-3]);
    escudo(6,-48,14,ink);escudo(5.35,-47.5,12.7,ouro);escudo(4.5,-46.6,10.5,prisao?'#822938':'#16386e');
    if(arquivo){
      box(luz,-3,-44,2.6,4.5);box(luz,.4,-44,2.6,4.5);box(ouro,-1,-40,2,1);
    }else if(prisao){
      box(luz,-2,-45,4,4);box('#822938',-.95,-44,1.9,2);box(luz,-.5,-41,1,3);box(luz,0,-39.5,2,1);
    }else{
      box(luz,-2.4,-45,4.8,6);box(sombra,-1.5,-44,3,.7);box(sombra,-1.5,-42.5,3,.7);box('#cf421d',.6,-41,2,2);
    }
    return globalThis.SoloCidade?.relevo?.(cv)??cv;
  }
  // O patamar superior é a origem. Os degraus acompanham o ator da escada
  // ou do prédio, nunca um passe de primeiro plano sobre os pedestres.
  function escadaria(id,w,n,h){
    const cv=document.createElement('canvas'),g=cv.getContext('2d');
    cv.width=240;cv.height=180;g.scale(3,3);g.translate(40,18);
    const templo=id==='escada-do-templo',grande=n>3,meio=w/2;
    const cores=templo?['#dbc393','#f2d89f','#a4805d','#795538']:['#c7b598','#e3d2ae','#968167','#695344'];
    const box=(c,x,y,a,b)=>{g.fillStyle=c;g.fillRect(x,y,a,b);};
    const junta='#392b25';
    box('#241a1599',-meio-1,n*h-.5,w+2,1.5);
    for(let j=0;j<n;j++){
      const y=j*h,larg=w+(grande?0:1.5*j),a=-larg/2;
      box(junta,a,y,larg,h);
      box(cores[2],a+.3,y,larg-.6,h-.5);
      box(cores[0],a+.3,y,larg-.6,h*.53);
      box(cores[1],a+.3,y+h*.35,larg-.6,.72);
      box(cores[3],a+.3,y+h-.95,larg-.6,.5);
      for(let x=a+(j%2?5:11);x<a+larg-1;x+=12){
        box('#48383294',x,y,.5,h-.5);
        box('#fff2cf85',x+.5,y,.55,h*.55);
        box('#52342340',x-2,y+h*.6,1,.5);
      }
      for(const x of [a,a+larg-2])box('#30231b6b',x,y,2,h);
    }
    if(!grande)return cv;
    for(const d of [-1,1]){
      const x=d*(meio+3.7);
      box(junta,x-4,-1,8,n*h+1);
      for(let j=0;j<n;j++){
        const y=j*h;
        box(cores[2],x-3.3,y,6.6,h-.6);
        box(cores[0],x-3.3,y,5.3,h-1);
        box(cores[1],x-3.3,y,1,h-1);
        box('#49382e99',x+2,y,1,h-.6);
      }
      for(const y of [-1,n*h-5]){
        box(junta,x-4.7,y,9.4,5);
        box(cores[2],x-4,y+.4,8,3.8);
        box(cores[0],x-4,y+.4,7.4,2);
        box(cores[1],x-4,y+.4,7,.6);
      }
      // Luminárias de bronze das duas ombreiras.
      box(junta,x-2,-5,4,4);box('#b77d32',x-1,-4,2,3);
      box(junta,x-3.5,-10,7,7);box('#7c3919',x-3,-9,6,5);
      box('#ec8a1a',x-2,-11,4,6);box('#ffdc54',x-1,-13,2,8);
      box('#fff4a6',x-1,-9,2,3);box('#e7ac47',x-3.4,-5,6.8,1);
      box('#ffea91',x-2,-5,2,1);
      const halo=g.createRadialGradient(x,-8,0,x,-8,10);
      halo.addColorStop(0,'#ffef95bb');halo.addColorStop(.4,'#ff961860');halo.addColorStop(1,'#ff610000');
      box(halo,x-10,-18,20,20);
    }
    return globalThis.SoloCidade?.relevo?.(cv)??cv;
  }
  function degraus(ctx,id,x,y,w,n,h){
    if(!cache.has(id))cache.set(id,escadaria(id,w,n,h));
    ctx.drawImage(cache.get(id),x-40,y-18,80,60);
  }
  function entradaMina(){
    const cv=document.createElement('canvas'),g=cv.getContext('2d');
    cv.width=195;cv.height=198;g.scale(3,3);
    const box=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
    const pedra=(x,y,w,h,i)=>{
      box('#30251e',x,y,w,h);
      box(['#837565','#a7967f','#968773'][i%3],x+.5,y+.5,w-1,h-1);
      box('#e3cea7',x+.6,y+.5,w-1.6,.8);
      box('#68523e',x+w-1.6,y+1,1,h-1.5);
      box('#58453599',x+2+i%3,y+h-2,1.8,.5);
    };
    // As faces laterais e a segunda arcada convergem na boca escura do túnel.
    box('#0b080c',8,16,47,43);
    for(let j=0;j<6;j++){
      for(const x of [15,43]){
        pedra(x,21+j*4.6,5,4.7,j+1);box('#24120dc4',x,21+j*4.6,5,4.7);
      }
    }
    for(const x of [19,41]){
      box('#361f14',x,27,3,18);box('#724725',x,28,.75,16);
      box('#110d0b',x,31,3,2);box('#64381a',x,31,2,.5);
    }
    for(let i=0;i<11;i++){
      const a=Math.PI*(i+.5)/11;
      g.save();g.translate(31.5-13.7*Math.cos(a),35-12*Math.sin(a));g.rotate(a-Math.PI/2);
      pedra(-2.1,-3.5,4.4,7,i);box('#230f0e8c',-2.1,-3.5,4.4,7);
      g.restore();
    }
    for(let j=0;j<5;j++){
      box(['#302520','#46352a','#604835','#846747','#ab8962'][j],16-j,44+j*3,30+j*2,3);
      box('#241c19',22+j%2*9,44+j*3,1,2);
      box('#b89a7548',17-j,44+j*3,28+j*2,.5);
    }
    for(const x of [6,46]){
      for(let j=0;j<5;j++)pedra(x,20+j*7,11,7,j);
      pedra(x-1,54,13,6,2);pedra(x-1,19,13,5,1);
      box('#392116',x+4,36,3,15);box('#a56724',x+5,37,1,13);
      box('#271715',x+1,40,9,5);box('#db972d',x+2,41,7,2);
      const halo=g.createRadialGradient(x+5,37,1,x+5,37,14);
      halo.addColorStop(0,'#ffad1ae8');halo.addColorStop(1,'#ff911000');
      box(halo,x-9,23,28,28);
      for(let i=0;i<6;i++){
        box('#e85c15',x+2+i,34-(i%3),1,6+i%3);
        box('#ffba14',x+3+i*.65,32+i%3,1,8-i%3);
      }
      box('#fff3a4',x+4,34,3,5);box('#ffda4a',x+6,29,1,3);
      box('#ffd580',x+2,28,1,1);box('#ff9713',x+6,25,1,1);
    }
    for(let j=0;j<5;j++)pedra(4+j*11,12,11,9,j);
    pedra(26,9,11,14,1);
    box('#352722',29,12,5,8);box('#e2af4d',31,13,1,6);box('#ffe096',30,15,3,2);
    for(const [u,v] of [[4,57],[57,56],[8,13],[51,13],[4,20],[57,19]]){
      for(let i=0;i<7;i++){
        const x=u+Math.sin(i*2.3)*4,y=v+Math.cos(i*3.7)*2;
        box('#263717',x-1,y,3.5,2.6);box('#547021',x-1,y-.6,3,1.6);
        box('#a4aa3e',x,y-.6,1.3,.7);
      }
    }
    return globalThis.SoloCidade?.relevo?.(cv)??cv;
  }
  globalThis.BairroNorte=(ctx,p,draw)=>{
    draw(ctx);
    ctx.save();ctx.scale(1536/1250,1024/833);
    if(p.id==='mina-norte'){
      if(!cache.has(p.id))cache.set(p.id,entradaMina());
      ctx.drawImage(cache.get(p.id),p.x,p.y,p.w,p.h);
    }
    if(p.id==='escada-do-templo')degraus(ctx,p.id,403,215,51,6,4.5);
    if(p.id==='predio-camara')degraus(ctx,p.id,870,225,46,7,5);
    for(const [id,x,y,l,r] of anexos[p.id]||[]){
      if(!cache.has(id))cache.set(id,construir(id,l,r));
      ctx.drawImage(cache.get(id),x-44,y-90,80,100);
    }
    ctx.restore();
  };
  globalThis.BairroNorte.piso=ctx=>{
    ctx.save();ctx.scale(1536/1250,1024/833);
    degraus(ctx,'predio-camara',870,220,46,7,5);
    degraus(ctx,'escada-mina',630,117,44,7,6);
    ctx.restore();
  };
  globalThis.BairroNorte.patamar=(ctx,p)=>{
    if(!['porta-Registry','porta-Prison','porta-Archive'].includes(p.id))return false;
    ctx.save();ctx.scale(1536/1250,1024/833);
    const arquivo=p.id==='porta-Archive';
    degraus(ctx,p.id,p.x+p.w/2,p.y+p.h-1,18,arquivo?3:2,4);
    ctx.restore();return true;
  };
})();
