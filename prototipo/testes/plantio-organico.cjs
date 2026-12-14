'use strict';
const fs=require('node:fs');
module.exports=async function({load,evaluate,click,label,press,capture,until,assert,errors}){
  const seed='item_seed_thandra_wheat',event='Festival do Plantio',log=[];
  const state=()=>evaluate("Estado.carregar('campanha')");
  async function note(action){
    const s=await state(),v=s.village;
    const row={action,day:s.day,scene:s.scene,x:s.x,y:s.y,gold:s.gold,xp:s.xp,level:s.level,points:s.adv.points,
      seeds:s.bag[seed]||0,planted:v.plots.filter(p=>p.seed===seed).length,progress:v.daily.thandra||0,done:!!v.events.fq_plantio_y1?.done};
    log.push(row);console.log(action,row);fs.writeFileSync('prototipo/evidencia/pos-correcoes/plantio-organico.json',JSON.stringify(log,null,2));return row;
  }
  async function map(name){if(await evaluate('!document.querySelector("#shade").hidden'))await click('#close');await press('m','KeyM');await label(name);}
  const panel=id=>until("!document.querySelector('#shade').hidden&&document.querySelector('#shade').dataset.panel==="+JSON.stringify(id),720);
  async function visit(name,id){await map(name);await panel(id);}
  async function reload(){await load();await click('#start');}
  await click('#start');await label('Continuar');await label('Pular introdução');await click('#dismiss');
  assert.equal((await note('Nova campanha')).day,1);await visit('Descanso','bed');
  for(let day=2;day<=7;day++)await label('Dormir até amanhã');
  await map('Cindar’s Hope');await until("Estado.carregar('campanha').scene==='town'");
  await visit(event,'festival');await label('Participar · '+event);assert.equal((await note('Inscrição na barraca')).seeds,5);
  await map('Fazenda');await until("Estado.carregar('campanha').scene==='farm'");await visit('Canteiros','plots');
  const plant='Plantar '+await evaluate('Aldeia.label("item_seed_thandra_wheat")');
  for(let i=0;i<5;i++){
    if(i){await label('Próximo canteiro');await panel('plots');}
    await label('Preparar a terra');await label(plant);
    assert.equal((await note('Semeadura no canteiro '+(i+1))).progress,i+1);
    if(i===2){await reload();assert.equal((await note('Reabertura na fazenda')).planted,3);await visit('Canteiros','plots');
      while((await state()).village.index<2){await label('Próximo canteiro');await panel('plots');}}
  }
  await map('Cindar’s Hope');await until("Estado.carregar('campanha').scene==='town'");
  await visit(event,'festival');const before=await note('Retorno à barraca');
  await label('Entregar · '+event);const paid=await note('Entrega na praça');assert.equal(paid.gold-before.gold,40);assert.ok(paid.done);
  assert.equal(before.level,1);assert.equal(before.xp,0);assert.equal(paid.level,2);assert.equal(paid.xp,0);
  assert.equal(paid.points-before.points,1);
  await reload();await visit(event,'festival');assert.equal((await note('Reabertura após entrega')).gold,paid.gold);
  assert.ok(!await evaluate('document.querySelector("#panelBody").innerText.includes("Entregar · Festival do Plantio")'));
  await capture('pos-correcoes/plantio-organico');assert.deepEqual(errors,[]);
};
