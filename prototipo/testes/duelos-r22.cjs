'use strict';
const fs=require('node:fs'), path=require('node:path');
const root=path.join(__dirname,'../evidencia/pos-correcoes');
const source=fs.readFileSync(path.join(root,'campanha-45-r21/partida-final.json'),'utf8');
const dir=path.join(root,'campanha-45-r22/duelos');
function prepare(raw,floor,type,uses,mode,E,A,P,distance=22){
  E??=Estado;A??=Aventura;P??=PisoCaverna;
  const s=E.carregar('teste',{getItem:()=>raw}),a=s.adv;
  s.scene='cave';a.floor=floor;A.view(s);
  const f=a.visited[a.run+'-'+floor],peers=f.enemies.filter(o=>o.type===type&&o.hp);
  const pack=mode?.startsWith('bando'),e=peers[pack?2:0];
  if(!e)throw Error(type+' ausente');
  let place;
  // Use a reachable open patch near the spawn with a 110px perpendicular escape lane.
  for(let radius=0;radius<=160&&!place;radius+=16)for(let i=0;i<12&&!place;i++){
    const x=e.x+Math.cos(i*Math.PI/6)*radius/P.width,y=e.y+Math.sin(i*Math.PI/6)*radius/P.height;
    if(!P.clear(x,y,f.nodes))continue;
    for(const side of [-1,1]){
      const player={x:x+side*distance/P.width,y};
      if(!P.clear(player.x,y,f.nodes)||!A.sight(s,player,{x,y}))continue;
      const free=[-1,1].find(k=>[10,22,38,55,80,110].every(n=>P.clear(player.x,y+k*n/P.height,f.nodes)));
      if(free){place={x,y,player,key:free<0?'w':'s',heading:side<0?'right':'left'};break;}
    }
  }
  if(!place)throw Error('Sem espaço '+type);
  Object.assign(s,place.player);
  if(!pack)Object.assign(e,{x:place.x,y:place.y,uses,next:a.clock+.5,pending:null});
  Object.assign(a,{grace:0,barrier:0,conflict:null,guard:0,dot:null,heading:place.heading,target:e.id});
  delete a.spellBarrier;f.trap=false;f.shots=[];
  if(mode==='raio'){a.slots[0]='skill_magic_lightning_chain';a.ranks.magic_lightning_chain=1;}
  for(const other of f.enemies)if(other!==e&&!(pack&&other.pack===e.pack))other.sealed=true;
  return {s,e,key:place.key};
}
function observe(id,pack){
  const P=PisoCaverna;
  const q=window.duel22={events:[]},tick=Aventura.tick,seen=new WeakSet();
  Aventura.tick=function(s,dt){
    const a=s.adv,f=a.visited[a.run+'-'+a.floor],e=f?.enemies.find(o=>o.id===id);
    if(!e||q.done)return tick(s,dt);
    const read=()=>({hp:s.hp,energy:s.energy,mana:s.mana,foe:e.hp,time:a.clock,pos:[s.x,s.y],mob:[e.x,e.y],adds:f.enemies.filter(o=>o.id.startsWith(id+'-add')).length});
    q.initial??=read();const value=tick(s,dt);
    const attacker=pack?f.enemies.find(o=>o.pack===e.pack&&o.pending):e;
    if(pack){
      const packmates=f.enemies.filter(o=>o.pack===e.pack&&o.hp>0);
      const options=[['w',0,-1],['s',0,1],['a',-1,0],['d',1,0]].map(([key,dx,dy])=>{
        let free=0;
        for(let n=8;n<=120;n+=8){
          if(!PisoCaverna.clear(s.x+dx*n/P.width,s.y+dy*n/P.height,f.nodes))break;
          free=n;
        }
        const n=Math.min(free,64);
        const clearance=Math.min(...packmates.map(o=>Math.hypot((s.x-o.x)*P.width+dx*n,(s.y-o.y)*P.height+dy*n)));
        return {key,score:clearance+free*.24};
      });
      q.escape=options.sort((u,v)=>v.score-u.score)[0].key;
      q.soon=Math.min(...packmates.filter(o=>o.pending).map(o=>o.pending.at-a.clock));
    }
    if(attacker?.pending&&!q.tell)q.tell={...attacker.pending,hp:s.hp,pos:[s.x,s.y],mob:[attacker.x,attacker.y],time:a.clock};
    q.last=read();
    if(e.coreExposed>a.clock&&!q.vulnerable)q.vulnerable=e.coreExposed-a.clock;
    for(const ev of Aventura.effects(s)){
      if(seen.has(ev))continue;seen.add(ev);
      if(ev.actor===id||pack&&f.enemies.some(o=>o.id===ev.actor&&o.pack===e.pack)||ev.kind==='dodge'||ev.kind==='block')q.events.push({kind:ev.kind,art:ev.art,amount:ev.amount,time:a.clock,target:ev.target,actor:ev.actor});
    }
    if(q.tell&&a.clock>=q.tell.at+(pack?3:1)||a.dead||a.clock-q.initial.time>9)q.done=true;
    return value;
  };
}
module.exports=async({load,evaluate,click,press,walk,until,c,sleep,record,capture,errors})=>{
  const name=process.env.PROTO_DUELOS_R22,rows=[];
  if(name==='organico')return require('./besta-organica-r22.cjs')({load,evaluate,click,press,until,c,sleep,errors,dir});
  if(name==='artifice')return require('./artifice-r22.cjs')({load,evaluate,click,press,walk,until,c,sleep,capture,errors,dir});
  const video=name==='video',pack=name.startsWith('bando'),cases=video?[[64,'enemy_runic_warbeast',1]]:pack?[[64,'enemy_runic_warbeast',0]]:[
    [64,'enemy_corrupted_orc_champion',1],
    [64,'enemy_runic_warbeast',1],
    [64,'enemy_gravedelver_runepriest',1],
    [70,'enemy_draconic_guardian',0],
    [60,'enemy_gravedelver_artificer_lord',1],
  ];
  const run=(fn,...args)=>evaluate('('+fn.toString()+')('+args.map(a=>JSON.stringify(a)).join(',')+')');
  fs.mkdirSync(dir,{recursive:true});
  for(const [floor,type,uses] of cases)for(const mode of (video?['parado','flanco','raio']:name==='bando-rota'?['bando-rota']:pack?['bando-parado','bando-saida']:uses&&floor===60?['parado']:['parado','flanco','esquiva','guarda',...(type==='enemy_runic_warbeast'?['raio']:[])])){
    await load();
    const config=await evaluate('(()=>{const {s,e,key}=('+prepare.toString()+')('+[source,floor,type,uses,mode].map(a=>JSON.stringify(a)).join(',')+',Estado,Aventura,PisoCaverna,'+(video?88:22)+');Estado.salvar(s,"campanha");return {id:e.id,key};})()');
    await load();await run(observe,config.id,pack);await click('#start');
    const play=async()=>{
    await until('duel22.tell||duel22.done');
    if(await evaluate('!!duel22.tell')){
      if(mode==='raio')await press('1','Digit1');
      if(mode==='flanco')await walk(config.key,850);
      if(mode==='bando-saida'){
        const code='Key'+config.key.toUpperCase();
        await c('Input.dispatchKeyEvent',{type:'keyDown',key:config.key,code});
        await sleep(250);await press(' ','Space');await sleep(3200);
        await c('Input.dispatchKeyEvent',{type:'keyUp',key:config.key,code});
      }
      if(mode==='bando-rota'){
        let held='',lastDodge=-2;
        const setKey=(key,type)=>c('Input.dispatchKeyEvent',{type,key,code:'Key'+key.toUpperCase()});
        for(let i=0;i<50;i++){
          const state=await evaluate('({done:duel22.done,key:duel22.escape,soon:duel22.soon,t:duel22.last.time})');
          if(state.done)break;
          if(held!==state.key){
            if(held)await setKey(held,'keyUp');
            held=state.key;await setKey(held,'keyDown');
          }
          if(state.soon!=null&&state.soon<.35&&state.t-lastDodge>1.4){await press(' ','Space');lastDodge=state.t;}
          await sleep(120);
        }
        if(held)await setKey(held,'keyUp');
      }
      if(mode==='esquiva'||mode==='guarda'){
        await until('duel22.tell.at-duel22.last.time<.16');
        if(mode==='esquiva')await press(' ','Space');else await c('Input.dispatchKeyEvent',{type:'keyDown',key:'Shift',code:'ShiftLeft'});
      }
    }
    await until('duel22.done');
    };
    if(video){
      const clip=await evaluate('(()=>{const r=document.querySelector("#world").getBoundingClientRect();return {x:Math.round(r.x+r.width/2-200),y:Math.round(r.y+r.height/2-180),width:400,height:360}})()');
      await record('pos-correcoes/campanha-45-r22/duelos/video-'+mode,play,Infinity,clip);
    }else await play();
    if(mode==='guarda')await c('Input.dispatchKeyEvent',{type:'keyUp',key:'Shift',code:'ShiftLeft'});
    const row={floor,type,uses,mode,...config,...await evaluate('duel22')};
    if(!row.tell)throw Error('Ataque ausente '+type);
    rows.push(row);
    fs.writeFileSync(path.join(dir,name+'.json'),JSON.stringify(rows,null,2));
    console.log(type,mode,row.tell.id,row.tell.duration,row.initial.hp-row.last.hp,row.last.adds);
  }
  if(errors.length)throw Error(errors.join('\n'));
};
module.exports.prepare=prepare;
