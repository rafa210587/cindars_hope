;(function () {
  'use strict';

  const estacoes = ['Primavera', 'Verão', 'Outono', 'Inverno'];
  const itensBase = ['fruta', 'minerio', 'semente', 'ovo', 'leite', 'trigo', 'madeira', 'peixe', 'espada']
    .map(id => ({ id, nome: id }));
  const maxTipos = 32;
  const idValido = id => typeof id === 'string' && /^[a-z][a-z0-9_]{0,95}$/.test(id) && id !== 'constructor';

  function padrao() {
    return {
      diasEstacao: 7, chuvaCada: [3, 5, 2, 4],
      culturas: [
        { id: 'pomar', nome: 'Fruteira', semente: 'semente', produto: 'fruta', rendimento: 2,
          dias: 1, rebrotas: 0, estacoes: [...estacoes] },
        { id: 'trigo', nome: 'Trigo', semente: 'semente', produto: 'trigo', rendimento: 4,
          dias: 2, rebrotas: 1, estacoes: ['Primavera', 'Verão', 'Outono'] }
      ],
      animais: [
        { id: 'galinha', nome: 'Galinha', racao: 'fruta', produto: 'ovo', dias: 1, rendimento: 1 },
        { id: 'vaca', nome: 'Vaca', racao: 'trigo', produto: 'leite', dias: 1, rendimento: 2 }
      ],
      pesca: { limite: 2, isca: '', produto: 'peixe', rendimento: 1, bonusChuva: 1 }
    };
  }

  function exigir(ok, msg) {
    if (!ok) throw Error('Campo · ' + msg);
  }
  function estrutura(obj, modelo, nome) {
    exigir(obj && typeof obj === 'object' && !Array.isArray(obj) &&
      Object.keys(obj).length === Object.keys(modelo).length &&
      Object.keys(modelo).every(k => Object.hasOwn(obj, k)), nome + ' inválido ou incompleto.');
  }
  function inteiro(n, min, max, nome) {
    exigir(Number.isInteger(n) && n >= min && n <= max, nome + ' deve estar entre ' + min + ' e ' + max + '.');
  }
  function validar(c, itens = itensBase) {
    const base = padrao();
    estrutura(c, base, 'Calendário');
    inteiro(c.diasEstacao, 1, 90, 'Duração da estação');
    exigir(Array.isArray(c.chuvaCada) && c.chuvaCada.length === 4, 'Configure a chuva das quatro estações.');
    for (const n of c.chuvaCada) inteiro(n, 0, 90, 'Intervalo de chuva');
    const ids = new Set(itens.map(i => i.id));
    function item(id) {
      exigir(idValido(id) && ids.has(id), 'Referência de item inválida.');
    }
    for (const tipo of ['culturas', 'animais']) {
      const lista = c[tipo];
      exigir(Array.isArray(lista) && lista.length > 0 && lista.length <= maxTipos,
        'Mantenha entre 1 e ' + maxTipos + ' registros em ' + tipo + '.');
      const usados = new Set();
      for (const r of lista) {
        estrutura(r, base[tipo][0], 'Registro de ' + tipo);
        exigir(idValido(r.id) && !usados.has(r.id), 'ID inválido ou repetido em ' + tipo + '.');
        usados.add(r.id);
        exigir(typeof r.nome === 'string' && r.nome.trim() && r.nome.length <= 48 && !/[<>\x00-\x1f]/.test(r.nome),
          'Nome inválido em ' + tipo + '.');
        item(r.produto);
        inteiro(r.rendimento, 1, 99, 'Rendimento');
        inteiro(r.dias, 1, 90, 'Dias de cuidado');
        if (tipo === 'animais') item(r.racao);
        else {
          item(r.semente);
          inteiro(r.rebrotas, 0, 9, 'Rebrotas');
          exigir(Array.isArray(r.estacoes) && r.estacoes.length > 0 && r.estacoes.length <= 4 &&
            r.estacoes.every(e => estacoes.includes(e)) && new Set(r.estacoes).size === r.estacoes.length,
            'Escolha ao menos uma estação válida, sem repetições.');
        }
      }
    }
    const p = c.pesca;
    estrutura(p, base.pesca, 'Ponto de pesca');
    if (p.isca !== '') item(p.isca);
    item(p.produto);
    inteiro(p.limite, 1, 99, 'Limite diário de pesca');
    inteiro(p.rendimento, 1, 99, 'Rendimento da pesca');
    inteiro(p.bonusChuva, 0, 99, 'Bônus de chuva');
    return true;
  }

  function calendario(dia, c) {
    const turno = Math.floor((dia - 1) / c.diasEstacao);
    const diaEstacao = (dia - 1) % c.diasEstacao + 1;
    const intervalo = c.chuvaCada[turno % 4];
    return { dia, ano: Math.floor(turno / 4) + 1, diaEstacao, estacao: estacoes[turno % 4],
      clima: intervalo && diaEstacao % intervalo === 0 ? 'Chuva' : 'Sol' };
  }
  function iniciar(c = padrao()) {
    return { ...calendario(1, c), hortas: {}, rebanho: {}, pescarias: {},
      colheitas: 0, coletasAnimais: 0, pescados: 0 };
  }

  function dormir(s, c) {
    const amanha = calendario(s.dia + 1, c);
    let prontos = 0;
    for (const h of Object.values(s.hortas)) {
      const cultura = c.culturas.find(r => r.id === h.cultura);
      if (!h.pronto && h.regado && ++h.crescimento >= cultura.dias) {
        h.pronto = true;
        prontos++;
      }
      h.regado = !h.pronto && amanha.clima === 'Chuva';
    }
    for (const a of Object.values(s.rebanho)) {
      const animal = c.animais.find(r => r.id === a.animal);
      if (a.alimentado && ++a.cuidados >= animal.dias) {
        a.produtoPronto = true;
        prontos++;
      }
      a.alimentado = false;
    }
    Object.assign(s, amanha);
    s.pescarias = {};
    return resumo(s, c) + (prontos ? ' · Para recolher hoje: ' + prontos : '');
  }

  function resumo(s, c) {
    return 'Dia ' + s.dia + ' · ' + s.estacao + ' ' + s.diaEstacao + '/' + c.diasEstacao +
      ' · Ano ' + s.ano + ' · ' + s.clima;
  }
  function captura(s, c) {
    return c.pesca.rendimento + (s.clima === 'Chuva' ? c.pesca.bonusChuva : 0);
  }
  function opcoes(s, c, chave, tipo, ref) {
    const lista = [];
    if (typeof chave !== 'string' || !chave || chave.length > 256 || chave in Object.prototype) return lista;
    const add = (id, nome, grupo) => lista.push({ id, nome, grupo });
    if (tipo === 'horta') {
      const h = s.hortas[chave];
      if (!h) {
        for (const r of c.culturas) if (r.estacoes.includes(s.estacao))
          add('plantar:' + r.id, 'Plantar ' + r.nome + ' · 1 ' + r.semente + ' · ' + r.dias + ' d', 'Horta');
      } else {
        const r = c.culturas.find(item => item.id === h.cultura);
        if (!r) return lista;
        if (h.pronto) add('colher', 'Colher ' + r.rendimento + ' × ' + r.produto, r.nome);
        else {
          const progresso = r.nome + ' · ' + h.crescimento + '/' + r.dias + ' d';
          if (!h.regado) add('regar', 'Regar', progresso);
          add('limpar', 'Arrancar ' + r.nome + (h.regado ? ' (já regada)' : ''), progresso);
        }
      }
    } else if (tipo === 'animal') {
      const r = c.animais.find(item => item.id === ref);
      const a = s.rebanho[chave];
      if (!r || (a && a.animal !== ref)) return lista;
      if (a?.produtoPronto) add('recolher', 'Recolher ' + r.rendimento + ' × ' + r.produto, r.nome);
      else if (!a?.alimentado) add('alimentar', 'Alimentar · 1 ' + r.racao, r.nome + ' · ' + (a?.cuidados || 0) + '/' + r.dias + ' d');
    } else if (tipo === 'pesca') {
      const p = c.pesca;
      const restantes = p.limite - (s.pescarias[chave]?.vezes || 0);
      if (restantes > 0) add('pescar', 'Pescar ' + captura(s, c) + ' × ' + p.produto +
        (p.isca ? ' · 1 ' + p.isca : ''), 'Pesca · ' + restantes + ' disponíveis');
    }
    return lista;
  }

  // Calcula custo e entrega juntos, inclusive quando isca e captura têm o mesmo ID.
  function trocar(s, custo, produto, qtd) {
    const estoque = id => s.itens[id] ?? 0;
    if (custo) {
      const reservado = s.arma === custo || s.armadura === custo ? 1 : 0;
      if (estoque(custo) <= reservado) return 'Falta 1 × ' + custo + ' disponível.';
    }
    const total = produto && estoque(produto) + qtd - (produto === custo ? 1 : 0);
    if (produto && !Number.isSafeInteger(total)) return 'Sem espaço no inventário.';
    if (custo) s.itens[custo]--;
    if (produto) s.itens[produto] = total;
    return '';
  }

  function acao(s, c, id, chave, tipo, ref) {
    if (!opcoes(s, c, chave, tipo, ref).some(o => o.id === id))
      return 'Ação indisponível neste local ou dia.';
    const chuva = s.clima === 'Chuva';
    if (tipo === 'horta') {
      const h = s.hortas[chave];
      if (!h) {
        const r = c.culturas.find(item => id === 'plantar:' + item.id);
        const erro = trocar(s, r.semente);
        if (erro) return erro;
        s.hortas[chave] = { cultura: r.id, crescimento: 0, regado: chuva, pronto: false, rebrotas: r.rebrotas };
        return r.nome + (chuva ? ' plantada e regada pela chuva.' : ' plantada. Regue para crescer.');
      }
      if (id === 'regar') {
        h.regado = true;
        return 'Canteiro regado.';
      }
      if (id === 'limpar') {
        delete s.hortas[chave];
        return 'Canteiro livre. A semente foi perdida.';
      }
      const r = c.culturas.find(item => item.id === h.cultura);
      const erro = trocar(s, '', r.produto, r.rendimento);
      if (erro) return erro;
      s.colheitas++;
      if (h.rebrotas) Object.assign(h, { crescimento: 0, regado: chuva, pronto: false, rebrotas: h.rebrotas - 1 });
      else delete s.hortas[chave];
      return 'Colheita de ' + r.rendimento + ' × ' + r.produto + (h.pronto ? '.' : '. A planta vai rebrotar.');
    }
    if (tipo === 'animal') {
      const r = c.animais.find(item => item.id === ref);
      const a = s.rebanho[chave] || { animal: ref, alimentado: false, cuidados: 0, produtoPronto: false };
      if (id === 'alimentar') {
        const erro = trocar(s, r.racao);
        if (erro) return erro;
        a.alimentado = true;
        s.rebanho[chave] = a;
        return r.nome + ' recebeu alimento. Cuidados: ' + (a.cuidados + 1) + '/' + r.dias + '.';
      }
      const erro = trocar(s, '', r.produto, r.rendimento);
      if (erro) return erro;
      a.cuidados = 0;
      a.produtoPronto = false;
      s.coletasAnimais++;
      return r.nome + ' produziu ' + r.rendimento + ' × ' + r.produto + '.';
    }
    const p = c.pesca;
    const qtd = captura(s, c);
    const erro = trocar(s, p.isca, p.produto, qtd);
    if (erro) return erro;
    s.pescarias[chave] = { dia: s.dia, vezes: (s.pescarias[chave]?.vezes || 0) + 1 };
    s.pescados++;
    return 'Pesca de ' + qtd + ' × ' + p.produto + '.';
  }

  function montar(el, c, onChange, itens = itensBase) {
    validar(c, itens);
    el.replaceChildren();
    function criar(pai, tag, texto = '') {
      const no = document.createElement(tag);
      no.textContent = texto;
      pai.append(no);
      return no;
    }
    const painel = criar(el, 'div');
    const aviso = criar(el, 'p');
    aviso.setAttribute('role', 'alert');
    function alterar(mudar, redesenhar = false) {
      const novo = structuredClone(c);
      try {
        mudar(novo);
        validar(novo, itens);
        if (onChange(novo) === false) throw Error('A mudança foi recusada. Confira as referências nos mapas.');
        c = novo;
        aviso.textContent = '';
        if (redesenhar && el.contains(painel)) montar(el, novo, onChange, itens);
      } catch (e) {
        aviso.textContent = e.message;
        return false;
      }
      return true;
    }
    function botao(pai, nome, mudar) {
      const b = criar(pai, 'button', nome);
      b.type = 'button';
      b.onclick = () => alterar(mudar, true);
    }
    function campo(pai, titulo, obter, chave, limites, opcoes) {
      const label = criar(pai, 'label', titulo);
      const input = criar(label, opcoes ? 'select' : 'input');
      if (opcoes) {
        for (const { id, nome } of opcoes) criar(input, 'option', nome).value = id;
      } else if (limites) {
        Object.assign(input, { type: 'number', min: limites[0], max: limites[1] });
      } else input.maxLength = 48;
      input.value = obter(c)[chave];
      input.onchange = () => {
        const valor = limites ? input.valueAsNumber : input.value;
        if (!alterar(n => { obter(n)[chave] = valor; })) input.value = obter(c)[chave];
      };
    }

    criar(painel, 'h4', 'Calendário e clima');
    campo(painel, 'Dias por estação', n => n, 'diasEstacao', [1, 90]);
    criar(painel, 'p', 'Chove a cada N dias da estação. Use 0 para uma estação seca. A chuva rega todas as hortas.');
    estacoes.forEach((nome, i) => campo(painel, nome, n => n.chuvaCada, i, [0, 90]));

    for (const tipo of ['culturas', 'animais']) {
      const planta = tipo === 'culturas';
      const rotulo = planta ? 'cultura' : 'animal';
      criar(painel, 'h4', planta ? 'Culturas' : 'Criação de animais');
      if (planta) criar(painel, 'p', 'As estações limitam o plantio. Plantas já semeadas seguem crescendo com a rega.');
      for (const [i, r] of c[tipo].entries()) {
        const grupo = criar(painel, 'fieldset');
        criar(grupo, 'legend', 'ID · ' + r.id);
        const obter = n => n[tipo][i];
        campo(grupo, 'Nome', obter, 'nome');
        campo(grupo, planta ? 'Semente' : 'Ração', obter, planta ? 'semente' : 'racao', null, itens);
        campo(grupo, planta ? 'Dias de rega' : 'Dias de alimentação', obter, 'dias', [1, 90]);
        campo(grupo, 'Produto', obter, 'produto', null, itens);
        campo(grupo, 'Quantidade', obter, 'rendimento', [1, 99]);
        if (planta) {
          campo(grupo, 'Rebrotas após colher', obter, 'rebrotas', [0, 9]);
          criar(grupo, 'strong', 'Estações de plantio');
          for (const nome of estacoes) {
            const check = criar(criar(grupo, 'label', nome), 'input');
            check.type = 'checkbox';
            check.checked = r.estacoes.includes(nome);
            check.onchange = () => {
              if (!alterar(n => {
                const reg = obter(n);
                reg.estacoes = estacoes.filter(e => e === nome ? check.checked : reg.estacoes.includes(e));
              })) check.checked = obter(c).estacoes.includes(nome);
            };
          }
        }
        if (c[tipo].length > 1) botao(grupo, 'Excluir ' + rotulo, n => n[tipo].splice(i, 1));
      }
      if (c[tipo].length < maxTipos) botao(painel, 'Adicionar ' + rotulo, n => {
        let k = 1;
        while (n[tipo].some(r => r.id === rotulo + '_' + k)) k++;
        const id = rotulo + '_' + k;
        const modelo = structuredClone(n[tipo][0]);
        n[tipo].push({ ...modelo, id, nome: (planta ? 'Nova cultura ' : 'Novo animal ') + k });
      });
    }

    criar(painel, 'h4', 'Pesca');
    const pesca = n => n.pesca;
    campo(painel, 'Pescarias por ponto e dia', pesca, 'limite', [1, 99]);
    campo(painel, 'Isca por pescaria', pesca, 'isca', null, [{ id: '', nome: 'Sem isca' }, ...itens]);
    campo(painel, 'Captura', pesca, 'produto', null, itens);
    campo(painel, 'Quantidade', pesca, 'rendimento', [1, 99]);
    campo(painel, 'Adicional na chuva', pesca, 'bonusChuva', [0, 99]);
  }

  const api = { padrao, validar, iniciar, montar, acao, opcoes, dormir, resumo };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else globalThis.Campo = api;
})();
