'use strict';
module.exports=async({c,load,viewport,evaluate,press,click,label,until,assert,errors,sleep,fs,path,out})=>{
  const dir=path.join(out,'gestos-campo');fs.mkdirSync(dir,{recursive:true});
  await viewport(1152,760);
  await c('Page.addScriptToEvaluateOnNewDocument',{source:`
    let engine;Object.defineProperty(window,'Mundo',{get:()=>engine,set(value){
      engine=value;const mount=value.mount;
      value.mount=(cv,api)=>{window.here=api.state;return mount(cv,api);};
    }});`});
  await load();
  await evaluate(`(()=>{
    const s=Estado.novo();Object.assign(s,{x:640/1500,y:.314,intro:-1,tutorial:false,hour:12});
    Estado.salvar(s,'teste');
    const raf=requestAnimationFrame;
    window.requestAnimationFrame=f=>raf(t=>f(window.still??t));
    const sample=GestosEquipados.sample;
    GestosEquipados.sample=(o,i)=>{
      const r=sample(o,i);
      if(i.world)window.seen=[o.gesture?.tool,o.gesture?.t];
      return r;
    };
    addEventListener('keydown',e=>{
      if(e.code==='KeyE'){window.start=performance.now();window.still=start+195;}
    },true);
  })()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  await until('window.here&&!!here()&&document.querySelector("#shade").hidden');
  await sleep(650);await press('t','KeyT');
  for(const tool of ['hoe','shovel','hoe','seed','water','fert','harvest','fence','grass']){
    if(tool==='harvest')await evaluate('here().village.plots[10].age=3');
    if(tool==='fence')await evaluate(`(()=>{
      const s=here();s.village.homesBuilt.push('expansion');Estado.dispatch(s,'v:forest:tree');s.x=256/1500;s.y=.506;
    })()`);
    await click('[data-tool="'+tool+'"]');await sleep(180);
    await press('e','KeyE');await sleep(180);
    const check=await evaluate('[seen,document.querySelector(".rural-tip").innerText,here().history[0]?.msg,here().village.plots[10]]');
    console.log(tool,check[0],check[2]);
    assert.equal(check[0][0],tool,JSON.stringify(check));
    for(const ms of [195,425,640]){
      await evaluate('window.still=start+'+ms);await sleep(130);
      const shot=await c('Page.captureScreenshot',{format:'png',clip:{x:465,y:282,width:220,height:218,scale:1}});
      fs.writeFileSync(path.join(dir,tool+'-'+ms+'.png'),Buffer.from(shot.data,'base64'));
    }
    await evaluate('delete window.still');await sleep(330);
  }
  assert.deepEqual(errors,[]);
};
