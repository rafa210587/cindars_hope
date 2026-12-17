(() => {
  'use strict';
  const grupos=['items','recipes','people','shops'];
  const novo=()=>({versao:1,titulo:'Cindar’s Hope',items:{},recipes:{},people:{},shops:{}});
  const objeto=v=>v && typeof v==='object' && !Array.isArray(v);
  const texto=(v,n)=>typeof v==='string' && !!v.trim() && v.length<=n && !/[<>\x00-\x1f]/.test(v);
  const numero=(v,min=0,max=9999)=>Number.isSafeInteger(v) && v>=min && v<=max;
  function validar(d,c) {
    function exigir(ok,erro) { if(!ok) throw Error(erro); }
    exigir(objeto(d)&&Object.keys(d).sort().join()===Object.keys(novo()).sort().join()&&
      d.versao===1&&texto(d.titulo,55),'Escolha um título de até 55 caracteres sem marcação.');
    for (const g of grupos) {
      exigir(objeto(d[g]),'Coleção inválida.');
      for (const [id,campos] of Object.entries(d[g])) {
        exigir(Object.hasOwn(c[g],id)&&objeto(campos),'Registro desconhecido em '+g+'.');
        for (const [k,v] of Object.entries(campos)) {
          exigir(Object.hasOwn(c[g][id],k),'Campo inválido em '+id+'.');
          if (k==='ingredients' || k==='stock') {
            exigir(objeto(v)&&Object.keys(v).length,'A lista precisa de pelo menos um item.');
            for (const [item,q] of Object.entries(v)) {
              exigir(Object.hasOwn(c.items,item),'Item não encontrado.');
              if (k==='ingredients') exigir(numero(q,1,999),'Confira a quantidade de ingredientes.');
              else exigir(Array.isArray(q)&&q.length===3&&numero(q[0],1,9999)&&numero(q[1],0,1)&&numero(q[2],0,99999),'Confira o estoque e o preço.');
            }
          } else if (k==='output') exigir(typeof v==='string'&&Object.hasOwn(c.items,v),'Produto inválido.');
          else if (k==='hello'||k==='bye'||k==='name') exigir(texto(v,k==='name'?80:240),'Texto vazio, longo ou com marcação.');
          else if (k==='buy'||k==='sell') exigir(Number.isFinite(v)&&v>=0.01&&v<=100,'Multiplicador fora do intervalo.');
          else exigir(numero(v,k==='qty'?1:0,k==='value'?99999:999),'Valor fora do intervalo.');
        }
      }
    }
    return d;
  }

  function aplicar(d,aldeia,aventura) {
    for (const g of grupos) for (const [id,campos] of Object.entries(d[g])) {
      const atual=aldeia[g][id];
      if (!atual) throw Error('O catálogo desta versão não contém '+id+'.');
      for (const [k,v] of Object.entries(campos)) {
        if (k==='stock') {
          atual.stock=Object.fromEntries(Object.entries(v).map(([item,q])=>[item,[...q,atual.stock[item]?.[3]||'']]));
        } else atual[k]=v;
      }
      if (g==='items' && aventura?.items[id]) {
        for (const k of ['name','value']) if (Object.hasOwn(campos,k)) aventura.items[id][k]=campos[k];
      }
      if (g==='people' && campos.hello && aldeia.dialogues[id]?.node_greeting)
        aldeia.dialogues[id].node_greeting.text=campos.hello;
    }
  }
  if (typeof module!=='undefined') {module.exports={validar,novo,aplicar};return;}
  const {id,dados}=CatalogoClassico;
  const chave='vaalara.classico.'+id+'.';
  const editor=document.body.id==='editor';
  const armazenar=d=>localStorage.setItem(chave+(editor?'edicao':'jogo'),JSON.stringify(validar(d,dados)));
  let mudancas=novo(),erro='';
  try {
    const fonte=!editor && location.hash.startsWith('#jogar=') ?
      decodeURIComponent(location.hash.slice(7)):localStorage.getItem(chave+(editor?'edicao':'jogo'));
    if (fonte) mudancas=validar(JSON.parse(fonte),dados);
  } catch (e) {erro='Não foi possível abrir a personalização. '+e.message;}
  // Alterar regras nunca reaproveita uma campanha de outro conjunto de dados.
  const assinatura=JSON.stringify(mudancas);
  let hash=2166136261;
  for (let i=0;i<assinatura.length;i++) hash=Math.imul(hash^assinatura.charCodeAt(i),16777619);
  globalThis.Classico={mudancas,erro,armazenar,novo,validar:d=>validar(d,dados),prefixo:()=>chave+(hash>>>0).toString(16)+'.'};
  if (!editor) {
    aplicar(mudancas,AldeiaDados,globalThis.AventuraDados);
    try {if (!erro) armazenar(mudancas);} catch {erro='Sem armazenamento local. Esta partida pode não persistir.';}
    if (mudancas.titulo!==novo().titulo) {
      document.title=mudancas.titulo+' · Vaalara';
      const titulo=document.querySelector('#title h1');
      titulo.style.fontSize='clamp(32px, 5vw, 78px)';
      titulo.style.overflowWrap='anywhere';
      titulo.textContent=mudancas.titulo;
      document.querySelector('#brand').textContent='✥ '+mudancas.titulo;
    }
    if (erro) {
      const aviso=document.createElement('p');
      aviso.textContent=erro;
      document.querySelector('.title-content').prepend(aviso);
    }
  }
})();
