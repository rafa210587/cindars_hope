;(function () {
  'use strict';

  const modos = { ciclo: 'Repetir', volta: 'Ida e volta', fixo: 'Pausar no primeiro' };
  const ondas = { sine: 'Senoidal', triangle: 'Triangular', square: 'Quadrada' };
  const eventos = {
    coleta: ['Coleta', 659, 988], vitoria: ['Vitória', 523, 659, 784, 1047],
    combate: ['Combate', 196, 98], viagem: ['Viagem', 392, 587, 784],
    conversa: ['Conversa', 440, 523], passo: ['Passo', 117]
  };
  const limites = {
    fps: ['Quadros por segundo', 1, 30], inicio: ['Primeiro quadro', 1, 76],
    fim: ['Último quadro', 1, 76], escurecer: ['Escuridão (%)', 0, 85],
    raio: ['Raio de luz (px)', 40, 500], volume: ['Volume (%)', 0, 100],
    particulas: ['Partículas por ação', 0, 48]
  };
  function padrao() {
    return { fps: 10, inicio: 1, fim: 76, modo: 'ciclo', escurecer: 16,
      raio: 260, volume: 28, onda: 'triangle', particulas: 14, cor: '#ffda79' };
  }

  function validar(c) {
    if (!c || typeof c !== 'object' || Array.isArray(c) ||
        Object.keys(c).length !== Object.keys(padrao()).length ||
        !Object.keys(padrao()).every(k => Object.hasOwn(c, k))) {
      throw new Error('Configuração de efeitos inválida.');
    }
    for (const [k, [nome, min, max]] of Object.entries(limites)) {
      if (!Number.isInteger(c[k]) || c[k] < min || c[k] > max)
        throw new Error(nome + ' deve ser inteiro entre ' + min + ' e ' + max + '.');
    }
    if (c.inicio > c.fim) throw new Error('O primeiro quadro deve vir antes ou coincidir com o último.');
    if (typeof c.modo !== 'string' || !Object.hasOwn(modos, c.modo) ||
        typeof c.onda !== 'string' || !Object.hasOwn(ondas, c.onda) ||
        typeof c.cor !== 'string' || !/^#[0-9a-f]{6}$/i.test(c.cor))
      throw new Error('Modo, timbre ou cor inválidos.');
    return true;
  }

  // O atlas tem clipes de comprimentos diferentes para cada direção.
  function quadro(c, ms, total) {
    if (!Number.isInteger(total) || total < 1) throw new Error('Clipe sem quadros.');
    const primeiro = Math.min(total, c.inicio) - 1;
    const n = Math.min(total, c.fim) - primeiro;
    if (n === 1 || c.modo === 'fixo') return primeiro;
    const t = Math.floor(Math.max(ms, 0) * c.fps / 1000);
    if (c.modo === 'ciclo') return primeiro + t % n;
    const periodo = 2 * (n - 1);
    const fase = t % periodo;
    return primeiro + Math.min(fase, periodo - fase);
  }

  let audio;
  function ativar() {
    if (globalThis.navigator?.userActivation?.isActive === false) return;
    try {
      const Contexto = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Contexto) return;
      audio ??= new Contexto();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
    } catch { audio = null; }
  }

  let pulso;
  function tocar(c, tipo) {
    if (!Object.hasOwn(eventos, tipo)) return;
    const passo = tipo === 'passo';
    if (!passo || !pulso) pulso = { inicio: null, passo };
    if (!audio || !c.volume || audio.state === 'closed') return;
    const duracao = passo ? 0.055 : 0.19;
    const agora = audio.currentTime;
    eventos[tipo].slice(1).forEach((hz, i) => {
      const inicio = agora + i * 0.105;
      const tom = audio.createOscillator();
      const ganho = audio.createGain();
      tom.type = c.onda;
      tom.frequency.value = hz;
      ganho.gain.setValueAtTime(0, inicio);
      ganho.gain.linearRampToValueAtTime(c.volume * (passo ? 0.0004 : 0.0012), inicio + 0.008);
      ganho.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);
      tom.connect(ganho).connect(audio.destination);
      tom.start(inicio);
      tom.stop(inicio + duracao);
    });
  }

  function desenhar(ctx, c, ms, x, y, clima) {
    const { width, height } = ctx.canvas;
    ctx.save();
    if (c.escurecer) {
      const luz = ctx.createRadialGradient(x, y - 28, 0, x, y - 28, c.raio);
      luz.addColorStop(0, 'rgba(255,214,134,.12)');
      luz.addColorStop(0.24, 'rgba(20,21,53,0)');
      luz.addColorStop(1, 'rgba(20,21,53,' + c.escurecer / 100 + ')');
      ctx.fillStyle = luz;
      ctx.fillRect(0, 0, width, height);
    }
    if (clima?.toLowerCase() === 'chuva') {
      ctx.fillStyle = 'rgba(206,235,255,.52)';
      for (let i = 0; i < 96; i++)
        ctx.fillRect(i * 173 % width, Math.floor((i * 97 + ms * 0.38) % height), 1, 8);
    }
    if (pulso) {
      pulso.inicio ??= ms;
      const curto = pulso.passo;
      const t = (ms - pulso.inicio) / (curto ? 220 : 680);
      if (t >= 1 || t < 0) pulso = null;
      else {
        const n = curto ? Math.ceil(c.particulas / 5) : c.particulas;
        ctx.fillStyle = c.cor;
        ctx.globalAlpha = 1 - t * t;
        for (let i = 0; i < n; i++) {
          const a = i * 2.4;
          const r = (0.15 + t) * (curto ? 14 : 32 + i % 5 * 8);
          const dy = curto ? -8 * t : -28 - 80 * t + 64 * t * t;
          ctx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * 0.5 + dy), 3, 3);
        }
      }
    }
    ctx.restore();
  }

  function montar(elemento, config, onChange) {
    validar(config);
    let atual = config;
    elemento.replaceChildren();
    function campo(nome, opcoes) {
      const label = document.createElement('label');
      const input = document.createElement(opcoes ? 'select' : 'input');
      if (opcoes) for (const [id, texto] of Object.entries(opcoes))
        input.add(new Option(Array.isArray(texto) ? texto[0] : texto, id));
      label.append(nome, input);
      elemento.append(label);
      return input;
    }
    const controles = {};
    for (const k of ['fps', 'inicio', 'fim', 'modo', 'escurecer', 'raio', 'volume', 'onda', 'particulas', 'cor']) {
      const opcoes = { modo: modos, onda: ondas }[k];
      const [nome, min, max] = limites[k] || [{ modo: 'Reprodução', onda: 'Timbre', cor: 'Cor das partículas' }[k]];
      const input = controles[k] = campo(nome, opcoes);
      if (limites[k]) Object.assign(input, { type: 'number', min, max });
      if (k === 'cor') input.type = 'color';
      input.value = atual[k];
      input.onchange = () => {
        const novo = { ...atual, [k]: limites[k] ? input.valueAsNumber : input.value };
        if (novo.inicio > novo.fim) novo[k === 'inicio' ? 'fim' : 'inicio'] = novo[k];
        try { validar(novo); }
        catch { input.value = atual[k]; return; }
        controles.inicio.value = novo.inicio;
        controles.fim.value = novo.fim;
        atual = novo;
        onChange(novo);
      };
    }
    const evento = campo('Evento', eventos);
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.textContent = 'Testar som e partículas';
    botao.onclick = () => { ativar(); tocar(atual, evento.value); };
    elemento.append(botao);
  }

  const api = { padrao, validar, montar, quadro, ativar, tocar, desenhar };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else globalThis.Efeitos = api;
})();
