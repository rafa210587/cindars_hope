'use strict';
const fs=require('node:fs');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors}){
  const base='prototipo/evidencia/pos-correcoes/';
  const raw=fs.readFileSync(base+'campanha-45-r12/partida-final.json','utf8');
  await evaluate('localStorage.setItem("cindars-hope.web.v1.teste",'+JSON.stringify(raw)+')');
  async function resume(){await click('#secondary');await label('Retomar a última cópia de teste');}
  async function travel(dest){
    if(await evaluate("!document.querySelector('#shade').hidden"))await click('#close');
    await press('m','KeyM');await label(dest);
  }
  const panel=id=>until("document.querySelector('#shade').dataset.panel==="+JSON.stringify(id)+"&&!document.querySelector('#shade').hidden",600);
  const receipt=()=>evaluate("Estado.carregar('teste').marks.samples.soul");
  await resume();await travel('Mineração');await panel('mine');await label('Examinar · Drenagem da alma');
  const observed=await receipt();assert.equal(observed.floor,85);assert.equal(observed.closed,false);
  await travel('Fazenda');await travel('Cindar’s Hope');await travel('Fonte de Anya');await panel('shrine');await label('Realizar ritual de contenção');
  const line=await evaluate("Array.from(document.querySelectorAll('#panelBody .info'),p=>p.textContent).find(line=>line.includes('Drenagem da alma · andar'))");
  assert.match(line,/andar 85 · contida/);await load();await resume();const restored=await receipt();
  assert.ok(restored.closed);assert.equal(restored.result,'contained');assert.deepEqual(errors,[]);
  fs.writeFileSync(base+'campanha-45-r13/vestigio-chromium.json',JSON.stringify({source:'Cópia pós-Proteger, andar 85, campanha R12',observed,line,restored},null,2)+'\n');
};
