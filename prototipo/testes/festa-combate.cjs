'use strict';
module.exports=async function({viewport,load,evaluate,click,label,press,sleep,capture,until,assert,errors}){
  await viewport(412,820);await load();
  await evaluate(`(()=>{
    const s=Estado.novo();s.intro=-1;s.tutorial=false;s.day=56;s.hour=10;s.scene='town';Object.assign(s,{x:BarracaFestival.spot.x,y:BarracaFestival.spot.y});
    Aldeia.act(s,'v:festival:enroll');const p=Aldeia.festivalCheckpoint(s);Object.assign(s,{x:p.x,y:p.y});
    Aldeia.act(s,'v:festival:bout');const foe=s.adv.festivalMatch.arena.enemies[0];s.x=foe.x-.005;s.y=foe.y;
    Estado.salvar(s,'teste');
  })()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  await until("document.getElementById('place').textContent.includes('Arena do portão')");
  await capture('pos-correcoes/torneio-portao');
  for(let i=0;i<12;i++){await press('x','KeyX');await sleep(280);}
  await until("!document.getElementById('place').textContent.includes('Arena do portão')");
  assert.deepEqual(errors,[]);console.log('Duelo retomado e vencido no Chromium a 412 × 820.');
};
