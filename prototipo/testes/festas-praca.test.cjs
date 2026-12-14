'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const D=require('../aldeia-dados.js'),A=require('../aldeia.js'),R=require('../rotinas-cidade.js');
const H=require('../habitantes-animados.js');
const action=(s,id)=>A.act(s,'v:'+id);
function state(day,hour){
  const s={day,hour,scene:'town',x:308/1250,y:399/833,bag:{},gold:100,energy:100,hp:100,mana:100,level:1};
  A.init(s);return s;
}
test('a previsão no descanso identifica a visita da manhã seguinte inclusive nas festas e na virada do ano',()=>{
  const s=state(1,8);s.scene='farm';
  for(let i=0;i<112;i++){
    const forecast=A.info(s,'bed')[0],day=s.day;
    action(s,'bed:sleep');assert.equal(s.day,day+1);
    if(A.calendar(s).festival){assert.equal(s.village.visitor,null);assert.doesNotMatch(forecast,/Visita de /);}
    else assert.ok(forecast.endsWith('Visita de '+D.people[s.village.visitor].name),'dia '+day);
  }
});
test('as oito festas reúnem seus anfitriões no mesmo ponto acessível da praça e preservam o plantão',()=>{
  for(const [day,data] of Object.entries(D.festivals)){
    const s=state(+day,[42,77,98].includes(+day)?21:10);
    const event=A.eventoNaPraca(s);
    assert.equal(event.id,data.id);assert.ok(event.objective);assert.equal(event.hosts.length,1);
    const [id]=event.hosts,actors=H.town(s,0).filter(a=>a.key===id);
    assert.equal(actors.length,1);assert.equal(actors[0].x,318/1250*1536);
    assert.equal(actors[0].y,380/833*1024);assert.ok(R.plan(s,id).intent);
    for(const [house,data] of Object.entries(D.homes))for(const npc of data.inside)
      if(R.open(s,npc))assert.equal(R.plan(s,npc).place,house,npc);
    assert.ok(A.info(s,'festival').some(line=>line.includes(D.people[id].name)));
  }
});
test('Plantio da praça à fazenda, entrega após recarga e encerramento na virada do dia',()=>{
  let s=state(1,8);
  A.preset(s,'v-festival');
  assert.equal(A.presetArea('v-festival'),'festival');
  action(s,'festival:festival');action(s,'calendar:festival');
  assert.equal(s.bag[D.festivals[7].gift],1);
  action(s,'festival:enroll');action(s,'calendar:enroll');
  assert.equal(s.bag.item_seed_thandra_wheat,5);
  s.scene='farm';assert.equal(A.eventoNaPraca(s),null);assert.deepEqual(A.actions(s,'festival'),[]);
  for(let i=0;i<5;i++){action(s,'plots:till');action(s,'plots:seed:item_seed_thandra_wheat');action(s,'plots:next');}
  s.scene='town';s=JSON.parse(JSON.stringify(s));
  action(s,'festival:festival-finish');action(s,'calendar:festival-finish');
  assert.equal(s.gold,140);assert.ok(A.info(s,'festival').includes('Objetivo concluído neste ano.'));
  A.advanceHours(s,14);assert.equal(s.day,8);assert.equal(A.eventoNaPraca(s),null);
  assert.deepEqual(A.actions(s,'festival'),[]);assert.equal(s.village.events.fq_plantio_y1.done,true);
  assert.notEqual(R.plan(s,'npc_sylveth').route,'festival');
});
test('Yael negocia o véu na festa somente em seu turno, com cobrança e recompensa únicas',()=>{
  const s=state(77,19);
  action(s,'festival:enroll');assert.deepEqual(A.eventoNaPraca(s).hosts,[]);
  assert.match(action(s,'festival:veil'),/20h/);assert.match(action(s,'market:veil'),/20h/);assert.equal(s.gold,100);
  A.advanceHours(s);assert.deepEqual(A.eventoNaPraca(s).hosts,['npc_yael']);
  action(s,'festival:veil');action(s,'festival:veil');action(s,'market:veil');
  assert.equal(s.gold,85);assert.equal(s.bag.item_veil_that_does_not_exist,1);
  action(s,'festival:festival-finish');assert.equal(s.gold,145);
  A.advanceHours(s,4);assert.equal(A.eventoNaPraca(s),null);assert.equal(s.day,78);
});
