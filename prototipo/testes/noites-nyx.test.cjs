'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aldeia'),N=require('../noites-nyx');
require('../aventura');require('../mochila');const farm=require('../fazenda-visual');
const act=(s,id)=>E.dispatch(s,'v:nyx:'+id);
const sleep=s=>E.dispatch(s,'v:bed:sleep');
const saves=new WeakMap();
function reload(s){
  let raw;const storage=saves.get(s)||{getItem:()=>raw,setItem:(_,value)=>raw=value};
  assert.ok(E.salvar(s,'teste',storage));const next=E.carregar('teste',storage);
  saves.set(s,storage);saves.set(next,storage);
  assert.ok(next);return next;
}
function field(count=10,day=49){
  const s=E.novo(),v=s.village;s.day=v.lastDay=day;
  for(let i=0;i<count;i++){
    if(!v.plots[i])v.plots.push({zone:'free',x:32*(i%10+1),y:24*Math.floor(i/10)});
    Object.assign(v.plots[i],{tilled:true,seed:'item_seed_wheat',age:1,watered:false,fert:false});
  }
  for(let i=0;i<500;i++){
    s.adv.world=i;
    if(N.plan(s,day)?.kind==='rare')break;
  }
  return s;
}
test('Nyx · intervalos exclusivos 50/25/20/5, presságio e aparição às 18h',()=>{
  const counts={};
  for(let i=0;i<100;i++){const k=N.kindFor(i);counts[k]=(counts[k]||0)+1;}
  assert.deepEqual(counts,{calm:50,patrol:25,raid:20,rare:5});
  const s=field();s.day--;
  assert.match(N.forecast(s),/amanhã.*Alcateia rara.*canteiro /);assert.equal(N.scene(s),null);
  s.day++;assert.match(A.info(s,'bed').join(' '),/Nyx hoje/);
  assert.equal(N.scene(s),null);s.hour=18;
  assert.equal(N.scene(s).kind,'rare');assert.deepEqual(N.scene(s).targets,N.plan(s,49).targets);
  s.village.plots[N.scene(s).targets[0]].seed=null;
  assert.equal(N.scene(s).lost.length,0);
  s.village.inGreenhouse=true;assert.equal(N.scene(s),null);
});
test('Nyx · primeira estação, hortas pequenas e convergência preservam a colheita',()=>{
  for(const [count,d] of [[30,21],[9,49],[30,56]]){
    const s=field(count,d);
    if(d===56)assert.equal(N.plan(s,d).kind,'patrol');
    sleep(s);
    assert.equal(s.village.plots.filter(p=>p.seed).length,count);
    assert.equal(s.village.nyx.traces,1);
  }
});
test('Nyx · dormir cedo ou cruzar a meia-noite dá o mesmo resultado, sem repetir ao recarregar',()=>{
  const s=field(30),v=s.village;
  v.homesBuilt.push('greenhouse');A.init(s);
  for(const p of v.plots.filter(x=>x.zone==='greenhouse'))Object.assign(p,{tilled:true,seed:'item_seed_wheat',age:1});
  const targets=N.plan(s,s.day).targets;
  for(const i of targets)v.plots[i].mutation=1;
  const copy=reload(s);copy.hour=23;A.advanceHours(copy,1);
  assert.match(sleep(s),/Perda nos canteiros/);
  assert.deepEqual(copy.village.nyx.last,v.nyx.last);assert.equal(v.nyx.last.lost.length,3);
  for(const i of targets){assert.equal(v.plots[i].seed,null);assert.equal(v.plots[i].mutation,undefined);}
  assert.equal(v.plots.filter(p=>p.seed&&p.zone==='greenhouse').length,8);
  const next=reload(s);N.dawn(next);assert.deepEqual(next.village.nyx,v.nyx);
  act(next,'traces');act(next,'traces');assert.equal(next.bag.item_material_fiber,1);
  assert.equal(reload(next).village.nyx.traces,0);
});
test('Nyx · três defesas custeadas bloqueiam três perdas, consomem uma vez e sobrevivem à recarga',()=>{
  const s=field(30);s.gold=140;s.bag.item_crop_wheat=1;
  act(s,'dog');assert.equal(s.gold,0);
  const count=s.bag.item_animal_feed;
  act(s,'watch');act(s,'watch');assert.equal(s.bag.item_animal_feed,count-1);
  act(s,'blessing');assert.equal(s.bag.item_crop_wheat,undefined);
  act(s,'bell');assert.equal(s.energy,100);
  s.hour=18;act(s,'bell');act(s,'bell');assert.equal(s.energy,88);
  const next=reload(s);assert.equal(N.plan(next,49).stopped,true);
  sleep(next);assert.deepEqual(next.village.nyx.armed,{});
  assert.equal(next.village.nyx.traces,3);assert.equal(next.village.plots.filter(p=>p.seed).length,30);
});
test('Nyx · cristal cobre a fazenda, peças instaladas só protegem a vizinhança correta',()=>{
  const s=field(30);s.bag.item_material_arcane_crystal=1;act(s,'crystal');
  assert.equal(s.bag.item_material_arcane_crystal,undefined);assert.equal(N.plan(s,49).stopped,true);
  for(const kind of ['lamp','fence','scarecrow']){
    const state=field(),v=state.village,pos=farm.location(N.plan(state,49).targets[0],state);
    const marker={area:'farm',kind,x:Math.round(pos.x*1500/32)*32,y:Math.round(pos.y*1000/24)*24};
    if(kind==='scarecrow'){v.scarecrows.push(marker);act(state,'scarecrow');assert.equal(state.gold,20);}
    else v.landscape.push(marker);
    if(kind==='fence'){state.bag.item_material_wood=4;state.bag.item_material_stone=2;act(state,'fence');}
    assert.equal(N.plan(state,49).stopped,true);
    marker.area='south';assert.equal(N.plan(state,49).stopped,false);
  }
});
test('Nyx · partida anterior ganha vigília vazia, rejeita rastros e guardas inválidos',()=>{
  const s=E.novo(),v=s.village;delete v.nyx;assert.ok(N.valid(v));
  const copy=reload(s);A.init(copy);
  assert.deepEqual(copy.village.nyx,{dog:false,fence:false,scarecrow:false,armed:{},last:null,traces:0});
  const n=copy.village.nyx;
  n.traces=-1;assert.ok(!N.valid(copy.village));n.traces=0;
  n.armed.dog=49;assert.ok(!N.valid(copy.village));n.dog=true;assert.ok(N.valid(copy.village));
  n.armed.dog=48;assert.ok(!N.valid(copy.village));
});
test('Nyx e Alihana · animais procuram a saída do pasto ou repousam sem alterar a criação',()=>{
  const people=require('../habitantes-animados'),rooms=require('../interiores-fazenda');
  for(const [day,mood] of [[49,'alert'],[7,'serene']]){
    const s=field(10,day),v=s.village;
    v.homesBuilt.push('coop','barn');
    for(const key of ['cow','goat','sheep','chicken','rabbit'])v.herd['animal_'+key]={fed:day,stock:1,days:4,bond:3,growing:0};
    const before=JSON.stringify(v.herd);
    s.hour=16;people.farm(s,0);s.hour=17;
    let herd;
    for(let tick=1;tick<180;tick++){
      herd=farm.residents(s,people.farm(s,tick/10)).filter(a=>a.kind==='animal');
      assert.equal(herd.length,5);
      for(const a of herd){
        assert.equal(a.lunarMood,mood);
        assert.ok(farm.animalClear(a.x/1536,a.y/1024,a,s),a.bodyId);
      }
    }
    assert.ok(herd.every(a=>a.behavior===(day===49?'look':'rest')));
    s.hour=18;
    const all=people.farm(s,18);
    assert.ok(!farm.residents(s,all).some(a=>a.kind==='animal'));
    const indoors=['coop','barn'].flatMap(id=>farm.residents(s,all,rooms.planos[id]));
    assert.equal(indoors.length,5);
    assert.ok(indoors.every(a=>a.lunarMood===mood));
    assert.equal(JSON.stringify(v.herd),before);
  }
});

test('V20 · distância, vigor, intervalo, recarga e fechamento único da vigília',()=>{
  let s=field();s.hour=18;s.scene='farm';s.x=s.y=.01;
  N.tick(s,.1);
  const a=N.threat(s);
  assert.ok(a.pos&&!a.near);assert.match(N.repel(s),/Aproxime/);
  s.x=a.pos.x;s.y=a.pos.y;s.energy=1;
  assert.match(N.repel(s),/vigor/);assert.equal(s.energy,1);
  s.energy=30;assert.match(N.repel(s),/mais um/);assert.equal(s.energy,28);
  assert.match(N.repel(s),/Aguarde/);s=reload(s);
  assert.equal(N.threat(s).hits,1);assert.match(N.repel(s),/Aguarde/);
  N.tick(s,1.01);assert.match(N.repel(s),/salvo/);assert.equal(s.energy,26);
  assert.equal(N.threat(s),undefined);assert.ok(N.flash(s).win);
  s=reload(s);assert.equal(N.repel(s),undefined);
  sleep(s);N.dawn(s);
  assert.equal(s.village.nyx.watch,undefined);
  assert.deepEqual(s.village.nyx.last.lost,[]);assert.equal(s.village.nyx.traces,3);
  assert.ok(reload(s).village.plots[a.index].seed);
});
test('V20 · o relógio anda fora da fazenda e conserva a primeira perda da alcateia',()=>{
  const s=field(30);s.hour=18;s.scene='farm';N.tick(s,.1);
  const first=N.threat(s).index;
  s.scene='town';N.tick(s,37);assert.equal(N.threat(s),undefined);
  s.scene='farm';
  for(let i=0;i<2;i++){
    const a=N.threat(s);assert.notEqual(a.index,first);
    s.x=a.pos.x;s.y=a.pos.y;N.tick(s,1.1);N.repel(s);N.tick(s,1.1);N.repel(s);
  }
  assert.equal(N.threat(s),undefined);
  sleep(s);assert.deepEqual(s.village.nyx.last.lost,[first]);
  assert.equal(s.village.plots[first].seed,null);
});
test('V20 · sem ameaça na primeira estação, campo pequeno ou com defesa suficiente',()=>{
  for(const s of [field(10,21),field(9),field()]){
    s.scene='farm';s.hour=18;
    if(s.day===49&&s.village.plots.filter(p=>p.seed).length===10)s.village.nyx.armed.bell=49;
    N.tick(s,.3);assert.equal(s.village.nyx.watch,undefined);
  }
  const s=field();s.hour=18;N.tick(s,.3);
  s.village.nyx.watch.waves[0].hits=3;assert.equal(N.valid(s.village),false);
});

test('V20 · colher e replantar não transfere o ataque à nova planta',()=>{
  const s=field();s.scene='farm';s.hour=18;N.tick(s,.1);
  const i=s.village.index=N.threat(s).index,p=s.village.plots[i];
  p.age=3;E.dispatch(s,'v:plots:harvest');assert.equal(p.seed,null);
  s.bag.item_seed_wheat=1;E.dispatch(s,'v:plots:seed:item_seed_wheat');
  const loaded=reload(s);assert.equal(N.threat(loaded),undefined);
  sleep(loaded);assert.equal(loaded.village.plots[i].seed,'item_seed_wheat');
});
test('V20 · uma pá não redireciona a alcateia ao sulco adjacente',()=>{
  const s=field(30);s.scene='farm';s.hour=18;N.tick(s,.1);
  const v=s.village,w=v.nyx.watch;
  w.waves.forEach((a,i)=>a.index=11+i);
  const before=w.waves.map(a=>v.plots[a.index]);
  N.retire(v,10,true);v.plots.splice(10,1);
  assert.ok(w.waves.every((a,i)=>v.plots[a.index]===before[i]));
  assert.ok(N.valid(v));
});
