'use strict';
const fs=require('node:fs');
module.exports=async function({load,evaluate,click,label,press,until,capture,assert,errors}){
  const result={origin:'Fixture da Matriarca na vitrine, slot teste. Após a coleta na caverna, a cópia foi posicionada na entrada da oficina.',steps:[]};
  const state=()=>evaluate("Estado.carregar('teste')");
  async function resume(){await click('#secondary');await label('Retomar a última cópia de teste');}
  async function map(target){if(await evaluate('!document.querySelector("#shade").hidden'))await click('#close');await press('m','KeyM');await label(target);}
  const button=name=>until('!document.querySelector("#shade").hidden&&[...document.querySelectorAll("#panelBody button")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(name)+')',600);
  await evaluate(`(()=>{const s=Estado.novo();Aventura.preview(s,'enemies','enemy_ashwing_matriarch');const p=Aldeia.ashwingNest(s);s.intro=-1;s.tutorial=false;s.x=p.x;s.y=p.y+18/2048;return Estado.salvar(s,'teste')})()`);
  await resume();await map('Ninho da Matriarca Ashwing');await button('Recolher ovo frio');await capture('pos-correcoes/ninho-ashwing');
  await label('Recolher ovo frio');assert.ok((await state()).village.flags.coldEgg);result.steps.push('Ovo retirado por clique no ninho do andar 50.');
  await load();await evaluate(`(()=>{const s=Estado.carregar('teste');s.scene='interior';s.house='House_Workshop';s.x=.5;s.y=.832;return Estado.salvar(s,'teste')})()`);
  await resume();await map('Incubadora de Nimble');await button('Incubar o ovo na oficina de Nimble');await capture('pos-correcoes/incubadora-nimble');
  await label('Incubar o ovo na oficina de Nimble');const started=await state();assert.equal(started.village.eggDay,started.day);assert.equal(started.village.flags.coldEgg,false);
  result.steps.push('Caminhada até a bancada, ovo colocado e dia '+started.day+' registrado.');
  await load();await resume();const restored=await state();assert.equal(restored.village.eggDay,started.day);assert.equal(restored.village.flags.coldEgg,false);
  result.steps.push('Reabertura preservou a incubação.');assert.deepEqual(errors,[]);
  fs.writeFileSync('prototipo/evidencia/pos-correcoes/incubadora-nimble.json',JSON.stringify(result,null,2));
};
