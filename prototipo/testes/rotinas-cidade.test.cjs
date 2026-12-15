'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const D=require('../aldeia-dados.js'),A=require('../aldeia.js'),R=require('../rotinas-cidade.js');
require('../mundo-dados.js');
const H=require('../habitantes-animados.js'),M=require('../mundo.js');
function state(hour,weather='Sol'){
  const s={day:1,hour,scene:'town',gold:100,bag:{},energy:100,hp:100,mana:100,level:1};
  A.init(s);s.village.weather=weather;return s;
}
test('cada ficha física tem trabalho e preparo distintos e um destino único que sobrevive à recarga',()=>{
  const roster=Object.keys(D.people).filter(id=>!id.startsWith('npc_shop_'));
  assert.deepEqual(Object.keys(R.profiles).sort(),roster.sort());
  const all=new Set();
  for(const weather of ['Sol','Chuva','Tempestade'])for(let hour=0;hour<24;hour++){
    const s=state(hour,weather);s.village.visitor='npc_renko';
    const copy=JSON.parse(JSON.stringify(s)),seen=new Set();
    function inspect(space,actors){
      for(const a of actors.filter(a=>a.kind==='npc')){
        const plan=R.presence(s,a.key);
        assert.equal(plan.place,space,a.key);
        assert.equal(plan.activity,a.activity);
        assert.equal(plan.intent,a.intent);
        assert.deepEqual(R.presence(copy,a.key),plan);
        assert.ok(!seen.has(a.key),a.key+' duplicado às '+hour);
        seen.add(a.key);all.add(a.key);
      }
    }
    inspect('town',H.town(s,2));inspect('farm',H.farm(s,2));
    for(const house of Object.keys(D.homes)){
      const inside={...s,house,scene:'interior'};
      inspect(house,H.interior(inside,2,M.interiorGeo(inside),(x,y)=>M.collision('interior:'+house,x,y)));
    }
    for(const id of roster)assert.equal(seen.has(id),!!R.presence(s,id).place,id+' '+hour);
  }
  assert.equal(all.size,29);
});
test('decisões respeitam relações, deveres, clima e expediente',()=>{
  assert.equal(R.plan(state(14),'npc_hund').route,'npc_pip');
  assert.equal(R.plan(state(16),'npc_hund').route,'npc_hund');
  assert.equal(R.plan(state(13),'npc_velorin').place,'House_Chamber');
  assert.equal(R.plan(state(18),'npc_liora').place,'House_Inn');
  assert.equal(R.plan(state(12),'npc_sael').activity,'fish');
  assert.equal(R.plan(state(12,'Chuva'),'npc_sael').anchor,'net_rack');
  assert.equal(R.plan(state(7),'npc_mella').anchor,'oven');
  assert.equal(R.plan(state(10),'npc_mella').activity,'trade');
  const s=state(15);assert.equal(R.plan(s,'npc_mara').anchor,'authentication_table');
  s.village.flags.thrall_name_known=true;assert.match(R.plan(s,'npc_mara').intent,/servo/);
  s.village.activeCounter='npc_mara';assert.equal(R.plan(s,'npc_mara').anchor,undefined);
  assert.equal(R.plan(state(16),'npc_yael').place,undefined);
  assert.equal(R.plan(state(23),'npc_yael').place,'town');
});
test('abordar Dagna preserva identidade na ferraria e Liora pode ser ouvida na estalagem',()=>{
  for(const [id,hour,house] of [['npc_dagna',17,'House_Blacksmith'],['npc_liora',20,'House_Inn'],['npc_velorin',13,'House_Chamber']]){
    const s=state(hour);s.scene='interior';s.house=house;s.village.chosen=id;
    assert.ok(R.peopleAt(s,house).includes(id));
    assert.match(A.info(s,'residents')[0],new RegExp(D.people[id].name));
    const talk=A.actions(s,'residents').find(x=>x.id==='v:residents:talk');
    assert.equal(talk.label,'Conversar com '+D.people[id].name);assert.ok(!talk.disabled);
    A.act(s,talk.id);assert.equal(s.village.friend[id],1);
    A.act(s,talk.id);assert.equal(s.village.friend[id],1);
  }
  const s=state(10);s.scene='interior';s.house='House_CarvalhoTorto';
  assert.ok(!A.actions(s,'residents').some(x=>x.id==='v:residents:talk'));
});

test('os 13 atendentes contornam a bancada, alcançam o posto de trabalho e voltam ao atendimento',()=>{
  let cases=0;
  for(const house of Object.keys(D.homes)){
    const s=state(9.05);s.house=house;s.scene='interior';
    const g=M.interiorGeo(s),space='interior:'+house,walkable=(x,y)=>M.collision(space,x,y);
    for(const [id,post] of Object.entries(g.servicePosts||{})){
      cases++;s.village={...s.village};s.hour=9.05;
      const sample=t=>H.interior(s,t,g,walkable,M.path).find(a=>a.key===id);
      const near=(a,p)=>Math.hypot(a.x-p.x*1536,a.y-p.y*1024);
      let last=sample(0),now=0;
      assert.ok(near(last,post.front)<.01,id+' recebe na frente');
      for(const [hour,destination] of [[9.25,'back'],[15,'work'],[R.stockEnd(id),'back']]){
        s.hour=hour;const started=now;let walked=false,sideGate=false;
        for(let i=0;i<900;i++){
          now+=.125;const a=sample(now);
          assert.ok(walkable(a.x/1536,a.y/1024),id+' atravessou mobília');
          assert.ok(Math.hypot(a.x-last.x,a.y-last.y)<8,id+' saltou de posição');
          walked||=a.moving;sideGate||=near(a,post.gate)<8;last=a;
          if(near(a,post[destination])<.01)break;
        }
        assert.ok(walked,id+' sem caminhada para '+destination);
        assert.ok(near(last,post[destination])<.01,id+' não chegou a '+destination);
        if(destination==='work')assert.ok(now-started<(R.stockEnd(id)-hour)*24,id+' sem tempo para chegar antes do atendimento');
        if(hour===9.25)assert.ok(sideGate,id+' não entrou pela lateral');
      }
    }
  }
  assert.equal(cases,13);
});

test('Renko verifica os fundos entre oito e nove, regressa à soleira e dá prioridade à visita da fazenda',()=>{
  const outside=require('../enderecos-cidade.js'),s=state(8);
  const lane=outside.pathBehindRenko,door=lane[0],far=lane[Math.floor(lane.length/2)];
  const pos=t=>H.town(s,t).find(a=>a.key==='npc_renko');
  const separation=(actor,pt)=>Math.hypot(actor.x-pt[0]*1536,actor.y-pt[1]*1024);
  assert.ok(separation(pos(5300),door)<1);let closest=Infinity;
  for(let i=0;i<240;i++){
    s.hour=8+Math.floor(i/40)/6;
    const who=pos(5300+i/10);assert.ok(M.collision('town',who.x/1536,who.y/1024));
    closest=Math.min(closest,separation(who,far));
  }
  assert.ok(closest<1);assert.ok(separation(pos(5324),door)<1);
  s.hour=9;assert.equal(pos(5324),undefined);
  s.hour=8.5;s.village.visitor='npc_renko';assert.equal(pos(5350),undefined);assert.equal(H.occupancy(s,'npc_renko'),'farm');
});
