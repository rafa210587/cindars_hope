'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
module.exports=async({pagina,jogo,click,foto,evaluate,errors,until,sleep})=>{
 await pagina(jogo);
 const pasta=path.dirname(jogo);
 for(const f of await evaluate('Array.from(document.links,a=>a.getAttribute("href"))'))assert.ok(fs.existsSync(path.join(pasta,f)),f);
 assert.equal(await evaluate('Array.from(document.images).filter(i=>i.naturalWidth>0).length'),3);
 await foto('30-galeria');
 const baixar=q=>evaluate(`(async()=>{
   const ant=HTMLAnchorElement.prototype.click;let url;
   HTMLAnchorElement.prototype.click=function(){url=this.href};
   try{document.querySelector('${q}').click()}finally{HTMLAnchorElement.prototype.click=ant}
   return await (await fetch(url)).text()
 })()`);
 let item;
 for(const k of ['Vale','Campo','Cabana']){
   await pagina(path.join(pasta,k,'editor.html'));
   await click('#validar');
   assert.equal(await evaluate('document.querySelector("#aviso").textContent'),'Campanha válida para jogar e publicar.');
   assert.ok((await baixar('#publicar'))===fs.readFileSync(path.join(pasta,k,'index.html'),'utf8'));
   await evaluate('document.querySelector("iframe").onload=()=>{window.carregou=true};void 0');await click('#testar');await until('window.carregou&&document.querySelector("dialog").open');await sleep(350);await click('#parar');
   await click('[data-aba=biblioteca]');
   if(k==='Campo'){await click('#variante30');item=await baixar('#exportar30');assert.equal(JSON.parse(item).dados.id,'fera')}
   if(k==='Cabana'){
     await evaluate(`(()=>{const a=document.querySelector('#importar30'),dt=new DataTransfer();dt.items.add(new File([${JSON.stringify(item)}],'teste.json',{type:'application/json'}));a.files=dt.files;a.dispatchEvent(new Event('change'))})()`);
     await until('document.querySelector("#modelo30").options.length===2');
     await evaluate("document.querySelector('#origem30').value='pier';document.querySelector('#origem30').dispatchEvent(new Event('change'))");
     await click('#vincular30');await click('#atualizar30');await sleep(150);
     const q=JSON.parse(await baixar('#salvar'));assert.equal(q.biblioteca30.vinculos.pier,'modelo2');assert.equal(q.biblioteca30.modelos[1].revisao,2);
   }
 }
 assert.deepEqual(errors,[]);console.log('PASS galeria, editores, republicação idêntica e intercâmbio entre jogos');
};
