'use strict';
// Perfil temporário do runner. Começa no templo com as cinco velas preparadas.
module.exports=async({load,viewport,evaluate:e,until,assert,errors,c,press})=>{
  const turn=process.argv.includes('--virada');
  await viewport(1280,800);await load();
  assert.ok(await e(`(()=>{
    const s=Estado.novo();s.hour=11;s.intro=-1;s.scene='town';s.adv.chapter=5;
    const v=s.village;v.friend.npc_corvus=150;v.quests.mq_act1_00.done=true;
    Aldeia.act(s,'v:enter:House_Temple');v.chosen='npc_corvus';
    if(${turn}){
      s.day=v.lastDay=32;s.adv.fragments.push('water');
      v.quests.mq_act1_05_fragmento_da_agua={done:false,spoken:true};
    }
    Aldeia.act(s,'v:residents:request:sq_corvus_1');s.bag.item_material_wood=5;
    for(let n=0;n<5;n++)Aldeia.act(s,'v:workshop:request:sq_corvus_1');
    return Estado.salvar(s);
  })()`));
  await load();
  async function hit(name){
    const find=name==='#start'?'document.querySelector("#start")':
      `[...document.querySelectorAll("#panelBody button:not(:disabled)")].find(b=>b.firstChild?.textContent.trim()===${JSON.stringify(name)})`;
    await until('!!('+find+')',60);
    if(await e('!!('+find+').closest(".talk-options[hidden]")'))await hit('Ações');
    const pos=await e(`(()=>{const b=${find};b.scrollIntoView({block:'center'});const r=b.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
    for(const type of ['mousePressed','mouseReleased'])await c('Input.dispatchMouseEvent',{type,...pos,button:'left',clickCount:1});
  }
  await hit('#start');await press('m','KeyM');await hit('Padre Corvus');
  await until('document.querySelector(".talk-face:not(.talk-sprite)")?.naturalWidth>0',120);
  assert.ok(await e(`Retratos.includes('corvus_neutral.png')&&
    new Set(['neutral','happiness','disdain','love','hatred'].map(m=>RetratosFeicoes.rosto('npc_corvus',m))).size===5`));
  if(turn){
    const line='document.querySelector(".talk-line")';
    await until(line+'?.textContent.includes("Você trouxe a Água")');
    for(const [w,h] of [[390,844],[1280,800]]){
      await viewport(w,h);
      await until(line+'.clientWidth>0 && '+line+'.scrollWidth<='+line+'.clientWidth+1');
    }
    await hit('E o seu pedido?');
    await until('Estado.carregar().village.smallTalk?.npc_corvus?.seen?.turn===32');
    await until('!'+line+'?.textContent.includes("Você trouxe a Água")');
    await hit('Deixar a vela deitada');
    await until("Estado.carregar().village.chainLog.sq_corvus_1.choice==='esperar'");
    assert.deepEqual(errors,[]);console.log('Corvus · Água, largura da fala e escolha pessoal');return;
  }
  if(process.env.PROTO_PREVIA_CORVUS){
    for(const [w,h] of [[390,844],[1280,800]]){
      await viewport(w,h);
      await until('document.querySelector(".talk-face")?.getBoundingClientRect().height>0');
      require('node:fs').writeFileSync('Library/retrato-corvus-'+w+'.png',Buffer.from((await c('Page.captureScreenshot',{format:'png'})).data,'base64'));
    }
  }
  for(const name of ['Deixar a vela deitada','Pedido pessoal 2/3 · Padre Corvus','Perguntar como era a voz de Dário','Pedido pessoal 3/3 · Padre Corvus'])await hit(name);
  await press('Escape','Escape');await press('m','KeyM');await hit('Interior');
  await hit('Investigar · Fragmento da litania');
  await press('Escape','Escape');await press('m','KeyM');await hit('Padre Corvus');
  await hit('Levar uma cópia da sua linha a Mara');
  await until('Estado.carregar().village.flags.corvus_copia_mara');
  await load();
  assert.deepEqual(await e(`[1,2,3].map(i=>Estado.carregar().village.chainLog['sq_corvus_'+i].choice)`),['esperar','lembrar','copiar']);
  assert.deepEqual(errors,[]);console.log('Corvus · três escolhas preservadas após recarga');
};
