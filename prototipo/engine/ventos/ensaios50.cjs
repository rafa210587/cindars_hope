'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
module.exports=async({jogo,pagina,until,tem,click,c,sleep,foto,evaluate,errors},modo)=>{
 await pagina(jogo);
 if(modo==='referencia53'){
   await until("document.querySelector('#start')?.offsetWidth>0");await click('#start');await until("!document.querySelector('#game').hidden");
   await click('#jump');await evaluate("Array.from(document.querySelectorAll('#panelBody button')).find(b=>b.textContent.startsWith('Explorar Cindar')).click()");
   await sleep(2200);
   const d=await evaluate(`(async()=>{
     const s=Estado.carregar('teste'),a=[];
     const img=new Image();img.src='data:image/png;base64,${fs.readFileSync(path.join(__dirname,'../../arte/personagem.png'),'base64')}';await img.decode();
     const cv=document.createElement('canvas');cv.width=cv.height=480;
     const g=cv.getContext('2d');g.imageSmoothingEnabled=false;
     for(const [j,dir] of ['down','downleft','right','up','upleft'].entries())for(let i=0;i<5;i++){
       const status=HeroiEquipado.draw(g,img,48+i*96,92+j*96,66,s.adv,{world:true,rural:true,dir,time:0,walking:i>0,distance:17.5*(i-1)});
       if(!status)throw Error('pose de '+dir);
     }
     for(let y=0;y<100;y++)a.push(Array.from({length:150},(_,x)=>Mundo.collision('town',x/150,y/100)?'.':'#').join(''));
     return {a,x:s.x,y:s.y,folha:cv.toDataURL('image/png')};
   })()`);
   fs.writeFileSync(path.join(__dirname,'materiais51','player.png'),Buffer.from(d.folha.split(',')[1],'base64'));delete d.folha;
   fs.writeFileSync(path.join(__dirname,'evidencia','53-cidade.json'),JSON.stringify(d));console.log(d.x,d.y);return;
 }
 if(modo==='solo53'){
   await until("document.querySelector('#start')?.offsetWidth>0");await click('#start');await until("!document.querySelector('#game').hidden");
   await click('#jump');await evaluate("Array.from(document.querySelectorAll('#panelBody button')).find(b=>b.textContent.startsWith('Explorar Fazenda')).click()");
   await sleep(2100);
   const d=await evaluate(`(()=>{
     const s=Estado.carregar('teste'),a=[];
     const cena='farm:live::'+FazendaVisual.layoutFor(s);
     for(let y=0;y<80;y++)a.push(Array.from({length:120},(_,x)=>Mundo.collision(cena,x/120,y/80)?'.':'#').join(''));
     return {a,cena,x:s.x,y:s.y};
   })()`);
   fs.writeFileSync(path.join(__dirname,'evidencia','53-solo.json'),JSON.stringify(d));console.log(d.cena,d.x,d.y);return;
 }
 if(modo==='pintar52'){
   await click('[data-aba=caverna]');
   const [x,y]=await evaluate(`(()=>{
     const d=document.querySelector('#andar50');d.value='101';d.dispatchEvent(new Event('change'));
     if(!d.selectedOptions[0].textContent.includes('3 guardiões'))throw Error(d.selectedOptions[0].textContent);
     const cv=document.querySelector('#planta-caverna52');cv.closest('details').open=true;
     document.querySelector('#pincel52').value='selado';
     cv.scrollIntoView({block:'center'});
     const r=cv.getBoundingClientRect(),linhas=document.querySelector('#grade52').value.split('\\n');
     const i=linhas.join('').indexOf('.',96*31+45);
     if(i<0||document.elementFromPoint(r.left+(i%96+.5)*r.width/96,r.top+(Math.floor(i/96)+.5)*r.height/64)!==cv)throw Error('Pincel fora da área visível '+JSON.stringify(r));
     return [r.left+(i%96+.5)*r.width/96,r.top+(Math.floor(i/96)+.5)*r.height/64];
   })()`);
   for(const type of ['mousePressed','mouseReleased'])await c('Input.dispatchMouseEvent',{type,button:'left',buttons:type==='mousePressed'?1:0,x,y});
   await until("document.querySelector('#encontros52').value.split('\\n').filter(s=>/^(chefe|selado)/.test(s)).length===4");
   await click('#aplicar-andar52');
   await until("document.querySelector('#andar50').selectedOptions[0].textContent.includes('4 guardiões')");
   await evaluate("document.querySelector('#planta-caverna52').closest('details').open=true;document.querySelector('#planta-caverna52').scrollIntoView({block:'center'})");
   await foto('52-pincel');assert.deepEqual(errors,[]);
   return console.log('PASS quarto guardião acrescentado com o pincel');
 }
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
 if(modo==='original50'||modo==='original53'){
   await until("document.querySelector('#start')?.offsetWidth>0");await click('#start');await until("!document.querySelector('#game').hidden");
   for(const [id,nome] of [['farm','Fazenda'],['town','Cindar'],['cave','Caverna']]){
     await click('#jump');
     await evaluate("Array.from(document.querySelectorAll('#panelBody button')).find(b=>b.textContent.startsWith('Explorar "+nome+"')).click()");
     await until('Estado.carregar("teste")?.scene==='+JSON.stringify(id));
     await sleep(1800);await foto((modo==='original53'?'53':'50')+'-original-'+id);
     const estado=await evaluate('localStorage.getItem("cindars-hope.web.v1.teste")');
     if(estado)fs.writeFileSync(path.join(__dirname,'evidencia',(modo==='original53'?'53':'51')+'-partida-'+id+'.json'),estado);
   }
   console.log('PASS capturas da referência');return;
 }
 if(['torneio52','finais50','migrar51','mina52','mina53'].includes(modo)){
   const bytes=fs.readFileSync(modo==='torneio52'?path.join(path.dirname(jogo),'torneio.json'):modo!=='finais50'?path.join(__dirname,'evidencia',modo==='mina52'?'51-partida-cave.json':modo==='mina53'?'53-partida-cave.json':'53-partida-town.json'):path.join(path.dirname(jogo),'escolha.json'),'base64');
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
     if(modo==='mina52'||modo==='mina53'){
       const id=modo.slice(-2),n=Object.values(JSON.parse(Buffer.from(bytes,'base64')).adv.visited)[0].nodes.length;assert.equal(n,id==='52'?6:7);
       await until(tem('[data-tipo=importar]'));await click('#opcoes button:last-child');
       const dados=(n,r)=>"document.querySelector('#profundezas50')?.innerText.includes('96 × 64 · "+n+" criaturas · "+r+" jazidas')";
       await until(dados(54,n));await sleep(900);await foto(id+'-importada');
       await click('#minerar50');await click('#atacar50');await until(dados(53,n-1));
       await click('#descer50');await click('#subir50');await until(dados(53,n-1));
       await sleep(1400);await c('Page.reload');await until('document.querySelector("#continuar")?.hidden===false');await click('#continuar');
       await until(dados(53,n-1));await foto(id+'-retorno');
       return console.log('PASS visita, descida, retorno e reload preservam 53 criaturas e '+(n-1)+' jazidas');
     }
     if(modo==='migrar51'){
       await until(tem('[data-tipo=importar]'));await foto('51-migracao');
       await click('#opcoes button:last-child');
       await until("document.querySelector('#aviso').textContent.includes('Dados transferidos')");
       await sleep(1200);await c('Page.reload');await until('document.querySelector("#continuar")?.hidden===false');await click('#continuar');
       await until("document.querySelector('#ui30').innerText.includes('Cindar')");await sleep(1400);await foto('53-cidade');
       return console.log('PASS migração e retomada');
     }
     await until("document.querySelector('#aviso').textContent.includes('Viagem recuperada')&&document.querySelector('#fundo').hidden");
     if(modo==='torneio52'){
       await evaluate("document.querySelector('#destinos50').value='npc_alaric';document.querySelector('#destinos50').dispatchEvent(new Event('change'))");
       await click('[data-acao=profundezas50]');await until(tem('#duelo50'));
       for(let j=0;j<100&&await evaluate("!!document.querySelector('#duelo50')");j++)await click('#duelo50');
       await until("document.querySelector('#profundezas50').innerText.includes('Torneio vencido!')");
       await foto('52-torneio');assert.deepEqual(errors,[]);
       return console.log('PASS três duelos no festival');
     }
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
   await until("document.querySelector('#profundezas50').innerText.includes('Caverna de Pedra · 2')&&document.querySelector('#profundezas50').innerText.includes('55 criaturas · 6 jazidas')");
   await click('#subir50');await click('#sair50');await retorno();await ir('entrada');await acao('profundezas50');await click('#sair50');
   await viajar('superficie','south');await viajar('volta','farm');
 }else{
   await foto('50-fazenda');
   await click('#aguardar53');await until("document.querySelector('#aguardar53').innerText.includes('09h')");
   await foto('53-hora');
   for(const i of [1,2,3]){await botao(i);await sleep(120);await foto('50-hud-'+i);if(i===2&&await evaluate(tem('#fechar-mochila53')))await click('#fechar-mochila53');else await botao(0)}
   await ir('cabana');await click('#entrar30');await click('[data-movel=C]');await until("document.body.innerText.includes('Dia 2 em Dornécia')");await foto('50-interior');await click('#sair-casa');await until('!'+tem('#sair-casa'));
   await ir('canteiro');await acao('rpg50');for(const k of ['plantar','regar','dormir','regar','dormir','colher'])await click('#rpg50-'+k);
   await until("document.body.innerText.includes('Colheita · 3 Trigo')");await foto('50-cultivo');await click('#rpg50-aprender');await click('#rpg50-lutar');await click('#rpg50-conjurar');await until(tem('#rpg50-lutar'));await click('#rpg50-fechar');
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
