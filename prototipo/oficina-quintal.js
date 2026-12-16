// Peças da clareira. Coordenadas e pés no espaço 1500 × 1000 do vale.
(() => {
  const objects=[
    [921,399,42,47,'Correio','Pena e carta'],
    [989,399,50,47,'Banca','Toldo','Colheita'],
    [1093,399,58,50,'Mural','Avisos'],
    [1170,396,62,42,'Caixas de remessa','Encomendas'],
    [961,491,69,59,'Bancada','Utensílios'],
    [1051,491,47,66,'Forno','Fogo e fumaça'],
    [1123,486,53,54,'Fogão','Caldeirão','Vapor']
  ];
  const parts=()=>objects.flatMap(a=>a.slice(4).map(name=>({name})));
  const noise=(x,y)=>{const z=Math.sin(23.71*x+71.835*y)*46578;return z-Math.floor(z)};
  const cache=new Map();
  // Só no espaço anteriormente ocupado pelos objetos pintados. A transição
  // perde opacidade com a distância e deixa a relva original intacta ao redor.
  function meadow(g,glass){
    if(!cache.has(glass)){
      const c=document.createElement('canvas'),k=c.getContext('2d');
      const l=glass?1086:884,t=glass?155:333;
      c.width=glass?180:332;c.height=180;
      const palette=glass?['#394508','#43530a','#596209','#66720b','#777d0c','#868714','#95931c','#aba82e','#cebd4c']:
        ['#364b09','#43590b','#516a10','#627716','#748514','#87951b','#9ca528','#b6b139','#e3cd5e'];
      function patch(x,y,w,h,roof){
        for(let j=-10;j<h+11;j++)for(let i=-10;i<w+11;i++){
          const X=x+i,Y=y+j,n=noise(X,Y);
          if(!glass&&y>410&&Y<419)continue;
          const potEdge=glass&&Y>296&&(Math.abs(X-1120)<10||Math.abs(X-1191)<9);
          const d=Math.min(i,w-i,j-(roof?Math.abs(i-w*.5)*.59:0),h-j-(potEdge?8:0));
          if(d < -9)continue;
          const blend=Math.min(1,Math.max(0,1+d/8+(n-.5)*.44));
          if(!blend)continue;
          k.globalAlpha=d>=-1?1:blend;
          const value=glass?3.65+Math.sin(.18*X+.35*Y)*.83+.72*Math.cos(Y*.26-X*.44)
             +1.8*(noise(X>>2,Y>>2)-.5)+2.2*(noise(X>>1,Y>>1)-.5)+1.65*(n-.5)
             +.48*Math.sin(X*.27+Math.cos(Y*.08)*3):
            3.42+.69*Math.cos(X*.083-Y*.061)+.62*Math.sin(Y*.17+Math.sin(X*.083)*3)
            +2.6*(noise(X>>2,Y>>2)-.5)+1.9*(noise(X>>1,Y>>1)-.5)+1.18*(n-.5);
          k.fillStyle=palette[Math.max(0,Math.min(8,Math.round(value)))];
          k.fillRect(X-l,Y-t,1,1);
          if(n>.979&&d>0){
            k.fillStyle='#47500a';k.fillRect(X-l,Y-t,2,2);
            k.fillStyle='#b9b023';k.fillRect(X-l+1,Y-t-1,1,2);
          }
        }
      }
      if(glass){
        patch(1109,179,94,134,true);
        patch(1199,223,21,88,false);
      }else{
        // As faixas de relva acompanham as trilhas e unem os lotes vazios.
        patch(898,349,119,53,false);patch(1061,347,63,55,false);
        patch(921,430,234,62,false);patch(1030,423,46,31,false);
      }
      const soft=document.createElement('canvas');soft.width=c.width;soft.height=c.height;
      const layer=soft.getContext('2d');
      layer.filter='blur(.74px) saturate(1.21)';layer.drawImage(c,0,0);
      layer.filter='none';layer.globalAlpha=.4;layer.drawImage(c,0,0);
      layer.globalAlpha=.77;layer.globalCompositeOperation='source-atop';
      for(let j=2;j<c.height-1;j++)for(let i=1;i<c.width-2;i++){
        const n=noise(i,j);
        if(n<.986)continue;
        layer.fillStyle='#495311';layer.fillRect(i,j,2,1);
        layer.fillStyle=n>.998?'#e5cc5f':'#a1a125';layer.fillRect(i,j-1,1,1);
        layer.fillRect(i+1,j-2,1,1);
      }
      if(!glass){
        layer.globalAlpha=.86;
        for(let v=6;v<c.height-6;v++)for(let u=7;u<c.width-7;u++){
          const n=noise(u+3000,v);
          if(n<.997)continue;
          for(let j=-1;j<=1;j++){
            const x=u+j*2,y=v+Math.round(2*noise(v+j,u));
            layer.fillStyle='#39470e';layer.fillRect(x,y,2,1);
            layer.fillStyle='#94ad29';layer.fillRect(x,y-2,1,2);
            layer.fillStyle='#d7c953';layer.fillRect(x+j,y-3,1,2);
            if(n>.99935){
              layer.fillStyle=j===0?'#ffe2ab':'#ffe9cd';layer.fillRect(x-1,y-4,3,1);
              layer.fillStyle='#efac2f';layer.fillRect(x,y-4,1,1);
            }
          }
        }
      }
      cache.set(glass,[soft,l,t]);
    }
    g.drawImage(...cache.get(glass));
  }
  const outline='#2b180d',cream='#ffdc92';
  function draw(g,i,t,disabled,nova=true){
    const [X,Y,w,h,...names]=objects[i],has=j=>!disabled.has(names[j]);
    const {wood,box,line,grain,shade}=ModulosCenario.brush(g);
    g.save();g.translate(X,Y);
    function oval(c,x,y,rx,ry){
      g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();
    }
    function post(x,y,len){
      wood(x,y,6,len,x+12);wood(x-1,y-2,8,6,8);box('#462819',x+2,y+1,2,2);box(cream,x+2,y,1,1);
      wood(x-1,y+len-5,8,6,2);
    }
    function rail(x,y,u,v){
      line(outline,x,y,u,v,4);line('#a05b26',x,y,u,v,3);line('#dfa253',x,y,u,v);
    }
    function paper(x,y,a,b){
      box('#422317',x,y,a,b);box('#d59a55',x+1,y+1,a-2,b-2);box('#fce6af',x+1,y+1,a-2,b-4);
      for(let j=3;j<b-3;j+=3)box('#9a6339',x+2,y+j,a-4-j%2,1);
      box('#912f1a',x+Math.floor(a/2),y,2,2);
    }
    function stone(x,y,a,b,j){
      box('#241e1b',x,y+1,a,b-1);box('#241e1b',x+1,y,a-2,b);
      box(['#645f53','#837463','#6a675b','#767467'][j%4],x+1,y+1,a-2,b-2);
      box('#b4a684',x+2,y+1,a-4,1);box('#3d3830',x+2,y+b-2,a-3,1);
      box('#464437',x+a-4,y+3,2,2);
    }
    function steam(x,y){
      for(let j=0;j<8;j++){
        const f=(t*.45+j/8)%1;
        oval('rgba(245,230,186,'+(.33*(1-f))+')',x+Math.sin(8*f+t)*3+6*f,y-f*21,1+f*2.8,1+f*2);
      }
    }
    if(has(0))shade(1,-5,w+7,10);
    if(i===0){
      if(has(0)){
        for(let j=0;j<4;j++)wood(-17,-28+j*6,34,7,j);
        rail(-13,-21,11,-5);rail(11,-21,-13,-5);
        for(let j=0;j<4;j++)wood(-18,-43+j*6,36,7,j+4);
        for(const x of [-20,14])post(x,-43,43);
        wood(-19,-21,38,5);box('#281407',-9,-20,18,2);
      }
      if(has(1)){
        paper(-9,-35,16,10);
        for(let j=0;j<16;j++){
          const x=j-4,y=-27-j,r=Math.round(3*Math.sin(j*Math.PI/16));
          box('#452f27',x-r,y,r*2+2,1);box(j%3?'#fff3d5':'#c4bcae',x-r+1,y,r*2,1);
        }
        line('#8c775a',-6,-25,10,-41);
      }
    }else if(i===1){
      if(has(0)){
        for(const x of [-23,17])post(x,-41,40);
        wood(-24,-15,48,14);wood(-25,-10,50,6);
        for(const x of [-10,7])wood(x,-17,4,9);
      }
      if(has(2))for(let j=0;j<42;j++){
        const x=-19+(j%14)*3,y=-18+Math.floor(j/14)*3+Math.sin(j)*1.3;
        oval('#32210c',x,y,3,3);oval(['#e5c796','#bd3c19','#ce851e','#74a216'][Math.floor(j%14/4)],x,y-.5,2.4,2.3);
        box('#f7df91',x-1,y-2,1,1);box('#496411',x+1,y-3,2,1);
      }
      if(has(1)){
        for(let j=0;j<7;j++){
          const x=-24+j*7;
          for(let u=0;u<7;u++){
            const v=Math.round(2*Math.sin(Math.PI*u/6)+Math.sin(t*2+j)*.55);
            box(outline,x+u,-46,1,18+v);
            box(j%2?'#e8ce96':'#b04918',x+u,-45,1,16+v);
            box(j%2?'#fff2cf':'#e57a24',x+u,-43,1,10);
            box('#fff0a99c',x+u,-35,1,2);
            box(u<2?'#ffffe44d':u>4?'#5b200c43':'#5e220c0c',x+u,-44,1,14+v);
          }
        }
      }
    }else if(i===2){
      if(has(0)){
        for(let j=0;j<6;j++)wood(-24,-40+j*6,48,7,j);
        for(const x of [-26,20])post(x,-44,44);
        rail(-27,-41,-3,-49);rail(-3,-49,24,-41);wood(-26,-9,52,5);
        wood(-6,-49,12,7);box('#f7bc51',-2,-47,4,2);
      }
      if(has(1))for(const q of [[-18,-33,10,14],[-7,-30,11,17],[4,-36,12,14],[8,-21,9,10]])paper(...q);
    }else if(i===3){
      // Uma arca, com aba de correio e lacre. A tampa e o flanco direito
      // sobem juntos em direção ao fundo, com a base no eixo do caminho.
      if(has(0)){
        for(let j=0;j<4;j++)wood(-27,-25+j*6,47,7,j);
        for(let j=0;j<9;j++){
          const y=-Math.floor(j*.65);
          box(outline,20+j,-26+y,1,26);
          for(let u=0;u<4;u++)box(j===8?'#3f2419':'#75401d',20+j,-25+y+u*6,1,5);
          box(outline,-28+j,-26+y,48,2);
          box(j===8?'#4a2513':j%3===0?'#a56428':'#e49d45',-27+j,-26+y,46,1);
        }
        wood(-29,-26,50,5,3);
        for(const x of [-25,11]){
          box(outline,x,-25,6,25);box('#5d4a37',x+1,-24,4,23);box('#b19a73',x+1,-24,1,22);
          line(outline,x,-26,x+8,-31,5);line('#74634a',x+1,-26,x+9,-31,3);
          line('#b9ac8a',x+1,-26,x+9,-31);
          for(const y of [-23,-17,-4]){
            box('#372014',x+2,y,2,2);box(cream,x+2,y,1,1);
          }
        }
        wood(-18,-20,28,15,4);
        box('#dc9447',-16,-17,24,5);box('#2c1715',-16,-17,24,4);
        box('#47200c',-7,-24,6,5);box('#edb459',-6,-23,4,3);
        for(const x of [-26,12])box(outline,x,-2,7,3);
      }
      if(has(1)){
        // Levar uma encomenda é diferente de receber correspondência.
        box('#512a12',-10,-39,18,11);box('#c48032',-9,-38,16,9);
        box('#f5c671',-9,-38,16,4);box('#f9dc96',-3,-38,3,9);
        box('#7c2620',-4,-36,5,5);box('#d34927',-3,-35,3,3);box('#ffb449',-3,-35,1,1);
        if(nova){
          box(outline,-14,-16,20,12);box('#ffe7af',-13,-15,18,10);
          line('#ba7e49',-13,-15,-4,-9);line('#ba7e49',4,-15,-4,-9);
          line('#ba7e49',-13,-6,-8,-11);line('#ba7e49',4,-6,0,-11);
          box('#8a251a',-6,-11,4,4);box('#ea5532',-5,-11,2,2);
          // Bandeirola levantada à esquerda da abertura.
          wood(-25,-44,4,19);box('#5e281f',-23,-44,12,8);
          box('#b93523',-22,-43,11,6);box('#ff9650',-22,-43,11,1);
          box('#e6ae58',-24,-45,2,2);
        }
      }
    }else if(i===4){
      if(has(0)){
        for(let j=0;j<4;j++)wood(-30,-49+j*7,60,8,j);
        for(const x of [-33,25])post(x,-51,50);
        rail(-28,-8,-17,-21);rail(23,-8,12,-21);
        for(let j=0;j<4;j++)wood(-33,-34+j*5,66,6,j+4);
        wood(-34,-18,68,6);
      }
      if(has(1)){
        for(let j=0;j<3;j++){
          const x=-19+j*15;line('#301e10',x,-45,x-3,-33,3);line('#dd9951',x,-45,x-3,-33);
          box('#242328',x-5,-45,11,6);box('#a6a9a0',x-4,-44,9,3);box('#ffedbb',x-4,-44,7,1);
        }
        paper(-8,-31,13,12);
        for(const x of [-24,13]){oval('#35251b',x,-24,5,3);oval('#a4804d',x,-25,4,2);box('#d6cdad',x,-31,2,6);}
        for(let j=0;j<4;j++)box('#cbc5a4',19+j*2,-28+j%2*2,1,2);
      }
    }else if(i===5){
      if(has(0)){
        for(let j=0;j<4;j++)for(let k=0;k<2;k++)stone(-13+k*13,-61+j*7,14,9,j+k);
        for(let j=0;j<8;j++){
          const r=Math.min(22,13+j*4);
          for(let k=0;k<4;k++)stone(-r+Math.floor(k*r/2),-47+j*5,Math.ceil(r/2)+1,8,j+k);
        }
        for(let j=0;j<3;j++)stone(-14+j*9,-65,11,9,j);
        box('#1d1816',-9,-63,19,5);
        oval('#211711',0,-24,14,14);box('#211711',-14,-24,28,14);
        for(let j=0;j<=8;j++){
          const a=Math.PI*j/8;
          stone(Math.round(16*Math.cos(a))-4,-27-Math.round(13*Math.sin(a)),9,9,j);
        }
        for(const x of [-20,12])for(let j=0;j<2;j++)stone(x,-21+j*7,9,8,j);
        for(let j=0;j<2;j++)stone(-12,-11+6*j,24,7,j);
      }
      if(has(1)){
        const halo=g.createRadialGradient(0,-21,1,0,-21,23);
        halo.addColorStop(0,'#ffac26d9');halo.addColorStop(1,'#ff590000');box(halo,-23,-44,46,46);
        for(let x=-10;x<=10;x++){
          const a=Math.round((1-Math.abs(x)/11)*(14+4*Math.sin(t*9+x*.7)+3*Math.cos(x*2+t*6)));
          for(const [j,c] of [[1,'#e8460e'],[.73,'#ff9821'],[.43,'#ffe870'],[.19,'#fffac2']])box(c,x,-12-a*j,1,1+a*j);
        }
        steam(0,-64);
      }
    }else{
      if(has(0)){
        for(let j=0;j<4;j++)for(let k=0;k<4;k++)stone(-24+k*12,-29+j*7,13,8,k+j);
        stone(-26,-33,53,8,1);box('#2a1710',-14,-19,28,12);
        for(let k=0;k<6;k++)box('#994526',-11+k*4,-12,3,4);
        wood(-23,-51,5,20);wood(16,-51,5,20);
      }
      if(has(1)){
        for(const [x,y,r] of [[-7,-46,13],[14,-38,7]]){
          oval('#191719',x,y+6,r,r*.83);oval('#3a3432',x-1,y+5,r-2,r*.73);
          oval('#77736a',x-5,y+6,r*.22,r*.39);oval(outline,x,y,r,r*.55);
          oval('#c6ad82',x,y,r-1,r*.49);oval(x<0?'#d57c13':'#9c4322',x,y,r-2,r*.38);
          if(x<0)for(let j=0;j<5;j++)oval('#ffca47',x+Math.sin(j*7+t)*6,y+Math.cos(t*3+j)*2,1.6,1);
        }
        line(outline,-13,-44,-25,-54,3);line('#dcab68',-12,-44,-24,-54);
      }
      if(has(2))steam(-6,-50);
    }
    g.restore();
  }
  function adapt(actors,id,disabled,mode,t){
    const S=1536/1500;
    for(const a of actors){
      if(a.height===133&&Math.abs(a.x/S-1180)<1)a.draw=g=>{
        g.save();g.scale(S,S);meadow(g,true);
        if(id!=='estufa'||mode==='montagem'&&!disabled.has('Demarcação da estufa')){
          const {line,wood,shade}=ModulosCenario.brush(g);
          for(const x of [1120,1241])line('#c9b173',x,190,x,302);
          for(const y of [190,302]){
            for(let j=0;j<120;j++)line('#ecd389',1120+j,y+Math.round(2*Math.sin(j/38)),1121+j,y+Math.round(2*Math.sin((j+1)/38)));
            for(const x of [1118,1239]){shade(x+2,y+3,8,3);wood(x,y-6,5,12);wood(x-1,y-6,7,4);}
          }
          ObrasRurais.badge(g,'greenhouse',1181,308);
        }
        g.restore();
      };
      if(id==='quintal'&&(Math.abs(a.x/S-1170)<1&&a.height===45||
        Math.abs(a.y/S-485)<1&&Math.abs(a.x/S-954.5)<1))a.draw=()=>{};
    }
    if(id!=='quintal')return;
    actors.push({x:1040*S,y:345*S,height:1,draw(g){g.save();g.scale(S,S);meadow(g,false);g.restore();}});
    if(mode==='montagem')objects.forEach((p,i)=>actors.push({x:p[0]*S,y:p[1]*S,height:p[3],draw(g){
      const c=layers[i],k=c.getContext('2d');
      k.resetTransform();k.clearRect(0,0,c.width,c.height);k.scale(2,2);
      k.translate(44-p[0],99-p[1]);draw(k,i,t,disabled);
      g.save();g.scale(S,S);g.imageSmoothingEnabled=true;
      g.filter='blur(1px) contrast(1.1) saturate(1.13) brightness(.89)';
      g.drawImage(c,p[0]-44,p[1]-99,88,112);g.restore();
    }}));
  }
  const layers=typeof document==='undefined'?[]:objects.map(()=>{const c=document.createElement('canvas');c.width=176;c.height=224;return c;});
  const S=1536/1500,disabledInGame=new Set(),sprites=[];
  let pier;
  function solo(g){
    g.save();g.imageSmoothingEnabled=true;meadow(g,false);g.restore();
    if(!pier){
      pier=document.createElement('canvas');pier.width=288;pier.height=272;
      const k=pier.getContext('2d');k.translate(-880,-506);
      const brush=ModulosCenario.brush(k);
      ModulosCenario.water(brush);
      if(!globalThis.CamadasVale)for(const piece of ModulosCenario.dock())piece.draw(brush);
    }
    g.save();g.imageSmoothingEnabled=true;g.drawImage(pier,880,506);g.restore();
  }
  // Limites ocupados pelos pés, já com a folga da sola do jogador.
  // A oficina do editor continua permitindo inspecionar as peças antigas.
  const bases=[
    {i:3,l:1138,r:1202,t:383,b:398},
    {i:4,l:923,r:998,t:474,b:489,obra:'bancada'},
    {i:5,l:1025,r:1077,t:474,b:490,obra:'forno'}
  ];
  function presente(s,base){
    const casa=s?.village?.cabana;
    return !base.obra||!casa||casa.legacy||!!casa[base.obra];
  }
  function blocked(s,x,y){
    for(const base of bases){
      if(x>base.l&&x<base.r&&y>base.t&&y<base.b&&presente(s,base))return true;
    }
    return false;
  }
  function atores(actors,inCamera,t,s){
    const nova=!s?.village?.flags?.letter_read;
    for(const base of bases){
      if(!presente(s,base))continue;
      const i=base.i,[x,y,,h]=objects[i];
      if(!inCamera(x*S,y*S,h+38))continue;
      actors.push({x:x*S,y:y*S,depthY:(base.b-2)*S,height:i===3?46:h,draw(g){
        const tick=i===5?Math.floor(t*12):i===3&&nova?1:0;
        if(sprites[i]!==tick){
          const k=layers[i].getContext('2d');
          k.resetTransform();k.clearRect(0,0,layers[i].width,layers[i].height);
          k.scale(2,2);k.translate(44-x,99-y);draw(k,i,t,disabledInGame,nova);
          sprites[i]=tick;
        }
        g.save();g.scale(S,S);g.imageSmoothingEnabled=false;
        g.drawImage(layers[i],x-44,y-99,88,112);g.restore();
      }});
    }
  }
  const api={parts,adapt,blocked,jogo:typeof document!=='undefined'&&document.currentScript?.hasAttribute('data-jogo')?{solo,atores}:null};
  globalThis.OficinaQuintal=api;
  if(typeof module!=='undefined')module.exports=api;
})();
