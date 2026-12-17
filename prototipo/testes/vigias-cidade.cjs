'use strict';
// PROTO_VIGIAS=1 node prototipo/testes/navegador.cjs
module.exports=async({c,load,evaluate,viewport,click,label,until,capture,press,sleep,assert,errors})=>{
  await c('Page.addScriptToEvaluateOnNewDocument',{source:`
    let mundo;Object.defineProperty(window,'Mundo',{get:()=>mundo,set:m=>{
      mundo=m;const original=m.mount;m.mount=(canvas,api)=>{window.partida=api.state;return original(canvas,api);};
    }});`});
  await viewport(960,720);await load();
  await evaluate(`(()=>{const s=Estado.novo();Object.assign(s,{scene:'town',x:630/1250,y:52/833,hour:12,intro:-1,tutorial:false});Estado.salvar(s,'teste')})()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  await until('window.partida?.()?.scene==="town" && document.querySelector("#shade").hidden');
  assert.ok(await evaluate('partida().y*833>=72'));
  for(const [id,x,y,hour,msg] of [
    ['norte',632,91,12,'galeria norte'],['ruinas',124,202,12,'sob guarda'],
    ['rio',81,421,12,'desabamento'],['dia',1156,269,12,'20h'],['noite',1156,269,23,'']
  ]){
    await evaluate(`Object.assign(partida(),{x:${x}/1250,y:${y}/833,hour:${hour},day:21});partida().village.flags.nyx=true;1`);
    await sleep(450);await capture('cidade-nyx-'+id,'png');
    await press('e','KeyE');await sleep(180);
    const notice=await evaluate('document.querySelector("#toast").textContent');
    console.log(id,notice);
    if(msg)assert.ok(notice.includes(msg),notice);
    else{
      assert.equal(await evaluate('document.querySelector("#shade").dataset.panel'),'market');
      assert.equal(await evaluate('partida().village.shop'),'shop_yael');
      const before=await evaluate('partida().gold');
      await capture('cidade-nyx-compras','png');
      await click('[data-pair-source="shop"][data-pair-item="item_seed_shadowroot"]');
      await click('[data-shop-buy="v:market:lunar:item_seed_shadowroot"]');
      assert.equal(await evaluate('partida().bag.item_seed_shadowroot'),1);
      assert.equal(await evaluate('partida().gold'),before-25);
    }
  }
  await load();await click('#secondary');await label('Mercado noturno');
  await until('document.querySelector("#shade").dataset.panel==="market"');
  await click('#close');await sleep(450);
  const spot=await evaluate('[partida().x*1250,partida().y*833,partida().day,partida().hour]');
  console.log('Jornada noturna',spot);
  assert.ok(Math.hypot(spot[0]-1153,spot[1]-262)<6&&spot[2]===21&&spot[3]===23);
  await capture('cidade-nyx-inicio','png');
  await evaluate(`(()=>{const s=partida();s.scene='interior';s.house='House_Residential_2';s.village.room='bedroom';
    const bed=Mundo.interiorGeo(s).furniture.find(p=>p.name.startsWith('bed_'));
    s.x=bed.x/1536;s.y=(bed.y+36)/1024;window.zzz=0;
    const draw=HabitantesAnimados.sono;HabitantesAnimados.sono=(...args)=>{zzz++;draw(...args)};
  })()`);
  await until('window.zzz>0');await capture('cidade-sono','png');
  assert.deepEqual(errors,[]);
};
