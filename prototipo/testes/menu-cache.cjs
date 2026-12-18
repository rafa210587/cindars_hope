'use strict';
module.exports=async({load,viewport,evaluate:e,until,c,assert,errors})=>{
  await viewport(1366,768);
  // Simula o contrato do módulo anterior apenas na URL antiga do cache.
  await c('Page.addScriptToEvaluateOnNewDocument',{source:`
    Object.defineProperty(window,'Estado',{configurable:true,set(api){
      if(sessionStorage.getItem('simulate-old')||!document.currentScript.src.includes('campanhas=5')){
        sessionStorage.removeItem('simulate-old');
        delete api.campanhas;delete api.reiniciar;
      }
      Object.defineProperty(window,'Estado',{configurable:true,value:api});
    }});
  `});
  await load();
  async function click(selector){
    const p=await e('(()=>{const b=document.querySelector('+JSON.stringify(selector)+').getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2}})()');
    for(const type of ['mousePressed','mouseReleased'])await c('Input.dispatchMouseEvent',{type,...p,button:'left',clickCount:1});
  }
  await e('sessionStorage.setItem("simulate-old","yes")');
  await load();
  await until('!document.getElementById("boot-error").hidden');
  await click('#boot-error button');
  await until('document.documentElement.dataset.jogoPronto==="1"');
  await click('#secondary');
  console.log('Menu após clique real',await e('({painel:document.querySelector("#shade").dataset.panel,espacos:document.querySelectorAll("#save-slots button").length,carregado:!!document.querySelector("#start").onclick})'),errors);
  assert.deepEqual(errors,[]);
  await until('!document.querySelector("#shade").hidden');
  await click('#close');
  await click('#save-slots button:nth-of-type(3)');
  assert.equal(await e('document.querySelector("#save-slots [aria-pressed=true]").textContent'),'3');
  await click('#start');await until('!document.querySelector("#game").hidden');
  assert.deepEqual(errors,[]);
};
