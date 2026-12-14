'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {source}=require('./minis-r23.cjs');
const root=path.join(__dirname,'../evidencia/pos-correcoes');
const output=path.join(root,process.env.PROTO_DUELOS_R26?'campanha-45-r26/duelos':'campanha-45-r25/duelos');
function prepare(raw,kit,seed){
  const s=Estado.carregar('teste',{getItem:()=>raw}),a=s.adv;
  if(!a.attributes){for(let n=0;n<63;n++)Aventura.act(s,'av:attribute:'+(n<31?'strength':'dexterity'));}
  if(seed!=null&&a.world!==seed){a.world=seed;a.visited={};}
  s.scene='cave';a.floor=70;Aventura.view(s);
  const f=a.visited[a.run+'-70'],e=f.enemies.find(x=>x.type==='enemy_draconic_guardian');
  const candidates=Array.from({length:16},(_,i)=>({x:e.x+Math.cos(i*Math.PI/8)*92/3072,y:e.y+Math.sin(i*Math.PI/8)*92/2048}));
  const pos=candidates.find(p=>PisoCaverna.clear(p.x,p.y,f.nodes)&&Aventura.sight(s,p,e)&&f.enemies.every(o=>!o.hp||PisoCaverna.separado(p,o)));
  if(!pos)throw Error('Aproximação sem ponto livre');
  Object.assign(s,pos);a.heading=pos.x<e.x?'right':'left';a.target=e.id;a.right={espada:'weapon_sword_steel',arco:'weapon_bow_meteoric',magia:'weapon_staff_meteoric'}[kit];
  if(!a.durability[a.right])throw Error('Arma danificada');Estado.salvar(s,'campanha');
  return {id:e.id,hp:e.hp,hero:[s.hp,s.energy,s.mana],pos,attributes:a.attributes,armor:a.worn,ranks:a.ranks,run:a.run,world:a.world,
    roster:f.enemies.map(o=>[o.id,o.x,o.y,o.hp]),stats:Object.fromEntries(Aventura.stats(s).map(r=>[r.id,r.value])),stock:{bag:s.bag,durability:a.durability}};
}
function observe(id){
  const q=window.ensaio25={steps:[],commands:[],events:[]},tick=Aventura.tick,act=Aventura.act,seen=new WeakSet();
  const sample=s=>{
    const a=s.adv,f=a.visited[a.run+'-70'],e=f.enemies.find(o=>o.id===id);
    const dx=(e.x-s.x)*3072,dy=(e.y-s.y)*2048;
    const threat=f.enemies.filter(o=>o.hp&&o.pending&&Math.hypot((s.x-o.x)*3072,(s.y-o.y)*2048)<190).sort((l,r)=>l.pending.at-r.pending.at)[0]?.pending;
    return {t:a.clock,x:s.x,y:s.y,dx,dy,dist:Math.hypot(dx,dy),hp:s.hp,vigor:s.energy,mana:s.mana,barrier:a.barrier,foe:e.hp,phase:e.phase,
      brood:f.enemies.filter(o=>o.id.startsWith(id+'-guardian-brood-')).map(o=>({id:o.id,hp:o.hp})),
      exposed:(e.coreExposed||0)-a.clock,stance:e.guardianStance,guardian:e.pending?.id,guardianIn:e.pending?e.pending.at-a.clock:null,
      preparing:a.pendingSpell?.id,ready:a.slots.map(id=>(a.cooldowns[id]||0)<=a.clock),barrierReady:(a.cooldowns[a.spell]||0)<=a.clock,
      visible:Aventura.sight(s,s,e),contact:Aventura.weaponTargetInReach(s,id),remaining:(a.cooldowns.weapon||0)-a.clock,
      dodgeReady:(a.cooldowns.dodge||0)<=a.clock,threat:threat?{id:threat.id,in:threat.at-a.clock}:null,heading:a.heading};
  };
  Aventura.tick=(s,dt)=>{const ret=tick(s,dt);if(!q.done){const last=sample(s);q.first??=last;q.last=last;q.steps.push(last);
    for(const ev of Aventura.effects(s))if(!seen.has(ev)){seen.add(ev);if(ev.actor===id||ev.target===id||ev.target==='player')q.events.push({t:last.t,actor:ev.actor,target:ev.target,kind:ev.kind,art:ev.art,amount:ev.amount});}
    q.done=s.adv.dead||!last.foe||last.t-q.first.t>=30;}return ret;};
  Aventura.act=(s,cmd)=>{if(!/^(av:(dodge|block|light|heavy|magic|slot:[0-3]))$/.test(cmd)||q.done)return act(s,cmd);
    const before=sample(s),ret=act(s,cmd),after=sample(s);
    const art=cmd==='av:magic'?s.adv.spell:cmd.startsWith('av:slot:')?s.adv.slots[Number(cmd.at(-1))]:undefined;
    q.commands.push({cmd,art,before,after,ret});return ret;};
}
module.exports=async({c,load,evaluate,click,press,walk,until,sleep,record,errors})=>{
  fs.mkdirSync(output,{recursive:true});
  const r26=process.env.PROTO_DUELOS_R26,mode=r26||process.env.PROTO_DUELOS_R25,rows=[],expert=fs.readFileSync(path.join(root,'campanha-45-r24/combate/espada/formacao-comprada.json'),'utf8');
  if(mode==='magia'){
    const raw=fs.readFileSync(path.join(root,'campanha-45-r24/combate/maga-barreira-preparada.json'),'utf8');
    for(let rep=1;rep<=2;rep++)for(const tactic of ['continua','abertura']){
      await load();const cfg=await evaluate('('+prepare.toString()+')('+JSON.stringify(raw)+',"magia")');
      await load();await evaluate('('+observe.toString()+')('+JSON.stringify(cfg.id)+')');await click('#start');await until('!!ensaio25.first');
      const inputs=[];let castAt=-1,defenseAt=-4;
      for(let i=0;i<450;i++){
        const {v,done}=await evaluate('({v:ensaio25.last,done:ensaio25.done})');if(done)break;
        if(tactic==='abertura'&&v.guardian==='guardianThrust'&&v.guardianIn<.65&&v.dodgeReady&&v.t-defenseAt>1&&v.vigor>=8){
          defenseAt=v.t;const side=Math.abs(v.dx)>=Math.abs(v.dy)?'w':'d';
          await c('Input.dispatchKeyEvent',{type:'keyDown',key:side,code:'Key'+side.toUpperCase()});await press(' ','Space');
          await c('Input.dispatchKeyEvent',{type:'keyUp',key:side,code:'Key'+side.toUpperCase()});inputs.push({t:v.t,key:'Space',side});
        }else if(v.t!==castAt&&!v.preparing){
          let key=null;
          const opening=v.exposed>0||v.phase===3||v.phase===2&&v.stance==='offense';
          if(tactic==='abertura'&&v.barrierReady&&!v.barrier&&v.mana>=20&&!opening)key='f';
          else if(tactic==='continua'||opening){
            if(v.ready[0]&&v.mana>=10)key='1';
            else if(v.ready[2]&&v.mana>=20)key='3';
            else if(v.ready[1]&&v.mana>=18)key='2';
          }
          if(key){castAt=v.t;inputs.push({t:v.t,key,opening});await press(key,key==='f'?'KeyF':'Digit'+key);}
        }
        await sleep(60);
      }
      const trace=await evaluate('({steps:ensaio25.steps,commands:ensaio25.commands,events:ensaio25.events,done:ensaio25.done})');assert.ok(trace.done);
      const end=trace.steps.at(-1);rows.push({rep,tactic,cfg,inputs,...trace});
      fs.writeFileSync(path.join(output,'maga.json'),JSON.stringify(rows));console.log(rep,tactic,end.hp,end.foe,end.mana,(end.t-trace.steps[0].t).toFixed(2));
    }
    assert.deepEqual(errors,[]);return;
  }
  if(mode==='video'){
    for(const response of ['parado','lateral']){
      await load();const cfg=await evaluate('('+prepare.toString()+')('+JSON.stringify(expert)+',"espada")');
      await load();await evaluate('('+observe.toString()+')('+JSON.stringify(cfg.id)+')');await click('#start');await until('!!ensaio25.first');
      const clip=await evaluate('(()=>{const r=document.querySelector("#world").getBoundingClientRect();return {x:Math.round(r.x+r.width/2-205),y:Math.round(r.y+r.height/2-145),width:410,height:290}})()');
      await record('pos-correcoes/campanha-45-r25/duelos/estocada-'+response,async()=>{
        await until('ensaio25.events.some(e=>e.art==="guardianThrust"&&e.kind==="windup")',50);
        if(response==='lateral'){await sleep(420);await c('Input.dispatchKeyEvent',{type:'keyDown',key:'w',code:'KeyW'});await press(' ','Space');await c('Input.dispatchKeyEvent',{type:'keyUp',key:'w',code:'KeyW'});}
        await until('ensaio25.events.some(e=>e.art==="guardianThrust"&&e.kind==="release")',50);await sleep(1300);
      },Infinity,clip);
      rows.push({response,...await evaluate('({steps:ensaio25.steps,events:ensaio25.events,commands:ensaio25.commands})')});
    }
    fs.writeFileSync(path.join(output,'tomadas.json'),JSON.stringify(rows));return;
  }
  if(mode==='esquiva'){
    const config=await evaluate('(()=>{const s=Estado.carregar("teste",{getItem:()=>'+JSON.stringify(expert)+'}),a=s.adv;a.floor=70;s.scene="cave";Aventura.view(s);const f=a.visited[a.run+"-70"],p=f.terrain.mine.encounter.trap;for(const [dx,dy,key,heading] of [[1,0,"d","right"],[-1,0,"a","left"],[0,1,"s","down"],[0,-1,"w","up"]]){const start={x:p.x-dx*27/3072,y:p.y-dy*27/2048};if(!Array.from({length:13},(_,i)=>({x:start.x+dx*i*4.5/3072,y:start.y+dy*i*4.5/2048})).every(q=>PisoCaverna.clear(q.x,q.y,f.nodes)&&f.enemies.every(o=>!o.hp||PisoCaverna.separado(q,o))))continue;Object.assign(s,start);a.heading=heading;Estado.salvar(s,"campanha");return {p,start,heading,key,run:a.run};}throw Error("Sem trajeto pelo gatilho");})()');
    const snapshot=()=>evaluate('(()=>{const s=Estado.carregar("campanha"),a=s.adv,f=a.visited[a.run+"-70"];return {x:s.x,y:s.y,armed:f.trap,hp:s.hp,vigor:s.energy,history:s.history[0]?.msg}})()');
    await load();await click('#start');const before=await snapshot();
    await c('Input.dispatchKeyEvent',{type:'keyDown',key:config.key,code:'Key'+config.key.toUpperCase()});await press(' ','Space');await c('Input.dispatchKeyEvent',{type:'keyUp',key:config.key,code:'Key'+config.key.toUpperCase()});
    const after=await snapshot();await load();await click('#start');const restored=await snapshot();
    assert.ok(before.armed);assert.equal(after.armed,false);assert.equal(restored.armed,false);assert.equal(after.hp,before.hp);assert.ok(Math.hypot((after.x-before.x)*3072,(after.y-before.y)*2048)>40);
    fs.writeFileSync(path.join(output,'gatilho-navegador.json'),JSON.stringify({config,before,after,restored},null,2));return;
  }
  for(const seed of (r26?[1492271417,713,2026]:[null]))for(const ranks of (r26?['espada']:['espada','arco']))for(const kit of (r26?['espada']:['espada','arco']))for(const policy of (r26?['reagir','contato']:['reagir'])){
    const raw=ranks==='espada'?expert:source;
    await load();const cfg=await evaluate('('+prepare.toString()+')('+JSON.stringify(raw)+','+JSON.stringify(kit)+','+JSON.stringify(seed)+')');
    await load();await evaluate('('+observe.toString()+')('+JSON.stringify(cfg.id)+')');await click('#start');await until('!!ensaio25.first');
    let dodges=0,lastGuard=-10;
    for(let i=0;i<550;i++){
      const {v,done,first}=await evaluate('({v:ensaio25.last,done:ensaio25.done,first:ensaio25.first.t})');if(done)break;
      const toward=Math.abs(v.dx)>Math.abs(v.dy)?v.dx>0?'d':'a':v.dy>0?'s':'w',away={a:'d',d:'a',w:'s',s:'w'}[toward];
      const urgent=v.threat&&v.threat.in>=0&&v.threat.in<.30;
      if(policy==='reagir'&&(urgent||v.t-first>=1.2&&dodges===0)&&v.dodgeReady&&v.vigor>=11&&dodges<2){
        await c('Input.dispatchKeyEvent',{type:'keyDown',key:away,code:'Key'+away.toUpperCase()});await press(' ','Space');
        await c('Input.dispatchKeyEvent',{type:'keyUp',key:away,code:'Key'+away.toUpperCase()});dodges++;
      }else if(policy==='reagir'&&urgent&&v.vigor>=8&&v.t-lastGuard>.6){
        lastGuard=v.t;await c('Input.dispatchKeyEvent',{type:'keyDown',key:'Shift',code:'ShiftLeft',modifiers:8});await sleep(v.threat.in*1000+80);await c('Input.dispatchKeyEvent',{type:'keyUp',key:'Shift',code:'ShiftLeft'});
      }else if(!v.contact){await walk(toward,95);}
      else if(v.remaining<=0&&v.vigor>=8)await press('x','KeyX');
      await sleep(65);
    }
    const data=await evaluate('({steps:ensaio25.steps,commands:ensaio25.commands,events:ensaio25.events,done:ensaio25.done})');
    assert.ok(data.done);assert.equal(cfg.hp,570);rows.push({kit,ranks,policy,cfg,...data});fs.writeFileSync(path.join(output,mode+'.json'),JSON.stringify(rows));
    const v=data.steps.at(-1);console.log(ranks,kit,v.hp,v.foe,(v.t-data.steps[0].t).toFixed(2),data.commands.length);
  }
  assert.deepEqual(errors,[]);
};
