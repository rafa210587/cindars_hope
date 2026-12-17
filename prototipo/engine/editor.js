(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const publicado = $('projeto-jogavel');
  const molde = globalThis.ArtePortatil && !publicado ? document.documentElement.outerHTML : null;
  const canvas = document.querySelector('canvas'), ctx = canvas.getContext('2d');
  const n = Vaalara.tamanho, chave = 'vaalara.editor.v1';
  const imagens = {}, historico = [];
  const temas = {
    bosque: {solo:'ground_grass_a', item:'bush_berry', nome:'Frutas', verbo:'Colha'},
    areia: {solo:'ground_sand', item:'rock_ore_2', nome:'Minério', verbo:'Extraia'}
  };
  let projeto = ModelosVaalara[0], partida, pincel = '*', foco = -1;
  let passos = [], movimento, direcao = 'down', pintando = false;
  const aviso = texto => $('dica').textContent = texto;
  const tema = () => temas[projeto.tema];
  const foto = () => JSON.stringify(projeto);

  function salvar() {
    try {
      localStorage.setItem(chave, foto());
      $('salvo').textContent = '✓ Rascunho salvo neste navegador';
    } catch {
      $('salvo').textContent = 'Sem armazenamento local. Exporte o JSON.';
    }
  }
  function trocar(p, lembrar = true) {
    if (lembrar) {
      historico.push(projeto);
      if (historico.length > 100) historico.shift();
    }
    projeto = p;
    $('nome').value = p.nome;
    $('tema').value = p.tema;
    $('meta').value = p.meta;
    $('desfazer').disabled = !historico.length;
    paleta();
    if (!publicado) salvar();
    desenhar();
    aviso('Escolha uma peça e clique no mapa para pintar.');
  }
  function paleta() {
    const t = tema();
    $('paleta').replaceChildren();
    for (const [id, nome, arte] of [['.','Chão',t.solo],['T','Pinheiro','tree_pine'],
      ['~','Água','ground_water'],['*',t.nome,t.item],['@','Início']]) {
      const b = document.createElement('button');
      if (arte) {
        const img = document.createElement('img');
        img.src = imagens[arte].src;
        img.alt = '';
        b.append(img);
      } else b.append('⚑ ');
      b.append(nome);
      b.setAttribute('aria-pressed', pincel === id);
      b.onclick = () => { pincel = id; paleta(); };
      $('paleta').append(b);
    }
  }
  for (const modelo of ModelosVaalara) {
    const b = document.createElement('button');
    b.textContent = modelo.nome;
    b.onclick = () => trocar(modelo);
    $('modelos').append(b);
  }
  $('desfazer').onclick = () => { if (historico.length) trocar(historico.pop(), false); };
  for (const campo of ['nome','tema','meta']) {
    $(campo).onchange = () => {
      try {
        const p = Vaalara.validar({...projeto, [campo]:campo === 'meta' ? Number($(campo).value) : $(campo).value});
        trocar(p);
      } catch (e) { $(campo).value = projeto[campo]; aviso(e.message); }
    };
  }
  $('novo').onclick = () => trocar({versao:1,nome:'Meu mundo',tema:'bosque',meta:1,
    mapa:Array.from({length:n},(_,i) => i === 4 ? '....@.*..' : '.'.repeat(n))});
  $('abrir').onclick = () => $('arquivo').click();
  $('arquivo').onchange = async e => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = '';
    try {
      if (file.size > 32768) throw Error('Limite de 32 KB.');
      const p = Vaalara.validar(JSON.parse(await file.text()));
      Vaalara.criar(p);
      if (!partida) trocar(p);
    } catch (erro) { aviso('Importação recusada. ' + erro.message); }
  };
  $('publicar').hidden = !molde;
  $('publicar').onclick = () => exportar(true);
  $('baixar').onclick = () => exportar(false);
  function exportar(jogo) {
    try { Vaalara.criar(projeto); } catch (e) { return aviso(e.message); }
    const a = document.createElement('a');
    const dados = foto().replaceAll('<','\\u003c');
    const tag = '<script id="projeto-jogavel" type="application/json">'+dados+'<\/script>';
    const conteudo = jogo ? '<!doctype html>'+molde.replace('<head>', () => '<head>'+tag) : foto();
    a.href = URL.createObjectURL(new Blob([conteudo], {type:jogo?'text/html':'application/json'}));
    a.download = projeto.nome + (jogo ? '.html' : '.json');
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };

  function jogar(ativo) {
    try { partida = ativo ? Vaalara.criar(projeto) : null; }
    catch (e) { return aviso(e.message); }
    passos = [];
    movimento = null;
    direcao = 'down';
    $('painel').hidden = $('desfazer').hidden = document.querySelector('nav').hidden = ativo;
    $('partida').hidden = !ativo;
    $('modo').textContent = publicado ? projeto.nome : ativo ? 'TESTE DO JOGO' : 'EDITOR DE MAPA';
    $('jogar').textContent = ativo ? '■  Editar' : '▶  Jogar';
    $('titulo').textContent = projeto.nome;
    $('missao').textContent = tema().verbo + ' ' + projeto.meta + ' porções de ' + tema().nome.toLowerCase() + '.';
    aviso(ativo ? 'Clique em um recurso ou no chão para caminhar.' : 'Clique ou arraste para pintar.');
    desenhar();
  }
  $('jogar').onclick = () => jogar(!partida);
  $('reiniciar').onclick = () => jogar(true);

  // Diamantes de 94 × 48, origem no centro do primeiro piso.
  const centro = i => {
    const x = i % n, y = Math.floor(i / n);
    return [450 + (x-y)*47, 104 + (x+y)*24];
  };
  function localizar(e) {
    const r = canvas.getBoundingClientRect();
    const px = (e.clientX-r.left)*900/r.width, py = (e.clientY-r.top)*590/r.height;
    if (partida) {
      for (let i=0; i<n*n; i++) {
        if (partida.tile(i) !== '*') continue;
        const [x,y] = centro(i);
        if (Math.abs(px-x)<16 && py>=y-29 && py<=y+5) return i;
      }
    }
    const a = (px-450)/94;
    const b = (py-104)/48;
    const x = Math.round(b+a), y = Math.round(b-a);
    return x>=0 && y>=0 && x<n && y<n ? y*n+x : -1;
  }
  function pintar() {
    if (foco < 0 || partida) return;
    const dados = [...projeto.mapa.join('')];
    if (dados[foco] === pincel) return;
    if (dados[foco] === '@') return aviso('Mova o início para outra casa antes de pintar aqui.');
    if (pincel === '@') dados[dados.indexOf('@')] = '.';
    dados[foco] = pincel;
    trocar({...projeto, mapa:projeto.mapa.map((_, i) => dados.slice(i*n,i*n+n).join(''))});
  }
  canvas.onpointermove = e => {
    const i = localizar(e);
    if (i === foco) return;
    foco = i;
    if (pintando && e.buttons) pintar();
    desenhar();
  };
  canvas.onpointerleave = () => { foco = -1; desenhar(); };
  canvas.onlostpointercapture = () => { pintando = false; };
  canvas.onpointerdown = e => {
    if (e.button !== 0) return;
    foco = localizar(e);
    if (foco < 0) return;
    if (!partida) {
      pintando = pincel !== '@';
      canvas.setPointerCapture(e.pointerId);
      pintar();
    } else if (!partida.venceu && !movimento) {
      passos = partida.rota(foco);
      if (!passos.length) return aviso('Escolha outra casa livre e acessível.');
      aviso('A caminho…');
      requestAnimationFrame(animar);
    }
  };
  function animar(agora) {
    if (!partida || partida.venceu) return;
    if (!movimento && passos.length) {
      const alvo = passos.shift(), delta = alvo - partida.pos;
      direcao = ({1:'downright','-1':'upleft',9:'downleft','-9':'upright'})[delta];
      movimento = {alvo, inicio:agora, t:0};
    }
    if (!movimento) return;
    movimento.t = Math.min(1,(agora-movimento.inicio)/235);
    if (movimento.t === 1) {
      partida.passo(movimento.alvo);
      movimento = null;
      if (partida.venceu) { passos = []; aviso('Missão cumprida!'); }
      else if (!passos.length) aviso('Clique no próximo destino.');
    }
    desenhar();
    if (movimento || passos.length) requestAnimationFrame(animar);
  }

  function desenhar() {
    const t = tema(), dados = projeto.mapa.join('');
    const casa = i => partida ? partida.tile(i) : dados[i];
    const heroi = partida ? partida.pos : dados.indexOf('@');
    $('coord').textContent = foco < 0 ? '9 × 9' : 'X ' + (foco%n+1) + '   Y ' + (Math.floor(foco/n)+1);
    if (partida) $('placar').textContent = partida.pontos + ' / ' + projeto.meta;
    ctx.clearRect(0,0,900,590);
    ctx.imageSmoothingEnabled = false;
    const objetos = [];
    for (let i=0; i<n*n; i++) {
      const [x,y] = centro(i), tipo = casa(i);
      const piso = imagens[tipo === '~' ? 'ground_water' : t.solo];
      ctx.save();
      ctx.translate(x,y);
      ctx.beginPath();
      ctx.moveTo(0,-24); ctx.lineTo(47,0); ctx.lineTo(0,24); ctx.lineTo(-47,0); ctx.closePath();
      ctx.fillStyle = tipo === '~' ? '#285871' : '#44442b';
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#406455'; ctx.fill();
      if (piso.naturalWidth) ctx.drawImage(piso,-48,-25,96,50);
      if (i === foco || passos.includes(i)) { ctx.fillStyle = '#fff1a650'; ctx.fill(); }
      ctx.restore();
      ctx.strokeStyle = i === foco ? '#fff4b0' : partida ? '#11231333' : '#eef6cc44';
      ctx.lineWidth = i === foco ? 3 : 1;
      ctx.stroke();
      ctx.restore();
      if (tipo === 'T' || tipo === '*') objetos.push({x,y,tipo});
    }
    let [hx,hy] = centro(heroi);
    if (movimento) {
      const [x,y] = centro(movimento.alvo);
      hx += (x-hx)*movimento.t;
      hy += (y-hy)*movimento.t;
    }
    objetos.push({x:hx,y:hy,tipo:'@'});
    for (const {x,y,tipo} of objetos.sort((a,b) => a.y-b.y)) {
      ctx.save();
      ctx.translate(x,y);
      ctx.beginPath(); ctx.ellipse(0,2,19,8,0,0,Math.PI*2);
      ctx.fillStyle = '#17251977'; ctx.fill();
      if (tipo === '@') {
        const frames = QuadrosPersonagem[movimento ? 'walk/'+direcao : 'idle/'+(direcao.startsWith('up')?'up':'down')].frames;
        const [sx,sy,w,h,px,py] = frames[movimento ? Math.floor(movimento.t*frames.length) : 0];
        const k = 60/h;
        if (imagens.heroi.naturalWidth) ctx.drawImage(imagens.heroi,sx,sy,w,h,-px*k,-py*k,w*k,60);
      } else {
        const arvore = tipo === 'T', img = imagens[arvore?'tree_pine':t.item];
        const altura = arvore ? 104 : 34;
        if (arvore && Math.abs(hx-x)<42 && y>hy && y-hy<125) ctx.globalAlpha = .38;
        if (img.naturalWidth) {
          const largura = altura * img.naturalWidth/img.naturalHeight;
          ctx.drawImage(img,-largura/2,-altura+5,largura,altura);
        }
      }
      ctx.restore();
    }
  }
  for (const id of ['heroi','tree_pine','ground_water','ground_grass_a','ground_sand','bush_berry','rock_ore_2']) {
    const img = imagens[id] = new Image();
    img.onload = desenhar;
    img.onerror = () => aviso('Arte ausente em ' + img.src);
    img.src = globalThis.ArtePortatil?.[id] || (id === 'heroi' ? '../arte/personagem.png' : 'arte/'+id+'.png');
  }
  if (publicado) {
    trocar(Vaalara.validar(JSON.parse(publicado.textContent)), false);
    document.title = projeto.nome;
    $('jogar').hidden = $('salvo').hidden = true;
    jogar(true);
    $('modo').textContent = projeto.nome;
    return;
  }
  try {
    const salvo = localStorage.getItem(chave);
    trocar(salvo ? Vaalara.validar(JSON.parse(salvo)) : projeto, false);
  } catch { trocar(projeto, false); aviso('Não foi possível abrir o rascunho anterior.'); }
})();
