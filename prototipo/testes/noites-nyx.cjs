'use strict';
// Cópia isolada pré-V18. Só a montagem inicial define a noite e os cultivos.
module.exports=async({load,viewport,evaluate,click,label,press,until,stored,capture,assert,errors})=>{
  await viewport(1152,760);await load();
  await evaluate(`(()=>{
    const s=Estado.novo(),v=s.village;
    Object.assign(s,{intro:-1,tutorial:false,x:680/1500,y:431/1000,day:49,hour:19});
    v.lastDay=s.day;v.weather='Sol';
    for(const p of v.plots)Object.assign(p,{seed:'item_seed_wheat',age:1,tilled:true,watered:true});
    for(let i=0;i<500;i++){s.adv.world=i;if(NoitesNyx.omen(s)==='rare')break;}
    delete v.nyx;
    if(!Estado.salvar(s,'teste'))throw Error('A cópia de teste não foi salva.');
  })()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  const hidden='document.querySelector("#shade").hidden';
  const has=text=>'document.querySelector("#panelBody").innerText.includes('+JSON.stringify(text)+')';
  async function openWatch(){
    await press('m','KeyM');await until('document.querySelector("#panelBody details")!==null');
    await click('#panelBody details summary');await label('Vigília de Nyx · proteção da lavoura');
  }
  await until(hidden);
  await openWatch();await until(has('Risco atual'));
  await capture('nyx-vigilia');
  await label('Tocar o sino contra as sombras');await until(has('Nenhuma perda prevista'));
  assert.equal((await stored('teste')).village.nyx.armed.bell,49);
  await press('Escape','Escape');if(!await evaluate(hidden))await click('#close');
  await until(hidden);await press('m','KeyM');await label('Descanso');
  await until(has('Dormir até amanhã'),600);await until(has('Proteção suficiente'));
  await label('Dormir até amanhã');
  const after=await stored('teste');
  assert.equal(after.day,50);assert.equal(after.village.nyx.last.stopped,true);
  assert.equal(after.village.plots.filter(p=>p.seed).length,10);
  if(!await evaluate(hidden))await click('#close');
  await openWatch();await until(has('Defesa bem-sucedida'));
  await label('Recolher vestígios ×3');await until('!'+has('Recolher vestígios'));
  const end=await stored('teste');
  assert.equal(end.village.nyx.traces,0);assert.equal(end.bag.item_material_fiber,3);
  await load();
  await evaluate(`(()=>{
    const s=Estado.novo(),v=s.village;
    Object.assign(s,{intro:-1,tutorial:false,day:49,hour:18.1,scene:'farm'});
    v.lastDay=s.day;v.weather='Sol';
    for(const p of v.plots)Object.assign(p,{seed:'item_seed_wheat',age:1,tilled:true,watered:true});
    for(const [i,p] of v.plots.entries()){
      p.seed='item_seed_'+['sunpepper','wheat','brigandini_grape'][i%3];
      p.age=Aldeia.cropDays(p.seed);
    }
    for(let i=1;i<500;i++){s.adv.world=i;if(NoitesNyx.omen(s)==='rare')break;}
    const target=FazendaVisual.location(NoitesNyx.plan(s,49).lost[0],s);
    s.x=target.x;s.y=target.y+.045;
    if(!Estado.salvar(s,'teste'))throw Error('Falha ao montar a vigília');
    const read=Estado.carregar;
    Estado.carregar=(...args)=>{const r=read(...args);if(args[0]==='teste')window.guard=r;return r;};
  })()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  await until('window.guard && NoitesNyx.threat(guard)?.near');
  await until('NoitesNyx.threat(guard).left<32');
  await capture('nyx-v20-ataque','png');
  await press('f','KeyF');await until('NoitesNyx.threat(guard)?.hits===1');
  await until('NoitesNyx.threat(guard)?.remaining===0');
  await press('f','KeyF');await capture('nyx-v20-pulso','png');
  assert.equal((await stored('teste')).village.nyx.watch.waves[0].hits,2);
  assert.equal(await evaluate('NoitesNyx.scene(guard).stopped'),true);
  await load();
  await evaluate(`(()=>{
    const s=Estado.novo(),v=s.village;
    Object.assign(s,{intro:-1,tutorial:false,day:99,hour:11,scene:'farm'});
    v.lastDay=s.day;v.weather='Sol';
    for(const [i,p] of v.plots.entries()){
      const seed='item_seed_'+['winter_leek','snow_radish','ember_berry'][i%3];
      Object.assign(p,{seed,age:i<5?2:Aldeia.cropDays(seed),tilled:true,watered:true});
    }
    const pos=FazendaVisual.location(7,s);
    s.x=pos.x;s.y=pos.y+.053;
    if(!Estado.salvar(s,'teste'))throw Error('Montagem de Gelo');
  })()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  await until(hidden);await until('document.querySelector("#date").textContent.includes("Gelo")');
  await capture('gelo-v20','png');
  assert.deepEqual(errors,[]);
  console.log('Nyx · Chrome · cópia pré-V18, sino, trajeto até a cama, 10 cultivos protegidos e 3 fibras.');
};
