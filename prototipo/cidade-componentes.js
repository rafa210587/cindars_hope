/* Espaço lógico usado pelos atores e pela navegação.
   Os recortes guardam coordenadas na ilustração nativa, inclusive seu pé. */
(() => {
  'use strict';
  const dados=globalThis.CidadeComponentesDados||(typeof require==='function'&&require('./cidade-componentes-dados.js'));
  const sx=1536/1250,sy=1024/833,base='arte/cidade/';
  if(!globalThis.NaturezaCidade&&typeof require==='function')require('./cidade-silhuetas.js');
  const {setores}=dados;
  const natureza=globalThis.NaturezaCidade;
  const tiposNatureza=new Set(natureza.tipos);
  if(typeof require==='function'){
    require('./cidade-bosques.js');require('./cidade-canteiros-editaveis.js');require('./cidade-detalhes-editaveis.js');require('./cidade-ruas-editaveis.js');require('./cidade-alpha.js');
  }
  const antigas=[...dados.catalogo,...natureza.extras];
  const origens=new Map();
  const novas=[];
  for(const [fonte,lista] of [['bosque-editavel',globalThis.BosquesEditaveis.pecas],
                              ['canteiro-editavel',globalThis.CanteirosEditaveis.pecas],['rua-editavel',globalThis.RuasEditaveis.pecas]]){
    for(const item of lista){novas.push({...item});origens.set(item.id,fonte);}
  }
  const grupos=new Set(novas.map(p=>p.grupo));
  const detalhes=globalThis.DetalhesEditaveis;
  const estruturas=new Map(detalhes.estruturas.map(c=>[c.id,c]));
  for(const c of [...detalhes.estruturas,...detalhes.pecas])origens.set(c.id,'detalhe-editavel');
  // Centros no piso. Pares ladeiam a escada ou a boca da rua e deixam livre o eixo de passagem.
  const lampioes={
    1:[111,219],2:[350,252],3:[452,252], // ponte e templo
    4:[585,199],5:[674,199],6:[826,265],7:[912,265], // escadas norte e câmara
    8:[1160,403],9:[736,423],10:[529,423],12:[529,319],13:[736,319], // forja e praça
    14:[315,347],pousada:[214,433], // mercado e feira
    16:[1150,581],17:[1074,581], // curral
    18:[685,746],19:[593,746],20:[198,518],21:[606,603] // portão sul, cais e rua residencial
  };
  // Desenho, iluminação e colisões compartilham apenas os postes instalados.
  const catalogo=[...antigas.filter(c=>!grupos.has(c.id)).map(c=>estruturas.get(c.id)??{...c}),...novas,...detalhes.pecas]
    .filter(c=>c.tipo!=='poste'||lampioes[c.id.slice(6)]);
  for(const p of catalogo){
    // A ovelha ocupa o pasto ao sul da cerca. Arte, profundidade e
    // colisão leem o mesmo ponto de partida antes de aplicar edições locais.
    if(p.id==='animal-5')Object.assign(p,{x:1051,y:604-p.h+1,pe:604});
    const anchor=p.tipo==='poste'&&lampioes[p.id.slice(6)];
    if(!anchor)continue;
    const [x,y]=anchor;
    const h=[9,10,12,13].includes(Number(p.id.slice(6)))?41:32;
    Object.assign(p,{x:x-Math.floor(p.w/2),y:y-p.h+1,pe:y,alturaLuz:h});
  }
  const ajustes=new Map(),padroes=new Map();
  const chaveLayout='componentes-cidade-v1';
  let revisao=0;
  function editavel(c){return !!c&&!estruturas.has(c.id)&&(origens.has(c.id)||tiposNatureza.has(c.tipo));}
  for(const c of catalogo)if(editavel(c))padroes.set(c.id,{x:c.x,y:c.y,pe:c.pe,profundidade:c.profundidade});
  const porId=new Map(catalogo.map(c=>[c.id,c]));
  const quadros=new WeakMap();
  function aplicar(id,v){
    const c=porId.get(id),base=padroes.get(id);
    if(!base)return false;
    if(v&&(!Number.isInteger(v.x)||!Number.isInteger(v.y)))return false;
    const x=v?Math.max(0,Math.min(1250-c.w,v.x)):base.x;
    const y=v?Math.max(0,Math.min(833-c.h,v.y)):base.y;
    c.x=x;c.y=y;
    c.pe=base.pe<0?base.pe:base.pe+y-base.y;
    if(base.profundidade!=null)c.profundidade=base.profundidade<0?base.profundidade:base.profundidade+y-base.y;
    const removida=v?.removida===true;
    if(removida||x!==base.x||y!==base.y)ajustes.set(id,{x,y,removida});
    else ajustes.delete(id);
    quadros.delete(c);revisao++;
    return true;
  }
  for(const [id,v] of Object.entries(globalThis.Estado?.lerExtra(chaveLayout,{})||{}))aplicar(id,v);
  function editar(id,v){
    if(!aplicar(id,v))return false;
    return globalThis.Estado?.salvarExtra(chaveLayout,Object.fromEntries(ajustes))??true;
  }
  const removida=id=>ajustes.get(id)?.removida===true;
  function state(c){
    let q=quadros.get(c);
    if(!q){
      q={l:c.x*sx,r:(c.x+c.w)*sx,t:c.y*sy,b:(c.y+c.h)*sy};
      quadros.set(c,q);
    }
    return q;
  }
  function visivel(c,cam){
    if(!cam)return true;
    if(edificios[c.id]){
      const [,x,y,w,h]=edificios[c.id];
      return (x+w)*sx>=cam.left&&x*sx<=cam.right&&(y+h)*sy>=cam.top&&y*sy<=cam.bottom;
    }
    const q=state(c);
    return q.r>=cam.left&&q.l<=cam.right&&q.b>=cam.top&&q.t<=cam.bottom;
  }
  const solosNovos=new Set(globalThis.RuasEditaveis.solos);
  function terreno(ctx,cam,img,options={}){
    if(globalThis.SoloCidade)return SoloCidade.desenhar(ctx,cam,options.estado);
    for(const c of setores){
      if(!visivel(c,cam)||options.ocultos?.has(c.id))continue;
      const nome=solosNovos.has(c.id)?c.id.replace('terreno-','solo-rua-'):c.id;
      const tex=img(base+nome+'.webp');if(!tex)continue;
      // Borda no mesmo pixel físico entre setores, mesmo com câmera fracionária.
      ctx.drawImage(tex,c.x*sx,c.y*sy,c.w*sx,c.h*sy);
      if(c.id==='terreno-1-1')globalThis.PavimentoUrbano?.caminhoTemplo(ctx,c);
    }
    globalThis.PavimentoUrbano?.vielaSul(ctx,cam);
  }
  // Alguns componentes têm pintura reconstruída atrás de um piso vizinho para
  // permitir ocultá-lo no inspetor. No jogo esse piso pode desenhar primeiro.
  // Retire do objeto de trás somente os pixels que a pintura atribuiu ao piso.
  const apoios=new Set(antigas.filter(c=>c.tipo==='canteiro'||c.tipo==='ponte'||
    c.tipo==='escada'||c.id==='ruina-do-santuario').map(c=>c.id));
  const recortesDeJogo=new WeakMap();
  function spriteSobreApoio(c,tex,escala){
    const cached=recortesDeJogo.get(c);
    if(cached?.tex===tex)return cached.tile;
    const cruza=antigas.some(p=>apoios.has(p.id)&&c.pe<p.pe&&p.x<c.x+c.w&&
      p.x+p.w>c.x&&p.y<c.y+c.h&&p.y+p.h>c.y);
    let tile=null,brush;
    if(cruza){
      for(let y=c.y;y<c.y+c.h;y++){
        const row=dados.linhas[y];let start=0;
        for(let i=0;i<row.length&&start<c.x+c.w;i+=2){
          const end=row[i],owner=antigas[row[i+1]];
          if(end>c.x&&owner&&apoios.has(owner.id)&&c.pe<owner.pe){
            if(!tile){
              tile=document.createElement('canvas');tile.width=c.w*escala;tile.height=c.h*escala;
              brush=tile.getContext('2d');const [,u,v]=c.atlas;
              brush.drawImage(tex,u*escala,v*escala,tile.width,tile.height,0,0,tile.width,tile.height);
            }
            const left=Math.max(c.x,start),right=Math.min(c.x+c.w,end);
            brush.clearRect((left-c.x)*escala,(y-c.y)*escala,(right-left)*escala,escala);
          }
          start=end;
        }
      }
    }
    recortesDeJogo.set(c,{tex,tile});return tile;
  }
  // O modo modular usa só geometria e IDs da cidade, sem recortes dos atlas.
  const vazio=()=>{};
  // Origem e tamanho no mapa de 1250 × 833, incluindo a margem transparente.
  // Os vãos são independentes do desenho. A soleira continua no trajeto original.
  // A largura acompanha o lote. A altura preserva o aspecto do PNG, com a base fixa.
  const edificios={
    'predio-camara':['camara-civica',753.5,-15,236,236],
    'predio-templo':['templo-azul',261,9,233,213],
    'predio-mercado':['mercado-oeste',292,260,73,73],
    'predio-peixaria':['peixaria-cais',200,435,130,130],
    'abrigo-do-curral':['abrigo-curral',1079,479,80,80],
    'cortume':['curtume-leste',966,444,94,94],
    'predio-ferraria':['ferraria-rocha',949,231,229,156],
    'predio-alquimia':['alquimia-lunar',796,286,134,134],
    'predio-residencia-2':['casa-verde',868,570,112,112],
    'predio-residencia-1':['casa-estufa',673,567,102,102],
    'predio-dagna':['casa-dagna',836,475,130,97],
    'predio-solar':['solar-savra',679,470,91,86],
    'predio-tovin':['casa-tovin',527,481,102,97],
    'predio-pip':['casa-pip',414,478,109,100],
    'predio-padaria':['padaria-mella',384,262,106,121],
    'predio-taverna':['pousada-isometrica',84,225,158,158],
  };
  // Linhas de contato visíveis. O telhado e a margem da sprite não projetam
  // uma elipse na calçada. A base segue a inclinação da parede de cada lote.
  const bases={
    'predio-camara':[[771,218],[973,218]],
    'predio-templo':[[285,201],[317,210],[371,214],[440,214],[476,210]],
    'predio-mercado':[[301,321],[310,328],[356,324]],
    'abrigo-do-curral':[[1091,554],[1134,554],[1150,545]],
    'cortume':[[982,534],[1027,534],[1052,522]],
    'predio-ferraria':[[959,372],[976,384],[1055,384],[1152,377]],
    'predio-alquimia':[[815,413],[879,413],[918,403]],
    'predio-residencia-2':[[881,664],[895,677],[961,677]],
    'predio-residencia-1':[[679,661],[696,665],[765,663]],
    'predio-dagna':[[845,569],[938,569],[958,555]],
    'predio-solar':[[684,538],[691,551],[763,551]],
    'predio-tovin':[[540,572],[607,572],[616,562]],
    'predio-pip':[[429,559],[437,568],[505,568]],
    'predio-padaria':[[398,376],[470,376]],
    'predio-taverna':[[97,365],[128,375],[225,366]]
  };
  // Uma camada por silhueta. A diferença entre duas cópias da máscara
  // acompanha a inclinação de cada água e os degraus das chaminés.
  const telhados=new WeakMap();
  function neveTelhado(sprite,w,h){
    if(!sprite?.width||typeof document==='undefined')return sprite;
    if(telhados.has(sprite))return telhados.get(sprite);
    const tela=document.createElement('canvas'),capa=document.createElement('canvas');
    tela.width=capa.width=w*2;tela.height=capa.height=h*2;
    const g=tela.getContext('2d'),n=capa.getContext('2d');
    g.imageSmoothingEnabled=n.imageSmoothingEnabled=false;
    g.drawImage(sprite,0,0,w*2,h*2);
    for(const [altura,cor] of [[18,'#69899ed9'],[15,'#c2dce8'],[10,'#f6fcff']]){
      n.globalCompositeOperation='source-over';n.clearRect(0,0,w*2,h*2);
      n.drawImage(sprite,0,0,w*2,h*2);
      n.globalCompositeOperation='destination-out';
      for(let x=0;x<w*2;x+=4){
        const dy=altura+Math.round(2*Math.sin(x*.16)+Math.sin(x*.39));
        n.drawImage(tela,x,0,4,h*2,x,dy,4,h*2);
      }
      n.globalCompositeOperation='source-in';n.fillStyle=cor;n.fillRect(0,0,w*2,h*2);
      g.drawImage(capa,0,0,w*2,h,0,0,w*2,h);
    }
    telhados.set(sprite,tela);return tela;
  }
  // Vista quase frontal. O recuo segue as tábuas do cais (0,39)
  // e ocupa menos largura que a frente. A porta é o ponto fixo.
  function projetarPeixaria(ctx,tex){
    ctx.save();ctx.scale(sx,sy);
    const frente=1.16,lado=.60,recuo=.39*lado;
    const plano=(pontos,dx,dy,k)=>{
      // Profundidade medida a partir da quina de cada face.
      const ajusteX=lado-frente,ajusteY=.10+.46-recuo;
      ctx.save();ctx.transform(frente+ajusteX*dx,-.1+ajusteY*dx,
        ajusteX*dy,1+ajusteY*dy,236*(1-frente)+ajusteX*k,23.6+ajusteY*k);
      ctx.beginPath();for(const p of pontos)ctx.lineTo(...p);
      ctx.closePath();ctx.clip();ctx.drawImage(tex,200,435,130,130);
      ctx.restore();
    };
    // Junções no espigão (236,476) e no canto frontal (261,516).
    // Uma pequena sobreposição impede frestas ao mudar o zoom.
    plano([[200,435],[211,435],[262,517],[262,565],[200,565]],0,0,0);
    plano([[261,515],[330,483],[330,565],[261,565]],1,0,-261);
    const d=1/(1.6+.46);
    // A chaminé é vertical. Sua base entra atrás da cumeeira.
    ctx.save();ctx.translate(246,470);ctx.scale(.88,.9);
    ctx.beginPath();ctx.moveTo(-10,-24);ctx.lineTo(10,-24);
    ctx.lineTo(10,-5);ctx.lineTo(-10,6);ctx.closePath();ctx.clip();
    ctx.drawImage(tex,-51,-29,130,130);
    ctx.restore();
    plano([[209,435],[241,435],[241,470],[262,458],[262,435],
      [330,435],[330,485],[261,516.7]],1.6*d,-d,d*(476-1.6*236));
    ctx.restore();
  }
  function desenhoLocal(c,img,inverno){
    if(edificios[c.id]){
      const [nome,x,y,w,h]=edificios[c.id],sprite=img('arte/'+nome+'.png');
      if(c.id==='predio-peixaria')return ctx=>{
        if(sprite)projetarPeixaria(ctx,inverno?neveTelhado(sprite,w,h):sprite);
      };
      return ctx=>{if(sprite)ctx.drawImage(inverno?neveTelhado(sprite,w,h):sprite,x*sx,y*sy,w*sx,h*sy);};
    }
    if(c.tipo==='mureta'||c.tipo==='solo-canteiro')return ctx=>SoloCidade.canteiro(ctx,c,opaco);
    return vazio;
  }
  function atores(cam,img,options={}){
    const out=[];
    for(const c of catalogo){
      if(!visivel(c,cam)||removida(c.id)||options.ocultos?.has(c.id)||options.ocultos?.has(c.pai))continue;
      // A folha modular é usada tanto fechada como no giro sobre o batente.
      const local=c.tipo==='porta'&&globalThis.PortasCidade?PortasCidade.posicao(c):c;
      const folha=c.tipo==='porta'&&(globalThis.BairroResidencial?.porta(local)||globalThis.PortasCidade?.porta(local));
      if(folha){
        out.push({key:c.id,componentId:c.id,componente:local,x:(local.x+local.w/2)*sx,
          y:c.pe*sy,depthY:(c.profundidade??c.pe)*sy,height:local.h*sy,draw:folha});
        continue;
      }
      if(options.modular){
        if(globalThis.MuralhasCidade?.atores(c,cam,out))continue;
        if(c.id==='letreiro-da-pousada'||['piso-pintado','solo-bosque'].includes(c.tipo))continue;
        const draw=desenhoLocal(c,img,options.inverno);
        if(draw)out.push({key:c.id,componentId:c.id,componente:c,x:(c.x+c.w/2)*sx,y:c.pe*sy,
          depthY:(c.profundidade??c.pe)*sy,height:c.h*sy,fachadaPropria:!!edificios[c.id],baseFachada:bases[c.id],draw});
        continue;
      }
      const planos=options.pessoas&&globalThis.PlanosBarreiras?.[c.id];
      const pano=planos&&img(base+'barreiras.webp');
      if(pano){
        const fachada=globalThis.PavimentoUrbano?.paramento(c,pano,planos)??pano;
        for(const [pe,x,y,w,h,u,v] of planos){
          if(cam&&(x*sx>cam.right||(x+w)*sx<cam.left||y*sy>cam.bottom||(y+h)*sy<cam.top))continue;
          // O atlas da muralha inclui o chão da trilha ao lado dos girassóis.
          // Separar esse trecho antes de ordenar os personagens por profundidade.
          if(c.id==='muralha-sul-oeste'&&x+w>375&&y<679){
            const start=Math.max(x,375),end=Math.min(x+w,418),floor=Math.min(h,679-y);
            const part=(l,top,width,height,depth)=>{
              if(width<=0||height<=0)return;
              out.push({key:c.id,componentId:c.id,componente:c,x:(l+width/2)*sx,y:pe*sy,depthY:depth*sy,height:height*sy,
                draw(ctx){ctx.drawImage(fachada,u+l-x,v+top-y,width,height,l*sx,top*sy,width*sx,height*sy);}});
            };
            part(x,y,start-x,h,pe);part(start,y,end-start,floor,-9);
            part(start,y+floor,end-start,h-floor,pe);part(end,y,x+w-end,h,pe);
            continue;
          }
          out.push({key:c.id,componentId:c.id,componente:c,x:(x+w/2)*sx,y:pe*sy,depthY:pe*sy,height:h*sy,
            draw(ctx){ctx.drawImage(fachada,u,v,w,h,x*sx,y*sy,w*sx,h*sy);}});
        }
        continue;
      }
      const [page,u,v]=c.atlas;
      const fachada=(c.tipo==='predio'||c.tipo==='porta')&&img(base+'fachadas-'+page+'.webp');
      const familia=origens.get(c.id),natural=!familia&&tiposNatureza.has(c.tipo);
      const tex=familia?img(base+familia+'-'+page+'.webp'):natural?img(base+'natureza-'+page+'.webp'):fachada||img(base+'pecas-'+page+'.webp');
      const escala=natural||fachada?2:1;
      if(!tex)continue;
      const tile=options.pessoas&&!natural&&!familia?spriteSobreApoio(c,tex,escala):null;
      out.push({key:c.id,componentId:c.id,componente:c,texture:tex,x:(c.x+c.w/2)*sx,y:c.pe*sy,depthY:(c.profundidade??c.pe)*sy,height:c.h*sy,
        // Bandas do vento leem somente a faixa necessária do atlas.
        faixa(ctx,y,h){
          const offset=y/sy-c.y,rows=h/sy;
          if(tile)ctx.drawImage(tile,0,offset*escala,c.w*escala,rows*escala,c.x*sx,y,c.w*sx,h);
          else ctx.drawImage(tex,u*escala,(v+offset)*escala,c.w*escala,rows*escala,c.x*sx,y,c.w*sx,h);
        },
        draw(ctx){
          if(options.pessoas&&familia==='canteiro-editavel'&&globalThis.PavimentoUrbano?.componente(ctx,c,tex,u,v))return;
          if(tile)ctx.drawImage(tile,c.x*sx,c.y*sy,c.w*sx,c.h*sy);
          else ctx.drawImage(tex,u*escala,v*escala,c.w*escala,c.h*escala,c.x*sx,c.y*sy,c.w*sx,c.h*sy);
        }});
    }
    return out;
  }
  function original(x,y){
    if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>=1250||y<0||y>=833)return null;
    const row=dados.linhas[Math.floor(y)];
    let lo=0,hi=row.length/2;
    while(lo<hi){
      const mid=(lo+hi)>>1;
      if(x<row[mid*2])hi=mid;else lo=mid+1;
    }
    let index=row[lo*2+1];
    const changes=globalThis.SilhuetasEdificios[Math.floor(y)];
    for(let i=0;changes&&i<changes.length;i+=3){
      if(x<changes[i])break;
      if(x<changes[i+1]){index=changes[i+2];break;}
    }
    if(index>=0)return antigas[index];
    return setores.find(c=>x>=c.x&&x<c.x+c.w&&y>=c.y&&y<c.y+c.h)||null;
  }
  const bits=new Map();
  function opaco(c,x,y){
    if(x<c.x||x>=c.x+c.w||y<c.y||y>=c.y+c.h)return false;
    const key=globalThis.AlfaCidade.ids[c.id];
    let bytes=bits.get(key);
    if(!bytes){bytes=atob(globalThis.AlfaCidade.mascaras[key]);bits.set(key,bytes);}
    const i=(Math.floor(y)-c.y)*c.w+Math.floor(x)-c.x;
    return !!(bytes.charCodeAt(i>>3)&(1<<(i&7)));
  }
  // Os canteiros existentes preservam o traçado das vias. Só os suportes que
  // foram editados passam a responder com a nova silhueta e posição.
  const suportes=catalogo.filter(c=>c.apoio&&c.tipo!=='piso-canteiro');
  let revSuportes=-1,ativos=[],antigos=[];
  function apoioEditado(x,y){
    if(revSuportes!==revisao){
      const gruposAlterados=new Set(suportes.filter(c=>ajustes.has(c.id)).map(c=>c.grupo));
      ativos=suportes.filter(c=>gruposAlterados.has(c.grupo)&&!removida(c.id));
      antigos=dados.catalogo.filter(c=>gruposAlterados.has(c.id));
      revSuportes=revisao;
    }
    if(ativos.some(c=>opaco(c,x,y)))return true;
    if(antigos.some(c=>x>=c.x&&x<c.x+c.w&&y>=c.y&&y<c.y+c.h))return false;
    return undefined;
  }
  function at(x,y,ocultos,tempo){
    if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>=1250||y<0||y>=833)return null;
    x=Math.floor(x);y=Math.floor(y);
    let melhor=null,prof=-Infinity;
    for(const c of catalogo){
      if(c.tipo==='porta'&&globalThis.PortasCidade){
        const local=PortasCidade.posicao(c);
        if(local!==c){
          if(x>=local.x&&x<local.x+local.w&&y>=local.y&&y<local.y+local.h&&
            !ocultos?.has(c.id)&&!ocultos?.has(c.pai)&&c.pe>prof){melhor=local;prof=c.pe;}
          continue;
        }
      }
      if(c.tipo==='poste'&&c.alturaLuz){
        const altura=c.alturaLuz,dy=c.pe-y,dx=Math.abs(c.x+c.w/2-x);
        const largura=dy<6?6:dy>altura*.52?(altura>=40?14:6):2;
        if(dy>=0&&dy<altura&&dx<=largura&&c.pe>prof&&!removida(c.id)&&!ocultos?.has(c.id)){
          melhor=c;prof=c.pe;
        }
        continue;
      }
      if(x<c.x-3||x>=c.x+c.w+3||y<c.y||y>=c.y+c.h||removida(c.id)||ocultos?.has(c.id)||ocultos?.has(c.pai))continue;
      const z=c.profundidade??c.pe;
      if(z<prof)continue;
      const dx=tempo==null?0:globalThis.VentoCidade?.deslocamento(c,tempo,y+.5)??0;
      if(opaco(c,x+.5-dx,y)){melhor=c;prof=z;}
    }
    return melhor||setores.find(c=>!ocultos?.has(c.id)&&x>=c.x&&x<c.x+c.w&&y>=c.y&&y<c.y+c.h)||null;
  }
  const passarela={id:'passarela-da-peixaria',tipo:'margem'};
  function pintado(mask,x,y){
    if(!mask)return false;
    const row=mask.linhas[Math.floor(y)-mask.y],col=Math.floor(x)-mask.x;
    for(let i=0;row&&i<row.length;i+=2)if(col>=row[i]&&col<row[i+1])return true;
    return false;
  }
  function pecaNoMapa(x,y,ocultos,tempo){
    const base=at(x,y,ocultos,tempo);
    if(!base)return null;
    if(!ocultos?.has('cais-do-moinho')&&pintado(globalThis.MascaraCaisPeixaria,x,y))return porId.get('cais-do-moinho');
    const piso=base.tipo==='agua'||base.id==='cais-do-moinho'||!porId.has(base.id);
    if(piso&&!ocultos?.has(passarela.id)&&pintado(globalThis.MascaraPassarela,x,y))return passarela;
    return base;
  }
  const api={catalogo,setores,porId,terreno,atores,at,original,apoioEditado,pecaNoMapa,editar,editavel,removida,
    alterada:id=>ajustes.has(id),get revisao(){return revisao;}};
  globalThis.CidadeComponentes=api;if(typeof module!=='undefined')module.exports=api;
})();
