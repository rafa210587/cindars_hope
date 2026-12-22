'use strict';
module.exports=async({load,viewport,evaluate:e,until,assert,errors,click,label})=>{
  await viewport(390,844);
  await load();
  await e("(()=>{const s=Estado.novo();s.day=12;Estado.salvar(s);s.day=7;Estado.salvar(s,'teste')})()");
  const reload=async()=>{await load();await until('document.querySelectorAll("#save-slots button").length===5');};
  const choose=i=>click('#save-slots button:nth-of-type('+i+')');
  await reload();
  assert.ok(await e('document.querySelector("#save-summary").textContent.includes("12")'));
  assert.ok(await e('document.querySelector("#save-slots").getBoundingClientRect().right<=innerWidth'));
  const menuFits=()=>e('document.querySelector(".title-actions").getBoundingClientRect().bottom<=innerHeight');
  assert.ok(await menuFits());
  for(let i=2;i<=5;i++){
    await choose(i);
    assert.ok(await e('document.querySelector("#new-title").hidden'));
    if(i===2){
      await e(`(()=>{
        const reset=Estado.reiniciar,write=Storage.prototype.setItem;
        Estado.reiniciar=(...args)=>{
          Estado.reiniciar=reset;
          return Object.assign(reset(...args),{day:4,intro:-1});
        };
        Storage.prototype.setItem=function(k,v){
          if(k==='cindars-hope.web.v1.campanha2')throw new DOMException('quota','QuotaExceededError');
          write.call(this,k,v);
        };
        window.restoreStorage=()=>{Storage.prototype.setItem=write};
      })()`);
      await click('#start');await click('#settings');await label('Nova campanha');
      await label('Cancelar');
      assert.ok(await e('document.querySelector(".pause-status").textContent.includes("Dia 4")'));
      assert.equal(await e('Estado.carregar("campanha2")'),null);
      await label('Nova campanha');await e('restoreStorage()');
      await label('Começar do primeiro dia');
      assert.equal(await e('Estado.carregar("campanha2").day'),1);
    }else await click('#start');
    await until('!!document.querySelector(".arrival-next")');
    await click('.arrival-next');await reload();
    assert.equal(await e('document.querySelector("#save-slots [aria-pressed=true]").textContent'),String(i));
  }
  await viewport(1280,720);
  assert.ok(await menuFits());
  await click('#start');
  await until('document.querySelector(".arrival-scene.current")?.dataset.scene==="2"');
  await reload();
  await choose(2);await click('#new-title');await label('Cancelar');
  assert.equal(await e('Estado.carregar("campanha2").intro'),1);
  await click('#new-title');await label('Começar do primeiro dia');
  await until('!!document.querySelector(".arrival-next")');
  assert.deepEqual(await e('Estado.campanhas.map(id=>Estado.carregar(id).intro)'),[0,0,1,1,1]);
  assert.equal(await e('Estado.carregar().day'),12);
  assert.equal(await e('Estado.carregar("teste").day'),7);
  assert.deepEqual(errors,[]);
  console.log('Cinco campanhas OK');
};
