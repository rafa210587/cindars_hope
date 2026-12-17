'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
module.exports=async({jogo,pagina,until,tem,click,c,sleep,foto,evaluate,errors},modo)=>{
 await pagina(jogo);
 if(modo==='atlas51'){
   await click('[data-aba=atlas]');
   await until('document.querySelector("#folha-atlas50")?.width>0');
   const total=()=>evaluate('Number(document.querySelector("#recortes-prontos50").textContent)');
   const inicio=await total();
   for(const id of ['folha-atlas50','cena-atlas50']){
     const [x,y]=await evaluate("(()=>{const a=document.getElementById('"+id+"');a.scrollIntoView({block:'center'});const r=a.getBoundingClientRect();return [r.x+r.width*.4,r.y+r.height*.4]})()");
     for(const [type,d] of [['mousePressed',0],['mouseMoved',18],['mouseReleased',18]])await c('Input.dispatchMouseEvent',{type,button:'left',buttons:type==='mouseReleased'?0:1,x:x+d,y:y+d});
   }
   await click('#gravar-atlas50');assert.equal(await total(),inicio+1);
   await evaluate("(()=>{const a=document.querySelector('#camada-atlas50');a.selectedIndex=a.options.length-1;a.dispatchEvent(new Event('change'))})()");
   await foto('51-recorte');await click('#remover-atlas50');assert.equal(await total(),inicio);
   return console.log('PASS recorte, posição e exclusão');
 }
 if(modo==='original50'){
   await until("document.querySelector('#start')?.offsetWidth>0");await click('#start');await until("!document.querySelector('#game').hidden");
   for(const [id,nome] of [['farm','Fazenda'],['town','Cindar'],['cave','Caverna']]){
     await click('#jump');
     await evaluate("Array.from(document.querySelectorAll('#panelBody button')).find(b=>b.textContent.startsWith('Explorar "+nome+"')).click()");
     await until('Estado.carregar("teste")?.scene==='+JSON.stringify(id));
     await sleep(1800);await foto('50-original-'+id);
     const estado=await evaluate('localStorage.getItem("cindars-hope.web.v1.teste")');
     if(estado)fs.writeFileSync(path.join(__dirname,'evidencia','51-partida-'+id+'.json'),estado);
   }
   console.log('PASS capturas da referência');return;
 }
 if(modo==='finais50'||modo==='migrar51'){
   const bytes=fs.readFileSync(modo==='migrar51'?path.join(__dirname,'evidencia','51-partida-town.json'):path.join(path.dirname(jogo),'escolha.json'),'base64');
   for(const [i,n] of ['Proteger','Selar','Usar'].entries()){
     await until('document.querySelector("#novo")?.disabled===false');
     await click(i?'#continuar':'#novo');await click('#fechar');
     await evaluate("Array.from(document.querySelectorAll('button.componente30')).at(-1).click()");
     await evaluate(`(()=>{
       const ant=HTMLInputElement.prototype.click;
       HTMLInputElement.prototype.click=function(){
         const dt=new DataTransfer();dt.items.add(new File([Uint8Array.from(atob('${bytes}'),ch=>ch.charCodeAt(0))],'escolha.json',{type:'application/json'}));
         this.files=dt.files;this.dispatchEvent(new Event('change'));
       };
       try{Array.from(document.querySelectorAll('#opcoes button')).find(b=>b.textContent.includes('Importar partida')).click()}finally{HTMLInputElement.prototype.click=ant}
     })()`);
     if(modo==='migrar51'){
       await until(tem('[data-tipo=importar]'));await foto('51-migracao');
       await click('#opcoes button:last-child');
       await until("document.querySelector('#aviso').textContent.includes('Dados transferidos')");
       await sleep(1200);await c('Page.reload');await until('document.querySelector("#continuar")?.hidden===false');await click('#continuar');
       await until("document.querySelector('#ui30').innerText.includes('Cindar')");
       return console.log('PASS migração e retomada');
     }
     await until("document.querySelector('#aviso').textContent.includes('Viagem recuperada')&&document.querySelector('#fundo').hidden");
     await evaluate("document.querySelector('#destinos50').value='npc_corvus';document.querySelector('#destinos50').dispatchEvent(new Event('change'))");
     await click('[data-acao=vida50]');
     await evaluate("Array.from(document.querySelectorAll('[data-vida]')).find(b=>b.textContent==='"+n+"').click()");
     await until(tem('[data-tipo=fim]'));await sleep(400);await foto('50-final-'+i);
     if(i<2){await c('Page.reload');await until('document.querySelector("#continuar")?.hidden===false')}
   }
   console.log('PASS finais e importação de gravação');return;
 }
 if(modo==='reabrir50'){
   for(const k of ['orla50','cindar50']){
     const {root}=await c('DOM.getDocument'),{nodeId}=await c('DOM.querySelector',{nodeId:root.nodeId,selector:'#arquivo'});
     const f=path.join(path.dirname(jogo),k);
     await c('DOM.setFileInputFiles',{nodeId,files:[f+'.json']});
     await until("document.querySelector('[data-campo=titulo]').value==="+JSON.stringify(require(f+'.json').titulo));
     const html=await evaluate(`(async()=>{
       const ant=HTMLAnchorElement.prototype.click;let url;
       HTMLAnchorElement.prototype.click=function(){url=this.href};
       try{document.querySelector('#publicar').click()}finally{HTMLAnchorElement.prototype.click=ant}
       return (await fetch(url)).text();
     })()`);
     assert.ok(html===fs.readFileSync(f+'.html','utf8'));
   }
   console.log('PASS reabertura e republicação byte a byte');return;
 }
 const orla=modo==='liberdade50';
 await until('!document.querySelector("#novo").disabled');await click('#novo');await click('#fechar');await sleep(800);
 const botao=i=>evaluate("document.querySelectorAll('button.componente30')["+i+"].click()");
 const acao=id=>click('[data-acao="'+id+'"]');
 async function ir(id){
   await until('!document.querySelector("dialog[open],#vida50")');
   if(orla)await botao(['ampola','vigia','altar'].indexOf(id));
   else await evaluate("(()=>{const e=document.querySelector('#destinos50');e.value='"+id+"';e.dispatchEvent(new Event('change'))})()");
   await until("!document.querySelector('#fundo').hidden&&document.querySelector('#janela').dataset.objeto==='"+id+"'");
 }
 async function viajar(id,mapa){
   await ir(id);await acao('atravessar50');await until("document.querySelector('#destinos50').dataset.mapa==='"+mapa+"'");await sleep(900);
 }
 async function retorno(){
   await sleep(500);await c('Page.reload');await until('document.querySelector("#continuar")?.hidden===false');
   await click('#continuar');await sleep(400);
 }
 async function vida(id){
   await ir(id);await acao('vida50');await until(tem('#vida50'));
 }
 if(orla){
   await foto('50-orla');await ir('ampola');await acao('!b3');await click('#fechar');
   await ir('vigia');await acao('rpg50');await click('#rpg50-aprender');await click('#rpg50-lutar');await click('#rpg50-magia-1');await foto('50-arena');
   await sleep(920);await click('#rpg50-magia-1');await until(tem('#rpg50-lutar'));await foto('50-resultado-arena');await click('#rpg50-fechar');
   await retorno();await ir('altar');await acao('!b4');await until(tem('[data-tipo=fim]'));await foto('50-orla-fim');
 }else if(modo==='prova50'){
   await viajar('sul','south');await foto('50-sul');await viajar('gruta','cave');await foto('50-boca');
   await ir('entrada');await acao('profundezas50');await click('#minerar50');await foto('50-caverna');await click('#descer50');
   await until("document.querySelector('#profundezas50').innerText.includes('2 / 101')");
   await click('#subir50');await click('#sair50');await retorno();await ir('entrada');await acao('profundezas50');await click('#sair50');
   await viajar('superficie','south');await viajar('volta','farm');
 }else{
   await foto('50-fazenda');
   for(const i of [1,2,3]){await botao(i);await sleep(120);await foto('50-hud-'+i);await botao(0)}
   await ir('cabana');await click('#entrar30');await click('[data-movel=C]');await until("document.body.innerText.includes('Dia 2 em Dornécia')");await foto('50-interior');await click('#sair-casa');await until('!'+tem('#sair-casa'));
   await ir('canteiro');await acao('rpg50');for(const k of ['plantar','regar','dormir','colher'])await click('#rpg50-'+k);
   await foto('50-cultivo');await click('#rpg50-aprender');await click('#rpg50-lutar');await click('#rpg50-conjurar');await until(tem('#rpg50-lutar'));await click('#rpg50-fechar');
   await viajar('cidade','town');await foto('50-cidade');await vida('npc_corvus');await foto('50-corvus');
   await evaluate("Array.from(document.querySelectorAll('[data-vida]')).find(b=>b.textContent.startsWith('Missão')).click()");
   await until("document.querySelector('#vida50').innerText.includes('Concluída')");await click('#vida-sair50');
   await vida('npc_brumdar');await foto('50-brumdar');await click('[data-vida="1"]');await click('#vida-sair50');
   await ir('House_Temple');await click('#entrar30');await foto('50-templo');await click('#sair-casa');await until('!'+tem('#sair-casa'));
   await retorno();await vida('npc_corvus');await until("document.querySelector('#vida50').innerText.includes('A Fonte Adormecida')");await click('#vida-sair50');
   await viajar('estrada','farm');
 }
 assert.deepEqual(errors,[]);console.log('PASS',modo);
};
