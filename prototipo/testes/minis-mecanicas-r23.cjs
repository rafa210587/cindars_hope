'use strict';
const fs=require('node:fs'),path=require('node:path');
const {make,source}=require('./minis-r23.cjs');
function observe(id){
  const q=window.mechanics23={},original=Aventura.tick;
  Aventura.tick=function(s,dt){const value=original(s,dt),a=s.adv,f=a.visited[a.run+'-'+a.floor],e=f?.enemies.find(o=>o.id===id);
    if(e){q.s=s;q.start??=a.clock;q.now={t:a.clock-q.start,foe:e.hp,vessel:e.soulVessel?.hp,ward:e.deathWardUsed||false,hot:e.overheatedUntil>a.clock,exposed:Math.max(0,(e.coreExposed||0)-a.clock),kills:a.kills[e.type]||0};}
    return value;
  };
}
module.exports=async({load,evaluate,click,press,until,sleep,capture,record,dir,errors,video})=>{
  for(const mode of ['atacar','quebrar','caldeira']){
    const golem=mode==='caldeira',floor=golem?70:68;
    await load();const id=await evaluate('(()=>{const {s,e,f}=('+make.toString()+')('+[source,floor,'arco'].map(JSON.stringify).join(',')+');'+
      (golem?'s.adv.grace=s.adv.clock+45;for(const o of f.enemies)if(o!==e)o.sealed=true;':
        'const v=e.soulVessel;s.x=v.x;s.y=v.y+18/2048;'+
        (video?'for(const o of f.enemies)if(o!==e)o.sealed=true;for(const dx of [20,-20,16,-16]){const p={x:v.x+dx/3072,y:v.y+22/2048};if(PisoCaverna.clear(p.x,p.y,f.nodes)){Object.assign(s,p);break;}}':'')+
        'e.hp=1;')+'Estado.salvar(s,"campanha");return e.id;})()');
    await load();await evaluate('('+observe.toString()+')('+JSON.stringify(id)+')');await click('#start');await until('!!mechanics23.now');
    const get=()=>evaluate('mechanics23.now'),result={mode,initial:await get()};
    if(video){
      const clip=await evaluate('(()=>{const r=document.querySelector("#world").getBoundingClientRect();return {x:Math.round(r.x+r.width/2-200),y:Math.round(r.y+r.height/2-145),width:400,height:290}})()');
      if(golem)await until('mechanics23.now.t>23.7',520);
      await record('pos-correcoes/campanha-45-r23/duelos/video-'+mode,async()=>{
        if(golem){
          await until('mechanics23.now.hot');result.overheated=await get();
          await until('!mechanics23.now.hot');result.recovered=await get();await sleep(500);
        }else{
          await sleep(360);
          if(mode==='quebrar'){await press('e','KeyE');await until('mechanics23.now.vessel===0');result.afterSmash=await get();await sleep(350);}
          await press('x','KeyX');await sleep(700);result.afterArrow=await get();
        }
      },Infinity,clip);
      fs.writeFileSync(path.join(dir,'tomada-'+mode+'.json'),JSON.stringify(result,null,2));continue;
    }
    if(golem){
      await until('mechanics23.now.hot',520);result.overheated=await get();
      await capture('pos-correcoes/campanha-45-r23/duelos/caldeira-aberta');
      await until('!mechanics23.now.hot');result.recovered=await get();
    }else{
      if(mode==='quebrar'){await capture('pos-correcoes/campanha-45-r23/duelos/filacterio');await press('e','KeyE');await until('mechanics23.now.vessel===0',18);result.afterSmash=await get();}
      await press('x','KeyX');await sleep(320);result.afterArrow=await get();
      const saved=await evaluate('(()=>{let copy;Estado.salvar(JSON.parse(JSON.stringify(mechanics23.s)),"teste",{getItem:()=>null,setItem:(k,v)=>copy=v});return copy;})()');
      await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(saved)+')');await load();
      await evaluate('('+observe.toString()+')('+JSON.stringify(id)+')');await click('#start');await until('!!mechanics23.now');result.restored=await get();
      if(mode==='atacar'){await sleep(620);await press('x','KeyX');await sleep(270);result.last=await get();}
    }
    fs.writeFileSync(path.join(dir,'teclado-'+mode+'.json'),JSON.stringify(result,null,2));
    console.log(mode,JSON.stringify(result));
  }
  if(errors.length)throw Error(errors.join('\n'));
};
