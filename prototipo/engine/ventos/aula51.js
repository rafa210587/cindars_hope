'use strict';
(()=>{
 // O guia acompanha a interface. Ele não lê nem escreve o objeto do projeto.
 const roteiros=globalThis.Aulas51;if(!roteiros)return;
 const criar=(pai,t,texto)=>{const a=document.createElement(t);a.textContent=texto;pai.append(a);return a};
 const iniciar=criar(document.querySelector('.barra'),'button','Montagem guiada');
 iniciar.id='guiar51';
 const d=criar(document.body,'section','');d.id='aula51';d.hidden=true;
 d.style.cssText='position:fixed;bottom:12px;left:10px;z-index:15;background:#152d38;color:#f5edc9;width:min(448px,94vw);padding:14px;max-height:54vh;overflow:auto;border:1px solid #a69568;border-radius:10px;box-shadow:0 5px 20px #0006';
 const cab=criar(d,'nav',''),select=criar(cab,'select','');select.id='curso51';
 for(const [k,v] of Object.entries(roteiros))select.add(new Option(v.nome,k));
 criar(cab,'button','Ocultar').onclick=()=>{d.hidden=true;limpar()};
 const aviso=criar(d,'p','Salve seu trabalho antes de começar. A primeira etapa inicia um jogo em branco. Você pode editar os campos após cada passo.');
 const titulo=criar(d,'strong',''),texto=criar(d,'p',''),acoes=criar(d,'nav','');
 const um=criar(acoes,'button','Aplicar passo'),trecho=criar(acoes,'button','Montar seção'),ver=criar(acoes,'button','Já fiz');
 um.id='passo51';trecho.id='trecho51';ver.id='avance51';
 const erro=criar(d,'p','');erro.style.color='#ffb18b';erro.setAttribute('role','alert');
 let i=0,destaque,ocupado=false;
 const roteiro=()=>roteiros[select.value].passos;
 function limpar(){if(destaque)destaque.style.outline='';destaque=null}
 const alvo=([q,,n])=>document.querySelectorAll(q)[n];
 function mostrar(){
   limpar();const passos=roteiro(),atual=passos[i];d.dataset.passo=i;d.dataset.fim=String(!atual);
   aviso.hidden=i>0;select.disabled=ocupado||i>0;
   for(const a of [um,trecho,ver])a.disabled=ocupado||!atual;
   if(!atual){titulo.textContent='Montagem concluída';texto.textContent='Use Verificar, Jogar e Exportar jogo. Para repetir o roteiro, abra o editor vazio em outra guia.';return}
   const [q,v]=atual,a=alvo(atual);
   titulo.textContent='Passo '+(i+1)+' de '+passos.length;
   if(!a){texto.textContent='Retorne à seção anterior para localizar '+q;return}
   destaque=a;const detalhes=a.closest('details');if(detalhes)detalhes.open=true;
   a.style.outline='3px solid #e6b660';a.scrollIntoView({block:'nearest'});
   const nome=a.labels?.[0]?.firstChild?.textContent||a.getAttribute('aria-label')||a.id||'Campo';
   if(v?.grupo){
     texto.textContent='Selecione todos os arquivos da pasta Materiais / '+v.grupo+' no controle destacado. Aguarde a leitura e clique em Aplicar passo.';
     um.disabled=trecho.disabled=false;ver.disabled=true;
   }else{
     const valor=a.tagName==='SELECT'?Array.from(a.options).find(o=>o.value===String(v))?.textContent:v;
     texto.textContent=v===null?'Clique em '+a.textContent:nome+' → '+String(valor).slice(0,96)+(String(valor).length>96?'…':'');
   }
 }
 function aplicar(passo){
   const [q,v]=passo,a=alvo(passo);
   if(!a||a.disabled)throw Error('Controle indisponível. Confira a etapa anterior.');
   if(v?.grupo){
     const n=v.quantidade;
     const ok=q==='#fundos53'?+document.getElementById('total-fundos53')?.textContent===n:q==='#andares52'?+document.getElementById('total52')?.textContent===n:q==='#caderno51'?document.getElementById('resumo51')?.textContent===n+' tabelas':q==='#paginas50'?+document.getElementById('paginas-prontas50')?.textContent===n:+document.getElementById('imagens-prontas50')?.dataset[v.grupo]===n;
     if(!ok)throw Error('Aguardando '+n+' arquivos de '+v.grupo+'.');
     return;
   }
   if(v===null)a.click();
   else{
     if(a.type==='checkbox')a.checked=v;
     else{a.value=v;if(a.value!==String(v))throw Error('Valor indisponível em '+q)}
     a.dispatchEvent(new Event('input',{bubbles:true}));a.dispatchEvent(new Event('change',{bubbles:true}));
   }
   const msg=document.querySelector('#aviso.erro');if(msg)throw Error(msg.textContent);
 }
 async function avancar(secao){
   if(ocupado)return;
   ocupado=true;erro.textContent='';mostrar();
   try{
     const passos=roteiro();
     do{
       aplicar(passos[i]);i++;
       if(i%8===0)await new Promise(r=>setTimeout(r,10));
     }while(secao&&i<passos.length&&!passos[i][0].startsWith('[data-aba=')&&!passos[i][1]?.grupo);
   }catch(e){erro.textContent=e.message}
   finally{ocupado=false;mostrar()}
 }
 iniciar.onclick=()=>{d.hidden=false;mostrar()};select.onchange=()=>{i=0;mostrar()};
 um.onclick=()=>avancar(false);trecho.onclick=()=>avancar(true);ver.onclick=()=>{erro.textContent='';i++;mostrar()};
})();
