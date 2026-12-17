(() => {
  'use strict';
  const G = typeof module === 'undefined' ? globalThis.VaalaraGrade : require('../../grade');
  const direcoes = [[1,0],[-1,0],[0,1],[0,-1]];
  const modos = {ficar:'Ficar no destino',andar:'Passear nas proximidades',voltar:'Ir e voltar ao ponto inicial'};
  const mapa = (p,id) => p.mapas.find(m => m.id===id);
  const pessoa = (p,id) => p.historia.npcs.find(n => n.id===id);
  const no = (p,id) => p.sociedade.nos.find(n => n.id===id);
  const grafo = p => !!(p.modulos.historia && p.sociedade?.inicio);
  const dialogos = p => grafo(p) ? {...p.historia,missoes:[]} : p.historia;
  const horario = (minuto,mapa,i,modo='ficar',marca='') => ({minuto,mapa,i,modo,marca});
  const escolha = (id,nome,destino,campo='sempre',ouro=0) =>
    ({id,nome,destino,campo,meta:1,ouro,item:'',quantidade:0,amizade:1});
  function moradores(p) {
    const lista = new Map();
    for (const m of p.mapas) for (const o of m.objetos)
      if (o.tipo==='npc') lista.set(o.ref,{o,mapa:m.id,i:o.i});
    return lista;
  }
  function padrao(p) {
    const origens = moradores(p);
    const [a,b=a] = origens.keys();
    if (!a) throw Error('Posicione um personagem no mapa para criar a história.');
    const base = origens.get(b), loja = mapa(p,'loja');
    const rotinas = [];
    if (loja && loja.w===7 && loja.h===6 && !loja.objetos.some(o => o.i===17) && loja.piso[17]!=='~') {
      rotinas.push({npc:b,horarios:[
        horario(480,base.mapa,base.i),horario(540,loja.id,17),
        horario(1020,base.mapa,base.i,'andar'),horario(1140,base.mapa,base.i)
      ]});
    }
    return {inicio:'convite',rotinas,nos:[
      {id:'convite',npc:a,titulo:'O futuro da vila',texto:'Onde vamos investir primeiro?',escolhas:[
        escolha('feira','Abrir uma feira','preparar'),escolha('trilha','Reparar a ponte','planejar')
      ]},
      {id:'preparar',npc:b,titulo:'Mostre uma fruta',texto:'Precisamos provar a primeira safra.',escolhas:[
        escolha('entrega','Apresentar a fruta','bancas','item:fruta',5)
      ]},
      {id:'planejar',npc:b,titulo:'Mostre uma madeira',texto:'Vamos escolher uma boa viga.',escolhas:[
        escolha('mapa','Mostrar a madeira','ponte','item:madeira',8)
      ]},
      {id:'bancas',npc:'',titulo:'Feira inaugurada',texto:'A praça ganhou novas bancas.',escolhas:[]},
      {id:'ponte',npc:'',titulo:'Caminho aberto',texto:'A ponte voltou a ligar as duas margens.',escolhas:[]}
    ]};
  }
  const int = (x,min,max) => Number.isInteger(x) && x>=min && x<=max;
  const texto = (s,max) => typeof s==='string' && s.trim() && s.length<=max && !/[<>]/.test(s);
  function exigir(ok,msg) { if (!ok) throw Error(msg); }
  function registro(obj,chaves) {
    exigir(obj && typeof obj==='object' && !Array.isArray(obj) && Object.keys(obj).length===chaves.length &&
      chaves.every(k => Object.hasOwn(obj,k)),'Campos ausentes ou desconhecidos em Sociedade.');
  }
  function unico(ids,id) {
    exigir(typeof id==='string' && /^[a-z][a-z0-9_-]{0,39}$/.test(id) && !(id in Object.prototype) && !ids.has(id),
      'Identificador de nó ou escolha inválido ou repetido.');
    ids.add(id);
  }
  function condicoes(p) {
    const op = new Map(Object.entries({sempre:'Livre',dia:'Dia',ouro:'Ouro',nivel:'Nível',colheitas:'Colheitas',
      vitorias:'Vitórias',equipado:'Arma equipada'}));
    for (const item of p.aventura.itens) op.set('item:'+item.id,'Mochila · '+item.nome);
    for (const id of moradores(p).keys()) op.set('amizade:'+id,'Amizade · '+pessoa(p,id).nome);
    return op;
  }
  const vizinhos = (m,i) => [i-1,i+1,i-m.w,i+m.w].filter(j => j>=0 && j<m.w*m.h &&
    (Math.abs(i-j)===m.w || Math.floor(i/m.w)===Math.floor(j/m.w)));
  // Reserva as duas posições dos moradores legados e as bases de recursos que renascem ao dormir.
  function rede(p,s) {
    const movem = new Set(p.sociedade.rotinas.map(r => r.npc));
    const areas = new Map(), portas = new Map();
    for (const m of p.mapas) {
      const livres = [...m.piso].map(v => v!=='~');
      const area = {m,livres,passagens:[]};
      areas.set(m.id,area);
      for (const o of m.objetos) {
        if (o.tipo==='npc' && movem.has(o.ref)) continue;
        livres[o.i] = false;
        if (o.tipo==='npc' && o.b!=null) livres[o.b] = false;
        if (o.tipo==='porta') {
          const outro = portas.get(o.ref);
          if (outro) {
            area.passagens.push({i:o.i,saida:outro.i,para:outro.area});
            outro.area.passagens.push({i:outro.i,saida:o.i,para:area});
          } else portas.set(o.ref,{area,i:o.i});
        }
      }
    }
    if (s) {
      for (const pos of Object.values(s.sociedade.posicoes)) areas.get(pos.mapa).livres[pos.i]=false;
      if (areas.has(s.mapa)) areas.get(s.mapa).livres[s.pos]=false;
    }
    return areas;
  }
  function primeiro(prev,inicio,i) {
    while (i!==inicio && prev[i]!==inicio) i=prev[i];
    return i;
  }
  // Uma busca por entrada alcançável. Cruzar uma porta exige estar numa célula vizinha.
  function passo(areas,origem,destino) {
    const fila = [{area:areas.get(origem.mapa),i:origem.i,inicial:null}];
    const vistos = new Set();
    for (const {area,i,inicial} of fila) {
      const {m,livres,passagens} = area;
      const chave = m.id+':'+i;
      if (vistos.has(chave)) continue;
      const {prev,list} = G.buscar(m.w,m.h,livres,i,null,direcoes);
      for (const j of list) vistos.add(m.id+':'+j);
      if (m.id===destino.mapa && prev[destino.i]>=0)
        return inicial || {mapa:m.id,i:primeiro(prev,i,destino.i)};
      for (const {i:porta,saida,para} of passagens) {
        const acessos = vizinhos(m,porta);
        const vizinho = acessos.includes(i) ? i : acessos.find(j => prev[j]>=0);
        if (vizinho==null) continue;
        for (const j of vizinhos(para.m,saida)) {
          if (!para.livres[j]) continue;
          const proximo = vizinho===i ? {mapa:para.m.id,i:j} : {mapa:m.id,i:primeiro(prev,i,vizinho)};
          fila.push({area:para,i:j,inicial:inicial || proximo});
        }
      }
    }
    return null;
  }
  function validar(p,jogar=true) {
    if (!Object.hasOwn(p,'sociedade')) return;
    const c = p.sociedade;
    registro(c,['inicio','nos','rotinas']);
    exigir(Array.isArray(c.nos) && c.nos.length<=48 && Array.isArray(c.rotinas) && c.rotinas.length<=24,
      'Use até 48 nós e 24 itinerários.');
    const origens = moradores(p), campos = condicoes(p);
    const ids = new Set(), marcas = new Set();
    for (const n of c.nos) {
      registro(n,['id','npc','titulo','texto','escolhas']);
      unico(ids,n.id);
      exigir(texto(n.titulo,80) && texto(n.texto,240) && Array.isArray(n.escolhas) && n.escolhas.length<=8,
        'Confira título, texto e escolhas do nó '+n.id+'.');
      exigir(n.escolhas.length ? origens.has(n.npc) : n.npc==='','Confira o personagem ou final de '+n.titulo+'.');
      for (const e of n.escolhas) {
        registro(e,['id','nome','destino','campo','meta','ouro','item','quantidade','amizade']);
        unico(marcas,e.id);
        exigir(texto(e.nome,80) && campos.has(e.campo) && int(e.meta,1,['sempre','equipado'].includes(e.campo)?1:9999),
          'Condição inválida em '+n.titulo+'.');
        exigir(int(e.ouro,0,9999) && int(e.amizade,-99,99) && (e.item==='' ? e.quantidade===0 :
          p.aventura.itens.some(i => i.id===e.item) && int(e.quantidade,1,999)),'Prêmio inválido em '+n.titulo+'.');
      }
    }
    const vistos = new Set(), pilha = new Set();
    function visitar(id) {
      exigir(ids.has(id),'Destino de escolha inexistente.');
      exigir(!pilha.has(id),'Há um ciclo no grafo. Cada caminho precisa chegar a um final.');
      if (vistos.has(id)) return;
      vistos.add(id);
      pilha.add(id);
      for (const e of no(p,id).escolhas) visitar(e.destino);
      pilha.delete(id);
    }
    if (c.inicio!=='') {
      visitar(c.inicio);
      exigir(no(p,c.inicio).escolhas.length,'O início deve ter pelo menos uma escolha.');
      if (jogar) exigir(vistos.size===ids.size,'Ligue todos os nós ao início antes de jogar.');
    }
    for (const id of ids) visitar(id);
    const agendados = new Set();
    for (const r of c.rotinas) {
      registro(r,['npc','horarios']);
      exigir(origens.has(r.npc) && !agendados.has(r.npc) && Array.isArray(r.horarios) &&
        int(r.horarios.length,1,24),'Escolha um morador posicionado e de 1 a 24 horários por itinerário.');
      agendados.add(r.npc);
    }
    const areas = c.rotinas.length ? rede(p) : null;
    for (const r of c.rotinas) {
      const horas = new Set();
      for (const h of r.horarios) {
        registro(h,['minuto','mapa','i','modo','marca']);
        const area = areas.get(h.mapa);
        exigir(int(h.minuto,0,1439) && !horas.has(h.minuto) && typeof h.modo==='string' && Object.hasOwn(modos,h.modo)
          && (h.marca==='' || marcas.has(h.marca)),'Confira horários, comportamentos e escolhas do itinerário.');
        horas.add(h.minuto);
        exigir(area && int(h.i,0,area.livres.length-1) && area.livres[h.i],'Selecione uma célula livre no destino.');
        if (jogar) {
          exigir(passo(areas,origens.get(r.npc),h),'Destino sem acesso para '+pessoa(p,r.npc).nome+' em '+area.m.nome+'.');
          exigir(vizinhos(area.m,h.i).some(j => area.livres[j]),'O morador não poderá receber visitas nesse destino.');
        }
      }
    }
  }
  function iniciar(p,s) {
    if (!p.sociedade || !p.modulos.historia) return;
    const origens = moradores(p), posicoes = {};
    for (const r of p.sociedade.rotinas) {
      const {mapa,i} = origens.get(r.npc);
      posicoes[r.npc] = {mapa,i,retorno:false,horario:-1};
    }
    s.sociedade = {no:p.sociedade.inicio,decisoes:[],marcas:[],posicoes,final:'',aviso:''};
  }
  function objetos(p,s,m,lista) {
    if (!s.sociedade || !p.sociedade?.rotinas.length) return null;
    const posicoes = s.sociedade.posicoes;
    const saida = lista.filter(o => o.tipo!=='npc' || !Object.hasOwn(posicoes,o.ref)).map(o => {
      if (o.tipo!=='npc' || o.b==null || !pessoa(p,o.ref).rotina[(s.dia-1)%2]) return o;
      return {...o,i:o.b};
    });
    const origens = moradores(p);
    for (const [id,pos] of Object.entries(posicoes))
      if (pos.mapa===m.id) saida.push({...origens.get(id).o,i:pos.i});
    return saida;
  }
  function tick(p,s) {
    if (!s.sociedade || !p.sociedade.rotinas.length) return '';
    const areas = rede(p,s), origens = moradores(p);
    for (const r of p.sociedade.rotinas) {
      const pos = s.sociedade.posicoes[r.npc];
      const validos = r.horarios.filter(h => !h.marca || s.sociedade.marcas.includes(h.marca))
        .sort((a,b) => a.minuto-b.minuto);
      const h = validos.filter(h => h.minuto<=s.minuto).at(-1) || validos.at(-1);
      if (!h) continue;
      if (h.minuto!==pos.horario) {
        pos.horario = h.minuto;
        pos.retorno = false;
      }
      const area = areas.get(pos.mapa);
      const chegou = alvo => pos.mapa===alvo.mapa && pos.i===alvo.i;
      let alvo = pos.retorno ? origens.get(r.npc) : h;
      if (chegou(alvo)) {
        if (h.modo==='ficar') continue;
        if (h.modo==='voltar') {
          pos.retorno = !pos.retorno;
          alvo = pos.retorno ? origens.get(r.npc) : h;
        } else {
          const livres = vizinhos(area.m,pos.i).filter(i => area.livres[i]);
          if (!livres.length) continue;
          alvo = {mapa:pos.mapa,i:livres[(s.dia+Math.floor(s.minuto/10))%livres.length]};
        }
      }
      const novo = passo(areas,pos,alvo);
      if (!novo) continue;
      area.livres[pos.i] = true;
      Object.assign(pos,novo);
      areas.get(pos.mapa).livres[pos.i] = false;
    }
    return '';
  }
  function atende(s,e) {
    const [tipo,id] = e.campo.split(':');
    if (tipo==='sempre') return true;
    if (tipo==='item') return (s.itens[id] || 0)>=e.meta;
    if (tipo==='amizade') return s.relacoes[id].amizade>=e.meta;
    return Number(s[tipo])>=e.meta;
  }
  function opcoes(p,s,o) {
    if (!grafo(p) || !s.sociedade || s.venceu || s.combate || s.vida<=0 || o?.tipo!=='npc') return [];
    const n = no(p,s.sociedade.no);
    if (n.npc!==o.ref) return [];
    const m = mapa(p,s.mapa);
    const lista = objetos(p,s,m,m.objetos);
    const alvo = (lista || m.objetos).find(v => v.id===o.id);
    if (alvo?.tipo!=='npc' || alvo.ref!==o.ref || !vizinhos(m,o.i).includes(s.pos)) return [];
    const i = !lista && alvo.b!=null && pessoa(p,o.ref).rotina[(s.dia-1)%2] ? alvo.b : alvo.i;
    if (i!==o.i) return [];
    return n.escolhas.filter(e => atende(s,e)).map(e => ({id:'soc/'+e.id,nome:e.nome,grupo:n.texto}));
  }
  function acao(p,s,o,id) {
    if (!opcoes(p,s,o).some(a => a.id===id)) return 'Escolha indisponível.';
    const st = s.sociedade, n = no(p,st.no), e = n.escolhas.find(v => 'soc/'+v.id===id);
    const alvo = no(p,e.destino);
    const ouro = s.ouro+e.ouro, total = e.item ? (s.itens[e.item] || 0)+e.quantidade : 0;
    if (!Number.isSafeInteger(ouro) || !Number.isSafeInteger(total)) return 'Sem espaço para o prêmio.';
    s.ouro = ouro;
    if (e.item) s.itens[e.item] = total;
    const rel = s.relacoes[o.ref];
    rel.amizade = Math.max(0,rel.amizade+e.amizade);
    st.decisoes.push({no:n.id,escolha:e.id});
    st.marcas.push(e.id);
    st.no = alvo.id;
    if (!alvo.escolhas.length) {
      st.final = alvo.id;
      s.venceu = true;
    }
    st.aviso = alvo.texto;
    return e.nome+(e.ouro?' · +'+e.ouro+' ouro':'')+(e.item?' · +'+e.quantidade+' '+e.item:'');
  }
  function avaliar(p,s) {
    if (!s.sociedade?.aviso) return '';
    const msg = s.sociedade.aviso;
    s.sociedade.aviso = '';
    return msg;
  }
  function resumo(p,s) {
    if (!grafo(p) || !s.sociedade) return '';
    const n = no(p,s.sociedade.no);
    if (!n.npc) return n.titulo+' · '+n.texto;
    const local = s.sociedade.posicoes[n.npc] || moradores(p).get(n.npc);
    const pistas = n.escolhas.filter(e => !atende(s,e)).map(e => condicoes(p).get(e.campo)+' '+e.meta);
    return n.titulo+' · '+pessoa(p,n.npc).nome+' em '+mapa(p,local.mapa).nome+(pistas.length?' · '+pistas.join(' / '):'');
  }
  function montar(el,projeto,onChange) {
    let p = projeto, selecionado = p.sociedade?.inicio, aberto = '';
    function criar(pai,tag,t='') {
      const e = document.createElement(tag);
      e.textContent=t;
      pai.append(e);
      return e;
    }
    function botao(pai,nome,fn) {
      const b = criar(pai,'button',nome);
      b.type = 'button';
      b.onclick = fn;
      return b;
    }
    function mudar(fn) {
      const novo = structuredClone(p);
      try {
        fn(novo.sociedade,novo);
        validar(novo,false);
        onChange(novo);
        p = novo;
        desenhar();
      } catch (erro) {
        desenhar();
        const msg = criar(el,'p',erro.message);
        msg.setAttribute('role','alert');
        msg.scrollIntoView({block:'nearest'});
      }
    }
    function campo(pai,titulo,valor,op,fn) {
      const label = criar(pai,'label',titulo);
      const lista = op instanceof Map;
      const input = criar(label,lista?'select':'input');
      if (lista) {
        for (const [v,nome] of op) criar(input,'option',nome).value=v;
      } else if (Array.isArray(op)) {
        input.type='number';
        [input.min,input.max]=op;
      } else if (op==='hora') input.type='time';
      else input.maxLength=op;
      input.value=valor;
      input.required=!lista;
      input.onchange = () => {
        if (input.reportValidity()) mudar(c => fn(c,typeof valor==='number'?Number(input.value):input.value));
      };
    }
    function idLivre(lista,prefixo) {
      let i=1;
      while (lista.some(v => v.id===prefixo+i)) i++;
      return prefixo+i;
    }
    function diagrama(c) {
      const caixa = criar(el,'div');
      caixa.style.cssText='overflow:auto;max-height:330px;margin:8px 0;border:1px solid #80644b';
      const plano = criar(caixa,'div');
      const pontos = new Map(), filas = [];
      const fila = c.inicio ? [[c.inicio,0]] : [];
      for (const n of c.nos) {
        if (!pontos.has(n.id) && !fila.length) fila.push([n.id,0]);
        while (fila.length) {
          const [id,nivel] = fila.shift();
          if (pontos.has(id)) continue;
          const coluna = filas[nivel] || 0;
          filas[nivel] = coluna+1;
          pontos.set(id,{x:8+coluna*151,y:8+nivel*88});
          for (const e of no(p,id).escolhas) fila.push([e.destino,nivel+1]);
        }
      }
      const w = Math.max(1,...filas)*151+8, h = filas.length*88+8;
      plano.style.cssText='position:relative;width:'+w+'px;height:'+h+'px';
      const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
      svg.setAttribute('width',w); svg.setAttribute('height',h);
      plano.append(svg);
      for (const n of c.nos) {
        const {x,y} = pontos.get(n.id);
        for (const e of n.escolhas) {
          const fim = pontos.get(e.destino);
          const seta = document.createElementNS(svg.namespaceURI,'path');
          const ax=x+66,ay=y+54,bx=fim.x+66,by=fim.y;
          seta.setAttribute('d','M'+ax+' '+ay+' C'+ax+' '+(ay+22)+' '+bx+' '+(by-22)+' '+bx+' '+by+
            ' m-4 -7 l4 7 4 -7');
          seta.setAttribute('fill','none');
          seta.setAttribute('stroke',selecionado===n.id?'#ffc870':'#8fafa1');
          seta.setAttribute('stroke-width',2);
          svg.append(seta);
        }
        const titulo = (n.id===c.inicio?'▶ ':!n.npc?'◆ ':'')+n.titulo;
        const b = botao(plano,titulo,() => {selecionado=n.id; desenhar();});
        b.style.cssText='position:absolute;overflow:hidden;left:'+x+'px;top:'+y+'px;width:133px;height:54px';
        b.title=titulo;
        b.setAttribute('aria-pressed',String(selecionado===n.id));
        if (selecionado===n.id) {
          caixa.scrollTop=Math.max(0,y-90);
          caixa.scrollLeft=Math.max(0,x-80);
        }
      }
    }
    function editorNos(c,atores) {
      criar(el,'h4','Grafo de missões');
      const nos = c.nos;
      const inicio = new Map([['','Missões lineares'],...nos.filter(n => n.npc).map(n => [n.id,n.titulo])]);
      campo(el,'Início',c.inicio,inicio,(v,k) => {v.inicio=k; selecionado=k;});
      if (!nos.length) {
        botao(el,'Criar grafo de exemplo',v => {
          const ex = padrao(p);
          v.nos=ex.nos; v.inicio=selecionado=ex.inicio;
        });
        return;
      }
      if (!no(p,selecionado)) selecionado=nos[0].id;
      criar(el,'p','▶ Início · ◆ Final. Clique em um nó para editar. Ligue todos antes de jogar.');
      diagrama(c);
      function novo(v) {
        const id=idLivre(v.nos,'no');
        v.nos.push({id,npc:'',titulo:'Novo final '+id,texto:'A jornada termina aqui.',escolhas:[]});
        return id;
      }
      if (nos.length<48) botao(el,'Adicionar nó',() => mudar(v => {selecionado=novo(v);}));
      const i = nos.findIndex(n => n.id===selecionado), n = nos[i];
      const grupo = criar(el,'fieldset');
      criar(grupo,'legend',n.npc?'Missão':'Final');
      campo(grupo,'Título',n.titulo,80,(v,k) => v.nos[i].titulo=k);
      campo(grupo,'Texto',n.texto,240,(v,k) => v.nos[i].texto=k);
      if (n.npc) campo(grupo,'Personagem',n.npc,atores,(v,k) => v.nos[i].npc=k);
      const destinos = new Map(nos.filter(t => t!==n).map(t => [t.id,t.titulo]));
      const itens = new Map([['','Nenhum'],...p.aventura.itens.map(it => [it.id,it.nome])]);
      n.escolhas.forEach((e,j) => {
        const box=criar(grupo,'fieldset');
        criar(box,'legend','Escolha '+(j+1));
        const gravar = k => (v,x) => v.nos[i].escolhas[j][k]=x;
        campo(box,'Resposta',e.nome,80,gravar('nome'));
        campo(box,'Próximo nó',e.destino,destinos,gravar('destino'));
        campo(box,'Condição',e.campo,condicoes(p),(v,x) => {
          gravar('campo')(v,x); gravar('meta')(v,1);
        });
        if (!['sempre','equipado'].includes(e.campo)) campo(box,'Mínimo',e.meta,[1,9999],gravar('meta'));
        campo(box,'Variação de amizade',e.amizade,[-99,99],gravar('amizade'));
        campo(box,'Ouro',e.ouro,[0,9999],gravar('ouro'));
        campo(box,'Item',e.item,itens,(v,x) => {
          gravar('item')(v,x); gravar('quantidade')(v,x?1:0);
        });
        if (e.item) campo(box,'Quantidade',e.quantidade,[1,999],gravar('quantidade'));
        botao(box,'Seguir ligação',() => {selecionado=e.destino; desenhar();});
        botao(box,'Remover escolha',() => mudar(v => {
          const r=v.nos[i];
          r.escolhas.splice(j,1);
          if (!r.escolhas.length) {
            r.npc='';
            if (v.inicio===n.id) v.inicio='';
          }
        }));
      });
      if (n.escolhas.length<8) {
        function ligar(v,destino) {
          const id=idLivre(v.nos.flatMap(r => r.escolhas),'escolha');
          v.nos[i].escolhas.push(escolha(id,'Nova escolha',destino));
          if (!n.npc) v.nos[i].npc=atores.keys().next().value;
        }
        if (nos.length<48) botao(grupo,'Criar ramificação',() => mudar(v => ligar(v,novo(v))));
        if (destinos.size) {
          let destino=destinos.keys().next().value;
          const select=criar(grupo,'select');
          select.setAttribute('aria-label','Destino de nova ligação');
          for (const [k,nome] of destinos) criar(select,'option',nome).value=k;
          select.onchange=() => destino=select.value;
          botao(grupo,'Ligar ao nó',() => mudar(v => ligar(v,destino)));
        }
      }
      if (!nos.some(r => r.escolhas.some(e => e.destino===n.id)))
        botao(grupo,'Remover nó',() => mudar(v => {
          v.nos.splice(i,1);
          if (v.inicio===n.id) v.inicio='';
        }));
      else criar(grupo,'p','Remova as ligações de entrada para excluir este nó.');
    }
    function agendas(c,atores) {
      criar(el,'h4','Itinerários');
      criar(el,'p','A cada 10 minutos, o morador anda uma célula ou cruza uma porta. Se o caminho estiver ocupado, ele espera.');
      const origens=moradores(p);
      const regioes=new Map(p.mapas.map(m => [m.id,m.nome]));
      const escolhas=new Map([['','Todos os caminhos']]);
      for (const n of c.nos) for (const e of n.escolhas) escolhas.set(e.id,n.titulo+' · '+e.nome);
      const areas=rede(p);
      c.rotinas.forEach((r,i) => {
        const d=criar(el,'details');
        criar(d,'summary',atores.get(r.npc)+' · '+r.horarios.length+' horários');
        d.open=aberto===r.npc;
        d.ontoggle=() => {if (el.contains(d) && d.open) aberto=r.npc;};
        const base=origens.get(r.npc);
        r.horarios.forEach((h,j) => {
          const box=criar(d,'fieldset');
          const hora=[Math.floor(h.minuto/60),h.minuto%60].map(v => String(v).padStart(2,'0')).join(':');
          const obter=v => v.rotinas[i].horarios[j];
          campo(box,'A partir de',hora,'hora',(v,t) => {
            const [hh,mm]=t.split(':').map(Number);
            obter(v).minuto=hh*60+mm;
          });
          campo(box,'Região',h.mapa,regioes,(v,k) => {
            obter(v).mapa=k;
            obter(v).i=areas.get(k).livres.indexOf(true);
          });
          const {m,livres}=areas.get(h.mapa);
          criar(box,'p','Selecione o destino · coluna '+(1+h.i%m.w)+', linha '+(1+Math.floor(h.i/m.w)));
          const grade=criar(box,'canvas');
          grade.width=m.w*12; grade.height=m.h*12;
          grade.style.cssText='display:block;width:100%;height:auto;cursor:crosshair';
          grade.setAttribute('aria-label','Destino em '+m.nome);
          const ctx=grade.getContext('2d');
          livres.forEach((livre,k) => {
            ctx.fillStyle=h.i===k?'#ffd36b':livre?'#679278':m.piso[k]==='~'?'#426f9b':'#443b39';
            ctx.fillRect((k%m.w)*12,Math.floor(k/m.w)*12,11,11);
          });
          grade.onclick=ev => {
            const b=grade.getBoundingClientRect();
            const x=Math.floor((ev.clientX-b.left)*m.w/b.width);
            const y=Math.floor((ev.clientY-b.top)*m.h/b.height);
            mudar(v => obter(v).i=x+y*m.w);
          };
          campo(box,'Comportamento',h.modo,new Map(Object.entries(modos)),(v,x) => obter(v).modo=x);
          campo(box,'Só após a escolha',h.marca,escolhas,(v,x) => obter(v).marca=x);
          if (r.horarios.length>1) botao(box,'Remover horário',() => mudar(v => v.rotinas[i].horarios.splice(j,1)));
        });
        if (r.horarios.length<24) botao(d,'Adicionar horário',() => mudar(v => {
          let t=480;
          while (r.horarios.some(h => h.minuto===t)) t=(t+60)%1440;
          v.rotinas[i].horarios.push(horario(t,base.mapa,base.i));
        }));
        botao(d,'Remover itinerário',() => mudar(v => v.rotinas.splice(i,1)));
      });
      for (const [id,nome] of atores) {
        if (c.rotinas.some(r => r.npc===id)) continue;
        botao(el,'Criar itinerário · '+nome,() => mudar(v => {
          const base=origens.get(id);
          aberto=id;
          v.rotinas.push({npc:id,horarios:[horario(480,base.mapa,base.i)]});
        }));
      }
    }
    function desenhar() {
      el.replaceChildren();
      const atores = new Map([...moradores(p).keys()].map(id => [id,pessoa(p,id).nome]));
      if (!p.sociedade) {
        criar(el,'p','Crie escolhas, finais e rotas de moradores. Os dados das missões lineares serão preservados.');
        botao(el,'Criar sociedade de exemplo',() => mudar((_,v) => v.sociedade=padrao(v)));
        botao(el,'Começar em branco',() => mudar((_,v) => v.sociedade={inicio:'',nos:[],rotinas:[]}));
        return;
      }
      if (!atores.size) criar(el,'p','Posicione um personagem no mapa para começar.');
      else {
        editorNos(p.sociedade,atores);
        agendas(p.sociedade,atores);
      }
    }
    desenhar();
  }
  const api={padrao,validar,iniciar,grafo,dialogos,objetos,tick,opcoes,acao,avaliar,resumo,montar};
  if (typeof module!=='undefined') module.exports=api;
  else globalThis.Sociedade=api;
})();
