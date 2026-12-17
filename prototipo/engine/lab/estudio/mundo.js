(()=>{
  'use strict';
  const [A,C,H,E,G]=typeof module==='undefined'?[Aventura,Campo,Historia,Efeitos,VaalaraGrade]:
    ['./aventura','./campo','./historia','../efeitos','../../grade'].map(id=>require(id));
  const [X,P,S,B,U]=typeof module==='undefined'?[Acao,Producao,Sociedade,Ambiente,Painel]:['./acao','./producao','./sociedade','./ambiente','./painel'].map(n=>require(n));
  const tipos={parede:'Parede',mesa:'Mesa',cadeira:'Cadeira',lampada:'Luminária',porta:'Passagem',npc:'Morador',inimigo:'Inimigo',recurso:'Coleta',animal:'Animal',horta:'Horta',pesca:'Pesca',
    arvore:'Árvore',poltrona:'Poltrona',cama:'Cama',armario:'Armário',banco:'Banco',caixa:'Caixa',barril:'Barril',
    lareira:'Lareira',forja:'Forja',balcao:'Balcão',decoracao:'Decoração'};
  const temas={bosque:'Bosque',areia:'Areia',pedra:'Caverna',sala:'Interior'};
  const direcoes=[[1,0],[-1,0],[0,1],[0,-1]];
  const oito=[...direcoes,[1,1],[-1,1],[1,-1],[-1,-1]];
  const valido=(v,msg)=>{if(!v)throw Error(msg);};
  const id=v=>typeof v==='string'&&/^[a-zA-Z][a-zA-Z0-9_-]{0,63}$/.test(v)&&!(v in Object.prototype);
  const nome=v=>typeof v==='string'&&v.trim()&&v.length<=60;
  const int=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
  const area=(p,k)=>p.mapas.find(m=>m.id===k);
  const refs=(p,t)=>({npc:p.historia.npcs,animal:p.campo.animais,inimigo:p.aventura.inimigos,recurso:p.aventura.itens})[t];
  const dist=(m,i,j)=>Math.abs(i%m.w-j%m.w)+Math.abs(Math.floor(i/m.w)-Math.floor(j/m.w));
  function par(p,o){
    for(const m of p.mapas){
      const porta=m.objetos.find(q=>q.tipo==='porta'&&q.ref===o.ref&&q.id!==o.id);
      if(porta)return {m,porta};
    }
    throw Error('Passagem sem destino.');
  }
  const posLivre=(m,i)=>int(i,0,m.w*m.h-1)&&m.piso[i]!=='~';
  function livres(m,objetos){
    const cells=[...m.piso].map(v=>v!=='~');
    for(const o of objetos)cells[o.i]=false;
    return cells;
  }
  function validar(p,jogar=true){
    valido(p?.versao===3&&nome(p.nome)&&Array.isArray(p.mapas)&&p.mapas.length>0,'Escolha um projeto do Estúdio 3.');
    A.validar(p.aventura);C.validar(p.campo,p.aventura.itens);H.validar(p.historia,p.aventura.itens);X.validar(p);P.validar(p);B.validar(p);U.validar(p);if(p.relogio!=null)valido(int(p.relogio,0,600),'Intervalo do relógio inválido.');S.validar(p,jogar);E.validar(p.efeitos);
    for(const k of ['historia','combate','campo','comercio','oficina'])valido(typeof p.modulos?.[k]==='boolean','Módulos inválidos.');
    valido(Array.isArray(p.midia)&&p.sons&&typeof p.sons==='object','Biblioteca inválida.');
    const sprites=new Set(['','verde']);
    for(const a of p.midia){
      valido(id(a.id)&&!sprites.has(a.id)&&nome(a.nome)&&int(a.colunas,1,64)&&int(a.altura,8,200)&&
        typeof a.src==='string'&&/^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/]+=*$/.test(a.src),'Imagem inválida.');
      sprites.add(a.id);
    }
    for(const [k,v] of Object.entries(p.sons))valido(['coleta','passo','viagem','conversa','combate','vitoria','musica'].includes(k)&&
      typeof v==='string'&&/^data:audio\/(mpeg|wav|ogg|x-wav);base64,[A-Za-z0-9+/]+=*$/.test(v),'Som inválido.');
    for(const img of [p.heroi,p.andar])if(img)valido(p.midia.some(a=>a.id===img),'Imagem de personagem ausente.');
    if(p.metaColeta)valido(['fruta','minerio'].includes(p.metaColeta.id)&&int(p.metaColeta.meta,1,80),'Meta inválida.');
    const ids=new Set(),portas=new Map(),npcs=new Set();
    const unico=k=>{valido(id(k)&&!ids.has(k),'Identificador inválido ou repetido.');ids.add(k);};
    for(const m of p.mapas){
      unico(m.id);
      if(m.luz!=null)valido(int(m.luz,0,85),'Use escuridão entre 0 e 85.');
      valido(nome(m.nome)&&Object.hasOwn(temas,m.tema)&&int(m.w,5,192)&&int(m.h,5,192)&&typeof m.piso==='string'&&
        m.piso.length===m.w*m.h&&/^[.p~g]+$/.test(m.piso)&&Array.isArray(m.objetos),'Confira o formato da região.');
      if(m.marca!=null)valido(typeof m.marca==='string'&&m.marca.length===m.piso.length&&/^[.rfb]+$/.test(m.marca),'Camada inválida.');
      if(m.nivel!=null)valido(int(m.nivel,1,100)&&id(m.raiz)&&typeof m.semente==='string','Andar inválido.');
      const ocupadas=new Set();
      function reservar(i){
        valido(posLivre(m,i)&&!ocupadas.has(i),'Posições sobrepostas ou inválidas em '+m.nome);ocupadas.add(i);
      }
      if(m.id===p.inicio.mapa)reservar(p.inicio.i);
      for(const o of m.objetos){
        if(o.facho!=null)valido(int(o.facho,40,420)&&typeof o.cor==='string'&&/^#[a-f0-9]{6}$/i.test(o.cor),'Fonte de luz inválida.');
        if(o.giro!=null)valido(int(o.giro,0,3),'Orientação inválida.');
        unico(o.id);reservar(o.i);
        valido(typeof o.tipo==='string'&&Object.hasOwn(tipos,o.tipo)&&sprites.has(o.arte)&&typeof o.ref==='string','Peça inválida em '+m.nome);
        const op=refs(p,o.tipo);
        if(op)valido(op.some(r=>r.id===o.ref),'Referência ausente em '+m.nome+' · '+o.ref);
        if(o.tipo==='npc'){
          valido(!npcs.has(o.ref),'Cada personagem deve ter apenas uma posição principal.');
          npcs.add(o.ref);
          if(o.b!=null)reservar(o.b);
        }
        if(o.tipo==='porta'){
          valido(id(o.ref),'Ligação inválida.');
          if(m.tema==='sala'&&!o.escada)valido(o.i>=m.w*(m.h-1),'Coloque a saída na frente da sala.');
          if(!portas.has(o.ref))portas.set(o.ref,[]);
          portas.get(o.ref).push(m.id);
        }
      }
      if(jogar){
        const cells=livres(m,m.objetos);
        for(const o of m.objetos)if(o.tipo==='npc'&&o.b!=null)cells[o.b]=false;
        const a=m.id===p.inicio.mapa?p.inicio.i:cells.indexOf(true);
        valido(a>=0,'Sem espaço em '+m.nome);
        const {list}=G.buscar(m.w,m.h,cells,a,null,direcoes);
        const acesso=new Set();
        for(const i of list)for(const j of [i+1,i-1,i+m.w,i-m.w])if(dist(m,i,j)===1)acesso.add(j);
        for(const o of m.objetos){
          if(['parede','lampada','mesa','cadeira','arvore','decoracao','lareira','banco','barril','poltrona','caixa','armario'].includes(o.tipo))continue;
          valido(acesso.has(o.i)&&(o.b==null||acesso.has(o.b)),m.nome+' · '+tipos[o.tipo]+' sem acesso na coluna '+(o.i%m.w+1)+', linha '+(1+Math.floor(o.i/m.w)));
        }
      }
    }
    valido(area(p,p.inicio.mapa),'Início sem mapa.');
    for(const a of portas.values())valido(a.length===2&&a[0]!==a[1],'Toda passagem deve conectar duas regiões distintas.');
    if(jogar){
      const vistos=new Set([p.inicio.mapa]);
      for(const k of vistos)for(const a of portas.values())if(a.includes(k))for(const v of a)vistos.add(v);
      valido(vistos.size===p.mapas.length,'Conecte todas as regiões ao início.');
      if(p.modulos.historia&&!S.grafo(p))for(const q of p.historia.missoes){
        valido(npcs.has(q.npc),'Posicione o morador da missão '+q.titulo);
        if(/^(amizade|fala):/.test(q.campo))valido(npcs.has(q.campo.split(':')[1]),'Posicione o personagem da condição de '+q.titulo);
        if(q.campo==='vitorias')valido(p.modulos.combate&&p.mapas.some(m=>m.objetos.some(o=>o.tipo==='inimigo')),'A missão exige combate.');
        if(q.campo==='pescados'||q.campo==='coletasAnimais'){
          const tipo=q.campo==='pescados'?'pesca':'animal';
          valido(p.modulos.campo&&p.mapas.some(m=>m.objetos.some(o=>o.tipo===tipo)),'A missão exige '+tipos[tipo]+'.');
        }
        if(q.campo==='colheitas')valido(p.modulos.campo&&p.mapas.some(m=>m.objetos.some(o=>o.tipo==='horta')),'A missão exige uma horta.');
      }
    }
    return p;
  }
  function iniciar(p){
    validar(p);
    const s={guardioes:[],minuto:480,profundidade:0,...A.iniciar(p.aventura),...C.iniciar(p.campo),...H.iniciar(p.historia,p.aventura.itens),
      mapa:p.inicio.mapa,pos:p.inicio.i,alvo:null,retornos:{},removidos:[],visitados:[p.inicio.mapa]};
    P.iniciar(p,s);S.iniciar(p,s);return s;
  }
  function objetos(p,s){
    const ativos=p.modulos;
    const m=area(p,s.mapa),lista=m.objetos.filter(o=>!s.removidos.includes(o.id)&&
      (ativos.campo||!['animal','horta','pesca'].includes(o.tipo))&&(ativos.historia||o.tipo!=='npc')&&
      (ativos.combate||o.tipo!=='inimigo'));
    return S.objetos(p,s,m,lista)??lista.map(o=>o.tipo==='npc'&&o.b!=null&&H.posicao(s,p.historia,o.ref)?{...o,i:o.b}:o);
  }
  function rota(p,s,i){
    const m=area(p,s.mapa);
    if(s.combate||s.vida<=0||!posLivre(m,i))return null;
    const obs=objetos(p,s),cells=livres(m,obs);
    const {prev,list}=G.buscar(m.w,m.h,cells,s.pos,cells[i]?i:null,p.acao?oito:direcoes);
    let fim=cells[i]?i:list.find(k=>dist(m,k,i)===1);
    if(fim===undefined||prev[fim]===-1)return null;
    const r=[];
    for(;fim!==s.pos;fim=prev[fim])r.push(fim);
    return r.reverse();
  }
  function perto(p,s){
    return objetos(p,s).find(o=>o.id===s.alvo&&dist(area(p,s.mapa),s.pos,o.i)===1);
  }
  function opcoes(p,s){
    if(s.vida<=0)return [{id:'dormir',nome:'Recuperar',grupo:'Descanso'}];
    const localAtual=perto(p,s)?.tipo;
    const lista=A.opcoes(s,p.aventura).filter(a=>((p.modulos.comercio&&localAtual==='balcao')||a.grupo!=='Loja')&&
      ((p.modulos.oficina&&localAtual==='forja')||a.grupo!=='Oficina'))
      .map(a=>({...a,id:'a/'+a.id}));
    if(s.combate)return X.ativo(p,s)?[]:lista;
    const o=perto(p,s);
    let local=[];
    if(o?.tipo==='npc')local=H.opcoes(s,p.historia,o.ref).map(a=>({...a,id:'h/'+a.id}));
    if(o&&['horta','pesca','animal'].includes(o.tipo))local=C.opcoes(s,p.campo,o.id,o.tipo,o.ref).map(a=>({...a,id:'c/'+a.id}));
    return P.opcoes(p,s,o,[...S.opcoes(p,s,o),...local,{id:'esperar',nome:'Esperar 1 h',grupo:'Descanso'},{id:'dormir',nome:'Dormir',grupo:'Descanso'},...lista]);
  }
  function dormir(p,s){
    const msg=[P.antesDormir(p,s),C.dormir(s,p.campo),P.depoisDormir(p,s)].filter(Boolean).join(' · ');
    s.minuto=480;S.tick(p,s);
    A.acao(s,p.aventura,'recuperar');
    const manter=new Set(p.mapas.filter(m=>m.nivel).flatMap(m=>m.objetos.map(o=>o.id)));
    s.removidos=s.removidos.filter(id=>manter.has(id));
    const m=area(p,s.mapa),cells=livres(m,objetos(p,s));
    if(!cells[s.pos])s.pos=cells.findIndex((v,i)=>v&&dist(m,s.pos,i)===1);
    if(s.pos<0)s.pos=cells.indexOf(true);
    if(!perto(p,s))s.alvo=null;
    return msg;
  }
  function usar(p,s,o){
    s.alvo=o.id;
    switch(o.tipo){
      case 'porta':{
        const {m,porta}=par(p,o),ant=s.pos;
        const origem=s.mapa;s.mapa=m.id;
        const cells=livres(m,objetos(p,s)),volta=s.retornos[porta.id];
        s.pos=cells[volta]&&dist(m,volta,porta.i)===1?volta:cells.findIndex((v,i)=>v&&dist(m,i,porta.i)===1);
        if(s.pos<0){s.mapa=origem;s.pos=ant;return 'Passagem ocupada. Aguarde a saída do morador.';}
        s.profundidade=Math.max(s.profundidade,m.nivel||0);
        s.retornos[o.id]=ant;s.alvo=null;
        if(!s.visitados.includes(m.id))s.visitados.push(m.id);
        return 'Chegada · '+m.nome;
      }
      case 'recurso':
        s.itens[o.ref]=(s.itens[o.ref]||0)+1;
        s.removidos.push(o.id);s.alvo=null;
        if(p.metaColeta&&s.itens[p.metaColeta.id]>=p.metaColeta.meta)s.venceu=true;
        return '+1 '+refs(p,'recurso').find(a=>a.id===o.ref).nome;
      case 'inimigo':{const msg=A.encontrar(s,p.aventura,o.ref);X.iniciar(p,s);return msg;}
      case 'cama':return dormir(p,s);
      case 'npc':return H.acao(s,S.dialogos(p),'conversar',o.ref);
      default:return tipos[o.tipo];
    }
  }
  function executar(p,s,[tipo,arg]){
    const m=area(p,s.mapa);
    let msg='';
    if(tipo==='passo'){
      const dx=arg%m.w-s.pos%m.w,dy=Math.floor(arg/m.w)-Math.floor(s.pos/m.w);
      const obs=objetos(p,s),livre=i=>posLivre(m,i)&&!obs.some(o=>o.i===i);
      const diagonal=p.acao&&Math.abs(dx)===1&&Math.abs(dy)===1&&livre(s.pos+dx)&&livre(s.pos+dy*m.w);
      valido(!s.combate&&s.vida>0&&(dist(m,s.pos,arg)===1||diagonal)&&livre(arg),'Passo bloqueado.');
      s.pos=arg;s.alvo=null;return '';
    }
    if(tipo==='arena'){
      valido(X.ativo(p,s),'Sem combate em tempo real.');
      const antes=s.vitorias,alvo=s.alvo;
      msg=X.passo(p,s,arg);
      if(s.vitorias>antes&&alvo){s.removidos.push(alvo);s.alvo=null;}
      if(s.combate)return msg||'';
    }else if(tipo==='relogio'){
      valido(!s.combate&&s.vida>0&&int(arg,1,144),'Relógio indisponível.');
      for(let i=0;i<arg;i++){
        s.minuto+=10;
        if(s.minuto>=1440){s.minuto=0;msg=dormir(p,s);}
        else S.tick(p,s);
      }
    }else if(tipo==='usar'){
      valido(!s.combate&&s.vida>0,'Interação indisponível.');
      const o=objetos(p,s).find(v=>v.id===arg);
      valido(o&&dist(m,s.pos,o.i)===1,'Fora de alcance.');
      msg=usar(p,s,o);
    }else{
      valido(tipo==='acao'&&opcoes(p,s).some(a=>a.id===arg),'Ação indisponível.');
      const o=perto(p,s),antes=s.vitorias;
      if(arg==='esperar')return executar(p,s,['relogio',6]);
      const tratado=P.acao(p,s,o,arg);
      if(tratado!=null)msg=tratado;
      else if(arg==='dormir')msg=dormir(p,s);
      else if(arg.startsWith('soc/'))msg=S.acao(p,s,o,arg);
      else if(arg.startsWith('a/'))msg=A.acao(s,p.aventura,arg.slice(2));
      else if(arg.startsWith('c/'))msg=C.acao(s,p.campo,arg.slice(2),o.id,o.tipo,o.ref);
      else msg=H.acao(s,S.dialogos(p),arg.slice(2),o.ref);
      if(s.vitorias>antes&&o?.tipo==='inimigo'){s.removidos.push(o.id);s.alvo=null;}
    }
    if(m.nivel&&!s.guardioes.includes(m.nivel)&&m.objetos.some(o=>o.chefe&&s.removidos.includes(o.id)))s.guardioes.push(m.nivel);
    const evento=p.modulos.historia?H.avaliar(s,p.historia):'';
    return [msg,evento,S.avaliar(p,s)].filter(Boolean).join(' · ');
  }
  function retomar(p,log){
    valido(Array.isArray(log),'Gravação inválida.');
    const s=iniciar(p);
    for(const cmd of log)executar(p,s,cmd);
    return s;
  }
  const api={tipos,temas,refs,area,dist,par,validar,iniciar,objetos,rota,perto,opcoes,executar,retomar};
  if(typeof module!=='undefined')module.exports=api;else globalThis.Mundo=api;
})();
