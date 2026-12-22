/* Apoios elípticos medidos no plano do chão. Todas as posições estão em pixels de mundo. */
(() => {
  'use strict';
  const soles={cow:[14,7],goat:[10,5],sheep:[10,5],chicken:[5,3],duck:[5,3],rabbit:[5,3],pig:[11,5],gato:[5,3]};
  const habitantes=globalThis.HabitantesAnimados||(typeof require==='function'?require('./habitantes-animados.js'):null);
  const identity=a=>a.bodyId??a.key;
  const rx=a=>a.rx??soles[a.key]?.[0]??8,ry=a=>a.ry??soles[a.key]?.[1]??4;
  const turns=[0,Math.PI/6,-Math.PI/6,Math.PI/3,-Math.PI/3,Math.PI/2,-Math.PI/2];

  // Teste contínuo do segmento, inclusive para passos longos e duas pontas livres.
  function cruza(de,para,outro) {
    const w=rx(de)+rx(outro),h=ry(de)+ry(outro);
    const x=(de.x-outro.x)/w,y=(de.y-outro.y)/h;
    const dx=(para.x-de.x)/w,dy=(para.y-de.y)/h;
    const length=dx*dx+dy*dy,dot=x*dx+y*dy;
    if(length&&dot>=0&&x*x+y*y<1)return false; // Uma posição antiga em contato pode se afastar.
    const u=length?Math.max(0,Math.min(1,-dot/length)):0;
    return (x+u*dx)**2+(y+u*dy)**2<1-1e-8;
  }
  function passagem(de,para,atores,ignorar){
    return !atores.some(a=>(ignorar===undefined||identity(a)!==ignorar)&&cruza(de,para,a));
  }
  function piso(de,para,livre,ator){
    const dx=para.x-de.x,dy=para.y-de.y,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/2));
    for(let i=1;i<=n;i++)if(!livre(de.x+dx*i/n,de.y+dy*i/n,ator))return false;
    return true;
  }
  function nascimento(ator,ocupados,livre){
    const ancora=ator.activity==='sleep';
    const comPiso=livre(ator.x,ator.y,ator);
    if((comPiso||ancora)&&passagem(ator,ator,ocupados))return ator;
    for(let r=4;r<=64;r+=4){
      for(let i=0;i<16;i++){
        const a=i*Math.PI/8,p={...ator,x:ator.x+r*Math.cos(a),y:ator.y+r*Math.sin(a)};
        if(!livre(p.x,p.y,ator)||!passagem(p,p,ocupados))continue;
        if(!comPiso||piso(ator,p,livre,ator))return p;
      }
    }
    return null;
  }
  function desvioDoJogador(atual,jogador,rumo,ocupados,livre,cedencia){
    if(!rumo||Math.hypot(atual.x-jogador.x,atual.y-jogador.y)>48)return null;
    if(cedencia){
      const u=cedencia.rumo,alinhamento=rumo.x*u.x+rumo.y*u.y;
      const passou=(jogador.x-cedencia.origem.x)*u.x+(jogador.y-cedencia.origem.y)*u.y;
      if(alinhamento>.25&&passou<20&&passagem(atual,cedencia.alvo,ocupados))return cedencia;
    }
    const frente={x:jogador.x+rumo.x*32,y:jogador.y+rumo.y*32};
    if(!cruza(jogador,frente,atual))return null;
    // Libera a largura projetada das duas solas. Aguarda fora da faixa até a passagem terminar.
    const lado=(atual.y-jogador.y)*rumo.x-(atual.x-jogador.x)*rumo.y;
    const margem=Math.hypot((rx(atual)+rx(jogador))*rumo.y,(ry(atual)+ry(jogador))*rumo.x)+1;
    for(const sinal of (lado<0?[-1,1]:[1,-1])){
      const desvio=margem*sinal-lado;
      const alvo={x:atual.x-rumo.y*desvio,y:atual.y+rumo.x*desvio};
      if(piso(atual,alvo,livre,atual)&&passagem(atual,alvo,ocupados))return {alvo,rumo,origem:atual};
    }
    return null;
  }
  function avancar(atual,alvo,ocupados,movimentos,livre,dt){
    const dx=alvo.x-atual.x,dy=alvo.y-atual.y,dist=Math.hypot(dx,dy);
    if(dist<.001||!dt)return atual;
    const passo=Math.min(dist,55*dt),ux=dx/dist,uy=dy/dist;
    for(const ang of turns){
      const cs=Math.cos(ang),sn=Math.sin(ang);
      const p={x:atual.x+(ux*cs-uy*sn)*passo,y:atual.y+(ux*sn+uy*cs)*passo};
      if(!passagem(atual,p,ocupados)||!piso(atual,p,livre,atual))continue;
      // Duas trajetórias diagonais podem se cruzar entre os extremos do mesmo quadro.
      if(movimentos.every(m=>!cruza(atual,{x:p.x-m.dx,y:p.y-m.dy},m.inicio)))return p;
    }
    return atual;
  }
  // Busca local em parcelas pequenas para não construir a malha inteira da cidade
  // no primeiro encontro com um obstáculo. Mesma sola e mesma varredura do passo.
  function* contornar(inicio,alvo,ocupados,livre){
    const fila=[{...inicio,custo:0}],vistos=new Set([0]);
    const livreAte=(a,b)=>passagem(a,b,ocupados)&&piso(a,b,livre,inicio);
    const distancia=p=>Math.hypot(p.x-alvo.x,p.y-alvo.y);
    const ocupado=!passagem({...inicio,x:alvo.x,y:alvo.y},alvo,ocupados);
    let limite=performance.now()+1.5;
    for(let i=0;fila.length&&i<900;i++){
      if(i&&(!(i%12)||performance.now()>=limite)){yield;limite=performance.now()+1.5;}
      let k=0;
      for(let j=1;j<fila.length;j++)if(fila[j].peso<fila[k].peso)k=j;
      const [p]=fila.splice(k,1);
      if((distancia(p)<=16&&livreAte(p,alvo))||(ocupado&&distancia(p)<20&&piso(p,alvo,livre,inicio))){
        const passos=[];
        for(let q=p;q.anterior;q=q.anterior)passos.push({x:q.x,y:q.y});
        return passos.reverse();
      }
      for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++){
        const q={x:p.x+x*10,y:p.y+y*10,rx:inicio.rx,ry:inicio.ry};
        const id=Math.round(q.x-inicio.x)*65536+Math.round(q.y-inicio.y);
        if(vistos.has(id)||!livreAte(p,q))continue;
        vistos.add(id);
        q.anterior=p;q.custo=p.custo+(x&&y?14:10);q.peso=q.custo+distancia(q);
        fila.push(q);
      }
    }
    return [];
  }
  function criar(escala=1,contorno=false){
    if(escala!==1){
      const sim=criar(1,contorno);
      const fisico=p=>({...p,x:p.x*escala,y:p.y*escala,
        rx:p.rx===undefined?undefined:p.rx*escala,ry:p.ry===undefined?undefined:p.ry*escala});
      const logico=p=>({...p,x:p.x/escala,y:p.y/escala,rx:rx(p)/escala,ry:ry(p)/escala});
      return {
        resolver(propostas,jogador,livre,dt){
          return sim.resolver(propostas.map(fisico),fisico(jogador),
            (x,y,ator)=>livre(x/escala,y/escala,ator),dt).map(logico);
        },
        passagem(de,para,atores,ignorar){
          return sim.passagem({...fisico(de),rx:8,ry:4},fisico(para),atores.map(fisico),ignorar);
        }
      };
    }
    // Observe o avanço em direção a um alvo fixado por uma janela curta.
    // Pés andando em círculos também contam como bloqueio.
    const desvios=new Map();
    let buscou=false;
    const distancia=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y);
    function orientar(id,atual,alvo,ocupados,livre,dt){
      let d=desvios.get(id);
      if(distancia(atual,alvo)<2){desvios.delete(id);return alvo;}
      if(!d){
        d={tempo:0,inicio:atual,meta:alvo,passos:[]};
        desvios.set(id,d);
      }
      while(d.passos.length&&distancia(atual,d.passos[0])<.1){
        d.passos.shift();d.tempo=0;d.inicio=atual;d.meta=d.passos[0]||alvo;
      }
      if((d.busca||d.passos.length)&&distancia(d.destino,alvo)>90){
        desvios.delete(id);return alvo;
      }
      // O corredor pode abrir enquanto a busca está repartida entre quadros.
      if((d.busca||d.passos.length)&&distancia(atual,alvo)<36&&
          passagem(atual,alvo,ocupados)&&piso(atual,alvo,livre,atual)){
        desvios.delete(id);return alvo;
      }
      if(d.busca){
        if(!buscou){
          buscou=true;
          const parte=d.busca.next();
          if(parte.done){
            d.busca=null;d.passos=parte.value;
            d.inicio=atual;d.meta=d.passos[0]||alvo;
          }
        }
        return d.passos[0]||atual;
      }
      d.tempo+=dt;
      if(d.tempo>=.48){
        const preso=distancia(d.inicio,d.meta)-distancia(atual,d.meta)<4;
        if(preso&&buscou)return d.passos[0]||alvo;
        if(preso){
          buscou=true;
          d.tempo=0;d.destino=alvo;d.busca=contornar(atual,alvo,ocupados,livre);d.passos=[];
          return atual;
        }
        d.tempo=0;d.inicio=atual;d.meta=d.passos[0]||alvo;
      }
      return d.passos[0]||alvo;
    }
    let antigos=new Map(),cedencias=new Map(),passos=new Map(),ultimoJogador=null,rumo=null,memoria=0;
    function resolver(propostas,jogador,livre,delta){
      const dt=Math.max(0,Math.min(.1,delta||0));
      const dx=jogador.rumoX??(ultimoJogador?jogador.x-ultimoJogador.x:0);
      const dy=jogador.rumoY??(ultimoJogador?jogador.y-ultimoJogador.y:0);
      const speed=Math.hypot(dx,dy);
      if(speed>.001){rumo={x:dx/speed,y:dy/speed};memoria=.45;}
      else if((memoria-=dt)<=0)rumo=null;
      ultimoJogador={x:jogador.x,y:jogador.y};

      const reservas=new Map(),resultado=new Map(),proximasCedencias=new Map(),movimentos=[];
      for(const a of propostas){const anterior=antigos.get(identity(a));if(anterior&&anterior.privateRoom===a.privateRoom&&(anterior.activity==='sleep')===(a.activity==='sleep'))reservas.set(identity(a),anterior);}
      buscou=false;
      for(const key of desvios.keys())if(!reservas.has(key))desvios.delete(key);
      const ordenadas=[...propostas].sort((a,b)=>{const i=identity(a),j=identity(b);return i<j?-1:i>j?1:0;});
      for(const proposta of ordenadas){
        const id=identity(proposta),anterior=reservas.get(id);
        reservas.delete(id);
        const ocupados=[jogador,...reservas.values(),...resultado.values()];
        let p;
        if(anterior){
          const atual={...proposta,x:anterior.x,y:anterior.y};
          const ceder=proposta.activity==='sleep'?null:desvioDoJogador(atual,jogador,rumo,ocupados,livre,cedencias.get(id));
          if(ceder)proximasCedencias.set(id,ceder);
          const desviar=contorno&&!ceder&&proposta.activity!=='sleep'&&proposta.restAmount==null;
          if(!desviar)desvios.delete(id);
          const alvo=desviar?orientar(id,atual,proposta,ocupados,livre,dt):ceder?.alvo||proposta;
          p=avancar(atual,alvo,ocupados,movimentos,livre,dt);
        }else p=nascimento(proposta,ocupados,livre);
        if(!p)continue; // Aguarda espaço para entrar. Reservas de quem já está na cena têm prioridade.
        const ator={...proposta,x:p.x,y:p.y};
        if(anterior&&dt>0){
          const dx=p.x-anterior.x,dy=p.y-anterior.y,desloc=Math.hypot(dx,dy);
          if(desloc>.001)movimentos.push({inicio:anterior,dx,dy});
          if(ator.child&&!ator.baby&&!ator.asleep){
            ator.passada=(anterior.passada||0)+desloc;
            ator.moving=desloc>.001;
            if(Math.abs(dx)>.001)ator.flip=dx<0;
          }
          if(ator.kind==='npc')ator.passada=anterior.passada??0;
          if(ator.restAmount!=null)ator.moving=false;
          if(desloc<.001&&ator.moving){
            ator.moving=false;ator.idle=0;
            if(ator.kind==='npc')Object.assign(ator,habitantes.gait(ator.key,anterior.sector??ator.sector??2,0));
          }
          else if(ator.kind==='npc'&&ator.restAmount==null&&desloc>.001){
            ator.moving=true;ator.idle=0;
            const setor=(Math.round(Math.atan2(p.y-anterior.y,p.x-anterior.x)/(Math.PI/4))+8)%8;
            ator.passada=(anterior.passada||0)+desloc;
            Object.assign(ator,habitantes.gait(ator.key,setor,ator.passada));
          }
        }
        resultado.set(id,ator);
      }
      antigos=resultado;cedencias=proximasCedencias;passos=new Map(movimentos.map(m=>[identity(m.inicio),m]));
      return propostas.map(p=>resultado.get(identity(p))).filter(Boolean);
    }
    function passagemNoQuadro(de,para,atores,ignorar){
      if(!passagem(de,para,atores,ignorar))return false;
      return atores.every(ator=>{
        const m=passos.get(identity(ator));
        return !m||identity(ator)===ignorar||!cruza(de,{x:para.x-m.dx,y:para.y-m.dy},m.inicio);
      });
    }
    return {resolver,passagem:passagemNoQuadro};
  }
  const api={criar,passagem};globalThis.CorposMundo=api;if(typeof module!=='undefined')module.exports=api;
})();
