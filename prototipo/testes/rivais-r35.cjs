'use strict';
const fs=require('node:fs'),path=require('node:path'),{encounters}=require('./resumo-campanha.cjs');
module.exports=async function({evaluate,assert,errors}){
  const base=path.join(__dirname,'../evidencia/pos-correcoes'),source=path.join(base,'campanha-45-r34'),dir=path.join(base,'campanha-45-r35/atribuicao');
  fs.mkdirSync(dir,{recursive:true});
  const rows=name=>fs.readFileSync(path.join(source,name),'utf8').trim().split(/\r?\n/).map(JSON.parse);
  const observations=rows('confrontos.jsonl'),events=rows('eventos.jsonl').filter(r=>Number.isFinite(r.kills));
  const checkpoint=fs.readFileSync(path.join(source,'antes-da-radial-spell_ice_nova.json'),'utf8');
  await evaluate('window.beforeRivals='+checkpoint);
  const result=await evaluate('('+function(){
    const base=structuredClone(beforeRivals),a=base.adv;
    a.floor=78;base.scene='cave';const descent=Aventura.act(base,'av:down');
    const pair=a.conflict?.pair,ids=['188-79-e5','188-79-e53'],cases=[];
    for(const id of ids){
      const s=structuredClone(base),adv=s.adv,f=adv.visited['188-79'],victim=f.enemies.find(e=>e.id===id);
      const attacker=f.enemies.find(e=>e.hp>0&&pair.includes(e.type)&&e.type!==victim.type);
      f.enemies=[attacker,victim];victim.x=attacker.x;victim.y=attacker.y;victim.hp=1;
      s.x=.10;s.y=.88;adv.grace=adv.clock+10;adv.zone=null;adv.cast=null;adv.dot=null;
      const before={kills:adv.kills[victim.type],xp:s.xp,gold:s.gold,bag:JSON.stringify(s.bag),delivery:JSON.stringify(s.deliveries)};
      const report=Aventura.tick(s,.15);Estado.salvar(s,'teste');
      const restored=Estado.carregar('teste'),saved=restored.adv.visited['188-79'].enemies.find(e=>e.id===id);
      cases.push({id,species:victim.type,rival:attacker.type,expectedAttacker:attacker.id,attribution:saved.defeatedByRival,report,hp:saved.hp,dead:saved.dead,killDelta:adv.kills[victim.type]-before.kills,xpDelta:s.xp-before.xp,goldDelta:s.gold-before.gold,bagEqual:JSON.stringify(s.bag)===before.bag,deliveriesEqual:JSON.stringify(s.deliveries)===before.delivery,chestDrop:f.rivalLoot||null});
    }
    const s=structuredClone(base),adv=s.adv,f=adv.visited['188-79'],target=f.enemies.find(e=>e.id===ids[0]);
    f.enemies=[target];target.hp=1;s.x=target.x-.003;s.y=target.y;adv.target=target.id;adv.heading='right';
    adv.right='weapon_sword_steel';adv.conflict=null;adv.cooldowns={};adv.attackStepUntil=0;
    const xp=s.xp,level=s.level,count=adv.kills[target.type],prior={...s.bag},awaiting={...s.deliveries};
    const message=Aventura.act(s,'av:light'),changes=(now,previous)=>Object.fromEntries(Object.entries(now).filter(([k,n])=>n>(previous[k]||0)).map(([k,n])=>[k,n-(previous[k]||0)]));
    let earned=s.xp-xp;for(let l=level;l<s.level;l++)earned+=Aventura.nextXp(l);
    return {descent,world:a.world,run:a.run,visit:a.visits[79],pair,cases,playerControl:{message,xp:earned,levelBefore:level,levelAfter:s.level,credited:adv.kills[target.type]-count,bag:changes(s.bag,prior),deliveries:changes(s.deliveries,awaiting),rival:target.defeatedByRival||null}};
  }.toString()+')()');
  assert.deepEqual(result.pair,['enemy_mindbound_thrall','enemy_drow_arcane_adept']);assert.equal(result.visit,3);
  assert.equal(result.playerControl.credited,1,result.playerControl.message);assert.ok(result.playerControl.xp>0);assert.ok(Object.keys({...result.playerControl.bag,...result.playerControl.deliveries}).length,result.playerControl.message);assert.equal(result.playerControl.rival,null);
  const rivalMap=new Map();
  for(const c of result.cases){
    assert.equal(c.hp,0);assert.ok(c.dead);assert.equal(c.attribution,c.expectedAttacker);assert.equal(c.killDelta,0);assert.equal(c.xpDelta,0);assert.equal(c.goldDelta,0);assert.ok(c.bagEqual&&c.deliveriesEqual);assert.equal(c.chestDrop,null);
    const id='188-79/'+c.id,hit=observations.find(r=>r.id===id);assert.ok(hit);const idx=events.findIndex(e=>e.timestamp>=hit.time);
    const incl=events.slice(idx-1,idx+1).map(r=>({time:r.timestamp,activeMs:r.activeMs,kills:r.kills,xp:r.xp,gold:r.gold,action:r.action}));
    assert.equal(incl[1].kills,incl[0].kills);assert.equal(incl[1].xp,incl[0].xp);assert.equal(incl[1].gold,incl[0].gold);c.campaignWindow=incl;
    // The retained campaign excludes a player kill here, but never recorded the rival's instance ID.
    rivalMap.set(id,c.rival);
  }
  const all=encounters(observations,new Set()),reconciled=encounters(observations,new Set(),rivalMap);
  assert.equal(all.captured,279);assert.equal(reconciled.captured,277);assert.equal(reconciled.rivalDeaths.length,2);
  result.observed=all.observedDeaths;result.player=reconciled.captured;result.eligible=reconciled.eligible;
  fs.writeFileSync(path.join(dir,'chromium.json'),JSON.stringify(result,null,2));assert.deepEqual(errors,[]);console.log(JSON.stringify(result));
};
