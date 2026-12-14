'use strict';
const fs=require('node:fs'),path=require('node:path');
module.exports=async function({c,viewport,load,evaluate,click,label,press,sleep,capture,until,assert,errors,tournament=false}){
  const code=tournament?'torneio':'caravana',dayOfFestival=tournament?56:21,goal=tournament?3:2;
  const file=tournament?'torneio-organico':'caravana-organica';
  const log=[],started=Date.now(),out=path.join('prototipo','evidencia','pos-correcoes',file+'.json');
  const snap=()=>evaluate(`(()=>{const s=Estado.carregar('campanha'),m=s.adv.festivalMatch,r=s.village.events.fq_${code}_y1;
    return {day:s.day,scene:s.scene,x:s.x,y:s.y,hp:s.hp,energy:s.energy,mana:s.mana,level:s.level,gold:s.gold,wins:r?.wins||0,enrolled:!!r,done:!!r?.done,
      stage:m?.stage,foe:m?.arena.enemies[0].id,foeHp:m?.arena.enemies[0].hp,fx:m?.arena.enemies[0].x,fy:m?.arena.enemies[0].y};})()`);
  async function record(label){const state=await snap();log.push({label,seconds:Math.round((Date.now()-started)/1000),...state});fs.writeFileSync(out,JSON.stringify(log,null,2));console.log(label,state.day,state.scene,state.wins,state.gold);return state;}
  async function close(){if(await evaluate('!document.querySelector("#shade").hidden'))await click('#close');}
  async function map(name){await close();await press('m','KeyM');await label(name);}
  async function panel(id){await until('!document.querySelector("#shade").hidden&&document.querySelector("#shade").dataset.panel==='+JSON.stringify(id),1000);}
  async function held(key,code,ms){await c('Input.dispatchKeyEvent',{type:'keyDown',key,code});await sleep(ms);await c('Input.dispatchKeyEvent',{type:'keyUp',key,code});}
  await viewport(412,820);await click('#start');await label('Continuar');await label('Pular introdução');await click('#dismiss');
  assert.equal((await record('Campanha nova')).day,1);await map('Descanso');await panel('bed');
  for(let day=2;day<=dayOfFestival;day++){await label('Dormir até amanhã');assert.equal((await snap()).day,day);}
  await record((dayOfFestival-1)+' noites na cama da fazenda');await map('Cindar’s Hope');await until("Estado.carregar('campanha').scene==='town'");
  const event=await evaluate('AldeiaDados.festivals['+dayOfFestival+'].name');
  await map(event);await panel('festival');await label('Participar · '+event);assert.ok((await record('Inscrição na barraca')).enrolled);
  for(let stage=0;stage<goal;stage++){
    const name=(tournament?'Arena do portão · duelo ':'Escolta da carga · ')+(stage+1)+'/'+goal;await map(name);await panel('festival');await label(name);
    const match=await record((tournament?'Duelo ':'Emboscada ')+(stage+1));assert.equal(match.stage,stage);
    if(stage===(tournament?1:0)){
      await load();await click('#start');await until("document.getElementById('place').textContent==="+JSON.stringify(tournament?'Arena do portão':'Estrada da caravana'));
      assert.equal((await record('Retomada pelo menu inicial')).foe,match.foe);
    }
    for(let i=0;i<70;i++){
      await press('x','KeyX');await sleep(220);const s=await snap();if(s.scene==='town')break;
      const dx=(s.fx-s.x)*3072,dy=(s.fy-s.y)*2048;
      if(Math.abs(dx)>24)await held(dx>0?'d':'a',dx>0?'KeyD':'KeyA',Math.min(280,Math.abs(dx)*4));
      if(Math.abs(dy)>18)await held(dy>0?'s':'w',dy>0?'KeyS':'KeyW',Math.min(210,Math.abs(dy)*4));
      if(i%5===0)await press('f','KeyF');
    }
    assert.equal((await record('Retorno ao posto '+(stage+1))).wins,stage+1);
  }
  await map(event);await panel('festival');const before=(await snap()).gold;
  await label('Entregar · '+event);const done=await record('Recompensa recebida na praça');assert.ok(done.done);assert.equal(done.gold-before,tournament?70:60);
  await capture('pos-correcoes/'+file+'-entrega');assert.deepEqual(errors,[]);
};
