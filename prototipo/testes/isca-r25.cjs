'use strict';
const fs=require('node:fs'),path=require('node:path');
function prepare(raw){
  const s=Estado.carregar('teste',{getItem:()=>raw}),a=s.adv,f=a.visited[a.run+'-'+a.floor];
  for(const e of f.enemies.filter(v=>v.type==='enemy_deep_angler'&&v.hp&&!v.pending)){
    for(const [dx,dy,approach,side] of [[1,0,'a','w'],[-1,0,'d','w'],[0,1,'w','d'],[0,-1,'s','d']]){
      const start={x:e.x+dx*110/3072,y:e.y+dy*110/2048};
      const clear=(x,y)=>PisoCaverna.clear(x,y,f.nodes);
      if(!Aventura.sight(s,start,e)||![40,60,80,110].every(n=>[0,16,32,48].every(p=>
        clear(e.x+(dx*n+Math.abs(dy)*p)/3072,e.y+(dy*n-Math.abs(dx)*p)/2048))))continue;
      for(const other of f.enemies)if(other!==e)other.sealed=true;
      Object.assign(s,start);a.target=e.id;
      if(!Estado.salvar(s,'campanha'))throw Error('Falha ao preparar o duelo da isca');
      return {id:e.id,approach,side,level:e.level,heroHp:s.hp,foeHp:e.hp,run:a.run,floor:a.floor,clock:a.clock};
    }
  }
  throw Error('Faltou aproximação livre no checkpoint');
}
function observe(id){
  const probe=window.isca={steps:[],events:[]},tick=Aventura.tick,seen=new WeakSet();
  Aventura.tick=function(s,dt){
    const result=tick(s,dt),a=s.adv,e=a.visited[a.run+'-'+a.floor].enemies.find(o=>o.id===id);
    if(e){
      probe.last={clock:a.clock,hp:s.hp,foe:e.hp,pending:e.pending?.id,x:s.x,y:s.y,
        distance:Math.hypot((s.x-e.x)*3072,(s.y-e.y)*2048),miss:e.chargeMissUntil};
      probe.steps.push(probe.last);
      for(const ev of Aventura.effects(s))if(ev.actor===id&&!seen.has(ev)){
        seen.add(ev);probe.events.push({kind:ev.kind,art:ev.art,amount:ev.amount,time:a.clock,hp:s.hp,foe:e.hp});
      }
    }
    return result;
  };
}
module.exports=async({c,load,evaluate,click,walk,sleep,until,record,errors,assert})=>{
  const base=path.join(__dirname,'../evidencia/pos-correcoes'),rel='pos-correcoes/campanha-45-r25/isca',dir=path.join(base,'campanha-45-r25/isca');
  fs.mkdirSync(dir,{recursive:true});const raw=fs.readFileSync(path.join(base,'campanha-45-r24/partida-final.json'),'utf8'),runs=[];
  for(const response of ['parado','lateral']){
    await load();const cfg=await evaluate('('+prepare.toString()+')('+JSON.stringify(raw)+')');
    await load();await evaluate('('+observe.toString()+')('+JSON.stringify(cfg.id)+')');await click('#start');await until('!!isca.last');
    const clip=await evaluate('(()=>{const r=document.querySelector("#world").getBoundingClientRect();return {x:Math.round(r.x+r.width/2-232),y:Math.round(r.y+r.height/2-153),width:464,height:306};})()');
    const key=cfg.approach,code='Key'+key.toUpperCase();
    await record(rel+'/'+response,async()=>{
      await sleep(900);await c('Input.dispatchKeyEvent',{type:'keyDown',key,code});
      try {await until('isca.last.pending==="action_deep_angler_special"',100);}
      finally{await c('Input.dispatchKeyEvent',{type:'keyUp',key,code});}
      if(response==='lateral')await walk(cfg.side,450);
      await until('isca.events.some(v=>v.art==="action_deep_angler_special"&&v.kind==="release")',140);await sleep(500);
    },Infinity,clip);
    const actual=await evaluate('isca'),impact=actual.events.find(v=>v.kind==='impact'&&v.art==='action_deep_angler_special');
    runs.push({response,cfg,impact,events:actual.events,steps:actual.steps});
    fs.writeFileSync(path.join(dir,'comparacao.json'),JSON.stringify(runs,null,2));
    if(response==='parado')assert.ok(impact?.amount>=40);
    else {assert.ok(!impact);assert.ok(actual.steps.some(v=>v.miss>v.clock));}
  }
  assert.deepEqual(errors,[]);
};
