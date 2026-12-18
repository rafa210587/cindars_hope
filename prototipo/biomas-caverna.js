/* Atlas originais em pixels, com os pivôs no ponto de contato de cada objeto. */
(() => {
  // Vestígios pequenos usam os mesmos índices no desenho, no texto e no snapshot.
  const traces=[
    [['Amonite na rocha','A espiral cortou três camadas de calcário. Este túnel já foi mar.'],['Lanterna dos mineiros','O pavio queimou até o fundo. Há riscos de contagem no aro.'],['Travessa numerada','No dormente, alguém marcou a distância até o poço.']],
    [['Cogumelos-de-leque','Os leques crescem só do lado úmido do tronco.'],['Lâmpada de esporos','Um frasco recolhe o brilho das hifas para iluminar um acampamento.'],['Tábua de coleta','Três incisões correspondem às cores dos chapéus ao redor.']],
    [['Folha no gelo','As nervuras da folha chegaram intactas sob o gelo antigo.'],['Estaca de cordada','A corda desfiada ainda está presa ao pitão.'],['Marco de degelo','Linhas riscadas medem os antigos níveis da água.']],
    [['Flor de enxofre','Cristais amarelos cresceram em volta de uma fumarola.'],['Cadinho rachado','Uma gota de cobre solidificou no bico do cadinho.'],['Molde do fundidor','O sulco na pedra tem o perfil de uma chave comprida.']],
    [['Rosácea caída','Restam cinco pétalas de um mosaico que marcava uma praça.'],['Prumo do cartógrafo','O fio de cobre do prumo foi enrolado com cuidado.'],['Fragmento de estela','Um arco gravado corresponde à abóbada da galeria.']],
    [['Vértebras no xisto','Espinhas finas se abrem em leque junto às costelas.'],['Baliza apagada','O gancho da baliza se dobrou sob uma carga pesada.'],['Tabuleta funerária','A inscrição termina no desenho de uma mandíbula aberta.']],
    [['Flor de raiz','Os botões nascem de um único veio que pulsa sob a rocha.'],['Sonda cristalizada','O tubo de amostras ficou preso entre filamentos minerais.'],['Sigilo invadido','A raiz atravessou a última linha do selo.']],
    [['Elos rompidos','Os rebites foram arrancados de dentro para fora.'],['Braseiro de vigília','O carvão está frio. As garras de bronze ainda seguram a cuba.'],['Selo da cela','Uma coroa dividida em duas metades marca a pedra.']],
    [['Disco celeste','Os furos de latão desenham uma constelação extinta.'],['Tinteiro do copista','Uma pena curta repousa no gargalo de vidro azul.'],['Placa de índice','Os traços gravados agrupam as estrelas em tríades.']]
  ];

  const catalog = [
    ['Caverna de Pedra','Pórtico do velho poço','Caixote de escoramento','O cabo desce até sumir na escuridão. Os sulcos nas vigas mostram onde os mineiros prendiam a roldana.','As ripas cedem e expõem o que ficou entre elas.'],
    ['Floresta Subterrânea','Bosque de chapéus-lanterna','Bolsa de esporos seca','A luz passa de um chapéu a outro pelos fios claros do micélio.','A bolsa se abre numa nuvem de esporos secos.'],
    ['Caverna de Gelo','Relicário glacial','Geodo de gelo','Uma espada antiga repousa sob as camadas de gelo azul. A guarda ainda reflete a luz.','A casca de gelo se parte em lâminas translúcidas.'],
    ['Caverna de Fogo','Fornalha dos fundidores','Crosta de enxofre','Ainda há brasa sob a grelha. A corrente sustentava o cadinho acima do fogo.','A crosta se abre pela fissura de enxofre.'],
    ['Ruínas Antigas','Arco dos cartógrafos','Urna de cerâmica','Sete estrelas de bronze marcam o intradorso. As duas últimas apontam para baixo.','A cerâmica se parte ao longo da pintura antiga.'],
    ['Abismo Sombrio','Ossada do leviatã','Casca de obsidiana','As costelas atravessam o xisto. No crânio, dentes menores ainda cresciam atrás das presas.','Lascas de vidro negro se soltam da rocha.'],
    ['Núcleo Corrompido','Coração enraizado','Casulo vazio','Os cristais clareiam ao ritmo do coração. Suas raízes desaparecem nas fendas do chão.','O invólucro se abre e deixa fibras entre os cacos.'],
    ['Portão do Carcereiro','Trono do Carcereiro','Grilhão fissurado','As correntes convergem para os braços do trono. Uma delas foi arrancada por dentro.','O elo cede e a corrente cai sobre a pedra.'],
    ['Arquivo do Silêncio','Astrolábio do Arquivo','Lacre de argila','Os anéis de latão registram um céu que ninguém poderia ver daqui.','O selo se parte. A marca do Arquivo permanece nos fragmentos.']
  ].map(([name,vista,breakable,description,brokenText],band)=>Object.freeze({name,vista,breakable,description,brokenText,traces:traces[band]}));

  const shadow=['#282925','#192a2c','#28394a','#292329','#2c3433','#101822','#211b2a','#1e1929','#202634'];
  const base=['#514c40','#34483e','#435c70','#493a39','#49534c','#293642','#47324a','#41374f','#3d4957'];
  const accent=['#d4ab73','#9adcc7','#c7eff6','#ff9553','#e3ce92','#a2bdc8','#eba6cf','#dfb1d9','#e7cf8d'];
  const bandFor=floor=>[10,25,40,55,70,85,99,100,Infinity].findIndex(limit=>floor<=limit);
  function load(file){
    if(typeof Image==='undefined')return globalThis.texturasPiso?.[file]||null;
    const img=new Image();
    img.src='arte/'+file;
    return img;
  }
  const terrain=load('biomas-terreno.png'),props=load('biomas-marcos.png'),clues=load('biomas-vestigios.png');
  const unityKit=load('sprites-1.png'),oreSheet=load('caverna-minerios-unity.png');
  const biomeOres=load('caverna-minerios-biomas.png');
  const ready=img=>!!(img?.naturalWidth??img?.width);
  const gallery=load('objetos-galerias.png');
  // Base no centro inferior. O atlas segue o tampo e a frente dos móveis de Vaalara.
  const frames=[[53,39,272,289],[410,55,259,273],[755,53,288,271],[1115,55,293,265],
    [55,385,267,318],[388,414,312,261],[753,390,298,295],[1106,426,308,251],
    [45,748,287,303],[378,738,338,331],[735,782,335,266],[1165,736,196,322]];
  function prop(ctx,index,x,y,height){
    const [sx,sy,w,h]=frames[index],width=Math.round(height*w/h);
    ctx.save();ctx.translate(Math.round(x),Math.round(y));
    lens(ctx,0,0,width*.49,Math.max(2,width*.09),'#20151866');
    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    ctx.drawImage(gallery,sx,sy,w,h,-Math.round(width/2),-height,width,height);
    ctx.restore();
  }
  function unitySprite(ctx,id,x,y,width,height){
    const frame=globalThis.QuadrosMundo?.[id]?.[0];
    if(!frame||frame[0]!==1||!ready(unityKit))return;
    const [,sx,sy,sw,sh]=frame,h=height??Math.round(width*sh/sw);
    ctx.drawImage(unityKit,sx,sy,sw,sh,Math.round(x-width/2),Math.round(y-h),width,h);
  }
  // O perfil Unity separa teto, chão e parede. Somente peças rasas ficam no chão transitável.
  const scatter=[
    ['litter_gravel','litter_crack_b','litter_pebbles','litter_rocks'],
    ['litter_moss','litter_mushrooms_small','litter_pebbles','litter_moss'],
    ['litter_crack_a','litter_pebbles','litter_crack_b'],
    ['litter_crack_b','litter_gravel','litter_pebbles'],
    ['litter_crack_a','litter_rocks','litter_gravel'],
    ['litter_bone','litter_pebbles','litter_crack_b'],
    ['litter_crack_a','litter_bone','litter_gravel'],
    ['litter_bone','litter_rocks','litter_crack_b'],
    ['litter_crack_a','litter_pebbles','litter_gravel']
  ];
  function floorScatter(ctx,band,W,H,seed,hash){
    const choices=scatter[band];
    ctx.save();
    if(band===0){
      const x=W*(.2+.56*hash(3,342,seed)),y=H*(.26+.42*hash(3,343,seed));
      unitySprite(ctx,'prop_planks_rail',x,y,61,42);
      unitySprite(ctx,'prop_broken_pickaxe',x+34,y+12,34,23);
    }
    for(let i=0;i<38;i++){
      const id=choices[Math.floor(hash(i,347,seed)*choices.length)];
      const x=W*(.09+.82*hash(i,348,seed)),y=H*(.15+.75*hash(i,349,seed));
      const moss=id==='litter_moss',bone=id==='litter_bone';
      const size=(moss?31:bone?15:21)*(0.7+hash(i,350,seed)*.65);
      ctx.globalAlpha=moss?.65:.5;
      unitySprite(ctx,id,x,y,size,size*(moss?.53:bone?.45:.52));
    }
    ctx.restore();
  }
  function stoneBase(ctx,x,y,band=0){
    if(!ready(oreSheet))return;
    ctx.save();ctx.translate(Math.round(x),Math.round(y));
    lens(ctx,0,-2,18,5,shadow[band]+'66');
    ctx.drawImage(oreSheet,0,0,66,64,-16,-15,33,16);
    ctx.restore();
  }
  function ore(ctx,node,x,y,band=0){
    if(node.remaining<=0||node.pedraRetirada||!ready(oreSheet))return false;
    const variants={iron:1,copper:3,silver:4,mithril:5,arcane_crystal:6};
    const material=/^resnode_ore_(.+)_b\d+$/.exec(node.type)?.[1];
    let frame=variants[material];
    if(frame==null)return false;
    if(material==='copper'&&Number(node.id?.split('-n').pop())%2===1)frame=2;
    const local=band>0&&ready(biomeOres);
    const hash=globalThis.PisoCaverna.layoutNoise,seed=Math.round(x)*31+Math.round(y);
    ctx.save();ctx.translate(Math.round(x),Math.round(y));
    lens(ctx,0,-3,24,7,shadow[band]+'73');
    ctx.drawImage(local?biomeOres:oreSheet,frame*66,local?band*64:0,66,64,-22,-42,45,43);
    for(let i=0;i<11;i++){
      const a=hash(i,1,seed)*Math.PI*1.35-.54;
      const r=20+hash(i,2,seed)*10,dx=Math.round(Math.cos(a)*r),dy=Math.round(Math.sin(a)*r*.36)-4;
      const size=1+Math.floor(hash(i,3,seed)*3);
      stoneChip(ctx,dx,dy,size,shadow[band],geology[band][0]);
      ctx.fillStyle=accent[band]+'89';ctx.fillRect(dx-1,dy-1,size,1);
    }
    ctx.restore();
    return true;
  }
  function poly(ctx,points,paint,outline){
    ctx.fillStyle=paint;ctx.beginPath();
    for(let i=0;i<points.length;i++)ctx[i?'lineTo':'moveTo'](points[i][0],points[i][1]);
    ctx.closePath();ctx.fill();
    if(outline){ctx.strokeStyle=outline;ctx.lineWidth=1;ctx.stroke();}
  }
  function stroke(ctx,points,paint,width=1){
    ctx.strokeStyle=paint;ctx.lineWidth=width;ctx.beginPath();
    for(let i=0;i<points.length;i++)ctx[i?'lineTo':'moveTo'](points[i][0],points[i][1]);
    ctx.stroke();
  }
  function scenicFloor(ctx,band,W,H,seed,hash){
    const ink=accent[band],dark=shadow[band];
    // Sparse flush-to-ground features leave the upper silhouette and combat tells to the actors.
    ctx.save();
    for(let j=0;j<12;j++){
      const x=Math.round(W*(.12+.75*hash(j,33,seed))),y=Math.round(H*(.18+.67*hash(j,56,seed)));
      const dx=hash(j,19,seed)>.5?1:-1;
      ctx.save();ctx.translate(x,y);ctx.scale(dx,1);
      if(band===0){
        ctx.globalAlpha=.28;
        for(let k=0;k<5;k++)stroke(ctx,[[-29+13*k,10-5*k],[-22+13*k,20-5*k]],dark,3);
        stroke(ctx,[[-29,12],[26,-9]],ink,1);stroke(ctx,[[-24,18],[31,-3]],ink,1);
      }else if([1,2,5,6].includes(band)){
        ctx.globalAlpha=band===2?.21:.18;
        for(let k=0;k<4;k++){
          const sign=k%2?1:-1,u=20+hash(j,k,seed)*38;
          stroke(ctx,[[0,0],[sign*7,-5],[sign*u*.6,-8+k*5],[sign*u,-18+k*10]],ink,band===6?2:1);
          stroke(ctx,[[sign*u*.6,-8+k*5],[sign*u*.75,-14+k*5],[sign*u*.81,-15+k*5]],ink,1);
        }
      }else if(band===3){
        ctx.globalAlpha=.32;
        stroke(ctx,[[-38,8],[-19,3],[-13,5],[-3,-3],[15,0],[24,-7],[44,-9]],dark,3);
        stroke(ctx,[[-19,3],[-13,5],[-3,-3]],ink,1);
      }else{
        ctx.globalAlpha=.22;
        for(let k=0;k<3;k++){
          const rx=10+7*k,ry=5+3*k;
          stroke(ctx,[[-rx,0],[0,-ry],[rx,0],[0,ry],[-rx,0]],ink);
        }
      }
      ctx.restore();
    }
    if(band===7||band===8){
      ctx.translate(W*.5,H*.55);ctx.scale(1,.55);ctx.globalAlpha=.28;
      for(const r of [104,115,168]){
        ctx.strokeStyle=ink;ctx.lineWidth=r===115?3:1;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();
      }
      for(let i=0;i<12;i++){
        ctx.save();ctx.rotate(i*Math.PI/6);stroke(ctx,[[104,0],[115,-4],[137,0],[115,4],[104,0]],ink);ctx.restore();
      }
    }
    ctx.restore();
  }

  // Rocha externa, corte fresco, leito profundo, superfície e reflexo por bioma.
  const geology=[
    ['#695e50','#493b30','#16272b','#2e4a48','#7e9c8c'],
    ['#4e614b','#303f36','#123039','#27675e','#93c29a'],
    ['#7897ae','#405e7b','#153c58','#336c8d','#b5e6e7'],
    ['#66504c','#4d3337','#63282e','#c34d31','#ffbd62'],
    ['#737664','#424e4b','#1d363d','#345757','#a7ad85'],
    ['#42505d','#2d3543','#0a101d','#152636','#6e979c'],
    ['#744d69','#563546','#321d39','#692f57','#d582ad'],
    ['#635361','#483947','#201925','#492939','#a4716d'],
    ['#66717a','#404955','#182b40','#294859','#b7ae80']
  ];
  function loop(rx,ry,seed,hash){
    const ring=[],phase=hash(8,31,seed)*Math.PI*2;
    for(let i=0;i<28;i++){
      const angle=2*Math.PI*i/28;
      const jitter=.973+Math.sin(angle*3+phase)*.058+Math.sin(angle*5-phase)*.034+(hash(i,42,seed)-.5)*.095;
      ring.push([Math.round(Math.cos(angle)*rx*jitter),Math.round(Math.sin(angle)*ry*jitter)]);
    }
    return ring;
  }
  function lens(ctx,x,y,rx,ry,paint){
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=paint;ctx.fill();
  }
  function stoneChip(ctx,x,y,size,dark,top){
    poly(ctx,[[x-size,y],[x-1,y-size*.52],[x+size,y-1],[x+size*.44,y+size*.4],[x-size*.7,y+size*.32]],dark);
    poly(ctx,[[x-size,y],[x-1,y-size*.52],[x+size,y-1],[x,y+1]],top);
  }
  // Variações locais formam manchas de umidade, aluvião e depósitos em vez de carimbar a mesma laje.
  function deposits(ctx,band,W,H,seed,hash){
    const colors=geology[band];
    for(let k=0;k<52;k++){
      let x=W*(.06+.89*hash(k,162,seed)),y=H*(.10+.84*hash(k,163,seed));
      const moist=k%3===0,spread=14+hash(k,167,seed)*46;
      for(let j=0;j<3;j++){
        ctx.save();ctx.translate(x,y);ctx.globalAlpha=moist?.055:.075;
        poly(ctx,loop(spread*(.8+j*.19),spread*(.27+j*.04),seed+k*19+j,hash),moist?colors[3]:colors[0]);ctx.restore();
        x+=(hash(k*3+j,171,seed)-.48)*spread;
        y+=(hash(k*3+j,172,seed)-.47)*spread*.55;
      }
      ctx.save();ctx.globalAlpha=.56;
      for(let j=0;j<6;j++){
        const sx=x+(hash(k*6+j,174,seed)-.5)*spread*2,sy=y+(hash(k*6+j,175,seed)-.5)*spread*.9;
        stoneChip(ctx,sx,sy,1+hash(k*6+j,176,seed)*3,shadow[band],colors[0]);
      }
      ctx.restore();
    }
  }
  function habitat(ctx,band,p,seed,hash){
    const {rx,ry}=p,[rock,cut,,surf,gleam]=geology[band],wet=p.kind==='rift';
    for(let i=0;i<5;i++){
      const a=hash(i,251,seed)*Math.PI*2,r=.22+hash(i,252,seed)*.54;
      const x=Math.round(Math.cos(a)*rx*r),y=Math.round(Math.sin(a)*ry*r);
      const sz=Math.max(3,Math.min(12,rx*.11))*(.7+hash(i,253,seed)*.5);
      ctx.save();ctx.translate(x,y);
      if(band===0){
        if(i===2&&!wet){
          const n=sz*1.5;poly(ctx,[[-n,0],[n,-4],[n+2,-1],[-n+2,3]],'#635140');stroke(ctx,[[-n,0],[n,-4]],'#9d8060',2);
        }else stoneChip(ctx,0,0,sz,cut,rock);
      }else if(band===1){
        if(wet){
          lens(ctx,0,0,sz*.75,sz*.3,'#4e7960');poly(ctx,[[0,0],[sz*.7,0],[sz*.4,sz*.4]],surf);
        }else{
          stroke(ctx,[[0,2],[2,-2],[2,-sz*.9]],'#82a48e',2);
          poly(ctx,[[-sz,-sz*.65],[-sz*.5,-sz],[0,-sz*1.1],[sz*.78,-sz*.63],[sz,-sz*.33],[2,-sz*.46]],'#83a89a');
          stroke(ctx,[[-sz,-sz*.64],[0,-sz*.83],[sz*.78,-sz*.53]],'#add2ba');
        }
      }else if(band===2){
        const ice=wet?'#83adbf':'#7faac1';
        poly(ctx,[[-sz,0],[sz*.3,-sz*.48],[sz,-sz*.16],[sz*.5,sz*.4],[-sz*.4,sz*.44]],ice);
        stroke(ctx,[[-sz,0],[sz*.3,-sz*.48],[sz,-sz*.16]],'#c3dfe0',2);
        if(!wet){
          poly(ctx,[[-sz*.36,0],[-sz*.23,-sz*1.35],[sz*.19,-sz*1.72],[sz*.43,-sz*.4],[sz*.3,sz*.12]],'#5888aa');
          stroke(ctx,[[-sz*.23,-sz*1.35],[sz*.19,-sz*1.72],[sz*.12,-sz*.36]],'#cee7e7',2);
        }
      }else if(band===3){
        const size=wet?sz*1.30:sz;
        stoneChip(ctx,0,0,size,cut,wet?'#503838':'#6f5146');
        if(wet)stroke(ctx,[[-sz*.8,1],[-sz*.32,sz*.35],[sz*.32,sz*.23],[sz*.74,1]],'#ffb158',2);
        else if(i%2===0)stoneChip(ctx,1,-2,sz*.52,'#867044','#b59a53');
      }else if(band===4||band===8){
        const dx=sz*1.25;
        poly(ctx,[[-dx,0],[-sz*.55,-sz*.4],[dx,-sz*.2],[sz*.67,sz*.44],[-sz*.5,sz*.48]],rock,cut);
        stroke(ctx,[[-dx,0],[-sz*.55,-sz*.4],[dx,-sz*.2]],band===4?'#98a18a':'#a29e86',2);
        if(band===8)stroke(ctx,[[-sz*.5,0],[0,-sz*.16],[sz*.35,0],[0,sz*.18],[-sz*.5,0]],gleam);
      }else if(band===5){
        if(!wet){
          const end=sz*.8;stroke(ctx,[[-end,0],[2,-4],[end,0],[end*.8,sz*.46]],'#9a9b92',2);
          stroke(ctx,[[2,-4],[3,-sz*.65]],'#a4a397');
        }else stroke(ctx,[[-sz,1],[-2,-2],[sz*.66,-1]],'#416171',1);
      }else if(band===6){
        stroke(ctx,[[-sz,2],[-2,-3],[sz*.35,0],[sz,-4]],'#995378',2);
        poly(ctx,[[-3,-1],[-2,-sz*.89],[1,-sz*1.17],[3,-sz*.5],[2,0]],'#b46e98');stroke(ctx,[[-2,-sz*.8],[1,-sz*1.17]],'#dab2bb');
      }else{
        const rr=sz*.66;lens(ctx,0,0,rr,rr*.54,'#89717a');lens(ctx,0,0,rr*.6,Math.max(1,rr*.27),wet?surf:cut);
        stroke(ctx,[[rr,0],[sz*1.17,-2]],'#afa0a1',2);
      }
      ctx.restore();
    }
  }

  function formation(ctx,p,band,seed,hash){
    const [rock,cut,deep,surf,gleam]=geology[band],{rx,ry}=p,wet=p.kind==='rift';
    const shape=loop(rx,ry,seed,hash),shelf=shape.map(([x,y])=>[x*.88,y*.84+ry*.035]);
    ctx.save();ctx.translate(Math.round(p.x),Math.round(p.y));
    poly(ctx,shape.map(([x,y])=>[x+2,y+3]),shadow[band]);
    poly(ctx,shape,rock);
    // Facetas da borda acompanham a mesma elipse usada pelo sistema de colisão.
    for(let i=0;i<shape.length;i++){
      const next=(i+1)%shape.length;
      poly(ctx,[shape[i],shape[next],shelf[next],shelf[i]],i<12?rock:i%3?cut:base[band]);
    }
    if(wet){
      poly(ctx,shelf,deep);
      const phase=hash(12,65,seed)*Math.PI*2,drift=hash(15,68,seed)>.5?1:-1;
      for(let k=0;k<4;k++){
        const sc=.99-k*.115;
        const tide=shelf.map(([x,y],i)=>{
          const bend=Math.sin(i*.49+phase+k*.64)*(.02+k*.027);
          return [x*(sc+bend)+drift*rx*.045*k,y*(sc-.12+bend)+ry*.06*k];
        });
        const layers=band===3?['#822f31','#ae4131','#d45a33','#e8753a']:[deep,surf,surf,gleam];
        ctx.save();ctx.globalAlpha=(band!==3&&k===3)?.16:1;poly(ctx,tide,layers[k]);ctx.restore();
      }
      if(band===3){
        for(let k=0;k<5;k++){
          const y=(k-2)*ry*.16,dx=(hash(k,78,seed)-.5)*rx*.44;
          const flow=[[-rx*.62+dx,y+ry*.13],[-rx*.29+dx,y+ry*.02],[dx,y+ry*.08],[rx*.15+dx,y],[rx*.4+dx,y-ry*.02],[rx*.52+dx,y-ry*.12]];
          stroke(ctx,flow,k%2?'#f79b47':'#cb4c2c',k%2?1.7:3);
        }
      }
      for(let i=0;i<12;i++){
        const angle=i*Math.PI/6,scale=hash(i,4,seed)*.69,xx=Math.cos(angle)*rx*scale,yy=Math.sin(angle)*ry*scale+ry*.16;
        const len=3+hash(i,5,seed)*rx*.21;
        ctx.save();ctx.globalAlpha=.24+hash(i,27,seed)*.29;
        stroke(ctx,[[xx-len,yy+1],[xx,yy],[xx+len*.52,yy],[xx+len*.7,yy-1]],gleam,1.5);ctx.restore();
      }
      for(let i=13;i<22;i+=3){
        const [x,y]=shelf[i];stroke(ctx,[[x,y],[x+2,y+ry*.10],[x+7,y+ry*.17]],cut,2);
      }
    }else{
      poly(ctx,shelf,cut);
      // Uma crista central e suas placas inclinadas se dividem por planos de fratura.
      // O corpo acompanha o contorno inteiro; os patamares se sobrepõem numa só formação.
      const count=3+Math.floor(hash(5,28,seed)*3),direction=hash(6,28,seed)>.5?1:-1;
      const peakX=(hash(7,28,seed)-.5)*rx*.64,peakY=ry*(hash(8,28,seed)*.26-.37);
      let last=shelf;
      for(let j=0;j<count;j++){
        const sc=1-(j+1)/(count+1),dx=peakX*(1-sc),dy=peakY*(1-sc);
        const ledge=shelf.map(([x,y],i)=>{
          const rag=(hash(i,31+j,seed)-.5)*.21;
          return [dx+x*(sc+rag),dy+y*sc+(direction*x/rx)*ry*.10*(1-sc)];
        });
        for(let i=0;i<shelf.length;i++){
          const next=(i+1)%shelf.length,cos=Math.cos(i/shelf.length*2*Math.PI),sin=Math.sin(i/shelf.length*2*Math.PI);
          const lit=sin<-.16||cos<-.30,shade=lit?(i+j)%4===0?cut:rock:sin>.34?shadow[band]:base[band];
          poly(ctx,[last[i],last[next],ledge[next],ledge[i]],shade);
          if(i%3!==0&&lit)stroke(ctx,[ledge[i],ledge[next]],base[band],1.5);
          else if(i%4===0)stroke(ctx,[last[i],ledge[i]],cut,1.5);
        }
        last=ledge;
      }
      poly(ctx,last,rock);
    }
    habitat(ctx,band,p,seed,hash);
    if(!wet&&(band===0||band===4)&&ready(oreSheet)){
      const width=Math.min(48,rx*.8),height=width*64/66;
      ctx.drawImage(oreSheet,0,0,66,64,-width*.55,-height*.81,width,height);
    }
    const edge=shape[17];stroke(ctx,[edge,shape[18],shape[19]],wet?rock:cut,1.6);
    // Cada margem sustenta depósitos locais. Mantém o contorno de colisão visível.
    for(let j=0;j<8;j++){
      const angle=hash(j,62,seed)*Math.PI*2,xx=Math.cos(angle)*rx*.9,yy=Math.sin(angle)*ry*.9;
      stoneChip(ctx,xx,yy,2+hash(j,63,seed)*4,cut,rock);
    }
    ctx.restore();
  }
  function banks(ctx,contours,band,seed,hash,W){
    if(!contours)return;
    const [rock,cut]=geology[band];
    for(const [side,edge] of [[1,contours.left],[-1,contours.right]]){
      if(!edge?.length)continue;
      const outside=side>0?0:W,last=edge.at(-1),first=edge[0];
      const massif=[[outside,first[1]],...edge,[outside,last[1]]];
      poly(ctx,massif,cut);ctx.save();ctx.clip();
      if(band===0){
        const reach=Math.max(...edge.map(([x])=>Math.abs(x-outside)));
        ctx.globalAlpha=.70;
        for(let col=0;col*96<reach;col++)for(let y=first[1];y<last[1];y+=78)
          unitySprite(ctx,'wall_top',outside+side*(col*96+48),y+78,97,79);
        ctx.globalAlpha=.35;
      }
      for(let i=0;i<edge.length;i++){
        const [x,y]=edge[i];
        const width=Math.abs(outside-x);
        for(let j=0;j<5;j++){
          const xx=x-side*(20+hash(i,j+61,seed)*width),yy=y+hash(i,j+67,seed)*50;
          const rr=6+hash(i,j+71,seed)*20;
          stoneChip(ctx,xx,yy,rr,shadow[band],base[band]);
          stroke(ctx,[[xx-rr*.62,yy+2],[xx,yy+rr*.12],[xx+rr*.54,yy+1]],cut,1.6);
        }
      }
      ctx.restore();
      for(let i=1;i<edge.length;i++){
        const [ax,ay]=edge[i-1],[bx,by]=edge[i],d=4+hash(i,90,seed)*6;
        const face=[[ax,ay],[bx,by],[bx-side*8,by-d],[ax-side*8,ay-d]];
        poly(ctx,face,i%3?rock:base[band]);
        const shelf=12+hash(i,91,seed)*24;
        poly(ctx,[[ax-side*8,ay-d],[bx-side*8,by-d],[bx-side*shelf,by-8],[ax-side*shelf,ay-2]],i%3?base[band]:shadow[band]);
        stroke(ctx,[[ax-side*8,ay-d],[bx-side*8,by-d]],rock);
        const ix=(ax+bx)*.5,iy=(ay+by)*.5;
        stroke(ctx,[[ix-side*(shelf+13),iy+3],[ix-side*shelf,iy],[ix-side*14,iy+2]],shadow[band],2);
      }
    }
  }

  // A linha dos pés coincide com a colisão. Acima dela aparece a frente da
  // rocha, com estratos e fraturas expostos pela escavação.
  function mineContours(mine,seed,hash){
    const rows=mine.rows,c=mine.cell,edges=new Map(),stride=rows[0].length+1;
    const open=(x,y)=>rows[y]?.[x]==='.';
    function add(x,y,u,v){
      const k=y*stride+x;
      if(!edges.has(k))edges.set(k,[]);
      edges.get(k).push(v*stride+u);
    }
    for(let y=0;y<rows.length;y++)for(let x=0;x<rows[y].length;x++){
      if(!open(x,y))continue;
      if(!open(x,y-1))add(x,y,x+1,y);
      if(!open(x+1,y))add(x+1,y,x+1,y+1);
      if(!open(x,y+1))add(x+1,y+1,x,y+1);
      if(!open(x-1,y))add(x,y+1,x,y);
    }
    const outlines=[];
    while(edges.size){
      const start=edges.keys().next().value,points=[];let k=start;
      do{
        const x=k%stride,y=Math.floor(k/stride);
        points.push([c*x+Math.round((hash(x,y,seed)-.5)*3),c*y+Math.round((hash(y+13,x,seed)-.5)*3)]);
        const choices=edges.get(k),next=choices.pop();
        if(!choices.length)edges.delete(k);
        k=next;
      }while(k!==start);
      // Biselar a quina de uma célula transforma os degraus de 16 px em
      // cortes diagonais de pedra. A variação fica dentro de meio tile.
      const line=points.map(([x,y],i)=>{
        const b=points[(i+1)%points.length];
        return [Math.round((x+b[0])/2),Math.round((y+b[1])/2)];
      });
      outlines.push(line);
    }
    return outlines;
  }
  function pathOf(outlines){
    const p=new Path2D();
    for(const ring of outlines){
      p.moveTo(...ring[0]);for(let i=1;i<ring.length;i++)p.lineTo(...ring[i]);
      p.closePath();
    }
    return p;
  }
  function drawRail(ctx,rail,seed,hash,station=false){
    if(rail.length<2)return;
    const samples=[rail[0]],half=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
    // As duas barras compartilham a tangente da curva, inclusive nos cotovelos.
    let start=rail[0];
    for(let i=1;i<rail.length;i++){
      const control=rail[i],end=i+1<rail.length?half(control,rail[i+1]):control;
      const steps=Math.max(2,Math.ceil((Math.hypot(control[0]-start[0],control[1]-start[1])+Math.hypot(end[0]-control[0],end[1]-control[1]))/6));
      for(let j=1;j<=steps;j++){
        const t=j/steps,k=1-t;
        samples.push([k*k*start[0]+2*k*t*control[0]+t*t*end[0],k*k*start[1]+2*k*t*control[1]+t*t*end[1]]);
      }
      start=end;
    }
    // Reserva um desembarque junto a cada escada; os trilhos começam no fim dele.
    if(station){
      for(let end=0;end<2;end++){
        let length=0,cut=0;
        while(cut+2<samples.length&&length<34){
          const a=samples[cut],b=samples[++cut];length+=Math.hypot(a[0]-b[0],a[1]-b[1]);
        }
        samples.splice(0,cut);samples.reverse();
      }
    }
    const rails=[[],[]];let distance=10;
    for(let i=0;i<samples.length;i++){
      const [x,y]=samples[i],a=samples[Math.max(0,i-1)],b=samples[Math.min(i+1,samples.length-1)];
      const dx=b[0]-a[0],dy=(b[1]-a[1])/.75,len=Math.hypot(dx,dy)||1;
      const nx=-dy/len,ny=dx/len*.75;
      if(i)distance+=Math.hypot(x-a[0],y-a[1]);
      const scatter=hash(Math.round(x),Math.round(y),seed);
      unitySprite(ctx,'litter_gravel',x+(scatter-.5)*7,y+4,13+scatter*6,7);
      if(distance>=10||i===samples.length-1){
        distance%=10;
        const span=7.7+scatter,from=[x-nx*span,y-ny*span],to=[x+nx*span,y+ny*span];
        stroke(ctx,[from,to],'#392e26',3.2);
        stroke(ctx,[[from[0],from[1]-.55],[to[0],to[1]-.55]],scatter>.5?'#93785a':'#796147',1.8);
        for(const sign of [-1,1]){
          ctx.fillStyle='#473d33';ctx.fillRect(x+sign*nx*6-.55,y+sign*ny*6-.6,1.2,1.2);
        }
      }
      for(let j=0;j<2;j++)rails[j].push([x+(j?1:-1)*nx*5.2,y+(j?1:-1)*ny*5.2]);
    }
    for(const points of rails){stroke(ctx,points,'#433a30',2.4);stroke(ctx,points,'#b2a589',1);}
  }
  function timberLamp(ctx,x,y,seed,hash){
    const lean=hash(Math.floor(x),Math.floor(y),seed)>.5?1:-1;
    ctx.save();ctx.translate(x,y);ctx.scale(lean,1);
    poly(ctx,[[-4,0],[4,0],[3,-32],[-3,-33]],'#3a302a');
    stroke(ctx,[[-2,-1],[-1,-33]],'#97724c',3);
    stroke(ctx,[[0,-20],[11,-31]],'#6d533b',4);
    stroke(ctx,[[-4,-32],[17,-32]],'#352d28',6);
    stroke(ctx,[[-4,-34],[17,-34]],'#b38b57',2);
    stroke(ctx,[[13,-31],[13,-23]],'#302a25',2);
    poly(ctx,[[8,-22],[12,-25],[16,-25],[19,-22],[17,-13],[10,-13]],'#463a2b');
    ctx.fillStyle='#ffc16b';ctx.fillRect(11,-22,5,7);ctx.fillStyle='#fff2b1';ctx.fillRect(12,-21,2,5);
    ctx.restore();
  }
  function mineGround(ctx,mine,seed,W,H,hash,formations){
    const outlines=mineContours(mine,seed,hash),floor=pathOf(outlines);
    ctx.fillStyle='#171a1d';ctx.fillRect(0,0,W,H);
    // A seção mais profunda da rocha recebe menos luz que a borda escavada.
    // O piso será pintado por cima da metade interna dessas faixas.
    ctx.save();ctx.lineJoin='round';
    for(const [width,ink] of [[146,'#1b1e20'],[103,'#202325'],[69,'#252926'],[42,'#2b2e2a']]){
      ctx.lineWidth=width;ctx.strokeStyle=ink;ctx.stroke(floor);
    }
    ctx.restore();
    // Taludes externos em grandes placas discretas evitam uma moldura preta lisa.
    for(let j=0;j<420;j++){
      const x=hash(j,709,seed)*W,y=hash(j,710,seed)*H;
      const w=13+hash(j,711,seed)*69,h=6+hash(j,712,seed)*24;
      const points=[[x-w,y+2],[x-w*.40,y-h],[x+w*.29,y-h*.86],[x+w,y-h*.40],[x+w*.68,y+h*.32],[x-w*.36,y+h*.4]];
      poly(ctx,points,j%4?'#1b1e20':'#222425');
      if(j%3===0)stroke(ctx,points.slice(0,3),'#2a2b2a',1.2);
    }
    ctx.save();ctx.clip(floor,'evenodd');
    ctx.fillStyle='#746957';ctx.fillRect(0,0,W,H);
    ctx.globalAlpha=.54;
    const side=40;
    for(let y=0,row=0;y<H;y+=side,row++)for(let x=0,col=0;x<W;x+=side,col++){
      ctx.save();ctx.translate(x+(col%2)*side,y+(row%2)*side);
      ctx.scale(col%2?-1:1,row%2?-1:1);
      unitySprite(ctx,'floor_a',side/2,side,side+.4,side+.4);
      ctx.restore();
    }
    ctx.globalAlpha=1;
    // Faixas de desgaste e fragmentos pequenos só na borda da escavação.
    ctx.strokeStyle='#312f2d42';ctx.lineWidth=26;ctx.stroke(floor);
    ctx.strokeStyle='#342f2b59';ctx.lineWidth=9;ctx.stroke(floor);
    for(const ring of outlines)for(let i=0;i<ring.length;i+=4){
      const [x,y]=ring[i],u=hash(i+Math.round(x),Math.round(y),seed);
      if(u<.5)continue;
      unitySprite(ctx,u<.76?'litter_gravel':'litter_pebbles',x+6,y+7,10+u*12,7+u*7);
    }
    drawRail(ctx,mine.rail||[],seed,hash,true);
    if(mine.siding)drawRail(ctx,mine.siding,seed,hash);
    for(const [i,p] of (formations||[]).entries())formation(ctx,p,0,seed+53*i+(p.variant||0),hash);
    ctx.restore();
    // A capa de rocha se eleva 16–34 px na direção oposta ao observador.
    // Paredes ao sul da galeria têm só o lábio de corte, preservando os pés do ator.
    const faces=new Path2D();
    for(const ring of outlines){
      const crowns=ring.map(([x,y])=>{
        const h=25+5*Math.sin(x/69+y/83)+3*Math.cos(x/54-y/41);
        return [Math.round(x-3),Math.round(y-h)];
      });
      for(let i=0;i<ring.length;i++){
        const k=(i+1)%ring.length,a=ring[i],b=ring[k],dx=b[0]-a[0],dy=b[1]-a[1];
        if(dx<-.40*Math.abs(dy)){
          const ledge=hash(Math.round(a[0]),Math.round(a[1]),seed);
          const mid=[(a[0]+b[0])*.5,(a[1]+b[1])*.5];
          poly(ctx,[a,b,[b[0],b[1]+3],[mid[0]-1,mid[1]+4+ledge*5],[a[0],a[1]+3]],'#44443b');
          stroke(ctx,[a,mid,b],ledge>.5?'#65604f':'#504e42',1);
          if(ledge>.46)stoneChip(ctx,mid[0]+2,mid[1]-1,1+ledge*1.7,'#4b473b','#88806c');
          continue;
        }
        const A=crowns[i],B=crowns[k],u=hash(i+Math.round(a[0]),Math.round(a[1]),seed);
        const face=[A,B,b,a];
        faces.moveTo(...A);faces.lineTo(...B);faces.lineTo(...b);faces.lineTo(...a);faces.closePath();
        poly(ctx,face,dx<Math.abs(dy)*.3?'#3e3e38':'#514d41');
        const point=(p,q,t)=>[Math.round(p[0]+(q[0]-p[0])*t),Math.round(p[1]+(q[1]-p[1])*t)];
        const seam=.32+.17*Math.sin(a[0]/51+a[1]/37),other=.32+.17*Math.sin(b[0]/51+b[1]/37);
        const p=point(A,a,seam),q=point(B,b,other),r=point(A,a,.80),s=point(B,b,.79);
        poly(ctx,[p,q,s,r],u>.55?'#585347':'#504c42');
        stroke(ctx,[p,q],'#343532',2.6);
        if(u>.63)stroke(ctx,[point(A,B,.46),point(p,q,.59),point(r,s,.38)],'#383833',1.8);
        stroke(ctx,[A,B],u>.55?'#77715d':'#646252',2);
        stroke(ctx,[a,b],'#302f2b',2);
        // O ombro da massa rochosa clareia perto do corte e some na pedra profunda.
        const capA=[A[0]-3,A[1]-6],capB=[B[0]-3,B[1]-6];
        poly(ctx,[capA,capB,B,A],u>.65?'#444740':'#3d403b');
        if(dx>3){
          const shoulder=(pt)=>7+4*Math.sin(pt[0]/36+pt[1]/56)+4*Math.cos(pt[0]/17);
          const highA=[A[0]-4,Math.round(A[1]-shoulder(A))],highB=[B[0]-4,Math.round(B[1]-shoulder(B))];
          poly(ctx,[highA,highB,B,A],u>.63?'#363b36':'#333833');
          if(u>.48)stroke(ctx,[highA,highB],'#44483f',1.3);
          if(u>.79)stroke(ctx,[highA,[A[0]-2,A[1]-4],[A[0]+2,A[1]-1]],'#282c29',1.6);
        }
      }
    }
    // O mesmo veio atravessa várias quinas do contorno. A face herda a textura
    // calcária do kit em vez de repetir uma junta em cada célula da colisão.
    ctx.save();ctx.clip(faces);ctx.globalAlpha=.45;
    for(let y=0;y<H;y+=29)for(let x=0;x<W;x+=49){
      unitySprite(ctx,'wall_face',x+25,y+30,50,30);
    }
    ctx.restore();
    for(const [x,y] of mine.lamps||[]){
      light(ctx,x,y-14,95,'#f2b55c',.30);
      light(ctx,x+4,y-22,29,'#ffc976',.23);
      timberLamp(ctx,x,y,seed,hash);
    }
  }

  // As juntas e nervuras nascem das câmaras do snapshot. A máscara também corta
  // as marcas na borda do piso, inclusive nos istmos e nos vazios entre galerias.
  function deepFloorMarks(ctx,mine,band,seed,hash){
    const [cx,cy]=mine.overlook;
    const rooms=mine.chambers,ink=accent[band];
    if(mine.theme==='core'){
      for(const [i,[x,y]] of rooms.entries()){
        const dx=cx-x,dy=cy-y,len=Math.hypot(dx,dy);
        if(len<50)continue;
        const nx=-dy/len,ny=dx/len;
        const vein=[[x,y]];
        for(let j=1;j<14;j++){
          const t=j/14,w=(hash(i,j+164,seed)-.5)*26;
          vein.push([x+dx*t+nx*w,y+dy*t+ny*w]);
        }
        vein.push([cx,cy]);
        stroke(ctx,vein,'#3b283d',7);stroke(ctx,vein,'#865676',3);
        for(let j=2;j<12;j+=3){
          const [a,b]=vein[j],side=j%2?1:-1;
          stroke(ctx,[[a,b],[a+side*nx*12,b+side*ny*12],[a+side*nx*22+dx*.014,b+side*ny*22+dy*.014]],'#ab6c90',1.7);
        }
      }
    }
    for(const [i,[x,y]] of rooms.entries()){
      ctx.save();ctx.translate(x,y);
      const main=x===cx&&y===cy;
      if(mine.theme==='ruins'||mine.theme==='archive'){
        const archive=mine.theme==='archive',r=main?69:23+14*hash(i,913,seed);
        ctx.scale(1,.62);
        if(archive&&(main||i%5===2)){
          for(const radius of [r-3,r+3]){
            ctx.beginPath();ctx.arc(0,0,radius,0,2*Math.PI);ctx.strokeStyle='#96815a';ctx.lineWidth=1.6;ctx.stroke();
          }
          for(let k=0;k<8;k++){
            ctx.rotate(Math.PI/4);stroke(ctx,[[r-5,0],[r+5,0]],'#baa679',2);
          }
          if(main){
            const stars=[[-r+15,-12],[-22,-r+6],[14,-17],[42,-24],[29,11],[7,24],[21,r-10]];
            stroke(ctx,stars,'#8c825d',1.5);
            for(const [sx,sy] of stars)poly(ctx,[[sx-3,sy],[sx,sy-3],[sx+3,sy],[sx,sy+3]],'#c3ae78');
          }
        }else if(!archive&&(main||i%3===1)){
          const quadrant=[[0,-r],[9,-13],[r,0],[9,11],[0,r],[-9,11],[-r,0],[-9,-13],[0,-r]];
          stroke(ctx,quadrant,'#a2976bb3',3);
          for(let k=0;k<4;k++){ctx.rotate(Math.PI/2);poly(ctx,[[0,-r+6],[4,-14],[0,-7],[-4,-14]],'#a397665e');}
        }
      }else if(mine.theme==='gate'&&(main||i%2===1)){
        // Os encaixes das antigas grades atravessam o piso da antecâmara.
        for(const dy of [-17,-12,14]){
          stroke(ctx,[[-48,dy],[48,dy]],'#2c2632',3);
          stroke(ctx,[[-48,dy+2],[48,dy+2]],'#917770',1);
        }
        for(const dx of [-46,-30,30,46]){ctx.fillStyle='#a08c77';ctx.fillRect(dx,-18,3,3);}
      }else if(mine.theme==='abyss'&&i%3===0){
        // Fóssil embutido no xisto, disposto em segmentos ao longo da fratura.
        ctx.rotate((hash(i,974,seed)-.5)*1.8);
        for(let k=0;k<6;k++){
          const dx=5*k-15,dy=Math.sin(k*.48)*3,span=9-k*.75;
          stroke(ctx,[[dx-span*.34,dy-span],[dx-2,dy-3],[dx,dy],[dx+2,dy+3],[dx-span*.29,dy+span]],'#82939a85',2);
          ctx.fillStyle='#a7aca390';ctx.fillRect(dx,dy-1,3,2);
        }
      }else if(mine.theme==='fire'){
        for(let k=0;k<3;k++){
          const a=hash(i,k+169,seed)*6.28,dx=Math.cos(a),dy=Math.sin(a)*.65;
          const crack=[[dx*8,dy*8],[dx*20-4,dy*20+3],[dx*26+2,dy*26],[dx*39,dy*39+3]];
          stroke(ctx,crack,'#39282b',3.5);stroke(ctx,crack.slice(1,3),'#a2664b',1.3);
        }
      }
      ctx.restore();
    }
    light(ctx,cx,cy,125,ink,.12);
  }

  function deepGround(ctx,mine,band,seed,W,H,hash){
    const rings=mineContours(mine,seed,hash),floor=pathOf(rings),[rock,cut,depth,surface,gleam]=geology[band];
    const fire=mine.theme==='fire',abyss=mine.theme==='abyss',library=mine.theme==='archive';
    const masonry=library||mine.theme==='ruins'||mine.theme==='gate';
    ctx.fillStyle=abyss?depth:shadow[band];ctx.fillRect(0,0,W,H);
    ctx.save();ctx.lineJoin='round';
    for(const [width,ink,alpha] of [[112,cut,.18],[80,cut,.28],[52,rock,.21],[28,rock,.34]]){
      ctx.strokeStyle=ink;ctx.globalAlpha=alpha;ctx.lineWidth=width;ctx.stroke(floor);
    }
    ctx.restore();
    if(abyss){
      // A espessura do patamar projeta-se para dentro do desfiladeiro.
      for(const ring of rings)for(let i=0;i<ring.length;i++){
        const a=ring[i],b=ring[(i+1)%ring.length];if(b[0]>=a[0]-2)continue;
        const toe=([x,y])=>[x-7,y+36+10*Math.sin(x*.047+y*.008)];
        poly(ctx,[a,b,toe(b),toe(a)],'#253342');
        poly(ctx,[a,b,toe(b)],'#344451');
        stroke(ctx,[toe(a),toe(b)],'#192634',3);
      }
    }
    // Os lagos de lava ocupam os bolsões fechados entre os dois braços de basalto.
    if(fire){
      for(const ring of rings){
        let area=0;for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length];area+=a[0]*b[1]-a[1]*b[0];}
        if(area>=0)continue;
        const pool=pathOf([ring]);
        ctx.save();ctx.clip(pool);ctx.fillStyle='#ad4c34';ctx.fill(pool);
        const xs=ring.map(p=>p[0]),ys=ring.map(p=>p[1]),minX=Math.min(...xs),maxX=Math.max(...xs);
        const minY=Math.min(...ys),maxY=Math.max(...ys);
        for(let y=minY-20;y<maxY+25;y+=16)for(let x=minX-25;x<maxX+25;x+=32){
          const u=hash(Math.floor(x),Math.floor(y),seed),xx=x+u*24,yy=y+hash(Math.floor(y),Math.floor(x),seed)*13;
          const radius=9+14*u;
          const plate=loop(radius,3+u*5,seed+Math.round(x*y),hash)
            .map(([px,py])=>[xx+px,yy+py-px*.23]);
          poly(ctx,plate,u>.44?'#7a3931':'#91402d');
          stroke(ctx,plate.slice(10,18),u>.65?'#f6a553':'#dd7140',1.8);
        }
        ctx.lineWidth=19;ctx.strokeStyle='#65332f';ctx.stroke(pool);
        ctx.lineWidth=7;ctx.strokeStyle='#4c3030';ctx.stroke(pool);
        ctx.restore();
      }
    }
    ctx.save();ctx.lineJoin='round';ctx.lineWidth=abyss?17:13;ctx.strokeStyle=cut;ctx.stroke(floor);
    ctx.clip(floor,'evenodd');ctx.fillStyle=base[band];ctx.fillRect(0,0,W,H);
    const tile=154;
    for(let y=0;y<H;y+=tile)for(let x=0;x<W;x+=tile){
      ctx.drawImage(terrain,0,band*192,192,192,x,y,tile+1,tile+1);
    }
    deepFloorMarks(ctx,mine,band,seed,hash);
    ctx.lineWidth=15;ctx.strokeStyle=shadow[band]+'7a';ctx.stroke(floor);ctx.restore();
    // A base física da parede é o contorno real. Juntas, estantes e correntes
    // ocupam sua face vertical e deixam livre o piso onde o jogador anda.
    for(const ring of rings){
      let chainAnchor=null;
      for(let i=0;i<ring.length;i++){
        const a=ring[i],b=ring[(i+1)%ring.length],dx=b[0]-a[0];
        const [x,y]=a,variance=hash(Math.round(x),Math.round(y),seed);
        if(dx<=2){
          chainAnchor=null;stroke(ctx,[a,b],abyss?'#768895':rock,2.3);continue;
        }
        const height=([u,v])=>library?37:masonry?28:28+6*Math.sin(u*.033+v*.012);
        const A=[x-2,y-height(a)],B=[b[0]-2,b[1]-height(b)];
        poly(ctx,[A,B,b,a],cut);
        const joint=t=>[[A[0]+2*t,A[1]+height(a)*t],[B[0]+2*t,B[1]+height(b)*t]];
        if(masonry){
          stroke(ctx,joint(.48),shadow[band],2);stroke(ctx,[A,B],rock,4);
          if(i%2===0)stroke(ctx,[A,[x-1,y-height(a)*.52]],shadow[band],2);
          if(library&&dx>7){
            for(let j=2;j<dx-1;j+=3){
              const h=5+hash(i,j,seed)*5,baseY=y-height(a)*.54+(b[1]-y)*j/dx;
              ctx.fillStyle=['#8c7556','#687d77','#825e59'][Math.floor(hash(j+47,i,seed)*3)];
              ctx.fillRect(x+j-1,baseY-h,2,h);
            }
            stroke(ctx,joint(.51),'#a38b62',2);
          }
          if(mine.theme==='gate'){
            const pin=[x,y-height(a)*.72];
            if(chainAnchor&&x-chainAnchor[0]>36){
              const [u,v]=chainAnchor,chain=[chainAnchor,[(x+u)/2,(v+pin[1])/2+11],pin];
              stroke(ctx,chain,'#28222b',4);
              ctx.setLineDash([3,3]);stroke(ctx,chain,'#b29b87',2);ctx.setLineDash([]);
              chainAnchor=pin;
            }else if(!chainAnchor)chainAnchor=pin;
          }
        }else{
          const mid=joint(.5);
          poly(ctx,[A,B,mid[1],a],variance>.52?rock:cut);
          stroke(ctx,[A,B],rock,2.4);stroke(ctx,mid,shadow[band],1.6);
          if(fire&&variance>.71){
            stroke(ctx,[[x+3,A[1]+3],[x+6,y-14],[x+2,y-8],[x+5,y-2]],'#eb8654',1.8);
          }else if(mine.theme==='core'&&variance>.77){
            poly(ctx,[[x-4,y-1],[x-6,y-14],[x-2,y-22],[x+2,y-10],[x+2,y-1]],surface,gleam);
          }else if(abyss&&variance>.75){
            poly(ctx,[A,[x+7,A[1]+3],[x+3,y-5]],'#778493');
          }
        }
        stroke(ctx,[a,b],shadow[band],1.8);
      }
    }
  }

  function encounterFloor(ctx,mine,band,W,H,seed,hash){
    const encounter=mine.encounter;
    if(!encounter)return;
    const [rock,cut,,,gleam]=geology[band];
    const dens=encounter.zones.filter(z=>z.role==='lair');
    ctx.save();
    ctx.clip(pathOf(mineContours(mine,seed,hash)),'evenodd');
    for(const d of encounter.details){
      const x=Math.round(d.x*W),y=Math.round(d.y*H),scale=.58+d.size*.65;
      ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
      const v=Math.floor(d.variant*65535);
      if(d.kind!=='tracks'&&v%2)ctx.scale(-1,1);
      if(d.kind==='rubble'){
        unitySprite(ctx,'litter_gravel',0,5,24,9);
        for(let i=0;i<3;i++){
          const dx=hash(i,v+118,seed)*15-7,dy=hash(i,v+125,seed)*5-2;
          stoneChip(ctx,dx,dy,(3-i*.75)*1.65,cut,rock);
        }
      }else if(d.kind==='growth'){
        if(band===0||band===1||band===4){
          unitySprite(ctx,'litter_moss',0,3,32,13);
          unitySprite(ctx,'litter_mushrooms_small',4,-1,16,10);
        }else{
          // No gelo, na rocha vulcânica e no núcleo crescem crostas minerais.
          stroke(ctx,[[-9,2],[-3,0],[0,1],[4,-1],[8,-1]],cut,4);
          for(let i=0;i<3;i++){
            const u=i*4-5,dy=3+hash(i,v,seed)*6;
            poly(ctx,[[u,1],[u-2,-2],[u-1,-dy],[u+2,-dy+2],[u+2,-2]],rock);
            stroke(ctx,[[u-1,-dy],[u+1,-dy+2],[u+1,-2]],gleam,1);
          }
        }
      }else if(d.kind==='tracks'){
        // Orienta a passada em direção à toca que deixou o rastro no solo.
        const nearest=dens.reduce((a,b)=>!a||Math.hypot(b.x*W-x,b.y*H-y)<Math.hypot(a.x*W-x,a.y*H-y)?b:a,null);
        if(nearest)ctx.rotate(Math.atan2(nearest.y*H-y,nearest.x*W-x));
        ctx.globalAlpha=.71;
        for(const [u,h] of [[-5,-2],[3,2]]){
          lens(ctx,u,h,3,1.7,shadow[band]);
          stroke(ctx,[[u+2,h-1],[u+4,h-2]],shadow[band]);stroke(ctx,[[u+2,h],[u+5,h]],shadow[band]);
        }
      }
      ctx.restore();
    }
    ctx.restore();
  }
  function dangerPlate(g,p,time){
    const ink='#241b24',tone={spikes:'#ffd184',stakes:'#ee9057',blast:'#ff5635',acid:'#b4ee4b',stone:'#79e9ed'}[p.kind];
    const active=p.active,alert=p.warning;
    const flash=alert?Math.min(1,p.fraction):active?1:0;
    // A antecipação aquece o pavio, sacode a pedra ou expele gotas.
    if(alert){
      g.translate(Math.round(Math.sin(time*37)*flash*2),-Math.round(3*flash));
      for(let i=0;i<12;i++){
        const t=(time*2+i*.37)%1;
        const x=Math.round((i%2?-1:1)*(5+flash*17)*t);
        const y=Math.round(-t*(9+i%4*5)-(p.kind==='blast'?12:0));
        g.fillStyle=i%3?tone:'#fff3c0';g.fillRect(x,y,2+i%2,3);
      }
    }
    lens(g,0,3,16,8,ink);
    if(p.kind==='stone'){
      if(flash>.6){
        const lift=Math.min(1,(flash-.6)*3);
        for(const side of [-1,1]){
          g.save();g.scale(side,1);g.translate(8+10*lift,5-6*lift);
          poly(g,[[-4,2],[0,-6],[7,-8],[11,-2],[10,7],[2,8]],'#45445a',ink);
          poly(g,[[0,-6],[7,-8],[11,-2],[4,0]],'#9693a4');
          g.fillStyle=tone;g.fillRect(3,2,4,2);
          g.restore();
        }
        g.translate(0,-7*lift);
      }
      poly(g,[[-14,3],[-11,-10],[-4,-16],[8,-14],[14,-5],[12,4],[1,8]],'#5e6171',ink);
      poly(g,[[-11,-10],[-4,-16],[8,-14],[3,-9],[-5,-6]],'#9ca2ad');
      stroke(g,[[4,-14],[0,-8],[4,-5],[1,3]],alert?tone:'#3d3841',2);
      if(alert||active)for(const i of [-8,5])lens(g,i,-4,3,p.fraction>.7?2:.8,'#fffdd0');
    }else if(p.kind==='acid'){
      if(active){
        // Poça de borda irregular. As bolhas sobem no ritmo dos pulsos de ácido.
        const phase=p.progress??.2;
        for(let j=-16;j<=16;j++){
          const x=j*2.5,wave=Math.sin(j*.66+time*5);
          const reach=Math.sqrt(1-j*j/289);
          const top=Math.round(reach*(25+4*wave+3*Math.cos(j)));
          const base=Math.round(reach*(24+4*Math.cos(j*.87+time*5)));
          g.fillStyle='#304722';g.fillRect(x,-top,3,top+base+3);
          g.fillStyle='#80ad33';g.fillRect(x,-top,3,top+base);
          g.fillStyle='#507922';g.fillRect(x,-top+3,3,Math.max(1,top+base-7));
          if(j%3) {g.fillStyle='#b3e333';g.fillRect(x,base-3,3,2)}
        }
        for(let j=0;j<15;j++){
          const v=(phase+j*.373)%1,x=Math.round(33*Math.sin(j*2.43)),y=Math.round(15*Math.cos(j*1.37)-19*v);
          const r=1+Math.round(2*Math.sin(v*Math.PI));
          g.fillStyle='#a7d823';g.fillRect(x-r,y-r,2*r+1,2*r+1);
          g.fillStyle='#efffa7';g.fillRect(x-r,y-r,2,2);
        }
      }else{
        lens(g,0,0,12,6,'#548728');
        for(let i=0;i<4;i++){
          const x=8*Math.sin(i*12),y=2*Math.cos(i*5)-3*Math.sin(time*4+i*2.6);
          lens(g,x,y-3,3,3,'#98d544');lens(g,x-1,y-4,1,1,'#f7ffac');
        }
      }
    }else if(p.kind==='blast'&&active){
      globalThis.BrasasVaalara.sprite(g,0,0,p.progress??.24,p.rx);
    }else if(p.kind==='blast'){
      for(const x of [-9,-2,5]){
        g.fillStyle='#9e3332';g.fillRect(x,-10,6,15);
        g.fillStyle='#ff8961';g.fillRect(x,-10,2,13);
      }
      g.fillStyle='#48333a';g.fillRect(-11,-4,23,4);
      stroke(g,[[0,-10],[2,-16],[7,-17]],'#ffd889',2);
      if(alert)for(let i=0;i<12;i++){
        const r=7+Math.sin(time*15+i)*3;
        g.fillStyle=i%2?tone:'#ffea95';g.fillRect(6+r*Math.cos(i*2),-16+r*Math.sin(i*2),3,3);
      }
    }else{
      const length=p.kind==='stakes'&&(alert||active)?6:1;
      for(let i=-length;i<=length;i++){
        const x=i*9,y=i%2*2,h=active?6+Math.round(24*Math.min(1,(1-(p.progress??.2))*1.8)):alert?5+7*flash:6;
        poly(g,[[x-5,y+3],[x,y-h],[x+5,y+3]],p.kind==='stakes'?'#b56738':'#8e93a4',ink);
        stroke(g,[[x-3,y],[x,y-h]],tone,2);
      }
    }
  }
  function trapMechanism(ctx,trap,band,W,H,time){
    if(!trap)return;
    const active=trap.armed,pulse=(1+Math.sin(time*2.2))*.5;
    const [rock,cut,,,gleam]=geology[band],shadowInk=shadow[band];
    ctx.save();ctx.translate(Math.round(trap.x*W),Math.round(trap.y*H));
    const scale=globalThis.PisoCaverna.escala;
    ctx.scale(1/scale,1/scale);
    if(active&&trap.revealed)pulseLight(ctx,0,0,34,accent[band],.17+pulse*.08);
    if(trap.kind&&(active||trap.warning||trap.active)){
      dangerPlate(ctx,trap,time);ctx.restore();return;
    }
    lens(ctx,0,2,16,9,shadowInk);
    if([0,4,7,8].includes(band)){
      // Laje do tamanho da área de gatilho; o fio tenso relaxa após disparar.
      poly(ctx,[[-14,-3],[-4,-9],[10,-6],[15,1],[6,7],[-9,6]],cut,shadowInk);
      poly(ctx,[[-12,-4],[-4,-8],[9,-5],[12,0],[4,4],[-8,4]],active?rock:cut);
      stroke(ctx,[[-10,-4],[-4,-7],[8,-5]],active?'#bf996a':'#796d60',1.6);
      for(const u of [-7,6]){ctx.fillStyle='#ad997c';ctx.fillRect(u,-1,2,2);}
      stroke(ctx,active?[[-17,6],[14,-5]]:[[-17,6],[-8,8],[-3,4]],'#342c28',3);
      stroke(ctx,active?[[-17,5],[14,-6]]:[[-17,5],[-8,7],[-3,3]],active?'#c0956d':'#746859',1);
    }else{
      const pod=band===1||band===6;
      for(const [u,h,r] of [[-6,-2,7],[5,-4,5],[0,3,5]]){
        if(pod){
          lens(ctx,u,h,r,r*.77,cut);lens(ctx,u-1,h-2,r*.68,r*.5,active?rock:cut);
          stroke(ctx,[[u-3,h],[u,h-2],[u+2,h+1]],active?gleam:shadowInk,1.5);
        }else{
          const corners=[[u-r,h+1],[u-2,h-4],[u+r,h-2],[u+3,h+2]];
          poly(ctx,corners,active?rock:cut,shadowInk);stroke(ctx,corners.slice(0,2),active?gleam:cut,1.4);
        }
      }
      if(active){
        ctx.globalAlpha=.4+pulse*.45;
        stroke(ctx,[[-12,4],[-5,2],[0,-2],[4,0],[11,-5]],accent[band],1.6);
      }
    }
    ctx.restore();
  }
  function trapBurst(ctx,band,x,y,age){
    const duration=[520,850,630,690,550,620,840,600,700][band];
    if(!duration||age<0||age>=duration)return;
    const t=age/duration,kick=Math.sin(Math.min(1,t/.30)*Math.PI/2),fade=Math.min(1,(1-t)*3);
    const colors=['#dbb58a','#b6d092','#b9f3ff','#ffd279','#ffe8af','#c5a9eb','#ea99ce','#d5b18b','#b4dae7'];
    const ink=colors[band];
    ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.globalAlpha*=fade;
    if(band===0||band===2||band===5){
      // A laje ejeta dentes, o gelo forma lanças e a obsidiana estilhaça para os lados.
      const rise=kick*(1-Math.max(0,(t-.47)/.53));
      for(let i=-2;i<=2;i++){
        const px=i*5,lean=i*(band===5?6:band===2?3:1)*rise;
        const h=(band===0?12:20)-Math.abs(i)*2;
        poly(ctx,[[px-2,2],[px+lean,2-h*rise],[px+3,3]],ink,shadow[band]);
      }
    }else if(band===1||band===6){
      for(let i=0;i<12;i++){
        const a=i*2.4,r=(5+i%4*2)*(1+t);
        const u=Math.cos(a)*r,v=Math.sin(a)*r*.4-t*(11+i%5*3);
        lens(ctx,u,v,1.3+(1-t)*2,1.5+(1-t)*2,i%3?ink:accent[band]);
      }
      if(band===6)for(const side of [-1,1])stroke(ctx,[[0,1],[side*7,-6*kick],[side*(12+4*t),-3-6*(1-t)]],ink,2);
    }else if(band===3){
      for(let i=-2;i<=2;i++){
        const h=(23-Math.abs(i)*5)*Math.sin(Math.PI*t),u=i*4;
        poly(ctx,[[u-4,1],[u-2,-h*.55],[u+Math.sin(t*8+i)*3,-h],[u+4,1]],i%2?ink:'#fa8642');
      }
    }else if(band===7){
      for(const side of [-1,1])for(let i=0;i<5;i++){
        const u=side*(3+i*3),v=-Math.sin(i*Math.PI/5)*13*Math.sin(Math.PI*t);
        stroke(ctx,[[u-2,v],[u,v-2],[u+2,v],[u,v+2],[u-2,v]],ink,1.4);
      }
    }else{
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4+(band===8?t*.6:0),r=4+kick*13+t*5;
        const u=Math.cos(a)*r,v=Math.sin(a)*r*.55;
        stroke(ctx,[[u*.7,v*.7],[u,v],[u+Math.sin(a)*2,v-Math.cos(a)*2]],ink,2);
        if(band===8)ctx.fillRect(u,v-t*(6+i%3*3),2,2);
      }
    }
    ctx.restore();
  }

  // Três pisos estáticos (atual e vizinhos). O desenho animado fica fora do cache.
  const floors=[],jobs=new Map();
  let worker,serial=0,disabled=false;
  function cached({plan,seed,band,w,h,kitReady}){
    return floors.find(b=>b.plan===plan&&b.seed===seed&&b.band===band&&b.w===w&&b.h===h&&b.kitReady===kitReady);
  }
  function keep(b){
    if(floors.length===3)floors.shift().image.close?.();
    floors.push(b);
    return b;
  }
  function stopWorker(){
    worker?.terminate();worker=null;disabled=true;jobs.clear();
  }
  // Uma margem de 96 px permite acompanhar a câmera sem redesenhar a luz.
  function buildHalo({w,h,scale,cx,cy}){
    const image=globalThis.texturasPiso?new OffscreenCanvas(w+192,h+192):document.createElement('canvas');
    image.width=w+192;image.height=h+192;
    const g=image.getContext('2d',{willReadFrequently:true});
    const glow=g.createRadialGradient(cx+96,cy+96,55*scale,cx+96,cy+96,Math.max(w*.66,410*scale));
    glow.addColorStop(0,'#12101d00');glow.addColorStop(.53,'#14122420');glow.addColorStop(1,'#101024ae');
    g.fillStyle=glow;g.fillRect(0,0,image.width,image.height);
    return image;
  }
  function prepareHalo(view,receive){
    if(!worker||disabled)return;
    jobs.set(++serial,{receive});
    try{worker.postMessage({id:serial,view});}catch{jobs.delete(serial);}
  }
  function prepare(s,depth,w,h){
    if(disabled||typeof Worker==='undefined'||typeof OffscreenCanvas==='undefined'||location.protocol==='file:')return;
    if(!worker){
      try{worker=new Worker('piso-visual-worker.js?mina=3');}catch{stopWorker();return;}
      worker.onerror=stopWorker;
      worker.onmessage=({data:{id,image,floor,error}})=>{
        const task=jobs.get(id);jobs.delete(id);
        if(task?.receive){if(image)task.receive(image);return;}
        if(error){console.warn('Piso da caverna',error);stopWorker();return;}
        if(!task){image.close();return;}
        const {job,owner,run,world,depth}=task;
        if(floor){
          if(floor.depth!==depth||!Aventura.acceptPreview(owner,world,run,floor)){image.close();return;}
          job.seed=floor.layout;job.plan=floor.terrain;
        }
        if(cached(job)){image.close();return;}
        const actors=floor||owner.visited[run+'-'+depth];
        for(const type of new Set(actors?.enemies.map(e=>e.type))){
          globalThis.LotesIso?.load(type)?.decode?.().catch(()=>{});
        }
        keep({...job,image});
      };
    }
    const a=s.adv,{world,run}=a;
    const floor=a.visited[run+'-'+depth];
    if((floor&&!floor.terrain?.mine)||(!floor&&depth===101))return;
    const job={seed:floor?.layout,band:floor?.biomeBand??bandFor(depth),w,h,plan:floor?.terrain,kitReady:3};
    if(cached(job)||[...jobs.values()].some(b=>b.owner===a&&b.run===run&&b.depth===depth&&b.world===world))return;
    jobs.set(++serial,{owner:a,world,run,depth,job});
    try{worker.postMessage({...job,id:serial,world,run,depth});}catch{stopWorker();}
  }
  // Relevos na face norte das galerias. Cada motivo usa 2 px de mundo por ponto.
  // A leitura da malha é local à criação do fundo, inclusive no worker.
  const wing=[
    '        +++++',
    '      ++ooooo++',
    '    ++oo-oooooo++',
    '   +oo---o--oo-ooo++',
    '  +oo---+o---oo---oo++',
    ' +oo---+o-----oo-----oo++',
    ' oo---+o------oo-----+oooo',
    '+o---+o--ooo---oo--oo-----',
    'o--ooo-oo---oo-oooo----',
    'ooo-oo--------ooo',
    'o---o----------o'
  ],ribs=[
    '      +++  +++  +++',
    '  +++ ooo++ooo++ooo +++',
    '++oooo---oo---oo---oooo++',
    'oo--+o--+o---+o--+o---ooo',
    '-- +o- +o-  +o-  oo-  ---',
    '   oo- oo-  oo-  oo-',
    '   +o- +o-  +o-   oo-',
    '    oo- oo-  oo-   o-',
    '     o-  oo-  oo-',
    '          o-   o-'
  ],arch=[
    '     +++++     +++++',
    '   ++ooooo-   -ooooo++',
    '  +oo------   ------oo+',
    ' +oo--      +      --oo+',
    ' oo--      +oo      --oo',
    '+oo-      +ooo-      -oo+',
    'oo--      +ooo-      --oo',
    'oo-        oo-        -oo',
    '---    +++  -  +++    ---',
    '+++   --ooooooooo--   +++',
    'oo-      -------      -oo'
  ];
  const reliefs=[ribs,ribs,wing,wing,arch,ribs,wing,wing,arch];
  const reliefColors=['#c4ae84','#b0c47d','#9bd3ef','#d89261','#80c1af','#8a929a','#a883b2','#c28d68','#9fcabc'];
  function frieze(ctx,mine,band){
    const {rows,cell,lake}=mine,pattern=reliefs[band];
    if(!rows||cell!==16||!pattern)return;
    const [,,shade,,edge]=geology[band];
    const paint={'-':shade,'o':reliefColors[band],'+':edge};
    ctx.save();ctx.globalAlpha=band===2?.62:.78;
    const chosen=[];
    for(let j=2;j<rows.length;j++){
      for(let i=0;i<=rows[j].length-4;i++){
        if(!rows[j].startsWith('....',i))continue;
        if(rows[j-1].slice(i,i+4).includes('.')||rows[j-2].slice(i,i+4).includes('.'))continue;
        // O lago preenche parte da máscara fechada. Inclui a saliência
        // máxima do contorno de gelo e a meia largura da gravação.
        if(lake&&Math.abs(i*16+32-lake.x)<lake.rx*1.18+28&&Math.abs(j*16-16-lake.y)<lake.ry*1.18+12)continue;
        if(chosen.some(([u,v])=>j-v<12&&Math.abs(i-u)<20))continue;
        const x=i*cell+6,y=j*cell-26;
        ctx.fillStyle=shade;
        for(let v=0;v<pattern.length;v++){
          const line=pattern[v],start=line.search(/\S/);
          ctx.fillRect(x+start*2-1,y+v*2-1,(line.length-start)*2+2,4);
        }
        for(let v=0;v<pattern.length;v++){
          const line=pattern[v];
          for(let u=0;u<line.length;){
            const key=line[u],left=u++;
            while(line[u]===key)u++;
            if(paint[key]){ctx.fillStyle=paint[key];ctx.fillRect(x+left*2,y+v*2,(u-left)*2,2);}
          }
        }
        if(band===1){
          for(const u of [4,8,36,44]){
            ctx.fillStyle='#47644a';ctx.fillRect(x+u,y+2,4,5+u%7);
            ctx.fillStyle='#94bc65';ctx.fillRect(x+u,y,6,3);
          }
        }else if(band===2){
          // Uma veia de gelo atravessa o fóssil.
          ctx.fillStyle='#caf6ff91';
          for(let k=0;k<8;k++)ctx.fillRect(x+35-k*2,y+2*k,3,2);
        }else if(band===3||band===6){
          ctx.fillStyle=band===3?'#ff983e':'#ba5995';
          for(let k=0;k<5;k++)ctx.fillRect(x+26+(k%3)*2,y+7+k*3,2,3);
        }
        chosen.push([i,j]);i+=19;
      }
    }
    ctx.restore();
  }
  // Acompanhar a tangente do ramal de cada ponta. Os dormentes, lajes ou
  // raízes começam na soleira e se dissolvem no próprio caminho da planta.
  function landings(ctx,mine,band,seed,W,H,hash){
    if(!mine.rail?.length)return;
    const [face,dark,,vein,light]=geology[band];
    for(const stair of globalThis.PisoCaverna.escadas){
      const reverse=stair.area==='descent',x=stair.x*W,y=stair.y*H;
      const rail=reverse?mine.rail.slice().reverse():mine.rail;
      const aim=rail.find(([a,b])=>Math.hypot(a-x,b-y)>36)||rail.at(-1);
      const angle=Math.atan2(aim[1]-y,aim[0]-x);
      ctx.save();ctx.translate(x,y);
      lens(ctx,0,-1,17,4,shadow[band]+'50');
      if(!band){
        // A pedra gasta se desfaz em terra batida antes do lastro da via.
        for(const [a,b,w] of [[-7,2,4],[1,2,4],[8,2,3],[-4,5,4],[4,5,3]]){
          const edge=[[a-w,b],[a-w+1,b-2],[a+w-1,b-2],[a+w,b],[a+w-2,b+1],[a-w+1,b+1]];
          poly(ctx,edge,b===2?'#88785f':'#7c6c55','#534536');
          stroke(ctx,edge.slice(1,3),'#aa9877',.55);
        }
        ctx.rotate(angle);
        for(let j=0;j<46;j++){
          const t=hash(j,93,seed),a=3+t*30,b=(hash(j,94,seed)-.5)*13+(reverse?-1:1)*4*(1-t);
          lens(ctx,a,b,2+hash(j,95,seed)*3,1.5,j%3?'#b28c5620':'#44342633');
          if(j%2)stoneChip(ctx,a,b,.7+hash(j,96,seed), '#493c30',j%3?'#82705a':'#a18e72');
        }
        for(const sign of [-1,1]){
          for(let j=0;j<11;j++){
            const a=6+hash(j,sign,seed)*26,b=sign*(6+hash(j,sign*2,seed)*4);
            stoneChip(ctx,a,b,1+hash(j,sign*3,seed)*1.6,'#473e35',j%3?'#726555':'#90806a');
          }
        }
        // Batente com duas cintas de ferro sobre o primeiro dormente.
        ctx.translate(35,0);
        ctx.fillStyle='#392f28';ctx.fillRect(-2,-7,5,14);
        ctx.fillStyle='#806044';ctx.fillRect(-1.5,-6.5,3,13);
        ctx.fillStyle='#ae8d64';ctx.fillRect(-1.5,-6.5,.7,13);
        for(const sign of [-1,1]){
          ctx.fillStyle='#453e35';ctx.fillRect(-2,sign*4-1.3,5,2.6);
          ctx.fillStyle='#b4a88c';ctx.fillRect(-1,sign*4-.65,1.3,1.3);
        }
        ctx.restore();
        continue;
      }
      for(let i=-2;i<=2;i++){
        stoneChip(ctx,i*4,1.5+hash(i,21,seed),2.7,dark,face);
      }
      ctx.rotate(angle);
      for(let j=0;j<11;j++){
        const t=j/10,dx=4+j*4,dy=(reverse?-1:1)*3*(1-t)**2;
        ctx.save();ctx.translate(dx,dy);ctx.globalAlpha=(1-t*t)*.9;
        lens(ctx,0,0,6,10,base[band]+'75');
        if(band===1||band===6){
          for(const sign of [-1,1]){
            const h=sign*(5+Math.sin(j)*2);
            stroke(ctx,[[-4,h-sign],[1,h],[5,h+sign]],dark,2);
            stroke(ctx,[[-4,h-sign],[1,h],[5,h+sign]],light,1);
            if(j%3===0)lens(ctx,0,h-2,1.4,.9,accent[band]);
          }
        }else{
          for(const sign of [-1,1]){
            const h=sign*(5+hash(j,sign,seed)*2);
            poly(ctx,[[-2,0],[-2,h],[0,h+sign],[2,h],[2,0]],face,dark);
            stroke(ctx,[[-2,0],[-2,h],[0,h+sign]],j%4?light:vein,.65);
          }
        }
        for(let i=0;i<3;i++){
          const a=hash(i,j,seed),b=hash(j,i,seed);
          stoneChip(ctx,4*a,((i+j)%2?1:-1)*(7+b*5),.5+a,shadow[band],band&&i%3===0?light:face);
        }
        ctx.restore();
      }
      ctx.restore();
    }
  }
  const passages=new Map();
  function passage(ctx,stair,x,y,band=0){
    const up=stair.area==='ascent',key=band*2+Number(up);
    if(!passages.has(key)){
      const tile=document.createElement('canvas');tile.width=100;tile.height=88;
      const g=tile.getContext('2d');g.translate(50,80);
      const [face,dark,,,light]=geology[band],ink=shadow[band],rim=accent[band];
      const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
      const rock=(a,b,w,h)=>{
        poly(g,[[a-w,b-2],[a-w+2,b-h+3],[a-2,b-h],[a+w-2,b-h+1],[a+w,b-4],[a+w-4,b],[a-w+3,b]],face,ink);
        poly(g,[[a-w,b-2],[a-2,b-4],[a+3,b-h+4],[a+w-2,b-h+1],[a+w,b-4],[a+w-4,b],[a-w+3,b]],dark);
        stroke(g,[[a-w+2,b-h+3],[a-2,b-h+1],[a+w-3,b-h+2]],rim+'ac');
        box(a-4,b-h+4,3,1,ink+'90');box(a+2,b-4,2,1,light+'80');
      };
      lens(g,0,-5,41,9,ink+'99');
      if(up){
        // A abóbada de pedra fica atrás das escoras.
        poly(g,[[-38,-7],[-33,-46],[-17,-66],[4,-73],[25,-62],[34,-43],[38,-7]],dark,ink);
        for(let i=-2;i<=2;i++)rock(10*i,-49+Math.abs(i)*5,10,22-Math.abs(i)*2);
        for(const side of [-1,1]){
          rock(25*side,-35,9,23);rock(30*side,-20,8,19);
        }
        box(-21,-49,42,39,'#100f16');box(-18,-47,36,19,'#090910');
        for(const side of [-1,1]){
          const left=side*21-4;
          box(left,-52,9,43,ink);box(left+1,-51,6,41,'#754931');
          box(left+1,-45,2,32,'#ab7347');box(left+4,-34,1,17,'#553421');
          box(left,-23,9,4,'#393339');box(left+1,-23,6,1,'#8b8572');
          stroke(g,[[side*19,-33],[side*9,-48]],'#492c21',5);
          stroke(g,[[side*18,-34],[side*10,-47]],'#ad7646',2);
        }
        box(-28,-55,56,10,ink);box(-27,-54,54,7,'#794b31');box(-27,-54,54,2,'#c9975b');
        box(-19,-50,25,1,'#583520');box(11,-51,13,1,'#ad7344');
        for(const d of [-22,20]){box(d,-55,4,10,'#453932');box(d+1,-52,2,2,'#d5b385');}
      }else{
        lens(g,0,-19,37,20,'#0a0b11');
        for(let i=-2;i<=2;i++)rock(12*i,-31+Math.abs(i)*3,8,11);
        for(const side of [-1,1])rock(31*side,-15,8,14);
      }
      // Os degraus da descida somem na penumbra do poço.
      for(let i=0;i<6;i++){
        const w=13+i*2,h=-24+i*4;
        box(-w,h,2*w,5,ink);box(-w+1,h,2*w-2,3,face);
        box(-w+1,h+2,2*w-2,1,rim+'af');box((i%2?1:-1)*(4+i),h,1,3,dark);
        box(-w,h,2*w,4,'rgba(8,6,13,'+((up?.56:.98)*(5-i)/5)+')');
      }
      for(const side of [-1,1]){
        rock(side*29,-10,8,15);rock(side*33,-2,8,13);rock(side*24,-1,5,8);
        const lx=side*29,ly=up?-39:-21;
        box(lx-3,ly,7,11,ink);box(lx-4,ly,9,2,ink);box(lx-2,ly+2,5,6,rim);box(lx-1,ly+2,2,5,'#fff7cf');
        const glow=g.createRadialGradient(lx,ly+4,1,lx,ly+4,17);
        glow.addColorStop(0,rim+'80');glow.addColorStop(1,rim+'00');box(lx-17,ly-13,34,34,glow);
        for(let j=0;j<9;j++)stoneChip(g,side*(19+j*3),Math.sin(j*7)*3-1,j%3+1,ink,face);
      }
      const crown=up?-54:-35;
      if(band===1){
        for(const [a,b,r] of [[-28,-8,4],[-35,-6,3],[35,-9,5],[12,crown-5,4],[-10,crown-7,3]]){
          box(a-1,b-r,2,r+1,'#ebce91');
          lens(g,a,b-r,r+1,r*.65,'#346655');lens(g,a-1,b-r-1,r,r*.55,'#65bb94');
          box(a-2,b-r-2,2,1,'#dcf2bb');
        }
      }else if(band===2){
        for(const a of [-24,-20,-15,8,13,22]){
          const b=crown+(up?8:4);
          poly(g,[[a-2,b],[a+2,b],[a,b+5+Math.abs(a%7)]],'#91cde8');
          box(a-1,b,1,4,'#f3fffc');
        }
        stroke(g,[[-24,crown],[-9,crown-2],[12,crown],[24,crown-1]],'#cceffe',2);
      }else if(band===3||band===6){
        for(const side of [-1,1]){
          const a=side*32;
          stroke(g,[[a+4,-4],[a,-7],[a+2,-10],[a-1,-14]],rim,1.3);
          stroke(g,[[a,-7],[a-4,-6]],rim);
          for(let j=0;j<4;j++)box(a+side*j*2,-17-j*3,1,2,rim);
        }
      }else if(band>=4){
        const h=crown+1;
        poly(g,[[-7,h],[0,h-7],[7,h],[0,h+8]],ink,rim);
        stroke(g,[[-3,h],[0,h-3],[3,h],[0,h+4],[-3,h]],rim,1.5);
        for(const sign of [-1,1])stroke(g,[[sign*8,h],[sign*19,h]],rim);
      }
      passages.set(key,tile);
    }
    ctx.drawImage(passages.get(key),x-50,y-80);
  }
  function buildGround(band,seed,W,H,hash,terrainPlan){
    const canvas=globalThis.texturasPiso?new OffscreenCanvas(1,1):document.createElement('canvas');
    const scale=.75*globalThis.PisoCaverna.escala;
    canvas.width=Math.ceil(W*scale);canvas.height=Math.ceil(H*scale);
    const ctx=canvas.getContext('2d',globalThis.texturasPiso?{willReadFrequently:true}:undefined);
    ctx.scale(scale,scale);ctx.imageSmoothingEnabled=false;
    if(terrainPlan?.mine){
      const mine=terrainPlan.mine;
      if(mine.theme==='fungal')GaleriasFungicas.draw(ctx,mine,seed,hash,W,H);
      else if(mine.theme==='ice')GaleriasGelo.draw(ctx,mine,seed,hash,W,H,mineContours);
      else if(band>=3&&mine.theme)deepGround(ctx,mine,band,seed,W,H,hash);
      else mineGround(ctx,mine,seed,W,H,hash,terrainPlan.formations);
      // A gravura antiga pertence ao xisto e às paredes das ruínas.
      if([4,5,7,8].includes(band))frieze(ctx,mine,band);
      encounterFloor(ctx,mine,band,W,H,seed,hash);
      landings(ctx,mine,band,seed,W,H,hash);
      return canvas;
    }
    ctx.fillStyle=shadow[band];ctx.fillRect(0,0,W,H);
    const left=Math.round(W*.061),right=Math.round(W*.953),top=Math.round(H*.118),bottom=Math.round(H*.926);
    const row=band*192,step=256;
    ctx.save();ctx.beginPath();ctx.rect(left,top,right-left,bottom-top);ctx.clip();
    const shift=Math.floor(hash(19,27,seed)*116);
    for(let y=top-shift;y<bottom;y+=step)for(let x=left-shift;x<right;x+=step){
      const mirror=hash(Math.floor(x/step),Math.floor(y/step)+211,seed)>.5;
      ctx.save();ctx.translate(x+(mirror?step:0),y);if(mirror)ctx.scale(-1,1);
      ctx.drawImage(terrain,0,row,192,192,0,0,step,step);ctx.restore();
    }
    if(band===0){
      const side=100,ids=['floor_a','floor_b','floor_c','floor_detail'];
      for(let y=top-shift,j=0;y<bottom;y+=side,j++)for(let x=left-shift,i=0;x<right;x+=side,i++){
        // O espelho preserva o veio da pedra na emenda de dois quadrados.
        ctx.save();ctx.translate(x+(i%2?side:0),y+(j%2?side:0));ctx.scale(i%2?-1:1,j%2?-1:1);
        ctx.globalAlpha=.86;unitySprite(ctx,'floor_a',side/2,side,side+1,side+1);
        const u=hash(i,j+79,seed);
        ctx.globalAlpha=.12;unitySprite(ctx,ids[u<.44?0:u<.77?1:u<.95?2:3],side/2,side,side+1,side+1);
        ctx.restore();
      }
    }
    deposits(ctx,band,W,H,seed,hash);
    scenicFloor(ctx,band,W,H,seed,hash);
    floorScatter(ctx,band,W,H,seed,hash);
    for(const [i,p] of (terrainPlan?.formations||[]).entries())formation(ctx,p,band,seed+53*i+(p.variant||0),hash);
    ctx.restore();
    // The cut rock frames the walkable rectangle with a narrow irregular lip.
    for(let j=0;j<35;j++){
      const y=top+j*24,depth=Math.floor(4+7*hash(j,6,seed));
      if(y+24>bottom)continue;
      poly(ctx,[[left-18,y],[left+depth,y+2],[left+depth-2,y+15],[left,y+24],[left-18,y+26]],base[band]);
      poly(ctx,[[right+18,y],[right-depth,y+2],[right-depth+2,y+15],[right,y+24],[right+18,y+26]],base[band]);
    }
    const wallWidth=256;
    for(let x=0;x<W;x+=wallWidth)ctx.drawImage(terrain,192,row,192,80,x,top-87,wallWidth,106);
    if(band===0){
      for(let x=0;x<W;x+=96){
        unitySprite(ctx,'wall_top',x+48,top-36,97,76);
        unitySprite(ctx,'wall_face',x+48,top+17,97,54);
        unitySprite(ctx,'wall_edge_top',x+48,top-28,97,30);
        if(hash(x,363,seed)<.30)unitySprite(ctx,'chunk_stalactites',x+49,top+26,41+hash(x,364,seed)*19);
      }
    }
    for(let x=left;x<right;x+=20){
      const lip=hash(x,82,seed)*6;
      poly(ctx,[[x,bottom+8],[x,bottom-2],[x+8,bottom-lip],[x+20,bottom],[x+20,bottom+8]],base[band]);
    }
    banks(ctx,terrainPlan?.banks,band,seed,hash,W);
    return canvas;
  }
  function ground(ctx,s,cv,W,H,drawSprite,hash){
    const band=cv.band??bandFor(s.adv?.floor||1),seed=cv.floor??1;
    if(!ready(terrain)){ctx.fillStyle=base[band];ctx.fillRect(0,0,W,H);return;}
    const kitReady=(ready(unityKit)&&!!globalThis.QuadrosMundo?1:0)+(ready(oreSheet)?2:0);
    const key={seed,band,w:W,h:H,plan:cv.terrain,kitReady};
    let background=cached(key);
    if(!background){
      background=keep({...key,image:buildGround(band,seed,W,H,hash,cv.terrain)});
    }else if(floors.at(-1)!==background){
      floors.splice(floors.indexOf(background),1);floors.push(background);
    }
    ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(background.image,0,0,W,H);
    const time=performance.now()/1000;
    trapMechanism(ctx,cv.trap,band,W,H,time);
    for(const [x,y] of cv.terrain?.mine?.lamps||[]){
      if(x+90<cv.left||x-90>cv.right||y+90<cv.top||y-90>cv.bottom)continue;
      pulseLight(ctx,x,y-18,56,'#ffb45c',.05+.025*Math.sin(time*4+x)+.012*Math.cos(time*7+y));
    }
    for(const p of cv.terrain?.formations||[]){
      if(p.kind!=='rift'||p.x+p.rx<cv.left||p.x-p.rx>cv.right||p.y+p.ry<cv.top||p.y-p.ry>cv.bottom)continue;
      const liquid=geology[band][4],phase=(time*.26+p.variant*.13)%1;
      for(let i=0;i<3;i++){
        const wave=(phase+i*.339)%1;
        const x=p.x+(wave-.5)*p.rx*.88,y=p.y+Math.sin(i*2.5+p.variant)*p.ry*.30;
        ctx.globalAlpha=.45*Math.sin(wave*Math.PI);
        if(band===3||band===6){
          ctx.fillStyle=liquid;ctx.fillRect(Math.round(x),Math.round(y-wave*9),2,2);
        }else{
          const w=2+wave*7;
          stroke(ctx,[[x-w,y],[x-1,y-1],[x+w,y-1]],liquid,1.4);
        }
      }
    }
    ctx.restore();
  }
  // Rasterize o perfil de luz uma vez por cor e escala. A pulsação continua por quadro.
  const halos=new Map();
  function pulseLight(ctx,x,y,r,color,power,inner=0,outer=color+'00'){
    if(!ctx.getTransform||typeof document==='undefined')return light(ctx,x,y,r,color,power,inner,outer);
    const scale=Math.abs(ctx.getTransform().a);
    if(!scale)return;
    const size=Math.ceil(2*r*scale)+2;
    const key=[color,r,inner,outer].join('/');
    let halo=halos.get(key);
    if(halo?.scale!==scale){
      const image=document.createElement('canvas');
      image.width=image.height=size;
      light(image.getContext('2d',{willReadFrequently:true}),size/2,size/2,r*scale,color,1,inner*scale,outer);
      halo={image,scale};
      if(halos.size>=8&&!halos.has(key))halos.delete(halos.keys().next().value);
      halos.set(key,halo);
    }
    const side=size/scale;
    ctx.save();ctx.globalAlpha=power;
    ctx.drawImage(halo.image,x-side/2,y-side/2,side,side);ctx.restore();
  }
  function light(ctx,x,y,r,color,power,inner=0,outer=color+'00'){
    ctx.save();ctx.globalAlpha=power;
    const g=ctx.createRadialGradient(x,y,inner,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,outer);ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore();
  }
  function altarLight(ctx){
    pulseLight(ctx,0,-29,27,'#f4d181b3',1,1,'#edc26100');
  }
  function vistaLight(ctx,band,t){
    const x=[-17,0,6,-11,0,30,0,0,0][band];
    const y=[-41,-55,-48,-15,-71,-25,-47,-49,-49][band];
    const wave=(Math.sin(t*(band===3?7:2))+1)/2;
    if(band!==5)pulseLight(ctx,x,y,band===1?48:27,accent[band],.065+wave*.09);
    for(let k=0;k<(band===1?7:3);k++){
      const phase=(t*(band===3?.48:.18)+k*.37)%1, side=Math.sin(k*7.1+phase*4);
      const spread=band===1?32:8;
      ctx.globalAlpha=Math.sin(phase*Math.PI)*.7;
      ctx.fillStyle=accent[band];ctx.fillRect(Math.round(x+side*spread),Math.round(y-phase*(band===3?33:16)),band===1?2:1,1);
    }
    ctx.globalAlpha=1;
    if(band===8){
      const u=Math.round(Math.cos(t*.66)*23),v=Math.round(Math.sin(t*.66)*9);
      ctx.fillStyle=accent[8];ctx.fillRect(u-1,y+v,3,1);ctx.fillRect(u,y+v-1,1,3);
    }
  }
  function landmark(ctx,point,clock=0){
    if(!ready(props))return;
    const {x,y,band,kind,broken,variant=0}=point,sy=band*118;
    ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.imageSmoothingEnabled=false;
    if(ready(gallery)&&band===0&&kind==='vista'){
      prop(ctx,9,0,0,102);
    }else if(ready(gallery)&&band===0&&kind==='trace'&&variant%3!==0){
      prop(ctx,variant%3===1?11:10,0,0,variant%3===1?24:22);
    }else if(ready(gallery)&&kind==='breakable'&&!broken){
      prop(ctx,band,0,1,[32,30,34,31,35,27,33,26,32][band]);
      if(point.hp<point.maxHp){
        const seam=[[-7,-26],[-2,-19],[-5,-15],[2,-10],[1,-5]];
        stroke(ctx,seam,'#302020',3);stroke(ctx,seam,'#ffd19e',1);
      }
    }else if(kind==='trace'){
      if(ready(clues))ctx.drawImage(clues,(variant%3)*48,band*48,48,48,-34,-57,68,68);
    }else if(kind==='vista'){
      ctx.scale(1.45,1.45);
      if(band===5){
        // A sombra da ossada está seis pixels abaixo da base das costelas no atlas.
        ctx.drawImage(props,0,sy+104,154,14,-77,-4,154,14);
        ctx.drawImage(props,0,sy,154,104,-77,-102,154,104);
      }else ctx.drawImage(props,0,sy,154,118,-77,-108,154,118);
      vistaLight(ctx,band,clock+(variant%79)*.13);
    }else{
      if(variant%2)ctx.scale(-1,1);
      ctx.scale(1.17,1.17);
      ctx.drawImage(props,broken?208:154,sy,54,54,-27,-48,54,54);
      if(!broken&&point.hp<point.maxHp){
        stroke(ctx,[[-5,-17],[0,-14],[-2,-10],[3,-7],[1,-4]],shadow[band],2);
        stroke(ctx,[[-5,-18],[0,-15],[-2,-11]],accent[band]);
      }
    }
    ctx.restore();
  }
  function fragments(ctx,band,x,y,age,hit){
    const broken=hit.kind==='shatter',count=broken?12:4;
    const tone=['#b86a37','#9fbc49','#79cfff','#ed7336','#d68f5c','#968a89','#aa61cf','#8a7473','#cca15b'][band];
    for(let i=0;i<count;i++){
      const u=age/(broken?.52+.025*(i%4):.26);
      if(u>=1)continue;
      const angle=i*2.4,spread=broken?15+(i*11)%19:9;
      const dx=Math.cos(angle)*spread*u,dy=Math.sin(angle)*spread*.4*u;
      const rise=(broken?70+(i%3)*22:24)*u*(1-u);
      ctx.save();ctx.translate(Math.round(x+dx),Math.round(y-13*(1-u)+dy-rise));
      ctx.rotate(angle+u*(i%2?6:-6));ctx.globalAlpha*=Math.min(1,4*(1-u));
      ctx.fillStyle='#482f26';ctx.fillRect(-3,-2,7,4);
      ctx.fillStyle=tone;ctx.fillRect(-3,-2,6,3);
      ctx.fillStyle='#ffe5a8';ctx.fillRect(-3,-2,3,1);ctx.restore();
    }
  }
  function obstacle(ctx,band,x,y){
    if(!ready(props))return;
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.drawImage(props,262,band*118,80,70,Math.round(x)-48,Math.round(y)-74,96,84);
    ctx.restore();
  }
  // O snapshot já contém o estado do baú. Somente uma transição observada
  // de fechado para aberto inicia o movimento, nunca a primeira visita visual.
  const openings=new WeakMap(),chestFrames=[],lastFrame=14;
  function lidFrame(owner,site,t){
    if(!openings.has(owner))openings.set(owner,new Map());
    const times=openings.get(owner),id=site.id??(site.x+','+site.y);
    if(!site.opened){times.set(id,null);return 0;}
    if(!times.has(id))return lastFrame;
    if(times.get(id)===null)times.set(id,t);
    const elapsed=t-times.get(id);
    if(elapsed>=.42||elapsed<0){times.delete(id);return lastFrame;}
    return Math.round(lastFrame*elapsed/.42);
  }
  function chestFrame(frame){
    if(chestFrames[frame])return chestFrames[frame];
    const tile=document.createElement('canvas');
    tile.width=44;tile.height=60;
    const g=tile.getContext('2d');
    g.translate(22,60);
    const edge='#251614',oak='#70381c',gold='#c47c25',bright='#ffcb62';
    function box(c,x,y,w,h){
      if(h<=0||w<=0)return;
      g.fillStyle=c;g.fillRect(x,y,w,h);
    }
    function brass(x,y,w,h){
      box(edge,x,y,w,h);box('#824415',x+1,y+1,w-2,h-2);
      box(gold,x+1,y+1,w-3,h-3);box(bright,x+1,y+1,w-2,1);
      box('#f1a93f',x+1,y+1,1,h-2);
      if(w>=6&&h>=5){box('#713b1b',x+2,y+2,1,2);box(bright,x+2,y+3,1,1);}
    }
    function boards(y,h,inside){
      box(edge,-20,y,40,h);
      for(let j=1;j<h-1;j++){
        const c=(inside?['#321b16','#542817','#462117','#452419','#351a12']:
          ['#442012','#a05a2a','#844518',oak,'#642c16'])[j%5];
        box(c,-18,y+j,36,1);
        const x=-15+(j*7)%19;
        box(j%2?'#ec9a4233':'#28100d42',x,y+j,6+j%7,1);
      }
    }
    // A base e as sapatas mantêm a mesma largura de 44 pixels nos 15 quadros.
    boards(-19,18,false);
    for(const x of [-21,15]){
      brass(x,-18,6,15);
      brass(x<0?-22:14,-6,8,6);
    }
    box(edge,-21,-29,42,11);
    box('#824521',-19,-28,38,10);box('#1b1010',-16,-27,32,9);
    box('#482213',-16,-21,32,3);
    for(const x of [-21,17]){
      box('#9e5921',x,-28,4,10);box(gold,x+1,-28,2,10);
      box(bright,x+1,-28,1,10);
    }
    // Rotação no plano profundidade × altura em torno do eixo de trás.
    // A face interna aparece ao ultrapassar o ângulo de visão da câmera.
    const u=frame/lastFrame,theta=1.84*u*u*(3-2*u);
    const depth=.5*Math.cos(theta)-Math.sin(theta),up=-Math.cos(theta)-.5*Math.sin(theta);
    const hinge=-29,front=Math.round(hinge+22*depth);
    const crown=Math.round(hinge+22*depth+7*up);
    const rear=Math.round(hinge+9*up);
    if(depth<0){
      boards(front,hinge-front+2,true);
      for(const x of [-21,16])brass(x,front,5,hinge-front+2);
      for(const x of [-14,9])brass(x,hinge-1,5,4);
    }else{
      const length=crown-rear+1;
      boards(rear,length+1,false);
      for(let j=0;j<length;j++){
        const radius=Math.min(3,Math.floor(j*4/length));
        const w=17+radius;
        for(const x of [-w,w-6]){
          box(edge,x,rear+j,6,1);
          if(j){
            box(j<length*.36?'#e9a135':gold,x+1,rear+j,4,1);
            box(j<length*.2?'#ffe79a':bright,x+1,rear+j,1,1);
            box('#8a4e1d',x+4,rear+j,1,1);
          }
        }
        // A silhueta arredondada da tampa afina junto à dobradiça.
        g.clearRect(-20,rear+j,20-w,1);g.clearRect(w,rear+j,20-w,1);
      }
      brass(-3,rear,6,length);
      if(length>6)brass(-5,rear+Math.floor(length*.28),10,5);
    }
    boards(crown,front-crown+1,false);
    for(const x of [-21,15])brass(x,crown,6,front-crown+1);
    brass(-22,front-3,44,5);
    brass(-4,front-5,8,7);
    // Fechadura fixa na caixa, separada da lingueta da tampa.
    brass(-22,-19,44,5);
    brass(-5,-20,10,10);box('#392016',-2,-17,4,3);box(edge,-1,-14,2,3);
    chestFrames[frame]=tile;
    return tile;
  }
  function treasure(ctx,site,x,y,t,owner){
    const tile=chestFrame(lidFrame(owner,site,t));
    ctx.save();
    ctx.fillStyle='#17191154';ctx.beginPath();ctx.ellipse(x,y-1,38*.39,38*.105,0,0,Math.PI*2);ctx.fill();
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(tile,x-22,y-60);ctx.restore();
  }
  globalThis.BiomasCaverna={catalog,bandFor,prepare,prepareHalo,buildHalo,buildGround,ground,altarLight,landmark,fragments,obstacle,stoneBase,ore,passage,trapMechanism,trapBurst,treasure};
})();
