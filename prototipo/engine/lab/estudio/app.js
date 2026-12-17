(()=>{
  'use strict';
  const $=id=>document.getElementById(id),canvas=document.querySelector('canvas');
  const publicado=$('dados-jogo'),molde=globalThis.ArtePortatil&&!publicado?document.documentElement.outerHTML:null;
  const M=Mundo,T=Mapas,C=Cena;
  let p=oficios(),k=p.inicio.mapa,aba='Mapa',f={tipo:'p'},s=null,grade=true;
  let caminho=[],mov=null,alvo=null,registro=[],foco=-1,arrasto=null,musica=false;
  const hist=[],futuro=[];
  const mapa=()=>M.area(p,s?s.mapa:k);
  const aviso=txt=>$('aviso').textContent=txt;
  const falha=e=>aviso(e.message||'Operação indisponível.');
  const seguro=fn=>()=>{try{fn();}catch(e){falha(e);}};
  function el(pai,t,txt=''){
    const v=document.createElement(t);v.textContent=txt;pai.append(v);return v;
  }
  function btn(pai,t,fn,selecionado=false){
    const b=el(pai,'button',t);b.onclick=seguro(fn);
    if(selecionado)b.setAttribute('aria-pressed','true');
    return b;
  }
  function campo(pai,t,v,op,fn){
    const l=el(pai,'label',t),a=el(l,op?'select':'input');
    if(op)for(const [chave,nome] of Object.entries(op))a.add(new Option(nome,chave));
    else if(typeof v==='number')Object.assign(a,{type:'number',min:5,max:192});
    else a.maxLength=60;
    a.value=v;
    if(fn)a.onchange=()=>{try{fn(a.value.trim());}catch(e){a.value=v;falha(e);}};
    return a;
  }
  function sec(pai,t,open=false){
    const d=el(pai,'details');el(d,'summary',t);d.open=open;return d;
  }
  function titulo(){
    const m=mapa();
    $('status').textContent=p.nome+(!s?'   /   '+m.w+' × '+m.h:'');
    $('regiao').textContent=m.nome;
    $('dia').hidden=!s;
    $('dia').textContent=s?hora(s.minuto)+' · '+Campo.resumo(s,p.campo):'';
    $('voltar').disabled=!hist.length;$('refazer').disabled=!futuro.length;
    $('grade').setAttribute('aria-pressed',grade);
    $('centro').textContent=Math.round(C.cam.zoom*100)+'%';
  }
  const hora=m=>[Math.floor(m/60),m%60].map(v=>String(v).padStart(2,'0')).join(':');
  const db=new Promise(resolve=>{
    try{
      const req=indexedDB.open('vaalara-estudio-v3',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('arquivos');
      req.onsuccess=()=>resolve(req.result);
      req.onerror=req.onblocked=()=>resolve(null);
    }catch{resolve(null);}
  });
  async function dados(key,v){
    const base=await db;
    if(!base)throw Error('Armazenamento local indisponível. Use Salvar JSON.');
    return new Promise((resolve,reject)=>{
      const tx=base.transaction('arquivos',v===undefined?'readonly':'readwrite');
      const store=tx.objectStore('arquivos');
      const r=v===undefined?store.get(key):store.put(v,key);
      tx.oncomplete=()=>resolve(r.result);
      tx.onabort=()=>reject(Error('Não foi possível acessar os dados locais.'));
    });
  }
  function guardar(){dados('rascunho',p).catch(falha);}
  function alterar(novo,redesenhar=false){
    if(p===novo)return;
    M.validar(novo,false);
    hist.push({p,k});if(hist.length>60)hist.shift();futuro.length=0;
    p=novo;if(!M.area(p,k))k=p.inicio.mapa;
    guardar();titulo();if(redesenhar)painel();
  }
  function zoom(n){
    C.cam.zoom=Math.max(1,Math.min(15,n));
    if(n===1)C.cam.dx=C.cam.dy=0;
    titulo();
  }
  function historico(de,para){
    if(!de.length)return;
    para.push({p,k});({p,k}=de.pop());f={tipo:'p'};zoom(1);painel();guardar();
  }
  function abrir(projeto){
    M.validar(projeto,false);Midia.validar(projeto);
    alterar(projeto);k=p.inicio.mapa;C.cam.selecao=null;aba='Mapa';f={tipo:'p'};zoom(1);painel();
    aviso('Projeto aberto. Selecione a peça e pinte no piso.');
  }
  function nomeObj(o){
    if(o.tipo==='porta')return M.par(p,o).m.nome;
    return M.refs(p,o.tipo)?.find(a=>a.id===o.ref)?.nome||p.midia.find(a=>a.id===o.arte)?.nome||M.tipos[o.tipo];
  }
  function projeto(raiz){
    campo(raiz,'Nome do jogo',p.nome,null,nome=>alterar({...p,nome}));
    const sprites={'':'Personagem padrão',...Object.fromEntries(p.midia.map(a=>[a.id,a.nome]))};
    campo(raiz,'Personagem parado',p.heroi||'',sprites,heroi=>alterar({...p,heroi}));
    campo(raiz,'Personagem andando',p.andar||'',{...sprites,'':'Mesmo personagem'},andar=>alterar({...p,andar}));
    el(raiz,'h3','Sistemas ativos');
    for(const [id,n] of Object.entries({historia:'História e moradores',campo:'Agricultura, criação e pesca',combate:'Inimigos e combate',comercio:'Comércio',oficina:'Oficina'})){
      const lab=el(raiz,'label'),check=el(lab,'input');
      check.type='checkbox';check.checked=p.modulos[id];lab.append(n);
      check.onchange=()=>alterar({...p,modulos:{...p.modulos,[id]:check.checked}});
    }
    btn(raiz,'Verificar projeto',()=>{M.validar(p);Midia.validar(p);aviso('Estrutura, referências e acessos verificados.');});
    el(raiz,'h3','Modelos');
    btn(raiz,'Ofícios do Vale · ação e escolhas',()=>abrir(oficios())).id='modelo4';
    btn(raiz,'Cartas da cidade · dados de Cindar',()=>abrir(Adaptador.cindar())).id='modeloCindar';
    for(const [i,n] of ['O pomar do vale','A guarda de Âmbar'].entries())btn(raiz,n,()=>abrir(Modelos.criar(i===1))).id='modelo'+i;
    el(raiz,'p','O último rascunho fica neste navegador. Exporte o JSON para guardar outras versões.');
  }
  function regioes(raiz){
    const m=mapa();
    campo(raiz,'Região atual',k,Object.fromEntries(p.mapas.map(v=>[v.id,v.nome])),id=>{
      k=id;C.cam.selecao=null;f={tipo:'p'};zoom(1);painel();
    });
    const d=sec(raiz,'Editar região ou criar outra');
    const nome=campo(d,'Nome',m.nome),tema=campo(d,'Ambiente',m.tema,M.temas);
    const luz=campo(d,'Escuridão local (%) · vazio usa a luz global',m.luz??'');
    Object.assign(luz,{type:'number',min:0,max:85});
    const l=el(d,'div');l.className='linha';
    const w=campo(l,'Largura',m.w),h=campo(l,'Altura',m.h);
    btn(d,'Aplicar',()=>{
      const r=T.redimensionar(p,k,+w.value,+h.value);
      Object.assign(M.area(r,k),{nome:nome.value.trim(),tema:tema.value,luz:luz.value===''?null:luz.valueAsNumber});
      alterar(r,true);zoom(1);
    });
    el(d,'h3','Novo mapa');
    const estilo=campo(d,'Desenho inicial','vazio',{vazio:'Vazio',ilhas:'Ilhas com trilhas',labirinto:'Labirinto'});
    const seed=campo(d,'Semente','Vaalara');
    btn(d,'＋ Criar região',()=>{
      alterar(T.gerar(p,nome.value===m.nome?'Região '+(p.mapas.length+1):nome.value.trim(),+w.value,+h.value,tema.value,estilo.value,seed.value));
      k=p.mapas.at(-1).id;f={tipo:'p'};zoom(1);painel();
      aviso('Região criada. Use Passagem para conectá-la a outra área.');
    });
    btn(d,'Excluir região',()=>{alterar(T.excluir(p,k),true);zoom(1);});
    editarCamadas(raiz,m);
    el(raiz,'h3','Ferramentas');
    const pal=el(raiz,'div');pal.id='pecas';
    const ferramentas={p:'Trilha','.':'Solo','~':'Água',g:'Calçada',inicio:'Início',mover:'Mover',girar:'Girar móvel',borracha:'Apagar',...M.tipos,rotina:'Rotina'};
    const simbolos={inicio:'⚑',mover:'✥',borracha:'⌫',rotina:'Ⅱ',pesca:'≈',npc:'♟',animal:'♧',decoracao:'◇'};
    const icones={'.':m.tema==='sala'?'ground_deck':'ground_grass_a',p:'ground_path_dirt','~':'ground_water',g:'ground_cobble',
      recurso:'bush_berry',inimigo:'gen_slime_blue',porta:'town_house_red_gable_keyart',horta:'ground_soil'};
    const configurar=(tipo)=>{
      const lista=M.refs(p,tipo==='rotina'?'npc':tipo);
      f={tipo,ref:lista?.[0]?.id||'',dest:p.mapas.find(v=>v.id!==k)?.id,arte:''};
      painel();
      aviso(tipo==='mover'?'Clique na base da peça e depois no destino.':tipo==='porta'?'Escolha o destino. A volta é criada automaticamente.':'Pinte no piso · '+ferramentas[tipo]);
    };
    for(const [tipo,n] of Object.entries(ferramentas)){
      const b=btn(pal,'',()=>configurar(tipo),tipo===f.tipo);
      b.dataset.tipo=tipo;
      const img=C.imgs[icones[tipo]||C.fixa[tipo]?.[0]];
      if(img){const ic=el(b,'img');ic.src=img.src;ic.alt='';}else el(b,'span',simbolos[tipo]||'◇');
      b.append(n);
    }
    const config=el(raiz,'div');pal.before(config);
    const lista=M.refs(p,f.tipo==='rotina'?'npc':f.tipo);
    if(lista)campo(config,'Conteúdo',f.ref,Object.fromEntries(lista.map(a=>[a.id,a.nome])),v=>f.ref=v);
    if(f.tipo==='porta')campo(config,'Ligar a',f.dest,Object.fromEntries(p.mapas.filter(v=>v.id!==k).map(v=>[v.id,v.nome])),v=>f.dest=v);
    if(f.tipo==='lampada'){
      const cor=campo(config,'Cor da luz',f.cor||'#ffb454');cor.type='color';cor.oninput=()=>f.cor=cor.value;
      const raio=campo(config,'Raio em pixels',f.facho||145);raio.min=40;raio.max=420;raio.oninput=()=>f.facho=raio.valueAsNumber;
    }
    if(f.tipo==='porta'){
      const lab=el(config,'label'),c=el(lab,'input');c.type='checkbox';lab.append(' Escada entre andares');
      c.checked=!!f.escada;c.onchange=()=>f.escada=c.checked;
    }
    if(M.tipos[f.tipo])campo(config,'Aparência',f.arte||'',{'':'Padrão',...(f.tipo==='porta'?{verde:'Telhado verde'}:{}),...Object.fromEntries(p.midia.map(a=>[a.id,a.nome]))},v=>f.arte=v);
    el(raiz,'p','Arraste para pintar. Para deslocar a câmera, use Shift e arraste. A roda do mouse ajusta o zoom.');
  }
  function painel(){
    const r=$('painel'),tabs=$('abas');
    r.replaceChildren();tabs.replaceChildren();
    for(const a of ['Mapa','História','Aventura','Campo','Mídia','Projeto','Ação','Produção','Sociedade','Ambiente','Interface','Ferramentas'])
      btn(tabs,a,()=>{aba=a;document.querySelector('aside').scrollTop=0;painel();},aba===a);
    const modulo={'Ação':Acao,'Produção':Producao,'Sociedade':Sociedade,'Ambiente':Ambiente,'Interface':Painel}[aba];
    if(modulo)return modulo.montar(r,p,v=>alterar(v));
    if(aba==='Ferramentas')return ferramentas(r);
    if(aba==='Mapa')return regioes(r);
    if(aba==='Projeto')return projeto(r);
    if(aba==='Mídia')return Midia.montar(r,p,v=>alterar(v));
    const [obj,key]={'História':[Historia,'historia'],'Campo':[Campo,'campo'],'Aventura':[Aventura,'aventura']}[aba];
    obj.montar(r,p[key],v=>alterar({...p,[key]:v}),p.aventura.itens);
  }
  $('voltar').onclick=()=>historico(hist,futuro);
  $('refazer').onclick=()=>historico(futuro,hist);
  $('centro').onclick=()=>zoom(1);
  $('mais').onclick=()=>zoom(C.cam.zoom*1.35);
  $('menos').onclick=()=>zoom(C.cam.zoom/1.35);
  $('grade').onclick=()=>{grade=!grade;titulo();};
  $('novo').onclick=()=>{
    const r=Modelos.criar();
    r.nome='Minha aventura';r.mapas=[Modelos.mapa('vila','Primeira região',12,12,'bosque')];
    r.inicio.i=78;r.modulos.historia=false;
    abrir(r);
  };
  $('importar').onclick=()=>$('arquivo').click();
  $('arquivo').onchange=async e=>{
    const file=e.target.files[0];e.target.value='';if(!file)return;
    try{
      if(file.size>24*1024*1024)throw Error('JSON acima de 24 MiB.');
      const novo=JSON.parse(await file.text());if(!s)abrir(Arquivo.migrar(novo));
    }catch(e){falha(e);}
  };
  function exportar(html){
    M.validar(p,html);Midia.validar(p);
    const json=JSON.stringify(p).replaceAll('<','\\u003c');
    const tag='<script id="dados-jogo" type="application/json">'+json+'<\/script>';
    const conteudo=html?'<!doctype html>'+molde.replace('<body>',()=>'<body>'+tag):json;
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([conteudo],{type:html?'text/html':'application/json'}));
    a.download=p.nome+(html?'.html':'.json');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),8000);
  }
  $('publicar').hidden=!molde;$('publicar').onclick=seguro(()=>exportar(true));
  $('exportar').onclick=seguro(()=>exportar(false));
  function jogar(ativo){
    const novo=ativo?M.iniciar(p):null;Acao.limpar();Ambiente.parar();proximo=null;pausa=false;
    s=novo;caminho=[];mov=null;alvo=null;foco=-1;registro=[];arrasto=null;
    canvas.setAttribute('aria-busy','false');
    $('arquivos').hidden=$('edicao').hidden=$('ferramentas').hidden=ativo;
    $('jogar').textContent=ativo?'■　Editar':'▶　Jogar';
    $('partida').hidden=!ativo;
    musica=false;Midia.musica(p,false);$('som').hidden=!p.sons.musica;$('som').textContent='Ativar música';
    document.querySelector('aside').scrollTop=0;
    if(ativo){
      Ambiente.ativar();Ambiente.atualizar(p,s);hud();aviso('Clique no cenário para caminhar ou escolha um destino no painel.');
    }else{Painel.aplicar(p,null);titulo();painel();aviso('De volta ao editor.');}
  }
  $('som').onclick=()=>{
    musica=!musica;Midia.musica(p,musica);$('som').textContent=musica?'Parar música':'Ativar música';
  };
  $('jogar').onclick=seguro(()=>{Efeitos.ativar();Ambiente.ativar();jogar(!s);});
  $('reiniciar').onclick=seguro(()=>jogar(true));
  function hud(){
    titulo();
    $('meta').textContent=s.venceu?'Aventura concluída':p.modulos.historia?'Missão '+(s.missoesFeitas.length+1)+' / '+p.historia.missoes.length:'Exploração livre';
    $('objetivo').textContent=p.metaColeta?'Coleta · '+s.itens[p.metaColeta.id]+' / '+p.metaColeta.meta:Sociedade.grafo(p)?Sociedade.resumo(p,s):p.modulos.historia?Historia.resumo(s,p.historia):s.visitados.length===1?'1 região visitada':s.visitados.length+' regiões visitadas';
    if(Sociedade.grafo(p)&&!s.venceu)$('meta').textContent='Caminho escolhido';
    $('bolsa').textContent=[Aventura.resumo(s,p.aventura),Producao.resumo(p,s)].filter(Boolean).join(' · ');
    Painel.aplicar(p,s);
    const a=$('acoes'),dest=$('destinos'),grupos=new Map();
    a.replaceChildren();dest.replaceChildren();
    if(Acao.ativo(p,s)){Acao.montarControles(a,p,s);return;}
    Acao.limpar();
    const local=M.perto(p,s);
    const ordem=v=>v.grupo==='Descanso'?3:v.grupo==='Mochila'?2:0;
    for(const cmd of M.opcoes(p,s).sort((a,b)=>ordem(a)-ordem(b))){
      if(!grupos.has(cmd.grupo))grupos.set(cmd.grupo,sec(a,cmd.grupo,cmd.grupo!=='Mochila'||!grupos.size));
      const b=btn(grupos.get(cmd.grupo),cmd.nome,()=>{
        if(pausa||alvo!==null)return;
        Efeitos.ativar();Ambiente.ativar();registrar('acao',cmd.id);hud();
      });
      b.dataset.acao=cmd.id;
    }
    if(!s.combate&&s.vida>0){
      const lista=M.objetos(p,s).filter(o=>['porta','npc','recurso','horta','animal','pesca','inimigo','cama','forja','balcao'].includes(o.tipo));
      const cont=new Map();
      for(const o of lista){
        const nome=nomeObj(o),n=(cont.get(nome)||0)+1;cont.set(nome,n);
        const b=btn(dest,nome+(n>1?' '+n:''),()=>ir(o.i),o.id===local?.id);
        b.dataset.obj=o.id;
      }
    }
    document.querySelector('aside').scrollTop=0;
  }
  function registrar(tipo,arg){
    const cmd=[tipo,arg],antes=s.mapa,fim=s.venceu,combate=s.combate;
    const msg=M.executar(p,s,cmd);
    registro.push(cmd);
    if(tipo!=='arena')Ambiente.atualizar(p,s);
    if(tipo==='relogio'||tipo==='arena'&&!msg)return;
    if(msg)aviso(msg);
    Midia.tocar(p,!fim&&s.venceu?'vitoria':s.mapa!==antes?'viagem':combate||s.combate?'combate':
      tipo==='passo'?'passo':tipo==='usar'&&!s.alvo?'coleta':'conversa');
  }
  function chegar(){
    const obj=alvo;
    alvo=null;mov=null;foco=-1;
    canvas.setAttribute('aria-busy','false');
    if(obj.id)registrar('usar',obj.id);
    else aviso('Destino alcançado.');
    hud();
  }
  function ir(i){
    if(pausa||alvo!==null||i<0)return;
    Efeitos.ativar();Ambiente.ativar();
    const r=M.rota(p,s,i);
    if(!r)return aviso('Sem caminho disponível. Confira o piso ou o combate.');
    alvo=M.objetos(p,s).find(o=>o.i===i)||{i};caminho=r;
    canvas.setAttribute('aria-busy','true');
    if(!r.length)chegar();else aviso('A caminho…');
  }
  const slot=()=>['jogo',p.nome,$('slot').value];
  async function salvar(ler,backup=false){
    if(alvo!==null)return aviso('Aguarde o fim do percurso.');
    const atual=s;
    $('gravar').disabled=$('continuar').disabled=true;
    try{
      const hash=await Arquivo.hash(p);
      if(s!==atual)return;
      const key=[...slot(),hash];
      if(ler){
        const salvo=await Arquivo.carregar(p,key,dados,backup);
        if(s!==atual||alvo!==null)return;
        Acao.limpar();s=salvo.s;registro=salvo.log;proximo=null;Ambiente.atualizar(p,s);hud();
        aviso(salvo.backup?'Cópia de segurança recuperada.':'Partida recuperada.');
      }else{
        await Arquivo.gravar(p,key,dados,registro);aviso('Partida salva neste navegador.');
      }
    }catch(e){falha(e);}
    finally{$('gravar').disabled=$('continuar').disabled=false;}
  }
  $('gravar').onclick=()=>salvar(false);$('continuar').onclick=()=>salvar(true);
  $('reserva').onclick=()=>salvar(true,true);
  function animar(ms,unico=false){
    if(pausa&&!unico){requestAnimationFrame(animar);return;}
    const inicioFrame=performance.now();
    if(s&&!s.combate&&s.vida>0&&alvo===null&&p.relogio&&!document.hidden){
      if(!proximo)proximo=ms+p.relogio*1000;
      if(ms>=proximo){registrar('relogio',1);proximo=ms+p.relogio*1000;hud();}
    }
    if(Acao.ativo(p,s)){
      const entrada=Acao.entrada(p,s,ms);
      if(entrada){
        registrar('arena',entrada);
        if(!s.combate)hud();
        else $('bolsa').textContent=Aventura.resumo(s,p.aventura);
      }
    }
    if(s&&alvo!==null){
      if(!mov)mov={i:caminho.shift(),inicio:ms,t:0};
      mov.t=Math.min(1,(ms-mov.inicio)/145);
      if(mov.t===1){
        registrar('passo',mov.i);mov=null;
        if(!caminho.length)chegar();
      }
    }
    C.desenhar(p,mapa(),s,mov,foco,!s&&grade,ms);
    if(s){
      const ctx=canvas.getContext('2d');
      Ambiente.desenhar(ctx,p,s,ms);
      if(Acao.ativo(p,s))Acao.desenhar(ctx,p,s,ms);else Painel.desenhar(ctx,p,s,ms);
    }
    medir(ms,performance.now()-inicioFrame);
    if(!unico)requestAnimationFrame(animar);
  }
  function pintar(){
    if(foco<0)return;
    if(especial())return;
    if(f.tipo==='mover'&&!f.id){
      f.id=mapa().objetos.find(o=>o.i===foco)?.id;
      return aviso(f.id?'Escolha a nova posição.':'Clique na base da peça.');
    }
    try{
      alterar(Atlas.pintar(p,k,foco,f));
      if(f.tipo==='mover')delete f.id;
      aviso('Mapa atualizado.');
    }catch(e){falha(e);}
  }
  canvas.oncontextmenu=e=>e.preventDefault();
  canvas.onpointerdown=e=>{
    if(s&&(s.combate||e.button!==0))return;
    foco=C.coords(e,mapa(),!!s);
    if(s)return ir(foco);
    canvas.setPointerCapture(e.pointerId);
    if(e.shiftKey||e.button!==0)return arrasto={x:e.clientX,y:e.clientY,dx:C.cam.dx,dy:C.cam.dy};
    arrasto=['.','p','~','g','borracha','arvore'].includes(f.tipo)?'pintar':null;
    pintar();
  };
  canvas.onlostpointercapture=()=>{arrasto=null;};
  canvas.onpointermove=e=>{
    if(arrasto&&arrasto!=='pintar'){
      const escala=900/canvas.getBoundingClientRect().width;
      C.cam.dx=arrasto.dx+(e.clientX-arrasto.x)*escala;C.cam.dy=arrasto.dy+(e.clientY-arrasto.y)*escala;
      return;
    }
    const m=mapa(),i=C.coords(e,m,!!s);
    if(i===foco)return;
    foco=i;$('coordenada').textContent=i<0?'':(i%m.w+1)+' × '+(Math.floor(i/m.w)+1);
    if(arrasto==='pintar'&&e.buttons&&!s)pintar();
  };
  canvas.onpointerleave=()=>{foco=-1;$('coordenada').textContent='';};
  canvas.onwheel=e=>{if(!s){e.preventDefault();zoom(C.cam.zoom*(e.deltaY<0?1.2:1/1.2));}};
  document.addEventListener('keydown',e=>{
    if(Acao.ativo(p,s)||e.target.matches('input,select,textarea')||e.ctrlKey||e.metaKey)return;
    const m=mapa(),a={ArrowLeft:-1,ArrowRight:1,ArrowUp:-m.w,ArrowDown:m.w}[e.key];
    if(!a)return;
    e.preventDefault();
    if(!s){
      if(Math.abs(a)===1)C.cam.dx-=a*55;else C.cam.dy-=Math.sign(a)*55;
    }else if(M.dist(m,s.pos,s.pos+a)===1)ir(s.pos+a);
  });
  async function iniciar(){
    await C.pronto;
    if(publicado){
      p=M.validar(JSON.parse(publicado.textContent));Midia.validar(p);
      document.title=p.nome;$('jogar').hidden=true;$('selo').textContent='RPG';
      jogar(true);
    }else{
      aviso('Pinte no piso. Use Shift e arraste para mover a câmera.');
      try{const r=await dados('rascunho');if(r){M.validar(r,false);Midia.validar(r);p=r;k=p.inicio.mapa;}}catch(e){falha(e);}
      painel();titulo();
    }
    $('jogar').disabled=false;requestAnimationFrame(animar);
  }
  let proximo=null,pausa=false,ancora=null,copia=null,camada='todos',marco=0;
  const amostras=[],intervalos=[];
  let anterior=0;
  function oficios(){
    const v=Modelos.criar();
    v.nome='Ofícios do Vale';
    v.acao=Acao.padrao();v.producao=Producao.padrao(v);v.sociedade=Sociedade.padrao(v);
    v.interface=Painel.padrao();v.ambiente=Ambiente.padrao(v);
    v.ambiente.fontes.push({id:'agua',mapa:'vila',i:44,som:'riacho',raio:6,volume:55});
    v.relogio=20;
    return v;
  }
  function editarCamadas(r,m){
    const caixa=sec(r,'Camadas e seleção');
    campo(caixa,'Copiar da camada',camada,Atlas.nomes,v=>camada=v);
    btn(caixa,'Selecionar retângulo',()=>{
      ancora=null;f={tipo:'selecionar'};aviso('Clique em dois cantos opostos para copiar.');
    });
    btn(caixa,'Colar',()=>{
      if(!copia)throw Error('Faça uma seleção primeiro.');
      f={tipo:'colar'};aviso('Escolha o primeiro canto da cópia.');
    });
    btn(caixa,'Limpar seleção',()=>{ancora=null;C.cam.selecao=null;f={tipo:'p'};});
    el(caixa,'h3','Acabamento sobre o piso');
    for(const [id,n] of Object.entries({f:'Flores',r:'Tapete',b:'Tábuas','.':'Limpar acabamento'}))
      btn(caixa,n,()=>{f={tipo:'marca',valor:id};aviso(n+' · pinte no piso.');});
    const mina=sec(r,'Galerias conectadas');
    const numero=campo(mina,'Quantidade de andares',3);
    numero.min=1;numero.max=100;
    const seed=campo(mina,'Semente','Galerias');
    btn(mina,'Posicionar entrada',()=>{
      f={tipo:'mina',total:numero.valueAsNumber,seed:seed.value};
      aviso('Clique em uma casa livre. A entrada liga os andares e mantém o caminho de volta.');
    });
  }
  function especial(){
    try{
      if(f.tipo==='mina'){
        alterar(Atlas.andares(p,k,foco,f.total,f.seed),true);f={tipo:'p'};aviso('Andares criados e ligados.');return true;
      }
      if(f.tipo==='selecionar'){
        if(ancora==null){
          ancora=foco;C.cam.selecao=new Set([foco]);aviso('Escolha o canto oposto.');
        }else{
          const a=ancora;ancora=null;
          copia=Atlas.copiar(mapa(),a,foco,camada);
          C.cam.selecao=new Set(Atlas.retangulo(mapa(),a,foco).indices);
          f={tipo:'colar'};aviso('Copiado · '+copia.w+' × '+copia.h+'. Clique para colar.');
        }
        return true;
      }
      if(f.tipo==='colar'){
        alterar(Atlas.colar(p,k,foco,copia));C.cam.selecao=null;aviso('Seleção colada.');return true;
      }
    }catch(e){falha(e);return true;}
    return false;
  }
  function medir(ms,custo){
    amostras.push(custo);if(amostras.length>120)amostras.shift();
    if(anterior&&ms-anterior<1000){intervalos.push(ms-anterior);if(intervalos.length>120)intervalos.shift();}
    anterior=ms;
    if(ms>marco){marco=ms+500;inspecionar();}
  }
  function inspecionar(){
    if($('debug').hidden)return;
    const media=a=>a.reduce((s,v)=>s+v,0)/(a.length||1);
    const ordem=amostras.slice().sort((a,b)=>a-b);
    const m=mapa(),obs=s?M.objetos(p,s):m.objetos;
    $('inspecao').textContent=[
      (1000/(media(intervalos)||1000)).toFixed(1)+' FPS · '+ordem.length+' quadros',
      'Lógica e desenho · média '+media(ordem).toFixed(2)+' ms · p95 '+(ordem[Math.floor(ordem.length*.95)]||0).toFixed(2)+' ms',
      m.id+' · '+m.w+' × '+m.h+' · '+obs.length+' entidades · '+p.mapas.length+' regiões',
      'Posição '+(s?.pos??'—')+' · alvo '+(s?.alvo??'—')+' · comandos '+registro.length,
      'Últimos comandos '+JSON.stringify(registro.slice(-4)),
      'Sob o cursor '+JSON.stringify(obs.find(o=>o.i===foco)||null),
      s?'Vencidos '+s.vitorias+' · profundidade '+s.profundidade+' · mapa '+s.mapa:'Edição'
    ].join('\n');
  }
  function ferramentas(r){
    el(r,'h3','Desempenho e depuração');
    btn(r,'Exibir ou ocultar diagnóstico',()=>{
      $('debug').hidden=!$('debug').hidden;$('debug').open=true;inspecionar();
    });
    btn(r,'Pausar ou retomar · F8',()=>{pausa=!pausa;aviso(pausa?'Pausa. F8 retoma.':'Em execução.');});
    btn(r,'Avançar quadro · F9',passarQuadro);
    const m=mapa();
    el(r,'h3','Inspecionar entidades');
    const lista=campo(r,'Região '+m.nome,m.objetos[0]?.id||'',Object.fromEntries(m.objetos.map(o=>[o.id,o.id+' · '+nomeObj(o)])),atualizar);
    const texto=el(r,'pre');
    function atualizar(valor){
      const o=m.objetos.find(o=>o.id===valor);
      texto.textContent=JSON.stringify(o||{},null,2);
      C.cam.selecao=new Set(o?[o.i]:[]);
    }
    atualizar(lista.value);
    el(r,'h3','Relógio e iluminação');
    const tempo=campo(r,'Segundos reais por 10 minutos de jogo · zero pausa o tempo',p.relogio||0);
    tempo.min=0;tempo.max=600;
    tempo.onchange=seguro(()=>alterar({...p,relogio:tempo.valueAsNumber}));
    const horaTeste=campo(r,'Hora da prévia',12);
    horaTeste.min=0;horaTeste.max=23;
    horaTeste.oninput=()=>C.cam.minuto=horaTeste.valueAsNumber*60||0;
    el(r,'p','F7 alterna métricas. F8 congela a simulação. F9 avança um quadro. Os tempos são de CPU no navegador.');
  }
  function passarQuadro(){
    pausa=true;
    const ms=(anterior||performance.now())+51;
    animar(ms,true);
  }
  document.addEventListener('keydown',e=>{
    if(e.key==='F7'){$('debug').hidden=!$('debug').hidden;$('debug').open=true;inspecionar();}
    else if(e.key==='F8'){pausa=!pausa;aviso(pausa?'Pausa. F8 retoma.':'Em execução.');}
    else if(e.key==='F9')passarQuadro();
    else return;
    e.preventDefault();
  });

  iniciar().catch(falha);
})();
