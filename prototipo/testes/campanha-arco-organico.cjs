'use strict';
const fs=require('node:fs'),path=require('node:path');
module.exports=async function({click,label,press,until,evaluate,capture,sleep,assert,errors}){
  const folder='pos-correcoes',out=path.join('prototipo','evidencia',folder,'campanha-arco-organico.json');
  const log=[],start=Date.now();
  async function sample(action){
    const state=await evaluate(`(()=>{const s=Estado.carregar('campanha'),a=s.adv;return {scene:s.scene,day:s.day,hour:s.hour,gold:s.gold,hp:s.hp,energy:s.energy,xp:s.xp,level:s.level,weapon:a.right,arrows:s.bag.item_ammo_arrow_wood||0,floor:a.floor,world:a.world,kills:a.kills,dead:a.dead,tilled:s.village.plots.filter(p=>p.tilled).length,history:s.history[0]?.msg};})()`);
    log.push({action,seconds:+((Date.now()-start)/1000).toFixed(1),...state});fs.writeFileSync(out,JSON.stringify(log,null,2));
    console.log(action,state.scene,state.gold,state.arrows,state.xp,state.history);return state;
  }
  async function close(){if(await evaluate('!document.querySelector("#shade").hidden'))await click('#close');}
  async function map(name){await close();await press('m','KeyM');await label(name);}
  async function visit(name,panel){await map(name);await until('!document.querySelector("#shade").hidden&&document.querySelector("#shade").dataset.panel==='+JSON.stringify(panel),950);}
  await click('#start');await label('Continuar');await label('Pular introdução');await click('#dismiss');
  await sample('Nova campanha');
  await visit('Canteiros','plots');await label('Preparar a terra');assert.ok((await sample('Preparar a terra')).tilled>0);
  await capture(folder+'/campanha-arco-fazenda');
  await map('Cindar’s Hope');await visit('Mercado','market');
  await label('Aguardar 1 hora');await label('Aguardar 1 hora');await label('Escolher comerciante');await label('Banca de armas e armaduras');
  await label('Arco básico');await label('Comprar · Flecha de madeira ×10');await label('Comprar · Flecha de madeira ×10');
  const bought=await sample('Comprar arco e vinte flechas');assert.equal(bought.gold,25);assert.equal(bought.arrows,20);
  await capture(folder+'/campanha-arco-banca');
  await close();await press('i','KeyI');await label('Equipamento e reparo');await label('Principal · Arco básico');assert.equal((await sample('Equipar arco comprado')).weapon,'weapon_bow_basic');
  await map('Fazenda');await map('Caverna');const entering=await sample('Entrar no andar 1');
  await map('Combate');
  let current=entering;
  for(let i=0;i<90&&!current.dead&&current.arrows>0&&!Object.values(current.kills).some(n=>n>0);i++){
    await sleep(250);
    const closeEnough=await evaluate(`(()=>{const s=Estado.carregar('campanha'),a=s.adv,f=a.visited[a.run+'-'+a.floor];return !!f?.enemies.some(e=>e.hp>0&&!e.sealed&&Math.hypot((e.x-s.x)*3072,(e.y-s.y)*2048)<460&&Aventura.sight(s,s,e));})()`);
    if(closeEnough||await evaluate("document.querySelector('#shade').dataset.panel==='battle'&&!document.querySelector('#shade').hidden")){
      await press('x','KeyX');await sleep(490);current=await sample('Disparo pelo comando normal');
    }else if(i%12===11){current=await sample('Aproximação ao combate');}
  }
  await capture(folder+'/campanha-arco-caverna');const end=await sample('Fim da sondagem');
  assert.ok(Object.values(end.kills).some(n=>n>0)&&end.xp>entering.xp&&end.arrows<entering.arrows);
  assert.deepEqual(errors,[]);
};
