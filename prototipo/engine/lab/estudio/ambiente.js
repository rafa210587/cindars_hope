;(function () {
  'use strict';
  const sinteticos = { vento: 'Vento', riacho: 'Riacho', fogueira: 'Fogueira' };
  const transicoes = { fundir: 'Desvanecer', cortina: 'Abrir cortina', nenhuma: 'Sem transição' };
  const padrao = () => ({ transicao: 'fundir', duracao: 450, cor: '#101826', fontes: [] });
  const inteiro = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;

  function validar(p) {
    const c = p.ambiente;
    if (c === undefined) return true;
    if (!c || Object.keys(c).length !== 4 || typeof c.transicao !== 'string' || !Object.hasOwn(transicoes, c.transicao) ||
        !inteiro(c.duracao, 50, 3000) || typeof c.cor !== 'string' || !/^#[0-9a-f]{6}$/i.test(c.cor) ||
        !Array.isArray(c.fontes) || c.fontes.length > 48)
      throw Error('Confira a transição e o limite de 48 fontes.');
    const ids = new Set();
    for (const f of c.fontes) {
      const m = p.mapas.find(x => x.id === f?.mapa);
      if (!m || Object.keys(f).length !== 6 || typeof f.id !== 'string' || !/^[a-z][a-z0-9_]{0,31}$/.test(f.id) ||
          ids.has(f.id) || !inteiro(f.i, 0, m.w * m.h - 1) || !inteiro(f.raio, 1, 96) || !inteiro(f.volume, 0, 100) ||
          typeof f.som !== 'string' || !(Object.hasOwn(sinteticos, f.som) ||
            (Object.hasOwn(p.sons, f.som) && /^data:audio\/(wav|x-wav|mpeg|ogg);base64,/.test(p.sons[f.som]))))
        throw Error('Confira a região, posição, som e alcance da fonte ' + (f?.id || '') + '.');
      ids.add(f.id);
    }
    return true;
  }

  function mixar(p, s) {
    if (!p.ambiente || !s || !p.efeitos.volume) return [];
    const m = p.mapas.find(x => x.id === s.mapa);
    if (!m) return [];
    const vozes = [];
    for (const f of p.ambiente.fontes) {
      if (f.mapa !== s.mapa || !f.volume) continue;
      const dx = f.i % m.w - s.pos % m.w;
      const dy = Math.floor(f.i / m.w) - Math.floor(s.pos / m.w);
      const d = Math.hypot(dx, dy);
      if (d >= f.raio) continue;
      const lateral = m.tema === 'sala' ? dx : (dx - dy) / Math.SQRT2;
      const pan = Math.max(-1, Math.min(1, lateral / Math.max(d, 1)));
      const volume = (1 - d / f.raio) ** 2 * f.volume * p.efeitos.volume / 10000;
      vozes.push({ id: f.id, som: f.som, pan, volume });
    }
    return vozes.sort((a, b) => b.volume - a.volume).slice(0, 8);
  }

  let contexto, projeto, visual, inicio = null, mapa;
  const vozes = new Map();
  const fades = new Map();
  const buffers = new Map();
  function ativar() {
    if (globalThis.navigator?.userActivation?.isActive === false) return;
    try {
      const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Audio) return;
      contexto ??= new Audio();
      if (contexto.state === 'suspended') contexto.resume().catch(() => {});
    } catch { contexto = undefined; }
  }

  // Ruído filtrado em memória. Misture as pontas para não produzir estalos ao repetir.
  function sintetizar(som) {
    const taxa = 22050;
    const buffer = contexto.createBuffer(1, taxa * 5, taxa);
    const amostras = buffer.getChannelData(0);
    const grave = som === 'vento';
    const fogo = som === 'fogueira';
    let base = 0, estalo = 0;
    for (let i = 0; i < amostras.length; i++) {
      const ruido = Math.random() * 2 - 1;
      base += (ruido - base) * (grave ? 0.028 : fogo ? 0.07 : 0.48);
      if (fogo && Math.random() < 0.0006) estalo = 0.5;
      const onda = grave ? 0.6 + 0.3 * Math.sin(i * Math.PI * 4 / amostras.length) : 0.22;
      amostras[i] = (base * onda + ruido * estalo) * Math.min(1, i / 350, (amostras.length - 1 - i) / 350);
      estalo *= 0.97;
    }
    return buffer;
  }

  function criarVoz(p, v) {
    const ganho = contexto.createGain();
    ganho.gain.value = 0;
    const pan = contexto.createStereoPanner();
    pan.connect(ganho).connect(contexto.destination);
    const voz = { ganho, pan };
    if (Object.hasOwn(sinteticos, v.som)) {
      if (!buffers.has(v.som)) buffers.set(v.som, sintetizar(v.som));
      const fonte = contexto.createBufferSource();
      fonte.loop = true;
      fonte.buffer = buffers.get(v.som);
      fonte.connect(pan);
      fonte.start();
      voz.parar = () => fonte.stop();
    } else {
      const audio = new Audio(p.sons[v.som]);
      audio.loop = true;
      const fonte = contexto.createMediaElementSource(audio);
      fonte.connect(pan);
      voz.parar = () => { audio.pause(); fonte.disconnect(); };
      audio.play().catch(() => {
        if (vozes.get(v.id) === voz) { vozes.delete(v.id); encerrar(voz, 0); }
      });
    }
    return voz;
  }

  function encerrar(voz, segundos) {
    const fim = () => { voz.parar(); voz.pan.disconnect(); voz.ganho.disconnect(); };
    if (!segundos) return fim();
    voz.ganho.gain.setTargetAtTime(0, contexto.currentTime, segundos / 5);
    fades.set(voz, setTimeout(() => { fades.delete(voz); fim(); }, segundos * 1000));
  }
  function parar() {
    for (const voz of vozes.values()) encerrar(voz, 0);
    vozes.clear();
    for (const [voz, timer] of fades) { clearTimeout(timer); encerrar(voz, 0); }
    fades.clear();
    projeto = visual = mapa = undefined;
    inicio = null;
  }

  function atualizar(p, s) {
    if (!p.ambiente || !s) { parar(); return; }
    if (!contexto) return;
    if (projeto && projeto !== p) parar();
    projeto = p;
    const lista = mixar(p, s);
    const segundos = p.ambiente.duracao / 1000;
    for (const [id, voz] of vozes) if (!lista.some(v => v.id === id)) {
      vozes.delete(id);
      encerrar(voz, segundos);
    }
    for (const v of lista) {
      let voz = vozes.get(v.id);
      if (!voz) {
        try { voz = criarVoz(p, v); }
        catch { continue; }
        vozes.set(v.id, voz);
      }
      voz.ganho.gain.setTargetAtTime(v.volume / 2, contexto.currentTime, segundos / 5);
      voz.pan.pan.setTargetAtTime(v.pan, contexto.currentTime, 0.05);
    }
  }

  function desenhar(ctx, p, s, ms) {
    const c = p.ambiente;
    if (!c || !s || c.transicao === 'nenhuma') { visual = undefined; inicio = null; return; }
    if (visual === s && mapa !== s.mapa) inicio = ms;
    visual = s;
    mapa = s.mapa;
    if (inicio === null) return;
    const t = (ms - inicio) / c.duracao;
    if (t >= 1 || t < 0) { inicio = null; return; }
    const parte = 1 - t * t * (3 - 2 * t);
    const { width, height } = ctx.canvas;
    ctx.save();
    ctx.fillStyle = c.cor;
    if (c.transicao === 'fundir') {
      ctx.globalAlpha = parte;
      ctx.fillRect(0, 0, width, height);
    } else {
      const w = Math.ceil(width * parte / 2);
      ctx.fillRect(0, 0, w, height);
      ctx.fillRect(width - w, 0, w, height);
    }
    ctx.restore();
  }

  function montar(el, p, onChange) {
    function no(pai, tag, texto = '') {
      const n = document.createElement(tag);
      n.textContent = texto;
      pai.append(n);
      return n;
    }
    function render() {
      el.replaceChildren();
      const raiz = no(el, 'div');
      const aviso = no(raiz, 'small');
      aviso.setAttribute('role', 'alert');
      function alterar(fn) {
        const novo = { ...p, ambiente: structuredClone(p.ambiente) };
        try {
          fn(novo);
          validar(novo);
          if (onChange(novo) === false) throw Error('Alteração recusada.');
          p = novo;
          if (el.contains(raiz)) render();
          return true;
        } catch (e) { aviso.textContent = e.message; return false; }
      }
      function botao(pai, nome, mudar) {
        const b = no(pai, 'button', nome);
        b.type = 'button';
        b.onclick = () => alterar(mudar);
      }
      function campo(pai, titulo, valor, gravar, opcoes, max) {
        const l = no(pai, 'label', titulo);
        const lista = typeof opcoes === 'object';
        const input = no(l, lista ? 'select' : 'input');
        if (lista) for (const [id, nome] of Object.entries(opcoes)) no(input, 'option', nome).value = id;
        else if (max) Object.assign(input, { type: 'number', min: opcoes, max });
        else input.type = 'color';
        input.value = valor;
        input.onchange = () => {
          if (!alterar(n => gravar(n.ambiente, max ? input.valueAsNumber : input.value))) input.value = valor;
        };
      }
      const c = p.ambiente;
      if (!c) {
        botao(raiz, 'Ativar áudio espacial e transições', n => { n.ambiente = padrao(); });
        return;
      }
      campo(raiz, 'Entrada na região', c.transicao, (a, v) => a.transicao = v, transicoes);
      campo(raiz, 'Cor de entrada', c.cor, (a, v) => a.cor = v);
      campo(raiz, 'Transição de imagem e som (ms)', c.duracao, (a, v) => a.duracao = v, 50, 3000);
      no(raiz, 'p', 'As oito fontes mais audíveis tocam em repetição. Use fones para conferir a direção ao caminhar.');
      const sons = { ...sinteticos };
      for (const k of Object.keys(p.sons)) sons[k] = 'Áudio importado · ' + k;
      const mapas = Object.fromEntries(p.mapas.map(m => [m.id, m.nome]));
      c.fontes.forEach((f, i) => {
        const m = p.mapas.find(x => x.id === f.mapa);
        const g = no(raiz, 'fieldset');
        no(g, 'legend', 'Fonte · ' + f.id);
        const definir = k => (a, v) => { a.fontes[i][k] = v; };
        campo(g, 'Som', f.som, definir('som'), sons);
        campo(g, 'Região', f.mapa, (a, v) => Object.assign(a.fontes[i], { mapa: v, i: 0 }), mapas);
        const x = f.i % m.w, y = Math.floor(f.i / m.w);
        campo(g, 'Coluna', x + 1, (a, v) => {
          if (!inteiro(v, 1, m.w)) throw Error('Coluna fora da região.');
          a.fontes[i].i = y * m.w + v - 1;
        }, 1, m.w);
        campo(g, 'Linha', y + 1, (a, v) => {
          if (!inteiro(v, 1, m.h)) throw Error('Linha fora da região.');
          a.fontes[i].i = (v - 1) * m.w + x;
        }, 1, m.h);
        campo(g, 'Raio em casas', f.raio, definir('raio'), 1, 96);
        campo(g, 'Volume (%)', f.volume, definir('volume'), 0, 100);
        botao(g, 'Excluir fonte', n => n.ambiente.fontes.splice(i, 1));
      });
      if (c.fontes.length < 48) botao(raiz, 'Adicionar fonte', n => {
        let k = 1;
        while (c.fontes.some(f => f.id === 'fonte_' + k)) k++;
        n.ambiente.fontes.push({ id: 'fonte_' + k, mapa: p.inicio.mapa, i: p.inicio.i, som: 'vento', raio: 6, volume: 60 });
      });
      botao(raiz, 'Remover ambiente', n => { delete n.ambiente; });
    }
    render();
  }
  const api = { padrao, validar, montar, mixar, ativar, atualizar, parar, desenhar };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else globalThis.Ambiente = api;
})();
