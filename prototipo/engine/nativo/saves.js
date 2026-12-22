;(function () {
  'use strict';

  const modos = ['campanha', 'teste'];
  const limite = 8 * 1024 * 1024;
  let sessao, janela, baseIsolada;
  // O projeto ainda não foi lido. Se o boot falhar, os scripts defer
  // subsequentes encontram a barreira, nunca as chaves do protótipo.
  function isolar() {
    if (baseIsolada) return;
    const indisponivel = () => { throw Error('O armazenamento local não está disponível.'); };
    let base;
    try { base = globalThis.localStorage; } catch { /* Acesso negado pelo navegador. */ }
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: false,
      get() { return sessao ? sessao.storage : indisponivel(); }
    });
    baseIsolada = base || { getItem: indisponivel, setItem: indisponivel, removeItem: indisponivel,
      get length() { return indisponivel(); } };
  }
  function exigir(ok, texto) {
    if (!ok) throw Error(texto);
  }
  function chave(modo) {
    exigir(modos.includes(modo), 'Escolha campanha ou teste.');
    return 'cindars-hope.web.v1.' + modo;
  }
  function prefixo(id, previa = false) {
    exigir(typeof id === 'string' && /^[A-Za-z0-9_-]{1,96}$/.test(id), 'Identificador de projeto inválido.');
    return (previa ? 'vaalara.previa.v1.' : 'vaalara.nativo.v1.') + id + '.';
  }

  // A validação nativa lê uma cópia descartável. Limite a expansão antes de
  // enviar andares compactados ao decodificador para evitar alocações abusivas.
  function validar(raw, modo = 'campanha') {
    chave(modo);
    exigir(typeof raw === 'string' && raw.length && raw.length <= limite, 'JSON vazio ou acima do limite.');
    exigir(globalThis.Estado?.inspecionar, 'Abra as gravações na página do jogo.');
    const ler = texto => JSON.parse(texto, (k, v) => {
      exigir(!['__proto__', 'prototype', 'constructor'].includes(k) &&
        (typeof v !== 'number' || Number.isFinite(v)), 'Valor ou chave insegura no JSON.');
      return v;
    });
    const original = ler(raw);
    const historico = original?.adv?.visited;
    if (historico?.codec === 'floor-lz-1') {
      globalThis.AndaresCompactos.abrirAndares(historico, ler);
    } else if (historico?.codec === 'floor-tokens-1') {
      let total = 0;
      for (const { packed, dictionary } of Object.values(historico.floors)) {
        exigir(typeof packed === 'string' && Array.isArray(dictionary) && dictionary.every(v => typeof v === 'string'),
          'Dicionário de andar inválido.');
        total += packed.length;
        const texto = packed.replace(/~([0-9a-z]+);/g, (_, indice) => {
          const palavra = dictionary[parseInt(indice, 36)];
          exigir(typeof palavra === 'string' && (total += palavra.length) <= limite * 6, 'Andar inválido ou muito grande.');
          return palavra;
        });
        ler(texto);
      }
    }
    const resultado = globalThis.Estado.inspecionar(modo, { getItem: () => raw });
    exigir(resultado.status === 'pronto', 'Gravação incompatível com os dados do projeto.');
    const s = resultado.state;
    return { versao: original.version, dia: s.day, cena: globalThis.Estado.locais[s.scene], nivel: s.level };
  }

  function criar(base, id, previa = false) {
    const inicio = prefixo(id, previa);
    const copia = modo => (previa ? 'vaalara.reserva-previa.v1.' : 'vaalara.reserva.v1.') + id + '.' + modo;
    const bloqueios = new Set();
    const listar = () => {
      const lista = [];
      for (let i = 0; i < base.length; i++) {
        const k = base.key(i);
        if (k?.startsWith(inicio)) lista.push(k.slice(inicio.length));
      }
      return lista;
    };
    function gravavel(k) {
      exigir(!bloqueios.has(k), 'Recarregue o jogo para continuar após a importação.');
      return inicio + k;
    }
    const metodos = {
      get length() { return listar().length; },
      key(i) { return listar()[Number(i)] ?? null; },
      getItem(k) { return base.getItem(inicio + String(k)); },
      setItem(k, v) { base.setItem(gravavel(String(k)), String(v)); },
      removeItem(k) { base.removeItem(gravavel(String(k))); },
      clear() { for (const k of listar().map(gravavel)) base.removeItem(k); }
    };
    const storage = new Proxy(metodos, {
      get(obj, k) { return k in obj || typeof k !== 'string' ? obj[k] : obj.getItem(k) ?? undefined; },
      set(obj, k, v) { obj.setItem(k, v); return true; },
      deleteProperty(obj, k) { obj.removeItem(k); return true; },
      ownKeys() { return listar(); },
      getOwnPropertyDescriptor(obj, k) {
        const value = obj.getItem(k);
        if (value !== null) return { value, enumerable: true, configurable: true, writable: true };
      }
    });
    function ler(modo, reserva = false) {
      const k = chave(modo);
      return base.getItem(reserva ? copia(modo) : inicio + k);
    }
    function backup(modo, esperado) {
      const raw = ler(modo);
      exigir(raw !== null && raw === esperado, 'Gravação alterada ou ausente. Atualize a lista.');
      validar(raw, modo);
      base.setItem(copia(modo), raw);
    }
    function importar(modo, raw, esperado) {
      const k = chave(modo);
      const info = validar(raw, modo);
      const atual = ler(modo);
      exigir(atual === esperado, 'Outra aba modificou a gravação. Atualize a lista.');
      if (atual === raw) return info;
      // Nunca substitua uma reserva válida por uma partida corrompida.
      let valido = false;
      if (atual !== null) {
        try { validar(atual, modo); valido = true; } catch { /* Disponível para exportação bruta. */ }
      }
      const anterior = ler(modo, true);
      if (valido) backup(modo, atual);
      try {
        exigir(ler(modo) === atual, 'Outra aba modificou a gravação. Atualize a lista.');
        base.setItem(inicio + k, raw);
      } catch (e) {
        if (valido && ler(modo, true) === atual) {
          if (anterior === null) base.removeItem(copia(modo));
          else base.setItem(copia(modo), anterior);
        }
        throw e;
      }
      // A partida que já estava aberta ainda pode tentar persistir em pagehide.
      bloqueios.add(k);
      return info;
    }
    return { id, previa, storage, ler, backup, importar, original: modo => base.getItem(chave(modo)) };
  }

  function baixar(nome, raw) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([raw], { type: 'application/json' }));
    link.download = nome + '.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }
  function no(pai, tag, texto = '') {
    const n = document.createElement(tag);
    n.textContent = texto;
    pai.append(n);
    return n;
  }
  const resumo = info => 'Dia ' + info.dia + ' · ' + info.cena + ' · Nível ' + info.nivel + ' · v' + info.versao;
  function montar(el, id) {
    const banco = sessao || criar(baseIsolada || globalThis.localStorage, id);
    exigir(banco.id === id, 'A página pertence a outro projeto.');
    function render(mensagem = '') {
      el.replaceChildren();
      no(el, 'h2', (banco.previa ? 'Gravações da prévia · ' : 'Gravações · ') + id);
      no(el, 'p', 'O jogo usa uma cópia isolada. Transfira o JSON entre arquivos, navegadores ou computadores. A importação reserva a última partida válida do destino.');
      const aviso = no(el, 'output', mensagem);
      aviso.setAttribute('role', 'status');
      const falha = e => { aviso.textContent = e.name === 'QuotaExceededError'
        ? 'Sem espaço para a gravação e sua reserva. Exporte a partida atual.' : e.message; };
      function botao(pai, texto, acao) {
        const b = no(pai, 'button', texto);
        b.type = 'button';
        b.onclick = async () => { try { await acao(); } catch (e) { falha(e); } };
      }
      for (const modo of modos) {
        const bloco = no(el, 'section');
        const nome = modo === 'campanha' ? 'Campanha' : 'Teste';
        no(bloco, 'h3', nome);
        const atual = banco.ler(modo), reserva = banco.ler(modo, true);
        const arquivo = id + '-' + modo;
        function confirmar(raw, origem) {
          exigir(raw != null, 'Não há gravação acessível nesta origem.');
          const info = validar(raw, modo);
          const texto = origem + ' · ' + resumo(info) + '\n' +
            (atual === null ? 'Importar para ' : 'Substituir a cópia de ') + nome + '?';
          if (!globalThis.confirm(texto)) return;
          banco.importar(modo, raw, atual);
          render(nome + ' importado. Recarregue antes de continuar.');
        }
        function mostrar(raw, anterior) {
          const legenda = anterior ? 'Reserva' : 'Atual';
          if (raw === null) { no(bloco, 'p', legenda + ' · vazia'); return; }
          let ok = false;
          try {
            no(bloco, 'p', legenda + ' · ' + resumo(validar(raw, modo)));
            ok = true;
          } catch { no(bloco, 'p', legenda + ' · inválida. Exporte o arquivo bruto antes de substituir.'); }
          botao(bloco, 'Exportar ' + legenda.toLowerCase(), () => baixar(arquivo + (anterior ? '-reserva' : ''), raw));
          if (!ok) return;
          if (anterior) botao(bloco, 'Restaurar reserva', () => confirmar(raw, 'Reserva'));
          else botao(bloco, 'Criar reserva', () => {
            if (reserva !== null && !globalThis.confirm('Substituir a reserva de ' + nome + '?')) return;
            banco.backup(modo, atual);
            render('Reserva criada.');
          });
        }
        mostrar(atual, false);
        mostrar(reserva, true);
        const input = no(bloco, 'input');
        input.type = 'file';
        input.accept = '.json,application/json';
        input.hidden = true;
        input.onchange = async () => {
          const file = input.files[0];
          if (!file) return;
          try {
            exigir(file.size <= limite, 'O arquivo excede 8 MiB.');
            const raw = await file.text();
            if (bloco.isConnected) confirmar(raw, 'Arquivo ' + file.name);
          } catch (e) { falha(e); }
          finally { input.value = ''; }
        };
        botao(bloco, 'Importar JSON', () => input.click());
        botao(bloco, 'Ler original', () => confirmar(banco.original(modo), 'Original · somente leitura'));
      }
      no(el, 'p', 'Ler original só acessa a mesma origem e o mesmo perfil. Se o navegador separar páginas locais, importe o JSON no próprio jogo com Ctrl + Shift + S.');
      botao(el, 'Atualizar', () => render());
      botao(el, 'Recarregar jogo', () => {
        if (location.hash === '#gravacoes') location.replace(location.href.split('#')[0]);
        location.reload();
      });
    }
    render();
  }

  function abrir() {
    if (janela?.open) return;
    janela = no(document.body, 'dialog');
    janela.style.cssText = 'width:min(640px,92vw);height:auto;max-height:90vh;margin:auto;color:#faf5db;background:#14292a;border:1px solid #ceac67;border-radius:14px;padding:0;overflow:auto';
    const raiz = no(janela, 'div').attachShadow({mode:'open'});
    no(raiz, 'style', 'article{font:15px/1.45 system-ui;padding:20px}h2,h3,p{margin:6px 0}section{border-top:1px solid #736643;padding:10px 0}button{font:inherit;background:#23443e;color:#fff2c2;border:1px solid #71876d;border-radius:6px;padding:6px 10px;margin:4px 5px 4px 0;cursor:pointer}button:hover{background:#356156}output{color:#ffc875;position:sticky;top:0;background:#14292a;display:block}');
    const painel = no(raiz, 'article');
    const fechar = no(painel, 'button', 'Fechar');
    fechar.style.float = 'right';
    fechar.onclick = () => janela.close();
    janela.onclose = e => e.currentTarget.remove();
    const area = no(painel, 'div');
    try { montar(area, sessao.id); } catch (e) { no(area, 'p', e.message); }
    janela.showModal();
  }

  function instalar(id, previa = false) {
    if (sessao) {
      exigir(sessao.id === id && sessao.previa === previa, 'Outro projeto já foi instalado nesta página.');
      return sessao.storage;
    }
    isolar();
    const novo = criar(baseIsolada, id, previa);
    sessao = novo;
    if (typeof document !== 'undefined') {
      globalThis.addEventListener('keydown', e => {
        if (e.ctrlKey && e.shiftKey && e.code === 'KeyS') {
          e.preventDefault();
          e.stopImmediatePropagation();
          abrir();
        } else if (janela?.open) e.stopImmediatePropagation();
      }, true);
      const hash = () => { if (location.hash === '#gravacoes') abrir(); };
      globalThis.addEventListener('hashchange', hash);
      if (document.readyState !== 'complete') document.addEventListener('DOMContentLoaded', hash, { once: true });
      else hash();
    }
    return sessao.storage;
  }

  const api = { instalar, montar, validar, criar, prefixo };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else {
    isolar();
    globalThis.SavesNativos = api;
  }
})();
