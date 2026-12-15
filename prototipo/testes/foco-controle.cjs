'use strict';
// Executa no Chromium com o isolamento file:// padrão. A leitura do controle físico é exercitada pelo teste de campanha.
module.exports=async function({evaluate,viewport,assert,until,errors}){
  await viewport(1280,800);
  await evaluate(`(()=>{
    const by=id=>document.getElementById(id);
    window.padFrameEvents=[];
    addEventListener('message',ev=>{
      if(ev.source===by('grimorio')?.contentWindow&&ev.data?.focoPainel)padFrameEvents.push(ev.data.focoPainel);
    });
    window.testFocus=FocoControle.criar({
      playing:()=>!by('game').hidden,
      area:()=>by('shade').hidden?'':by('shade').dataset.panel,
      back:()=>by('close').click(),
      open:()=>by('settings').click()
    });
    testFocus.atualizar();
  })()`);
  const key=cmd=>evaluate('testFocus.acao('+JSON.stringify(cmd)+')');
  const focus=selector=>evaluate('document.activeElement.matches('+JSON.stringify(selector)+')');
  const modal=id=>until('!document.getElementById("shade").hidden && document.getElementById("shade").dataset.panel==='+JSON.stringify(id));
  assert.ok(await focus('#start'));
  await key('rb');assert.ok(await focus('#title-language'));
  await key('a');assert.ok(await focus('dialog button[aria-selected=true]'));
  await key('down');await key('b');
  assert.equal(await evaluate('document.getElementById("title-language").value'),'pt-BR');
  await key('lb');await key('a');await modal('intro');
  for(let i=0;i<4;i++){assert.ok(await focus('#panelBody button:first-of-type'));await key('a');}
  assert.equal(await evaluate('testFocus.ativo()'),false);
  assert.equal(await key('a'),false);
  await evaluate('testFocus.abrir()');
  assert.ok(await focus('#tools button:first-child'));
  await key('a');await modal('inventory');
  assert.ok(await focus('#panelBody button'));
  await key('b');assert.equal(await evaluate('testFocus.ativo()'),false);
  await viewport(580,370);
  await evaluate('testFocus.abrir()');
  assert.ok(await focus('#tools button:first-child'));
  await key('start');await modal('menu');
  await evaluate(`(()=>{
    const pad=document.createElement('div');
    pad.innerHTML='<select id="choose-pad"><option value="a">Um</option><option value="b">Dois</option></select><input id="number-pad" type="number" min="1" max="3" value="2"><input id="text-pad" type="search">';
    document.getElementById('panelBody').prepend(pad);
    window.padChanges=0;
    pad.addEventListener('change',()=>window.padChanges++);
    testFocus.limpar();document.getElementById('choose-pad').focus();testFocus.atualizar();
  })()`);
  await key('a');await key('down');assert.equal(await evaluate('padChanges'),0);
  await key('a');assert.equal(await evaluate('padChanges'),1);
  assert.equal(await evaluate('document.getElementById("choose-pad").value'),'b');
  await key('rb');await key('right');await key('right');
  assert.equal(await evaluate('document.getElementById("number-pad").value'),'3');
  await key('rb');await key('a');await key('a');await key('lb');await key('lb');await key('a');
  assert.equal(await evaluate('document.getElementById("text-pad").value'),'a');
  await key('b');await evaluate('testFocus.abrir()');
  await key('rb');await key('rb');await key('a');await modal('skills');
  await until('document.querySelector("#grimorio")?.style.height.endsWith("px") && !document.querySelector("#grimorio").style.height.includes("clamp")');
  assert.ok(await focus('#grimorio'));
  await key('a');await until('padFrameEvents.includes("pos")');
  await key('rb');await until('padFrameEvents.filter(x=>x==="pos").length>=2');
  await key('a');await until('padFrameEvents.filter(x=>x==="pos").length>=3');
  await key('b');await until('padFrameEvents.includes("voltar")');
  assert.ok(await focus('#grimorio'));
  // Exercitar a ponte do painel de treino com o iframe real sem exigir recrutamento.
  await evaluate(`(()=>{
    const frame=document.getElementById('grimorio');
    padFrameEvents.length=0;
    window.trainingReady=false;
    addEventListener('message',ev=>{
      if(ev.source===frame.contentWindow&&ev.data?.trainingHeight)trainingReady=true;
    });
    frame.src='companheiros.html?npc=npc_alaric';
  })()`);
  await until('trainingReady');
  await key('a');await until('padFrameEvents.includes("pos")');
  for(let i=0;i<3;i++)await key('rb');
  await until('padFrameEvents.filter(x=>x==="pos").length>=4');
  await key('a');await until('padFrameEvents.filter(x=>x==="pos").length>=5');
  await key('b');await key('b');await until('padFrameEvents.includes("voltar")');
  await key('b');assert.equal(await evaluate('testFocus.ativo()'),false);
  await evaluate('testFocus.abrir();testFocus.limpar()');
  assert.equal(await evaluate('testFocus.ativo()'),false);
  assert.deepEqual(errors,[]);
  console.log('PASS · título, introdução, mochila, menu, seleção, quantidade, texto, grimório e treino em iframe');
};
