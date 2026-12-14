'use strict';
const fs=require('node:fs'),path=require('node:path');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors}){
  const results=[],output=path.join('prototipo','evidencia','pos-correcoes','saque-lotado.json');
  for(const full of [false,true]){
    await load();
    const drops=Object.keys(results[0]?.bag||{});
    await evaluate(`(()=>{
      const s=Estado.novo();s.adv.world=713;Aventura.preview(s,'enemies','enemy_goblin_scrounger');
      s.intro=-1;s.tutorial=false;s.bag={};s.pack=Array(40).fill(null);
      if(${full})for(const id of Object.keys(AldeiaDados.items).filter(id=>!${JSON.stringify(drops)}.includes(id)).slice(0,40))s.bag[id]=1;
      Mochila.sync(s);const a=s.adv,e=a.visited[a.run+'-'+a.floor].enemies[0];
      e.hp=1;s.x=e.x-.004;s.y=e.y;a.clock=80;return Estado.salvar(s,'teste');
    })()`);
    await click('#secondary');await label('Retomar a última cópia de teste');await until("document.querySelector('#shade').hidden");
    await press('x','KeyX');
    await until("Estado.carregar('teste').adv.kills.enemy_goblin_scrounger===1");
    const snapshot=()=>evaluate(`(()=>{const s=Estado.carregar('teste');return {xp:s.xp,kills:s.adv.kills,filled:s.pack.filter(Boolean).length,bag:s.bag,deliveries:s.deliveries||{},feedback:s.history[0].msg};})()`);
    const after=await snapshot();await load();const reloaded=await snapshot();assert.deepEqual(reloaded,after);results.push(after);
  }
  assert.equal(results[1].filled,40);assert.deepEqual(results[1].deliveries,results[0].bag);assert.equal(results[1].xp,results[0].xp);
  assert.match(results[1].feedback,/Saque aguardando retirada/);assert.deepEqual(errors,[]);
  fs.writeFileSync(output,JSON.stringify(results,null,2));
};
