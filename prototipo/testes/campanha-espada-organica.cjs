'use strict';
const fs=require('node:fs'),path=require('node:path');
module.exports=async function({click,label,press,evaluate,load,capture,sleep,assert,errors}){
  const folder='pos-correcoes',out=path.join('prototipo','evidencia',folder,'campanha-espada-organica.json');
  const log=[],start=Date.now();
  const snapshot=()=>evaluate(`(()=>{const s=Estado.carregar('campanha'),a=s.adv,f=a.visited[a.run+'-'+a.floor],n=(f?.enemies||[]).filter(e=>e.hp>0&&!e.sealed).map(e=>({type:e.type,hp:e.hp,id:e.id,d:Math.round(Math.hypot((s.x-e.x)*3072,(s.y-e.y)*2048))})).sort((p,q)=>p.d-q.d)[0];return {scene:s.scene,floor:a.floor,day:s.day,world:a.world,weapon:a.right,hp:s.hp,energy:Math.round(s.energy),xp:s.xp,level:s.level,points:a.points,rank:a.ranks.melee_iron_grip||0,damage:Aventura.stats(s).find(r=>r.id==='lightDamage').value,integrity:a.durability[a.right],kills:Object.values(a.kills).reduce((x,y)=>x+y,0),nearest:n,dead:a.dead,history:s.history[0]?.msg};})()`);
  async function record(label,state){const row={label,seconds:Math.round((Date.now()-start)/1000),...state};log.push(row);fs.writeFileSync(out,JSON.stringify(log,null,2));console.log(row.seconds,label,state.level,state.xp,state.hp,state.history);}
  async function close(){if(await evaluate('!document.querySelector("#shade").hidden'))await click('#close');}
  async function walk(name){await close();await press('m','KeyM');await label(name);}
  await click('#start');await label('Continuar');await label('Pular introdução');await click('#dismiss');
  let s=await snapshot();await record('Nova campanha',s);assert.equal(s.weapon,'weapon_sword_iron');
  await walk('Caverna');await walk('Combate');let lastRoute=Date.now(),trainedAt=null,previousKills=0;
  while(Date.now()-start<570000){
    s=await snapshot();
    if(s.dead){await record('Derrota',s);break;}
    if(s.kills>previousKills){previousKills=s.kills;await record('Abate confirmado',s);}
    if(s.points>0&&!s.rank){
      await close();await press('u','KeyU');await click('#tree-melee');await click('#skill-melee_iron_grip');
      await record('Antes do treino',await snapshot());await label('Treinar Pegada de Ferro');
      s=await snapshot();await record('Depois do treino',s);assert.equal(s.rank,1);trainedAt=s.kills;await capture(folder+'/campanha-espada-treino');await close();await walk('Combate');lastRoute=Date.now();
    }
    if(trainedAt!==null&&s.kills>trainedAt)break;
    const panel=await evaluate('document.querySelector("#shade").hidden?"":document.querySelector("#shade").dataset.panel');
    if(panel==='descent'){await label('Descer ao andar '+(s.floor+1));await close();await walk('Combate');lastRoute=Date.now();continue;}
    if(panel)await close();
    if(!s.nearest){await walk('Descer um andar');await sleep(1200);continue;}
    if(s.nearest.d<150){await press('x','KeyX');await sleep(450);}
    else if(Date.now()-lastRoute>3800){await walk('Combate');lastRoute=Date.now();await sleep(300);}
    else await sleep(250);
  }
  const final=await snapshot();await record('Antes de reabrir',final);
  await load();await click('#start');const saved=await snapshot();await record('Depois de reabrir',saved);
  for(const key of ['rank','points','level','world','kills','xp','weapon'])assert.equal(saved[key],final[key],key);
  assert.deepEqual(errors,[]);
};
