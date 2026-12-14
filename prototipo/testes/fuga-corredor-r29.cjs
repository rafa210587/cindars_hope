'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.join(__dirname,'../evidencia/pos-correcoes'),out=path.join(root,'campanha-45-r29/fuga');
function prepare(raw,where,formation,stamina){
  const s=Estado.carregar('teste',{getItem:()=>raw}),a=s.adv;
  a.floor=where.floor;s.scene='cave';Aventura.view(s);
  const f=a.visited[a.run+'-'+a.floor],ids=where.ids;
  f.enemies=ids.map(id=>f.enemies.find(e=>e.id===id));f.shots=[];
  const offsets=formation==='lateral'?[[22,0],[40,0],[59,0]]:[[-11,-13],[11,-13],[24,0]];
  if(formation==='destino-ocupado')offsets[2]=[0,-51];
  Object.assign(s,{x:where.x,y:where.y,hp:where.hp,energy:stamina});
  a.clock=where.clock;a.heading='up';a.guard=0;a.grace=0;
  for(let i=0;i<f.enemies.length;i++){
    const e=f.enemies[i],[dx,dy]=offsets[i];
    Object.assign(e,{x:s.x+dx/3072,y:s.y+dy/2048,uses:0,next:a.clock+.35,pending:null});
    if(!PisoCaverna.clear(e.x,e.y,f.nodes)||!PisoCaverna.separado(s,e)||f.enemies.slice(0,i).some(o=>!PisoCaverna.separado(e,o)))throw Error('Formação inválida');
  }
  if(formation==='destino-ocupado'){
    const sentry=f.enemies[2],move=AventuraDados.sets[AventuraDados.enemies[sentry.type].actionset].actions[0],spec=AventuraDados.enemyActions[move];
    sentry.pending={id:move,form:spec.kind,x:s.x,y:s.y,duration:spec.windup,at:a.clock+spec.windup};
  }
  for(let side=0;side>=-36;side-=2)if(!PisoCaverna.clear(s.x+side/3072,s.y,f.nodes))throw Error('Piso lateral desconectado');
  for(let i=0;i<=100;i+=2)for(const side of [0,-36])if(!PisoCaverna.clear(s.x+side/3072,s.y-i/2048,f.nodes))throw Error('Piso norte desconectado');
  const dodge=Aventura.actions(s,'battle').find(o=>o.id==='av:dodge');
  if(!Estado.salvar(s,'campanha'))throw Error('Falha de cópia');
  return {source:[s.x,s.y],run:a.run,floor:a.floor,hp:s.hp,stamina:s.energy,dodge:dodge?.disabled||'disponível',
    roster:f.enemies.map(e=>[e.id,e.type,e.hp,e.x,e.y]),terrain:f.terrain.mine?.theme};
}
function probe(){
  const q=window.escape29={walk:[],inputs:[],terrainViolations:0,overlapFrames:0,maxJump:0},tick=Aventura.tick,act=Aventura.act;
  Aventura.tick=function(s,dt){q.live=s;return tick(s,dt);};
  Aventura.act=function(s,id){
    const before={x:s.x,y:s.y,v:s.energy},result=act(s,id);
    if(id==='av:dodge')q.inputs.push({t:s.adv.clock,id,result,distance:Math.hypot((s.x-before.x)*3072,(s.y-before.y)*2048),cost:before.v-s.energy});
    return result;
  };
  function sample(){
    if(q.finished)return;
    if(q.live){
      const s=q.live,a=s.adv,f=a.visited[a.run+'-'+a.floor],alive=f.enemies.filter(e=>e.hp>0),point={x:s.x,y:s.y};
      const prev=q.walk.at(-1);
      if(prev)q.maxJump=Math.max(q.maxJump,Math.hypot((point.x-prev.x)*3072,(point.y-prev.y)*2048));
      if(!PisoCaverna.clear(s.x,s.y,f.nodes))q.terrainViolations++;
      if(alive.some(e=>!PisoCaverna.separado(s,e)))q.overlapFrames++;
      q.walk.push({...point,t:a.clock,hp:s.hp,v:s.energy,nearest:Math.min(...alive.map(e=>Math.hypot((e.x-s.x)*3072,(e.y-s.y)*2048)))});
    }
    requestAnimationFrame(sample);
  }
  requestAnimationFrame(sample);
}
module.exports=async({load,evaluate,c,click,press,until,sleep,assert,errors})=>{
  fs.mkdirSync(out,{recursive:true});
  const cases=[
    {floor:95,file:'campanha-45-r27/partida-final.json',x:.5703703703703715,y:.611986821831597,hp:82,v:1.4667999973,clock:79284.68830006498,ids:['159-95-e3','159-95-e2','159-95-e4']},
    {floor:100,file:'campanha-45-r28/checkpoint-andar-100.json',x:.24938747531249958,y:.6666666666666666,hp:49,v:11.6081355,clock:79942.76310006544,ids:['161-100-e62','161-100-e64','161-100-e60']}
  ],rows=[];
  const key=(k,down)=>c('Input.dispatchKeyEvent',{type:down?'keyDown':'keyUp',key:k,code:'Key'+k.toUpperCase()});
  if(process.env.PROTO_FUGA_R29==='video'){
    const point=cases[1],raw=fs.readFileSync(path.join(root,point.file),'utf8');
    const dir=fs.mkdtempSync(path.join(__dirname,'../../Library/fuga-r29-'));
    const shots=[];
    for(const policy of ['reta','esquiva']){
      await load();await c('Emulation.setDeviceMetricsOverride',{width:840,height:660,deviceScaleFactor:1,mobile:false});
      const setup=await evaluate('('+prepare.toString()+')('+JSON.stringify(raw)+','+JSON.stringify(point)+',"fechada",'+point.v+')');
      await evaluate('('+probe.toString()+')()');await click('#start');await until('escape29.walk.length>0');
      const clip=await evaluate('(()=>{const r=document.querySelector("#world").getBoundingClientRect();return {x:Math.round(r.x+(r.width-480)/2),y:Math.round(r.y+(r.height-340)/2),width:480,height:340,scale:1}})()');
      let ended=false;
      const actions=(async()=>{await sleep(80);await key('w',true);if(policy==='esquiva')await press(' ','Space');await sleep(1250);await key('w',false);await sleep(220);ended=true;})();
      const frames=[];
      while(!ended){
        const started=performance.now();
        const shot=await c('Page.captureScreenshot',{format:'png',clip});
        const file=policy+'-'+String(frames.length).padStart(4,'0')+'.png';
        fs.writeFileSync(path.join(dir,file),Buffer.from(shot.data,'base64'));frames.push({file,time:started});
        await sleep(14);
      }
      await actions;const stats=await evaluate('(()=>{const q=escape29;q.finished=true;return {last:q.walk.at(-1),inputs:q.inputs}})()');
      shots.push({policy,frames,hp:stats.last.hp,north:(setup.source[1]-stats.last.y)*2048,inputs:stats.inputs});
    }
    fs.writeFileSync(path.join(dir,'shots.json'),JSON.stringify(shots,null,2));console.log(dir);assert.deepEqual(errors,[]);return;
  }
  for(const point of cases)for(const formation of ['lateral','fechada'])for(const policy of ['reta','contorno','dash-reta','dash-contorno']){
    const raw=fs.readFileSync(path.join(root,point.file),'utf8');
    await load();const setup=await evaluate('('+prepare.toString()+')('+JSON.stringify(raw)+','+JSON.stringify(point)+','+JSON.stringify(formation)+','+point.v+')');
    await evaluate('('+probe.toString()+')()');await click('#start');await until('escape29.walk.length>0');
    if(policy.includes('contorno')){await key('a',true);await sleep(320);await key('a',false);}
    await key('w',true);
    if(policy.startsWith('dash'))await press(' ','Space');
    await sleep(1250);await key('w',false);
    const run=await evaluate('(()=>{const q=escape29;q.finished=true;const {live,finished,...rest}=q;return rest})()');
    const last=run.walk.at(-1);
    const north=(setup.source[1]-last.y)*2048,side=(last.x-setup.source[0])*3072;
    rows.push({sourceHash:crypto.createHash('sha256').update(raw).digest('hex'),formation,policy,setup,north,side,escaped:north>=75&&last.hp>0,finalHp:last.hp,nearest:last.nearest,...run});
    fs.writeFileSync(path.join(out,'travessias.json'),JSON.stringify(rows));
    console.log(point.floor,formation,policy,Math.round(north),last.hp,run.overlapFrames,run.inputs[0]?.result);
  }
  assert.deepEqual(errors,[]);assert.ok(rows.every(r=>r.terrainViolations===0));
  assert.ok(rows.every(r=>r.overlapFrames===0));
  assert.ok(rows.filter(r=>r.policy.includes('contorno')||r.formation==='lateral').every(r=>r.escaped));
  const straight=rows.filter(r=>r.formation==='fechada'&&r.policy==='reta');
  assert.ok(straight.every(r=>!r.escaped));
  const dashed=rows.filter(r=>r.formation==='fechada'&&r.policy==='dash-reta');
  assert.equal(dashed.find(r=>r.setup.floor===95).inputs[0].cost,0);
  assert.ok(dashed.find(r=>r.setup.floor===100).escaped);
};
module.exports.prepare=prepare;
