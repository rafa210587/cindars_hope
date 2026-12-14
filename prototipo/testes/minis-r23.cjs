'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const defaultDir=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r23/duelos'),source=fs.readFileSync(path.join(defaultDir,'../../campanha-45-r22/partida-final.json'),'utf8');
function make(raw,floor,kit,E,A,P){
  E??=Estado;A??=Aventura;P??=PisoCaverna;
  const s=E.carregar('teste',{getItem:()=>raw}),a=s.adv;
  a.floor=floor;s.scene='cave';A.view(s);
  const f=a.visited[a.run+'-'+floor],e=f.enemies.find(o=>o.type===(floor===68?'enemy_undead_lich_acolyte':'enemy_gnome_wargolem'));
  if(!e)throw Error('Minichefe ausente');
  let placed=false;
  for(const distance of [80,70,52])for(const sign of [-1,1]){
    if(placed)continue;
    const pos={x:e.x+sign*distance/3072,y:e.y};
    if(!P.clear(pos.x,pos.y,f.nodes)||!A.sight(s,pos,e)||!f.enemies.every(o=>!o.hp||P.separado(pos,o)))continue;
    Object.assign(s,pos);a.heading=sign<0?'right':'left';placed=true;
  }
  if(!placed)throw Error('Sem aproximação livre');
  a.target=e.id;a.right={espada:'weapon_sword_steel',arco:'weapon_bow_meteoric',magia:'weapon_staff_meteoric'}[kit];
  if(!a.durability[a.right])throw Error('Sem arma em condição de uso');
  return {s,e,f};
}
function trace(id,tactical=false,maxSeconds=18){
  const q=window.mini23={events:[],rows:[],inputs:[]},tick=Aventura.tick,seen=new WeakSet();
  Aventura.tick=function(s,dt){
    const value=tick(s,dt),a=s.adv,f=a.visited[a.run+'-'+a.floor],e=f.enemies.find(o=>o.id===id);
    q.hero=s;
    if(q.done||!e)return value;
    const clock=a.clock,dx=(e.x-s.x)*3072,dy=(e.y-s.y)*2048;
    const now={clock,hp:s.hp,vigor:s.energy,mana:s.mana,x:s.x,y:s.y,foe:e.hp,action:e.pending?.id||'',dead:a.dead,
      distance:Math.hypot(dx,dy),dx,dy,ammo:s.bag.item_ammo_arrow_wood||0,target:a.target,adds:f.enemies.filter(o=>o.id.startsWith(e.id+'-add')).length,
      nearby:f.enemies.filter(o=>o!==e&&o.hp&&!o.sealed&&Math.hypot((o.x-s.x)*3072,(o.y-s.y)*2048)<224).length,ward:e.deathWardUsed||false,exposed:Math.max(0,(e.coreExposed||0)-clock),floor:a.floor,run:a.run};
    if(tactical){
      const threats=f.enemies.filter(o=>o.hp&&!o.sealed&&Math.hypot((s.x-o.x)*3072,(s.y-o.y)*2048)<256);
      const ideal=a.right?.includes('sword')?28:145;
      const choices=[['w',0,-1],['s',0,1],['a',-1,0],['d',1,0]].map(([key,dx,dy])=>{
        let free=0;
        for(let n=9;n<=90;n+=9){
          if(!PisoCaverna.clear(s.x+dx*n/3072,s.y+dy*n/2048,f.nodes))break;
          free=n;
        }
        const n=Math.min(free,56),next={x:s.x+dx*n/3072,y:s.y+dy*n/2048};
        const dist=o=>Math.hypot((next.x-o.x)*3072,(next.y-o.y)*2048);
        const clearance=Math.min(180,...threats.filter(o=>o!==e).map(dist));
        return {key,score:clearance*.65-Math.abs(dist(e)-ideal)+free*.15+(Aventura.sight(s,next,e)?40:0)};
      });
      now.escape=choices.sort((a,b)=>b.score-a.score)[0].key;
      now.soon=Math.min(...threats.filter(o=>o.pending).map(o=>o.pending.at-clock));
      now.iceReady=(a.cooldowns[a.spell]||0)<=clock;now.fireReady=(a.cooldowns[a.slots[3]]||0)<=clock;
      now.spellReady=(a.cooldowns[a.spell]||0)<=clock;
      now.slotReady=a.slots.map(id=>(a.cooldowns[id]||0)<=clock);
      now.barrier=a.barrier;now.wardHits=a.wardHits||0;now.casting=a.pendingSpell?.id;
      if(maxSeconds>18){
        const commands=Aventura.actions(s,'battle');
        now.spellReady=commands.some(x=>x.id==='av:magic'&&!x.disabled);
        now.slotReady=a.slots.map((id,i)=>commands.some(x=>x.id==='av:slot:'+i&&!x.disabled));
      }
    }
    q.first??=now;q.last=now;
    if(!q.rows.length||['action','foe','hp','adds','ward'].some(k=>q.rows.at(-1)[k]!==now[k]))q.rows.push(now);
    for(const ev of Aventura.effects(s)){
      if(seen.has(ev))continue;seen.add(ev);
      if(ev.target===id||ev.actor===id||ev.target==='player'&&ev.kind==='impact')q.events.push({t:clock-q.first.clock,actor:ev.actor,target:ev.target,kind:ev.kind,art:ev.art,amount:ev.amount});
    }
    q.done=!e.hp||a.dead||clock-q.first.clock>maxSeconds;return value;
  };
}
module.exports=async({load,evaluate,click,label,press,walk,until,sleep,capture,record,errors,dir=defaultDir,trialSource=source,mode=process.env.PROTO_MINIS_R23,kits=['espada','arco','magia']})=>{
  fs.mkdirSync(dir,{recursive:true});const results=[];
  if(mode==='mecanicas'||mode==='video')return require('./minis-mecanicas-r23.cjs')({load,evaluate,click,press,until,sleep,capture,record,dir,errors,video:mode==='video'});
  if(mode.startsWith('formacao'))return require('./maga-r23.cjs')({load,evaluate,click,label,press,walk,until,sleep,capture,dir,errors,mode});
  for(const floor of [68,70])for(const kit of kits){
    await load();const cfg=await evaluate('(()=>{const {s,e,f}=('+make.toString()+')('+[trialSource,floor,kit].map(a=>JSON.stringify(a)).join(',')+');Estado.salvar(s,"campanha");return {id:e.id,level:s.level,worn:s.adv.worn,gear:s.adv.right,spell:s.adv.spell,hp:e.hp,population:f.enemies.length,place:[s.x,s.y]};})()');
    const tactical=mode.startsWith('tatica');
    await load();await evaluate('('+trace.toString()+')('+JSON.stringify(cfg.id)+','+tactical+')');await click('#start');await until('!!mini23.last');
    let input=0,lastDodge=-100,panel='';const inputs=[];
    for(let i=0;i<120;i++){
      const v=await evaluate('({done:mini23.done,panel:document.querySelector("#shade").hidden?"":document.querySelector("#shade").dataset.panel,...mini23.last})');if(v.done)break;
      if(v.panel&&v.panel!=='battle'){panel=v.panel;break;}
      if(tactical){
        if(kit!=='espada'||v.distance>41||v.soon!=null&&v.soon<.42){await walk(v.escape,90);inputs.push({t:v.clock,k:v.escape});}
        if(v.soon!=null&&v.soon<.36&&v.vigor>=14&&v.clock-lastDodge>1.35){
          await press(' ','Space');inputs.push({t:v.clock,k:'Space'});lastDodge=v.clock;
        }
      }else if(kit==='espada'&&v.distance>41){
        const k=Math.abs(v.dx)>Math.abs(v.dy)?v.dx>0?'d':'a':v.dy>0?'s':'w';inputs.push({t:v.clock,k});await walk(k,150);
      }
      const key=kit==='magia'&&v.mana>=18?(tactical?v.fireReady?'4':v.iceReady?'f':'x':input%2?'4':'f'):'x',code=key==='4'?'Digit4':key==='f'?'KeyF':'KeyX';
      await press(key,code);inputs.push({t:v.clock,k:key});input++;await sleep(170);
    }
    const data=await evaluate('({first:mini23.first,last:{...mini23.last,hp:mini23.hero.hp,dead:mini23.hero.adv.dead},events:mini23.events,rows:mini23.rows})');
    results.push({mode,kit,floor,cfg,sourceHash:crypto.createHash('sha256').update(trialSource).digest('hex'),inputs,panel,...data});
    fs.writeFileSync(path.join(dir,mode+'.json'),JSON.stringify(results,null,2));
    console.log(floor,kit,'HP',data.last.hp,'enemy',data.last.foe,'elapsed',+(data.last.clock-data.first.clock).toFixed(2),'adds',data.last.adds);
  }
  if(errors.length)throw Error(errors.join('\n'));
};
module.exports.make=make;module.exports.source=source;module.exports.trace=trace;
