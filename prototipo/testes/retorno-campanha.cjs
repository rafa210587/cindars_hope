'use strict';
const fs=require('node:fs'),path=require('node:path');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors}){
  const folder=path.join('prototipo','evidencia','pos-correcoes');
  fs.mkdirSync(folder,{recursive:true});
  const townSave=()=>evaluate("Estado.carregar('campanha')");
  await click('#start');await label('Continuar');await label('Pular introdução');await click('#dismiss');
  await press('m','KeyM');await label('Cindar’s Hope');await press('m','KeyM');await label('Mercado');
  await until("!document.querySelector('#shade').hidden && document.querySelector('#shade').dataset.panel==='market'",400);
  await label('Aguardar 1 hora');await label('Aguardar 1 hora');await label('Escolher comerciante');await label('Banca de armas e armaduras');
  const wallet=(await townSave()).gold;await label('Arco básico');const afterBow=(await townSave()).gold;
  await label('Comprar · Flecha de madeira ×10');const bought=await townSave();
  assert.equal(wallet-afterBow,35);assert.equal(afterBow-bought.gold,20);assert.equal(bought.bag.item_ammo_arrow_wood,10);
  await load();
  const rows=await evaluate(`(()=>{
    const s=Estado.novo(),rows=[];s.scene='cave';s.adv.world=713;
    for(let depth=1;depth<=101;depth++){
      s.adv.floor=depth;Aventura.view(s);
      if(depth!==1&&depth!==101&&depth%5)continue;
      const start=performance.now(),saved=Estado.salvar(s),ms=performance.now()-start;
      const copy=Estado.salvar(JSON.parse(JSON.stringify(s)),'teste'),snap=JSON.stringify(s.adv.visited);
      const restored=slot=>JSON.stringify(Estado.carregar(slot)?.adv.visited)===snap;
      rows.push({depth,saved,copy,ms,campaignIntact:restored('campanha'),copyIntact:restored('teste')});
    }
    return rows;
  })()`);
  assert.ok(rows.every(r=>r.saved&&r.copy&&r.copyIntact&&r.campaignIntact));
  await evaluate(`(()=>{
    const s=Estado.novo();Aventura.preset(s,'av-death');s.scene='cave';s.adv.dead=false;
    s.hp=5;s.adv.world=713;s.adv.clock=20;s.adv.grace=0;s.intro=-1;s.tutorial=false;
    const e=s.adv.visited[s.adv.run+'-'+s.adv.floor].enemies[0];s.x=e.x;s.y=e.y;
    e.next=0;s.adv.target=e.id;Estado.salvar(s,'teste');
  })()`);
  const resume=async()=>{await click('#secondary');await label('Retomar a última cópia de teste');};
  await resume();await until("document.querySelector('#shade').dataset.panel==='corpse'&&!document.querySelector('#shade').hidden",700);
  assert.ok(await evaluate("Estado.carregar('teste').adv.dead"));
  await load();await resume();await label('Despertar na Fonte');
  const recovery=await evaluate("(()=>{const s=Estado.carregar('teste');return {hp:s.hp,dead:s.adv.dead,scene:s.scene,corpse:s.adv.corpse.floor}})()");
  assert.ok(!recovery.dead&&recovery.hp>0);assert.equal(recovery.scene,'town');assert.deepEqual(errors,[]);
  fs.writeFileSync(path.join(folder,'retorno-campanha.json'),JSON.stringify({wallet,afterBow,remaining:bought.gold,rows,recovery},null,2));
};
