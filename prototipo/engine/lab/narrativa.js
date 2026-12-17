(() => {
  'use strict';
  const campos = {
    dia:'Dia', ouro:'Ouro', frutas:'Frutas', minerio:'Minério',
    colheitas:'Colheitas', vitorias:'Vitórias', afinidade:'Afinidade', equipado:'Equipamento em uso'
  };
  const limite = 12;
  function padrao() {
    return {
      nome:'Lia', saudacao:'Que bom te ver! Vamos preparar a feira?',
      despedida:'A feira está pronta. Guardei um lugar para você!',
      rotina:[0,1],
      missoes:[
        {titulo:'Uma fruta para a banca', campo:'frutas', meta:1, ouro:3},
        {titulo:'A primeira safra', campo:'colheitas', meta:1, ouro:6}
      ],
      eventos:[{titulo:'Chegou a diária da feira', campo:'dia', meta:2, ouro:1}]
    };
  }
  const numero = (n,min,max) => Number.isInteger(n) && n >= min && n <= max;
  function texto(t,max) {
    return typeof t === 'string' && t.trim() && t.length <= max && !/[<>]/.test(t);
  }
  function registro(obj,chaves) {
    return obj && typeof obj === 'object' && !Array.isArray(obj) &&
      Object.keys(obj).length === chaves.length && chaves.every(k => Object.hasOwn(obj,k));
  }
  function validar(c) {
    if (!registro(c,['nome','saudacao','despedida','rotina','missoes','eventos']))
      throw Error('Configuração de narrativa inválida.');
    if (!texto(c.nome,40) || !texto(c.saudacao,180) || !texto(c.despedida,180))
      throw Error('Preencha nome e falas sem marcação HTML.');
    if (!Array.isArray(c.rotina) || c.rotina.length !== 2 ||
        !numero(c.rotina[0],0,1) || !numero(c.rotina[1],0,1))
      throw Error('Selecione os dois pontos da rotina.');
    for (const tipo of ['missoes','eventos']) {
      const lista = c[tipo];
      if (!Array.isArray(lista) || !numero(lista.length,tipo === 'missoes' ? 1 : 0,limite))
        throw Error('Use de 1 a 12 missões e até 12 eventos.');
      for (const r of lista) {
        if (!registro(r,['titulo','campo','meta','ouro']) ||
            !texto(r.titulo,100) || typeof r.campo !== 'string' || !Object.hasOwn(campos,r.campo)
            || !numero(r.meta,1,r.campo === 'equipado' ? 1 : 999) || !numero(r.ouro,0,999))
          throw Error('Confira o título, a condição, a meta e o ouro de cada missão ou evento.');
      }
    }
    return structuredClone(c);
  }
  function iniciar(c) {
    validar(c);
    return {afinidade:0, ultimoEncontro:0, etapa:0, eventosFeitos:[], venceu:false};
  }
  const nome = c => c.nome;
  const posicao = (e,c) => c.rotina[(e.dia - 1) % 2];
  const valor = (e,r) => r.campo === 'equipado' ? Number(!!e.equipado) : e[r.campo];
  function resumo(e,c) {
    const r = c.missoes[e.etapa];
    if (!r) return c.despedida;
    const progresso = valor(e,r);
    const pista = progresso >= r.meta ? 'Fale com ' + c.nome : campos[r.campo] + ' ' + progresso + '/' + r.meta;
    return (e.etapa + 1) + '/' + c.missoes.length + ' · ' + r.titulo + ' · ' + pista;
  }
  function premiar(e,r) {
    e.ouro += r.ouro;
    return r.titulo + (r.ouro ? ' (+' + r.ouro + ' ouro)' : '');
  }
  function interagir(e,c) {
    if (e.venceu) return c.despedida;
    if (e.ultimoEncontro !== e.dia) {
      e.ultimoEncontro = e.dia;
      e.afinidade++;
    }
    const r = c.missoes[e.etapa];
    if (!(valor(e,r) >= r.meta)) return c.saudacao + ' ' + resumo(e,c);
    const premio = premiar(e,r);
    e.etapa++;
    e.venceu = e.etapa === c.missoes.length;
    return premio + ' · ' + resumo(e,c);
  }
  function avaliar(e,c) {
    const avisos = [];
    // Uma recompensa pode liberar outro evento de ouro na mesma ação.
    let mudou;
    do {
      mudou = false;
      c.eventos.forEach((r,i) => {
        if (!e.eventosFeitos.includes(i) && valor(e,r) >= r.meta) {
          e.eventosFeitos.push(i);
          avisos.push(premiar(e,r));
          mudou = true;
        }
      });
    } while (mudou);
    return avisos.join(' · ');
  }
  function montar(elemento,config,onChange) {
    let c = validar(config);
    function criar(pai,tag,titulo = '') {
      const el = document.createElement(tag);
      el.textContent = titulo;
      pai.append(el);
      return el;
    }
    function alterar(mutacao,redesenhar = false) {
      const nova = structuredClone(c);
      mutacao(nova);
      validar(nova);
      onChange(nova);
      c = nova;
      if (redesenhar && elemento.contains(raiz)) montar(elemento,c,onChange);
    }
    function campo(pai,titulo,obj,chave,acesso,opcoes,max,min = 1,redesenhar = false) {
      const label = criar(pai,'label',titulo);
      const input = criar(label,opcoes ? 'select' : 'input');
      const numerico = typeof obj[chave] === 'number';
      if (opcoes) {
        for (const [valor,rotulo] of Object.entries(opcoes)) criar(input,'option',rotulo).value = valor;
      } else if (numerico) {
        input.type = 'number';
        input.min = min;
        input.max = max;
      } else input.maxLength = max;
      input.required = true;
      input.value = obj[chave];
      input.oninput = () => input.setCustomValidity('');
      input.onchange = () => {
        try {
          if (!input.reportValidity()) return;
          alterar(n => {
            const alvo = acesso(n);
            alvo[chave] = numerico ? Number(input.value) : input.value;
            if (chave === 'campo' && input.value === 'equipado') alvo.meta = 1;
          },redesenhar);
        } catch (erro) {
          input.setCustomValidity(erro.message);
          input.reportValidity();
        }
      };
    }
    function botao(pai,titulo,acao) {
      const b = criar(pai,'button',titulo);
      b.type = 'button';
      b.onclick = () => alterar(acao,true);
    }
    elemento.replaceChildren();
    const raiz = criar(elemento,'div');
    campo(raiz,'Nome',c,'nome',n => n,null,40);
    campo(raiz,'Saudação',c,'saudacao',n => n,null,180);
    campo(raiz,'Fala final',c,'despedida',n => n,null,180);
    ['Dias ímpares','Dias pares'].forEach((titulo,i) =>
      campo(raiz,titulo,c.rotina,i,n => n.rotina,['Ponto A','Ponto B']));
    criar(raiz,'p','A primeira conversa do dia dá 1 de afinidade. Cada conversa conclui até uma missão sem gastar recursos.');
    for (const tipo of ['missoes','eventos']) {
      const missao = tipo === 'missoes';
      const rotulo = missao ? 'missão' : 'evento';
      criar(raiz,'h4',missao ? 'Missões em sequência' : 'Eventos automáticos · uma vez por partida');
      c[tipo].forEach((r,i) => {
        const grupo = criar(raiz,'fieldset');
        criar(grupo,'legend',(missao ? 'Missão ' : 'Evento ') + (i+1));
        const acesso = n => n[tipo][i];
        campo(grupo,'Título',r,'titulo',acesso,null,100);
        campo(grupo,'Condição',r,'campo',acesso,campos,null,1,true);
        campo(grupo,'Mínimo',r,'meta',acesso,null,r.campo === 'equipado' ? 1 : 999);
        campo(grupo,'Prêmio em ouro',r,'ouro',acesso,null,999,0);
        if (!missao || c[tipo].length > 1) botao(grupo,'Remover ' + rotulo,n => n[tipo].splice(i,1));
      });
      if (c[tipo].length < limite) botao(raiz,'Adicionar ' + rotulo,n =>
        n[tipo].push({titulo:missao ? 'Nova missão' : 'Novo evento',campo:'afinidade',meta:1,ouro:1}));
    }
  }
  const api = {padrao,validar,iniciar,nome,posicao,resumo,interagir,avaliar,montar};
  if (typeof module !== 'undefined') module.exports = api;
  else globalThis.Narrativa = api;
})();
