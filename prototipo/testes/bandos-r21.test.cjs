'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const A=require('../aventura'),E=require('../estado');
require('../aldeia');require('../mochila');
const raw=fs.readFileSync(path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r20/saida/90-vitoria.json'),'utf8');
const restore=(value=raw)=>E.carregar('teste',{getItem:()=>value});
const floor=s=>s.adv.visited[s.adv.run+'-'+s.adv.floor];
function trace(s,seconds){
  const seen=new WeakSet(A.effects(s)),rows=[];
  for(let i=0;i<Math.round(seconds/.025)&&!s.adv.dead;i++){
    A.tick(s,.025);
    for(const ev of A.effects(s)){
      if(seen.has(ev))continue;seen.add(ev);
      if(ev.kind!=='windup'&&!(ev.kind==='impact'&&ev.target==='player'))continue;
      const actor=floor(s).enemies.find(e=>e.id===ev.actor);
      rows.push({kind:ev.kind,art:ev.art,id:ev.actor,time:s.adv.clock,at:actor?.contactAt,damage:ev.amount});
    }
  }
  return rows;
}
test('após o guardião, preparações novas têm espaço entre atacantes e combos antigos resolvem no prazo',()=>{
  const s=restore(),t=s.adv.clock;
  const saved=floor(s).enemies.filter(e=>e.pending).map(e=>({id:e.id,at:e.pending.at,art:e.pending.id}));
  const rows=trace(s,1.8),prep=rows.filter(e=>e.kind==='windup'),hits=rows.filter(e=>e.kind==='impact');
  assert.ok(prep.length>=3);
  for(const [i,p] of prep.entries())for(const q of prep.slice(i+1))assert.ok(Math.abs(q.at-p.at)>=.38-1e-6);
  for(const old of saved){
    const first=hits.find(x=>x.id===old.id&&x.art===old.art);
    assert.ok(first&&first.time>=old.at&&first.time-old.at<=.026);
  }
  const combo=hits.filter(x=>x.art==='action_veilkin_blademaster_special');
  assert.equal(combo.length,2);assert.ok(Math.abs(combo[1].time-combo[0].time-.32)<.026);
  assert.ok(s.hp>0&&s.hp<73);assert.ok(s.adv.clock-t>=1.79);
});
test('reabrir entre duas preparações preserva o ritmo do bando e a sequência de impactos',()=>{
  const s=restore();trace(s,.75);
  let saved;assert.ok(E.salvar(s,'teste',{getItem:()=>raw,setItem:(_,v)=>saved=v}));
  const copy=restore(saved);assert.deepEqual(floor(copy).enemies.map(e=>[e.id,e.pending,e.contactAt]),floor(s).enemies.map(e=>[e.id,e.pending,e.contactAt]));
  assert.deepEqual(trace(copy,1.3),trace(s,1.3));assert.equal(copy.hp,s.hp);
});
test('duas criaturas em alcance continuam a poder preparar juntas',()=>{
  const s=restore(),f=floor(s),foes=f.enemies.filter(e=>e.type==='enemy_veilkin_blademaster').slice(0,2);
  assert.equal(foes.length,2);f.enemies=foes;
  for(const [i,e] of foes.entries())Object.assign(e,{x:s.x+(i?16:-16)/3072,y:s.y,pending:null,next:0,uses:0});
  const moves=trace(s,.025).filter(e=>e.kind==='windup');
  assert.equal(moves.length,2);assert.equal(moves[0].time,moves[1].time);
});
