'use strict';
require('../mundo-dados.js');
const world=require('../mundo.js');

module.exports=async function({c,viewport,load,evaluate,click,label,until,sleep,assert,errors}){
  await viewport(412,780);
  await c('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  await c('Page.addScriptToEvaluateOnNewDocument',{source:`
    let gameWorld;
    Object.defineProperty(window,'Mundo',{get:()=>gameWorld,set:value=>{
      gameWorld=value;
      const mount=value.mount;
      value.mount=(canvas,api)=>{window.stateInPlay=api.state;return mount(canvas,api);};
    }});`});
  async function start(properties){
    await load();
    await evaluate(`(()=>{const s=Estado.novo();Object.assign(s,{hour:12,intro:-1,tutorial:false},${JSON.stringify(properties)});Estado.salvar(s,'teste');})()`);
    await click('#secondary');await label('Retomar a última cópia de teste');
    await until('document.querySelector("#shade").hidden && !!window.stateInPlay');
    await sleep(150);
  }
  for(const [area,x,y] of [['shrine',439,240.733],['services',957,414.826],['quests',644.25,447.816],['market',328,378]]){
    const target=world.places.town.find(p=>p.area===area);
    await start({scene:'town',x:x/1250,y:y/833});
    const inicio=await evaluate('[stateInPlay().x,stateInPlay().y]');
    assert.notEqual(await evaluate('document.querySelector("#near").textContent'),target.label);
    const touch=await evaluate(`(()=>{const canvas=document.querySelector('#world'),box=canvas.getBoundingClientRect();
      const pt=canvas.getContext('2d').getTransform().transformPoint(new DOMPoint(${target.x*1536},${target.y*1024}));
      return {x:box.left+pt.x*box.width/canvas.width,y:box.top+pt.y*box.height/canvas.height};})()`);
    await c('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[touch]});
    await c('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await until(`!document.querySelector('#shade').hidden && document.querySelector('#shade').dataset.panel===${JSON.stringify(area)}`);
    const arrived=await evaluate('[stateInPlay().x,stateInPlay().y]');
    assert.ok(Math.hypot((arrived[0]-inicio[0])*1536,(arrived[1]-inicio[1])*1024)>10,area+' exige caminhar');
  }
  await start({scene:'interior',house:'House_Residential_2',x:.5,y:.87});
  const sample='Mundo.interiorGeo(stateInPlay()).spots';
  await until(sample+'?.length>0');
  const size=await evaluate(sample+'.length');
  assert.ok(await evaluate("HabitantesAnimados.interior(stateInPlay(),performance.now()/1000,Mundo.interiorGeo(stateInPlay()),()=>true).some(p=>p.key==='npc_renko')"));
  await sleep(1000);
  assert.deepEqual(await evaluate(`[${sample}.length,${sample}.filter(p=>p.npc).length]`),[size,0]);
  assert.deepEqual(errors,[]);
  console.log('PASS · quatro barreiras contornadas pelo toque e cache de pontos fixos estável com Renko presente');
};
