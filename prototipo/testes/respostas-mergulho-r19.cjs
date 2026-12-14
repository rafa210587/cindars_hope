'use strict';
const fs=require('node:fs'),path=require('node:path');
const source=require('../evidencia/pos-correcoes/campanha-45-r5/partida-final.json');
const out=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r19/minichefes');
function measure(E,A,P,raw,mode){
  const s=E.carregar('teste',{getItem:()=>JSON.stringify(raw)}),a=s.adv;
  s.scene='cave';a.floor=55;
  const f=a.visited[a.run+'-55'],e=f.enemies.find(e=>e.type==='enemy_ashwing_matriarch');
  for(const other of f.enemies)if(other!==e)other.sealed=true;
  f.shots=[];f.trap=false;a.conflict=null;a.grace=0;a.dot=null;a.barrier=0;a.spellBarrier=null;
  const start=[-1,1].map(sign=>({x:e.x+sign*63/3072,y:e.y})).find(p=>P.clear(p.x,p.y,f.nodes)&&A.sight(s,p,e));
  if(!start)throw Error('Não há aproximação livre');
  Object.assign(s,start);s.hp=100;s.energy=100;a.target=e.id;
  const facing=e.x>s.x?'right':'left',back=facing==='right'?'left':'right';
  a.heading=mode==='costas'?back:facing;
  const dt=.025;e.uses=0;e.next=a.clock;e.pending=null;
  for(let i=0;i<100&&!e.pending;i++)A.tick(s,dt);
  if(e.pending?.id!=='action_ashwing_matriarch_special')throw Error('Mergulho não iniciou');
  const locked={x:e.pending.x,y:e.pending.y},tell=e.pending.duration,release=e.pending.at;
  let reacted=false,walked=0;
  const hpBefore=s.hp;
  while(a.clock<release+.0001){
    if(!reacted&&mode!=='parado'&&mode!=='recuar'&&release-a.clock<=(mode==='guarda'?.35:.125)){
      if(mode==='esquiva'){a.heading=back;A.act(s,'av:dodge');}
      else{A.act(s,'av:block');A.holdGuard(s);}
      reacted=true;
    }
    if(mode==='recuar'){
      a.heading=back;const step=(back==='left'?-1:1)*110*A.speed(s)*dt/3072;
      P.move(s,s.x+step,s.y,f.nodes);walked+=Math.abs(step)*3072;
    }
    A.tick(s,dt);
    if(e.landedUntil>a.clock)break;
  }
  const impact=A.effects(s).findLast(x=>x.art==='action_ashwing_matriarch_special'&&x.target==='player'&&['impact','deflect'].includes(x.kind));
  const after=s.hp;
  if(A.guardActive(s))A.endGuard(s);
  let counter=0;
  if(mode==='recuar'){
    a.heading=facing;
    for(let i=0;i<90&&Math.hypot((s.x-e.x)*3072,(s.y-e.y)*2048)>30;i++){
      const dx=(e.x-s.x)*3072,dy=(e.y-s.y)*2048,dist=Math.hypot(dx,dy),step=Math.min(1,110*A.speed(s)*dt/dist);
      P.move(s,s.x+(e.x-s.x)*step,s.y+(e.y-s.y)*step,f.nodes);A.tick(s,dt);
    }
    if(e.landedUntil>a.clock){const hp=e.hp;A.act(s,'av:heavy');counter=hp-e.hp;}
  }
  return {mode,level:s.level,armor:a.worn.armor,tell,damage:hpBefore-after,hp:after,guarded:!!impact?.guarded,
    contact:impact?.kind||null,remainingEnergy:+s.energy.toFixed(2),opened:e.landedUntil>0,counter,walked:+walked.toFixed(1),locked};
}
const modes=['parado','guarda','perfeita','costas','esquiva','recuar'];
function write(name,rows){fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(rows,null,2)+'\n');}
if(require.main===module){
  const E=require('../estado'),A=require('../aventura'),P=require('../piso-caverna');require('../aldeia');require('../mochila');
  const rows=modes.map(mode=>measure(E,A,P,source,mode));
  console.table(rows.map(({mode,damage,counter,guarded,remainingEnergy})=>({mode,damage,counter,guarded,remainingEnergy})));write(process.argv[2],rows);
}
module.exports=async function({evaluate}){
  const rows=[];for(const m of modes)rows.push(await evaluate('('+measure.toString()+')(Estado,Aventura,PisoCaverna,'+JSON.stringify(source)+','+JSON.stringify(m)+')'));
  write('mergulho-respostas-chromium',rows);
};
