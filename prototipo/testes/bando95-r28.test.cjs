'use strict';
const fs=require('node:fs'),path=require('node:path');
const base=path.join(__dirname,'../evidencia/pos-correcoes'),source=()=>fs.readFileSync(path.join(base,'campanha-45-r27/partida-final.json'),'utf8');
function replay(E,A,raw,dt,defense){
  const s=E.carregar('teste',{getItem:()=>raw}),a=s.adv;
  s.scene='cave';a.floor=95;
  const f=a.visited[a.run+'-95'],start=a.clock;
  const knight=f.enemies.find(e=>e.id==='159-95-e3'),other=f.enemies.find(e=>e.id==='159-95-e2');
  const add=Object.values(a.visited).flatMap(f=>f.enemies).find(e=>e.type==='enemy_undead_shambler');
  const shambler={...add,id:'159-95-e20-add3-0',type:add.type,level:95,uses:1,contactAt:0,pending:null,dead:false};
  f.enemies=[knight,shambler,other];f.shots=[];
  Object.assign(s,{x:.5703703703703715,y:.611986821831597,hp:82,energy:1.46});
  for(const [e,dx,dy,next] of [[knight,20,0,0],[shambler,-18,0,.65],[other,0,54,30]]){
    Object.assign(e,{x:s.x+dx/3072,y:s.y+dy/2048,next:start+next,uses:1,pending:null,contactAt:0});
  }
  const events=[],inputs=[],seen=new WeakSet();let retreat=false;
  for(let i=0;i<Math.ceil(3/dt)&&!a.dead;i++){
    if(defense&&knight.pending&&!inputs.length){
      if(defense==='andar'){retreat=true;inputs.push({t:a.clock-start,action:'andar para cima'});}
      else{a.heading='right';inputs.push({t:a.clock-start,action:A.act(s,'av:block')});}
    }
    if(retreat){
      const from={x:s.x,y:s.y};
      a.heading='up';PisoCaverna.move(s,s.x,s.y-121*A.speed(s)*dt/2048,f.nodes,f.enemies);
      A.stepTrap(s,from);
    }
    A.tick(s,dt);
    for(const ev of A.effects(s)){
      if(seen.has(ev))continue;seen.add(ev);
      if(!['windup','release','impact','deflect'].includes(ev.kind))continue;
      const e=f.enemies.find(o=>o.id===ev.actor);if(!e)continue;
      events.push({kind:ev.kind,id:e.id,art:ev.art,t:+(a.clock-start).toFixed(3),amount:ev.amount,guarded:!!ev.guarded,
        planned:e.pending?+(e.pending.at-start).toFixed(3):null,follow:!!e.pending?.follow});
    }
  }
  return {dt,defense,hp:s.hp,position:[s.x,s.y],events,inputs};
}
const out=path.join(base,'campanha-45-r28/bando95');
function check(rows,assert){
  for(const r of rows.filter(r=>!r.defense)){
    const contacts=r.events.filter(e=>e.kind==='impact');
    const sword=contacts.filter(e=>e.art==='voidGreatsword'),zombie=contacts.find(e=>e.art==='action_undead_shambler_special');
    assert.equal(sword.length,2);assert.ok(zombie);
    assert.ok(sword.every(e=>Math.abs(e.t-zombie.t)>=.38-1e-6));
  }
  for(const r of rows.filter(r=>r.defense==='andar'))assert.ok(r.hp>rows.find(q=>!q.defense&&q.dt===r.dt).hp);
}
module.exports={replay,check,source,out};
module.exports.browser=async({load,evaluate,assert,errors})=>{
  await load();const rows=await evaluate('[.025,.15].flatMap(dt=>[false,true,"andar"].map(d=>('+replay.toString()+')(Estado,Aventura,'+JSON.stringify(source())+',dt,d)))');
  check(rows,assert);assert.deepEqual(errors,[]);
  fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'chromium.json'),JSON.stringify(rows,null,2));
};
if(require.main===module)require('node:test').test('uma criatura do 95 respeita os dois contatos anunciados do montante',()=>{
  const A=require('../aventura'),E=require('../estado');require('../aldeia');require('../mochila');
  const rows=[.025,.15].flatMap(dt=>[false,true,'andar'].map(d=>replay(E,A,source(),dt,d)));
  if(process.env.PROTO_BANDO95_EVIDENCIA){
    fs.mkdirSync(out,{recursive:true});
    fs.writeFileSync(path.join(out,process.env.PROTO_BANDO95_EVIDENCIA+'.json'),JSON.stringify(rows,null,2));
  }
  check(rows,require('node:assert/strict'));
});
