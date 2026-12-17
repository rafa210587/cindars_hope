'use strict';
(()=>{
  const teste=location.hash.startsWith('#teste=');
  const previa=new URLSearchParams(location.search).has('previa');
  const id=CampanhaNativa.id;
  let p=CampanhaNativa;
  try{
    SavesNativos.instalar(id,teste||previa);
    if(teste){
      p=JSON.parse(decodeURIComponent(location.hash.slice(7)));
      if(p.id!==id)throw Error('Identidade da prévia incorreta');
      history.replaceState(null,'',location.pathname+location.search);
    }
    ProjetoNativo.validar(p,BaseNativa,{dados:DadosNativos,mundo:MundoNativo});
  }catch(e){
    // Invalidar o arranque antes de o runtime ler uma gravação de outro perfil.
    document.body.replaceChildren(document.createTextNode('Falha ao abrir o projeto. '+e.message));
    throw e;
  }
  const ouvintes=new EventTarget();
  globalThis.Vaalara=Object.freeze({projeto:p,versao:10,id,teste,
    observar(tipo,fn){ouvintes.addEventListener(tipo,fn);return ()=>ouvintes.removeEventListener(tipo,fn);},
    publicar(tipo,detail){ouvintes.dispatchEvent(new CustomEvent(tipo,{detail}));}
  });
  if(p.titulo!=='Cindar’s Hope'&&document.querySelector('#start')){
    document.title=p.titulo;
    const marca=document.getElementById('brand');
    if(marca?.lastChild?.nodeType===3)marca.lastChild.textContent=' '+p.titulo;
    document.querySelector('h1').textContent=p.titulo;
  }
})();
