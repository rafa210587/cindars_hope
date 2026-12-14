'use strict';
const fs=require('node:fs'),path=require('node:path');
module.exports=async function({load,press,until,evaluate,capture,sleep,assert,errors}){
  const folder='pos-correcoes',log=[],start=Date.now(),out=path.join('prototipo','evidencia',folder,'campanha-magia-organica.json');
  async function sample(action){
    const s=await evaluate(`(()=>{const s=Estado.carregar('campanha'),a=s.adv;return {scene:s.scene,day:s.day,hour:s.hour,gold:s.gold,mana:s.mana,energy:s.energy,xp:s.xp,level:s.level,hp:s.hp,kills:a.kills,world:a.world,floor:a.floor,spell:a.spell,cost:Aventura.spellCost(s,a.spell),cooldown:a.cooldowns[a.spell],clock:a.clock,bag:s.bag,history:s.history[0]?.msg,dead:a.dead};})()`);
    log.push({action,seconds:Math.round((Date.now()-start)/100)/10,...s});fs.writeFileSync(out,JSON.stringify(log,null,2));
    console.log(action,s.scene,s.gold,s.mana,s.xp,s.history);return s;
  }
  async function keyButton(selector){
    await until('!!('+selector+')',700);
    const trace=[];for(let i=0;i<65;i++){
      if(i<22)trace.push(await evaluate("document.activeElement.tagName+'/'+document.activeElement.id+'/'+document.activeElement.textContent.slice(0,40)"));
      if(await evaluate('document.activeElement===('+selector+')')){await press('Enter','Enter');return;}
      await press('Tab','Tab');
    }
    throw Error('Tab não alcançou '+selector+'; foco '+JSON.stringify(trace));
  }
  const named=name=>keyButton('Array.from(document.querySelectorAll("#panelBody button")).find(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(name)+')');
  async function map(name){if(await evaluate('!document.querySelector("#shade").hidden'))await press('Escape','Escape');await press('m','KeyM');await named(name);}
  async function panel(name){await until('!document.querySelector("#shade").hidden && document.querySelector("#shade").dataset.panel==='+JSON.stringify(name),900);}
  await keyButton('document.querySelector("#start")');await named('Continuar');await named('Pular introdução');
  await keyButton('document.querySelector("#dismiss")');const original=await sample('Nova campanha pelo teclado');
  await map('Cindar’s Hope');await map('Mercado');await panel('market');
  await named('Aguardar 1 hora');await named('Aguardar 1 hora');await named('Escolher comerciante');await named('Banca de mantimentos');
  await named('Comprar · Poção de vida');const equipped=await sample('Comprar preparo de emergência pela banca');
  assert.equal(original.gold-equipped.gold,40);assert.equal(equipped.bag.item_consumable_potion_hp_small,(original.bag.item_consumable_potion_hp_small||0)+1);
  await map('Fazenda');await map('Caverna');const initial=await sample('Caverna e grimório inicial');
  await map('Combate');
  let latest=initial,checkedCooldown=false;
  for(let i=0;i<120&&!latest.dead&&latest.mana>=initial.cost.mana&&!Object.keys(latest.kills).length;i++){
    await sleep(230);
    const panelOpen=await evaluate("!document.querySelector('#shade').hidden");
    const reachable=await evaluate(`(()=>{const s=Estado.carregar('campanha'),a=s.adv,f=a.visited[a.run+'-'+a.floor];return f?.enemies.some(e=>e.hp>0&&!e.sealed&&Math.hypot((e.x-s.x)*3072,(e.y-s.y)*2048)<400&&Aventura.sight(s,s,e));})()`);
    if(!panelOpen&&!reachable)continue;
    if(panelOpen)await press('Escape','Escape');
    await press('f','KeyF');latest=await sample('F · conjurar');
    if(!checkedCooldown){checkedCooldown=true;assert.equal(initial.mana-latest.mana,initial.cost.mana);await press('f','KeyF');const repeat=await sample('F novamente durante recarga');assert.equal(repeat.cooldown,latest.cooldown);assert.ok(repeat.mana>=latest.mana-.01);}
    if(!Object.keys(latest.kills).length)await sleep(850);
  }
  assert.ok(latest.xp>initial.xp&&latest.mana<initial.mana);await capture(folder+'/campanha-magia-caverna');
  await press('Escape','Escape');await named('Salvar agora');
  await load();await keyButton('document.querySelector("#start")');const restored=await sample('Continuar campanha pelo título');
  assert.equal(restored.world,latest.world);assert.equal(restored.spell,latest.spell);assert.equal(restored.xp,latest.xp);assert.deepEqual(restored.kills,latest.kills);assert.ok(Math.abs(restored.mana-latest.mana)<1);
  await map('Fazenda');await map('Descanso');await panel('bed');await named('Dormir até amanhã');const rested=await sample('Dormir na fazenda e recuperar mana');
  assert.equal(rested.mana,100);assert.ok(rested.day>initial.day);await capture(folder+'/campanha-magia-descanso');assert.deepEqual(errors,[]);
};
