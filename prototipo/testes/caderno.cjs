'use strict';
module.exports=async function({load,viewport,evaluate,click,press,capture,until,assert,errors}){
  await viewport(390,800);await load();
  await evaluate("(()=>{const s=Estado.novo();s.intro=-1;s.tutorial=false;s.level=4;s.bag.item_material_wood=12;Mochila.sync(s,true);Estado.salvar(s,'campanha')})()");
  await load();await click('#start');await press('i','KeyI');
  for(const area of ['inventory','character','skills']){
    await click('[data-folio='+area+']');
    await until("document.querySelector('.folio-tabs [aria-current=page]').dataset.folio==='"+area+"'");
    assert.ok(await evaluate("panelBody.scrollWidth<=panelBody.clientWidth+1"));
    await capture('caderno-'+area);
    if(area==='character'){
      await click('.folio-invest');
      await until("document.activeElement.classList.contains('char-attr-plus')");
      await capture('caderno-nivel');
      await click('.char-attr-plus:enabled');await until("document.querySelector('.char-attributes').dataset.points==='2'");
    }
  }
  await viewport(1280,800);await click('[data-folio=inventory]');await click('.pack [data-slot]');
  assert.ok(await evaluate("document.querySelector('.bag-detail').getBoundingClientRect().left>=document.querySelector('.bag-slots').getBoundingClientRect().right"));
  assert.deepEqual(errors,[]);console.log('PASS · mochila em duas colunas, três abas no celular e distribuição de atributo');
};
