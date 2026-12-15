'use strict';
module.exports=async function({c,load,viewport,evaluate,until,sleep,assert,errors}){
  await viewport(412,780);
  await c('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
  await c('Page.addScriptToEvaluateOnNewDocument',{source:`
    let mundo;Object.defineProperty(window,'Mundo',{get:()=>mundo,set(api){
      mundo=api;const mount=api.mount;api.mount=(cv,game)=>{window.partida=game.state;return mount(cv,game)};
    }});
  `});
  const center=(sel,id=1)=>evaluate(`(()=>{const b=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();
    return {x:b.x+b.width/2,y:b.y+b.height/2,id:${id}}})()`);
  const touch=(type,...touchPoints)=>c('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints});
  const tap=async sel=>{await touch('Start',await center(sel));await touch('End');await sleep(180)};
  const read=()=>evaluate(`(()=>{const s=partida();return {x:s.x,y:s.y,energy:s.energy,plots:s.village.plots.length,
    scale:document.querySelector('#world').getContext('2d').getTransform().a}})()`);
  // Perfil temporário. A ferramenta de cobre é pré-requisito para testar a carga.
  async function start(scene){
    await load();
    await evaluate(`(()=>{const s=Estado.novo();s.intro=-1;s.tutorial=false;s.scene='${scene}';
      s.village.tools.hoe=1;s.x=608/1500;s.y=336/1000;
      if(!Estado.salvar(s,'campanha'))throw Error('Save inválido')})()`);
    await load();await tap('#start');
    await until('partida()?.scene==="'+scene+'" && document.querySelector("#shade").hidden');
    await sleep(400);
  }
  await start('farm');
  const base=await read(),middle=await center('#world');
  const pinch=(type,d)=>touch(type,{...middle,x:middle.x-d},{...middle,x:middle.x+d,id:2});
  await pinch('Start',42);await pinch('Move',67);await touch('End');await sleep(500);
  const after=await read();
  assert.ok(after.scale>base.scale*1.2,JSON.stringify({base,after}));
  assert.equal(after.x,base.x);assert.equal(after.y,base.y);assert.equal(after.energy,base.energy);
  console.log('Pinça sem deslocamento',base.scale,after.scale);
  for(const stickFirst of [true,false]){
    await start('farm');await tap('.rural-switch');
    await until('!document.querySelector(".rural-charge").hidden',20);
    const soil=await evaluate(`(()=>{const cv=document.querySelector('#world'),r=cv.getBoundingClientRect(),
      p=cv.getContext('2d').getTransform().transformPoint({x:640*1.024,y:336*1.024});
      return {x:r.x+p.x*r.width/cv.width,y:r.y+p.y*r.height/cv.height,id:1}})()`);
    await touch('Start',soil);await touch('End');await sleep(120);
    const before=await read(),stick=await center('#moveStick'),action=await center('#interact',2);
    const points=stickFirst?[stick,action]:[action,stick];
    await touch('Start',points[0]);await touch('Start',...points);
    stick.x+=22;await touch('Move',...points);await sleep(550);
    const meter=await evaluate('document.querySelector(".rural-charge meter").value');
    await touch('End');await sleep(350);
    const result=await read();
    console.log('Carga',stickFirst?'direcional primeiro':'enxada primeiro',{meter,before,result});
    assert.ok(meter>.9);assert.equal(result.plots,before.plots+3);
  }
  for(const scene of ['farm','town']){
    await start(scene);
    const before=await read();await tap('[data-touch-action=dodge]');const after=await read();
    assert.ok(after.energy<before.energy,scene+' sem consumo');
    assert.ok(after.x!==before.x||after.y!==before.y,scene+' sem deslocamento');
    console.log('Impulso',scene,before.energy,after.energy);
  }
  assert.deepEqual(errors,[]);
};
