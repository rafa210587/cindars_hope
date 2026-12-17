// Proteções temporárias da expedição. A duração começa ao terminar a conjuração.
(() => {
  'use strict';
  function activate(a,d){
    a.reactions??={};
    a.reactions[d.reaction]={run:a.run,floor:a.floor,until:a.clock+d.duration,hits:d.hits};
  }
  function active(a,key){
    const r=a.reactions?.[key];
    return r&&r.floor===a.floor&&r.run===a.run&&r.until>a.clock?r:null;
  }
  function intercept(a,element){
    const counter=element&&element!=='physical'&&active(a,'counter');
    const key=counter?'counter':'mirror',r=counter||active(a,key);
    if(!r)return false;
    if(--r.hits<=0)delete a.reactions[key];
    return true;
  }
  const api={activate,active,intercept};
  globalThis.MagiaReacao=api;
  if(typeof module!=='undefined')module.exports=api;
})();
