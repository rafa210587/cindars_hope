(() => {
  'use strict';
  const g=globalThis;
  const node=typeof module!=='undefined';
  const cores={'':'Original',jade:'Jade',amber:'Mel',iris:'Íris'};
  const pintar=new Set(['farmhouse','greenhouse','coop','barn','cheese','wine','mill','shed','stable']);
  const objeto=x=>x!==null && typeof x==='object' && !Array.isArray(x) && Object.getPrototypeOf(x)===Object.prototype;
  const inteiro=(v,min,max)=>Number.isInteger(v) && v>=min && v<=max;
  const exigir=(ok,mensagem)=>{if(!ok)throw Error(mensagem);};
  const campos=(obj,lista)=>objeto(obj) && Object.keys(obj).length===lista.length && lista.every(k=>Object.hasOwn(obj,k));
  const regiao=(base,id)=>base.mapas.find(m=>m.id===id);
  const componente=id=>id==='farm'?g.FazendaComponentes:g.CidadeComponentes;
  function carregar() {
    if (!node) return;
    const raiz=require('node:fs').existsSync(require('node:path').join(__dirname,'mundo.js'))?'./':'../../';
    for (const nome of ['aldeia-dados','mundo-dados','mundo','mudancas-rurais','projetos-rurais'])
      require(raiz+nome+'.js');
  }
  function catalogo() {
    carregar();
    const mapas=[];
    for (const [id,nome,w,h] of [['farm','Fazenda',1500,1000],['town','Cindar’s Hope',1250,833]]) {
      const api=componente(id);
      const pecas=api.catalogo.filter(api.editavel).map(o=>({
        id:o.id,nome:o.nome || o.id,tipo:o.tipo,x:o.x,y:o.y,w:o.w,h:o.h
      }));
      mapas.push({id,nome,w,h,tipo:'exterior',pecas});
    }
    mapas.push({id:'south',nome:'Vale Sul',w:1024,h:576,tipo:'lotes',pecas:[]});
    const lotes=g.ValeSul.catalog().filter(r=>r.id!=='southWell').map(({id,name,c,r,w,h})=>
      ({id,nome:name,c,r,w,h,movel:id!=='pond',niveis:['cheese','wine'].includes(id)?3:1}));
    for (const [id,nome] of [['coop','Galinheiro'],['barn','Celeiro'],['greenhouse','Estufa'],['farmhouse','Casa da fazenda']])
      lotes.push({id,nome,movel:false,niveis:id==='farmhouse'?1:3});
    for (const [house] of Object.entries(g.InterioresMundo)) {
      const geo=g.Mundo.interiorGeo({house});
      const nome=g.EnderecosCidade.byId[house.slice(6)]?.label || house;
      const pecas=geo.furniture.map((o,i)=>({
        id:'movel-'+i,nome:o.name,tipo:o.room,x:o.x,y:o.y,w:o.support?.width || 20,h:o.support?.depth || 0,
        altura:o.height,giro:o.facing ?? 0
      }));
      mapas.push({id:house,nome,w:1536,h:1024,tipo:'casa',salas:geo.rectangles.map(r=>({...r})),pecas});
    }
    for (const [id,p] of Object.entries(g.AnexosFazenda.planos)) {
      if (p.home) continue;
      const pecas=p.objetos.map((o,i)=>({
        id:'movel-'+i,nome:o.nome || o.sprite || 'Peça '+(i+1),tipo:o.posto || 'Mobília',
        x:o.x,y:o.y,w:o.base?.[0] || 10,h:o.base?.[1] || 0,altura:o.h || 20,
        acesso:o.interacao ? [...o.interacao] : null
      }));
      mapas.push({id,nome:p.nome || id,w:p.largura,h:p.profundidade,tipo:'anexo',pecas});
    }
    return {mapas,lotes};
  }
  function apoio(peca,mudanca) {
    const {x,y}=mudanca || peca;
    const troca=mudanca && peca.h && ((peca.giro || 0)%2!==(mudanca.giro || 0)%2);
    const w=troca?peca.h:peca.w,h=troca?peca.w:peca.h;
    return {l:x-w/2,r:x+w/2,t:y-h,b:y};
  }
  const colide=(a,b)=>a.l<b.r && b.l<a.r && a.t<b.b && b.t<a.b;
  function validarPecas(m,lista) {
    exigir(m && m.tipo!=='lotes' && objeto(lista),'Região ou lista de peças desconhecida.');
    const pecas=new Map(m.pecas.map(o=>[o.id,o]));
    for (const [id,v] of Object.entries(lista)) {
      const p=pecas.get(id);
      exigir(p,'Peça desconhecida ou fixa em '+m.nome+' · '+id);
      if (m.tipo==='exterior') {
        exigir(campos(v,['x','y','removida']) && typeof v.removida==='boolean' &&
          inteiro(v.x,0,m.w-p.w) && inteiro(v.y,0,m.h-p.h),'Confira a posição da peça '+p.nome+'.');
        continue;
      }
      const urbano=m.tipo==='casa';
      exigir(campos(v,urbano?['x','y','giro']:['x','y']) && (!urbano || inteiro(v.giro,0,3)) &&
        Number.isFinite(v.x) && Number.isFinite(v.y),'Posição ou orientação inválida em '+m.nome+'.');
      const a=apoio(p,v);
      const sala=urbano?m.salas.find(r=>r.id===p.tipo):{l:0,t:0,r:m.w,b:m.h};
      exigir(sala && a.l>=sala.l && a.r<=sala.r && a.t>=sala.t && a.b<=sala.b,'Mantenha o apoio no cômodo de origem.');
      if (p.h) {
        for (const outra of m.pecas) {
          if (outra===p || !outra.h) continue;
          exigir(!colide(a,apoio(outra,lista[outra.id])),'Sobreposição com '+outra.nome+'.');
        }
        const frente=urbano?1024*.87:m.h;
        exigir(!colide(a,{l:m.w/2-24,r:m.w/2+24,t:frente-28,b:frente+2}),'Deixe a entrada livre.');
      }
      if (p.acesso) {
        const x=v.x+p.acesso[0]-p.x,y=v.y+p.acesso[1]-p.y;
        exigir(x>=0 && y>=0 && x<m.w && y<m.h,'O ponto de interação saiu do anexo.');
      }
    }
  }
  function construir(v,obras) {
    v.layout??={}; v.facades??={}; v.buildingLevels??={};
    for (const [id,o] of Object.entries(obras)) {
      if (id!=='farmhouse' && o.nivel) {
        if (!v.homesBuilt.includes(id)) v.homesBuilt.push(id);
        v.buildingLevels[id]=o.nivel;
      }
      if (o.cor) v.facades[id]={active:o.cor,owned:[o.cor]};
      if (o.lote) v.layout[id]={...o.lote};
    }
  }
  function validar(base,alteracoes) {
    exigir(objeto(alteracoes) && Object.keys(alteracoes).every(k=>k==='pecas' || k==='construcoes'),'Alterações de mundo inválidas.');
    const {pecas={},construcoes={}}=alteracoes;
    exigir(objeto(pecas) && objeto(construcoes),'Use listas de peças e construções por identificador.');
    for (const [id,lista] of Object.entries(pecas)) validarPecas(regiao(base,id),lista);
    for (const [id,o] of Object.entries(construcoes)) {
      const l=base.lotes.find(r=>r.id===id);
      exigir(l && campos(o,['nivel','cor','lote']) && inteiro(o.nivel,id==='farmhouse'?1:0,l.niveis) &&
        typeof o.cor==='string' && Object.hasOwn(cores,o.cor) && (!o.cor || pintar.has(id) && o.nivel),
        'Confira o nível e a fachada de '+id+'.');
      if (o.lote!==null) exigir(l.movel && campos(o.lote,['c','r']) && inteiro(o.lote.c,1,31-l.w) &&
        inteiro(o.lote.r,1,23-l.h) && (o.nivel || l.c!==0),'Lote rural inválido em '+l.nome+'.');
    }
    if (Object.keys(construcoes).length) {
      carregar();
      const v={homesBuilt:[]};
      construir(v,construcoes);
      if (g.MudancasRurais) exigir(g.MudancasRurais.valid(v),'O lote bloqueia uma reserva, outra construção ou sua via de acesso.');
    }
    return true;
  }
  // editar() também grava preferências do inspetor. Esta operação síncrona muda a cena
  // da cópia em memória, sem misturar o projeto com as preferências do jogador.
  function deslocar(base,pecas,anteriores={}) {
    const estado=g.Estado;
    try {
      if (estado) g.Estado={...estado,salvarExtra:()=>true};
      for (const id of new Set([...Object.keys(pecas),...Object.keys(anteriores)])) {
        const m=regiao(base,id);
        const indices=new Map(m.pecas.map((o,i)=>[o.id,i]));
        for (const chave of new Set([...Object.keys(pecas[id] || {}),...Object.keys(anteriores[id] || {})])) {
          const v=pecas[id]?.[chave];
          if (m.tipo==='exterior') {
            exigir(componente(id).editar(chave,v || null),'Falha ao posicionar '+chave+'.');
            continue;
          }
          const i=indices.get(chave),p=m.pecas[i],a=v || p;
          if (m.tipo==='anexo') {
            const item=g.AnexosFazenda.planos[id].objetos[i];
            item.x=a.x; item.y=a.y;
            if (p.acesso) item.interacao=[p.acesso[0]+a.x-p.x,p.acesso[1]+a.y-p.y];
          } else {
            const item=g.Mundo.interiorGeo({house:id}).furniture[i];
            item.x=a.x;
            // orientarPeca mantém o centro do apoio e reconstrói os destinos do cômodo.
            const gira=item.support && !!item.support.lateral!==!!(a.giro%2);
            item.y=a.y-(gira?(item.support.width-item.support.depth)/2:0);
            g.Mundo.orientarPeca(item,a.giro);
          }
        }
      }
    } finally {
      if (estado) g.Estado=estado;
    }
  }
  function iniciarObras(s,obras) {
    if (obras && Object.keys(obras).length) {
      construir(s.village,obras);
      g.ProjetosRurais.prepare(s);
    }
    return s;
  }
  function aplicar(alteracoes) {
    if (!node && g.Vaalara?.projeto && location.pathname.endsWith('/previa.html')) return;
    if (objeto(alteracoes) && !Object.keys(alteracoes).length) return;
    const base=g.BaseNativa?.mundo || catalogo();
    validar(base,alteracoes);
    const obras=structuredClone(alteracoes.construcoes || {});
    if (Object.keys(obras).length) exigir(typeof g.Estado?.novo==='function','Carregue o estado antes das construções.');
    deslocar(base,alteracoes.pecas || {});
    if (Object.keys(obras).length) {
      const novo=g.Estado.novo;
      g.Estado.novo=(...args)=>iniciarObras(novo(...args),obras);
    }
  }
  const valor=(alt,m,p)=>alt.pecas?.[m.id]?.[p.id] || p;
  const lote=(alt,l)=>alt.construcoes?.[l.id] || {nivel:l.id==='farmhouse'?1:0,cor:'',lote:null};
  function caixa(m,p,v) {
    if (m.tipo==='exterior') return {l:v.x,r:v.x+p.w,t:v.y,b:v.y+p.h};
    const area=apoio(p,v);
    area.t=Math.min(area.t,v.y-p.altura);
    return area;
  }
  function enquadrar(m) {
    if (m.tipo==='anexo') return {x:-14,y:-47,w:m.w+28,h:m.h+66};
    if (m.tipo==='casa') {
      const f=g.Mundo.interiorGeo({house:m.id}).frame;
      return {x:f.l-48,y:f.t-105,w:f.r-f.l+96,h:f.b-f.t+154};
    }
    return {x:0,y:0,w:m.w,h:m.h};
  }
  const imagens=new Map();
  function imagem(src) {
    if (!imagens.has(src)) {
      const im=new Image();
      im.src=src;
      imagens.set(src,im);
    }
    const im=imagens.get(src);
    return im.naturalWidth?im:null;
  }
  function sprite(ctx,key,x,y,h,f=0,w) {
    const frame=g.QuadrosMundo[key]?.[f];
    if (!frame) return;
    const [pagina,sx,sy,sw,sh]=frame;
    const img=imagem('arte/sprites-'+pagina+'.png');
    w=w || h*sw/sh;
    if (img) ctx.drawImage(img,sx,sy,sw,sh,x-w/2,y-h,w,h);
  }
  function cena(ctx,m,s) {
    const canvas=ctx.canvas;
    if (m.tipo==='exterior') {
      s.scene=m.id;
      g.Mundo[m.id==='town'?'townMap':'farmMap'](canvas,s);
      return;
    }
    if (m.tipo==='lotes') {
      s.village.farmArea='south';
      ctx.save();ctx.scale(1/1.024,1/1.024);
      g.ValeSul.draw(ctx,s,0,{left:0,right:1536,top:0,bottom:1024},imagem);
      ctx.restore();
      return;
    }
    if (m.tipo==='anexo') {
      const plano=g.AnexosFazenda.planos[m.id];
      s.village.anexo=m.id;
      ctx.translate((m.w-1536)/2,(m.h-1024)/2);
      g.AnexosFazenda.chao(ctx,plano,sprite);
      for (const a of g.AnexosFazenda.atores(plano,sprite,imagem,s).sort((a,b)=>a.y-b.y)) a.draw(ctx);
      return;
    }
    const geo=g.Mundo.interiorGeo({house:m.id});
    g.InterioresJogo.ground(ctx,m.id,geo,s.hour);
    const atores=geo.walls.map(w=>({y:w.y,draw:()=>g.InterioresJogo.partition(ctx,m.id,geo,w)}));
    for (const p of geo.furniture) {
      if (p.sprite==='rug') sprite(ctx,'rug',p.x,p.y,p.height);
      else atores.push({y:p.y,draw:()=>g.InterioresJogo.furniture(ctx,m.id,geo,p,0)});
    }
    for (const a of atores.sort((a,b)=>a.y-b.y)) a.draw();
  }
  function abrirPrevia(porta) {
    const base=g.BaseNativa.mundo,canvas=document.createElement('canvas');
    document.body.replaceChildren(canvas);
    document.body.style.cssText='margin:0;display:grid;place-items:center;background:#162424;width:100vw;height:100vh;overflow:hidden';
    canvas.id='mundo-nativo';
    canvas.style.cssText='display:block;position:static;touch-action:none;cursor:crosshair';
    let m,alt={},vista,s,alvo,arrasto;
    const ctx=canvas.getContext('2d');
    const erro=e=>porta.postMessage({erro:e.message});
    function desenhar() {
      if (!m) return;
      try {
        const k=canvas.width/vista.w;
        const tr=()=>ctx.setTransform(k,0,0,k,-vista.x*k,-vista.y*k);
        ctx.resetTransform();
        ctx.fillStyle='#142225';ctx.fillRect(0,0,canvas.width,canvas.height);
        tr();ctx.imageSmoothingEnabled=false;
        ctx.save();
        try { cena(ctx,m,s); } finally { ctx.restore(); }
        tr();
        let a;
        if (m.tipo==='lotes') {
          ctx.strokeStyle='#fffffd30';ctx.lineWidth=1;
          for (let y=0;y<24;y++) for (let x=0;x<32;x++) ctx.strokeRect(x*32,y*24,32,24);
          const l=base.lotes.find(p=>p.id===alvo);
          if (l?.w) {
            const d=arrasto?.v || lote(alt,l).lote || l;
            if (d.c>0) a={l:d.c*32,t:d.r*24,r:(d.c+l.w)*32,b:(d.r+l.h)*24};
          }
        } else {
          const p=m.pecas.find(o=>o.id===alvo);
          if (p) a=caixa(m,p,arrasto?.v || valor(alt,m,p));
        }
        if (a) {
          ctx.lineWidth=Math.max(2,3/k);
          ctx.strokeStyle='#ffdf7c';ctx.strokeRect(a.l,a.t,a.r-a.l,a.b-a.t);
          ctx.fillStyle='#ffd97440';ctx.fillRect(a.l,a.t,a.r-a.l,a.b-a.t);
        }
      } catch(e) {erro(e);}
    }
    function tamanho() {
      const k=Math.min(innerWidth/canvas.width,innerHeight/canvas.height);
      canvas.style.width=canvas.width*k+'px'; canvas.style.height=canvas.height*k+'px';
    }
    addEventListener('resize',tamanho);
    let versao=0;
    porta.onmessage=({data})=>{
      try {
        validar(base,data.alt);
        const destino=regiao(base,data.id);
        exigir(destino,'Região inválida.');
        deslocar(base,data.alt.pecas || {},alt.pecas);
        m=destino;alt=data.alt;alvo=data.alvo;vista=enquadrar(m);
        s=iniciarObras(g.Estado.novo(),alt.construcoes);
        const k=m.tipo==='anexo'?3:1;
        canvas.width=Math.round(vista.w*k);canvas.height=Math.round(vista.h*k);
        tamanho();desenhar();
        const atual=++versao;
        for (const atraso of [150,600,1600,3600]) setTimeout(()=>{if(atual===versao)desenhar();},atraso);
      } catch(e) {erro(e);}
    };
    function ponto(e) {
      const r=canvas.getBoundingClientRect();
      return {x:vista.x+(e.clientX-r.left)*vista.w/r.width,y:vista.y+(e.clientY-r.top)*vista.h/r.height};
    }
    canvas.onpointerdown=e=>{
      if (!m || arrasto || e.button!==0) return;
      const {x,y}=ponto(e);
      if (m.tipo==='lotes') {
        const l=base.lotes.find(a=>a.id===alvo);
        if (l?.movel) porta.postMessage({lote:{c:Math.floor(x/32),r:Math.floor(y/24)}});
        return;
      }
      const p=m.pecas.filter(p=>{
        const v=valor(alt,m,p),r=caixa(m,p,v);
        return !v.removida && x>=r.l && x<=r.r && y>=r.t && y<=r.b;
      }).sort((a,b)=>a.w*(a.altura || a.h)-b.w*(b.altura || b.h))[0];
      if (!p) return;
      const v=valor(alt,m,p);
      arrasto={pointer:e.pointerId,id:p.id,dx:x-v.x,dy:y-v.y,v:{x:v.x,y:v.y},x,y};
      alvo=p.id;
      canvas.setPointerCapture(e.pointerId);
      desenhar();
    };
    canvas.onpointermove=e=>{
      if (arrasto?.pointer!==e.pointerId) return;
      const {x,y}=ponto(e);
      arrasto.v={x:Math.round(x-arrasto.dx),y:Math.round(y-arrasto.dy)};
      if (Math.hypot(x-arrasto.x,y-arrasto.y)>2) arrasto.moveu=true;
      desenhar();
    };
    canvas.onpointerup=e=>{
      if (arrasto?.pointer!==e.pointerId) return;
      porta.postMessage({alvo:arrasto.id,pos:arrasto.moveu?arrasto.v:null});
      arrasto=null;
    };
    canvas.onpointercancel=()=>{arrasto=null;desenhar();};
    porta.postMessage({pronto:true});
  }
  function montar(el,base,alteracoes,onChange) {
    validar(base,alteracoes);
    el.replaceChildren();
    let alt=alteracoes,m=base.mapas[0],alvo=m.pecas[0]?.id,obra='coop',filtro='',pronto=false;
    function criar(pai,tag,t='') {
      const e=document.createElement(tag);
      e.textContent=t;
      pai.append(e);
      return e;
    }
    function botao(pai,t,fn) {
      const b=criar(pai,'button',t);
      b.type='button';b.onclick=fn;
      return b;
    }
    function select(pai,t,opcoes,atual,fn) {
      const sel=criar(criar(pai,'label',t),'select');
      sel.style.cssText='width:100%;display:block;margin-top:4px';
      for (const [id,nome] of opcoes) criar(sel,'option',nome).value=id;
      sel.value=atual;
      sel.onchange=()=>fn(sel.value);
      return sel;
    }
    function numero(pai,t,valor,fn) {
      const campo=criar(criar(pai,'label',t),'input');
      campo.type='number';campo.step='any';campo.value=Number(valor.toFixed(3));
      campo.style.cssText='width:100%;display:block';
      campo.onchange=()=>fn(campo.valueAsNumber);
    }
    const corpo=criar(el,'div');
    corpo.style.cssText='display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap;margin:18px 0';
    const esquerda=criar(corpo,'div');
    esquerda.style.cssText='flex:3 1 560px;min-width:0';
    const menu=criar(corpo,'article');
    menu.style.cssText='flex:1 1 290px;min-width:0';
    const escolha=select(esquerda,'Região e construção',base.mapas.map(r=>[r.id,
      (r.tipo==='casa'?'Cidade · ':r.tipo==='anexo'?'Fazenda · ':'')+r.nome]),m.id,id=>{
      m=regiao(base,id);
      alvo=m.pecas[0]?.id; filtro='';
      if (m.id==='south') obra='mill';
      atualizar();
    });
    escolha.id='regiao-mundo';
    const frame=document.createElement('iframe');
    frame.title='Prévia interativa do mundo';
    frame.style.cssText='width:100%;aspect-ratio:3/2;display:block;border:1px solid #43615e;border-radius:12px;margin-top:12px';
    const aviso=criar(esquerda,'p','Carregando o cenário nativo…');
    aviso.setAttribute('role','status');
    const dica=criar(esquerda,'p');
    const canal=new MessageChannel();
    function enviar() {
      if (pronto) canal.port1.postMessage({id:m.id,alt,alvo:m.tipo==='lotes'?obra:alvo});
    }
    function mudar(fn) {
      const nova=structuredClone(alt);
      fn(nova);
      try {
        validar(base,nova);
        onChange(nova);
        alt=nova;
        aviso.textContent='Alteração aplicada ao projeto.';
      } catch (e) {aviso.textContent=e.message;}
      atualizar();
    }
    function peca(p,dados) {
      mudar(n=>{
        const lista=(n.pecas??={})[m.id]??={};
        if (dados===null) {
          delete lista[p.id];
          if (!Object.keys(lista).length) delete n.pecas[m.id];
          if (!Object.keys(n.pecas).length) delete n.pecas;
          return;
        }
        const v=valor(alt,m,p);
        lista[p.id]={x:v.x,y:v.y,...(m.tipo==='exterior'?{removida:!!v.removida}:m.tipo==='casa'?{giro:v.giro}:{}),...dados};
      });
    }
    function construirObra(valores) {
      mudar(n=>{
        const obras=n.construcoes??={};
        const l=base.lotes.find(l=>l.id===obra);
        if (valores===null) delete obras[obra];
        else {
          const o={...lote(alt,l),...valores};
          if (o.lote && !l.c) o.nivel=Math.max(o.nivel,1);
          if (!o.nivel) o.cor='';
          obras[obra]=o;
        }
        if (!Object.keys(obras).length) delete n.construcoes;
      });
    }
    function propriedades() {
      const p=m.pecas.find(o=>o.id===alvo);
      const pesquisa=criar(criar(menu,'label','Filtrar pelo nome ou tipo'),'input');
      pesquisa.type='search';pesquisa.value=filtro;pesquisa.style.width='100%';
      const lista=select(menu,'Peça',[],alvo,id=>{alvo=id;atualizar();});
      function filtrar() {
        lista.replaceChildren();
        for (const o of m.pecas) {
          const t=o.tipo+' · '+o.nome;
          if (!filtro || (t+' '+o.id).toLowerCase().includes(filtro.toLowerCase()))
            criar(lista,'option',t).value=o.id;
        }
        lista.value=alvo;
      }
      filtrar();
      pesquisa.oninput=()=>{filtro=pesquisa.value;filtrar();};
      if (!p) return;
      const v=valor(alt,m,p);
      criar(menu,'small',p.nome);
      const xy=criar(menu,'div');
      xy.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:8px';
      numero(xy,'X',v.x,x=>peca(p,{x}));
      numero(xy,'Y',v.y,y=>peca(p,{y}));
      if (m.tipo==='casa') select(menu,'Face',[[0,'Frente'],[1,'Esquerda'],[2,'Fundo'],[3,'Direita']],v.giro,
        giro=>peca(p,{giro:Number(giro)}));
      const botoes=criar(menu,'div');
      botoes.className='acoes';
      if (m.tipo==='exterior') botao(botoes,v.removida?'Exibir peça':'Ocultar peça',()=>peca(p,{removida:!v.removida}));
      botao(botoes,'Restaurar peça',()=>peca(p,null)).disabled=!alt.pecas?.[m.id]?.[p.id];
    }
    function obras() {
      criar(menu,'h3','Construções iniciais');
      const lotes=base.lotes.filter(l=>m.id==='south'?l.w:!l.c);
      if (!lotes.some(l=>l.id===obra)) obra=lotes[0].id;
      select(menu,'Construção',lotes.map(l=>[l.id,l.nome]),obra,id=>{obra=id;atualizar();});
      const l=lotes.find(l=>l.id===obra),v=lote(alt,l);
      if (obra!=='farmhouse') select(menu,'Nível',Array.from({length:l.niveis+1},(_,i)=>[i,i?'Nível '+i:'Em projeto']),
        v.nivel,nivel=>construirObra({nivel:Number(nivel),...(!Number(nivel)&&!l.c?{lote:null}:{})}));
      if (pintar.has(obra) && v.nivel) select(menu,'Fachada',Object.entries(cores),v.cor,cor=>construirObra({cor}));
      if (m.id==='south' && l.movel) {
        const d=v.lote || l;
        criar(menu,'p',(d.c?'Coluna '+(d.c+1)+' · Linha '+(d.r+1):'Instalação na sede')+' · '+l.w+' × '+l.h);
        botao(menu,'Restaurar lote',()=>construirObra({lote:null})).disabled=!v.lote;
      }
      botao(menu,'Restaurar construção',()=>construirObra(null)).disabled=!alt.construcoes?.[obra];
      criar(menu,'p','Níveis, locais e cores valem para novas campanhas. Para mover um lote, abra o Vale Sul.');
    }
    function atualizar() {
      menu.replaceChildren();
      criar(menu,'small',m.nome);
      if (m.pecas.length) propriedades();
      if (m.id==='south' || m.id==='farm') obras();
      dica.textContent=m.id==='south'?'Escolha uma construção e clique no canto superior esquerdo do lote. Vias e portas precisam ficar livres.':
        m.tipo==='exterior'?'Arraste uma peça ou use as coordenadas. Fachadas fixas e passagens mantêm o endereço original.':
        'Arraste a mobília pelo pé da peça. Preserve portas e corredores. Teste a circulação em uma partida.';
      enviar();
    }
    canal.port1.onmessage=({data})=>{
      if (data.erro) {aviso.textContent=data.erro;return;}
      if (data.pronto) {
        pronto=true;
        aviso.textContent='Prévia do jogo · '+base.mapas.length+' áreas';
        enviar();return;
      }
      if (data.lote && m.id==='south') construirObra({lote:data.lote});
      const p=m.pecas.find(o=>o.id===data.alvo);
      if (!p) return;
      alvo=p.id;filtro='';
      if (data.pos) peca(p,data.pos);
      else atualizar();
    };
    frame.onload=()=>{
      frame.onload=null;
      frame.contentWindow.postMessage('abrir-mundo-nativo','*',[canal.port2]);
    };
    frame.src='previa.html?previa=1';
    esquerda.insertBefore(frame,aviso);
    atualizar();
    return ()=>{frame.onload=null;canal.port1.close();frame.remove();};
  }
  const api={catalogo,validar,aplicar,montar};
  if (node) module.exports=api;
  else {
    g.MundoNativo=api;
    if (location.pathname.endsWith('/previa.html') && window.parent!==window)
      addEventListener('message',function conectar(e) {
        if (e.source!==window.parent || e.data!=='abrir-mundo-nativo' || e.ports.length!==1) return;
        removeEventListener('message',conectar);
        abrirPrevia(e.ports[0]);
      });
  }
})();
