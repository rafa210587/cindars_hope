'use strict';
(()=>{
  const objeto=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
  const igual=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
  function seguro(v,n=0){
    if(n>32)throw Error('Estrutura profunda demais');
    if(v===null||typeof v==='boolean'||typeof v==='string'||Number.isFinite(v))return;
    if(!objeto(v)&&!Array.isArray(v))throw Error('Esperado um valor JSON');
    for(const [k,t] of Object.entries(v)){
      if(['__proto__','prototype','constructor'].includes(k))throw Error('Chave reservada');
      seguro(t,n+1);
    }
  }
  function criar(id,base,titulo='Cindar’s Hope'){
    return {versao:10,id,base,titulo,dados:{},mundo:{}};
  }
  function validar(p,b,adaptadores){
    seguro(p);
    if(!objeto(p)||Object.keys(p).sort().join()!=='base,dados,id,mundo,titulo,versao'||p.versao!==10||
       typeof p.id!=='string'||!/^[a-zA-Z0-9_-]{1,64}$/.test(p.id)||typeof p.titulo!=='string'||
       !p.titulo.trim()||p.titulo.length>72||/[<>\x00-\x1f]/.test(p.titulo)||!objeto(p.dados)||!objeto(p.mundo))
      throw Error('Confira o formato v10, o identificador e o título do projeto');
    if(p.base!==b.hash)throw Error('O projeto pertence a outra revisão do jogo');
    for(const area of ['dados','mundo'])if(adaptadores[area].validar(b[area],p[area])===false)throw Error('Conteúdo inválido em '+area);
    return p;
  }
  // Junção a três vias. Remoções competem com edição. Listas têm ordem semântica.
  function unir(base,a,b){
    for(const p of [base,a,b]){
      seguro(p);
      if(p.id!==base.id||p.base!==base.base||p.versao!==base.versao)throw Error('Projetos ou revisões incompatíveis');
    }
    const conflitos=[];
    function mesclar(o,x,y,c){
      if(igual(x,y)||igual(o,y))return x;
      if(igual(o,x))return y;
      if((o===undefined||objeto(o))&&objeto(x)&&objeto(y)){
        const t={};
        for(const k of new Set([...Object.keys(o||{}),...Object.keys(x),...Object.keys(y)])){
          const v=mesclar(o?.[k],x[k],y[k],c.concat(k));
          if(v!==undefined)t[k]=v;
        }
        return t;
      }
      conflitos.push(c.join('.'));
    }
    const p=mesclar(base,a,b,[]);
    if(conflitos.length)throw Error('Conflitos em '+conflitos.join(', '));
    return structuredClone(p);
  }
  const api={criar,validar,unir};
  if(typeof module!=='undefined')module.exports=api;else globalThis.ProjetoNativo=api;
})();
