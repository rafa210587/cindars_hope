;(function () {
  'use strict';
  const Campo = typeof module === 'undefined' ? globalThis.Campo : require('./campo');
  const balcoes = p => p.mapas.flatMap(m => m.objetos.filter(o => o.tipo === 'balcao')
    .map(o => ({ id: o.id, nome: m.nome + ' · ' + o.id })));
  const mercador = (p, b) => ({
    balcao: b.id, nome: b.nome.slice(0, 60), intervalo: 2, margem: 100, oscilacao: 35,
    produtos: p.aventura.itens.filter(i => i.compra || i.venda).map(i =>
      ({ item: i.id, estoque: i.compra ? 5 : 0, capacidade: 12, reposicao: i.compra ? 3 : 0 }))
  });
  function padrao(p) {
    return { irrigacao: 'madeira', raio: 0, adubo: 'fruta', bonus: 1, automacao: 'minerio',
      ferramenta: 'minerio', alcance: 2, usos: 6, comerciantes: balcoes(p).map(b => mercador(p, b)) };
  }

  function exigir(v, msg) {
    if (!v) throw Error('Produção · ' + msg);
  }
  function registro(obj, campos) {
    exigir(obj && typeof obj === 'object' && !Array.isArray(obj) &&
      Object.keys(obj).length === campos.length && campos.every(k => Object.hasOwn(obj, k)),
      'Registro inválido ou incompleto.');
  }
  function inteiro(n, min, max) {
    exigir(Number.isInteger(n) && n >= min && n <= max, 'Use um inteiro de ' + min + ' a ' + max + '.');
  }
  function validar(p) {
    const c = p.producao;
    if (c === undefined) return true;
    registro(c, ['irrigacao','raio','adubo','bonus','automacao','ferramenta','alcance','usos','comerciantes']);
    const itens = new Set(p.aventura.itens.map(i => i.id));
    for (const k of ['irrigacao', 'adubo', 'automacao', 'ferramenta'])
      exigir(itens.has(c[k]), 'Confira o insumo de ' + k + '.');
    inteiro(c.raio, 0, 12);
    inteiro(c.bonus, 1, 99);
    inteiro(c.alcance, 1, 12);
    inteiro(c.usos, 1, 999);
    const livres = new Set(balcoes(p).map(b => b.id));
    exigir(Array.isArray(c.comerciantes), 'Lista de comerciantes inválida.');
    for (const v of c.comerciantes) {
      registro(v, ['balcao','nome','intervalo','margem','oscilacao','produtos']);
      exigir(livres.delete(v.balcao), 'Balcão inexistente ou já vinculado a outro comerciante.');
      exigir(typeof v.nome === 'string' && v.nome.trim() && v.nome.length <= 60 && !/[<>]/.test(v.nome),
        'Nome de comerciante inválido.');
      inteiro(v.intervalo, 1, 90);
      inteiro(v.margem, 25, 400);
      inteiro(v.oscilacao, 0, 90);
      exigir(Array.isArray(v.produtos) && v.produtos.length <= itens.size, 'Catálogo inválido.');
      const disponiveis = new Set(itens);
      for (const r of v.produtos) {
        registro(r, ['item','estoque','capacidade','reposicao']);
        exigir(disponiveis.delete(r.item), 'Produto inexistente ou repetido.');
        inteiro(r.capacidade, 1, 9999);
        inteiro(r.estoque, 0, r.capacidade);
        inteiro(r.reposicao, 0, 9999);
      }
    }
    return true;
  }
  function iniciar(p, s) {
    if (!p.producao) return;
    s.estoques = Object.fromEntries(p.producao.comerciantes.map(v =>
      [v.balcao, Object.fromEntries(v.produtos.map(r => [r.item, r.estoque]))]));
    Object.assign(s, { irrigacao: {}, automacao: {}, adubadas: {}, regador: 0, reposto: s.dia });
  }

  const livre = (s, id) => s.itens[id] - Number(s.arma === id || s.armadura === id);
  const item = (p, id) => p.aventura.itens.find(i => i.id === id);
  const comercial = id => /^a\/(comprar|vender):/.test(id);
  const loja = (p, o) => p.producao.comerciantes.find(v => v.balcao === o.id);
  function cotacao(p, s, v, r) {
    const i = item(p, r.item);
    const qtd = s.estoques[v.balcao][r.item];
    // A mesma curva vale nos dois sentidos. Na revenda, use o saldo após receber a peça.
    const fator = n => v.margem / 100 * (1 + v.oscilacao / 100 * (1 - 2 * n / r.capacidade));
    const compra = i.compra ? Math.max(1, Math.ceil(i.compra * fator(qtd))) : 0;
    const teto = i.compra ? Math.ceil(i.compra * fator(qtd + 1)) : Infinity;
    const venda = i.venda ? Math.min(teto, Math.max(1, Math.floor(i.venda * fator(qtd + 1)))) : 0;
    return { i, qtd, compra, venda };
  }

  function hortas(m, s, o, raio) {
    const x = o.i % m.w, y = Math.floor(o.i / m.w);
    return m.objetos.filter(t => t.tipo === 'horta' &&
      Math.abs(t.i % m.w - x) + Math.abs(Math.floor(t.i / m.w) - y) <= raio)
      .map(t => s.hortas[t.id]).filter(h => h && !h.pronto && !h.regado);
  }
  function opcoes(p, s, o, lista) {
    const c = p.producao;
    if (!c || s.combate || s.vida <= 0) return lista;
    const outras = lista.filter(a => !comercial(a.id));
    if (!o) return outras;
    const extras = [];
    const add = (id, nome, grupo = 'Produção') => extras.push({ id, nome, grupo });
    if (o.tipo === 'balcao' && p.modulos.comercio) {
      const v = loja(p, o);
      if (v) for (const r of v.produtos) {
        const { i, qtd, compra, venda } = cotacao(p, s, v, r);
        const saldo = ' · ' + qtd + '/' + r.capacidade;
        if (compra && qtd) add('a/comprar:' + i.id, 'Comprar ' + i.nome + ' · ' + compra + ' ouro' + saldo, v.nome);
        if (venda && qtd < r.capacidade && livre(s, i.id) > 0)
          add('a/vender:' + i.id, 'Vender ' + i.nome + ' · ' + venda + ' ouro' + saldo, v.nome);
      }
    }
    const custo = k => ' · 1 ' + item(p, c[k]).nome;
    if (o.tipo === 'forja' && p.modulos.oficina && p.modulos.campo && !s.regador)
      add('prod/forjar', 'Forjar regador (' + c.usos + ' usos)' + custo('ferramenta'));
    if (o.tipo === 'horta' && p.modulos.campo) {
      if (!s.irrigacao[o.id]) add('prod/irrigar', 'Instalar irrigação' + custo('irrigacao'));
      if (!s.automacao[o.id]) add('prod/automatizar', 'Automatizar colheita' + custo('automacao'));
      const h = s.hortas[o.id];
      if (h && !h.pronto && !s.adubadas[o.id]) add('prod/adubar', 'Adubar (+' + c.bonus + ')' + custo('adubo'));
      if (s.regador) {
        const n = hortas(p.mapas.find(m => m.id === s.mapa), s, o, c.alcance).length;
        if (n) add('prod/regar', 'Regar ' + n + ' canteiro(s) · ' + s.regador + ' usos');
      }
    }
    return [...extras, ...outras];
  }

  function colher(p, s, o) {
    const h = s.hortas[o.id];
    if (!h?.pronto) return 'Aguarde a colheita.';
    const r = p.campo.culturas.find(x => x.id === h.cultura);
    const bonus = s.adubadas[o.id] ? p.producao.bonus : 0;
    if (!Number.isSafeInteger(s.itens[r.produto] + r.rendimento + bonus)) return 'Sem espaço no inventário.';
    const msg = Campo.acao(s, p.campo, 'colher', o.id, 'horta', '');
    delete s.adubadas[o.id];
    s.itens[r.produto] += bonus;
    return msg + (bonus ? ' Adubo: +' + bonus + ' × ' + r.produto + '.' : '');
  }

  function acao(p, s, o, id) {
    if (!p.producao || !(id.startsWith('prod/') || comercial(id) || id === 'c/colher' || id === 'c/limpar')) return null;
    const erro = 'Ação de produção indisponível.';
    if (!o || s.combate || s.vida <= 0) return erro;
    if (id.startsWith('c/')) {
      if (o.tipo !== 'horta' || !p.modulos.campo) return erro;
      if (id === 'c/colher') return colher(p, s, o);
      const msg = Campo.acao(s, p.campo, 'limpar', o.id, 'horta', '');
      if (!s.hortas[o.id]) delete s.adubadas[o.id];
      return msg;
    }
    if (!opcoes(p, s, o, []).some(a => a.id === id)) return erro;
    if (comercial(id)) {
      const v = loja(p, o);
      const r = v.produtos.find(r => r.item === id.split(':')[1]);
      const { i, qtd, compra, venda } = cotacao(p, s, v, r);
      const levar = id.startsWith('a/comprar:');
      const ouro = s.ouro + (levar ? -compra : venda);
      const saldo = s.itens[i.id] + (levar ? 1 : -1);
      if (ouro < 0) return 'Ouro insuficiente.';
      if (![ouro, saldo].every(Number.isSafeInteger)) return 'Limite do inventário atingido.';
      s.ouro = ouro;
      s.itens[i.id] = saldo;
      s.estoques[v.balcao][i.id] = qtd + (levar ? -1 : 1);
      return v.nome + ' · ' + i.nome + (levar ? ' por −' + compra : ' por +' + venda) + ' ouro.';
    }
    const c = p.producao;
    if (id === 'prod/regar') {
      const alvos = hortas(p.mapas.find(m => m.id === s.mapa), s, o, c.alcance);
      for (const h of alvos) h.regado = true;
      s.regador--;
      return alvos.length + ' canteiro(s) regados. Usos restantes: ' + s.regador + '.';
    }
    const k = { 'prod/forjar': 'ferramenta', 'prod/irrigar': 'irrigacao', 'prod/automatizar': 'automacao', 'prod/adubar': 'adubo' }[id];
    if (livre(s, c[k]) < 1) return 'Falta 1 ' + item(p, c[k]).nome + '.';
    s.itens[c[k]]--;
    if (k === 'ferramenta') s.regador = c.usos;
    else if (k === 'adubo') s.adubadas[o.id] = true;
    else s[k][o.id] = true;
    return { ferramenta: 'Regador forjado.', adubo: 'Bônus na próxima colheita.',
      irrigacao: 'Irrigação noturna instalada.', automacao: 'Colheita automática instalada.' }[k];
  }
  function antesDormir(p, s) {
    if (!p.producao || !p.modulos.campo) return '';
    let n = 0;
    for (const m of p.mapas) for (const o of m.objetos) {
      if (o.tipo !== 'horta' || !s.irrigacao[o.id]) continue;
      for (const h of hortas(m, s, o, p.producao.raio)) { h.regado = true; n++; }
    }
    return n ? 'Irrigação: ' + n + '.' : '';
  }
  function depoisDormir(p, s) {
    if (!p.producao || s.reposto >= s.dia) return '';
    s.reposto = s.dia;
    const avisos = [];
    if (p.modulos.comercio) for (const v of p.producao.comerciantes) {
      if ((s.dia - 1) % v.intervalo) continue;
      const stock = s.estoques[v.balcao];
      for (const r of v.produtos) stock[r.item] = Math.min(r.capacidade, stock[r.item] + r.reposicao);
      avisos.push('Reposição · ' + v.nome);
    }
    if (p.modulos.campo) for (const id of Object.keys(s.automacao))
      if (s.hortas[id]?.pronto) avisos.push(colher(p, s, { id }));
    return avisos.join(' · ');
  }
  function resumo(p, s) {
    if (!p.producao || !p.modulos.campo) return '';
    return 'Regador: ' + s.regador + ' usos · Irrigadores: ' + Object.keys(s.irrigacao).length +
      ' · Colheita automática: ' + Object.keys(s.automacao).length;
  }

  function montar(el, p, onChange) {
    let escolhido, produto;
    function no(pai, tag, titulo = '') {
      const n = document.createElement(tag);
      n.textContent = titulo;
      pai.append(n);
      return n;
    }
    function render() {
      el.replaceChildren();
      const raiz = no(el, 'div');
      const aviso = no(raiz, 'small');
      aviso.setAttribute('role', 'alert');
      function mudar(fn) {
        const novo = { ...p, producao: structuredClone(p.producao) };
        try {
          fn(novo);
          validar(novo);
          if (onChange(novo) === false) throw Error('Alteração recusada.');
          p = novo;
          if (el.contains(raiz)) render();
          return true;
        } catch (e) { aviso.textContent = e.message; return false; }
      }
      function botao(titulo, fn) {
        const b = no(raiz, 'button', titulo);
        b.type = 'button';
        b.onclick = () => mudar(fn);
      }
      function seletor(titulo, opcoes, valor, mudarValor) {
        const select = no(no(raiz, 'label', titulo), 'select');
        for (const op of opcoes) no(select, 'option', op.nome).value = op.id;
        if (valor != null) select.value = valor;
        if (mudarValor) select.onchange = () => {
          if (mudarValor(select.value) === false) select.value = valor;
        };
        return select;
      }
      function campo(get, k, titulo, min, max) {
        const atual = get(p.producao)[k];
        const gravar = x => mudar(n => { get(n.producao)[k] = x; });
        if (Array.isArray(min)) return seletor(titulo, min, atual, gravar);
        const i = no(no(raiz, 'label', titulo), 'input');
        if (min != null) Object.assign(i, { type: 'number', min, max });
        else i.maxLength = 60;
        i.value = atual;
        i.onchange = () => { if (!gravar(min != null ? i.valueAsNumber : i.value.trim())) i.value = atual; };
      }

      const c = p.producao;
      if (!c) {
        no(raiz, 'p', 'Ative a produção para instalar máquinas, forjar regadores e configurar estoque e preços por balcão.');
        botao('Ativar produção e comércio', n => { n.producao = padrao(n); });
        return;
      }
      const itens = p.aventura.itens;
      no(raiz, 'h4', 'Canteiros e ferramentas');
      no(raiz, 'p', 'Cada ação consome uma unidade do material escolhido. O irrigador age ao dormir. A automação recolhe os produtos ao acordar.');
      const base = x => x;
      campo(base, 'irrigacao', 'Instalar irrigador', itens);
      campo(base, 'raio', 'Raio de irrigação em casas', 0, 12);
      campo(base, 'automacao', 'Automatizar colheita', itens);
      campo(base, 'adubo', 'Adubar uma colheita', itens);
      campo(base, 'bonus', 'Produção adicional', 1, 99);
      campo(base, 'ferramenta', 'Forjar regador', itens);
      campo(base, 'alcance', 'Raio do regador em casas', 1, 12);
      campo(base, 'usos', 'Usos até quebrar', 1, 999);

      no(raiz, 'h4', 'Comerciantes');
      no(raiz, 'p', 'Cada balcão precisa de um comerciante. Preços partem da loja em Aventura. Abaixo de meio estoque há acréscimo, acima há desconto.');
      const locais = balcoes(p);
      const livres = locais.filter(b => !c.comerciantes.some(v => v.balcao === b.id));
      if (!locais.length) no(raiz, 'p', 'Coloque um balcão no mapa para abrir uma loja.');
      if (livres.length) {
        const local = seletor('Balcão livre', livres);
        botao('Adicionar comerciante', n => {
          escolhido = local.value;
          n.producao.comerciantes.push(mercador(n, livres.find(b => b.id === escolhido)));
        });
      }
      if (c.comerciantes.length) {
        const get = x => x.comerciantes.find(v => v.balcao === escolhido);
        if (!get(c)) escolhido = c.comerciantes[0].balcao;
        seletor('Editar comerciante', c.comerciantes.map(v => ({ id: v.balcao, nome: v.nome + ' · ' + v.balcao })),
          escolhido, id => { escolhido = id; render(); });
        campo(get, 'nome', 'Nome', null);
        campo(get, 'intervalo', 'Dias entre reposições', 1, 90);
        campo(get, 'margem', 'Preço base (%)', 25, 400);
        campo(get, 'oscilacao', 'Variação máxima (%)', 0, 90);
        const disponiveis = itens.filter(i => !get(c).produtos.some(r => r.item === i.id));
        if (disponiveis.length) {
          const adicionar = seletor('Fora do catálogo', disponiveis);
          botao('Incluir produto', n => {
            produto = adicionar.value;
            get(n.producao).produtos.push({ item: produto, estoque: 1, capacidade: 10, reposicao: 1 });
          });
        }
        const produtos = get(c).produtos;
        if (produtos.length) {
          const reg = x => get(x).produtos.find(r => r.item === produto);
          if (!reg(c)) produto = produtos[0].item;
          seletor('Produto', produtos.map(r => item(p, r.item)), produto, id => { produto = id; render(); });
          campo(reg, 'estoque', 'Estoque inicial', 0, reg(c).capacidade);
          campo(reg, 'capacidade', 'Limite em estoque', 1, 9999);
          campo(reg, 'reposicao', 'Unidades repostas', 0, 9999);
          botao('Retirar produto', n => { get(n.producao).produtos = produtos.filter(r => r.item !== produto); });
        }
        botao('Remover comerciante', n => {
          n.producao.comerciantes = n.producao.comerciantes.filter(v => v.balcao !== escolhido);
        });
      }
      botao('Remover regras de produção', n => { delete n.producao; });
    }
    render();
  }

  const api = { padrao, validar, iniciar, opcoes, acao, antesDormir, depoisDormir, resumo, montar };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else globalThis.Producao = api;
})();
