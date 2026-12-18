/* Apresentação 2D para o Piloto. O relógio e o deslocamento pertencem ao jogo. */
(() => {
  'use strict';
  const padrao = {
    pele:'#e7ac71', cabelo:'#713d28', tecido:'#2c897c', manga:'#e4b66e',
    calca:'#43465c', bota:'#72442e', detalhe:'#f2bf55', metal:'#95b5c4'
  };
  const ordem=['costas','pernas','bracos','roupa','maos','cabeca','frente'];
  const neutras=Object.freeze({legs:1,chest:1,waist:1,hem:1,arms:1});
  function registro(obj) {
    if (!obj || typeof obj!=='object' || Array.isArray(obj)) return false;
    const proto=Object.getPrototypeOf(obj);
    return !proto || (Object.hasOwn(proto,'constructor') && proto.constructor?.name==='Object');
  }
  function normalizar(obj) {
    if (!registro(obj)) throw TypeError('Medidas devem ser um objeto.');
    const perfil={...neutras};
    for (const chave of Object.keys(obj)) {
      if (!Object.hasOwn(neutras,chave)) throw TypeError('Medida desconhecida: '+chave);
      const valor=obj[chave];
      if (!Number.isFinite(valor) || valor<.8 || valor>1.4) throw RangeError('Medida '+chave+' fora de 0,80 a 1,40.');
      perfil[chave]=valor;
    }
    return perfil;
  }
  function medidas(tabela,id) {
    const valido=k=>typeof k==='string' && k.trim() && !Object.hasOwn(Object.prototype,k);
    if (!registro(tabela) || !valido(id)) throw TypeError('Tabela ou ID de medidas inválido.');
    let resultado;
    for (const key of Object.keys(tabela)) {
      if (!valido(key)) throw TypeError('ID de medidas inválido.');
      const perfil=normalizar(tabela[key]);
      if (key===id) resultado=perfil;
    }
    return resultado||{...neutras};
  }
  const ponto=(p,x,y)=>[Math.round(p[0]+x),Math.round(p[1]+y)];
  const entre=(a,b,t)=>ponto(a,(b[0]-a[0])*t,(b[1]-a[1])*t);
  function rampa(cor) {
    if (Array.isArray(cor) && cor.length===5) return cor;
    if (!/^#([\da-f]{3}|[\da-f]{6})$/i.test(cor)) throw Error('Cor inválida no manequim.');
    const hex=cor.length===4?cor.slice(1).split('').map(v=>v+v).join(''):cor.slice(1);
    const canais=hex.match(/../g).map(x=>parseInt(x,16));
    return [.74,.40,0,.22,.53].map((peso,i)=>{
      const alvo=i<2?[19,13,26]:[255,242,202];
      return '#'+canais.map((n,k)=>Math.round(n+(alvo[k]-n)*peso).toString(16).padStart(2,'0')).join('');
    });
  }
  function cores(paleta) {
    return Object.fromEntries(Object.keys(padrao).map(k=>[k,rampa(paleta?.[k]||padrao[k])]));
  }

  // Os pontos mantêm a profundidade projetada em [2]. Não espelhar o corpo inteiro.
  function sockets(p) {
    const [e,d]=p.limbs;
    return {
      cabeca:p.head,peito:p.chest,cintura:p.hip,ombroE:e.shoulder,ombroD:d.shoulder,
      cotoveloE:e.elbow,cotoveloD:d.elbow,maoE:e.hand,maoD:d.hand,
      joelhoE:e.knee,joelhoD:d.knee,peE:e.foot,peD:d.foot,
      escudo:p.buckler?.center||e.hand,arma:p.bow?e.hand:d.hand
    };
  }
  function camadas(p,opt) {
    const frente=l=>Math.abs(p.dx)<.1 && !opt.stance?.equipped ? p.dy>0 : l.near;
    const pernas=p.limbs.slice().sort((a,b)=>p.walk&&Math.abs(p.dx)>.1?(a.s-b.s)*p.dx:a.foot[2]-b.foot[2]);
    const armaAtras=!(p.overhead||p.highGuard) && (p.back || (p.cut && p.blade[2]<-.3));
    return {pernas,distantes:p.limbs.filter(l=>!frente(l)),proximos:p.limbs.filter(frente),armaAtras};
  }
  function pintar(ctx,modelo,op,dims) {
    const {pose:p,encaixes,planos,opt}=modelo;
    const {pele,cabelo,tecido,manga,calca,bota,detalhe,metal}=cores(op.paleta);
    const {chest,hip,head,dx,dy,back}=p;
    const lado=Math.abs(dx)>.95, s=Math.sign(dx)||1;
    const peito=lado?7:10, cintura=lado?6:8, cinto=Math.round(cintura*dims.waist);
    let cor='';
    function bloco(c,x,y,w=1,h=1) {
      if (cor!==c) ctx.fillStyle=cor=c;
      ctx.fillRect(Math.round(x),Math.round(y),w,h);
    }
    function segmento(a,b,c,w=1) {
      const n=Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]),1);
      for (let i=0;i<=n;i++) {
        const [x,y]=entre(a,b,i/n);
        bloco(c,x-(w>>1),y-(w>>1),w,w);
      }
    }
    // Volume com seção variável, contorno contínuo e luz no alto à esquerda.
    function volume(a,b,inicio,fim,paleta,largura) {
      const x=b[0]-a[0], y=b[1]-a[1], d=x*x+y*y||1;
      const raio=Math.ceil(Math.max(inicio,fim))+1;
      for(let j=Math.min(a[1],b[1])-raio;j<=Math.max(a[1],b[1])+raio;j++) {
        // Escala a seção ao redor do eixo da roupa. A altura permanece a mesma.
        const escala=largura?largura(j):1, margem=Math.ceil(raio*Math.max(1,escala));
        const eixo=x*Math.max(0,Math.min(1,(j-a[1])/(y||1)));
        for(let i=Math.min(a[0],b[0])-margem;i<=Math.max(a[0],b[0])+margem;i++) {
          const u=escala===1?i-a[0]:(i-a[0]-eixo)/escala+eixo,v=j-a[1],f=Math.max(0,Math.min(1,(u*x+v*y)/d));
          const r=inicio+(fim-inicio)*f,h=u-x*f,k=v-y*f;
          const dist=h*h+k*k;
          if(dist>r*r) continue;
          const sombra=(h+k*.65)/r;
          bloco(paleta[dist>(r-1)*(r-1)?0:sombra>.36?1:sombra<-.74?4:sombra<-.27?3:2],i,j);
        }
      }
    }
    function oval(a,rx,ry,paleta) {
      for(let j=-ry;j<=ry;j++) {
        const h=Math.round(rx*Math.sqrt(1-(j/(ry+.3))**2)), x=a[0]-h, y=a[1]+j;
        bloco(paleta[0],x,y,h*2+1);
        if(h<2 || Math.abs(j)===ry) continue;
        bloco(paleta[j>ry*.54?1:2],x+1,y,h*2-1);
        if (j<ry*.5) bloco(paleta[1],x+2*h-2,y,2);
        if (j<0) bloco(paleta[j<-ry*.55?4:3],x+2,y,Math.max(1,h-1));
      }
    }
    function camada(nome) {
      const v=op.texturas?.[nome];
      if (v) {
        const alvo=encaixes[v.socket];
        if (!alvo) throw Error('Encaixe desconhecido: '+v.socket);
        const recorte=v.vistas?.[opt.dir] || v.recorte;
        const [sx,sy,w,h,px,py]=recorte;
        ctx.drawImage(v.imagem,sx,sy,w,h,alvo[0]-px,alvo[1]-py,w,h);
      }
      if (op.desenharCamada) {
        ctx.save();
        try {op.desenharCamada(ctx,nome,modelo);} finally {ctx.restore();cor='';}
      }
    }
    function perna(l) {
      const {foot,knee,thigh,roll}=l;
      volume(thigh,knee,5*dims.legs,4*dims.legs,calca);
      volume(knee,foot,4*dims.legs,3,calca);
      volume(entre(knee,foot,.48),foot,4*dims.legs,3,bota);
      const ponta=ponto(foot,dx*4,dy*2+roll);
      volume(foot,ponta,3,3,bota);
      segmento(ponto(foot,-2,2),ponto(ponta,2,2),bota[0]);
    }
    function braco(l) {
      const {shoulder,elbow,hand}=l;
      volume(shoulder,elbow,5*dims.arms,4*dims.arms,manga);
      volume(elbow,hand,4*dims.arms,3,manga);
      volume(entre(elbow,hand,.44),entre(elbow,hand,.74),4*dims.arms,3*dims.arms,bota);
      oval(hand,3,3,pele);
    }
    function capa() {
      if (!op.capa) return;
      const fim=ponto(hip,-dx*8+(p.walk?Math.sin(p.phase-.7)*4:0),7-dy);
      volume(ponto(chest,-dx*4,-2),fim,8,10,tecido);
      segmento(ponto(fim,-7,6),ponto(fim,6,6),detalhe[2],2);
      segmento(ponto(chest,-dx*4,1),ponto(fim,0,5),tecido[1],2);
    }
    function camisa() {
      const largura=y=>{
        const delta=y-hip[1];
        if (delta>0) return dims.waist+(dims.hem-dims.waist)*Math.min(1,delta/(op.roupa==='manto'?14:5));
        return dims.waist+(dims.chest-dims.waist)*Math.min(1,-delta/Math.max(1,hip[1]-chest[1]));
      };
      if (op.roupa==='manto') {
        const barra=ponto(hip,p.step*2,10);
        volume(hip,barra,cintura+1,11,tecido,largura);
        segmento(ponto(barra,-8*dims.hem,6),ponto(barra,8*dims.hem,6),detalhe[2],2);
        segmento(ponto(hip,dx*5*dims.waist,2),ponto(barra,dx*6*dims.hem,6),tecido[1],2);
      }
      volume(chest,hip,peito,cintura,tecido,largura);
      const gola=ponto(chest,dx*5,dy*2-2);
      if (!back) {
        const aba=ponto(hip,dx*6,op.roupa==='avental'?8:0);
        if(op.roupa==='avental') volume(gola,aba,5,7,manga,largura);
        else segmento(gola,aba,tecido[1],2);
        segmento(ponto(gola,-5,0),ponto(gola,1,6),detalhe[2],2);
        segmento(ponto(gola,1,6),ponto(gola,5,-2),detalhe[2],2);
        bloco(detalhe[4],gola[0],gola[1]+6,2,2);
      }
      bloco(bota[0],hip[0]-cinto,hip[1]-3,cinto*2+1,5);
      bloco(bota[2],hip[0]-cinto+1,hip[1]-2,cinto*2-1,3);
      if (!back) {
        const x=hip[0]+dx*6;
        bloco(detalhe[2],x-2,hip[1]-3,5,5);
        bloco(detalhe[4],x-2,hip[1]-3,4);
        bloco(bota[0],x-1,hip[1]-2,3,3);
      }
      volume(ponto(chest,0,-3),ponto(head,0,9),4,4,pele);
    }
    function rosto() {
      if (op.texturas?.cabeca) return;
      const nuca=ponto(head,-dx*2,0);
      oval(nuca,12,13,cabelo);
      if(op.penteado==='coque') oval(ponto(nuca,-dx*6,-10-dy*3),6,5,cabelo);
      if(!back) {
        const face=ponto(head,dx*4,3);
        oval(face,10,10,pele);
        const orelha=ponto(face,-s*8,2);
        oval(orelha,3,3,pele);
        bloco(pele[1],orelha[0]-1,orelha[1],2,1);
        if (lado) bloco(pele[2],face[0]+s*9-1,face[1]+2,3,3);
        for (const ladoOlho of [-1,1]) {
          if (lado && ladoOlho!==s) continue;
          const x=face[0]+Math.round(dx*3)+ladoOlho*(lado?3:4),y=face[1]-1;
          bloco(cabelo[0],x-2,y-2,4,1);
          bloco(pele[4],x-2,y,4,3);
          bloco(cabelo[0],x-1,y,2,4);
          bloco('#fff3cf',x-1,y);
          bloco(pele[1],x-2,y+4,4);
        }
        bloco(pele[0],face[0]+dx*6-1,face[1]+6,3,1);
        if(op.penteado==='barba') {
          const queixo=ponto(face,dx*2,8);
          volume(ponto(orelha,0,2),queixo,3,5,cabelo);
          bloco(cabelo[0],queixo[0]-1,queixo[1]-2,4);
        }
        oval(ponto(nuca,-dx,-6),12,7,cabelo);
        volume(ponto(nuca,-s*8,-5),ponto(nuca,-s*9,4),4,2,cabelo);
        volume(ponto(nuca,2,-7),ponto(nuca,-s*3,-1),5,1,cabelo);
        volume(ponto(nuca,s*8,-6),ponto(nuca,s*7,-2),4,1,cabelo);
      } else {
        if (lado || Math.abs(dx)>.4) oval(ponto(nuca,s*10,3),2,3,pele);
        segmento(ponto(nuca,-7,6),ponto(nuca,-2,9),cabelo[1],2);
      }
      segmento(ponto(nuca,-7,-7),ponto(nuca,0,-9),cabelo[3],2);
      segmento(ponto(nuca,2,-9),ponto(nuca,5,-8),cabelo[3]);
      if(op.penteado==='capuz') {
        const topo=ponto(nuca,0,-10);
        volume(ponto(nuca,-10,0),topo,5,6,tecido);
        volume(topo,ponto(nuca,10,0),6,5,tecido);
        if(back) oval(nuca,13,13,tecido);
      }
    }
    function espada() {
      if (!op.arma || op.texturas?.maos) return;
      const h=encaixes.arma;
      const [u,v]=p.blade;
      const fim=ponto(h,u*32,v*32);
      segmento(h,fim,metal[0],5);
      segmento(h,fim,metal[2],3);
      segmento(h,fim,metal[4]);
      const guarda=ponto(h,u*5,v*5);
      segmento(ponto(guarda,-v*6,u*6),ponto(guarda,v*6,-u*6),detalhe[2],3);
      oval(h,3,3,pele);
    }
    if (!back) capa();
    if (planos.armaAtras) espada();
    camada('costas');
    planos.pernas.forEach(perna);
    camada('pernas');
    planos.distantes.forEach(braco);
    camada('bracos');
    camisa();
    if (back) capa();
    camada('roupa');
    planos.proximos.forEach(braco);
    if (!planos.armaAtras) espada();
    camada('maos');
    rosto();
    camada('cabeca');
    camada('frente');
  }

  function criar(deps={}) {
    const piloto=()=>deps.Piloto||(typeof Piloto!=='undefined'?Piloto:null);
    const oficina=()=>deps.Oficina||(typeof Oficina!=='undefined'?Oficina:null);
    const superficies=new WeakMap(), referencias=new WeakMap();
    let serial=0;
    function identidade(obj) {
      if (!obj || !['object','function'].includes(typeof obj)) return obj;
      if (!referencias.has(obj)) referencias.set(obj,++serial);
      return referencias.get(obj);
    }
    function opcoes(op) {
      const P=piloto();
      if (!P) throw Error('Carregue piloto-corpo.js antes do manequim.');
      const action=op.acao||'idle',dir=op.dir||'down';
      if (!Object.hasOwn(P.actions,action)||!P.dirs.includes(dir)) throw Error('Ação ou direção desconhecida.');
      const opt={id:'weapon_sword_iron',action,dir,empty:!op.arma,carry:op.arma?'hand':'back',inHand:!!op.arma,
        readiness:op.arma?1:0,...op.opcoes};
      const n=P.frames(opt.action,opt.id);
      const fase=op.fase??0;
      const frame=op.quadro??Math.max(0,Math.min(n-1,Math.floor(fase*n)));
      if (!Number.isInteger(frame)||frame<0||frame>=n) throw Error('Quadro fora da ação.');
      return {opt,frame};
    }
    function modelo(opt,frame,p=piloto().pose(opt,frame)) {
      return {pose:p,opt,frame,encaixes:sockets(p),planos:camadas(p,opt),passo:piloto().rootStep(opt,frame)};
    }
    function pose(op={}) {
      const {opt,frame}=opcoes(op);
      return modelo(opt,frame);
    }
    function tela() {
      const canvas=deps.superficie?deps.superficie():typeof document!=='undefined'?document.createElement('canvas'):
        typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(192,176):null;
      if (!canvas) throw Error('Informe uma fábrica de superfícies Canvas 2D.');
      canvas.width=192;
      canvas.height=176;
      return canvas;
    }
    // A imagem fica em resolução nativa, independente da câmera e da posição no mapa.
    function render(ctx,op,chave,desenho) {
      let cache=superficies.get(ctx);
      if (!cache) {cache=new Map();superficies.set(ctx,cache);}
      let entrada=op.semCache?null:cache.get(chave);
      if (entrada) cache.delete(chave);
      else {
        let canvas;
        if (!op.semCache && cache.size>=96) {
          const antiga=cache.keys().next().value;
          canvas=cache.get(antiga).canvas;
          cache.delete(antiga);
        } else canvas=tela();
        const c=canvas.getContext('2d');
        c.save();
        try {
          c.clearRect(0,0,192,176);
          c.imageSmoothingEnabled=false;
          c.translate(96,122);
          entrada={canvas,modelo:desenho(c)};
        } finally {c.restore();}
      }
      if (!op.semCache) cache.set(chave,entrada);
      const m=entrada.modelo, z=(op.altura??66)/66, k=z*(op.largura??1);
      const x=(op.x??0)+(m.passo[0])*k, y=(op.y??0)+(m.passo[1]-(op.apoio??3))*z;
      ctx.save();
      ctx.imageSmoothingEnabled=false;
      ctx.drawImage(entrada.canvas,Math.round(x-96*k),Math.round(y-122*z),Math.round(192*k),Math.round(176*z));
      ctx.restore();
      const pontos=Object.fromEntries(Object.entries(m.encaixes).map(([nome,[px,py,pz]])=>[nome,[x+px*k,y+py*z,pz]]));
      return {pontos,quadro:m.frame,contato:op.contato??0};
    }
    function desenhar(ctx,op={}) {
      const dims=op.medidas===undefined?neutras:normalizar(op.medidas);
      const {opt,frame}=opcoes(op);
      const texturas=Object.entries(op.texturas||{}).map(([slot,t])=>[
        slot,t.socket,identidade(t.imagem),t.imagem?.naturalWidth,t.vistas?.[opt.dir]||t.recorte
      ]);
      const chave=JSON.stringify(['autor',opt,frame,op.paleta,op.roupa,op.capa,op.penteado,op.arma,
        texturas,identidade(op.desenharCamada),op.revisao,dims]);
      return render(ctx,op,chave,c=>{
        const m=modelo(opt,frame);
        pintar(c,m,op,dims);
        return m;
      });
    }
    function nativo(ctx,base,opt,frame,op={}) {
      const O=oficina();
      if (!O) throw Error('O desenho nativo requer piloto-arte.js.');
      const chave=JSON.stringify(['nativo',identidade(base),base?.naturalWidth,frame,
        op.identidade??identidade(opt),op.revisao,opt.dir,opt.action,opt.id,opt.suit,opt.carry,opt.level,opt.element,
        opt.armorVariant,opt.dye,opt.shield,opt.shieldType,opt.inHand,opt.empty,opt.stance,opt.gesture,opt.runes,opt.comboStep,
        opt.finisher,opt.walkPhase,opt.walkDir,opt.air,opt.crouch,opt.readiness,opt.charge,opt.livery,opt.metalPalette,opt.cloak,opt.pendant,opt.sparkTime]);
      return render(ctx,op,chave,c=>{
        let m;
        c.translate(-80,-104);
        // Oficina entrega a pose exata do quadro na camada de roupa.
        const recebido={...opt,gesture:opt.gesture&&{...opt.gesture},insignia:(ctx,p)=>{
          m=modelo(opt,frame,p);
          opt.insignia?.(ctx,p);
        }};
        O.paint(c,base,recebido,frame);
        m??=modelo(opt,frame);
        if (recebido.gesture?.tip) m.encaixes.ferramenta=recebido.gesture.tip;
        return m;
      });
    }
    function civil(ctx,ator,folha,carregar,op={}) {
      const H=deps.HabitantesAnimados||globalThis.HabitantesAnimados;
      const E=deps.ElencoArticulado||globalThis.ElencoArticulado;
      const original=deps.Manequim||globalThis.Manequim;
      const bruto=op.medidas===undefined?ator.previewRig?.proportions:op.medidas;
      const dims=bruto===undefined?undefined:normalizar(bruto);
      if (dims) ator={...ator,previewRig:{...ator.previewRig,proportions:dims}};
      const trabalho=H.workPose(ator);
      const incompleto={valor:false};
      const resolver=url=>{
        const imagem=carregar(url);
        if (!imagem) incompleto.valor=true;
        return imagem;
      };
      const {opt,frame,height,width}=E.options(ator,trabalho,folha,resolver);
      const tick=trabalho||ator.key==='npc_tibbet'?Math.floor(ator.clock*24):0;
      const estilo={x:ator.x,y:ator.y,altura:height*ator.height*66/72,largura:width,
        contato:trabalho?.contact||0,identidade:ator.key,...op,
        revisao:[op.revisao,ator.activity,tick,trabalho?.frame,trabalho?.contact,ator.previewRig]};
      // O ateliê de Brumdar usa uma folha de 96 px e o mesmo relógio da pose.
      if (ator.key==='npc_brumdar' && !trabalho && original?.paint) {
        const chave=JSON.stringify(['atelie',ator.key,identidade(folha),folha?.naturalWidth,frame,
          opt.dir,opt.action,ator.frame,ator.flip,estilo.revisao]);
        return render(ctx,estilo,chave,c=>{
          const m=modelo(opt,frame);
          c.translate(0,3);
          c.scale(72/(96*height*width),72/(96*height));
          c.translate(-48,-93);
          original.paint(c,ator,folha,m.pose,ator.previewRig);
          return m;
        });
      }
      const exibido=nativo(ctx,folha,opt,frame,estilo);
      if (incompleto.valor) superficies.delete(ctx);
      return exibido;
    }
    return {medidas,desenhar,pose,nativo,civil,limpar:ctx=>superficies.delete(ctx)};
  }
  const api={...criar(),criar,sockets,camadas,ordem:Object.freeze(ordem)};
  if (typeof module!=='undefined') module.exports=api;
  else globalThis.ManequimEngine=api;
})();
