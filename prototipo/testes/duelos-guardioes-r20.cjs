'use strict';
const ateImpacto=require('./ate-impacto.cjs');
const fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r20/duelos');
const raw=fs.readFileSync(path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r19/preparo-36-entrada.json'),'utf8');
function sample(E,A,P,raw,depth,fraction,mode){
  const s=E.carregar('teste',{getItem:()=>raw}),a=s.adv;
  if(depth!==a.floor)A.act(s,'av:check:'+depth);
  const f=a.visited[a.run+'-'+depth],e=f.enemies.find(e=>e.boss);
  const width=3072,height=2048;
  for(const foe of f.enemies)if(foe!==e)foe.sealed=true;
  const near=Array.from({length:16},(_,i)=>({x:e.x+Math.cos(i*Math.PI/8)*36/width,y:e.y+Math.sin(i*Math.PI/8)*36/height})).find(p=>P.clear(p.x,p.y,f.nodes)&&A.sight(s,p,e));
  if(!near)throw Error('Contato inacessível');
  Object.assign(s,near);Object.assign(a,{conflict:null,grace:0,barrier:0,guard:0,target:e.id,dot:null,fonteExposure:null});
  f.trap=false;f.shots=[];e.hp=Math.ceil(e.maxHp*fraction);e.next=a.clock;e.pending=null;
  s.hp=100;s.energy=100;a.heading=e.x>s.x?'right':'left';const clock=a.clock,oldHp=e.hp;
  ateImpacto(s,'av:light');
  const releases=[],windups=[],phaseAfterBlow=e.phase;let result=null;
  const seen=new WeakSet();
  for(let i=0;i<160&&!a.dead;i++){
    const before={x:s.x,y:s.y,hp:s.hp};A.tick(s,.025);
    if(e.pending&&!seen.has(e.pending)){
      seen.add(e.pending);windups.push({...e.pending});
      if(mode==='sair'&&e.pending.radiusPx){
        const ev=e.pending;
        const safe=Array.from({length:24},(_,j)=>({x:ev.x+Math.cos(j*Math.PI/12)*(ev.radiusPx+20)/width,y:ev.y+Math.sin(j*Math.PI/12)*(ev.radiusPx+20)/height})).find(p=>P.clear(p.x,p.y,f.nodes)&&A.sight(s,p,e));
        if(safe)Object.assign(s,ev.safeRadiusPx?{x:e.x,y:e.y}:safe);
      }
    }
    for(const ev of A.effects(s)){
      if(seen.has(ev))continue;seen.add(ev);
      if(ev.actor===e.id&&ev.kind==='release'){releases.push({art:ev.art,time:+(a.clock-clock).toFixed(2),hp:s.hp});result={before,after:{x:s.x,y:s.y,hp:s.hp},eye:e.coreExposed>a.clock,confusion:a.confusedUntil>a.clock,adds:f.enemies.filter(x=>x.id.includes('-add')).length};}
    }
    if(releases.length)break;
  }
  return {depth,fraction,mode,build:a.right,armor:a.worn.armor,maxHp:e.maxHp,hit:oldHp-e.hp,phaseAfterBlow,phase:e.phase,windups,releases,result};
}
function run(samples){fs.mkdirSync(dir,{recursive:true});const name=process.argv[2]||'ciclos-depois';fs.writeFileSync(path.join(dir,name+'.json'),JSON.stringify(samples,null,2));console.table(samples.map(r=>({floor:r.depth,fraction:r.fraction,phase:r.phase,action:r.releases[0]?.art,loss:r.result?.before.hp-r.result?.after.hp})));}
if(require.main===module){const E=require('../estado'),A=require('../aventura'),P=require('../piso-caverna');require('../aldeia');require('../mochila');run([80,90].flatMap(d=>[1,.73,.41].map(h=>sample(E,A,P,raw,d,h,'parado'))));}
module.exports={sample,raw,dir};
