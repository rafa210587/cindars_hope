'use strict';
const fs=require('node:fs'),path=require('node:path');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors}){
  const replay=process.env.PROTO_MINERACAO_REPLAY==='1';
  const output=path.join('prototipo','evidencia',replay?'picareta-replay-657180710.json':'picareta-713.json'),rows=[];
  const state=()=>evaluate(`(()=>{const s=Estado.carregar(),a=s.adv;const foes=s.scene==="cave"?Aventura.view(s).enemies.filter(e=>!e.neutral&&Aventura.sight(s,s,e)):[];return {hp:s.hp,dead:a.dead,kills:a.kills,range:Math.min(9999,...foes.map(e=>Math.hypot((e.x-s.x)*3072,(e.y-s.y)*2048))),x:s.x,y:s.y,day:s.day,scene:s.scene,world:a.world,floor:a.floor,gold:s.gold,energy:s.energy,bag:s.bag,pick:a.pick,ores:a.visited[a.run+'-'+a.floor]?.nodes.map(n=>({id:n.id,type:n.type,remaining:n.remaining})),feedback:s.history[0]?.msg};})()`);
  const record=async action=>{const s=await state();rows.push({action,...s});fs.writeFileSync(output,JSON.stringify(rows,null,2));return s;};
  async function close(){for(let i=0;i<4&&await evaluate("!document.querySelector('#shade').hidden");i++)await press('Escape','Escape');}
  async function map(name){await close();await press('m','KeyM');await label(name,'#panelBody .linkset button');}
  const panel=id=>until("!document.querySelector('#shade').hidden&&document.querySelector('#shade').dataset.panel==="+JSON.stringify(id),800);
  // As duas sementes têm os dois cobres exigidos no primeiro andar.
  const world=replay?657180710:713;
  await evaluate("(()=>{const create=Estado.novo;Estado.novo=(...args)=>{const s=create(...args);s.adv.world="+world+";return s;};})()");
  await click('#start');await label('Continuar');await label('Pular introdução');await click('#dismiss');
  await map('Caverna');await until("Estado.carregar().scene==='cave'",800);await record('Chegada pela fazenda');
  for(let visit=0;visit<5;visit++){
    await map('Mineração');
    let reached=false, guard=0;
    for(let i=0;i<210;i++){
      const visible=await evaluate("document.querySelector('#shade').hidden?'':document.querySelector('#shade').dataset.panel");
      if(visible==='mine'){reached=true;break;}
      if(visible==='corpse'){await record('Derrota durante o percurso');throw Error('Derrota antes do segundo veio');}
      const status=await state();
      if(visible)await close();
      if(status.range<300&&status.mana>=8)await press('f','KeyF');
      if(status.range<125&&status.energy>=4)await press('x','KeyX');
      if(status.range<92&&guard++%6===0)await press('Shift','ShiftLeft');
      if(i%35===34){await record('Conferência de aproximação');await map('Mineração');}
      await new Promise(resolve=>setTimeout(resolve,180));
    }
    assert.ok(reached,'Chegar a um veio pela navegação normal');
    const name=await evaluate("[...document.querySelectorAll('#panelBody button')].find(b=>/golpes? restantes?/.test(b.textContent)&&!b.classList.contains('blocked'))?.firstChild.textContent");
    assert.ok(name,'A aproximação física deve oferecer o veio alcançado');
    await label(name);const after=await record(name);
    assert.match(after.feedback,/golpe|Veio extraído/);
    if((after.bag.item_material_copper_ore||0)>=2)break;
  }
  await map('Fazenda');await panel('ascent');await label('Retornar à superfície');
  await until("Estado.carregar().scene==='farm'",800);await map('Oficina');await panel('workshop');
  const before=await state();assert.ok(before.bag.item_material_copper_ore>=2);
  assert.equal(before.world,world);assert.ok(before.ores.filter(n=>n.remaining===0).length>=2,'Dois veios distintos da semente original');
  await label('Melhorar picareta · grau '+(before.pick+1));
  const upgraded=await record('Melhoria comprada na oficina');
  assert.equal(upgraded.gold,before.gold-40);assert.equal(upgraded.pick,before.pick+1);
  assert.equal((upgraded.bag.item_material_copper_ore||0),before.bag.item_material_copper_ore-2);
  assert.equal(upgraded.bag.item_material_stone,before.bag.item_material_stone);
  await close();await load();await click('#start');const restored=await record('Retomada');
  assert.equal(restored.pick,upgraded.pick);assert.deepEqual(restored.ores,upgraded.ores);
  assert.deepEqual(errors,[]);
};
