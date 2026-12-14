'use strict';
const fs=require('node:fs'),path=require('node:path');
function watch(){
  const probe=window.novaProbe={hits:[]},tick=Aventura.tick,seen=new WeakSet();
  Aventura.tick=function(s,dt){
    const a=s.adv,plan=a.pendingSpell,active=plan?.id==='senya_rupture';
    probe.barrier=a.spellBarrier?.points||0;
    if(probe.track&&s.scene==='cave'){
      const f=a.visited[a.run+'-'+a.floor],dist=e=>Math.hypot((e.x-s.x)*3072,(e.y-s.y)*2048);
      const e=f.enemies.filter(e=>e.hp>0&&!e.sealed).sort((l,r)=>dist(l)-dist(r))[0];
      if(e){
        const path=Mundo.path({nodes:f.nodes},s,e),p=path.find(p=>dist(p)>10)||e;
        const dx=(p.x-s.x)*3072,dy=(p.y-s.y)*2048;
        probe.direction=Math.abs(dx)>Math.abs(dy)?(dx>0?'d':'a'):(dy>0?'s':'w');
        probe.distance=dist(e);
      }
    }
    if(active){
      const floors=a.visited[a.run+'-'+a.floor];
      probe.before={origin:plan.origin,hp:s.hp,mana:s.mana,clock:a.clock,
        foes:floors.enemies.filter(e=>e.hp>0&&!e.sealed).map(e=>({id:e.id,hp:e.hp,
          distance:Math.hypot((e.x-plan.origin.x)*3072,(e.y-plan.origin.y)*2048),visible:Aventura.sight(s,plan.origin,e)})).filter(e=>e.distance<175)};
    }
    const out=tick.call(this,s,dt);
    if(active&&!a.pendingSpell){
      for(const e of Aventura.effects(s)){
        if(e.art!=='senya_rupture'||seen.has(e))continue;
        seen.add(e);
        if(e.kind==='magic')probe.radius=e.radiusPx;
        if(e.kind==='impact')probe.hits.push({target:e.target,amount:e.amount});
      }
      probe.after={hp:s.hp,mana:s.mana,clock:a.clock};probe.done=true;
    }
    return out;
  };
}
module.exports=async({load,evaluate,click,press,walk,until,assert,errors})=>{
  const base=path.join(__dirname,'../evidencia/pos-correcoes'),dir=path.join(base,'campanha-45-r24/nova');
  fs.mkdirSync(dir,{recursive:true});
  const mode=process.env.PROTO_NOVA_R24;
  const source=mode==='aproximacao'?'arco-68-filacterio.json':'mago-aproximacao-lich.json';
  const save=fs.readFileSync(path.join(base,'campanha-45-r23',source),'utf8');
  await load();
  await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(save)+')');
  await evaluate('('+watch.toString()+')()');
  const prepare=async id=>{
    await press('k','KeyK');await until('!!document.querySelector("#prepared-spell")');
    await evaluate("(()=>{const b=document.querySelector('#prepared-spell');b.value="+JSON.stringify(id)+";b.dispatchEvent(new Event('change',{bubbles:true}));})()");
    await press('Escape','Escape');
  };
  await click('#start');
  if(mode==='barreira'||mode==='aproximacao'){
    await prepare('spell_arcane_barrier');await press('f','KeyF');await until('novaProbe.barrier>0',30);
  }
  await prepare('senya_rupture');
  if(mode==='aproximacao'){
    await evaluate('novaProbe.track=true');await until('!!novaProbe.direction');
    for(let i=0;i<80;i++){
      const {direction,distance}=await evaluate('({direction:novaProbe.direction,distance:novaProbe.distance})');
      if(distance<92)break;
      await walk(direction,95);
    }
    await evaluate('novaProbe.track=false');
  }
  await press('f','KeyF');await until('novaProbe.done');
  const result=await evaluate('novaProbe');
  assert.equal(errors.length,0);
  const name=['antes','barreira','aproximacao'].includes(mode)?mode:'depois';
  fs.writeFileSync(path.join(dir,name+'.json'),JSON.stringify({source,...result},null,2));
  console.log(name,result.radius,result.before.foes.filter(e=>e.distance<=64&&e.visible).length,result.hits);
};
