'use strict';
const assert=require('node:assert/strict');
module.exports=async({pagina,jogo,click,foto,evaluate,errors,tem,until,sleep,c},modo)=>{
 const mobile=modo==='mobile30',casa=modo!=='jogar-campo';
 if(mobile){
   await c('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
   await c('Emulation.setTouchEmulationEnabled',{enabled:true});
 }
 await pagina(jogo);await until('!document.querySelector("#novo").disabled');await click('#novo');await click('#fechar');
 await sleep(480);await foto('30-'+modo);
 const tela=t=>until('document.body.innerText.includes('+JSON.stringify(t)+')');
 async function ir(i,id){
   const b="document.querySelectorAll('button.componente30')["+i+"]";
   if(mobile){
     const ponto=await evaluate('(()=>{const r='+b+'.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()');
     await c('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[ponto]});
     await c('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   }else await evaluate(b+'.click()');
   await until("!document.querySelector('#fundo').hidden&&document.querySelector('#janela').dataset."+ (id?"objeto==='"+id+"'":"tipo==='diario'"));
 }
 async function agir(i,t){
   const q='[data-acao="!b'+i+'"]';await until(tem(q));await click(q);if(t)await tela(t);
 }
 const fechar=()=>click('#fechar');
 if(!casa){await ir(3,'altar');await agir(8,'Colha o canteiro');await fechar()}
 await ir(casa?1:0,casa?'canteiro':'horta');
 await agir(1,'Sementes plantadas');await agir(2,'estará pronta');await agir(3,'Amanheceu');await agir(4,'Colheita guardada');
 await fechar();
 if(casa){
   await ir(0,'cabana');await click('#entrar30');await until(tem('#sair-casa'));
   await click('[data-movel=F]');await tela('Pão na chapa');await foto('30-interior-'+modo);
   await click('[data-movel=C]');await tela('Você acordou');await click('#sair-casa');await until('!'+tem('#sair-casa'));
   await ir(2,'brumdar');await agir(5);await fechar();await ir(3,'pier');await agir(6);await fechar();
 }else{
   await ir(2,'rocha');await click('#jogar-pista30');await click('#lancar30');await tela('Geodo aberto');await fechar();
   await ir(1,'fera');await agir(5);await agir(5,'Vitória!');await fechar();
 }
 await sleep(600);await c('Page.reload');await until('!document.querySelector("#continuar")?.hidden&&!!document.querySelector("#continuar")');
 await click('#continuar');await sleep(300);await ir(4);await tela('Colheita 1');await foto('30-bolsa-'+modo);await fechar();
 if(!casa){await ir(3,'altar');await agir(8);await until(tem('[data-tipo=fim]'));await foto('30-fim-campo')}
 assert.deepEqual(errors,[]);console.log('PASS',modo);
};
