'use strict';
// PROTO_RUN_ESCOLAS=1 node prototipo/testes/navegador.cjs
module.exports=async function({evaluate,until,assert,errors,press,click,sleep,fs,path,out,capture,load,viewport,stored,walk}){
 await viewport(1440,900);
 const setup=await evaluate(`(()=>{
  const s=Estado.novo(),random=Math.random;let seed=713;
  try{Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);Aventura.preset(s,'av-magic');}
  finally{Math.random=random;}
  s.intro=-1;s.tutorial=false;
  const a=s.adv,f=a.visited[a.run+'-'+a.floor];
  a.right='weapon_staff_apprentice';a.durability[a.right]=50;
  s.village.companions={npc_pip:-1};s.village.party=['npc_pip'];s.village.companionXp={npc_pip:10800};a.allyMode='pair';
  a.slots=['J1','S20','A1','M05'].map(id=>{
   const d=Grimorio.catalog[id];a.ranks[d.storage]=2;return d.action;
  });
  a.grimPractice={J1:40,S20:40,A1:40,M05:40};
  if(!Estado.salvar(s,'campanha'))throw Error('save de controle');
  return {floor:a.floor,seed:a.world,count:f.enemies.length,hp:s.hp,mana:s.mana,energy:s.energy,actions:a.slots};
 })()`);
 console.log(setup);
 const start=async()=>{
  await load();
  await evaluate(`(()=>{
   const tick=Aventura.tick,dispatch=Estado.dispatch,seen=new WeakSet();
   window.evts=[];window.inputs=[];
   Estado.dispatch=(s,id)=>{const msg=dispatch(s,id);inputs.push([id,msg]);return msg};
   Aventura.tick=(s,dt)=>{
    const result=tick(s,dt);window.runState=s;
    for(const ev of Aventura.effects(s)){
     if(seen.has(ev))continue;seen.add(ev);
     evts.push([s.adv.clock,ev.kind,ev.code||ev.art,ev.ally||ev.actor,ev.amount]);
    }
    return result;
   };
  })()`);
  await click('#start');await until('!!window.runState');
 };
 const read=()=>evaluate(`(()=>{
  const s=runState,a=s.adv,f=a.visited[a.run+'-'+a.floor];
  return {t:a.clock,x:s.x,y:s.y,hp:s.hp,energy:s.energy,mana:s.mana,floor:a.floor,team:s.village.party,mode:a.allyMode,
   reason:a.allyReason,slots:a.slots,practice:a.grimPractice,dead:a.dead,kills:f.enemies.filter(e=>!e.hp).map(e=>e.id),
   near:f.enemies.filter(e=>e.hp&&!e.sealed&&Aventura.sight(s,s,e)).map(e=>[e.type,e.hp,Math.round((e.x-s.x)*3072),Math.round((e.y-s.y)*2048)]).sort((a,b)=>Math.hypot(a[2],a[3])-Math.hypot(b[2],b[3])).slice(0,3)};
 })()`);
 await start();
 const first=await read();
 await until('runState.adv.clock>1.1');
 await press('1','Digit1');await sleep(380);await capture('run-escolas-lobo');
 await until('runState.adv.clock>2.5');
 await press('3','Digit3');await sleep(270);await capture('run-escolas-selo');
 await until('runState.adv.clock>3.25');
 async function aim(){
   const target=(await read()).near[0];
   if(!target)return;
   const [,,x,y]=target;
   await walk(Math.abs(x)>Math.abs(y)?x>0?'d':'a':y>0?'s':'w',120);
 }
 await aim();await press('2','Digit2');await sleep(255);await capture('run-escolas-bosque');
 await sleep(165);await aim();await press('4','Digit4');await sleep(230);await capture('run-escolas-fogo');
 for(let i=0;i<7;i++){
   await sleep(490);await aim();
   const canGuard=await evaluate("runState.adv.cooldowns[Grimorio.catalog.A1.action]<=runState.adv.clock");
   if(canGuard)await press('3','Digit3');
   else await press('x','KeyX');
 }
 await capture('run-escolas-combate');
 const battle=await read();
 const record=await evaluate(`({
   inputs,hero:evts.filter(v=>v[1]==='grim'&&v[3]==='player').map(v=>v[2]),
   ally:evts.filter(v=>v[1]==='grimPulse'&&v[3]==='npc_pip').map(v=>v[2]),
   wolf:evts.filter(v=>v[1]==='impact'&&v[3]==='J1').length,
   combo:evts.some(v=>v[1]==='grimPulse'&&v[2]==='S20'&&evts.some(w=>w[0]===v[0]&&w[2]==='link')),
   effects:evts.filter(v=>v[1]==='grimPulse'&&['J1','S20','A1','M05'].includes(v[2])).map(v=>v[2])
 })`);
 console.log(battle,record,errors.slice(0,2));
 assert.equal(battle.dead,false);assert.ok(battle.kills.length);
 assert.deepEqual(new Set(record.hero),new Set(setup.actions));
 assert.deepEqual(new Set(record.effects),new Set(['J1','S20','A1','M05']));
 assert.ok(record.ally.length&&record.wolf&&record.combo);
 await start();
 const resumed=await read();
 await capture('run-escolas-retomada');
 assert.equal(resumed.floor,battle.floor);
 assert.deepEqual(resumed.slots,battle.slots);assert.deepEqual(resumed.team,battle.team);
 assert.equal(resumed.mode,battle.mode);
 assert.ok(battle.kills.every(id=>resumed.kills.includes(id)));
 assert.deepEqual(resumed.practice,battle.practice);
 assert.equal(errors.length,0,JSON.stringify(errors.slice(0,2)));
 fs.writeFileSync(path.join(out,'run-escolas.json'),JSON.stringify({setup,first,record,battle,resumed},null,2)+'\n');
 console.log('PASS · quatro escolas, Pip, invocação, dupla, baixas, recarga da campanha',resumed.kills.length);
};
