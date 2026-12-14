'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
function instrument(){
  const test=window.mage80={casts:[],uses:[],incoming:[],bossHits:[],phases:[],walkPx:0,jumpsPx:0};
  const act=Aventura.act,tick=Aventura.tick;
  Aventura.act=function(s,id){
    const before=s.mana,result=act(s,id);
    if(before>s.mana)test.casts.push({id,t:s.adv.clock,cost:before-s.mana});
    return result;
  };
  Aventura.tick=function(s,dt){
    const a=s.adv,f=a.visited[a.run+'-'+a.floor],boss=f.enemies.find(o=>o.boss),before=s.hp;
    const stats=()=>({t:a.clock,hp:s.hp,mana:s.mana,stock:s.bag.item_consumable_potion_hp_small||0,
      boss:boss.hp,phase:boss.phase,dead:a.dead,casting:!!a.pendingSpell,alive:f.enemies.filter(o=>o.hp>0).length,x:s.x,y:s.y});
    const prevBoss=boss.hp;
    test.first??={...stats(),party:f.enemies.map(o=>[o.id,o.hp]),level:s.level,slots:a.slots,spell:a.spell};
    const previous=test.last,result=tick(s,dt);
    test.live=s;
    const last=test.last=stats();
    if(previous){const d=Math.hypot((last.x-previous.x)*3072,(last.y-previous.y)*2048);if(d>18)test.jumpsPx+=d;else test.walkPx+=d;}
    if(!test.phases.length||test.phases.at(-1).phase!==boss.phase)test.phases.push({t:a.clock,phase:boss.phase,hp:boss.hp});
    if(s.hp<before)test.incoming.push({t:a.clock,loss:before-s.hp});
    if(boss.hp<prevBoss)test.bossHits.push({t:a.clock,loss:prevBoss-boss.hp});
    return result;
  };
}
function decision(move,canDrink){
  const m=mage80,s=m.live,a=s.adv,f=a.visited[a.run+'-'+a.floor],enemies=f.enemies.filter(o=>o.hp>0),boss=f.enemies.find(o=>o.boss);
  const last=m.last,id='item_consumable_potion_hp_small';
  if(last.dead||!last.boss)return {end:true};
  if(canDrink&&s.hp<=85&&s.bag[id]){
    const before=s.hp,stock=s.bag[id];
    document.querySelector('#quickHud button[title="Atalho 1"]').click();
    if(s.hp>before&&(s.bag[id]||0)===stock-1)m.uses.push({t:a.clock,hp:s.hp-before});
  }
  const available=a.pendingSpell?[]:Aventura.actions(s,'battle').filter(o=>!o.disabled);
  const index=['av:magic','av:slot:0','av:slot:1','av:slot:3'].findIndex(cmd=>available.some(o=>o.id===cmd));
  let direction='';
  if(move){
    const dist=(p,q)=>Math.hypot((p.x-q.x)*3072,(p.y-q.y)*2048);
    const threats=enemies.map(e=>e.pending).filter(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y));
    function score(p){
      let value=-Math.abs(dist(p,boss)-84)*1.2;
      for(const e of enemies)value-=Math.max(0,66-dist(p,e))*.8;
      for(const t of threats)value-=3*(t.safeRadiusPx?Math.max(0,dist(p,t)-t.safeRadiusPx+5):Math.max(0,(t.radiusPx||40)+6-dist(p,t)));
      if(!Aventura.sight(s,p,boss))value-=90;
      return value;
    }
    let best=score(s)+.8;
    for(const [dir,dx,dy] of [['a',-1,0],['d',1,0],['w',0,-1],['s',0,1],['aw',-.707,-.707],['as',-.707,.707],['dw',.707,-.707],['ds',.707,.707]]){
      for(const step of [8,16,24,32]){
        const p={x:s.x+dx*step/3072,y:s.y+dy*step/2048};
        if(!PisoCaverna.clear(p.x,p.y,f.nodes)||!enemies.every(e=>PisoCaverna.separado(p,e)))break;
        const value=score(p);
        if(value>best){best=value;direction=dir;}
      }
    }
  }
  return {direction,key:a.pendingSpell?'':['f','1','2','4'][index]||'x',uses:m.uses.length,t:a.clock};
}
module.exports=async({c,load,evaluate,click,press,sleep,until,assert,errors})=>{
  const tactic=process.env.PROTO_MAGA_R27,move=tactic==='reposicionar',extended=process.env.PROTO_MAGA_LONGA_R27==='1',duration=extended?240:150;
  assert.ok(move||tactic==='parada');
  const base=path.join(__dirname,'../evidencia/pos-correcoes'),out=path.join(base,'campanha-45-r27/maga');
  fs.mkdirSync(out,{recursive:true});
  const source=fs.readFileSync(path.join(base,'campanha-45-r25/antes-da-radial-spell_ice_nova.json'),'utf8');
  const rows=[],sourceHash=crypto.createHash('sha256').update(source).digest('hex');
  for(const limit of extended?[12]:[2,12,12,2]){
    await load();await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(source)+')');
    await evaluate('('+instrument.toString()+')()');await click('#start');await until('!!mage80.first');
    const initial=await evaluate('mage80.first');
    let held='',uses=0;
    async function setKeys(next){
      for(const k of held)if(!next.includes(k))await c('Input.dispatchKeyEvent',{type:'keyUp',key:k,code:'Key'+k.toUpperCase()});
      for(const k of next)if(!held.includes(k))await c('Input.dispatchKeyEvent',{type:'keyDown',key:k,code:'Key'+k.toUpperCase()});
      held=next;
    }
    for(;;){
      const v=await evaluate('('+decision.toString()+')('+move+','+(uses<limit)+')');
      if(v.end||v.t-initial.t>=duration)break;
      uses=v.uses;await setKeys(v.direction);
      if(v.key)await press(v.key,/^[0-9]$/.test(v.key)?'Digit'+v.key:'Key'+v.key.toUpperCase());
      await sleep(110);
    }
    await setKeys('');
    const run=await evaluate('(()=>{const {live,...report}=mage80;return report})()');
    assert.ok(run.uses.length<=limit);assert.deepEqual(errors,[]);
    assert.ok(run.last.dead||run.last.boss<=0||run.last.t-run.first.t>=duration);
    if(rows.length)assert.deepEqual(run.first,rows[0].first);
    rows.push({limit,...run});fs.writeFileSync(path.join(out,tactic+(extended?'-240s':'')+'.json'),JSON.stringify({sourceHash,tactic,duration,rows},null,2));
    console.log(tactic,limit,run.uses.length,run.last.dead,run.last.boss,(run.last.t-initial.t).toFixed(2));
  }
};
module.exports.decision=decision;
