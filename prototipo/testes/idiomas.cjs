'use strict';
module.exports=async function({load,evaluate,click,label,until,assert,errors}){
  async function change(id,lang){
    // O idioma alterna a cada clique no botão.
    await evaluate('(()=>{const b=document.getElementById('+JSON.stringify(id)+');if(document.documentElement.lang!=='+JSON.stringify(lang)+')b.click();})()');
    await until('document.documentElement.lang==='+JSON.stringify(lang));
  }
  await load();
  await change('title-language','en');
  await load();
  assert.equal(await evaluate('document.getElementById("title-language").value'),'en');
  await until("document.getElementById('start').textContent.includes('Start campaign')");
  await click('#start');
  await until("document.querySelector('#shade[data-panel=intro]')?.textContent.includes('It all began with a letter')");
  await label('Skip intro','#panelBody button.arrival-skip');
  await until("document.getElementById('date').textContent==='Day 1 of Sowing'");
  await click('#settings');
  await label('Sound and display');
  await change('settings-language','pt-BR');
  assert.equal(await evaluate("document.getElementById('settings-language').querySelector('strong').textContent"),'Português');
  await until("document.getElementById('panelTitle').textContent==='Som e tela'");
  await until("document.getElementById('date').textContent==='Dia 1 de Semeio'");
  await load();
  await until("document.getElementById('start').textContent.includes('Continuar campanha')");
  assert.equal(await evaluate("document.getElementById('title-language').value"),'pt-BR');
  assert.deepEqual(errors,[]);
  console.log('Idioma no título e na pausa, introdução em inglês, HUD nos dois idiomas e persistência da campanha e da preferência OK.');
};
