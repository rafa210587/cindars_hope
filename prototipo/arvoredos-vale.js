// Vegetação do vale. As bases seguem o mapa 1500 × 1000, com luz de cima à esquerda.
// Cada copa tem uma semente estável. A textura não contém terra nem pixels do cenário.
(()=>{
  'use strict';
  const escala=1536/1500,extras=[],cache=new WeakMap();
  function semear(id){
    let n=13;
    for(const c of id)n=(Math.imul(n,31)+c.charCodeAt(0))>>>0;
    return k=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296*k;};
  }
  // Silhuetas medidas pelos pés dos troncos da referência, excluindo o pomar interativo.
  function adicionar(tipo,lista){
    for(const [x,pe,w,h,origem] of lista){
      const cx=w>>1,id='vale-'+tipo+'-'+(origem||x+'-'+pe);
      const p={id,tipo,x:x-cx,y:pe-h+4,w,h,cx,pe};
      extras.push(p);

    }
  }
  adicionar('conifera',[
    [13,93,67,120],[95,161,50,94],[165,88,57,111],[182,155,40,83],[153,192,50,97],
    [63,322,55,99],[95,322,43,95],[17,393,62,101],[151,367,51,81],[21,505,44,84],
    [16,592,54,90],[46,748,58,89],[109,807,66,113],[45,853,41,69],
    [12,897,67,106],[32,980,63,112],[111,951,62,109],[133,873,50,94],[256,1019,52,94],
    [313,854,57,110],[355,836,42,72],[381,968,54,111],[420,1018,39,72],[482,881,49,101],
    [495,1030,56,96],[549,921,50,99],[642,943,59,103],[716,893,55,94],[723,984,53,102],
    [771,1029,63,121],[825,961,64,99],[849,852,58,88],[1040,972,67,117],[1081,907,51,89],
    [1140,863,36,69],[1224,985,53,96],[1297,1006,55,90],[1398,951,57,107],[1446,1008,57,112],
    [1491,1007,61,98],[1495,567,51,116],[1477,615,54,95],[1477,706,63,101],
    [1443,610,48,85],[1375,585,46,97],[1497,404,50,89],[1395,214,50,86],
    [1474,125,55,101],[1046,61,71,96],[963,52,59,88],[797,139,67,111],
    [855,76,47,82],[701,116,39,63],[182,55,45,83]
  ]);
  adicionar('arvore',[
    [52,39,92,102],[101,97,77,100],[136,42,56,89],[42,269,96,107],
    [37,327,89,87],[27,454,60,71],[79,541,59,93],[44,662,87,105],
    [113,764,80,101],[85,856,65,80],[30,945,100,105],[173,924,88,101],[166,1001,85,81],
    [227,1015,56,86],[236,812,75,84],[284,886,78,94],[344,976,73,81],[467,949,71,81],
    [498,1027,53,86],[604,969,95,114],[604,1012,96,94],[672,1006,70,90],[770,940,80,102],
    [782,871,48,65],[924,1045,90,82],[943,938,98,113],[1057,1026,69,73],[1165,928,89,104],
    [1234,1015,76,85],[1297,903,83,94],[1337,937,65,89],[1435,914,78,105],
    [1470,844,81,100],[1496,766,68,95],[1487,658,73,93],[1356,588,64,73],
    [1395,231,80,95],[1489,212,76,103],[1448,92,79,112],
    [1402,80,99,104],[1094,148,43,74],[1010,49,93,91],[947,77,71,95],[884,90,67,74]
  ]);
  adicionar('arbusto',[
    [214,149,62,56],[144,139,49,65],[194,270,47,39],[351,318,62,57],
    [269,391,37,36],[25,244,51,47],[122,551,39,31],[264,521,35,27],[116,657,43,30],
    [123,727,40,43],[164,778,41,43],[357,879,45,62],[438,923,52,50],
    [472,969,40,43],[580,858,45,37],[628,865,40,43],[695,862,42,41],[749,901,52,49],
    [866,1000,57,54],[946,995,47,51],[1109,947,57,46],[1158,980,46,49],[1252,846,44,52],
    [1418,693,44,50],[1475,722,61,62],[1402,617,45,39],[1362,526,44,49],[1438,386,47,48],
    [1307,204,48,53],[1199,78,37,40],[1099,109,42,40],[972,118,46,48],
    [944,87,62,53],[881,131,35,53],[765,202,38,25],[562,163,28,33],
    [210,509,36,33],[399,545,31,25],[1215,432,36,32,'1225-443'],
    [292,142,31,31],[376,147,20,18],[566,244,42,32],[495,259,36,33],
    [585,285,26,24],[1228,485,43,36],[1346,484,37,31],[641,178,42,38]
  ]);
  adicionar('flores',[
    [235,277,32,27],[302,409,27,25],[213,455,28,23],[273,515,31,28],[194,568,21,18],
    [230,737,27,22],[170,696,32,29],[115,682,33,27],[323,780,43,31],[472,832,34,27],
    [618,833,36,26],[783,844,31,29],[898,740,33,41],[835,824,33,18],[982,821,40,30],
    [1001,806,47,36],[1241,821,39,40],[1371,733,38,28],[1462,425,30,35],[1420,397,25,28],
    [1273,350,34,36],[1246,269,37,37],[1101,152,29,21],[1037,129,36,31],[934,146,32,36],
    [783,203,29,24],[720,180,33,31],[628,175,34,31],[527,184,34,22],[298,152,26,25],
    [466,238,34,22],[402,252,25,20],[389,513,27,28],[337,364,25,25],[949,683,31,32],
    [1025,563,35,23],[1057,553,42,21],[1089,561,34,22],[1124,551,38,20],
    [1156,553,37,19],[1198,550,43,25],[1215,529,35,26],[938,569,36,27]
  ]);
  adicionar('cogumelo',[[57,469,19,19],[118,492,19,19],[165,528,18,21],[1096,935,21,25],[970,32,22,18]]);
  const temTronco=p=>p.tipo==='folhosa'||p.tipo==='conifera'||(p.tipo==='arbusto'&&p.h>69);
  function bloqueiaTronco(p,x,y,rx=0,ry=0){
    if(!temTronco(p)&&p.tipo!=='arvore')return false;
    return ((x-p.x-p.cx)/(Math.round(p.w*.083)+rx))**2+((y-p.pe)/(3+ry))**2<1;
  }
  const pinho=['#071f1d','#0c3226','#10442b','#185431','#276934','#3b823b','#699949','#95ae46','#c5ce65'];
  const perene=['#0e2918','#1a3a18','#284d18','#386116','#52781c','#729225','#96ae38','#b9cc4d','#dbea82'];
  const folha=['#0f2514','#193815','#274b14','#405e12','#577712','#7e991e','#a3b833','#c8d84d','#e5e979'];
  const outono=['#301f1b','#542b18','#743412','#994212','#bb5a1a','#da7b22','#ed9c33','#ffc250','#ffdb78'];
  const gelo=['#13282c','#1b3d42','#245454','#42716a','#62948c','#83aaa9','#bbdcde','#d7ebef','#fffdf1'];
  const tronco=['#27190f','#38210e','#542f13','#75441a','#915728','#ad7540','#de9d53'];
  const paletas=[['#721e46','#b74175','#f888a2','#ffe4b8'],['#734628','#d78827','#ffc841','#fff29b'],
    ['#65548a','#c09dda','#e3dfed','#fffef5'],['#4b6372','#98b8ba','#f9eee0','#fffefa']];
  function sprite(p,season){
    let ready=cache.get(p);
    if(ready&&ready.season===season)return ready.canvas;
    const canvas=document.createElement('canvas'),w=p.w,h=p.h;
    canvas.width=w;canvas.height=h;
    const g=canvas.getContext('2d'),ceil=Math.ceil,round=Math.round;
    const rand=semear(p.id),neve=semear(p.id+'-neve'),int=n=>Math.floor(rand(n)),cx=p.cx,foot=p.pe-p.y;
    const pine=p.tipo==='conifera'||p.id.startsWith('pinheiro-');
    const apple=p.id.startsWith('macieira-');
    const base=pine?int(5)?pinho:perene:apple?folha:int(2)?folha:perene;
    const col=season===3?gelo:season===2&&!pine?outono:base;
    const c=i=>col[Math.max(0,Math.min(8,Math.round(i)))];
    const rect=(ink,x,y,u=1,v=1)=>{g.fillStyle=ink;g.fillRect(round(x),round(y),u,v);};
    function oval(ink,x,y,a,b){
      b=Math.max(1,round(b));
      for(let j=-b;j<=b;j++){
        const dx=Math.floor(a*Math.sqrt(1-j*j/(b*b+b*.5)));
        rect(ink,x-dx,y+j,dx*2+1);
      }
    }
    function linha(ink,x,y,X,Y,r=1){
      const n=Math.max(1,ceil(Math.max(Math.abs(X-x),Math.abs(Y-y))));
      for(let i=0;i<=n;i++)rect(ink,x+(X-x)*i/n,y+(Y-y)*i/n,r,r);
    }
    function folhaEm(x,y,dy,side,k){
      const dx=Math.max(1,Math.round(dy*.54));
      for(let j=0;j<dy;j++){
        const u=j/dy,v=Math.round(Math.sin(u*Math.PI)*(dy>6?2:1)),xx=x+side*u*dx;
        rect(c(k-2),xx-v,y+j,2*v+1,2);
        rect(c(k-1),xx-v,y+j,2*v+1);
        rect(c(k+(u<.4?1:0)),xx-v,y+j,v+1);
      }
    }
    function caule(x,y,a,b,d){
      for(let i=d;i>=-d;i--)linha(tronco[i===-d||i===d?0:i===1?2:i<0?4:1],x+i,y,a+i,b);
      if(d>1)linha(tronco[5],x-d+1,y,a-d+1,b);
    }
    function raiz(){
      const d=Math.max(2,round(w*.08));
      for(let i=-2;i<=2;i++)caule(cx,foot-h*.16,cx+i*d,foot-2+int(4),2);
      caule(cx,foot-3,cx-1,foot*.31,d);
      for(let i=0;i<10;i++)rect(tronco[int(5)],cx+int(d*2)-d,foot-int(h*.34)-3,1,2+int(6));
      for(let j=0;j<8;j++){
        const x=cx+(int(2)?1:-1)*(d+int(d+2));
        folhaEm(x,foot-5-int(3),4+int(3),x<cx?-1:1,3+int(3));
      }
    }
    function flor(x,y,i,grande=false){
      const k=paletas[i%4],z=grande?2:1;
      rect(k[0],x-2*z,y-z+1,4*z,z*2);rect(k[0],x-z,y-2*z+1,z*2,z*4);
      for(const [u,v] of [[0,-1],[-1,0],[1,0],[0,1]]){
        rect(k[v>0?1:2],x+u*z-1,y+v*z-1,z+1,z+1);
        rect(k[3],x+u*z-1,y+v*z-1,z,1);
      }
      rect('#ffcc43',x,y,z,z);
    }
    function maco(x,y,r,k){
      oval(c(k-4),x,y,r,r*.86);
      oval(c(k-2),x-1,y-2,r*.9,r*.7);
      for(let j=0;j<r*r*.34;j++){
        const x1=rand(1.8)-.9,y1=rand(1.5)-.8;
        if(x1*x1+y1*y1>.81)continue;
        const q=k-1-x1*1.7-y1*2+rand(2);
        folhaEm(x+x1*r,y+y1*r-3,3+int(3),x1<0?-1:1,q);
      }
      if(season===3)for(let j=0;j<5;j++)oval(c(7+neve(1)),x-r*.5+neve(r),y-r*.57+neve(3),r*.34,2);
    }
    function copa(arvore){
      const alto=arvore?Math.min(h*.77,w*1.16):Math.min(h*.93,w*.98),centro=alto*.53;
      const R=Math.min(w*.44,alto*.58),X=cx;
      // A largura limita a copa. Nas moitas estreitas sobra espaço acima, nunca sob as folhas.
      const baseY=arvore?0:Math.max(0,foot-round(alto*.96+3));
      if(arvore){
        raiz();
        for(const d of [-1,1])caule(cx,foot*.87,cx+d*w*.31,centro+4,2);
      }
      oval(c(0),X,baseY+centro+3,R*.89,alto*.43);
      // Ramagens em volumes desiguais, novas folhas sobre os ramos em sombra.
      for(let j=0;j<4;j++){
        const y=baseY+alto*(.82-.19*j);
        const span=R*(j===3?.46:j===0?.62:.73);
        for(let i=0;i<4;i++){
          const x=X-span+2*span*i/3;
          const outer=i===0||i===3;
          const lift=outer?(j===3?.09:j===0?-.08:0):0;
          maco(x,y+rand(4)-1+lift*alto,R*(.28+rand(outer?.07:.15)),2.25+j*.87+(i===1?.6:0)-i*.33);
        }
      }
      if(apple||(!arvore&&(p.id==='arbusto-5'||p.id==='arbusto-6'||rand(1)<.45))){
        const fruits=[],n=apple?7+int(4):7;
        for(let i=0;i<50&&fruits.length<n;i++){
          const u=rand(1.5)-.75,v=rand(1.4)-.7;
          if(u*u+v*v>.67)continue;
          const x=X+u*R,y=baseY+alto*(.52+v*.45);
          if(fruits.some(f=>(f.x-x)**2+(f.y-y)**2<(apple?96:45)))continue;
          fruits.push({x,y});
          if(apple&&season!==3){
            oval('#48130c',x,y,3,3);oval('#a6230b',x-.2,y-.5,2,2);rect('#f24010',x-1,y-2,3,2);
            rect('#ffcf80',x-1,y-2,1,1);rect('#3f2616',x,y-4,1,2);rect(c(6),x+1,y-4,2,1);
          }else if(season!==3)flor(x,y,season===0?int(4):1);
        }
      }
    }
    function conifera(){
      raiz();
      for(let i=8;i>=0;i--){
        const y=3+i*h*.085,R=w*(.065+.043*i),l=h*(.1+i*.012);
        const slant=rand(4)-2;
        for(const d of [-1,1]){
          const lift=rand(l*.21);
          for(let j=5;j>=0;j--){
            const a=j/5,x=cx+slant+d*a*R*(.89+rand(.11)),b=y+l*(1-.29*a+rand(.21))-a*lift;
            const tone=4.5-i*.23-(d===1?1:0)+rand(2.25);
            const len=Math.max(4,round(l*.54));
            for(let u=0;u<4;u++){
              const f=u/4;
              folhaEm(x+(cx-x)*f-d*len*.18,b+(y-b)*f-len*.6,len,d,tone-f*2-(j===0?1:0));
            }
          }
        }
      }
      folhaEm(cx-1,0,8,-1,6);folhaEm(cx,1,7,1,4);
    }
    const musgo=p.id.startsWith('musgo-');
    if(!musgo&&!['nenufar','flores','junco'].includes(p.tipo)){
      const rx=w*.31;
      oval('#131b1178',cx,Math.min(h-3,foot-1),rx,Math.min(h*.06,5));
    }
    if(pine)conifera();
    else if(p.tipo==='arvore'||p.tipo==='folhosa')copa(true);
    else if(p.tipo==='arbusto')copa(temTronco(p));
    else if(p.tipo==='toco'){
      const r=w*.34;
      for(let i=0;i<5;i++)caule(cx,foot-13,cx+(i-2)*w*.19,foot-2-int(3),2);
      for(let i=-round(r);i<=r;i++)rect(tronco[i%3===0?1:2+int(3)],cx+i,h*.32,1,round(h*.43));
      for(let i=0;i<6;i++)oval(tronco[[0,6,4,5,3,5][i]],cx,h*.32,r*(1-i*.16),r*(.5-i*.08));
    }else if(p.tipo==='junco'){
      // As touceiras abrem em leque a partir de raízes distintas na água.
      const tons=season===3?gelo:season===2?outono:
        ['#1b2312','#333918','#49501c','#6d7226','#919636','#bfab4c','#e3c370'];
      const altura=h*(.58+rand(.24));
      for(let j=-1;j<=1;j++){
        const bx=cx+j*w*.19,by=foot-2+int(4);
        oval('#10251e88',bx,by,w*.17,2);
        rect('#80c4af70',bx-3,by+2,5);
        for(let i=0;i<10;i++){
          const x=bx+rand(6)-3,y=by-int(4),d=w*(j*.11+rand(.32)-.16);
          const espiga=i===2||i===5,len=round(altura*(espiga?.84+rand(.16):.23+rand(.61)));
          const luz=2+int(3);
          for(let k=0;k<len;k++){
            const f=k/len,u=x+d*f*f;
            rect(tons[f<.3?0:1],u,y-k,f>.82?1:2);
            if(k%6&&f>.12)rect(tons[f>.75?luz+1:luz],u,y-k);
          }
          if(espiga){
            rect('#4c3217',x+d-1,y-len-3,3,6);
            rect('#a1752f',x+d-1,y-len-3,2,4);
            rect(season===3?'#e0edee':'#e2b959',x+d-1,y-len-3,1,2);
          }
        }
      }
    }else if(p.tipo==='nenufar'){
      for(let i=0;i<Math.ceil(w/16);i++){
        const x=w*.27+rand(w*.5),y=h*.3+rand(h*.44),a=4+rand(w*.12);
        oval('#0c3630',x,y+1,a+1,a*.6);oval(c(4),x,y,a,a*.6);
        oval(c(6),x-1,y-1,a*.7,a*.39);rect(c(2),x,y,ceil(a),1);
        if(season===0&&rand(1)<.15)flor(x,y-4,0);
      }
    }else if(p.tipo==='cogumelo'||p.id.startsWith('cogumelos')){
      rect('#522c1e',cx-3,h-11,6,9);rect('#eab983',cx-2,h-10,3,7);
      oval('#511b18',cx,h-12,8,5);oval('#aa261f',cx,h-14,7,4);
      for(const [x,y] of [[-4,-1],[1,-2],[3,1],[-1,1]])rect('#ffcf8d',cx+x,h-14+y,2,2);
    }else{
      const beira=p.x>885&&p.y>450&&p.y<620;
      const n=musgo?Math.floor(w*h*.0018):Math.max(6,Math.floor(w/3)),k=int(4);
      for(let i=0;i<n;i++){
        const x=musgo?rand(w):cx+rand(w*.77)-w*.38;
        const y=musgo?rand(h):h*.8+rand(h*.16)-Math.sin(x/w*Math.PI)*h*.16;
        if(!musgo)oval('#1a271338',x,y+1,3+i%3,2);
        for(let j=0;j<4;j++)folhaEm(x+int(7)-3,y-3-int(5),4+int(4),j%2?1:-1,2+int(4));
        if(season!==3&&(i%3===0||season===0))flor(x,y-5-int(6),i%3?k:int(4),!beira&&!musgo&&i%3===0);
      }
    }
    cache.set(p,{season,canvas});return canvas;
  }

  const ano=s=>globalThis.AtmosferaRural?.season?.(s?.day||1)??0;
  function desenhar(ctx,p,s,t=0){
    const c=sprite(p,ano(s));
    const draw=g=>g.drawImage(c,p.x*escala,p.y*escala,p.w*escala,p.h*escala);
    ctx.save();ctx.imageSmoothingEnabled=false;
    const vento=p.tipo==='conifera'||p.tipo==='folhosa'?{...p,tipo:'arvore'}:p;
    if(!globalThis.VentoCidade?.desenhar(ctx,vento,draw,t,escala,escala))draw(ctx);
    ctx.restore();
  }
  const api={desenhar,temTronco,bloqueiaTronco,catalogo:extras,sprite};
  globalThis.ArvoredosVale=api;if(typeof module!=='undefined')module.exports=api;
})();
