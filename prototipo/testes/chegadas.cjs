'use strict';
module.exports=async({c,viewport,load,evaluate,click,label,until,capture,fs,path,out,assert,errors,sleep,press,walk})=>{
  fs.mkdirSync(path.join(out,'chegadas'),{recursive:true});
  await c('Page.addScriptToEvaluateOnNewDocument',{source:`
    let engine;Object.defineProperty(window,'Mundo',{get:()=>engine,set(value){
      engine=value;const mount=value.mount;
      value.mount=(cv,api)=>{window.here=api.state;window.control=api;return mount(cv,api);};
    }});`});
  await viewport(1000,700);
  async function start(setup){
    await load();
    await evaluate(`(()=>{const s=Estado.novo();Aldeia.init(s);${setup}
      s.intro=-1;s.tutorial=false;Estado.salvar(s,'teste');})()`);
    await click('#secondary');await label('Retomar a última cópia de teste');
    await until('!!window.here&&!!here()');
    await sleep(450);
  }
  async function check(tag,scene,x,y,key){
    await until('here().scene==='+JSON.stringify(scene)+'&&document.querySelector("#shade").hidden',45);
    await sleep(450);
    const pos=await evaluate('[here().x,here().y]');
    console.log(tag,pos,await evaluate('document.querySelector("#near").innerText'));
    assert.ok(Math.hypot(x-pos[0],y-pos[1])<.001,tag);
    await capture('chegadas/'+tag,'png');
    await walk(key,220);
    const next=await evaluate('[here().x,here().y]');
    assert.ok(Math.hypot(x-next[0],y-next[1])>.002,'travado em '+tag);
  }
  await start("s.x=1396/1500;s.y=.446;");
  await press('e','KeyE');
  await check('estrada','town',.505,.848,'w');
  await press('m','KeyM');await label('Fazenda','#panelBody .linkset button');
  await check('volta','farm',1336/1500,.446,'a');
  await press('m','KeyM');await label('Cindar’s Hope','#panelBody .linkset button');
  await check('mapa','town',.505,.848,'w');
  await start("s.x=.232;s.y=.152;");
  await press('e','KeyE');
  await until("here().scene==='cave'");
  await evaluate("Object.assign(here(),PisoCaverna.patamar('ascent'));true");
  await sleep(350);
  await press('e','KeyE');
  await label('Sair para a fazenda');
  await check('mina','farm',.232,.152,'s');
  await start("Aventura.preset(s,'av-death');");
  await evaluate("control.open('corpse')");
  await label('Despertar na Fonte');
  await check('anya','farm',.17,.46,'s');
  assert.deepEqual(errors,[]);
};
