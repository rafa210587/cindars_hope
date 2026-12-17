(() => {
  'use strict';
  const itensBase = ['fruta','minerio','semente','ovo','leite','trigo','peixe','madeira','espada'];
  const limites = {npcs:64, falas:24, missoes:128, eventos:48};
  const regra = (id,titulo,campo,meta,ouro) => ({id,titulo,campo,meta,ouro,item:'',quantidade:0});
  const fala = (id,nome,resposta,origem='',amizade=1) => ({id,nome,resposta,origem,amizade});
  function padrao(guerra=false) {
    const npc = guerra ? 'breno' : 'caio';
    return {
      npcs:[
        {id:npc, nome:guerra?'Breno':'Caio', rotina:[0,1],
          saudacao:guerra?'A passagem precisa de um guardião.':'A vila precisa de uma nova horta.',
          despedida:guerra?'As trilhas estão seguras!':'Já temos alimento para o inverno!',
          falas:[
            fala('ajuda','Por onde começo?',guerra?'Há minério na serra.':'Procure frutas junto às árvores.'),
            fala('companhia','Quem mais pode ajudar?','Lia conhece bem as redondezas.'),
            fala('depois','E depois?',guerra?'Forje uma espada e equipe-a.':'Plante na horta, regue e volte após dormir.','ajuda')
          ]},
        {id:'lia', nome:'Lia', rotina:[0,1], saudacao:'Bom te ver por aqui!', despedida:'A vila agradece!',
          falas:[
            fala('rio','Como está o rio?','Os peixes estão saltando hoje.'),
            fala('chuva','Quando vai chover?','Fique de olho no céu a cada amanhecer.'),
            fala('pesca','Vou tentar pescar.','Boa sorte! Volte para contar como foi.','rio',2)
          ]}
      ],
      missoes:guerra ? [
        {...regra('guarda','Equipe a espada','equipado',1,4),npc},
        {...regra('defesa','Vença uma criatura','vitorias',1,10),npc}
      ] : [
        {...regra('pomar','Recolha duas frutas','item:fruta',2,3),npc},
        {...regra('horta','Faça a primeira colheita','colheitas',1,6),npc}
      ],
      eventos:[regra('auxilio','Auxílio da vila','dia',2,2),
        regra('amizade','Presente de Lia','amizade:lia',3,3)]
    };
  }
  function catalogo(itens=itensBase) {
    return new Map(Array.from(itens,i => typeof i === 'string' ? [i,i] : [i.id,i.nome || i.id]));
  }
  // Rótulos, leituras e limites compartilham as mesmas chaves no editor e na partida.
  function condicoes(c,itens) {
    const lista = new Map(Object.entries({
      profundidade:'Andar alcançado',dia:'Dia',ouro:'Ouro',colheitas:'Colheitas',nivel:'Nível',vitorias:'Vitórias',
      pescados:'Pescarias',coletasAnimais:'Coletas de animais',equipado:'Arma equipada'
    }));
    for (const [id,nome] of itens) lista.set('item:'+id,'Mochila · '+nome);
    for (const n of c.npcs) {
      lista.set('amizade:'+n.id,'Amizade · '+n.nome);
      for (const f of n.falas) lista.set('fala:'+n.id+':'+f.id,n.nome+' · '+f.nome);
    }
    for (const clima of ['Sol','Chuva']) lista.set('clima:'+clima,'Clima · '+clima);
    for (const estacao of ['Primavera','Verão','Outono','Inverno']) lista.set('estacao:'+estacao,'Estação · '+estacao);
    for(const d of Array.from({length:100},(_,i)=>i+1))lista.set('guardiao:'+d,'Chefe do andar '+d);
    return lista;
  }
  const maximo = campo => /^(equipado$|fala:|clima:|estacao:)/.test(campo) ? 1 : 9999;
  const inteiro = (v,min,max) => Number.isInteger(v) && v>=min && v<=max;
  const texto = (s,max) => typeof s==='string' && s.trim() && s.length<=max && !/[<>]/.test(s);
  function formato(obj,chaves) {
    return obj && typeof obj==='object' && !Array.isArray(obj) &&
      Object.keys(obj).length===chaves.length && chaves.every(k => Object.hasOwn(obj,k));
  }
  function colecao(lista,tipo,min,chaves) {
    if (!Array.isArray(lista) || !inteiro(lista.length,min,limites[tipo]))
      throw Error('Tamanho inválido na coleção '+tipo+'.');
    const ids = new Set();
    for (const r of lista) {
      if (!formato(r,['id',...chaves]) || typeof r.id!=='string' || !/^[a-z][a-z0-9_-]{0,39}$/.test(r.id)
          || Object.hasOwn(Object.prototype,r.id) || ids.has(r.id))
        throw Error('Confira campos e identificadores únicos em '+tipo+'.');
      ids.add(r.id);
    }
    return ids;
  }
  function validar(c,itens) {
    if (!formato(c,['npcs','missoes','eventos'])) throw Error('História inválida.');
    const ids = colecao(c.npcs,'npcs',1,['nome','rotina','saudacao','despedida','falas']);
    for (const n of c.npcs) {
      if (!texto(n.nome,40) || !texto(n.saudacao,240) || !texto(n.despedida,240) ||
          !Array.isArray(n.rotina) || n.rotina.length!==2 || !inteiro(n.rotina[0],0,1) || !inteiro(n.rotina[1],0,1))
        throw Error('Confira nome, falas e rotina de '+n.id+'.');
      colecao(n.falas,'falas',0,['origem','nome','resposta','amizade']);
      // Apenas falas anteriores podem ser pais. Toda opção é alcançável desde a raiz.
      const pais = new Set(['']);
      for (const f of n.falas) {
        if (!pais.has(f.origem) || !texto(f.nome,80) || !texto(f.resposta,240) || !inteiro(f.amizade,0,99))
          throw Error('Confira origem, texto e amizade da fala '+f.id+' de '+n.nome+'.');
        pais.add(f.id);
      }
    }
    const bens = catalogo(itens);
    const campos = condicoes(c,bens);
    const chaves = ['titulo','campo','meta','ouro','item','quantidade'];
    colecao(c.missoes,'missoes',1,[...chaves,'npc']);
    colecao(c.eventos,'eventos',0,chaves);
    for (const m of c.missoes)
      if (!ids.has(m.npc)) throw Error('Escolha um personagem para a missão '+m.id+'.');
    for (const r of [...c.missoes,...c.eventos]) {
      if (!texto(r.titulo,100) || !campos.has(r.campo) || !inteiro(r.meta,1,maximo(r.campo)))
        throw Error('Confira título, condição e meta de '+r.id+'.');
      if (!inteiro(r.ouro,0,9999) || !(r.item==='' ? r.quantidade===0 : bens.has(r.item) && inteiro(r.quantidade,1,999)))
        throw Error('Confira o prêmio de '+r.id+'.');
    }
    return structuredClone(c);
  }
  function iniciar(c,itens) {
    validar(c,itens);
    const relacoes = Object.fromEntries(c.npcs.map(n => [n.id,{amizade:0,dia:0,ramo:'',escolhas:[]}]));
    return {relacoes,missoesFeitas:[],eventosFeitos:[],venceu:false};
  }
  const pessoa = (c,id) => c.npcs.find(n => n.id===id);
  const atual = (s,c) => c.missoes[s.missoesFeitas.length];
  const posicao = (s,c,ref) => pessoa(c,ref).rotina[(s.dia-1)%2];
  function ler(s,campo) {
    const [tipo,id,fala] = campo.split(':');
    switch (tipo) {
      case 'guardiao': return Number(s.guardioes?.includes(Number(id))||false);
      case 'item': return s.itens[id] ?? 0;
      case 'amizade': return s.relacoes[id].amizade;
      case 'fala': return Number(s.relacoes[id].escolhas.includes(fala));
      case 'estacao': case 'clima': return Number(s[tipo]===id);
      case 'equipado': return Number(!!s.equipado);
      default: return s[tipo] ?? 0;
    }
  }
  function resumo(s,c) {
    const m = atual(s,c);
    if (!m) return 'Missões concluídas!';
    const n = pessoa(c,m.npc), valor = ler(s,m.campo);
    const pista = valor>=m.meta ? 'Fale com '+n.nome : valor+'/'+m.meta;
    return m.titulo+' · '+pista;
  }
  function opcoes(s,c,ref) {
    const n = pessoa(c,ref);
    if (!n) return [];
    const rel = s.relacoes[ref];
    const grupo = n.nome+' · Amizade '+rel.amizade;
    return [{id:'conversar',nome:'Conversar',grupo},
      ...n.falas.filter(f => f.origem===rel.ramo).map(f => ({id:'fala:'+f.id,nome:f.nome,grupo}))];
  }
  function premiar(s,r) {
    const ouro = s.ouro + r.ouro;
    const quantidade = r.item ? (s.itens[r.item] ?? 0) + r.quantidade : 0;
    if (!Number.isSafeInteger(ouro) || !Number.isSafeInteger(quantidade)) return '';
    s.ouro = ouro;
    if (r.item) s.itens[r.item] = quantidade;
    return r.titulo+(r.ouro ? ' · +'+r.ouro+' ouro' : '')+(r.item ? ' · +'+r.quantidade+' '+r.item : '');
  }
  function acao(s,c,id,ref) {
    const n = pessoa(c,ref);
    if (!n) return 'Personagem indisponível.';
    const rel = s.relacoes[ref];
    if (id!=='conversar') {
      const f = n.falas.find(f => f.origem===rel.ramo && 'fala:'+f.id===id);
      if (!f) return 'Escolha indisponível.';
      rel.ramo = n.falas.some(filha => filha.origem===f.id) ? f.id : '';
      if (!rel.escolhas.includes(f.id)) {
        rel.escolhas.push(f.id);
        rel.amizade += f.amizade;
      }
      return n.nome+' · '+f.resposta;
    }
    const m = atual(s,c);
    let premio = '';
    const ganho = rel.dia!==s.dia ? 1 : 0;
    if (m && m.npc===ref && ler(s,m.campo)+(m.campo==='amizade:'+ref ? ganho : 0)>=m.meta) {
      premio = premiar(s,m);
      if (!premio) return 'Sem espaço para receber o prêmio.';
      s.missoesFeitas.push(m.id);
      s.venceu = !atual(s,c);
    }
    rel.amizade += ganho;
    rel.dia = s.dia;
    rel.ramo = '';
    if (s.venceu) return (premio ? premio+' · ' : '')+n.despedida;
    return (premio || n.saudacao)+' · '+resumo(s,c);
  }
  function avaliar(s,c) {
    const avisos = [];
    // O prêmio de um evento pode satisfazer outro cuja posição na lista é anterior.
    let antes;
    do {
      antes = avisos.length;
      for (const e of c.eventos) {
        if (s.eventosFeitos.includes(e.id) || ler(s,e.campo)<e.meta) continue;
        const premio = premiar(s,e);
        if (premio) {
          s.eventosFeitos.push(e.id);
          avisos.push(premio);
        }
      }
    } while (antes!==avisos.length);
    return avisos.join(' · ');
  }
  function montar(el,config,onChange,itens) {
    const bens = catalogo(itens);
    let c = validar(config,bens.keys());
    const abertos = new Set();
    const lerEm = (obj,caminho) => caminho.reduce((o,k) => o[k],obj);
    function criar(pai,tag,txt='') {
      const e = document.createElement(tag);
      e.textContent = txt;
      pai.append(e);
      return e;
    }
    function mudar(origem,editar,abrir) {
      const nova = structuredClone(c);
      el.querySelector('[role="alert"]')?.remove();
      try {
        editar(nova);
        validar(nova,bens.keys());
        onChange(nova);
      } catch (erro) {
        const aviso = criar(origem.parentElement,'p',erro.message);
        aviso.setAttribute('role','alert');
        aviso.scrollIntoView({block:'nearest'});
        return;
      }
      c = nova;
      if (abrir) abertos.add(abrir);
      if (el.contains(origem)) desenhar();
    }
    function botao(pai,titulo,editar,abrir) {
      const b = criar(pai,'button',titulo);
      b.type = 'button';
      b.onclick = () => mudar(b,editar,abrir);
    }
    function painel(pai,chave,nome) {
      const d = criar(pai,'details');
      criar(d,'summary',nome);
      d.open = abertos.has(chave);
      d.ontoggle = () => {
        if (el.contains(d)) d.open ? abertos.add(chave) : abertos.delete(chave);
      };
      return d;
    }
    function campo(pai,caminho,k,titulo,limite,min=0) {
      const label = criar(pai,'label',titulo);
      const valor = lerEm(c,caminho)[k], numero = typeof valor==='number';
      const lista = limite instanceof Map;
      const input = criar(label,lista ? 'select' : 'input');
      if (lista) {
        for (const [v,nome] of limite) criar(input,'option',nome).value = v;
      } else if (numero) {
        input.type='number'; input.min=min; input.max=limite; input.required=true;
      } else {
        input.maxLength=limite; input.required=true;
      }
      input.value=valor;
      input.onchange = () => {
        if (!input.reportValidity()) return;
        mudar(input,nova => {
          const obj = lerEm(nova,caminho);
          obj[k] = numero ? Number(input.value) : input.value;
          if (k==='item') obj.quantidade = obj.item ? Math.max(1,obj.quantidade) : 0;
          if (k==='campo') obj.meta = Math.min(obj.meta,maximo(obj.campo));
        });
        if (el.contains(input)) input.value = lerEm(c,caminho)[k];
      };
    }
    function adicionar(pai,caminho,titulo,prefixo,construir) {
      const lista = lerEm(c,caminho);
      if (lista.length>=limites[caminho.at(-1)]) return;
      let seq = 1;
      while (lista.some(r => r.id===prefixo+seq)) seq++;
      const id = prefixo+seq;
      const chave = caminho.length===1 ? caminho[0]+':'+id : c.npcs[caminho[1]].id+':'+id;
      botao(pai,'Adicionar '+titulo,nova => lerEm(nova,caminho).push(construir(id)),chave);
    }
    function personagem(n,i) {
      const p = painel(el,'npcs:'+n.id,n.nome);
      const base = ['npcs',i];
      campo(p,base,'nome','Nome',40);
      campo(p,base,'saudacao','Saudação',240);
      campo(p,base,'despedida','Fala após a vitória',240);
      const pontos = new Map([[0,'Ponto A'],[1,'Ponto B']]);
      campo(p,[...base,'rotina'],0,'Dias ímpares',pontos);
      campo(p,[...base,'rotina'],1,'Dias pares',pontos);
      criar(p,'h4','Escolhas de diálogo');
      criar(p,'p','Cada resposta dá amizade só na primeira vez. Conversar volta ao início.');
      const pais = new Map([['','Início da conversa']]);
      n.falas.forEach((f,j) => {
        const grupo = painel(p,n.id+':'+f.id,f.nome);
        const alvo = [...base,'falas',j];
        campo(grupo,alvo,'origem','Mostrar após',pais);
        campo(grupo,alvo,'nome','Escolha do jogador',80);
        campo(grupo,alvo,'resposta','Resposta',240);
        campo(grupo,alvo,'amizade','Ganho de amizade',99);
        botao(grupo,'Remover escolha',nova => nova.npcs[i].falas.splice(j,1));
        pais.set(f.id,f.nome);
      });
      adicionar(p,[...base,'falas'],'escolha','fala',id => fala(id,'Nova escolha','Vamos conversar.'));
      if (c.npcs.length>1) botao(p,'Remover personagem',nova => nova.npcs.splice(i,1));
    }
    function regras(tipo) {
      const missao = tipo==='missoes', nome = missao?'missão':'evento';
      criar(el,'h4',missao?'Missões em ordem':'Eventos automáticos');
      criar(el,'p',missao?'Converse para concluir uma etapa por vez sem gastar itens.':'Cada evento paga uma vez por partida.');
      const campos = condicoes(c,bens);
      c[tipo].forEach((r,i) => {
        const grupo = painel(el,tipo+':'+r.id,(i+1)+' · '+r.titulo);
        const alvo = [tipo,i];
        campo(grupo,alvo,'titulo','Título',100);
        if (missao) campo(grupo,alvo,'npc','Entregar a',new Map(c.npcs.map(n => [n.id,n.nome])));
        campo(grupo,alvo,'campo','Condição',campos);
        if (maximo(r.campo)>1) campo(grupo,alvo,'meta','Mínimo',maximo(r.campo),1);
        campo(grupo,alvo,'ouro','Ouro de recompensa',9999);
        campo(grupo,alvo,'item','Item de recompensa',new Map([['','Nenhum'],...bens]));
        if (r.item) campo(grupo,alvo,'quantidade','Quantidade',999,1);
        if (missao && i>0) botao(grupo,'Mover para cima',nova => {
          const lista = nova.missoes;
          lista.splice(i-1,0,lista.splice(i,1)[0]);
        });
        if (!missao || c.missoes.length>1) botao(grupo,'Remover '+nome,nova => nova[tipo].splice(i,1));
      });
      adicionar(el,[tipo],nome,missao?'missao':'evento',id => {
        const r = regra(id,missao?'Nova missão':'Novo evento','dia',2,1);
        if (missao) r.npc = c.npcs[0].id;
        return r;
      });
    }
    function desenhar() {
      el.replaceChildren();
      criar(el,'h4','Personagens');
      criar(el,'p','A primeira conversa do dia dá 1 de amizade por personagem.');
      c.npcs.forEach(personagem);
      adicionar(el,['npcs'],'personagem','pessoa',id => ({
        id,nome:'Novo personagem',rotina:[0,1],saudacao:'Olá!',despedida:'Até logo!',falas:[]
      }));
      regras('missoes');
      regras('eventos');
    }
    desenhar();
  }
  const api = {padrao,validar,iniciar,posicao,opcoes,acao,avaliar,resumo,montar};
  if (typeof module!=='undefined') module.exports=api;
  else globalThis.Historia=api;
})();
