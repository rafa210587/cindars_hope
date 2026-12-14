'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const A=require('../aventura'),F=require('../piso-caverna');
function duel(round,range,mode){
  const s=JSON.parse(fs.readFileSync('prototipo/evidencia/pos-correcoes/campanha-45-r'+round+'/partida-final.json','utf8'));
  const a=s.adv,original={run:a.run,level:s.level,weapon:a.right,spell:a.spell};
  s.scene='cave';a.floor=40;const key=a.run+'-40';
  // Só esta cópia recria o oponente para repetir o encontro na mesma planta.
  delete a.visited[key];A.view(s);const f=a.visited[key],e=f.enemies.find(x=>x.type==='enemy_glacier_maw');
  f.enemies=[e];f.trap=false;const foeHp=e.hp;
  let pos=null;
  for(let i=0;i<32;i++){
    const t=Math.PI*i/16,p={x:e.x+Math.cos(t)*range/3072,y:e.y+Math.sin(t)*range/2048};
    if(F.clear(p.x,p.y,f.nodes)&&A.sight(s,p,e)){pos=p;break;}
  }
  assert.ok(pos);Object.assign(s,pos);a.heading='up';a.target=e.id;a.grace=0;a.guard=0;
  s.hp=A.limits(s).hp||100;s.energy=100;s.mana=100;
  const hp=s.hp,start=a.clock,seen=new Set(),events=[];
  let death=null,firstDamage=null;
  for(let n=0;n<480&&e.hp>0&&!a.dead;n++){
    const t=n/32,before=e.hp;
    if(mode==='atacar'){
      if(n%12===0)A.act(s,'av:light');
      if(n%32===0)A.act(s,'av:magic');
    }
    if(e.pending&&e.pending.at-a.clock<=.18){
      if(mode==='guardar'&&a.guard<=a.clock)A.act(s,'av:block');
      if(mode==='esquivar')A.act(s,'av:dodge');
    }
    if(e.hp<before&&firstDamage===null)firstDamage=t;
    if(e.hp<=0){death=t;break;}
    const pre=e.hp;A.tick(s,1/32);
    if(e.hp<pre&&firstDamage===null)firstDamage=t+1/32;
    if(e.hp<=0)death=t+1/32;
    for(const v of A.effects(s)){
      if(seen.has(v))continue;seen.add(v);
      if(v.actor===e.id&&['windup','release','impact','deflect'].includes(v.kind))events.push({t:+(a.clock-start).toFixed(3),kind:v.kind,art:v.art,damage:v.amount||0});
    }
  }
  return {round,...original,range,mode,foeHp,firstDamage,death,hpLost:hp-s.hp,events};
}
const rows=[3,4].flatMap(r=>[36,144,280].flatMap(p=>['atacar','parado','guardar','esquivar'].map(m=>duel(r,p,m))));
assert.ok(rows.every(r=>r.foeHp===70));
for(const round of [3,4]){
  const mid=rows.filter(r=>r.round===round&&r.range===144);
  const active=mid.find(r=>r.mode==='atacar');
  assert.equal(active.events[0].art,'action_glacier_maw_special');
  assert.ok(active.events.some(e=>e.kind==='release'&&e.t<active.death));
  assert.ok(mid.find(r=>r.mode==='guardar').hpLost<mid.find(r=>r.mode==='parado').hpLost);
  assert.equal(mid.find(r=>r.mode==='esquivar').hpLost,0);
}
console.log(JSON.stringify(rows,null,2));
