'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
module.exports=async function({load,evaluate,click,label,press,until,capture,stored,errors}){
  const mode=process.env.PROTO_FONTES_XP_R21;
  const base='pos-correcoes/campanha-45-r21/xp/',dir=path.join(__dirname,'../evidencia',base);
  fs.mkdirSync(dir,{recursive:true});
  const slot='cindars-hope.web.v1.campanha',data={inputs:[],steps:[]};
  const panel=id=>'!document.querySelector("#shade").hidden&&document.querySelector("#shade").dataset.panel==='+JSON.stringify(id);
  const use=async title=>{data.inputs.push(title);await label(title);};
  const step=async title=>{const s=await stored();data.steps.push({title,xp:s.xp,level:s.level,scene:s.scene,floor:s.adv.floor,
    plot:s.village.index,grapes:s.bag.item_crop_brigandini_grape||0,deepest:s.adv.deepestXpFloor,seeds:s.adv.harvestXpSeeds,
    world:s.adv.world,hp:s.hp,points:s.adv.points,grip:s.adv.ranks.melee_iron_grip||0,
    lightDamage:await evaluate('Aventura.stats(Estado.carregar("campanha")).find(r=>r.id==="lightDamage").value')});};
  const record=()=>fs.writeFileSync(path.join(dir,mode+'.json'),JSON.stringify(data,null,2)+'\n');
  const src=fs.readFileSync(path.join(dir,'../../campanha-45-r20/partida-final.json'),'utf8');
  await evaluate('localStorage.setItem('+JSON.stringify(slot)+','+JSON.stringify(src)+')');
  await load();await click('#start');await step('Retomada R20');
  await press('m','KeyM');await use('Canteiros');await until(panel('plots'),1800);
  for(let i=0;i<3;i++){
    if(await evaluate('[...document.querySelectorAll("#panelBody button")].some(b=>b.textContent.trim().startsWith("Colher "))'))break;
    await use('Próximo canteiro');await until('document.querySelector("#shade").hidden');await until(panel('plots'));
  }
  const harvest=await evaluate('[...document.querySelectorAll("#panelBody button")].find(b=>b.textContent.trim().startsWith("Colher "))?.firstChild.textContent.trim()');
  assert.ok(harvest,'Cacho maduro selecionado');await use(harvest);await step('Primeira uva');
  await capture(base+mode+'-uva');await use('Próximo canteiro');await until('document.querySelector("#shade").hidden');await until(panel('plots'));
  await use(harvest);await step('Segunda uva');record();
  await load();await click('#start');await step('Restauração após colher');
  await evaluate('localStorage.removeItem('+JSON.stringify(slot)+')');await load();await click('#start');
  await use('Continuar');await use('Pular introdução');await click('#dismiss');
  await until('!document.querySelector("#game").hidden');await step('Novo personagem na fazenda');
  const map=async title=>{await press('m','KeyM');await use(title);};
  await map('Caverna');await step('Primeira entrada no andar 1');
  await map('Subir um andar');await until(panel('ascent'),600);await use('Sair para a fazenda');
  if(await evaluate('!document.querySelector("#shade").hidden'))await click('#close');
  await map('Caverna');await step('Reentrada no andar 1');
  await capture(base+mode+'-caverna');await load();await click('#start');await step('Restauração na caverna');record();
  if(mode==='jornada'){
    for(let floor=2;floor<=4;floor++){
      await map('Descer um andar');await until(panel('descent')+'||'+panel('corpse'),1200);
      if(await evaluate(panel('corpse'))){await step('Derrota no caminho da escada');record();return;}
      await use('Descer ao andar '+floor);if(await evaluate('!document.querySelector("#shade").hidden'))await click('#close');
      await step('Descida ao andar '+floor);record();
    }
    const before=data.steps.at(-1);
    assert.equal(before.level,2);assert.equal(before.points,1);
    await press('u','KeyU');await click('#tree-melee');await click('#skill-melee_iron_grip');await click('#skill-confirm');
    await step('Treino de Pegada de Ferro');const trained=data.steps.at(-1);record();
    assert.equal(trained.points,0);assert.equal(trained.grip,1);assert.ok(trained.lightDamage>before.lightDamage);
    await capture(base+'jornada-treino');await load();await click('#start');await step('Treino após reabrir');record();
    assert.equal(data.steps.at(-1).grip,1);
  }
  assert.deepEqual(errors,[]);
};
