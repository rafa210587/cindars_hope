'use strict';
module.exports=async({c,load,viewport,evaluate:e,press,sleep,until,assert,errors,click})=>{
  await viewport(1100,650);
  await c('Page.addScriptToEvaluateOnNewDocument',{source:`
    let engine;
    Object.defineProperty(window,'Mundo',{get:()=>engine,set(value){
      engine=value;const mount=value.mount;
      value.mount=(cv,api)=>{window.partida=api.state;return mount(cv,api)};
    }});
  `});
  await load();await sleep(400);await click('#start');await sleep(450);await press('Escape','Escape');
  await until('!!partida()&&shade.hidden');
  const snap=async name=>{
    await sleep(650);
    require('fs').writeFileSync('Library/'+name+'.png',Buffer.from((await c('Page.captureScreenshot',{format:'png'})).data,'base64'));
  };
  const tap=async(x,y)=>{
    for(const type of ['mousePressed','mouseReleased'])
      await c('Input.dispatchMouseEvent',{type,x,y,button:'left',clickCount:1});
  };
  await e('Object.assign(partida(),{scene:"farm",x:420/1500,y:.18});true');
  await snap('encosta');
  await e('Object.assign(partida(),{x:581/1500,y:.185});true');
  await snap('cobre');
  await press('e','KeyE');
  assert.equal(await e('partida().village.outcrops?.copper'),0);
  await sleep(750);
  await tap(583,271);
  await until('shade.hidden&&partida().village.outcrops.copper>partida().day',25);
  await e('Object.assign(partida(),{x:1159/1500,y:.302});true');
  await snap('soleira');
  assert.equal(await e('FazendaVisual.room(partida())'),null);
  await e(`(()=>{
    const s=partida();s.scene='cave';s.adv.world=713;s.adv.pick=6;
    const view=Aventura.view(s),f=s.adv.visited[s.adv.run+'-'+s.adv.floor];
    f.enemies.length=0;
    const n=view.nodes.find(n=>n.x>.2&&n.x<.8&&n.y>.2&&n.y<.8)||view.nodes[0];
    s.x=n.x;s.y=n.y+42/2048;
    window.veio=f.nodes.find(p=>p.id===n.id);
    window.restante=veio.remaining;
    const actions=Aldeia.actions;
    Aldeia.actions=(s,area)=>area==='mine'?[...actions(s,area),{id:'v:mine:explore:teste'}]:actions(s,area);
  })()`);
  await snap('veio');
  await press('e','KeyE');
  assert.ok(await e('shade.hidden&&veio.remaining<restante'));
  await sleep(750);
  await e('partida().adv.pick=0');
  await tap(550,293);
  await sleep(250);
  assert.ok(await e('shade.hidden&&veio.remaining===restante-1&&toast.textContent.includes("picareta")'));
  await e('partida().adv.pick=6');
  await tap(550,293);
  await until('shade.hidden&&veio.remaining===0',25);
  assert.deepEqual(errors,[]);
};
