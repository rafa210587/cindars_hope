'use strict';
const assert=require('node:assert/strict');
module.exports=async function({sleep,c,load,viewport,evaluate,press,click,label,until,capture,errors,walk}){
  await viewport(1280,800);
  await c('Page.addScriptToEvaluateOnNewDocument',{source:`
    let engine;Object.defineProperty(window,'Mundo',{get:()=>engine,set(value){
      engine=value;
      const mount=value.mount;
      value.mount=(cv,api)=>{
        const ctl=mount(cv,api);
        window.here=api.state;
        window.go=ctl.walkTo;
        window.panel=()=>document.querySelector('#shade').hidden?'':document.querySelector('#shade').dataset.panel;
        return ctl;
      };
    }});`});
  await load();
  await click('#start');
  await until("panel()==='intro'",25);
  await click('#close');await sleep(450);
  const status=async()=>console.log(await evaluate("[panel(),here().x,here().y,here().village.cabana,document.querySelector('#near').innerText]"),errors.slice(0,2));
  const visit=async(area,panel=area)=>{
    console.log('Rota',area,await evaluate('go('+JSON.stringify(area)+')'));
    await until("panel()==="+JSON.stringify(panel),240);
    await status();
  };
  await status();
  await capture('cabDia','png');
  await visit('shipping');
  await capture('cabCaixa','png');
  await label('Guardar ou retirar itens');assert.equal(await evaluate('panel()'),'chest');
  await click('#close');await label('Carta da fazenda · nova');await click('#close');await click('#close');
  await visit('bed');
  await click('#close');await sleep(350);await capture('cabInterior','png');
  await press('e','KeyE');await sleep(180);
  await label('Mobiliar a casa');await capture('cabEdit','png');await click('#close');await click('#close');
  await visit('buildings');await capture('cabObras','png');await click('#close');
  await visit('forest');
await label('Derrubar árvore');await click('#close');await sleep(150);
  await press('c','KeyC');await sleep(300);
  await label('Montar bancada no quintal');await click('#close');await sleep(200);
  await visit('workshop');await capture('cabBench','png');
  await label('Fabricar móveis');
  await evaluate("Array.from(document.querySelectorAll('#panelBody button')).find(b=>b.innerText.startsWith('Cadeira')).click()");
  await click('#close');await click('#close');
  await visit('bed');await label('Mobiliar a casa');await capture('cabEdit2','png');
  await evaluate("Array.from(document.querySelectorAll('#panelBody button')).find(b=>b.innerText.startsWith('Cadeira')).click()");
  await capture('cabEdit3','png');await label('Instalar · Cadeira');await click('#close');await click('#close');
  assert.equal(await evaluate("Estado.carregar('campanha').village.home.items[0].kind"),'chair');
  console.log('sentar',await evaluate("go('seat')"));
  await until("document.querySelector('#near').innerText.includes('Levantar')",45);
  await capture('cabSit','png');
  await walk('s',230);await status();
  await load();await click('#start');await sleep(650);await status();
  assert.equal(await evaluate("here().village.home.items[0].kind"),"chair");
  assert.equal(await evaluate("here().bag.item_material_wood"),1);
  assert.deepEqual(errors,[]);
}
