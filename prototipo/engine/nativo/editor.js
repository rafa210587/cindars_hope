'use strict';
(()=>{
  const $=id=>document.getElementById(id), area=$('conteudo'),b=BaseNativa;
  const adaptadores={dados:DadosNativos,mundo:MundoNativo};
  const validar=v=>ProjetoNativo.validar(v,b,adaptadores);
  const chave='vaalara.editor.10.'+CampanhaNativa.id+'.'+b.hash;
  let p=structuredClone(CampanhaNativa),aba='inicio',desmontar,antes=[],depois=[],versao;
  function aviso(t,erro=false){$('status').textContent=t;$('status').className=erro?'erro':'';}
  function proteger(fn){return async(...args)=>{try{await fn(...args);}catch(e){aviso(e.message,true);}};}
  function botoes(){$('desfazer').disabled=!antes.length;$('refazer').disabled=!depois.length;}
  function salvar(){
    botoes();
    try{
      if(localStorage.getItem(chave)!==versao)throw Error('Há uma edição em outra aba. Exporte o JSON antes de recarregar.');
      const json=JSON.stringify(p);
      localStorage.setItem(chave,json);versao=json;aviso('Rascunho salvo neste navegador');
    }catch(e){aviso('Exporte o JSON para preservar a edição. '+e.message,true);}
  }
  function alterar(novo){
    validar(novo);
    if(JSON.stringify(novo)===JSON.stringify(p))return;
    antes.push(p);if(antes.length>60)antes.shift();depois=[];p=structuredClone(novo);salvar();
  }
  function el(alvo,t,txt){const item=document.createElement(t);item.textContent=txt;alvo.append(item);return item;}
  function mostrar(proxima=aba){
    if(typeof desmontar==='function')desmontar();
    desmontar=null;aba=proxima;area.replaceChildren();
    for(const a of document.querySelectorAll('[data-aba]'))a.setAttribute('aria-selected',String(a.dataset.aba===aba));
    if(adaptadores[aba]){
      const atual=aba;
      desmontar=adaptadores[aba].montar(area,b[aba],structuredClone(p[aba]),v=>{
        if(atual!==aba)return;
        try{alterar({...p,[aba]:v});}catch(e){aviso(e.message,true);throw e;}
      });
    }else if(aba==='inicio'){
      area.append($('inicio').content.cloneNode(true));
      area.querySelector('h1').textContent=CampanhaNativa.titulo;
      $('titulo').value=p.titulo;
      $('titulo').onchange=proteger(()=>{try{alterar({...p,titulo:$('titulo').value.trim()});}finally{$('titulo').value=p.titulo;}});
      $('validar').onclick=proteger(()=>{validar(p);aviso('Projeto válido · '+p.titulo);});
      $('restaurar').onclick=()=>{alterar(CampanhaNativa);mostrar();};
      for(const [n,t] of [[b.modulos.length,'módulos'],[b.mundo.mapas.length,'mapas de autoria'],[Object.values(b.dados).reduce((n,a)=>n+Object.keys(a).length,0),'registros'],[Object.keys(b.dados).length,'catálogos']]){
        const item=el($('metricas'),'div','');el(item,'b',n.toLocaleString('pt-BR'));item.append(t);
      }
    }else if(aba==='oficinas'){
      el(area,'h2','Oficinas e referências do jogo');
      el(area,'p','Estas telas usam o conteúdo de referência do protótipo. As mudanças do projeto são feitas em Catálogos e Mundo.');
      const lista=el(area,'div','');lista.className='cartoes';
      for(const [file,nome,desc] of [['previa-modular','Oficina de cenários','Edificações, bairros e interiores'],['protagonista','Personagem','Corpo, vestuário e animações'],['giro-interiores','Giro de móveis','Peças e orientações'],['atlas-lunar','Atlas lunar','Estações, locais e cultivos'],['bestiario-iso','Bestiário','Criaturas em movimento'],['grimorio','Grimório','Magias, ícones e efeitos'],['companheiros','Companheiros','Elenco e equipamento']]){
        const a=el(lista,'a',nome+' ↗');a.href=file+'.html';el(a,'span',desc);
      }
    }else{
      el(area,'h2','Módulos do protótipo');
      el(area,'p',b.arquivos+' arquivos na base · '+b.hash.slice(0,16));
      const busca=el(area,'input','');busca.placeholder='Filtrar por nome';
      const ul=el(area,'ul','');ul.id='listaModulos';
      busca.oninput=()=>{ul.replaceChildren();for(const f of b.modulos)if(f.includes(busca.value.trim().toLowerCase()))el(ul,'li',f);};busca.oninput();
    }
    botoes();
  }
  for(const a of document.querySelectorAll('[data-aba]'))a.onclick=proteger(()=>mostrar(a.dataset.aba));
  for(const [btn,ida,volta] of [['desfazer',()=>antes,()=>depois],['refazer',()=>depois,()=>antes]]){
    $(btn).onclick=proteger(()=>{if(!ida().length)return;volta().push(p);p=ida().pop();salvar();mostrar();});
  }
  $('testar').onclick=proteger(()=>{
    const url='index.html#teste='+encodeURIComponent(JSON.stringify(validar(p)));
    if(url.length>1900000)throw Error('Prévia muito grande para a URL. Exporte e publique o projeto.');
    location.assign(url);
  });
  $('abrir').onclick=()=>$('ler').click();
  $('ler').onchange=proteger(async()=>{
    const arquivo=$('ler').files[0];$('ler').value='';if(!arquivo)return;
    if(arquivo.size>16*1024*1024)throw Error('O projeto ultrapassa 16 MiB');
    const q=validar(JSON.parse(await arquivo.text()));
    alterar({...q,id:CampanhaNativa.id});mostrar('inicio');
    aviso('Conteúdo importado no rascunho deste projeto');
  });
  $('baixar').onclick=proteger(()=>{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(validar(p),null,2)],{type:'application/json'}));
    a.download='projeto-editado.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  });
  try{
    versao=localStorage.getItem(chave);
    if(versao){const q=validar(JSON.parse(versao));if(q.id!==p.id)throw Error('Identidade inválida');p=q;}
    aviso(versao?'Rascunho recuperado':'Base carregada · edição local');
  }catch(e){aviso('Falha ao carregar o rascunho. '+e.message,true);}
  mostrar();
})();
