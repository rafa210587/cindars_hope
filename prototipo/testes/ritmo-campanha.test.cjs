'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),V=require('../aldeia'),A=require('../aventura'),P=require('../ritmo-campanha');
const F=require('../retorno-fonte'),lines=require('../fonte-falas');
function game(day,floor){
  const s=E.novo();s.day=s.village.lastDay=day;s.scene='cave';s.adv.floor=floor;return s;
}
const slots=new WeakMap();
function reload(s){
  let raw;const storage=slots.get(s)||{getItem:()=>raw,setItem:(_,str)=>raw=str};
  slots.set(s,storage);
  assert.ok(E.salvar(s,'teste',storage));
  const copy=E.carregar('teste',storage);assert.ok(copy);slots.set(copy,storage);return copy;
}
test('os quatro marcos exigem tempo e história, sem bloquear a subida ou refazer o andar',()=>{
  for(const [i,[floor,,,prior,end]] of P.stages.entries()){
    const date=29+i*28,s=game(date-1,floor-1),v=s.village,a=s.adv;
    for(let j=0;j<i;j++)v.quests[P.stages[j][4]]={done:true,finishedDay:29+j*28};
    assert.equal(P.due(s,i),date);
    assert.equal(P.phase(s),i);
    assert.match(P.block(s,floor),/Conclua/);
    v.quests[prior]={done:true};
    A.view(s);
    const before=JSON.stringify(a.visited);
    assert.match(A.act(s,'av:down'),/1 dia restante/);
    assert.equal(a.floor,floor-1);assert.equal(JSON.stringify(a.visited),before);
    assert.equal(P.block(s,floor-2),'');
    a.checkpoints.push(floor);
    assert.match(A.act(s,'av:check:'+floor),/1 dia restante/);
    a.checkpoints.pop();s.day=v.lastDay=date;
    assert.equal(P.block(s,floor),'');
    A.act(s,'av:down');assert.equal(a.floor,floor);
    if(i!==2)assert.match(P.block(s,floor+1),/Conclua/);
    else{assert.equal(P.block(s,80),'');assert.match(P.block(s,81),/Conclua/);}
    v.quests[end]={done:true,finishedDay:s.day};
    assert.equal(P.block(s,floor+1),'');
    assert.equal(P.phase(reload(s)),i+1);
  }
});
test('cada etapa reserva 28 dias completos mesmo depois de uma espera longa',()=>{
  const s=game(140,49),q=s.village.quests;
  q.mq_act1_00={done:true,finishedDay:72};assert.equal(P.due(s,0),100);
  q.mq_act1_05_fragmento_da_agua={done:true,finishedDay:132};
  q.mq_act2_04_gate_of_frost={done:true};
  assert.equal(P.due(s,1),160);assert.match(P.block(s,50),/20 dias restantes/);
  assert.match(P.block(reload(s),50),/dia 160/);
});
test('partida anterior preserva marcos e não perde um fragmento por ter derrotado o chefe antigo',()=>{
  const s=game(7,1);
  delete s.village.legacyDepth;s.adv.checkpoints=[1,20,50];
  s.adv.kills.enemy_fungal_patriarch=1;s.adv.fragments=['memory'];
  const copy=reload(s);assert.equal(P.block(copy,50),'');
  assert.deepEqual(copy.adv.carried,['water']);assert.ok(P.block(copy,75));
  assert.deepEqual(reload(copy).adv.carried,['water']);
});
test('a visita persiste com a mesma resposta, sorteia sem repetir e não acontece com Lágrima',()=>{
  const s=game(3,1);A.preset(s,'av-death');A.act(s,'av:tear');assert.ok(!s.village.fountainVisit);
  let last;
  for(let i=0;i<6;i++){
    s.adv.dead=true;A.act(s,'av:respawn');
    const t=F.read(s);assert.ok(t);assert.notEqual(last,t.id);last=t.id;
    F.answer(s,1);F.answer(s,0);
    const copy=reload(s);
    assert.deepEqual(F.read(copy),F.read(s));assert.equal(F.read(copy).reply,lines[t.id][0].choices[1][1][0]);
  }
  for(const [id,phases] of Object.entries(lines)){
    assert.equal(phases.length,4);
    for(const p of phases){
      assert.equal(p.choices.length,2);
      for(const pair of [p.line,...p.choices.flat()])assert.ok(pair[0]&&pair[1]&&pair[0]!==pair[1],id);
    }
  }
});
