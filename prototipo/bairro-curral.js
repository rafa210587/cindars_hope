// Peças de rua em pixels duplos. A folha animada continua pertencendo ao endereço.
(()=>{
  const tiles=new Map(),ink='#291c1a';
  function layer(ctx,key,x,y,w,h,paint){
    let canvas=tiles.get(key);
    if(!canvas){
      canvas=document.createElement('canvas');canvas.width=w*2;canvas.height=h*2;
      const g=canvas.getContext('2d');g.translate(-x*2,-y*2);
      paint(ModulosCenario.brush(g));
      if(key==='cortume'||key==='abrigo-do-curral')globalThis.SoloCidade?.relevo?.(canvas);
      tiles.set(key,canvas);
    }
    ctx.save();ctx.scale(1536/2500,1024/1666);
    ctx.drawImage(canvas,x*2,y*2);ctx.restore();
  }
  function roof({box,line},x,y,w,d,r,slate){
    const colors=slate?['#2a2326','#3c3636','#524b47','#675f57','#91897c','#c6baa4']:
      ['#402217','#6c391c','#8d5227','#ad7339','#cf9653','#edc074'];
    for(let u=-w;u<=w;u++){
      const shift=Math.round(Math.abs(u)*r/w);
      for(let v=0;v<=d;v++){
        const a=Math.abs(u),i=(v+Math.floor(a/9)%2*4)%8,j=a%9;
        const light=(u<0?1:0)+(i===6||j===1?1:0);
        const tone=!i||!j||!v||v===d?0:1+light+(i>2&&j<7?1:0)+(i===6&&j===3?1:0);
        box(colors[tone],x+u,y+v+shift,1,1);
      }
    }
    for(const sign of [-1,1]){
      for(const [offset,size,color] of [[0,6,ink],[1,4,'#744321'],[1,1,'#e1ac6a']])
        line(color,x-2,y+d+offset,x+w*sign-2,y+d+r+offset,size);
    }
    box(ink,x-3,y-1,7,d+4);
    for(let v=0;v<d;v+=7){
      box(colors[3],x-2,y+v,5,6);box(colors[5],x-2,y+v,1,5);
    }
  }
  function facade(b,x,y,left,right,top,base,stable){
    const {box,stone,wood,line}=b;
    box(ink,left,top,right-left,base-top);
    for(let i=left+1;i<right-1;i++){
      const h=Math.floor((stable?46:38)*(1-Math.abs(i-(left+right)/2)/((right-left)/2)));
      box(stable?'#784221':'#c8a675',i,top-h,1,h+6);
    }
    if(stable)for(let i=left;i<right-5;i+=7)wood(i,top,8,base-top,i);
    else for(let j=0;j<6;j++)for(let i=left;i<right-10;i+=18)
      stone(i,top+j*10,19,11,j+i);
    for(let i=left;i<right-10;i+=15)stone(i,base-9,16,10,i);
    for(const i of [left,right-6,x-20,x+14])wood(i,top-4,7,base-top+4,i);
    wood(left-2,top-4,right-left+5,8);
    box('#25101566',left,top+4,right-left,5);
    for(const sign of [-1,1]){
      line(ink,x-2,y-8,x+sign*17-2,y+3,5);
      line('#ce8847',x-1,y-7,x+sign*17-1,y+4,2);
    }
    box(ink,x-14,y,28,base-y);
    stone(x-18,base-2,36,6,2);
  }
  function tannery(b){
    const {box,wood,stone,line,shade,windowPane}=b;
    shade(2004,1074,148,16);
    facade(b,1996,1016,1956,2052,1013,1068,false);
    windowPane(2016,1026,26,24);
    wood(2000,981,7,31);windowPane(1993,989,20,17);
    roof(b,2004,940,57,38,36,true);
    for(let j=0;j<6;j++)stone(2026,921+j*8,16,9,j);
    stone(2023,918,22,8,1);box('#261d21',2026,919,16,3);
    // Couro esticado entre duas travessas do curtidor.
    for(const u of [1942,1967])wood(u,1037,5,40);
    for(const y of [1040,1069])wood(1940,y,34,5);
    for(let i=0;i<26;i++){
      const edge=Math.round(4*Math.sin(i*.3)+1.8*Math.sin(i*.66));
      box('#422315',1947+edge,1045+i,19-edge*2,1);
      box('#c78043',1949+edge,1045+i,15-edge*2,1);
      box('#eda964',1950+edge,1045+i,3,1);
    }
    for(const u of [1947,1966])line('#fae3a0',u,1042,u,1047,1);
  }
  function barn(b){
    const {box,wood,shade,line,stone}=b;
    shade(2223,1108,141,17);
    facade(b,2223,1058,2161,2270,1051,1110,true);
    for(let i=-2;i<=2;i++)wood(2219+i*8,1027+Math.abs(i)*4,8,23-Math.abs(i)*4,i);
    box(ink,2212,1027,22,17);
    for(let u=2214;u<2233;u+=4)box('#ce9754',u,1029,2,13);
    roof(b,2215,963,62,47,41,false);
    // Baia com palha solta e duas cintas de sisal.
    box('#392119',2170,1062,32,40);
    for(let j=0;j<2;j++)for(let i=0;i<42;i++){
      const x=2161+i,y=1084+j*14+Math.round(2*Math.sin(i*.65+j));
      line(['#81491a','#daa038','#a46b23'][i%3],x,y,x-2,y+13,2);
      box('#f6cd56',x,y,2,3+i%5);
    }
    for(const u of [2171,2194])box('#66411e',u,1084,2,28);
    for(const j of [0,1])wood(2245,1076+j*14,29,14,j);
    for(const i of [2248,2268])box('#482e23',i,1076,3,28);
    stone(2243,1102,33,9,1);box('#493335',2244,1100,31,5);box('#688682',2247,1101,25,2);
  }
  function building(ctx,p,draw){
    if(p.id==='cortume')layer(ctx,p.id,964,455,89,92,tannery);
    else if(p.id==='abrigo-do-curral')layer(ctx,p.id,1077,478,77,87,barn);
    else draw(ctx);
  }
  building.jardim=(ctx,p,s)=>{
    const inverno=globalThis.AtmosferaRural?.season(s?.day||1)===3;
    if(inverno&&p.id.includes('-girassol-'))return;
    // O editor pode deslocar ou ocultar cada flor e as duas camadas do solo.
    ctx.save();ctx.translate(p.x*1536/1250,p.y*1024/833);
    layer(ctx,inverno?p.id+'-neve':p.id,-2,-2,p.w+4,p.h+4,({box,shade,stone,line})=>{
      const x=p.w,y=p.h;
      if(p.id.startsWith('jardim-de-girassois-')&&!p.id.includes('-girassol-')){
        const base=p.id.endsWith('-piso');
        let seed=167;
        const rand=n=>Math.floor((seed=(Math.imul(seed,1664525)+1013904223)>>>0)*n/4294967296);
        const cx=base?98:72,rx=base?76:70;
        for(let j=-y;j<=y;j++){
          const r=Math.round(rx*Math.sqrt(1-(j/y)**4));
          box(base?'#48331e':inverno?'#b2c8ce':'#684325',cx-r,y+j,2*r,1);
          if(!base)for(let u=-r+3;u<r-4;u+=3+rand(6))
            box((inverno?['#d9e8ea','#a5bec7','#ccdcdd','#b6ced8']:['#744b2c','#59391f','#825331','#92643b'])[rand(4)],cx+u,y+j,2+rand(3),1+rand(2));
        }
        // Forração irregular entre os caules. Preservar clareiras de terra e a borda de pedra.
        if(!base&&!inverno){
          for(let j=-y+6;j<y-2;j+=3){
            const r=Math.floor((rx-6)*Math.sqrt(1-(j/y)**4));
            for(let u=-r;u<r-4;u+=3+rand(5)){
              const v=y+j+rand(3),a=cx+u;
              if(rand(8)<2+Math.cos(u*.16+j*.08)+Math.sin(j*.21))continue;
              box('#333918',a-2,v-1,7,2);
              box('#454f1b',a-1,v-2,5,2);
              const luz=rand(5)?'#80972e':'#adb642';
              for(let k=-1;k<=1;k++){
                const h=2+rand(4);
                box(k===1?'#52681d':'#657d24',a+2*k,v-h,2,h);
                box(luz,a+2*k+k,v-h,2,1);
              }
            }
          }
        }
        if(base)for(let i=0;i<42;i++){
          const a=i*Math.PI/21;
          stone(cx-6+75*Math.sign(Math.cos(a))*Math.sqrt(Math.abs(Math.cos(a))),
            y-3+44*Math.sin(a),13,8,i);
        }
      }else if(p.id.endsWith('-piso')){
        shade(x,10,144,95);
        for(let i=0;i<34;i++){
          const a=i*Math.PI/17;
          stone(x-7+66*Math.cos(a),y-4+43*Math.sin(a),14,9,i);
        }
      }else if(p.id.endsWith('-terra')){
        for(let j=-38;j<=38;j++){
          const r=Math.round(60*Math.sqrt(1-j*j/1500));
          box(inverno?'#b2c8ce':'#573920',x-r,y+j,2*r,1);
          for(let i=-r;i<r;i+=4)box(inverno?((j*i)%7<2?'#b6ced8':'#d9e8ea'):((j*i)%7<2?'#69472b':'#81592c'),x+i,y+j,3,1);
        }
      }else{
        const d=Number(p.id.slice(-2))%2?1:-1;
        shade(x,2*y-4,17,5);line('#243312',x,2*y-2,x+d*2,9,3);
        for(const a of [-1,1])for(let i=0;i<8;i++){
          box('#263d12',x+a*i,2*y-8-i,2,5);
          box(a===1?'#587821':'#849529',x+a*i,2*y-8-i,2,2);
        }
        for(let i=0;i<11;i++){
          const a=i*Math.PI*2/11,u=x-2+d*2+7*Math.sin(a),v=8+7*Math.cos(a);
          box('#8a4a0e',u,v,5,5);box(i%3?'#f5b526':'#ffdc44',u,v,4,4);
        }
        box('#523017',x-4+d*2,6,9,9);box('#a2661b',x-3+d*2,7,6,3);
      }
    });
    ctx.restore();
  };
  // O chão antigo trazia um cercado e um cavalete pintados sobre a rua.
  // O terreiro é transitável. As peles ficam esticadas rente ao solo.
  function terreiro({g,box,line,shade,wood}){
    let seed=231;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    function patch(cx,cy,rx,ry,earth){
      for(let j=-ry-18;j<=ry+18;j+=2){
        for(let i=-rx-18;i<=rx+18;i+=2){
          const x=cx+i,y=cy+j;
          const wave=Math.sin(x*.16+y*.03)+Math.cos(y*.23-x*.06)+Math.sin(y*.41+x*.37);
          const d=Math.pow((i/rx)**4+(j/ry)**4,.25)+.016*wave;
          if(d>1.13)continue;
          // A grama da borda norte termina depois da passagem da ferraria.
          g.globalAlpha=Math.min(1,(1.13-d)*8,Math.max(0,(y-804)/14));
          const soil=earth&&d<.78+.04*wave;
          const tint=Math.floor((3+wave)*.45+rand()*1.3);
          box((soil?['#896038','#996c3d','#a87b45','#b98d50','#c89f5f']:
            ['#3e4519','#484e1e','#565a21','#646825','#747732'])[tint],x,y,2,2);
          if(rand()<.035){
            if(soil)box('#e4be7c',x,y,3,1);
            else line('#98953a',x,y,x-1,y-3,1);
          }
        }
      }
      g.globalAlpha=1;
    }
    patch(2301,886,113,96,true);

    // Cada pele tem contorno, manchas e direção próprios.
    for(const [cx,cy,angle,c1,c2] of [[2266,891,-.21,'#a45c2d','#eeb871'],[2354,876,.17,'#c59768','#f6e1ad']]){
      g.save();g.translate(cx,cy);g.rotate(angle);
      shade(1,-26,70,58);
      for(const sign of [-1,1]){
        wood(-34,sign*29-2,69,5);wood(sign*32-2,-33,5,67);
      }
      for(let y=-25;y<=25;y++){
        const width=Math.round(19+5*Math.cos(y*.25)+2*Math.sin(y*.6));
        box('#533218',-width,y,width*2,1);
        box(c1,1-width,y,width*2-2,1);
        box(c2,2-width,y,2,1);
        for(let x=3-width;x<width-2;x++){
          if(Math.cos(x*.11+y*.15)+Math.sin(x*.24-y*.16)+Math.cos(y*.4)>.96)
            box(c2,x,y,1,1);
        }
        if(y%6===0)for(const side of [-1,1])line('#f7ce83',side*(width-2),y,side*32,y+1);
      }
      for(const x of [-18,-9,0,9,18])for(const sign of [-1,1])line('#ffda94',x,sign*24,x,sign*30);
      g.restore();
    }
    for(const [x,y] of [[2216,940],[2384,833],[2337,1067],[2370,1046],[2382,1080],[2355,1066]]){
      shade(x,y,30,6);
      for(let i=0;i<15;i++){
        const u=x+Math.round(rand()*22)-11,v=y-Math.round(rand()*10);
        line('#273414',u,y,u+3,v-4,3);
        line(i%2?'#8b9d30':'#728b27',u,y-1,u+3,v-4,2);
        if(i%3===0){
          box(i%2?'#f9ddb1':'#dab0c8',u+1,v-6,5,4);
          box('#dd8629',u+2,v-5,2,2);
        }
      }
    }
  }
  building.piso=ctx=>{
    layer(ctx,'terreiro',1080,384,142,180,terreiro);
  };
  globalThis.BairroCurral=building;
})();
