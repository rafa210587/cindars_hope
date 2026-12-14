'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
function observe(interval=0){
  const q=window.cura35={hits:[],ticks:[],uses:[],inputs:[]},act=Aventura.act,tick=Aventura.tick,seen=new WeakSet();
  q.state=s=>{
    const a=s.adv,f=a.visited[a.run+'-'+a.floor],boss=f.enemies.find(e=>e.boss),living=f.enemies.filter(e=>e.hp>0),dist=e=>Math.hypot((s.x-e.x)*3072,(s.y-e.y)*2048);
    const threats=living.filter(e=>e.pending&&dist(e)<150&&Aventura.sight(s,s,e)).map(e=>e.pending.at-a.clock).sort((x,y)=>x-y);
    return {t:a.clock,level:s.level,run:a.run,floor:a.floor,x:s.x,y:s.y,v:s.energy,mana:s.mana,hp:s.hp,maxHP:Aventura.limits(s).hp,stock:s.bag.item_consumable_potion_hp_small||0,
      dead:a.dead,boss:boss.hp,id:boss.id,phase:boss.phase,distance:dist(boss),dx:(boss.x-s.x)*3072,dy:(boss.y-s.y)*2048,visible:Aventura.sight(s,s,boss),weaponContact:Aventura.weaponTargetInReach(s,boss.id),
      target:a.target,cast:!!a.pendingSpell,nearby:living.filter(e=>dist(e)<150).length,threat:threats[0]??null,commands:s.adv.dead?[]:Aventura.actions(s,'battle').filter(r=>!r.disabled).map(r=>r.id),kills:Object.values(a.kills).reduce((n,v)=>n+v,0)};
  };
  function collect(s){for(const e of Aventura.effects(s))if(!seen.has(e)){seen.add(e);if(e.kind==='impact'&&e.amount)q.hits.push({t:s.adv.clock,art:e.art,target:e.target,amount:e.amount});}}
  Aventura.act=(s,id)=>{const r=act(s,id);q.inputs.push({t:s.adv.clock,id,r});collect(s);return r;};
  Aventura.tick=(s,dt)=>{const r=tick(s,dt);q.s=s;q.last=q.state(s);collect(s);q.ticks.push([s.adv.clock,s.hp,q.last.boss,s.energy,s.mana,s.x,s.y]);return r;};
  q.drink=percent=>{
    const s=q.s,before=q.state(s),slot=s.quick.indexOf('item_consumable_potion_hp_small'),button=document.querySelector('#quickHud button[title="Atalho '+(slot+1)+'"]');
    if(!button||before.dead||before.hp>before.maxHP*percent/100||before.stock<=0)return false;
    const previous=q.uses.at(-1);
    if(interval&&previous&&before.t-previous.t<interval){(q.blocked??=[]).push({t:before.t,hp:before.hp});return false;}
    button.click();const after=q.state(s);
    if(after.stock!==before.stock-1)return false;
    q.uses.push({t:before.t,before:before.hp,after:after.hp,restored:after.hp-before.hp,stock:after.stock});return true;
  };
}
module.exports=async({load,evaluate,c,click,press,walk,until,sleep,assert,errors},experiment)=>{
  const mode=experiment?.mode||process.env.PROTO_CURA_R35,[percent,n]=mode.split('-').map(Number),interval=experiment?.interval||0;assert.ok([66,76].includes(percent)&&n>=1);
  const base=path.join(__dirname,'../evidencia/pos-correcoes'),dir=experiment?experiment.dir:path.join(base,'campanha-45-r35/cura',mode.endsWith('-validado')?'validado':'');fs.mkdirSync(dir,{recursive:true});
  const pressure=mode.includes('-pressao'),raw=fs.readFileSync(path.join(base,pressure?'campanha-45-r32/retirada/ponto-comum.json':'campanha-45-r34/partida-final.json'),'utf8'),source=JSON.parse(raw),a=source.adv;
  await load();await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(raw)+')');await evaluate('('+observe.toString()+')('+interval+')');await click('#start');await until('!!cura35.last');
  const first=await evaluate('cura35.last');assert.equal(first.target,first.id);assert.equal(first.stock,source.bag.item_consumable_potion_hp_small);
  const start=Date.now(),axis=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?dx>0?'d':'a':dy>0?'s':'w';
  for(let i=0;Date.now()-start<90000&&i<3000;i++){
    const v=await evaluate('cura35.state(cura35.s)');if(v.dead||v.boss<=0)break;
    if(v.hp<=v.maxHP*percent/100&&v.stock)await evaluate('cura35.drink('+percent+')');
    if(v.cast){await sleep(80);continue;}
    const toward=axis(v.dx,v.dy),away={a:'d',d:'a',w:'s',s:'w'}[toward];
    if(v.threat!==null&&v.threat>=0&&v.threat<.28&&v.v>=12&&v.commands.includes('av:dodge')){
      await c('Input.dispatchKeyEvent',{type:'keyDown',key:away,code:'Key'+away.toUpperCase()});await press(' ','Space');await c('Input.dispatchKeyEvent',{type:'keyUp',key:away,code:'Key'+away.toUpperCase()});
    }else{
      const powers=[['av:slot:1','2','Digit2'],['av:slot:0','1','Digit1'],['av:magic','f','KeyF'],['av:slot:3','4','Digit4']];
      const attack=v.visible&&v.distance<=115&&powers.find(o=>v.commands.includes(o[0]));
      if(attack)await press(attack[1],attack[2]);
      else if(v.weaponContact&&v.commands.includes('av:light'))await press('x','KeyX');
      else if(!v.weaponContact){await walk(toward,110);}
    }
    await sleep(80);
  }
  const all=await evaluate('({last:cura35.state(cura35.s),uses:cura35.uses,hits:cura35.hits,ticks:cura35.ticks,inputs:cura35.inputs,blocked:cura35.blocked||[]})');
  const {last,uses,ticks}=all,max=first.maxHP,lowTime=ticks.slice(1).reduce((t,row,i)=>t+(ticks[i][1]>0&&ticks[i][1]<max*.25?row[0]-ticks[i][0]:0),0);
  const totalHeal=uses.reduce((total,u)=>total+u.restored,0);
  const result={mode,sourceSha:crypto.createHash('sha256').update(raw).digest('hex'),weapon:a.right,gear:a.worn,attributes:a.attributes,slots:a.slots,spell:a.spell,target:first.id,percent,thresholdHP:max*percent/100,
    savedHP:source.hp,savedMana:source.mana,savedVigor:source.energy,initialStock:source.bag.item_consumable_potion_hp_small,bossInitial:first.boss,won:last.boss<=0,died:last.dead,potions:uses.length,
    healing:totalHeal,healthLeft:last.hp,bossLeft:last.boss,bossDamage:first.boss-last.boss,minHealth:Math.min(...ticks.map(r=>r[1])),secondsUnderQuarter:lowTime,seconds:last.t-first.t,wallSec:(Date.now()-start)/1000,
    addsAndBossKills:last.kills-first.kills,retreats:0, dodges:all.inputs.filter(i=>i.id==='av:dodge'&&i.r.startsWith('Esquiva.')).length};
  if(experiment){
    const gaps=uses.slice(1).map((u,i)=>u.t-uses[i].t);
    assert.ok(gaps.every(gap=>gap>=interval));uses.forEach((u,i)=>assert.equal(u.stock,first.stock-i-1));
    Object.assign(result,{interval,minGap:gaps.length?Math.min(...gaps):null,quickbarPollsBlocked:all.blocked.length,inventoryOpened:false});
  }
  fs.writeFileSync(path.join(dir,mode+'.json'),JSON.stringify({result,first,...all}));assert.deepEqual(errors,[]);console.log(JSON.stringify(result));return result;
};
module.exports.observe=observe;
