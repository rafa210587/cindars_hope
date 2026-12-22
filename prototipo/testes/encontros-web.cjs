'use strict';
// O runner usa um perfil temporário. O relógio e a rede reais escolhem o encontro.
module.exports=async({load,viewport,evaluate:e,until,assert,errors,press,click,label})=>{
  await viewport(1280,800);await load();
  const seed=async()=>{
    assert.ok(await e(`(()=>{
      const s=Estado.novo(),v=s.village;
      Object.assign(s,{scene:'town',intro:-1,tutorial:false,hour:10});
      v.weather='Sol';
      for(v.treeSeed=0;v.treeSeed<100;v.treeSeed++)
        if(EncontrosMoradores.schedule(s,RotinasCidade)?.id==='sementes')break;
      Aldeia.advanceHours(s,1);
      if(!v.encounters?.sementes)return false;
      s.x=.2618;s.y=.509;
      return Estado.salvar(s);
    })()`));
    await load();await click('#start');
  };
  await seed();
  await until('!document.querySelector("#overheard").hidden',90);
  assert.match(await e('document.querySelector("#overheard").textContent'),/semente de cada tipo/);
  await until('document.querySelector("#overheard").textContent.includes("uma moeda")',120);
  await press('e','KeyE');
  await until('!!document.querySelector("#panelBody .resident-meeting")',70);
  assert.match(await e('document.querySelector(".resident-meeting").textContent'),/uma moeda/);
  await load();
  assert.equal(await e('EncontrosMoradores.bond(Estado.carregar(),"npc_sylveth","npc_pip")'),1);
  await e(`(()=>{const s=Estado.carregar();Aldeia.advanceHours(s,1);Estado.salvar(s)})()`);
  await load();await click('#start');await press('m','KeyM');await label('Moradores');
  await until('document.querySelector(".resident-meeting")?.textContent.includes("sementes mistas")');
  await e("Idioma.selecionar('en')");
  await until('document.querySelector(".resident-meeting")?.textContent.includes("mixed seeds")');
  assert.deepEqual(errors,[]);
  console.log('Encontro na banca, diálogo por proximidade, recarga e vestígio OK');
};
