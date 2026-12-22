'use strict';
const assert=require('node:assert/strict');
const lutar=require('./luta.cjs');
const fights=new Set();
module.exports=function epilogo(s,{end,pip,n,book,escort}){
  let raw;
  s=structuredClone(s);
  const storage={getItem:()=>raw??null,setItem:(_,data)=>raw=data};
  function reload(){
    Mochila.sync(s);
    assert.ok(Estado.salvar(s,'teste',storage),'salvar '+end);
    s=Estado.carregar('teste',storage);assert.equal(s?.adv.ending,end);
    assert.equal(s.village.continuity.book,book);assert.equal(s.village.continuity.escort,escort);
    assert.ok(EncontrosMoradores.absent(s.village,'npc_corvus'));
  }
  const act=id=>Estado.dispatch(s,id);
  const available=id=>Aldeia.actions(s,id.split(':')[1]).some(a=>a.id===id&&!a.disabled);
  const vact=id=>{assert.ok(available(id),id);return act(id);};
  function meet(id){
    const place=RotinasCidade.plan(s,id).place;
    s.scene=place==='town'?'town':'interior';s.house=place;
    if(s.village.chosen!==id)vact('v:residents:choose:'+id);
  }
  function choose(id,key='next'){
    const p=Continuidade.current(s);assert.equal(p?.id,id);
    assert.ok(Continuidade.answer(s,id,key));assert.ok(!Continuidade.answer(s,id,key));
    return p;
  }
  assert.equal(Continuidade.current(s),undefined);
  s.bag.item_material_wood=2;
  reload();Aldeia.advanceHours(s,24);s.hour=11;
  assert.equal(choose('letter').who,pip?'pip':'gruta');
  reload();
  const scene=choose('council');
  if(end==='seal')assert.equal(scene.who,s.village.flags.liora_morta?'gruta':'liora');
  if(end==='use')choose('sale',n?'refuse':'alloy');
  choose('dario',pip?'farm':'orlan');choose('house');
  if(end==='seal'){
    choose('watch',n?'leave':'fence');
    assert.equal(s.bag.item_material_wood||0,n?2:0);
  }
  reload();
  if(pip){
    s.scene='farm';s.x=620/1500;s.y=.282;
    assert.match(vact('v:well:dario'),/“/);
  }else{
    meet('npc_orlan');assert.match(vact('v:residents:say:after_dario'),/janela/);
  }
  s.scene='town';s.house=null;
  const corruption=s.adv.corruption||0,barrier=s.adv.barrier;
  act('av:aftermath');assert.equal(s.adv.epilogueDay,s.day);
  assert.match(act('av:aftermath'),/amanhã/);
  if(end==='protect'){
    assert.ok(s.bag.item_consumable_agua_viva);vact('v:shrine:seeds');assert.ok(!available('v:shrine:seeds'));
  }else if(end==='seal'){
    assert.ok(s.adv.sealNext);assert.equal(s.adv.barrier,barrier+30);
  }else{
    assert.equal(s.adv.corruption,corruption+1);
    assert.equal(available('v:shrine:sell'),!n);
    if(!n){const gold=s.gold;vact('v:shrine:sell');assert.equal(s.gold,gold+80);assert.ok(!available('v:shrine:sell'));}
    assert.ok(!available('v:shrine:listen'));
    if(!s.village.flags.liora_morta){meet('npc_liora');vact('v:residents:say:after_song');assert.ok(s.village.epilogue.refusal);}
    else assert.ok(!s.village.epilogue.refusal);
    meet('npc_mara');vact('v:residents:say:after_permit');s.scene='town';s.house=null;reload();
    if(book==='open'){
      vact(n?'v:shrine:listen':'v:shrine:withdraw');assert.ok(!available('v:shrine:listen'));
    }
  }
  for(const p of s.village.plots.slice(0,3))Object.assign(p,{tilled:true,seed:'item_seed_wheat',watered:false});
  if(end==='seal'&&pip)Object.assign(s.village.plots[0],{watered:true,mulch:true});
  Aldeia.advanceHours(s,24);
  if(end==='use'){
    assert.ok(!available('v:shrine:listen'));
    assert.equal(s.village.epilogue.permit,book==='open'&&n?'spent':'withdrawn');
  }
  if(end==='seal'){
    choose('report');assert.equal(s.village.epilogue.raid,n?(pip?'trampled':'tracks'):'safe');
    assert.equal(s.village.plots[0].watered,pip&&!n);
    assert.equal(s.village.plots[0].seed,'item_seed_wheat');
    Aldeia.advanceHours(s,6*24);choose('watch','leave');
  }else assert.equal(s.village.plots.filter(x=>x.watered).length,end==='protect'?1:2);
  reload();assert.ok(!Continuidade.current(s));
  assert.equal(s.village.epilogue.dario,pip?'farm':'orlan');
  assert.ok(Aventura.actions(s,'shrine').some(x=>x.id==='av:aftermath'&&!x.disabled));
  if(fights.has(end))return;
  // Arena isolada. Equipamento igual, barreira ampliada e reposição entre tentativas.
  const arena=Estado.novo();Aventura.preset(arena,'av-end');
  arena.adv.ending=end;arena.village.epilogue=s.village.epilogue;arena.day=s.day;
  s=arena;act('av:ithryndor');
  if(end!=='protect'){
    const a=s.adv,f=a.visited[a.run+'-101'],e=f.enemies.find(x=>x.type==='boss_ithryndor');
    for(const x of f.enemies)if(x!==e)x.hp=0;
    const phases=new Set([e.phase]);a.barrier=100000;
    for(let i=0;i<20&&!a.branchDone;i++){
      a.durability[a.right]=100;s.energy=100;s.hp=100;
      lutar(s,e,()=>{},{slots:[],recuar:0,pocao:0},{habilidades:{}});
      phases.add(e.phase);
    }
    assert.equal(phases.size,end==='seal'?1:4);
  }
  assert.ok(s.adv.branchDone);choose('dragon');assert.ok(!Aventura.actions(s,'shrine').find(x=>x.id==='av:ithryndor'));
  raw=undefined;Mochila.sync(s);assert.ok(Estado.salvar(s,'teste',storage));
  s=Estado.carregar('teste',storage);assert.ok(s.adv.branchDone);assert.ok(!Continuidade.current(s));
  fights.add(end);
};
