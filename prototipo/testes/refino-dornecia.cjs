'use strict';
module.exports=async({c,load,viewport,evaluate,click,label,press,walk,capture,until,stored,sleep,assert,errors})=>{
  await viewport(412,820);
  await c('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
  async function start(setup){
    await load();
    await evaluate(`(()=>{const s=Estado.novo();s.intro=-1;s.tutorial=false;Aldeia.init(s);${setup};Estado.salvar(s,'teste')})()`);
    await click('#secondary');await label('Retomar a última cópia de teste');await sleep(400);
  }
  const near=text=>until(`document.querySelector('#near').textContent.includes('${text}')`,40);
  const map=async name=>{await press('m','KeyM');await label(name,'#panelBody .linkset button');};
  const arrived=panel=>until(`!document.querySelector('#shade').hidden&&document.querySelector('#shade').dataset.panel==='${panel}'`,480);
  const cross=to=>until(`Estado.carregar('teste').scene==='${to}'`,480);
  if(process.env.PROTO_PERCURSO){
    await start("s.scene='farm';s.hour=8");await map('Canteiros');await arrived('plots');
  }else{
    await start("s.scene='farm';s.x=625/1500;s.y=.379");
    await near('Canteiro');await capture('refino-plantio');await click('#near');
  }
  await label('Preparar a terra');await label('Plantar Semente de trigo');await label('Regar');
  await press('Escape','Escape');
  const plots=(await stored('teste')).village.plots;
  assert.ok(plots[0].watered);assert.ok(!plots[1].watered);
  await capture('refino-rega');
  if(process.env.PROTO_PERCURSO){
    await map('Estrada de Cindar’s Hope');await cross('town');await map('Mercado');await arrived('market');
    const offer='[data-pair-item="item_seed_wheat"]',buy='[data-shop-buy="v:market:buy:item_seed_wheat"]';
    await click(offer);assert.ok(await evaluate(`document.querySelector('${buy}').disabled`));
    await label('Aguardar 1 hora');await click(offer);
    const before=await stored('teste');await click(buy);
    const after=await stored('teste');assert.ok(after.gold<before.gold);
    assert.ok(after.bag.item_seed_wheat>(before.bag.item_seed_wheat||0));
    console.log('Mercado',after.village.shop,before.gold,after.gold);
    await press('Escape','Escape');await map('Estrada da fazenda');await cross('farm');
    await map('Canteiros');await arrived('plots');
    assert.ok((await stored('teste')).village.plots[0].watered);
    assert.deepEqual(errors,[]);console.log('PASS · plantio, viagem, loja fechada, compra e retorno');return;
  }
  await start("s.scene='farm';s.x=1396/1500;s.y=.446");
  await near('Estrada');await click('#near');await sleep(420);
  const town=await stored('teste');assert.equal(town.scene,'town');assert.ok(Math.abs(town.y-.848)<.002);
  await capture('refino-chegada');
  await c('Input.dispatchKeyEvent',{type:'keyDown',key:'s',code:'KeyS'});
  try{await near('Estrada');}finally{await c('Input.dispatchKeyEvent',{type:'keyUp',key:'s',code:'KeyS'});}
  await click('#near');await sleep(420);
  const farm=await stored('teste');assert.equal(farm.scene,'farm');assert.ok(Math.abs(farm.x-1336/1500)<.002);
  await start(`s.scene='interior';s.house='House_Residential_2';s.hour=12;s.day=1;
    const a=HabitantesAnimados.interior(s,performance.now()/1000,Mundo.interiorGeo(s),()=>true).find(n=>n.key==='npc_renko');
    s.x=(a.x+19)/1536;s.y=(a.y+5)/1024`);
  await near('Renko');await click('#near');await label('Conversar com '+await evaluate('AldeiaDados.people.npc_renko.name'));
  await capture('refino-renko');
  if(process.env.PROTO_LOCAL_HTTP)await until("document.querySelector('.talk-face').src.startsWith('blob:')");
  assert.ok(await evaluate("document.querySelector('#toast').hidden"));
  assert.ok((await stored('teste')).village.friend.npc_renko>0);
  await start("Aventura.preset(s,'av-end');s.scene='farm';s.x=.17;s.y=.46");
  await near('Fonte');await click('#near');
  await click('.source-choice summary');await click('.source-choice button');
  const choice=(await stored('teste')).adv.confirm;
  assert.ok(choice.startsWith('ending:'));await label('Voltar sem confirmar');
  assert.ok(!(await stored('teste')).adv.ending);
  await click('.source-choice summary');await click('.source-choice button:nth-of-type(2)');
  assert.notEqual((await stored('teste')).adv.confirm,choice);
  await label('Voltar sem confirmar');assert.ok(!(await stored('teste')).adv.ending);
  for(const dual of [false,true]){
    await start(`Aventura.preset(s,'av-cave');const a=s.adv;a.visited[a.run+'-'+a.floor].enemies=[];
      if(${dual}){a.left='weapon_dagger_copper';a.durability[a.left]=50;a.ranks.melee_dual_wield_flow=3;}`);
    await evaluate('(()=>{const tick=Aventura.tick;Aventura.tick=(s,dt)=>{window.live=s;return tick(s,dt)}})()');
    await until('!!window.live');
    const hits=await evaluate(`new Promise(resolve=>{
      const a=live.adv, begin=performance.now(),hits=[];
      function input(){
        if(!(a.cooldowns.weapon>a.clock)){
          const t=performance.now(),energy=live.energy;
          document.querySelector('[data-touch-action="light"]').click();
          if(a.cooldowns.weapon>a.clock)hits.push([Math.round(t-begin),Math.round(1000*(a.cooldowns.weapon-a.clock)),energy-live.energy]);
        }
        if(hits.length===5||performance.now()-begin>5000)resolve(hits);else requestAnimationFrame(input);
      }input()})`);
    console.log({dual,hits});assert.equal(hits.length,5);
    for(const [,ms,cost] of hits){assert.equal(ms,dual?246:320);assert.equal(Math.round(cost),8);}
  }
  assert.deepEqual(errors,[]);console.log('PASS · cultivo, estrada nos dois sentidos, Renko e cadência');
};
