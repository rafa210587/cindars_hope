;(function () {
  'use strict';
  const E = typeof module === 'undefined' ? globalThis.Efeitos : require('../efeitos.js');
  const eventos = { coleta: 'Coleta', passo: 'Passo', viagem: 'Viagem', conversa: 'Conversa',
    combate: 'Combate', vitoria: 'Vitória', musica: 'Música de fundo' };
  const MB = 1024 * 1024;
  const limite = 5 * MB;

  function exigir(condicao, mensagem) {
    if (!condicao) throw Error(mensagem);
  }
  function cabecalho(src, prefixo) {
    exigir(typeof src === 'string' && src.length <= Math.ceil(limite / 3) * 4 + 64 && src.startsWith(prefixo),
      'Formato inválido ou arquivo acima de 5 MiB.');
    const dados = src.slice(prefixo.length);
    exigir(dados.length % 4 === 0 && /^[A-Za-z0-9+/]+={0,2}$/.test(dados) &&
      dados.length * 3 / 4 - (dados.endsWith('==') ? 2 : dados.endsWith('=') ? 1 : 0) <= limite,
      'Dados de mídia inválidos.');
    return atob(dados.slice(0, 44));
  }
  function dimensoes(src, colunas) {
    const inicio = cabecalho(src, 'data:image/png;base64,');
    exigir(inicio.startsWith('\x89PNG\r\n\x1a\n\x00\x00\x00\x0dIHDR') && inicio.length >= 33 &&
      atob(src.slice(-16)).endsWith('IEND\xaeB\x60\x82'), 'Escolha um PNG completo.');
    const dados = new DataView(Uint8Array.from(inicio, letra => letra.charCodeAt(0)).buffer);
    const w = dados.getUint32(16), h = dados.getUint32(20);
    exigir(w && h && w <= 8192 && h <= 8192 && w * h <= 4194304, 'Use até 8192 px por eixo e 4.194.304 pixels no total.');
    exigir(Number.isInteger(colunas) && colunas >= 1 && colunas <= 64 && w % colunas === 0,
      'Divida a largura de ' + w + ' px em 1 a 64 colunas iguais.');
    return { w, h };
  }

  function tipoSom(bytes) {
    if (bytes.startsWith('RIFF') && bytes.slice(8, 12) === 'WAVE') return 'wav';
    if (bytes.startsWith('OggS')) return 'ogg';
    if (bytes.startsWith('ID3') || (bytes.charCodeAt(0) === 255 && (bytes.charCodeAt(1) & 224) === 224)) return 'mpeg';
    throw Error('Escolha um áudio WAV, MP3 ou OGG.');
  }

  function validar(p) {
    exigir(Array.isArray(p.midia) && p.midia.length <= 64 && p.sons && typeof p.sons === 'object' &&
      !Array.isArray(p.sons), 'Use no máximo 64 imagens e um som por evento.');
    const ids = new Set(['verde']);
    let total = 0;
    for (const a of p.midia) {
      exigir(a && typeof a.id === 'string' && /^[A-Za-z][A-Za-z0-9_-]{0,63}$/.test(a.id) &&
        !(a.id in Object.prototype) && !ids.has(a.id) && typeof a.nome === 'string' && a.nome.trim() &&
        a.nome.length <= 60 && Number.isInteger(a.altura) && a.altura >= 8 && a.altura <= 200,
        'Confira o nome, o ID e a altura (8 a 200 px) da imagem.');
      ids.add(a.id);
      dimensoes(a.src, a.colunas);
      if(a.animacao)E.validar(a.animacao);
      total += a.src.length;
    }
    for (const [id, src] of Object.entries(p.sons)) {
      exigir(Object.hasOwn(eventos, id) && typeof src === 'string', 'Evento de áudio inválido.');
      const mime = /^data:audio\/(mpeg|wav|x-wav|ogg);base64,/.exec(src);
      exigir(mime && tipoSom(cabecalho(src, mime[0])) === mime[1].replace('x-', ''), 'Formato de áudio inválido.');
      total += src.length;
    }
    exigir(total <= 15 * MB, 'A biblioteca excede 15 MiB em base64.');
    return true;
  }

  function remover(p, id) {
    exigir(p.heroi!==id&&p.andar!==id,'Troque primeiro a imagem do personagem.');
    const mapa = p.mapas.find(m => m.objetos.some(o => o.arte === id));
    exigir(!mapa, 'Troque primeiro a imagem usada em ' + mapa?.nome + '.');
    return { ...p, midia: p.midia.filter(a => a.id !== id) };
  }

  let trilha;
  function musica(p, ativo) {
    const src = ativo && p.sons.musica;
    if (trilha && trilha.src !== src) {
      trilha.pause();
      trilha = null;
    }
    if (!src || typeof Audio === 'undefined') return;
    const faixa = trilha ??= new Audio(src);
    faixa.volume = p.efeitos.volume / 100;
    faixa.loop = true;
    if (faixa.paused) faixa.play().catch(() => { if (trilha === faixa) trilha = null; });
  }

  const tocando = new Map();
  function tocar(p, tipo) {
    if (tipo === 'musica' || !Object.hasOwn(eventos, tipo)) return;
    const src = p.sons[tipo];
    const anterior = tocando.get(tipo);
    if (anterior) {
      anterior.pause();
      tocando.delete(tipo);
    }
    if (!src || !p.efeitos.volume || typeof Audio === 'undefined') return E.tocar(p.efeitos, tipo);
    E.tocar({ ...p.efeitos, volume: 0 }, tipo);
    const audio = new Audio(src);
    tocando.set(tipo, audio);
    audio.volume = p.efeitos.volume / 100;
    audio.onended = () => { if (tocando.get(tipo) === audio) tocando.delete(tipo); };
    audio.play().catch(() => {
      if (tocando.get(tipo) === audio) {
        tocando.delete(tipo);
        E.tocar(p.efeitos, tipo);
      }
    });
  }

  async function importar(file, png) {
    exigir(file.size > 0 && file.size <= limite, 'Escolha um arquivo de até 5 MiB.');
    const tipo = png ? 'image/png' : 'audio/' + tipoSom(
      String.fromCharCode(...new Uint8Array(await file.slice(0, 16).arrayBuffer())));
    const src = await new Promise((resolve, reject) => {
      const leitor = new FileReader();
      leitor.onerror = () => reject(Error('Não foi possível ler o arquivo.'));
      leitor.onload = () => resolve(leitor.result);
      leitor.readAsDataURL(file.slice(0, file.size, tipo));
    });
    if (png) {
      dimensoes(src, 1);
      const img = new Image();
      img.src = src;
      await img.decode().catch(() => { throw Error('Não foi possível abrir o PNG.'); });
    } else {
      await new Promise((resolve, reject) => {
        const audio = new Audio();
        audio.preload = 'metadata';
        audio.onloadedmetadata = resolve;
        audio.onerror = () => reject(Error('Este navegador não conseguiu abrir o áudio.'));
        audio.src = src;
      });
    }
    return src;
  }

  function criar(pai, tag, texto = '') {
    const no = document.createElement(tag);
    no.textContent = texto;
    pai.append(no);
    return no;
  }

  function previa(pai, a, efeitos, erro) {
    const canvas = criar(pai, 'canvas');
    canvas.width = 240;
    canvas.height = 210;
    canvas.style.cssText = 'display:block;width:100%;max-width:240px;height:auto;image-rendering:pixelated';
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const imagem = new Image();
    imagem.onerror = () => erro(Error('A imagem não pôde ser exibida.'));
    imagem.onload = () => {
      let anterior = -1;
      const w = imagem.naturalWidth / a.colunas, h = imagem.naturalHeight;
      const escala = Math.min(240 / w, a.altura / h);
      const largura = Math.max(1, Math.round(w * escala)), altura = Math.max(1, Math.round(h * escala));
      const texto = criar(pai, 'small');
      function quadro(ms) {
        if (!canvas.isConnected) return;
        const c = efeitos();
        const i = E.quadro(c, ms, a.colunas);
        if (i !== anterior) {
          ctx.clearRect(0, 0, 240, 210);
          ctx.drawImage(imagem, w * i, 0, w, h, Math.round((240 - largura) / 2), 205 - altura, largura, altura);
          anterior = i;
        }
        const nome = (i + 1) + '/' + a.colunas + ' · ' + w + ' × ' + h + ' px · ' + c.fps + ' qps';
        if (texto.textContent !== nome) texto.textContent = nome;
        requestAnimationFrame(quadro);
      }
      requestAnimationFrame(quadro);
    };
    imagem.src = a.src;
  }

  function montar(el, p, onChange) {
    el.replaceChildren();
    const raiz = criar(el, 'div');
    const aviso = criar(raiz, 'p');
    aviso.setAttribute('role', 'alert');
    const erro = e => { aviso.textContent = e.message; };
    function emitir(novo, atualizar = true) {
      validar(novo);
      if (onChange(novo) === false) throw Error('Confira os dados do projeto.');
      p = novo;
      aviso.textContent = '';
      if (atualizar && el.contains(raiz)) montar(el, novo, onChange);
    }
    function botao(pai, texto, fn) {
      const b = criar(pai, 'button', texto);
      b.type = 'button';
      b.onclick = () => { try { fn(); } catch (e) { erro(e); } };
    }
    function arquivo(pai, nome, evento) {
      const input = criar(criar(pai, 'label', nome), 'input');
      input.type = 'file';
      input.accept = evento ? '.mp3,.wav,.ogg' : 'image/png';
      input.onchange = async () => {
        const file = input.files[0];
        if (!file) return;
        input.disabled = true;
        aviso.textContent = 'Lendo ' + file.name + '…';
        try {
          const src = await importar(file, !evento);
          if (!raiz.isConnected) return;
          if (evento) emitir({ ...p, sons: { ...p.sons, [evento]: src } });
          else {
            let i = 1;
            while (p.midia.some(r => r.id === 'sprite_' + i)) i++;
            const nome = file.name.replace(/\.png$/i, '').trim().slice(0, 60) || 'Imagem ' + i;
            const a = { id: 'sprite_' + i, nome, colunas: 1, altura: 64, src };
            emitir({ ...p, midia: [...p.midia, a] });
          }
        } catch (e) { erro(e); }
        finally { input.value = ''; input.disabled = false; }
      };
    }

    criar(raiz, 'h4', 'Imagens e animação');
    criar(raiz, 'p', 'PNG em uma linha de quadros iguais. Até 5 MiB por arquivo e 15 MiB na biblioteca codificada.');
    arquivo(raiz, 'Importar PNG');
    for (const a of p.midia) {
      const grupo = criar(raiz, 'fieldset');
      criar(grupo, 'legend', a.nome);
      for (const [chave, titulo, min, max] of [['nome', 'Nome'], ['colunas', 'Colunas', 1, 64], ['altura', 'Altura no mapa (px)', 8, 200]]) {
        const input = criar(criar(grupo, 'label', titulo), 'input');
        if (min) Object.assign(input, { type: 'number', min, max });
        else input.maxLength = 60;
        input.value = a[chave];
        input.onchange = () => {
          try {
            const novo = { ...a, [chave]: min ? input.valueAsNumber : input.value.trim() };
            emitir({ ...p, midia: p.midia.map(r => r.id === a.id ? novo : r) });
          } catch (e) { erro(e); input.value = a[chave]; }
        };
      }
      const personalizar=criar(grupo,'details');
      criar(personalizar,'summary','Animação desta imagem');
      const anim=a.animacao||p.efeitos;
      function trocarAnim(alteracao){
        const novo={...a,animacao:alteracao?{...anim,...alteracao}:null};
        try{emitir({...p,midia:p.midia.map(r=>r.id===a.id?novo:r)});}
        catch(e){erro(e);}
      }
      for(const [key,label,max] of [['fps','Quadros por segundo',30],['inicio','Primeiro quadro',a.colunas],['fim','Último quadro',a.colunas]]){
        const input=criar(criar(personalizar,'label',label),'input');
        Object.assign(input,{type:'number',min:1,max,value:Math.min(max,anim[key])});
        input.onchange=()=>trocarAnim({[key]:input.valueAsNumber});
      }
      const modo=criar(criar(personalizar,'label','Reprodução'),'select');
      for(const [valor,t] of [['ciclo','Repetir'],['volta','Ida e volta'],['fixo','Pausar']])modo.add(new Option(t,valor));
      modo.value=anim.modo;modo.onchange=()=>trocarAnim({modo:modo.value});
      botao(personalizar,'Usar animação global',()=>trocarAnim(null));
      previa(grupo, a, () => a.animacao||p.efeitos, erro);
      botao(grupo, 'Remover imagem', () => emitir(remover(p, a.id)));
    }

    criar(raiz, 'h4', 'Animação, luz e partículas');
    E.montar(criar(raiz, 'div'), p.efeitos, efeitos => {
      try { emitir({ ...p, efeitos }, false); } catch (e) { erro(e); }
    });
    criar(raiz, 'h4', 'Sons e música');
    criar(raiz, 'p', 'WAV, MP3 ou OGG. Sem arquivo, cada ação usa o timbre acima.');
    for (const [evento, nome] of Object.entries(eventos)) {
      const grupo = criar(raiz, 'fieldset');
      criar(grupo, 'legend', nome);
      const src = p.sons[evento];
      arquivo(grupo, src ? 'Substituir áudio' : 'Importar áudio', evento);
      if (!src) continue;
      const audio = criar(grupo, 'audio');
      audio.preload = 'none';
      audio.controls = true;
      audio.style.width = '100%';
      audio.volume = p.efeitos.volume / 100;
      audio.src = src;
      botao(grupo, 'Remover áudio', () => {
        const sons = { ...p.sons };
        delete sons[evento];
        emitir({ ...p, sons });
        audio.pause();
        if (evento === 'musica') musica(p, false);
      });
    }
  }
  const api = { montar, validar, tocar, musica, remover };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else globalThis.Midia = api;
})();
