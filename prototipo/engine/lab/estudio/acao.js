(() => {
  'use strict';
  const aventura = typeof module === 'undefined' ? globalThis.Aventura : require('./aventura');
  const armas = {
    weapon_sword_iron:'Espada de ferro', weapon_sword_mithril:'Espada de mithril',
    weapon_dagger_steel:'Adagas duplas', weapon_hammer_iron:'Martelo',
    weapon_spear_wood:'Lança', weapon_axe_iron:'Machado', weapon_staff_oak:'Cajado'
  };
  const trajes = {robe:'Túnica',leather:'Couro',mail:'Malha',steel:'Placas'};
  const cores = {wine:'Carmim',ocean:'Oceano',pine:'Pinheiro',violet:'Violeta',ivory:'Marfim'};
  const formas = {
    leve:{chest:9,waist:7,depth:7,arm:4,forearm:3,thigh:5},
    medio:{chest:11,waist:9,depth:9,arm:5,forearm:4,thigh:6},
    forte:{chest:13,waist:11,depth:10,arm:6,forearm:5,thigh:7}
  };
  const dirs = ['right','downright','down','downleft','left','upleft','up','upright'];
  const tau = Math.PI * 2;
  const buscar = (lista,id) => lista.find(v=>v.id===id);
  const inteiro = (n,a,b) => Number.isInteger(n) && n>=a && n<=b;
  const limitar = (v,a,b) => Math.min(b,Math.max(a,v));
  const rumo = (x,y) => dirs[(8+Math.round(Math.atan2(y,x)*8/tau))%8];
  function padrao() {
    return {real:true,personalizar:true,altura:61,corpo:'medio',cor:'pine',velocidade:9,
      chefe:'sentinela',visuais:{},escudo:false};
  }
  function validar(p) {
    if (!Object.hasOwn(p,'acao')) return true;
    const c = p.acao;
    const opcao = (lista,v) => typeof v==='string' && Object.hasOwn(lista,v);
    if (!c || typeof c!=='object' || Array.isArray(c) ||
        Object.keys(c).sort().join()!==Object.keys(padrao()).sort().join() ||
        !['real','personalizar','escudo'].every(k=>typeof c[k]==='boolean') ||
        !inteiro(c.altura,48,82) || !inteiro(c.velocidade,5,14) ||
        !opcao(formas,c.corpo) || !opcao(cores,c.cor) ||
        (c.chefe!=='' && !buscar(p.aventura.inimigos,c.chefe)) ||
        !c.visuais || typeof c.visuais!=='object' || Array.isArray(c.visuais))
      throw Error('Confira corpo, altura, velocidade e chefe na aba de ação.');
    for (const [id,visual] of Object.entries(c.visuais)) {
      const tipo = buscar(p.aventura.itens,id)?.tipo;
      if (!(tipo==='arma' && opcao(armas,visual) || tipo==='armadura' && opcao(trajes,visual)))
        throw Error('Equipamento visual inválido ou ausente: '+id);
    }
    return true;
  }
  const ativo = (p,s) => !!(p.acao?.real && s?.combate && s.arena);
  function iniciar(p,s) {
    if (!p.acao?.real || !s.combate || s.arena) return;
    s.arena = {
      t:0, x:244,y:328, ex:656,ey:328, dir:'right', andando:false, distancia:0,
      tiros:[], efeitos:[], recarga:0, magia:0, esquiva:0, imune:0, lento:0, fogo:0,
      atordoado:0, combo:0, sequencia:0, golpe:0, corrida:0, dx:0,dy:0,
      espera:15, aviso:0, plano:'', alvoX:0,alvoY:0, ciclo:0, fase:1
    };
    s.intencao = 'Aproximação';
  }

  // Um comando representa 50 ms. Tempo do navegador e câmera nunca alteram a simulação.
  const distancia = (x,y) => Math.hypot(x,y/.68);
  const raio = {golpe:90,onda:149};
  const posX = x => limitar(x,88,812);
  const posY = y => limitar(y,176,479);
  function efeito(a,x,y,texto,cor) {
    a.efeitos.push({x,y,texto,cor,tempo:14});
  }
  function ferir(s,dano) {
    const a=s.arena;
    s.vidaInimigo = Math.max(0,s.vidaInimigo-dano);
    efeito(a,a.ex,a.ey-77,'−'+dano,'#ffde87');
  }
  function sofrer(p,s,dano) {
    const a=s.arena;
    if (a.imune) return;
    const defesa=buscar(p.aventura.itens,s.armadura)?.poder || 0;
    const perda=Math.max(1,dano-defesa);
    s.vida=Math.max(0,s.vida-perda);
    a.imune=8;
    a.combo=a.sequencia=0;
    efeito(a,a.x,a.y-p.acao.altura-8,'−'+perda,'#ff9385');
  }
  function projetil(a,hostil,dano,desvio=0) {
    const [x,y,tx,ty] = hostil ? [a.ex,a.ey,a.alvoX,a.alvoY] : [a.x,a.y,a.ex,a.ey];
    const angulo=Math.atan2((ty-y)/.68,tx-x)+desvio, v=hostil?13:29;
    a.tiros.push({x,y,vx:Math.cos(angulo)*v,vy:Math.sin(angulo)*v*.68,dano,hostil});
  }
  function voar(p,s) {
    const a=s.arena;
    a.tiros=a.tiros.filter(t=>{
      t.x+=t.vx;
      t.y+=t.vy;
      if (t.x<38 || t.x>862 || t.y<115 || t.y>523) return false;
      if (t.hostil) {
        if (distancia(a.x-t.x,a.y-t.y)>27) return true;
        if (!a.imune) {
          sofrer(p,s,t.dano);
          a.lento=25;
        }
      } else {
        if (distancia(a.ex-t.x,a.ey-t.y)>36) return true;
        ferir(s,t.dano);
        a.fogo=21;
      }
      return false;
    });
  }
  function comando(p,s,x,y,id,magia) {
    const a=s.arena;
    if (id==='esquivar' && !a.esquiva && !a.golpe) {
      if (!x && !y) {
        x=a.x-a.ex;
        y=(a.y-a.ey)/.68;
        if (!x && !y) x=-1;
      }
      const d=Math.hypot(x,y);
      a.dx=x/d;
      a.dy=y/d;
      a.corrida=6;
      a.esquiva=29;
      a.imune=8;
      a.lento=0;
    }
    const d=Math.hypot(x,y)||1;
    const vx=a.corrida?a.dx:x/d, vy=a.corrida?a.dy:y/d;
    const velocidade=a.corrida?21:p.acao.velocidade*(a.lento?.5:1)*(a.golpe?.4:1);
    const nx=posX(a.x+vx*velocidade), ny=posY(a.y+vy*velocidade*.68);
    const percorrido=distancia(nx-a.x,ny-a.y);
    a.andando=percorrido>0;
    a.distancia+=percorrido;
    a.x=nx;
    a.y=ny;
    if (a.andando && !a.golpe) a.dir=rumo(vx,vy);
    if (a.corrida) {
      a.corrida--;
      return;
    }
    if (id==='atacar' && !a.recarga) {
      a.combo=a.sequencia?a.combo%3+1:1;
      a.golpe=a.combo===3?12:8;
      a.recarga=a.golpe+1;
      a.sequencia=22;
      a.dir=rumo(a.ex-a.x,(a.ey-a.y)/.68);
    }
    if (a.golpe===(a.combo===3?6:4)) {
      const bonus=buscar(p.aventura.itens,s.arma)?.poder || 0;
      if (distancia(a.ex-a.x,a.ey-a.y)<=94) {
        ferir(s,Math.ceil((p.aventura.heroi.ataque+bonus+s.nivel-1)*[0,1,1.25,1.8][a.combo]));
        if (a.combo===3) {
          a.atordoado=13;
          a.aviso=0;
          a.espera=6;
        }
      }
    }
    if (magia && !a.magia && !a.recarga && s.mana>=magia.custo) {
      if (magia.efeito==='cura') {
        if (s.vida===s.vidaMax) return;
        const cura=Math.min(s.vidaMax-s.vida,magia.poder);
        s.vida+=cura;
        efeito(a,a.x,a.y-p.acao.altura,'+'+cura,'#94ffd8');
      } else {
        a.dir=rumo(a.ex-a.x,(a.ey-a.y)/.68);
        projetil(a,false,magia.poder+s.nivel-1);
      }
      s.mana-=magia.custo;
      a.magia=12;
      a.recarga=6;
    }
  }

  const planos={golpe:'Golpe',onda:'Onda de impacto',rajada:'Rajada',carga:'Investida'};
  function inimigo(p,s,v) {
    const a=s.arena;
    const chefe=v.id===p.acao.chefe;
    const dx=a.x-a.ex,dy=a.y-a.ey,d=distancia(dx,dy);
    const ferido=s.vidaInimigo*2<=v.vida;
    if (chefe && ferido && a.fase===1) {
      a.fase=2;
      a.espera=a.aviso=0;
      efeito(a,a.ex,a.ey-94,'Fase II','#ffae80');
    }
    if (a.atordoado) {
      s.intencao='Atordoado';
      return;
    }
    if (a.aviso) {
      if (--a.aviso) return;
      const dano=Math.ceil(v.ataque*(a.fase===2 || ferido && v.ia==='furia'?1.4:1));
      if (a.plano==='rajada') {
        const n=chefe?a.fase+1:0;
        for(let i=-n;i<=n;i++) projetil(a,true,dano,i*.24);
      } else if (a.plano==='carga') {
        const u=a.alvoX-a.ex,w=(a.alvoY-a.ey)/.68;
        const t=limitar((u*dx+w*dy/.68)/(u*u+w*w||1),0,1);
        if (distancia(dx-t*u,dy-t*w*.68)<45) sofrer(p,s,dano);
        a.ex=a.alvoX;
        a.ey=a.alvoY;
      } else if (d<=raio[a.plano]) sofrer(p,s,dano);
      a.espera=a.fase===2?10:19;
      a.ciclo++;
      s.intencao='Recuperação';
      return;
    }
    if (a.espera) a.espera--;
    const plano=chefe?['rajada','carga','onda'][a.ciclo%3]:
      v.ia==='investida' && a.ciclo%2===0?'carga':
      v.ia==='cautela' && a.ciclo%2===0?'rajada':'golpe';
    if (d>63 && (a.espera || raio[plano])) {
      const velocidade=chefe?6:v.ia==='investida'?7:ferido?6:4;
      a.ex=posX(a.ex+velocidade*dx/d);
      a.ey=posY(a.ey+velocidade*dy/d);
      s.intencao='Perseguição';
    } else if (!a.espera) {
      a.plano=plano;
      a.aviso=a.fase===2?10:16;
      a.alvoX=a.x;
      a.alvoY=a.y;
      s.intencao=planos[plano];
    }
  }

  function passo(p,s,arg) {
    if (!ativo(p,s)) throw Error('Sem duelo em tempo real.');
    if (!Array.isArray(arg) || arg.length!==3 || !inteiro(arg[0],-1,1) ||
        !inteiro(arg[1],-1,1) || typeof arg[2]!=='string') throw Error('Entrada de combate inválida.');
    const [x,y,id]=arg, a=s.arena;
    const magia=id.startsWith('magia:') && buscar(p.aventura.magias,id.slice(6));
    if (!magia && !['','atacar','esquivar','fugir'].includes(id)) throw Error('Ação de combate inválida.');
    if (id==='fugir') {
      delete s.arena;
      return aventura.acao(s,p.aventura,'fugir');
    }
    const v=buscar(p.aventura.inimigos,s.inimigo);
    a.t++;
    for (const k of ['recarga','magia','esquiva','imune','lento','fogo','atordoado','sequencia','golpe'])
      if (a[k]) a[k]--;
    a.efeitos=a.efeitos.filter(e=>--e.tempo>0);
    if (a.fogo && a.fogo%10===0) ferir(s,1);
    if (s.vidaInimigo>0) comando(p,s,x,y,id,magia);
    if (s.vidaInimigo>0) voar(p,s);
    if (s.vidaInimigo<=0) {
      delete s.arena;
      return aventura.vencer(s,p.aventura,v);
    }
    if (s.vida>0) inimigo(p,s,v);
    if (s.vida<=0) {
      delete s.arena;
      aventura.encerrar(s);
      return 'Derrota. Durma para recuperar vida e mana.';
    }
    return '';
  }

  // Uma única sessão de controle. Pressões menores que um passo também são registradas.
  let eventos, ultimo, toque='', dono;
  const ativos=new Map(), botoes=new Map();
  function soltar() {
    ativos.clear();
    toque='';
    ultimo=undefined;
    for (const b of botoes.values()) b.style.background='';
  }
  function limpar() {
    eventos?.abort();
    eventos=dono=undefined;
    soltar();
    botoes.clear();
  }
  function entrada(p,s,ms) {
    if (!ativo(p,s) || !Number.isFinite(ms) || globalThis.document?.hidden) return null;
    if (s!==dono) {
      soltar();
      dono=s;
    }
    if (ultimo!=null && ms>=ultimo && ms-ultimo<50) return null;
    ultimo=ultimo==null || ms<ultimo || ms-ultimo>150 ? ms : ultimo+50;
    const valor=new Set(ativos.values());
    if (toque) valor.add(toque);
    toque='';
    const dx=Number(valor.has('direita'))-Number(valor.has('esquerda'));
    const dy=Number(valor.has('baixo'))-Number(valor.has('cima'));
    const id=['fugir','esquivar',...[...valor].filter(k=>k.startsWith('magia:')),'atacar'].find(k=>valor.has(k)) || '';
    return [dx,dy,id];
  }
  function montarControles(el,p,s) {
    if (dono===s && eventos && el.contains(botoes.get('atacar'))) return;
    limpar();
    dono=s;
    eventos=new AbortController();
    const ouvir=(alvo,tipo,fn)=>alvo.addEventListener(tipo,fn,{signal:eventos.signal});
    const teclas={
      KeyW:'cima',ArrowUp:'cima',KeyA:'esquerda',ArrowLeft:'esquerda',KeyD:'direita',ArrowRight:'direita',
      KeyS:'baixo',ArrowDown:'baixo',KeyJ:'atacar',Space:'esquivar',Escape:'fugir'
    };
    function destacar() {
      const usados=new Set(ativos.values());
      for (const [id,b] of botoes) b.style.background=usados.has(id)?'#32695b':'';
    }
    function apertar(k,id) {
      ativos.set(k,id);
      toque=id;
      destacar();
    }
    function largar(k) {
      ativos.delete(k);
      destacar();
    }
    const painel=document.createElement('div');
    el.replaceChildren(painel);
    const titulo=document.createElement('small');
    titulo.textContent='Movimento · WASD ou setas';
    painel.append(titulo);
    const setas=document.createElement('div');
    setas.style.cssText='display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin:6px 0';
    painel.append(setas);
    function botao(id,nome,container=painel) {
      const b=document.createElement('button');
      b.type='button';
      b.textContent=nome;
      b.style.cssText='touch-action:none;user-select:none;min-height:40px;margin:2px';
      botoes.set(id,b);
      ouvir(b,'pointerdown',e=>{
        e.preventDefault();
        b.setPointerCapture(e.pointerId);
        apertar(e.pointerId,id);
      });
      for (const t of ['pointerup','pointercancel','lostpointercapture']) ouvir(b,t,e=>largar(e.pointerId));
      ouvir(b,'click',e=>{if(!e.detail) toque=id;});
      container.append(b);
      return b;
    }
    botao('cima','↑',setas).style.gridColumn='2';
    botao('esquerda','←',setas).style.gridColumn='1';
    botao('baixo','↓',setas);
    botao('direita','→',setas);
    botao('atacar','J · Ataque');
    botao('esquivar','Espaço · Esquiva');
    p.aventura.magias.forEach((m,i)=>{
      const tecla=['K','L','U','I','O','P'][i];
      if (tecla) teclas['Key'+tecla]='magia:'+m.id;
      botao('magia:'+m.id,(tecla?tecla+' · ':'')+m.nome+' ('+m.custo+')');
    });
    botao('fugir','Esc · Fugir');
    ouvir(window,'keydown',e=>{
      if (!Object.hasOwn(teclas,e.code) || e.ctrlKey || e.metaKey || e.altKey ||
          /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      e.preventDefault();
      if (!e.repeat) apertar(e.code,teclas[e.code]);
    });
    ouvir(window,'keyup',e=>largar(e.code));
    ouvir(window,'blur',soltar);
    ouvir(document,'visibilitychange',soltar);
  }

  // O piloto do projeto resolve as articulações, a empunhadura e a ordem das camadas.
  const superficies=new WeakMap();
  function corpo(ctx,c,s,ms,pose,a) {
    const base=globalThis.Cena?.imgs?.heroi;
    if (!base?.naturalWidth || typeof Oficina==='undefined') return false;
    let [action,dir]=pose.split('/');
    let fase=ms/(action==='walk'?720:2400)%1;
    if (a) {
      dir=a.dir;
      if (a.corrida) {
        action='dodge';
        fase=1-a.corrida/6;
      } else if (a.golpe || a.magia>7) {
        action=a.golpe && a.combo===3?'heavy':'light';
        fase=a.golpe?1-a.golpe/(action==='heavy'?12:8):1-(a.magia-7)/5;
      } else if (a.andando) {
        action='walk';
        fase=a.distancia/(70*c.altura/66)%1;
      }
    }
    const vestindo=s?.armadura;
    const opt={
      id:c.visuais[s?.arma]||'weapon_sword_iron',empty:!s?.arma,dir,action,
      shield:!!vestindo && c.escudo,carry:a?'hand':'back',inHand:!!a,readiness:a?1:0,
      farmer:!vestindo,suit:vestindo?c.visuais[vestindo]||'leather':'base',
      costume:{...formas[c.corpo],equipped:true,draw(){}},dye:c.cor,level:0,
      element:'none',comboStep:Math.max(0,(a?.combo||1)-1),finisher:action==='heavy'
    };
    const frame=Math.floor(fase*Piloto.frames(action,opt.id));
    let entrada=superficies.get(ctx);
    if (!entrada) {
      const buffer=document.createElement('canvas');
      buffer.width=160;
      buffer.height=144;
      entrada={buffer};
      superficies.set(ctx,entrada);
    }
    const {buffer}=entrada;
    const chave=JSON.stringify([opt,frame]);
    if (entrada.chave!==chave || entrada.base!==base) {
      const bc=buffer.getContext('2d');
      bc.clearRect(0,0,160,144);
      Oficina.paint(bc,base,opt,frame);
      entrada.chave=chave;
      entrada.base=base;
    }
    const escala=c.altura/66, [px,py]=Piloto.rootStep(opt,frame);
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    oval(ctx,0,2,c.altura*.29,5,'#07151778');
    ctx.scale(escala,escala);
    ctx.drawImage(buffer,px-80,py-104);
    ctx.restore();
    return true;
  }
  function heroi(ctx,p,s,ms,pose='idle/down') {
    return !!p.acao?.personalizar && corpo(ctx,p.acao,s,ms,pose);
  }
  function oval(ctx,x,y,w,h,cor,borda) {
    ctx.fillStyle=cor;
    ctx.beginPath();
    ctx.ellipse(x,y,w,h,0,0,tau);
    ctx.fill();
    if (borda) {
      ctx.strokeStyle=borda;
      ctx.lineWidth=2;
      ctx.stroke();
    }
  }
  function painel(ctx,x,y,w,h,cor,borda) {
    ctx.fillStyle=cor;
    ctx.beginPath();
    ctx.roundRect(x,y,w,h,12);
    ctx.fill();
    if (borda) {
      ctx.lineWidth=2;
      ctx.strokeStyle=borda;
      ctx.stroke();
    }
  }
  function texto(ctx,t,x,y,cor='#fff3ce',tam=17,align='center',max=310) {
    ctx.font='bold '+tam+'px system-ui';
    ctx.fillStyle=cor;
    ctx.textAlign=align;
    ctx.lineWidth=4;
    ctx.strokeStyle='#0a171b';
    ctx.strokeText(t,x,y,max);
    ctx.fillText(t,x,y,max);
  }
  function barra(ctx,x,y,n,max,cor) {
    ctx.fillStyle='#071417';
    ctx.fillRect(x,y,264,10);
    ctx.fillStyle=cor;
    ctx.fillRect(x,y,264*n/max,10);
  }
  let piso;
  function palco(ctx,tema) {
    const imgs=globalThis.Cena.imgs;
    const chave={pedra:'ground_cliff_rock',bosque:'ground_grass_a',areia:'ground_sand',sala:'ground_deck'}[tema];
    const chao=imgs[chave];
    if (piso?.chao!==chao && chao?.naturalWidth) {
      const canvas=document.createElement('canvas');
      canvas.width=900;
      canvas.height=590;
      const c=canvas.getContext('2d');
      c.imageSmoothingEnabled=false;
      painel(c,40,111,820,412,'#314246','#b09559');
      c.clip();
      for (let j=0;j<=19;j++) for (let i=0;i<=10;i++) {
        const x=i*92+(j%2)*46,y=93+j*24;
        c.save();
        c.beginPath();
        c.moveTo(x-47,y); c.lineTo(x,y-25); c.lineTo(x+47,y); c.lineTo(x,y+25);
        c.closePath(); c.clip();
        c.drawImage(chao,x-47,y-25,94,50);
        c.restore();
      }
      const luz=c.createRadialGradient(450,315,95,450,315,455);
      luz.addColorStop(0,'#ffdc8312');
      luz.addColorStop(1,'#061920bf');
      c.fillStyle=luz;
      c.fillRect(0,0,900,590);
      piso={canvas,chao};
    }
    ctx.fillStyle='#061618e6';
    ctx.fillRect(0,0,900,590);
    if (piso) ctx.drawImage(piso.canvas,0,0);
    painel(ctx,40,111,820,412,'#0a172324','#937844');
  }
  function desenhar(ctx,p,s,ms) {
    if (!ativo(p,s)) return;
    const a=s.arena, v=buscar(p.aventura.inimigos,s.inimigo);
    const chefe=v.id===p.acao.chefe;
    const imgs=globalThis.Cena.imgs;
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    palco(ctx,p.mapas.find(m=>m.id===s.mapa)?.tema || 'pedra');
    if (a.aviso) {
      const cor=a.aviso<6?'#ff9479':'#ffcc84';
      if (raio[a.plano]) oval(ctx,a.ex,a.ey,raio[a.plano],raio[a.plano]*.68,'#ff413444',cor);
      else {
        ctx.save();
        ctx.translate(a.ex,a.ey);
        ctx.scale(1,.68);
        ctx.rotate(Math.atan2((a.alvoY-a.ey)/.68,a.alvoX-a.ex));
        const rajada=a.plano==='rajada', n=rajada && chefe?a.fase+1:0;
        const w=rajada?420:distancia(a.alvoX-a.ex,a.alvoY-a.ey);
        for (let i=-n;i<=n;i++) {
          ctx.save();ctx.rotate(i*.24);
          ctx.fillStyle='#fb593e47';
          ctx.fillRect(0,rajada?-10:-45,w,rajada?20:90);
          ctx.fillStyle=cor;ctx.fillRect(0,-1,w,2);
          ctx.restore();
        }
        ctx.restore();
      }
    }
    function jogador() {
      ctx.save();
      ctx.translate(a.x,a.y);
      if (a.imune) oval(ctx,0,0,32,16,'#a1f7ff40','#9cf6ff');
      if (a.imune && a.t%2) ctx.globalAlpha=.6;
      corpo(ctx,p.acao,s,ms,'idle/right',a);
      ctx.restore();
      if (a.lento) texto(ctx,'Lentidão',a.x,a.y+24,'#99cffd',14);
    }
    function criatura() {
      const img=v.id==='lobo'?imgs.gen_dark_hound:chefe?imgs.clockwork_guard:imgs.gen_slime_blue;
      const h=(chefe?103:v.id==='lobo'?70:55)+Math.sin(ms/155)*2, w=h*img.width/img.height;
      ctx.save();
      ctx.translate(a.ex,a.ey);
      oval(ctx,0,0,w*.39,9,'#081019a6');
      if (a.ex<a.x) ctx.scale(-1,1);
      ctx.drawImage(img,-w/2,-h+4,w,h);
      ctx.restore();
      if (a.fogo || a.atordoado) texto(ctx,a.atordoado?'Atordoado':'Em chamas',a.ex,a.ey+24,'#ffa16c',14);
    }
    if (a.y>a.ey) {criatura();jogador();} else {jogador();criatura();}
    for (const t of a.tiros) {
      const cor=t.hostil?'#ff725f':'#83ecff';
      for(let i=4;i>=0;i--) oval(ctx,t.x-i*t.vx*.26,t.y-26-i*t.vy*.26,10-i*2,10-i*2,cor+'77');
      oval(ctx,t.x,t.y-26,6,6,'#fff6cd',cor);
    }
    for (const e of a.efeitos) texto(ctx,e.texto,e.x,e.y-2*(14-e.tempo),e.cor,20);
    painel(ctx,38,15,301,83,'#10272b','#467c6e');
    painel(ctx,561,15,301,83,'#10272b','#995741');
    texto(ctx,'Nível '+s.nivel+'   ·   Vida '+s.vida+'/'+s.vidaMax+'   ·   Mana '+s.mana,56,44,'#cef7e1',16,'left',262);
    texto(ctx,v.nome+'   ·   '+s.vidaInimigo+'/'+v.vida,579,44,'#ffdbb9',16,'left',262);
    barra(ctx,56,57,s.vida,s.vidaMax,'#7adfae');
    barra(ctx,56,73,s.mana,s.manaMax,'#74c1f7');
    barra(ctx,579,57,s.vidaInimigo,v.vida,'#f38463');
    texto(ctx,s.intencao,579,87,'#fbc5a5',14,'left',262);
    texto(ctx,chefe?'CHEFE · '+(a.fase===1?'I':'II'):'DUELO',450,48,'#ffd384',19);
    if (a.sequencia) texto(ctx,'Combo × '+a.combo,450,79,'#bdf4ff',17);
    const recarga=n=>n?(n/20).toFixed(1)+' s':'pronta';
    texto(ctx,'Esquiva '+recarga(a.esquiva)+'     ·     Magia '+recarga(a.magia),450,562,'#c9efea',17,'center',580);
    ctx.restore();
  }

  function montar(el,p,onChange) {
    let projeto=p;
    el.replaceChildren();
    const criar=(pai,tag,t='')=>{
      const node=document.createElement(tag);
      node.textContent=t;
      pai.append(node);
      return node;
    };
    const aviso=criar(el,'p');
    aviso.setAttribute('role','alert');
    const principal=criar(el,'div');
    const inicial=padrao();
    inicial.real=inicial.personalizar=false;
    if (!buscar(p.aventura.inimigos,inicial.chefe)) inicial.chefe='';
    let direcao='downright', movimento='idle';
    let arma=p.aventura.itens.find(v=>v.tipo==='arma')?.id || '';
    let armadura=p.aventura.itens.find(v=>v.tipo==='armadura')?.id || '';
    function atualizar(fn) {
      const nova={...projeto,acao:structuredClone(projeto.acao||inicial)};
      fn(nova.acao);
      try {
        validar(nova);
        onChange(nova);
        projeto=nova;
        aviso.textContent='';
      } catch (e) {
        aviso.textContent=e.message;
      }
      if (el.contains(principal)) editar();
    }
    function editar() {
      const c=projeto.acao||inicial;
      principal.replaceChildren();
      function campo(pai,nome,valor,alterar,opcoes,min,max) {
        const label=criar(pai,'label',nome);
        const input=criar(label,opcoes?'select':'input');
        if (opcoes) {
          for (const [k,t] of Object.entries(opcoes)) criar(input,'option',t).value=k;
          input.value=valor;
        } else if (typeof valor==='boolean') {
          input.type='checkbox';
          input.checked=valor;
        } else Object.assign(input,{type:'number',value:valor,min,max,required:true});
        input.onchange=()=>{
          if (input.reportValidity()) alterar(input.type==='checkbox'?input.checked:input.type==='number'?input.valueAsNumber:input.value);
        };
      }
      function atributo(pai,k,nome,opcoes,min,max) {
        campo(pai,nome,c[k],valor=>atualizar(v=>v[k]=valor),opcoes,min,max);
      }
      const luta=criar(principal,'fieldset');
      criar(luta,'legend','Combate');
      atributo(luta,'real','Arena em tempo real');
      atributo(luta,'velocidade','Velocidade',null,5,14);
      atributo(luta,'chefe','Chefe de duas fases',{'':'Nenhum',...Object.fromEntries(projeto.aventura.inimigos.map(v=>[v.id,v.nome]))});
      criar(luta,'p','Segure J para encadear três golpes. Use WASD ou as setas para mover e Espaço para esquivar. K e L lançam as duas primeiras magias.');
      const visual=criar(principal,'fieldset');
      criar(visual,'legend','Personagem');
      atributo(visual,'personalizar','Usar personagem equipado no mapa');
      atributo(visual,'altura','Altura em pixels',null,48,82);
      atributo(visual,'corpo','Constituição',{leve:'Leve',medio:'Média',forte:'Forte'});
      atributo(visual,'cor','Cor da roupa',cores);
      atributo(visual,'escudo','Escudo com armadura e arma de uma mão');
      const tela=criar(visual,'canvas');
      tela.width=300;
      tela.height=160;
      tela.style.cssText='width:100%;max-width:300px;height:auto;display:block;background:#102125';
      const itens=tipo=>Object.fromEntries(projeto.aventura.itens.filter(v=>v.tipo===tipo).map(v=>[v.id,v.nome]));
      campo(visual,'Arma na prévia',arma,x=>arma=x,{'':'Sem arma',...itens('arma')});
      campo(visual,'Armadura na prévia',armadura,x=>armadura=x,{'':'Sem armadura',...itens('armadura')});
      campo(visual,'Direção',direcao,x=>direcao=x,Object.fromEntries(dirs.map((d,i)=>[d,['Leste','Sudeste','Sul','Sudoeste','Oeste','Noroeste','Norte','Nordeste'][i]])));
      campo(visual,'Animação',movimento,x=>movimento=x,{idle:'Repouso',walk:'Caminhar',light:'Ataque',heavy:'Finalização',dodge:'Esquiva'});
      const vinculos=criar(principal,'fieldset');
      criar(vinculos,'legend','Aparência ao equipar');
      for (const v of projeto.aventura.itens) {
        if (!['arma','armadura'].includes(v.tipo)) continue;
        campo(vinculos,v.nome,c.visuais[v.id] || (v.tipo==='arma'?'weapon_sword_iron':'leather'),id=>{
          if (v.tipo==='arma') arma=v.id;
          else armadura=v.id;
          atualizar(n=>n.visuais[v.id]=id);
        },v.tipo==='arma'?armas:trajes);
      }
      const ctx=tela.getContext('2d');
      function previa(ms) {
        if (!tela.isConnected) return;
        ctx.clearRect(0,0,300,160);
        ctx.save();
        ctx.translate(150,132);ctx.scale(1.25,1.25);
        corpo(ctx,c,{arma,armadura},ms,movimento+'/'+direcao);
        ctx.restore();
        requestAnimationFrame(previa);
      }
      requestAnimationFrame(previa);
    }
    editar();
  }
  const api={padrao,validar,ativo,iniciar,passo,entrada,desenhar,montarControles,limpar,heroi,montar};
  if (typeof module!=='undefined') module.exports=api;
  else globalThis.Acao=api;
})();
