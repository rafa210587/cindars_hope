/* Música local por contexto e efeitos Web Audio. Preferências fora da campanha. */
(()=>{
  'use strict';
  const p={on:true,master:80,sfx:60,music:70,frases:true,...Estado.lerExtra('audio',{})};
  const diretor=TrilhaVaalara.regencia();
  let permitir=TrilhaVaalara.limite(),ctx,efeitos,liberado=false,faixa='farm0',atual,anterior,animacao;
  const escolher=ElencoVaalara.selecao();
  let fala,proximaFala=0,ultimaVoz,erro='';
  const volume=()=>p.on&&!document.hidden?p.master/100:0;
  function aplicar(){
    if(efeitos)efeitos.gain.setTargetAtTime(volume()*p.sfx/100,ctx.currentTime,.012);
    if(fala)fala.volume=volume()*p.sfx/100*fala.nivel;
    for(const canal of [atual,anterior])if(canal){
      const fundo=/^(boss_|enemy_)/.test(canal.id) ? .7 : 1;
      canal.audio.volume=volume()*p.music/100*canal.nivel*fundo;
    }
  }
  function parar(canal){
    if(!canal)return;
    canal.audio.onended=canal.audio.onerror=null;
    canal.audio.pause();canal.audio.removeAttribute('src');canal.audio.load();
  }
  function silencio(){
    cancelAnimationFrame(animacao);parar(anterior);parar(atual);anterior=atual=null;
  }
  function iniciar(canal){
    if(canal.pendente||!canal.audio.paused)return;
    canal.pendente=true;
    canal.audio.play().then(()=>{
      if(canal!==atual)return;
      erro='';
      const inicio=performance.now(),nivel=anterior?.nivel||0;
      const duracao=canal.id==='vitoria'?220:canal.id==='farm0'&&!anterior?300:850;
      function cruzar(agora){
        if(canal!==atual)return;
        const u=Math.min(1,Math.max(0,(agora-inicio)/duracao));
        canal.nivel=Math.sin(u*Math.PI/2);
        if(anterior)anterior.nivel=nivel*Math.cos(u*Math.PI/2);
        aplicar();
        if(u<1)animacao=requestAnimationFrame(cruzar);
        else{parar(anterior);anterior=null;}
      }
      animacao=requestAnimationFrame(cruzar);
    }).catch(e=>{
      if(canal!==atual||e.name==='AbortError')return;
      erro=e.name==='NotAllowedError'?'Toque para ouvir a música.':'Falha ao carregar a trilha.';
    }).finally(()=>{canal.pendente=false;});
  }
  function tocar(){
    if(!liberado||!p.on||!faixa||!p.music||!p.master){if(atual)silencio();return;}
    if(document.hidden||atual?.id===faixa)return;
    cancelAnimationFrame(animacao);
    parar(anterior);anterior=atual;
    const audio=new Audio();
    audio.volume=0;audio.loop=faixa!=='vitoria';
    atual={id:faixa,audio,nivel:0};
    audio.onended=()=>{if(!audio.loop)diretor.fim();};
    audio.src='audio/'+faixa+'.mp3';
    iniciar(atual);
  }
  function cancelarFala(){
    if(fala){fala.pause();fala=null;aplicar();}
  }
  function ativar(){
    if(!p.on||document.hidden)return;
    if(liberado&&ctx?.state==='running'&&atual&&!atual.audio.paused)return;
    liberado=true;
    if(!ctx&&globalThis.AudioContext){
      try{
        ctx=new AudioContext();efeitos=ctx.createGain();efeitos.connect(ctx.destination);aplicar();
      }catch{erro='Efeitos indisponíveis neste navegador.';}
    }
    if(ctx?.state==='suspended')ctx.resume().catch(()=>{});
    tocar();
    if(atual?.audio.paused&&!atual.audio.ended&&!atual.audio.error)iniciar(atual);
  }
  for(const tipo of ['pointerdown','keydown','click'])window.addEventListener(tipo,ativar,true);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      cancelarFala();aplicar();
      for(const c of [atual,anterior])c?.audio.pause();
    }else if(liberado){ativar();aplicar();}
  });
  function tick(s){
    const nova=diretor.faixa(s);
    if(nova!==faixa){
      if(!nova||s?.scene!=='cave')cancelarFala();
      faixa=nova;tocar();
    }
  }
  function abertura(){
    proximaFala=0;diretor.limpar();permitir=TrilhaVaalara.limite();cancelarFala();tick(null);
  }
  function dizer(perfil,tipo){
    if(fala)return;
    const agora=ctx.currentTime;
    const clip=escolher(perfil,tipo,p.frases&&agora>=proximaFala);
    if(!clip)return;
    const voz=new Audio(clip.src);
    voz.nivel=perfil.chefe ? .88 : .4;
    voz.frase=clip.frase;
    voz.onended=voz.onerror=()=>{if(fala===voz){fala=null;aplicar();}};
    fala=voz;
    if(clip.frase)proximaFala=agora+9;
    aplicar();
    voz.play().catch(voz.onerror);
    return voz;
  }
  function inimigo(tipo,e,{critico=false}={}){
    if(tipo==='morte'&&e.type==='boss_ithryndor'&&volume()&&p.music)diretor.venceu();
    if(!efeitos||!p.sfx||!volume()||ctx.state!=='running')return;
    const perfil=VozesCriaturas.perfil(e);
    if(!permitir(tipo,e,perfil,critico,ctx.currentTime))return;
    if(perfil.chefe&&tipo!=='dano'){
      cancelarFala();
      ultimaVoz?.gain.setTargetAtTime(0,ctx.currentTime,.018);
    }
    // Não enfileirar reações atrás de uma frase. Preservar o aviso do chefe.
    if(fala&&(!perfil.chefe||tipo==='dano'))return;
    const gravacao=dizer(perfil,tipo);
    ultimaVoz=VozesCriaturas.tocar(ctx,efeitos,perfil,tipo);
    if(ultimaVoz){
      ultimaVoz.gain.value*=perfil.chefe ? .88 : .4;
      if(gravacao)ultimaVoz.gain.value*=gravacao.frase ? .18 : .29;
    }
  }
  // O contato tem um canal independente das falas. Agrupar golpes simultâneos de área.
  const contatos=new Map(),amostras=new Map();
  function impacto(tipo,atraso=0,peso=0){
    if(!efeitos||!volume()||!p.sfx||ctx.state!=='running')return;
    const t=ctx.currentTime+atraso/1000;
    if(Math.abs(t-(contatos.get(tipo)??-1))<.032)return;
    contatos.set(tipo,t);
    const chave=tipo+peso;
    if(!amostras.has(chave)){
      const taxa=ctx.sampleRate,b=ctx.createBuffer(1,Math.ceil(taxa*.16),taxa),x=b.getChannelData(0);
      const hz={recebido:103,critico:205,magia:325,normal:153}[tipo];
      let ruido=0;
      for(let i=0;i<x.length;i++){
        const s=i/taxa;
        ruido=ruido*.54+(Math.random()-.5);
        const corpo=Math.sin(2*Math.PI*hz*(s+.012*(1-Math.exp(-s*100))));
        x[i]=(tipo==='critico'?.18:.13)*Math.min(1,s*1800)*
          (corpo*Math.exp(-s*38)+ruido*1.8*Math.exp(-s*99));
        if(peso)x[i]+=(.10+.035*peso)*Math.sin(2*Math.PI*(92-8*peso)*s)*Math.exp(-s*24);
      }
      amostras.set(chave,b);
    }
    const som=ctx.createBufferSource();
    som.buffer=amostras.get(chave);som.connect(efeitos);
    som.onended=()=>som.disconnect();som.start(t);
  }
  function effect(id){
    if(!efeitos||!volume()||!p.sfx)return;
    const t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();
    o.type='triangle';o.frequency.value=id.includes('heavy')?90:id.includes('light')?175:id.includes('magic')?660:360;
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.043,t+.025);
    g.gain.exponentialRampToValueAtTime(.0001,t+.14);o.connect(g);g.connect(efeitos);
    o.start(t);o.stop(t+.14);o.onended=()=>{o.disconnect();g.disconnect();};
  }
  function salvar(){
    Estado.salvarExtra('audio',p);
    if(!p.on||!p.sfx||!p.master||(!p.frases&&fala?.frase))cancelarFala();
    if(!p.on||!p.music||!p.master){diretor.fim();if(faixa==='vitoria')faixa=null;}
    aplicar();tocar();
  }
  function panel(body,button,toast){
    const toggle=button(p.on?'Desativar som':'Ativar som',()=>{
      p.on=!p.on;if(p.on)ativar();salvar();
      toggle.textContent=p.on?'Desativar som':'Ativar som';effect('menu');
      if(p.on&&erro)toast(erro);
    });
    body.append(toggle);
    for(const [k,name] of [['master','Geral'],['sfx','Efeitos'],['music','Música']]){
      const l=document.createElement('label'),span=document.createElement('span'),r=document.createElement('input');
      r.type='range';r.min=0;r.max=100;r.value=p[k];span.textContent=name+' · '+p[k]+'%';
      r.oninput=()=>{p[k]=+r.value;span.textContent=name+' · '+p[k]+'%';salvar();};l.append(span,r);body.append(l);
    }
    const falas=button(p.frases?'Desativar falas':'Ativar falas',()=>{
      p.frases=!p.frases;salvar();falas.textContent=p.frases?'Desativar falas':'Ativar falas';
    });
    body.append(falas);
    const creditos=document.createElement('a');
    creditos.href='audio/elenco/Creditos.txt';creditos.target='_blank';creditos.rel='noopener';
    creditos.textContent='Créditos das vozes';creditos.style.color='inherit';body.append(creditos);
    body.append(button('Alternar tela cheia',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{toast('O navegador bloqueou a tela cheia.');}}));
  }
  globalThis.Som={tick,effect,panel,inimigo,impacto,abertura,encontro:diretor.encontro};
})();
