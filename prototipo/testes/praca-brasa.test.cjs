'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),V=require('../aldeia'),R=require('../rotinas-cidade');
require('../aventura');require('../mundo-dados');
const M=require('../encontros-moradores'),P=M.square,W=require('../mundo'),H=require('../habitantes-animados');
const bodies=require('../corpos-mundo');
function start(seed=1,wet=false){
  const s=E.novo();
  s.scene='town';s.day=s.village.lastDay=30;s.hour=11;
  Object.assign(s.village,{visitor:null,weather:'Sol',treeSeed:seed});
  if(wet)s.adv.fragments.push('water');
  return s;
}
test('o calor independe da Água e o fragmento na mochila não liga as bicas',()=>{
  const s=start();
  s.adv.carried.push('water');
  for(const [day,shade] of [[28,false],[29,true],[55,true],[56,false],[57,false],[141,true]]){
    s.day=day;
    assert.equal(R.basePlan(s,'npc_pip').route==='sombra',shade);
    assert.notEqual(R.basePlan(s,'npc_dagna').route,'bica');
  }
  s.adv.fragments.push(s.adv.carried.pop());s.day=57;
  assert.equal(R.basePlan(s,'npc_dagna').route,'bica');
  s.hour=12;assert.equal(R.basePlan(s,'npc_gurd').route,'bica');
  s.hour=16;assert.equal(R.basePlan(s,'npc_liora').route,'bica');
  s.hour=17;assert.equal(R.basePlan(s,'npc_hund').route,'bica');
});
test('chuva, festa, companhia, ausência e atendimento impedem o desvio',()=>{
  for(const patch of [{weather:'Chuva'},{weather:'Tempestade'},{party:['npc_pip']},{visitor:'npc_pip'},{activeCounter:'npc_pip'},{flags:{pip_morto:true}}]){
    const s=start();Object.assign(s.village,patch);
    assert.notEqual(R.plan(s,'npc_pip').route,'sombra');
    assert.notEqual(M.schedule(s,R)?.id,'aba_chapeu');
  }
  const s=start();s.day=42;assert.equal(M.schedule(s,R),null);
  assert.notEqual(R.plan(s,'npc_pip').route,'sombra');
  s.day=30;s.hour=15;assert.equal(R.plan(s,'npc_hund').route,'npc_pip');
});
test('Pip se lembra de quem leu a ficha. Os dois desfechos são exclusivos e persistem',()=>{
  for(const [choice,id] of [['ler','bolso_ficha'],['devolver','troco_ficha']]){
    const s=start(1,true),v=s.village;
    v.chainLog.sq_pip_1={choice,done:false};
    const eligible=()=>P.scenes.filter(q=>q.choice&&P.eligible(s,q)).map(q=>q.id);
    assert.deepEqual(eligible(),[]);v.chainLog.sq_pip_1.done=true;assert.deepEqual(eligible(),[id]);
    for(let n=0;n<100;n++){v.treeSeed=n;if(M.schedule(s,R)?.id===id)break;}
    V.advanceHours(s,2);
    assert.equal(M.active(s)?.id,id);
    let raw;const store={setItem:(_,x)=>raw=x,getItem:()=>raw};
    assert.ok(E.salvar(s,'teste',store));
    const next=E.carregar('teste',store);
    assert.equal(M.active(next)?.id,id);V.advanceHours(next,1);
    assert.equal(M.active(next),undefined);assert.equal(M.schedule(next,R),null);
    assert.equal(M.bond(next,'npc_hund','npc_pip'),1);
  }
});
test('as duas voltas ficam no piso livre, sem ocupar a entrada sul',()=>{
  for(const points of Object.values(P.paths))points.forEach(([x,y],i)=>{
    const [u,v]=points[(i+1)%points.length];
    for(let j=0;j<=100;j++){
      const a=x+(u-x)*j/100,b=y+(v-y)*j/100;
      assert.ok(W.collision('town',a/1536,b/1024));
      assert.ok(Math.abs(a-780)>50);
    }
  });
});
test('cinco calendários de Brasa separam a mudança de estação, o retorno da Água e a escolha de Pip',()=>{
  for(const seed of [17,108,257,512,863]){
    const s=start(seed),v=s.village;
    s.day=v.lastDay=29;s.hour=6;
    v.chainLog.sq_pip_1={done:true,choice:seed%2?'ler':'devolver'};
    for(let d=29;d<=42;d++){
      if(d===32)s.adv.fragments.push('water');
      V.advanceHours(s,24);
    }
    const log=v.encounters;
    assert.ok(log.aba_chapeu>=29&&log.aba_chapeu<32);
    assert.ok(log.junta_fonte>=32&&log.junta_fonte<42);
    assert.ok(log[seed%2?'bolso_ficha':'troco_ficha']>=32);
    assert.equal(log[seed%2?'troco_ficha':'bolso_ficha'],undefined);
    assert.ok(!Object.values(log).includes(42));
    assert.ok(M.valid(log,s.day));
  }
});
test('a dupla chega a pé antes de terminar a janela, sem convocar quem está longe',()=>{
  for(const [seed,wet,hour] of [[1,false,12],[2,true,17],[1,true,13]]){
    const s=start(seed,wet),sim=bodies.criar(1.75,true);
    if(hour===13){
      s.village.chainLog.sq_pip_1={choice:'ler',done:true};
      for(let i=0;i<100;i++){s.village.treeSeed=i;if(M.schedule(s,R)?.hour===hour)break;}
    }
    const q=M.schedule(s,R);
    const clear=(x,y)=>W.collision('town',x/1536,y/1024);
    let arrived=false,people=[];
    assert.equal(q.hour,hour);
    for(let frame=0;frame<480;frame++){
      s.hour=hour-1.1+frame/240;
      if(s.hour>=hour)s.village.encounters={[q.id]:s.day};
      const actors=H.town(s,frame/10).filter(a=>q.present.includes(a.key));
      people=sim.resolver(P.guide(actors,people),{x:780,y:486,rx:5,ry:3},clear,.1);
      if(!frame)assert.ok(!P.together(q,people));
      if(s.hour>=hour&&P.together(q,people)){arrived=true;break;}
    }
    assert.ok(arrived,q.id+JSON.stringify(people.map(a=>[a.key,a.x,a.y])));
  }
});
