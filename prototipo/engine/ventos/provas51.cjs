'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
module.exports=async(args,nome)=>{
 const {pagina,jogo,click,foto,evaluate,errors,until,tem,sleep,c}=args;
 const pasta=path.dirname(jogo),cindar=nome==='cindar51';
 await pagina(jogo);assert.equal(await evaluate('globalThis.ModeloRotas'),null);
  const operacoes=[],pendentes=[];
 function acao(q,v,i=0){pendentes.push([q,v,i])}
 const aba=k=>acao('[data-aba='+k+']'),campo=(k,v,i)=>acao('[data-campo='+k+']',v,i);
 async function enviar(){
   while(pendentes.length){
     const lote=pendentes.splice(0,30);operacoes.push(...lote);
     await evaluate('('+function(passos){
       for(const [q,v,i] of passos){
         const a=document.querySelectorAll(q)[i];
         if(!a||a.disabled)throw Error('Controle indisponível '+q+' '+i+' '+document.querySelector('#form').innerText.slice(-140));
         if(a.closest('details'))a.closest('details').open=true;
         if(v==null)a.click();
         else{
           if(a.type==='checkbox')a.checked=v;
           else {a.value=v;if(a.value!==String(v))throw Error(q+' não aceitou '+String(v).slice(0,120))}
           a.dispatchEvent(new Event('input',{bubbles:true}));a.dispatchEvent(new Event('change',{bubbles:true}));
         }
         const erro=document.querySelector('#aviso.erro');if(erro)throw Error(q+' '+erro.textContent);
       }
     }.toString()+')('+JSON.stringify(lote)+')');assert.deepEqual(errors,[]);
   }
 }

 const arquivos=[],materiais=path.join(__dirname,'materiais51'),q=cindar?'cindar':'orla';
 const passos=JSON.parse(fs.readFileSync(path.join(materiais,q+'-passos.json')));
 for(const [k,v,j] of passos){
   if(v?.grupo){
     await enviar();
     const g=v.grupo,dir=['Fundos','Andares','Tabelas'].includes(g)?path.join(materiais,g):path.resolve(__dirname,'../../',{criaturas:'arte/criaturas',retratos:'retratos',folhas:'arte-hd/arte/habitantes',atlas:'arte'}[g]);
     const files=(v.nomes||fs.readdirSync(dir)).map(n=>path.join(g==='folhas'&&n==='player.png'?materiais:dir,n));
     const {root}=await c('DOM.getDocument'),{nodeId}=await c('DOM.querySelector',{nodeId:root.nodeId,selector:k});
     await evaluate("document.querySelector('"+k+"').closest('details')?.setAttribute('open','')");
     await c('DOM.setFileInputFiles',{nodeId,files});
     arquivos.push(...files.map(f=>[g,path.basename(f)]));
     const expr=g==='Fundos'?"Number(document.querySelector('#total-fundos53')?.textContent)==="+files.length:g==='Andares'?"Number(document.querySelector('#total52')?.textContent)==="+files.length:g==='Tabelas'?"!document.querySelector('#aplicar51')?.disabled":g==='atlas'?"Number(document.querySelector('#paginas-prontas50')?.textContent)==="+files.length:"Number(document.querySelector('#imagens-prontas50')?.dataset."+g+")==="+files.length;
     await until('('+expr+')||!!document.querySelector("#aviso.erro")');
     const erro=await evaluate("document.querySelector('#aviso.erro')?.textContent");if(erro)throw Error(erro);
     if(g==='Andares')await foto('52-andares');if(g==='Tabelas')await foto('51-planilhas');if(g==='criaturas')await foto('52-criaturas');
   }else{
     acao(k,v?.texto?fs.readFileSync(path.join(materiais,v.texto),'utf8'):v,j);
     if(k==='#aplicar-recortes50'){await enviar();await sleep(500);await foto('51-atlas')}
   }
 }
 await enviar();
 await click('#validar');assert.equal(await evaluate("document.querySelector('#aviso').textContent"),'Campanha válida para jogar e publicar.');
 async function baixar(q){
   return evaluate(`(async()=>{
     const ant=HTMLAnchorElement.prototype.click;let url;
     HTMLAnchorElement.prototype.click=function(){url=this.href};
     try{document.querySelector('${q}').click()}finally{HTMLAnchorElement.prototype.click=ant}
     if(!url)throw Error(document.querySelector('#aviso').textContent);
     return (await fetch(url)).text();
   })()`);
 }
 const json=await baixar('#salvar'),html=await baixar('#publicar'),p=JSON.parse(json);
 assert.deepEqual(errors,[]);assert.ok(html===require('./publicar.cjs').html(p));
 const resumo={titulo:p.titulo,controles:operacoes.length,arquivos:arquivos.length,mapas:p.mapas.length,casas:Object.keys(p.casas30||{}).length,atores:Object.keys(p.elenco).length,fluxos:p.blocos30.fluxos.length,rotinas:Object.keys(p.rotinas50||{}).length,tabelas:Object.fromEntries(Object.entries(p.vida50||{}).map(([k,v])=>[k,v.length])),sha256:crypto.createHash('sha256').update(html).digest('hex')};
 for(const [ext,dado] of Object.entries({'.json':json,'.html':html,'-autoria.json':JSON.stringify({resumo,arquivos,operacoes},null,2)}))fs.writeFileSync(path.join(pasta,q+'50'+ext),dado);
 console.log('PASS',resumo);
};
