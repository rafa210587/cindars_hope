'use strict';

// Uma cópia isolada percorre o vale pelo mapa de viagem e usa os painéis de campanha.
module.exports=async function({c,load,viewport,evaluate,press,click,label,until,stored,record,assert,errors}){
  await viewport(412,780);
  await c('Page.addScriptToEvaluateOnNewDocument',{source:`
    let mundo;Object.defineProperty(window,'Mundo',{get:()=>mundo,set(api){
      mundo=api;const mount=api.mount;
      api.mount=(cv,game)=>{window.estadoDoPercurso=game.state;return mount(cv,game);};
    }});
  `});
  await load();
  await evaluate(`(()=>{
    const s=Estado.novo();
    Object.assign(s,{scene:'farm',x:1035/1500,y:.328,hour:9,intro:-1,tutorial:false});
    Aldeia.init(s);s.village.index=6;s.village.water=0;s.bag.item_seed_wheat=3;
    s.village.homesBuilt.push('greenhouse');
    for(let i=0;i<4;i++)s.village.plots.push({...s.village.plots[0]});
    s.village.herd.animal_cow={};
    Estado.salvar(s,'teste');
  })()`);
  async function resume(){
    await click('#secondary');await label('Retomar a última cópia de teste');
    await until('document.querySelector("#shade").hidden');
  }
  async function visit(name,panel){
    if(!await evaluate('document.querySelector("#shade").hidden'))await click('#close');
    await press('m','KeyM');await label(name);
    await until('!document.querySelector("#shade").hidden && document.querySelector("#shade").dataset.panel==='+JSON.stringify(panel),360);
  }
  async function option(prefix){
    const title=await evaluate('Array.from(document.querySelectorAll("#panelBody button"),b=>b.firstChild?.textContent.trim()).find(t=>t?.startsWith('+JSON.stringify(prefix)+'))');
    assert.ok(title,prefix);await label(title);
  }
  await resume();
  await visit('Baú','chest');
  await evaluate(`(()=>{const input=document.querySelector('[data-chest-side="bag"] input');input.value='1';input.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  await click('#chest-transfer-confirm');
  const box=(await stored('teste')).village.chest;
  assert.equal(Object.values(box).reduce((a,b)=>a+b,0),1);
  await visit('Canteiros','plots');await label('Preparar a terra');await option('Plantar ');
  const planted=await stored('teste'),seed=planted.village.plots[6].seed;
  const plot=await evaluate('FazendaVisual.location(6)');
  assert.ok(Math.hypot((planted.x-plot.x)*1500,(planted.y-plot.y)*1000)<15,'preparo junto ao canteiro escolhido');
  assert.ok(seed);
  const waterTrip=async()=>{await visit('Pesca','water');await label('Encher o regador');};
  if(process.env.PROTO_FILMAR_FAZENDA==='1')await record('fazenda-canteiro-ao-pier',waterTrip,Infinity);
  else await waterTrip();
  assert.equal((await stored('teste')).village.water,5);
  await visit('Canteiros','plots');await label('Regar');
  await visit('Criação de animais','animals');
  await click('#close');await press('m','KeyM');await label('Entrada da estufa');
  await until("FazendaVisual.room(estadoDoPercurso())==='greenhouse'",360);
  await visit('Descanso','bed');
  await evaluate('window.dispatchEvent(new Event("pagehide"))');
  const s=await stored('teste');
  assert.equal(await evaluate('FazendaVisual.room('+JSON.stringify({x:s.x,y:s.y})+')'),'farmhouse','cama em '+[s.x*1500,s.y*1000]);
  await load();await resume();
  const saved=await stored('teste');
  assert.deepEqual(saved.village.chest,box);
  assert.equal(saved.village.plots[6].seed,seed);assert.ok(saved.village.plots[6].watered);
  assert.equal(saved.village.water,4);assert.deepEqual(errors,[]);
  console.log('PASS · casa, baú, plantio, píer, rega, pasto, cama e recarga em 412 px');
};
