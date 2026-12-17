;(function () {
  'use strict';

  const duracao = 14, hz = 60, faixa = 4.45;
  const limite = n => Math.min(.94, Math.max(.06, n));
  let anterior;

  // Posições verticais relativas à faixa livre. O percurso independe da tela e da taxa de desenho.
  function criar(destino,config) {
    const virar = [...destino.id].reduce((s, c) => s + c.charCodeAt(0), 0) % 2;
    const alvo = y => (config&&config.espelhar!=='alternar'?config.espelhar==='sim':virar) ? 1 - y : y;
    const objetos = (config?config.eventos.map(e=>[e.tipo,e.t,e.y]):[
      ['rajada', 1.75, .79], ['selo', 3.25, .31], ['rajada', 5.55, .28],
      ['selo', 7.45, .69], ['rajada', 9.45, .7], ['selo', 11.9, .46]
    ]).map(([tipo, t, y]) => ({ tipo, quando: Math.round(hz * t), y: alvo(y), toque: null }));
    return { ...(config?{config}:{}),tick: 0, y: .5, v: 0, impulso: 0, selos: 0, objetos };
  }
  function passo(s, direcao, alvo) {
    if (s.tick >= (s.config?.duracao??duracao) * hz) return;
    s.tick++;
    const ideal = alvo == null ? (Math.sign(direcao || 0)+(s.config?.modo==='gravidade'?.35:0)) * (s.config?.velocidade??.68) :
      Math.max(-((s.config?.velocidade??.68)+.18), Math.min((s.config?.velocidade??.68)+.18, (limite(alvo) - s.y) * 10));
    s.v += (ideal - s.v) * .21;
    s.y = limite(s.y + (s.v + s.impulso) / hz);
    s.impulso *= .885;
    for (const o of s.objetos) {
      const selo = o.tipo === 'selo';
      if (o.toque !== null || Math.abs(s.tick - o.quando) > (selo ? 12 : 7)) continue;
      if (Math.abs(s.y - o.y) > (selo ? .125 : .097)) continue;
      o.toque = s.tick;
      if (selo) s.selos++;
      else s.impulso = (s.y < .5 ? -1 : 1)*(s.config?.forca??1.35);
      return o.tipo;
    }
  }

  const css = `
  #voo-postal{position:fixed;inset:0;z-index:20;color:#fff4d4;isolation:isolate;overflow:hidden;background:#1d506a;font:600 15px/1.32 system-ui,sans-serif;user-select:none;touch-action:none;outline:none}
  #voo-postal canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;touch-action:none;cursor:crosshair}
  #voo-postal header,#voo-postal footer{position:absolute;display:flex;align-items:center;gap:12px;pointer-events:none}
  #voo-postal header{top:max(16px,env(safe-area-inset-top));left:3%;right:3%}
  #voo-postal .voo-painel,#pular-voo,#voo-postal footer{border:1px solid #d3f5da55;background:#0c3444ee;border-radius:12px;box-shadow:0 3px 0 #12354b79,0 6px 24px #0e344342}
  #voo-postal .voo-painel{display:flex;align-items:center;gap:18px;padding:12px 18px;max-width:75%;min-width:0;margin-right:auto}
  #voo-postal .voo-rota{min-width:0}
  #voo-postal .voo-selos{display:flex;flex-shrink:0;align-items:center;gap:6px;letter-spacing:1px}
  #voo-postal .voo-selos i{display:block;width:20px;height:20px;border:1px dashed #ffdc87;border-radius:50%;background:#0a2938}
  #voo-postal .voo-selos i.carimbado{background:#ffcf55;border:2px solid #ffeb9f;box-shadow:inset 0 0 0 3px #bf6c24,0 0 10px #ffc55061}
  #voo-postal output{white-space:nowrap;font-weight:750;font-size:16px;color:#ffe08a;margin-left:4px}
  #voo-postal small{display:block;color:#ffd675;font:750 10px system-ui;letter-spacing:.18em;text-transform:uppercase}
  #voo-postal strong{display:block;font:normal clamp(18px,2.2vw,28px)/1.15 Georgia,serif;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
  #pular-voo{pointer-events:auto;cursor:pointer;color:#ffedbb;padding:12px 18px;font:650 15px system-ui;min-height:44px;white-space:nowrap}
  #pular-voo:hover,#pular-voo:focus-visible{background:#235967;outline:2px solid #ffd768}
  #voo-postal footer{left:50%;transform:translateX(-50%);bottom:max(16px,env(safe-area-inset-bottom));padding:12px 22px;width:max-content;max-width:94%;justify-content:center;text-align:center;text-wrap:balance}
  #voo-postal b{color:#ffdc83}
  #voo-postal .voo-linha{height:3px;border-radius:3px;background:#aacdb655;margin:7px 0 0}
  #voo-postal .voo-linha span{display:block;background:#ffd675;width:100%;height:100%;transform-origin:0 0;transform:scaleX(0);border-radius:3px;position:relative}
  @media(max-width:660px){#voo-postal .voo-painel{display:block;padding:9px 13px;flex:1}#voo-postal header{gap:8px;align-items:flex-start}#voo-postal .voo-selos{margin-top:5px}#voo-postal .voo-selos i{width:13px;height:13px}#voo-postal output{font-size:12px}#pular-voo{font-size:13px;padding:9px 12px}#voo-postal footer{font-size:14px;padding:10px 14px}}
  @media(max-height:480px){#voo-postal header{top:6px}#voo-postal .voo-painel{display:flex;padding:7px 10px}#voo-postal footer{bottom:6px;font-size:13px;padding:8px 14px}#voo-postal strong{font-size:16px}#voo-postal small{font-size:9px}}
  `;

  function forma(g, cor, ...pts) {
    g.fillStyle = cor;
    g.beginPath();
    g.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i+1]);
    g.closePath(); g.fill();
  }
  function circulo(g, cor, x, y, r) {
    g.beginPath(); g.arc(x,y,r,0,Math.PI*2); g.fillStyle = cor; g.fill();
  }
  function brilho(g, cor, x, y, r) {
    const foco = g.createRadialGradient(x,y,0,x,y,r);
    foco.addColorStop(0, cor); foco.addColorStop(1, cor.slice(0,7)+'00');
    g.fillStyle = foco; g.fillRect(x-r,y-r,r*2,r*2);
  }
  function criarArte(w,h,fn) {
    const c = document.createElement('canvas');
    c.width=w;c.height=h;
    const g = c.getContext('2d');
    g.translate(w/2,h/2); fn(g);
    return c;
  }
  function papel(g) {
    forma(g,'#153549',-42,-25,47,-3,-24,26,-17,5,-39,10,-30,-6);
    forma(g,'#cc3934',-38,-22,40,-2,-26,-3);
    forma(g,'#fff2d0',-34,-20,40,-2,-23,-8);
    forma(g,'#ec573b',-35,7,-26,-5,40,-2,-16,3);
    forma(g,'#85353b',-21,22,-15,3,42,-2);
    forma(g,'#db5737',-18,18,-13,4,37,-1);
    forma(g,'#fff4d1',-41,-7,42,-2,-13,12);
    forma(g,'#ffb984',-13,12,-13,5,42,-2);
    forma(g,'#f04e37',-40,-7,-33,-6,-8,10,-13,12);
    forma(g,'#d94134',-23,-6,-16,-6,0,8,-5,9);
    forma(g,'#fffcee',-15,-5,27,-2,-5,5);
    forma(g,'#e54631',-26,-6,-21,-6,-8,9,-12,11);
    circulo(g,'#8b3633',-3,3,5);
    circulo(g,'#ffc359',-3,2,3.6);
    forma(g,'#fff6cd',-3,-1,0,2,-3,5,-6,2);
  }
  function selo(g) {
    for(let i=0;i<16;i++){
      g.rotate(Math.PI/8);
      circulo(g,'#75372d',0,17,5.3);
    }
    for(let i=0;i<16;i++){
      g.rotate(Math.PI/8);
      circulo(g,'#ffdd74',0,17,3.9);
    }
    circulo(g,'#ffb738',0,0,19);
    circulo(g,'#f9ed95',0,-1,17);
    circulo(g,'#bb5922',0,0,15);
    circulo(g,'#ed8b24',0,0,13);
    g.fillStyle='#863629';g.fillRect(-11,-7,22,15);
    g.fillStyle='#fff3c3';g.fillRect(-10,-6,20,12);
    forma(g,'#c55221',-10,-6,0,0,10,-6,10,-3,0,4,-10,-3);
    forma(g,'#fffde5',-12,-17,-10,-12,-5,-11,-10,-9,-12,-4,-14,-9,-19,-11,-14,-12);
  }
  function rajada(g) {
    const torvelinho = () => {
      g.beginPath();
      g.moveTo(-33,-4);
      g.bezierCurveTo(-16,-7,14,5,17,-12);
      g.bezierCurveTo(19,-30,-13,-21,1,-11);
      g.moveTo(-22,9);
      g.bezierCurveTo(-1,14,35,-6,34,13);
      g.bezierCurveTo(32,26,11,21,19,12);
      g.moveTo(-12,-16);g.lineTo(-28,-17);
      g.moveTo(-9,20);g.lineTo(6,20);
      g.stroke();
    };
    g.lineCap='round';
    g.lineWidth=10;g.strokeStyle='#422c59';torvelinho();
    g.lineWidth=6;g.strokeStyle='#a778bd';torvelinho();
    g.lineWidth=2;g.strokeStyle='#f8d7f4';torvelinho();
  }

  function cena(g,s,origem,destino,imagens,faixaY,alvo){
    const w=g.canvas.width,h=g.canvas.height,t=s.tick/hz;
    const x=w*.23,k=Math.min(1.9,w/590,h/333),q=Math.max(.75,k*.86);
    const y=v=>faixaY.topo+faixaY.altura*v;
    const duracao=s.config?.duracao??14;
    const cy=y(s.y),agora=t/duracao;
    g.imageSmoothingEnabled=false;
    Paisagem.ceu(g,w,h,t*3,agora<.53?origem:destino);
    // Cortina de nuvens na troca de horizonte.
    const transicao=Math.max(0,1-Math.abs(agora-.53)*28);
    if(transicao){g.fillStyle='rgba(255,245,215,'+transicao.toFixed(3)+')';g.fillRect(0,0,w,h);}
    for(let i=0;i<2;i++){
      const u=w*(.77+i*.94-t*.125);
      if(u<-180 || u>w+160)continue;
      g.save();
      g.globalAlpha=.64;
      g.drawImage(imagens.ilha,u-93*k,h*.71+i*k*34,186*k,124*k);
      g.restore();
    }

    if(alvo!=null){
      g.strokeStyle='#fff9d6ae';g.lineWidth=2;
      g.setLineDash([4,6]);g.beginPath();g.moveTo(x,cy);g.lineTo(x,y(alvo));g.stroke();g.setLineDash([]);
      circulo(g,'#fff2c9',x,y(alvo),5);
    }
    for(const o of s.objetos){
      const delta=(o.quando-s.tick)/hz;
      const u=x+delta/(s.config?.antecedencia??faixa)*w, v=y(o.y);
      if(u < -100 || u>w+90)continue;
      const bom=o.tipo==='selo', r=bom?26:43;
      if(o.toque!==null){
        const f=(s.tick-o.toque)/hz;
        if(f>=.95)continue;
        g.save();g.globalAlpha=1-f;
        for(let i=0;i<15;i++){
          const a=i*2.4,d=(20+f*90)*(1+i%3*.3)*q;
          g.fillStyle=bom?i%2?'#ffcb46':'#fffbc8':'#f3c1ff';
          g.fillRect(x+Math.cos(a)*d,v+Math.sin(a)*d*.7,5*q,4*q);
        }
        g.textAlign='center';g.font='bold '+Math.round(20*q)+'px system-ui';
        g.lineWidth=5;g.strokeStyle='#14374b';g.fillStyle=bom?'#ffe283':'#f3cdff';
        const txt=bom?'+1 selo':'Rajada!';
        g.strokeText(txt,x+20,v-(30+60*f)*q);g.fillText(txt,x+20,v-(30+60*f)*q);
        g.restore();continue;
      }
      const pulsar=Math.sin(t*5+o.quando)*.05+1;
      const escala=q*pulsar;
      brilho(g,bom?'#ffe48fe0':'#63367acd',u,v,r*2.3*q);
      const img=imagens[o.tipo];
      g.drawImage(img,u-img.width*escala/2,v-img.height*escala/2,img.width*escala,img.height*escala);
      if(bom){
        for(let j=0;j<4;j++){
          const a=t*2+j*Math.PI/2,dx=u+Math.cos(a)*32*q,dy=v+Math.sin(a)*32*q;
          g.fillStyle='#fff6be';g.fillRect(dx-3,dy-1,7,2);g.fillRect(dx,dy-4,1,8);
        }
      }
    }

    const oscilacao=Math.abs(s.impulso)>.1?Math.sin(t*52)*4:0;
    g.save();g.translate(x,cy+oscilacao);
    g.rotate((s.v+s.impulso)*.32);
    g.scale(k,k);
    for(let j=0;j<29;j++){
      g.globalAlpha=(1-j/29)*.7;
      g.fillStyle='#fff8dc';g.fillRect(-36-j*4,Math.sin(j/4+t*5)*2,3,1.5);
      g.fillRect(-28-j*3,13+Math.sin(j/4+t*5)*3,1.5,1.5);
    }
    g.globalAlpha=1;
    for(let j=0;j<26;j++){
      g.fillStyle=j%8<2?'#ffb047':'#d63e2e';
      g.fillRect(-28-j,3+Math.sin(t*8+j*.31)*2,1.6,4);
    }
    g.drawImage(imagens.papel,-48,-32);
    g.restore();
    if(t>duracao-1){g.fillStyle='rgba(255,241,202,'+(t-duracao+1).toFixed(3)+')';g.fillRect(0,0,w,h);}
  }

  function iniciar({origem,destino,terminar,config}) {
    anterior?.();
    if(config?.modo==='livre'){terminar(0);return;}
    const s=criar(destino,config),duracao=config?.duracao??14,total=s.objetos.filter(o=>o.tipo==='selo').length;
    const fundo=document.createElement('div');
    fundo.id='voo-postal';fundo.tabIndex=-1;
    fundo.setAttribute('role','dialog');fundo.setAttribute('aria-modal','true');
    fundo.setAttribute('aria-label','Voo postal para '+destino.nome);
    function no(pai,tipo,classe,texto=''){
      const n=document.createElement(tipo);
      n.className=classe;n.textContent=texto;pai.append(n);return n;
    }
    no(fundo,'style','',css);
    const canvas=no(fundo,'canvas','');
    const g=canvas.getContext('2d');
    const topo=no(fundo,'header','');
    const painel=no(topo,'div','voo-painel'),rota=no(painel,'div','voo-rota');
    no(rota,'small','','Correio aéreo');
    no(rota,'strong','',destino.nome);
    const progresso=no(no(rota,'div','voo-linha'),'span','');
    const selos=no(painel,'div','voo-selos');
    const icones=Array.from({length:Math.min(total,6)},()=>no(selos,'i',''));
    const pontos=no(selos,'output','','0 / '+total);
    pontos.setAttribute('aria-label','Selos coletados');
    const som=document.getElementById('audio');
    const registro=new AbortController(), {signal}=registro;
    let volume;
    if(som){
      volume=no(topo,'button','',som.textContent);
      volume.style.cssText='pointer-events:auto;min-width:42px;height:44px;padding:8px;border:1px solid #d3f5da55;border-radius:11px;color:#ffe191;background:#0c3444ee;cursor:pointer;font:700 18px system-ui;box-shadow:0 3px 0 #12354b79';
      volume.setAttribute('aria-label','Ativar ou silenciar som');
      volume.setAttribute('aria-pressed',som.getAttribute('aria-pressed')||'false');
      volume.addEventListener('click',()=>{
        som.click();volume.textContent=som.textContent;
        volume.setAttribute('aria-pressed',som.getAttribute('aria-pressed'));
      },{signal});
    }
    const pular=no(topo,'button','','Pular voo');
    pular.id='pular-voo';pular.title='Pular sem coletar selos (Esc)';
    const rodape=no(fundo,'footer','');
    const dica=no(rodape,'div','');
    no(dica,'b','',matchMedia('(pointer: coarse)').matches?'Toque ou arraste':'↑ ↓ ou W e S');
    dica.append(' para mudar a altura. Pegue os selos e desvie das rajadas roxas.');
    const imagens={
      papel:criarArte(96,64,papel),selo:criarArte(52,52,selo),rajada:criarArte(86,62,rajada),
      ilha:criarArte(540,360,ctx=>Paisagem.vinheta(ctx,0,27,.89,1.46))
    };
    const foco=document.activeElement;
    document.body.append(fundo);fundo.focus({preventScroll:true});
    const faixaY={};
    function ajustar(){
      canvas.width=innerWidth;canvas.height=innerHeight;
      faixaY.topo=topo.getBoundingClientRect().bottom+9;
      faixaY.altura=Math.max(60,rodape.getBoundingClientRect().top-faixaY.topo-9);
    }
    ajustar();
    window.addEventListener('resize',ajustar,{signal});
    const teclas=new Set();
    let alvo=null, fim=false, frame, inicio, toque;
    function encerrar(n){
      if(fim)return;
      fim=true;anterior=undefined;
      cancelAnimationFrame(frame);registro.abort();fundo.remove();
      if(foco?.isConnected)foco.focus({preventScroll:true});
      terminar(n);
    }
    const cancelar=()=>encerrar(0);
    anterior=cancelar;
    pular.addEventListener('click',cancelar,{signal});
    function apontar(e){
      if(e.pointerId===toque)alvo=limite((e.clientY-faixaY.topo)/faixaY.altura);
    }
    canvas.addEventListener('pointerdown',e=>{
      if(!e.isPrimary)return;
      toque=e.pointerId;canvas.setPointerCapture(toque);apontar(e);
    },{signal});
    canvas.addEventListener('pointermove',apontar,{signal});
    canvas.addEventListener('lostpointercapture',()=>{toque=undefined;},{signal});
    function tecla(e){
      if(e.key==='Tab'&&e.type==='keydown'){
        e.preventDefault();e.stopImmediatePropagation();
        const copia=document.activeElement;
        (volume&&(copia===pular||copia===fundo&&!e.shiftKey)?volume:pular).focus();
        return;
      }
      if(e.key==='Escape'&&e.type==='keydown'){e.preventDefault();e.stopImmediatePropagation();cancelar();return;}
      if(!['ArrowUp','ArrowDown','KeyW','KeyS'].includes(e.code))return;
      e.preventDefault();e.stopImmediatePropagation();
      alvo=null;
      if(e.type==='keydown')teclas.add(e.code);else teclas.delete(e.code);
    }
    for(const tipo of ['keydown','keyup'])window.addEventListener(tipo,tecla,{capture:true,signal});
    window.addEventListener('blur',()=>teclas.clear(),{signal});
    function atualizar(ms){
      if(fim)return;
      inicio??=ms;
      const ate=Math.min(duracao*hz,Math.floor((ms-inicio)*hz/1000));
      const baixo=teclas.has('ArrowDown')||teclas.has('KeyS'),cima=teclas.has('ArrowUp')||teclas.has('KeyW');
      while(s.tick<ate){
        const evento=passo(s,Number(baixo)-Number(cima),alvo);
        if(evento){
          globalThis.MusicaRotas?.efeito(evento==='selo'?'coleta':'passo');
          pontos.textContent=s.selos+' / '+total;
          icones.forEach((i,n)=>i.classList.toggle('carimbado',n<s.selos));
        }
      }
      if(ate===duracao*hz){encerrar(s.selos);return;}
      progresso.style.transform='scaleX('+(s.tick/(duracao*hz))+')';
      cena(g,s,origem,destino,imagens,faixaY,alvo);
      frame=requestAnimationFrame(atualizar);
    }
    frame=requestAnimationFrame(atualizar);
    return cancelar;
  }

  const api={iniciar,criar,passo,duracao,hz};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else globalThis.VooPostal=api;
})();
