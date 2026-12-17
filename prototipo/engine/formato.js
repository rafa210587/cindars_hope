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
  const api={objeto,igual,seguro};
  if(typeof module!=='undefined')module.exports=api;else globalThis.FormatoVaalara=api;
})();
