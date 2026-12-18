'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
module.exports=async({pagina,jogo,evaluate,click,foto,until,c,errors},modo)=>{
 const id=modo==='guiaC'?'cindar':'orla',pasta=path.dirname(jogo);
 await pagina(jogo);
 assert.equal(await evaluate('ModeloRotas'),null);
 await click('#guiar51');
 await evaluate("document.querySelector('#curso51').value='"+id+"';document.querySelector('#curso51').dispatchEvent(new Event('change'))");
 let secoes=0;
 while(!await evaluate("document.querySelector('#aula51').dataset.fim==='true'")){
   assert.ok(++secoes<100);
   const [i,k]=await evaluate("(()=>{const i=+document.querySelector('#aula51').dataset.passo;return [i,document.querySelector('input[type=file][style*=outline]')?.id]})()");
   if(k){
     const g=({fundos53:'Fundos',andares52:'Andares',criaturas52:'criaturas',caderno51:'Tabelas',retratos50:'retratos',folhas50:'folhas',paginas50:'atlas'})[k];
     const dir=path.join(pasta,'Materiais',g),files=fs.readdirSync(dir).map(n=>path.join(dir,n));
     const {root}=await c('DOM.getDocument'),{nodeId}=await c('DOM.querySelector',{nodeId:root.nodeId,selector:'#'+k});
     await c('DOM.setFileInputFiles',{nodeId,files});
     await until(g==='Fundos'?"Number(document.querySelector('#total-fundos53')?.textContent)==="+files.length:g==='Andares'?"Number(document.querySelector('#total52')?.textContent)==="+files.length:g==='Tabelas'?"!document.querySelector('#aplicar51').disabled":g==='atlas'?"Number(document.querySelector('#paginas-prontas50').textContent)==="+files.length:"Number(document.querySelector('#imagens-prontas50').dataset."+g+")==="+files.length);
   }
   if(secoes===4)await foto('51-guia-'+id);
   await click('#trecho51');await until("!document.querySelector('#trecho51').disabled||document.querySelector('#aula51').dataset.fim==='true'");
   const status=await evaluate("document.querySelector('#aula51').lastChild.textContent");assert.ok(!status,i+' '+status);
 }
 await click('#validar');
 const json=await evaluate(`(async()=>{
   const antigo=HTMLAnchorElement.prototype.click;let url;
   HTMLAnchorElement.prototype.click=function(){url=this.href};
   try{document.getElementById('salvar').click()}finally{HTMLAnchorElement.prototype.click=antigo}
   return (await fetch(url)).text();
 })()`);
 const p=JSON.parse(json),base=JSON.parse(fs.readFileSync(path.join(pasta,id==='cindar'?'Cindar':'Orla','projeto.json')));
 assert.deepEqual(errors,[]);
 for(const k of new Set([...Object.keys(p),...Object.keys(base)])){
   if(!require('node:util').isDeepStrictEqual(p[k],base[k]))throw Error('Diferença em '+k);
 }
 console.log('PASS montagem guiada '+id+' · '+secoes+' seções, projeto igual');
};
