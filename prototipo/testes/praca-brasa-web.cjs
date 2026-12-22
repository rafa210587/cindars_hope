'use strict';
module.exports=async({c,load,viewport,evaluate:e,click,until,sleep,assert,errors,press})=>{
  await viewport(980,660);
  await c('Page.addScriptToEvaluateOnNewDocument',{source:`
    let engine;
    Object.defineProperty(window,'Mundo',{get:()=>engine,set(value){
      engine=value;const mount=value.mount;
      value.mount=(cv,api)=>{window.partida=api.state;return mount(cv,api)};
    }});`});
  await load();await click('#start');await until('!!window.partida && !!partida()');
  await sleep(500);await press('Escape','Escape');await until('shade.hidden');
  for(const [name,day,wet,meeting] of [['semeio',24,false],['brasa',30,false,'aba_chapeu'],['agua',30,true,'junta_fonte'],['costas',31,true]]){
    await e("partida().scene='farm'");await sleep(350);
    await e(`(()=>{
      const s=partida(),v=s.village;
      Object.assign(s,{scene:'town',x:780/1536,y:${name==='costas'?389:486}/1024,intro:-1,tutorial:false,day:${day},hour:12});
      Object.assign(v,{lastDay:s.day,weather:'Sol',visitor:null,encounters:{},witnessed:{},treeSeed:${wet?2:1}});
      s.adv.fragments=${wet?'["water"]':'[]'};
      if(${!!meeting}){
        s.hour=${wet?16.5:11.5};
        Aldeia.advanceHours(s,.5);
      }
      return true;
    })()`);
    await sleep(1400);
    if(meeting){
      assert.equal(await e('EncontrosMoradores.active(partida())?.id'),meeting);
      await until('partida().village.witnessed.'+meeting+'===partida().day');
      assert.ok(await e('Estado.carregar().village.witnessed.'+meeting+'===partida().day'));
    }
    assert.ok(await e('!Estado.inventarioInvalido(partida())'));
    assert.ok(await e("Mundo.collision('town',partida().x,partida().y)"));
    require('node:fs').writeFileSync('Library/praca-'+name+'.png',Buffer.from((await c('Page.captureScreenshot',{format:'png'})).data,'base64'));
  }
  if(process.argv.includes('--caminhada')){
    await e("partida().scene='farm'");await sleep(400);
    await e(`(()=>{
      const s=partida(),v=s.village;
      Object.assign(s,{day:32,hour:10+50/60,scene:'town',x:780/1536,y:486/1024});
      Object.assign(v,{lastDay:32,weather:'Sol',visitor:null});
      for(let i=0;i<100;i++){
        v.treeSeed=i;
        if(EncontrosMoradores.schedule(s,RotinasCidade)?.id==='aba_chapeu')return true;
      }
      throw Error('Agenda da praça indisponível');
    })()`);
    await until('partida().village.witnessed.aba_chapeu===32 || partida().hour>=13',3500);
    assert.equal(await e('partida().village.witnessed.aba_chapeu'),32);
    assert.ok(await e('partida().hour<13 && !Estado.inventarioInvalido(partida())'));
  }
  assert.deepEqual(errors,[]);
};
