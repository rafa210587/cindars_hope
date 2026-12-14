'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');

// Leitura do mesmo encontro, desde a primeira preparação registrada na campanha R22.
function monitor(){
  const tick=Aventura.tick,seen=new WeakSet();
  const log=window.probe={hits:[],pointers:[],trail:[]};
  for(const type of ['pointerdown','pointerup','pointercancel']){
    document.addEventListener(type,ev=>log.pointers.push({type,id:ev.pointerId,control:ev.target.closest('button')?.dataset.touchAction||ev.target.closest('#moveStick')?.id||ev.target.id,t:log.t}),true);
  }
  Aventura.tick=function(s,dt){
    if(s.scene==='cave'&&!log.initial)log.initial={clock:s.adv.clock,hp:s.hp,x:s.x,y:s.y};
    const result=tick.call(this,s,dt);
    if(s.scene!=='cave')return result;
    const a=s.adv;
    log.t=a.clock-log.start;
    if(!Number.isFinite(log.t)||log.done)return result;
    const row={t:log.t,hp:s.hp,x:s.x,y:s.y,energy:s.energy,dead:a.dead};
    if(!log.trail.length||row.t-log.trail.at(-1).t>.08)log.trail.push(row);
    for(const e of Aventura.effects(s)){
      if(seen.has(e))continue;
      seen.add(e);
      if(e.target==='player'||e.kind==='dodge'||e.art==='action_runic_warbeast_special')
        log.hits.push({t:log.t,actor:e.actor,kind:e.kind,art:e.art,amount:e.amount,target:e.target});
    }
    if(log.t>=1.35){log.final=row;log.done=true;}
    return result;
  };
}

module.exports=async function({c,load,viewport,evaluate,click,until,sleep,capture,assert,errors}){
  const root=path.join(__dirname,'../evidencia/pos-correcoes');
  const raw=fs.readFileSync(path.join(root,'campanha-45-r22/duelos/organico-aviso.json'),'utf8');
  const saved=JSON.parse(raw),start=saved.adv.clock;
  const dir=path.join(root,'campanha-45-r23/toque');fs.mkdirSync(dir,{recursive:true});
  const runs=[];
  const center=sel=>evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
  const touch=(type,touchPoints)=>c('Input.dispatchTouchEvent',{type,touchPoints});
  await viewport(412,840);
  await c('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
  for(const [mode,delay] of [['parado',null],['flanco',.35],['flanco-esquiva',.35],['resposta-tardia',.80]]){
    await load();
    await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(raw)+')');
    await evaluate('('+monitor.toString()+')();probe.start='+start);
    await click('#start');
    const stick=await center('#moveStick'),dodge=await center('[data-touch-action="dodge"]');
    if(mode==='parado'){
      await until('probe.trail.length>0');
      await capture('pos-correcoes/campanha-45-r23/toque/aviso');
    }
    if(delay!==null){
      await until('probe.t>='+delay);
      // Escape perpendicular à investida que vem do sudoeste; ambos os dedos usam o HUD.
      const thumb={x:stick.x+19,y:stick.y+13,id:1};
      await touch('touchStart',[thumb]);
      if(mode!=='flanco')await touch('touchStart',[thumb,{...dodge,id:2}]);
    }
    await until('probe.done');
    if(delay!==null)await touch('touchEnd',[]);
    const r=await evaluate('probe');
    assert.deepEqual(r.initial,{clock:start,hp:saved.hp,x:saved.x,y:saved.y});
    const hit=r.hits.filter(e=>e.actor==='121-64-e45'&&e.art==='action_runic_warbeast_special'&&e.kind==='impact'&&e.target==='player');
    runs.push({mode,delay,dodgeDamage:hit.reduce((n,e)=>n+e.amount,0),...r});
    if(mode==='flanco-esquiva')await capture('pos-correcoes/campanha-45-r23/toque/controles');
  }
  fs.writeFileSync(path.join(dir,'resultado.json'),JSON.stringify({viewport:[412,840],originSha256:crypto.createHash('sha256').update(raw).digest('hex'),runs,errors},null,2));
  assert.equal(errors.length,0);
  for(const r of runs){
    console.log(r.mode,r.final.hp,r.dodgeDamage,r.pointers.filter(e=>e.type==='pointerdown').map(e=>[e.control,e.t]));
    assert.ok(r.hits.some(e=>e.art==='action_runic_warbeast_special'&&e.kind==='release'),'investida foi liberada');
  }
  assert.ok(runs[0].dodgeDamage>0);
  assert.ok(runs[2].pointers.some(e=>e.control==='moveStick')&&runs[2].pointers.some(e=>e.control==='dodge'));
};
