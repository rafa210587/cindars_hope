'use strict';
module.exports=async function({c,evaluate,click,label,press,until,assert,errors}){
  const url=await evaluate('location.href');
  const {targetId}=await c('Target.createTarget',{url:'about:blank'});
  const {sessionId}=await c('Target.attachToTarget',{targetId,flatten:true});
  async function other(expression){
    const r=await c('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true},sessionId);
    if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
    return r.result.value;
  }
  try{
    await c('Page.navigate',{url},sessionId);
    for(let i=0;i<100&&!await other("!!globalThis.Estado");i++)await new Promise(resolve=>setTimeout(resolve,50));
    const write=gold=>other(`(()=>{const s=Estado.carregar()||Estado.novo();s.gold=${gold};s.hour=9.99999999999;s.tutorial=false;s.intro=-1;return Estado.salvar(s);})()`);
    assert.ok(await write(235));
    await click('#start');
    assert.equal(await evaluate("Estado.carregar().gold"),235,'Tela inicial sobrescreveu a campanha criada na outra aba');
    assert.equal(await evaluate("document.querySelector('#gold').textContent"),'235');
    assert.equal(await evaluate("document.querySelector('#time').textContent"),'10h00');
    assert.ok(await write(310));
    await click('#settings');
    await evaluate("[...document.querySelectorAll('#panelBody button')].find(b=>b.textContent.startsWith('Salvar agora')).click()");
    assert.equal(await evaluate("Estado.carregar().gold"),310);
    await evaluate("[...document.querySelectorAll('#panelBody button')].find(b=>b.textContent.startsWith('Carregar o save mais recente')).click()");
    assert.equal(await evaluate("document.querySelector('#gold').textContent"),'310');
    await evaluate("window.restoreWrite=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new DOMException('Teste de quota','QuotaExceededError')}");
    await press('m','KeyM');await label('Cindar’s Hope');
    assert.equal(await evaluate("document.querySelector('#saveWarning').hidden"),false);
    await click('#brand');await evaluate("Storage.prototype.setItem=window.restoreWrite");await click('#start');
    assert.equal(await evaluate("Estado.carregar().scene"),'town','Retomar após indisponibilidade descartou a viagem em memória');
    await click('#journal');
    await other("Estado.salvarExtra('notas',[{scene:'Fazenda',msg:'Nota da outra aba'}])");
    await evaluate("document.querySelector('#panelBody textarea').value='Nota da cidade'");
    await label('Guardar anotação');
    await until("document.querySelector('#toast').textContent==='Anotação guardada'");
    assert.deepEqual(await evaluate("Estado.lerExtra('notas',[]).map(n=>n.msg)"),['Nota da cidade','Nota da outra aba']);
    await other("document.querySelector('#start').click();document.querySelector('#journal').click()");
    function addNote(msg){return `(()=>{document.querySelector('#panelBody textarea').value=${JSON.stringify(msg)};return [...document.querySelectorAll('#panelBody button')].find(b=>b.textContent.startsWith('Guardar anotação')).onclick();})()`;}
    await Promise.all([other(addNote('Chuva no campo')),evaluate(addNote('Preços na feira'))]);
    assert.deepEqual(await evaluate("Estado.lerExtra('notas',[]).map(n=>n.msg).sort()"),['Chuva no campo','Nota da cidade','Nota da outra aba','Preços na feira']);
    await evaluate("Storage.prototype.setItem=function(){throw new DOMException('Teste de quota','QuotaExceededError')}");
    await evaluate(addNote('Anotação sem espaço'));
    assert.equal(await evaluate("Estado.lerExtra('notas',[]).length"),4);
    await evaluate("Storage.prototype.setItem=window.restoreWrite");
    await evaluate(addNote('Armazenamento recuperado'));
    assert.equal(await evaluate("Estado.lerExtra('notas',[]).length"),6);
    await other("navigator.locks.request('cindars-hope.web.notas',()=>new Promise(resolve=>{window.soltarDiario=resolve}));true");
    for(let i=0;i<100&&!await other("!!window.soltarDiario");i++)await new Promise(resolve=>setTimeout(resolve,20));
    await evaluate("window.gravacaoDiario="+addNote('Nota na fila')+";true");
    await evaluate("document.querySelector('#panelBody textarea').value='Próximo rascunho'");
    await other("window.soltarDiario()");
    await evaluate("window.gravacaoDiario");
    assert.equal(await evaluate("document.querySelector('#panelBody textarea').value"),'Próximo rascunho');
    await c('Page.enable',{},sessionId);
    await c('Page.addScriptToEvaluateOnNewDocument',{source:"window.restoreRead=Storage.prototype.getItem;Storage.prototype.getItem=function(){throw new DOMException('permissão negada','SecurityError')}"},sessionId);
    await c('Page.reload',{ignoreCache:true},sessionId);
    for(let i=0;i<100&&!await other("!!window.restoreRead&&!!globalThis.Estado");i++)await new Promise(resolve=>setTimeout(resolve,50));
    assert.ok(await other("!!window.restoreRead&&!!globalThis.Estado"),'A simulação de permissão precisa estar ativa antes de iniciar a campanha');
    await other("document.querySelector('#start').click()");
    assert.equal(await other("document.querySelector('#gold').textContent"),'100');
    await other("Storage.prototype.getItem=window.restoreRead;document.querySelector('#brand').click();document.querySelector('#start').click()");
    assert.equal(await other("document.querySelector('#gold').textContent"),'310','Recuperar acesso de leitura não pode substituir a campanha preexistente');
    assert.deepEqual(errors,[]);console.log('PASS · duas abas: campanha, saldo, viagem após quota, notas e rascunho preservados.');
  }finally{await c('Target.closeTarget',{targetId});}
};
