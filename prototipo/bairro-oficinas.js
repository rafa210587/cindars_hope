// Os lotes, folhas das portas e efeitos de fogo continuam no passe original.
// A decoração fixa é rasterizada uma vez, no espaço local da cidade.
(() => {
  const tiles=new Map();
  const ink='#321f19',iron='#41383a',brass='#e1aa50';
  function stroke(g,color,size,x,y,u,v){
    g.strokeStyle=color;g.lineWidth=size;
    g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
  }
  function woodpile({g,shade,wood,box}){
    shade(966,303,48,8);
    for(const x of [944,970]){
      wood(x,289,5,20,x);
      box(iron,x,291,5,3);box(brass,x+1,292,1,1);
    }
    for(let row=0;row<4;row++){
      for(let i=0;i<5-row;i++){
        const x=948+i*6+row*3,y=303-row*5;
        const tone=['#794324','#8f512a','#6b381f'][(i+row)%3];
        stroke(g,ink,6,x,y,x+17,y-10);
        stroke(g,tone,4.5,x,y,x+17,y-10);
        stroke(g,'#cc8542',.8,x,y-1.8,x+17,y-11.8);
        for(const [r,c] of [[3.2,ink],[2.45,'#e8af61'],[1.7,'#aa632f'],[1.15,'#eac277'],[.5,'#754025']]){
          g.fillStyle=c;g.beginPath();g.ellipse(x,y,r*.84,r,-.23,0,Math.PI*2);g.fill();
        }
      }
    }
    for(const x of [943,974]){
      wood(x,293,4,17,x);box(iron,x,295,4,3);box('#ac9980',x+1,296,1,1);
    }
  }
  // Cantaria em dois planos. As fiadas passam pela quina sem mudar o nível.
  function smithy({g,box}){
    function face(color,...points){
      g.fillStyle=color;g.beginPath();for(const [x,y] of points)g.lineTo(x,y);
      g.closePath();g.fill();
    }
    function block(x,y,a,b,h,l,r,top){
      const left=[x-a,y-a*.46],right=[x+b,y-b*.39];
      face(l,left,[x,y],[x,y+h],[left[0],left[1]+h]);
      face(r,[x,y],right,[right[0],right[1]+h],[x,y+h]);
      face(top,left,[x-a+b,y-a*.46-b*.39],right,[x,y]);
      stroke(g,'#19161b',.7,...left,x,y);stroke(g,'#19161b',.7,x,y,...right);
      stroke(g,'#fff3c361',.7,x+1,y+1,right[0]-1,right[1]+1);
      for(let i=2;i<b-1;i+=4){
        const v=y-i*.39;
        box('#1e131735',x+i,v+h-2,1,1);
        box('#ffeac23b',x+i-2,v-2,1,1);
      }
      stroke(g,'#1f191b',.7,x,y,x,y+h);
    }
    function wall(x,y,a,b,h,brick=false){
      for(const side of [-1,1]){
        g.save();g.transform(side,side<0?-.46:-.39,0,1,x,y);
        const w=side<0?a:b,step=brick?4:5;
        box('#352622',0,0,w,h);
        for(let v=0;v<h;v+=step){
          for(let u=(v/step)%2?-5:0;u<w;u+=10){
            const start=Math.max(0,u),span=Math.min(w,u+10)-start,size=Math.min(step,h-v);
            const c=brick?['#94432a','#ae5231','#83351f']:['#74604b','#8a7259','#675647'];
            const color=c[Math.abs(u+v)%3];
            box(color,start,v,span-1,size-1);
            box(brick?'#d67c4b':'#bba17c',start,v,span-1,1);
            if(span>5)box('#36201c55',start+3,v+2,2,1);
          }
        }
        if(side<0)box('#240f1470',0,0,w,h);
        g.restore();
      }
    }
    const rim=(x,y,a,b,h)=>block(x,y,a,b,h,'#403a3b','#706861','#ac9d84');
    // Fuste, colares metálicos e boca de brasa sob a fumaça animada.
    wall(1025,325,15,16,15,true);
    rim(1025,321,16,17,5);
    wall(1025,289,11,13,31,true);
    rim(1025,285,12,14,5);
    wall(1025,279,12,14,7,true);
    rim(1025,276,13,15,5);
    face('#572019',[1014,270],[1027,265],[1038,270],[1025,275]);
    face('#fe7016',[1016,270],[1027,266],[1035,270],[1025,274]);
    face('#ffe86a',[1020,270],[1026,267],[1031,270],[1025,273]);
    // O arco do forno não invade o miolo da chama.
    g.fillStyle='#351d1a';g.beginPath();g.arc(1031,367,9,Math.PI,2*Math.PI);
    g.lineTo(1040,379);g.lineTo(1022,379);g.closePath();g.fill();
    box('#822e14',1024,369,14,7);box('#d95718',1025,373,12,3);
    for(let i=0;i<9;i++){
      const arc=(a,r)=>[1031-r*Math.cos(a),367-r*Math.sin(a)];
      const u=i*Math.PI/9,v=u+.32;
      face(i%2?'#9e805e':'#b0936e',arc(u,8),arc(u,13),arc(v,13),arc(v,8));
      stroke(g,'#dbaf78',.6,...arc(u,12),...arc(v,12));
    }
    wall(1018,367,4,5,14);wall(1040,366,3,4,12);
    wall(1029,386,8,23,13);
    rim(1029,385,8,23,3);
    face('#da5612',[1023,381],[1043,374],[1048,377],[1029,384]);
    wall(1078,359,6,7,39);
    for(let i=3;i>=0;i--){
      const x=1094+i*8,y=396-i*3.12;
      block(x,y,7,7.8,5,'#39291e','#634936',i%2?'#ac8760':'#bf9d77');
      stroke(g,'#e4be8c',.8,x,y-.6,x+7,y-3.3);
    }
    // Bancada de ferro e cepo com martelo de cabo curto.
    rim(1055,415,13,17,5);
    block(1055,404,8,12,9,'#241f24','#443f41','#655e57');
    block(1055,403,13,17,5,'#312d34','#585253','#9a938b');
    stroke(g,'#e8d8b8',1,1043,397,1055,402);
    stroke(g,'#c0bbb5',1,1055,402,1071,396);
    for(let i=0;i<6;i++)stroke(g,'#665f587e',.5,1053+i,400-i*.65,1056+i,399-i*.65);
    box('#494048',1062,397,2,1);
    block(998,421,10,10,10,'#462b20','#74502b','#9d784a');
    for(let x=990;x<1007;x+=3)box('#28191688',x,422-Math.round(Math.abs(998-x)*.4),1,8);
    block(998,420,13,13,4,'#3a3030','#544740','#a27b49');
    stroke(g,ink,2.6,995,414,1004,418);
    stroke(g,'#ddb467',1.2,995,414,1004,418);
    rim(995,414,4,7,3);
  }
  function workshop({g,box,wood,shade,stone}){
    smithy({g,box});
    // Leve alpendre na fachada oeste, deixando a folha e a boca do forno livres.
    shade(990,380,31,5);
    for(const x of [977,1001]){
      wood(x,344,5,35,x);stone(x-1,374,7,7,x);
      box(iron,x,349,5,3);box(brass,x+1,350,1,1);
    }
    for(let i=0;i<3;i++){
      const x=975-i,y=333+i*4;
      box(ink,x,y,33+i*2,7);
      for(let j=0;j<5;j++){
        const u=x+j*6+i;
        box(['#36404c','#565961','#454957'][(i+j)%3],u+1,y+1,5,5);
        box('#858287',u+1,y+5,5,1);
      }
    }
    wood(973,346,37,4);
    // Esquadro de latão no frontão de madeira.
    wood(984,330,14,14);
    box('#472919',986,332,10,10);
    box(brass,987,333,2,8);box(brass,987,339,8,2);
    stroke(g,'#efcf7d',1,989,333,995,339);
  }
  function herbBorder({g,box,shade}){
    // Ladrilhos gastos que prolongam o degrau até a rua, sem cobrir o vão.
    for(let j=0;j<3;j++)for(let i=0;i<4;i++){
      const x=834+6*i+(j%2)*2,y=418+3*j;
      box('#674a3f99',x,y,6,3);box(['#a88164','#ba9874','#987558'][(i+j)%3],x,y,5,2);
      box('#d8b591',x+1,y,3,1);
    }
    for(const [x,y,w] of [[799,417,23],[872,418,28],[905,413,12]]){
      shade(x+w/2,y-2,w+4,5);
      for(let j=0;j<w;j+=3){
        const h=3+Math.round(2*Math.sin(x+j));
        stroke(g,'#374323',2,x+j,y,x+j-1,y-h);
        box('#738536',x+j,y-h,2,2);
        box('#a8a84e',x+j-2,y-h+1,1,1);
        if(j%2)box('#bb8aba',x+j-1,y-h-1,2,2);
      }
    }
  }
  function wagon(b){
    const cart=MobiliarioVaalara.street().find(part=>part.ids.includes('carroca-da-forja'));
    cart.draw(b,new Set());
  }
  const details={
    'lenha-da-forja':woodpile,'carroca-da-forja':wagon,
    'predio-ferraria':workshop,'predio-alquimia':herbBorder
  };
  globalThis.BairroOficinas=(ctx,p,draw,t)=>{
    if((p.id==='lenha-da-forja'||p.id==='carroca-da-forja')&&globalThis.MoveisCidade){
      const pilha=p.id==='lenha-da-forja';
      ctx.save();ctx.scale(1536/1250,1024/833);
      ctx.translate(p.x+(pilha?23:25),p.pe);
      const ok=MoveisCidade.rua(ctx,pilha?4:5,pilha?40:48,pilha?35:40);
      ctx.restore();
      if(ok)return;
    }
    const paint=details[p.id];
    if(!paint||paint===workshop||paint===herbBorder)AmbienteAnimado.townBody(ctx,p,draw,t);
    if(!paint)return;
    const left=p.x-5,top=p.y-5,density=3;
    let tile=tiles.get(p.id);
    if(!tile){
      tile=document.createElement('canvas');
      tile.width=(p.w+10)*density;tile.height=(p.h+(paint===workshop?32:12))*density;
      const g=tile.getContext('2d');
      g.scale(density,density);g.translate(-left,-top);
      paint(ModulosCenario.brush(g));
      tiles.set(p.id,tile);
    }
    ctx.save();ctx.scale(1536/1250,1024/833);
    ctx.drawImage(tile,left,top,tile.width/density,tile.height/density);
    ctx.restore();
  };
  globalThis.BairroOficinas.fachada=ctx=>{
    let cv=tiles.get('oficina');
    if(!cv){
      cv=document.createElement('canvas');cv.width=398;cv.height=314;
      const g=cv.getContext('2d'),{box,line,stone,wood,windowPane,tiles:telhas}=ModulosCenario.brush(g);
      g.translate(-1930,-510);
      const slate=['#231f26','#45424b','#4e5059','#60616a','#898b8c'];
      function ala(x,y,w,h,rows){
        box(ink,x,y,w,h);
        for(let j=0;j<h-2;j+=10){
          const shift=j%20?9:0;
          for(let i=0;i<w;){
            const k=Math.min(w-i,i===0&&shift?shift:19);
            if(k>=5)stone(x+i,y+j,k+1,11,j+i);
            i+=k;
          }
        }
        for(const i of [x,x+w-9])wood(i,y,9,h,i);
        wood(x-3,y+17,w+6,9);
        telhas(x-10,y-rows*7+7,w+20,rows,slate);
      }
      ala(1956,672,117,84,6);
      ala(2044,646,235,127,14);
      for(const x of [2100,2253])windowPane(x-13,690,28,39);
      for(const x of [2082,2148,2230])wood(x,662,8,110,x);
      for(const s of [-1,1]){
        line(ink,2160,552,2160+s*65,627,8);
        line('#e1a657',2162,553,2162+s*65,628,3);
      }
      for(let j=0;j<74;j++){
        const n=Math.floor(j*.84);
        box(j%8?'#a86b36':'#60381f',2164-n,555+j,n*2,1);
      }
      wood(2100,627,131,9);windowPane(2146,588,36,39);
      for(const x of [2181,2227])wood(x,694,7,80);
      wood(2179,689,57,10);
      box('#301c19',2188,699,39,74);
      wood(2263,666,48,6);wood(2278,671,30,38);
      box('#332528',2281,674,24,30);
      line('#eabd6c',2286,679,2299,691,4);
      line('#dfa657',2287,697,2295,686,3);
      tiles.set('oficina',globalThis.SoloCidade?.relevo?.(cv)??cv);
    }
    ctx.drawImage(cv,965*1536/1250,255*1024/833,199*1536/1250,157*1024/833);
  };
})();
