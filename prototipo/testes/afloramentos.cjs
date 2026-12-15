'use strict';
module.exports=async({c,load,viewport,evaluate,press,click,label,until,capture,assert,errors,sleep,walk,fs,path,out})=>{
  const dir=path.join(out,'afloramentos');fs.mkdirSync(dir,{recursive:true});
  await c('Page.addScriptToEvaluateOnNewDocument',{source:`
    let engine;Object.defineProperty(window,'Mundo',{get:()=>engine,set(value){
      engine=value;const mount=value.mount;
      value.mount=(cv,api)=>{const ctrl=mount(cv,api);window.here=api.state;window.go=ctrl.walkTo;window.control=api;return ctrl;};
    }});`});
  await viewport(1000,700);await load();
  await evaluate("(()=>{const s=Estado.novo();s.x=.232;s.y=.152;s.intro=-1;s.tutorial=false;Estado.salvar(s,'teste');})()");
  await click('#secondary');await label('Retomar a última cópia de teste');
  await until('!!window.here&&!!here()&&document.querySelector("#shade").hidden');
  await sleep(700);
  await viewport(1200,600);
  await evaluate(`(()=>{const cv=document.createElement('canvas');cv.width=1500;cv.height=1000;Mundo.farmMap(cv,here());cv.style='position:fixed;top:0;left:-150px;z-index:999999;width:1500px;height:1000px';document.body.append(cv);cv.id='survey'})()`);
  await capture('afloramentos/montanha','png');
  await evaluate("document.querySelector('#survey').remove()");
  await viewport(1000,700);
  const snap=async name=>{
    const shot=await c('Page.captureScreenshot',{format:'png',clip:{x:320,y:140,width:360,height:310,scale:1}});
    fs.writeFileSync(path.join(dir,name+'.png'),Buffer.from(shot.data,'base64'));
  };
  for(const id of ['west','copper','east']){
    await press('m','KeyM');
    await label(({west:'Rocha oeste',east:'Rocha leste',copper:'Cobre da encosta'})[id],'#panelBody .linkset button');
    await until("here().village.outcrops?."+id+"===0",200);
    await snap(id+'-impacto');await sleep(780);await snap(id+'-rachado');
    await press('e','KeyE');await sleep(255);await snap(id+'-golpe');
    await until("here().village.outcrops."+id+">1",25);await sleep(800);
    await snap(id+'-fim');
    console.log(id,await evaluate("[here().x*1500,here().y*1000,document.querySelector('#near').innerText,here().village.outcrops]"));
  }
  assert.deepEqual(await evaluate('[here().bag.item_material_stone,here().bag.item_material_copper_ore]'),[4,1]);
  for(let day=2;day<=7;day++){
    await evaluate("Estado.dispatch(here(),'v:bed:sleep')");
    assert.equal(await evaluate('here().day'),day);
    for(const id of ['west','copper','east']){
      const ready=(day-1)%(id==='copper'?3:2)===0;
      assert.equal(await evaluate("Afloramentos.read(here(),'"+id+"').hits===0"),ready);
      if(!ready)continue;
      assert.ok(await evaluate("go('outcrop:"+id+"')"));
      await until("here().village.outcrops."+id+"===0",300);
      await sleep(850);await press('e','KeyE');
      await until("here().village.outcrops."+id+">here().day",30);
      await sleep(840);
    }
    console.log('Dia',day,await evaluate('[here().bag.item_material_stone,here().bag.item_material_copper_ore]'));
  }
  assert.deepEqual(await evaluate('[here().bag.item_material_stone,here().bag.item_material_copper_ore]'),[16,3]);
  assert.deepEqual(errors,[]);
};
