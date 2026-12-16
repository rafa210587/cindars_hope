'use strict';
const {source}=require('./artifice-r22.cjs');
const cases=['1','10','11','15','20','26','30','40','41','50','56','60','70','71','75','80','86','90','100','101a','101b','101c','101d'];
function setup(s,id,A,P){
 const n=parseInt(id),a=s.adv,key=a.run+'-'+n;
 if(id.endsWith('p'))a.world=713;
 if(id==='38g')a.world=20261216;
 id=id.replace(/[rt]$/,'');
 Object.assign(s,{scene:'cave',intro:-1,tutorial:false,hp:100,energy:100});
 Object.assign(a,{floor:n,grace:0,barrier:0,conflict:null,guard:0,dot:null,target:null,branchDone:false,ending:null});
 a.visited={};a.kills={};a.fragments=['water','memory','life'];a.carried=[];
 if(n===101){
  for(const k of ['boss_vel_karaum','boss_cindrathel','boss_archivist_of_silence'].slice(0,'abcd'.indexOf(id[3])))a.kills[k]=1;
  if(id==='101d'){a.fragments.push('hope');a.ending='use';s.scene='shrine';A.act(s,'av:ithryndor');}
 }
 A.view(s);
 const f=a.visited[key],all=f.enemies.filter(e=>e.hp&&!e.sealed);
 const dist=(e,b)=>Math.hypot((e.x-b.x)*3072,(e.y-b.y)*2048);
 const obstacle=e=>Math.min(...f.nodes.map(b=>dist(e,b)));
 const e=all.find(e=>e.boss)||all.sort((l,r)=>obstacle(l)-obstacle(r))[0];
 for(const radius of [82,105,130,60,160])for(let i=0;i<16;i++){
  const p={x:e.x-Math.cos(i*Math.PI/8)*radius/3072,y:e.y+Math.sin(i*Math.PI/8)*radius/2048};
  if(!P.clear(p.x,p.y,f.nodes)||!A.sight(s,e,p)||all.some(b=>dist(b,p)<43))continue;
  Object.assign(s,p);a.heading=p.x<e.x?'right':'left';a.target=e.id;
  return {key,target:e.id,type:e.type,boss:e.boss,level:s.level,world:a.world,run:a.run,start:p};
 }
 throw Error('Sem acesso '+id);
}
function tracker(q,Aventura,host){
 const tick=Aventura.tick,start={},pairs={},seen=new WeakSet();
 Object.assign(q,{actors:{},events:[],overlap:0,time:0});
 Aventura.tick=function(s,dt){
  const res=tick(s,dt),a=s.adv,f=a.visited[q.key];
  if(!f||s.scene!=='cave')return res;
  host.live=s;
  if(q.sustain)s.hp=100;
  const t=q.time+=dt;
  const d=(e,b)=>Math.hypot((e.x-b.x)*3072,(e.y-b.y)*2048);
  const list=f.enemies.filter(e=>!e.sealed&&e.hp>0&&d(e,s)<320);
  const foe=list.find(e=>e.id===q.target);
  if(foe){
   const clear=Aventura.sight(s,s,foe);
   q.vision??=[];
   if(q.vision.at(-1)?.clear!==clear)q.vision.push({t,clear,x:s.x,y:s.y,d:d(foe,s)});
  }
  for(const ev of Aventura.effects(s))if(!seen.has(ev)){
   seen.add(ev);q.events.push([+t.toFixed(2),ev.actor,ev.kind,ev.target,ev.amount]);
  }
  for(const [i,e] of list.entries()){
   const r=q.actors[e.id]??={type:e.type,x:e.x,y:e.y,hp:e.hp,path:0,still:0,casts:0,near:0};
   const step=d(r,e);
   r.near+=dt;r.path+=step;r.x=e.x;r.y=e.y;r.last=e.hp;
   if(e.pending)r.casts++;
   if(step>.05||e.pending||e.recoverUntil>a.clock||e.postureStun>a.clock||d(e,s)>175||!Aventura.sight(s,e,s))delete start[e.id];
   else {const b=start[e.id]??=t;r.still=Math.max(r.still,t-b);}
   for(const b of list.slice(i+1)){
    const k=e.id+' '+b.id,dist=d(e,b);
    if(dist>=18)continue;
    const row=pairs[k]??={last:-1,span:0};
    row.span=(row.last===t-dt||Math.abs(row.last-t+dt)<.00001?row.span:0)+dt;row.last=t;
    if(row.span>q.overlap){q.overlap=row.span;q.pair=[e.type,b.type];q.at=t;}
   }
  }
  q.hero=s.hp;q.foe=f.enemies.find(e=>e.id===q.target)?.hp||0;
  return res;
 };
}
module.exports=async({c,load,viewport,evaluate,press,until,sleep,errors,fs,path,out,walk})=>{
 const dir=path.join(out,'vistoria-caverna','depois');fs.mkdirSync(dir,{recursive:true});
 await viewport(1280,720);
 for(const id of process.env.CASOS?.split(',')||cases){
  await load();
  await evaluate(`(()=>{
   const s=Estado.carregar('teste',{getItem:()=>${JSON.stringify(source)}});
   const q=window.obs=(${setup})(s,'${id}',Aventura,PisoCaverna);
   q.sustain='${id}'==='38g';
   if(!Estado.salvar(structuredClone(s),'teste'))throw Error('save');
   (${tracker})(q,Aventura,window);
   document.getElementById(document.getElementById('title').hidden?'jump':'secondary').click();
   const b=[...document.querySelectorAll('#panelBody button')].find(x=>x.textContent.includes('Retomar a última cópia'));
   if(!b)throw Error('menu');b.click();
  })()`);
  await until('window.obs?.time>.15',60);
  const frames=[];
  const check=/[prt]$/.test(id);
  for(let i=0;i<(id==='38g'?48:check?20:10);i++){
   if(id==='38g'){
    if(i===35)await walk('s',210);
    if(i>=35)await press('x','KeyX');
   }else if(check){
    if(id.endsWith('t')&&(i===1||i===16))await walk(i===1?'w':'s',330);
    if(id.endsWith('r')&&(i===3||i===16))await walk(i===3?'w':'s',330);
    if(id.endsWith('p')&&i===16)await walk('s',350);
    if(i>=16||id.endsWith('r'))await press('x','KeyX');
   }else{
    if(i===3||i===7)await walk(i===3?'w':'s',270);
    await press(i===4?'1':'x',i===4?'Digit1':'KeyX');
   }
   await sleep(410);
   if((id==='38g'?[0,21,34,47]:check?[0,5,14,19]:[0,3,6,9]).includes(i)){
    frames.push(await evaluate('obs.time'));
    const shot=await c('Page.captureScreenshot',{format:'jpeg',quality:90});
    fs.writeFileSync(path.join(dir,id+'-'+frames.length+'.jpg'),Buffer.from(shot.data,'base64'));
   }
  }
  const q=await evaluate('obs');
  fs.writeFileSync(path.join(dir,id+'.json'),JSON.stringify({...q,frames,errors}));
  console.log(id,q.type,q.time.toFixed(1),q.actors[q.target]?.hp,q.foe,q.events.length,q.overlap.toFixed(2),errors.length);
 }
};
module.exports.cases=cases;
module.exports.setup=setup;
module.exports.tracker=tracker;
