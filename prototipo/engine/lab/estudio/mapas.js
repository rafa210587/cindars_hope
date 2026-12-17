(()=>{
  'use strict';
  const [M,Model]=typeof module==='undefined'?[Mundo,Modelos]:[require('./mundo'),require('./modelos')];
  const novaId=(p,prefixo)=>{
    const usadas=new Set(p.mapas.flatMap(m=>[m.id,...m.objetos.flatMap(o=>[o.id,o.ref])]));
    let n=1;
    while(usadas.has(prefixo+n))n++;
    return prefixo+n;
  };
  function alterar(p,fn){
    const r=structuredClone(p);
    fn(r);M.validar(r,false);return r;
  }
  function remover(p,m,o){
    if(o.tipo==='porta'){
      const {m:dest,porta}=M.par(p,o);
      dest.objetos.splice(dest.objetos.indexOf(porta),1);
    }
    m.objetos.splice(m.objetos.indexOf(o),1);
  }
  function pintar(p,k,i,f){
    return alterar(p,r=>{
      const m=M.area(r,k);
      if(!Number.isInteger(i)||i<0||i>=m.w*m.h)throw Error('Escolha o piso.');
      const anterior=m.objetos.find(o=>o.i===i);
      const segundo=m.objetos.find(o=>o.b===i);
      const tipo=f.tipo;
      if(tipo==='borracha'){
        if(anterior)remover(r,m,anterior);
        else if(segundo)segundo.b=null;
        else m.piso=m.piso.slice(0,i)+'.'+m.piso.slice(i+1);
        return;
      }
      if(['.','p','~','g'].includes(tipo)){
        m.piso=m.piso.slice(0,i)+tipo+m.piso.slice(i+1);return;
      }
      if(tipo==='inicio'){r.inicio={mapa:k,i};return;}
      if(tipo==='mover'){
        const o=m.objetos.find(o=>o.id===f.id);
        if(!o)throw Error('Selecione uma peça.');
        o.i=i;return;
      }
      if(tipo==='rotina'){
        const o=m.objetos.find(o=>o.tipo==='npc'&&o.ref===f.ref);
        if(!o)throw Error('Posicione o morador neste mapa primeiro.');
        o.b=i;return;
      }
      if(anterior||segundo)throw Error('Esta casa já está ocupada. Use mover ou apagar.');
      const ref=tipo==='porta'?novaId(r,'via'):f.ref||'';
      const o={id:novaId(r,'obj'),tipo,i,ref,b:null,arte:f.arte||''};
      if(tipo==='lampada'){o.facho=f.facho||145;o.cor=f.cor||'#ffb454';}
      if(tipo==='porta'&&f.escada)o.escada=true;
      m.objetos.push(o);
      if(tipo==='porta'){
        const dest=M.area(r,f.dest);
        if(!dest||dest===m)throw Error('Selecione outra região.');
        const livre=j=>dest.piso[j]!=='~'&&!dest.objetos.some(a=>a.i===j||a.b===j)&&!(r.inicio.mapa===dest.id&&r.inicio.i===j);
        const opcoes=Array.from({length:dest.w},(_,x)=>dest.w*(dest.h-1)+x);
        opcoes.sort((a,b)=>Math.abs(a%dest.w-dest.w/2)-Math.abs(b%dest.w-dest.w/2));
        const j=opcoes.find(n=>livre(n)&&livre(n-dest.w));
        if(j===undefined)throw Error('Libere duas casas na frente do destino.');
        dest.objetos.push({...o,id:novaId(r,'obj'),i:j,arte:''});
      }
    });
  }
  function adicionar(p,nome,w,h,tema){
    if(![w,h].every(v=>Number.isInteger(v)&&v>=5&&v<=192))throw Error('Use de 5 a 192 casas por eixo.');
    return alterar(p,r=>r.mapas.push(Model.mapa(novaId(r,'area'),nome,w,h,tema)));
  }
  function excluir(p,k){
    if(k===p.inicio.mapa)throw Error('Mova o início para outra região primeiro.');
    return alterar(p,r=>{
      const m=M.area(r,k);
      for(const o of m.objetos.filter(o=>o.tipo==='porta'))remover(r,m,o);
      r.mapas.splice(r.mapas.indexOf(m),1);
    });
  }
  function redimensionar(p,k,w,h){
    if(![w,h].every(v=>Number.isInteger(v)&&v>=5&&v<=192))throw Error('Use de 5 a 192 casas por eixo.');
    return alterar(p,r=>{
      const m=M.area(r,k);
      function indice(i,porta=false){
        const x=i%m.w,y=porta?h-1:Math.floor(i/m.w);
        if(x>=w||y>=h)throw Error('Mova as peças da borda antes de encolher.');
        return x+y*w;
      }
      if(k===r.inicio.mapa)r.inicio.i=indice(r.inicio.i);
      for(const o of m.objetos){
        o.i=indice(o.i,m.tema==='sala'&&o.tipo==='porta'&&!o.escada);
        if(o.b!=null)o.b=indice(o.b);
      }
      const piso=Array.from({length:h},(_,y)=>m.piso.slice(y*m.w,y*m.w+Math.min(m.w,w)).padEnd(w,'.')).join('');
      if(m.marca)m.marca=Array.from({length:h},(_,y)=>m.marca.slice(y*m.w,y*m.w+Math.min(m.w,w)).padEnd(w,'.')).join('');
      Object.assign(m,{w,h,piso});
    });
  }
  // Ferramenta de autoria. O jogo lê o piso pronto, inclusive depois de salvar e voltar.
  function gerar(p,nome,w,h,tema,estilo,semente){
    const r=adicionar(p,nome,w,h,tema);
    if(estilo==='vazio')return r;
    if(tema==='sala')throw Error('Para interiores use o modelo vazio.');
    if(!['ilhas','labirinto'].includes(estilo))throw Error('Modelo desconhecido.');
    const m=r.mapas.at(-1),piso=Array(w*h).fill('~');
    let seed=2166136261;
    for(const letra of String(semente))seed=Math.imul(seed^letra.charCodeAt(0),16777619);
    function rand(n){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return Math.floor((seed/4294967296)*n);
    }
    const inicio=(h-2)*w+(Math.floor((w-1)/2)|1);
    const fila=[inicio];
    piso[inicio]='p';
    while(fila.length){
      const i=fila.at(-1),x=i%w,y=Math.floor(i/w);
      const vizinhos=[[2,0],[-2,0],[0,2],[0,-2]].filter(([dx,dy])=>
        x+dx>0&&x+dx<w-1&&y+dy>0&&y+dy<h-1&&piso[i+dx+w*dy]==='~');
      if(!vizinhos.length){fila.pop();continue;}
      const [dx,dy]=vizinhos[rand(vizinhos.length)],j=i+dx+dy*w;
      piso[(i+j)/2]='p';piso[j]='p';fila.push(j);
    }
    if(estilo==='ilhas'){
      const trilha=piso.slice();
      for(let i=0;i<piso.length;i++)if(trilha[i]==='p'){
        for(const j of [i-1,i+1,i-w,i+w])if(rand(4)!==0&&trilha[j]==='~')piso[j]='.';
      }
    }
    piso[inicio+w]='.';
    m.piso=piso.join('');
    return r;
  }
  const api={alterar,pintar,adicionar,excluir,redimensionar,gerar};
  if(typeof module!=='undefined')module.exports=api;else globalThis.Mapas=api;
})();
