'use strict';
const ateImpacto=require('./ate-impacto.cjs');
const fs=require('node:fs'),path=require('node:path');
const base=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r27');
const source=()=>fs.readFileSync(path.join(base,'checkpoint-primeiro-92.json'),'utf8');
function duel(A,E,P,raw,mode){
  const s=E.carregar('teste',{getItem:()=>raw}),a=s.adv,f=a.visited[a.run+'-92'];
  const e=f.enemies.find(e=>e.type==='enemy_veilkin_blademaster');
  f.enemies=[e];f.shots=[];f.zones=[];a.target=e.id;
  const bow=mode.startsWith('flecha'),distance=bow?80:22;
  const spot=[1,-1].map(side=>({x:e.x+side*distance/3072,y:e.y})).find(p=>P.clear(p.x,p.y,f.nodes)&&A.sight(s,e,p));
  if(!spot)throw Error('Sem posição livre');
  Object.assign(s,spot);a.heading=s.x>e.x?'left':'right';
  a.right=bow?'weapon_bow_basic':'weapon_dagger_copper';e.next=a.clock+30;
  if(mode==='sem-armadura')delete a.worn.armor;
  const rows=[],initial=s.hp;
  const advance=dt=>{for(let i=0;i<Math.ceil(dt/.025);i++)A.tick(s,.025);};
  const command=cmd=>{
    const before=e.hp,hp=s.hp,msg=ateImpacto(s,'av:'+cmd);
    rows.push({cmd,msg,enemyLoss:before-e.hp,hp,hpAfter:s.hp,enemy:e.hp,pattern:e.mirrorPattern,count:e.mirrorCount,pending:e.pending?.id});
  };
  if(mode.startsWith('flurry')){
    const action='action_veilkin_blademaster_special',seen=new WeakSet(A.effects(s)),events=[];
    e.uses=1;e.next=0;
    const start=a.clock;
    let firstContact=false;
    for(let i=0;i<85;i++){
      A.tick(s,.025);
      const fresh=A.effects(s).filter(ev=>!seen.has(ev));
      for(const ev of fresh){
        seen.add(ev);
        if(ev.art===action)events.push({time:a.clock-start,kind:ev.kind,amount:ev.amount,target:ev.target});
      }
      if(fresh.some(ev=>ev.art===action&&ev.kind==='impact'&&ev.target==='player'))firstContact=true;
      if(!rows.length&&firstContact&&mode==='flurry-guarda'&&e.pending?.at-a.clock<.1)command('block');
      if(!rows.length&&firstContact&&mode==='flurry-sair'){a.heading='up';command('dodge');}
    }
    return {mode,initial,final:s.hp,events,rows};
  }
  advance(.05);
  const attacks=['visual','area','sem-contato'].includes(mode)?['light','light']:bow?['light']:mode==='variar'?['light','heavy','light']:['light','light','light'];
  for(const cmd of attacks){
    if(a.cooldowns.weapon>a.clock)advance(a.cooldowns.weapon-a.clock+.01);
    command(cmd);
  }
  if(mode==='visual'){
    advance(a.cooldowns.weapon-a.clock+.02);
    E.salvar(s,'campanha');
    return e.id;
  }
  if(mode==='area'){
    s.mana=100;a.right='weapon_staff_meteoric';advance(Math.max(0,a.cooldowns[a.spell]-a.clock)+.05);
    command('magic');advance(1);
  }
  if(mode==='sem-contato'){
    advance(a.cooldowns.weapon-a.clock+.02);
    Object.assign(s,{x:e.x+.12,y:e.y});command('light');
  }
  const pending=e.pending?.id,windup=e.pending?.duration,beforeResponse=s.hp;
  if(mode==='guarda'||mode==='flecha-guarda'){advance(windup-.10);command('block');}
  if(mode==='guarda-antecipada')command('block');
  if(mode==='guarda-entre-ticks'){advance(.28);command('block');A.tick(s,.21);}
  if(mode==='guarda-tardia'){advance(.45);command('block');}
  if(mode==='esquiva'||mode==='flecha-esquiva'){a.heading='up';command('dodge');}
  advance(.7);
  if(mode==='flecha-recarga'||mode==='flecha-9s'){
    if(mode==='flecha-9s'){
      // Após o primeiro retorno, isolar a recarga dos ataques contra alvos parados.
      e.next=e.pressureReady=a.clock+10;
      advance(9-.7+.025);
    }
    if(a.cooldowns.weapon>a.clock)advance(a.cooldowns.weapon-a.clock+.01);
    command('light');
  }
  return {mode,initial,beforeResponse,final:s.hp,enemy:e.hp,pending,windup,rows,
    events:A.effects(s).filter(v=>v.art==='mirrorReturn'||v.art==='mirrorRiposte').map(v=>({art:v.art,kind:v.kind,amount:v.amount,target:v.target})),
    reflectRemaining:(e.mirrorReflectReady||0)-a.clock};
}
const modes=['repetir','variar','guarda','esquiva','flecha','flecha-guarda','flecha-esquiva','flecha-recarga','flecha-9s','area','sem-contato','flurry','flurry-guarda','flurry-sair','guarda-antecipada','sem-armadura','guarda-entre-ticks','guarda-tardia'];
function verify(rows,assert){
  const [repeat,vary,guard,dodge,arrow,arrowGuard,arrowDodge,cooldown]=rows;
  assert.equal(repeat.pending,'mirrorRiposte');assert.equal(repeat.rows[2].enemyLoss,0);
  const incoming=r=>r.events.filter(e=>e.target==='player'&&e.kind==='impact').reduce((total,e)=>total+e.amount,0);
  assert.ok(incoming(repeat)>0);assert.ok(vary.rows.every(r=>r.enemyLoss>0));assert.equal(vary.events.length,0);
  for(const r of [guard,dodge]){assert.equal(r.pending,'mirrorRiposte');assert.equal(incoming(r),0);}
  assert.equal(arrow.pending,'mirrorReturn');assert.equal(arrow.rows[0].enemyLoss,0);assert.ok(arrow.beforeResponse>arrow.final);
  assert.ok(incoming(arrowGuard)<incoming(arrow));assert.equal(incoming(arrowDodge),0);
  assert.ok(cooldown.rows[1].enemyLoss>0&&cooldown.reflectRemaining>0);
  const [ready,area,miss]=rows.slice(8);
  assert.ok(ready.rows[1].hp>0);assert.equal(ready.rows[1].pending,'mirrorReturn');assert.equal(ready.rows[1].enemyLoss,0);
  assert.ok(Math.abs(ready.reflectRemaining-9)<1e-6);
  assert.ok(area.enemy<area.rows[1].enemy);assert.equal(area.events.length,0);
  assert.equal(miss.rows[2].count,2);assert.equal(miss.rows[2].enemyLoss,0);assert.equal(miss.events.length,0);
  const [flurry,block,leave]=rows.slice(11),hits=r=>r.events.filter(ev=>ev.kind==='impact'&&ev.target==='player');
  assert.equal(hits(flurry).length,4);assert.ok(hits(flurry).every(ev=>ev.amount>0));
  assert.ok(hits(flurry).slice(1).every((ev,i)=>Math.abs(ev.time-hits(flurry)[i].time-.32)<.026));
  for(const r of [block,leave])assert.equal(r.events.filter(ev=>ev.kind==='release').length,4);
  assert.ok(block.events.some(ev=>ev.kind==='deflect'&&ev.amount===0));
  assert.equal(hits(leave).length,1);
  assert.ok(incoming(repeat)>=repeat.initial*.2&&incoming(repeat)<repeat.initial*.5);
  assert.equal(repeat.windup,.4);
  assert.ok(incoming(rows[14])>0&&incoming(rows[14])<incoming(repeat));
  assert.ok(incoming(rows[15])>incoming(repeat));
  assert.equal(incoming(rows[16]),0);assert.equal(incoming(rows[17]),incoming(repeat));
}
async function browser({c,click,press,until,load,evaluate,assert,errors}){
  await c('Page.addScriptToEvaluateOnNewDocument',{source:'window.ateImpacto=(...args)=>{const A=Aventura;return ('+ateImpacto+')(...args)}'});
  await load();
  const rows=await evaluate('('+JSON.stringify(modes)+').map(mode=>('+duel.toString()+')(Aventura,Estado,PisoCaverna,'+JSON.stringify(source())+',mode))');
  const out=path.join(base,'aparar');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'duelos-chromium.json'),JSON.stringify(rows,null,2));
  verify(rows,assert);assert.deepEqual(errors,[]);
  const id=await evaluate('('+duel.toString()+')(Aventura,Estado,PisoCaverna,'+JSON.stringify(source())+',"visual")');
  await evaluate('(()=>{const tick=Aventura.tick;Aventura.tick=(s,dt)=>{window.apararLive=s;const e=s.adv.visited[s.adv.run+"-92"].enemies[0];if(e.pending?.id==="mirrorRiposte"&&window.segurarAparo)return "";return tick(s,dt)};window.segurarAparo=true})()');
  await click('#start');await until('!!window.apararLive');
  async function screenshot(name){const shot=await c('Page.captureScreenshot',{format:'webp',quality:88});fs.writeFileSync(path.join(out,name+'.webp'),Buffer.from(shot.data,'base64'));}
  const enemy='apararLive.adv.visited[apararLive.adv.run+"-92"].enemies.find(o=>o.id==='+JSON.stringify(id)+')';
  assert.equal(await evaluate(enemy+'.mirrorCount'),2);await screenshot('leitura-do-segundo-golpe');
  await press('x','KeyX');await until(enemy+'.pending?.id==="mirrorRiposte"');
  await evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');
  await screenshot('terceiro-golpe-aparado');await evaluate('window.segurarAparo=false');
  await until('Aventura.effects(apararLive).some(o=>o.art==="mirrorRiposte"&&o.kind==="impact"&&o.target==="player")');
  assert.deepEqual(errors,[]);
  await c('Emulation.setDeviceMetricsOverride',{width:844,height:390,deviceScaleFactor:1,mobile:true});
  await c('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
  await load();await evaluate('('+duel.toString()+')(Aventura,Estado,PisoCaverna,'+JSON.stringify(source())+',"visual")');
  await evaluate('(()=>{const tick=Aventura.tick,act=Aventura.act;window.touchGuard=[];window.touchFrames=[];Aventura.tick=(s,dt)=>{window.apararLive=s;const a=s.adv,r=tick(s,dt);if(touchGuard.length)touchFrames.push({t:a.clock,dt,perfect:a.perfectGuardUntil,hp:s.hp});return r};Aventura.act=(s,cmd)=>{const r=act(s,cmd);if(cmd==="av:block")touchGuard.push({t:s.adv.clock,remaining:s.adv.visited[s.adv.run+"-92"].enemies[0].pending?.at-s.adv.clock,heading:s.adv.heading,perfect:s.adv.perfectGuardUntil,rearm:s.adv.guardRearmAt,msg:r});return r}})()');
  await click('#start');await until('!!window.apararLive');
  async function touchStart(action){
    const point=await evaluate('(()=>{const b=document.querySelector(\'[data-touch-action="'+action+'"]\').getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2,visible:b.width>0&&b.height>0}})()');
    assert.ok(point.visible);
    await c('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:point.x,y:point.y}]});
  }
  const touchEnd=()=>c('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await touchStart('light');await touchEnd();await until(enemy+'.pending?.id==="mirrorRiposte"');
  const timing=await evaluate('new Promise(resolve=>{const e='+enemy+',start=e.pending.at-e.pending.duration;function watch(){const elapsed=apararLive.adv.clock-start;if(elapsed>=.24)return resolve({elapsed,duration:.4});requestAnimationFrame(watch)}watch()})');
  await touchStart('block');
  const received='Aventura.effects(apararLive).find(o=>o.art==="mirrorRiposte"&&(o.kind==="impact"||o.kind==="deflect")&&o.target==="player")';
  await until('!!'+received);await touchEnd();
  const result=await evaluate('({hp:apararLive.hp,input:touchGuard,frames:touchFrames,damage:'+received+'.amount})');
  fs.writeFileSync(path.join(out,'guarda-touch.json'),JSON.stringify({viewport:[844,390],...timing,...result},null,2));
  assert.ok(result.input.length);assert.equal(result.damage,0);
  assert.deepEqual(errors,[]);
}
module.exports={browser,duel,modes,verify,source};
if(require.main===module){
  require('node:test').test('Veilkin do andar 92 reage ao contato, reflete no máximo um projétil a cada 9 s e executa quatro cortes evitáveis',()=>{
    const A=require('../aventura'),E=require('../estado'),P=require('../piso-caverna');require('../aldeia');require('../mochila');
    verify(modes.map(m=>duel(A,E,P,source(),m)),require('node:assert/strict'));
  });
}
