'use strict';
const fs=require('node:fs');
const path=require('node:path');
const folder=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r19/guarda');
const checkpoint=require('../evidencia/pos-correcoes/campanha-45-r18/partida-final.json');

// Repete um único golpe na geometria e com os atributos do checkpoint do 80.
function duel(E,A,source,heading,timing,projectile){
  const s=E.carregar('guarda',{getItem:()=>JSON.stringify(source)}),a=s.adv;
  const f=a.visited[a.run+'-'+a.floor],foe=f.enemies.find(e=>e.id==='77-80-boss-add22-1');
  for(const e of f.enemies)if(e!==foe)e.sealed=true;
  f.shots=[];f.trap=false;
  a.dot=null;a.fonteExposure=null;a.conflict=null;a.guard=0;a.barrier=0;a.spellBarrier=null;a.grace=0;
  s.energy=100;s.hp=100;
  const start=a.clock;
  if(projectile){
    foe.sealed=true;
    f.shots.push({x:s.x+28/3072,y:s.y,dx:-1,dy:0,left:120,speed:380,damage:32,element:'physical',statuses:[],art:'beam',creature:foe.type});
  }else{
    for(let i=0;i<800&&!foe.pending;i++)A.tick(s,.025);
    if(!foe.pending)throw Error('O emboscador não preparou ataque');
    const left=foe.pending.at-a.clock-(timing==='perfect'?.075:.3);
    if(left>0)for(let n=0;n<Math.ceil(left/.025);n++)A.tick(s,left/Math.ceil(left/.025));
  }
  const dx=projectile?1:(foe.x-s.x)*3072,dy=projectile?0:(foe.y-s.y)*2048;
  const rightward=Math.abs(dx)>=Math.abs(dy);
  const front=rightward?(dx>=0?'right':'left'):(dy>=0?'down':'up');
  const back={right:'left',left:'right',up:'down',down:'up'}[front];
  a.heading=heading==='front'?front:back;
  const move=projectile?'beam':foe.pending.id;
  if(timing!=='none')A.act(s,'av:block');
  if(projectile&&timing==='normal')a.perfectGuardUntil=a.clock-1;
  const hp=s.hp,posture=foe.posture||0;
  for(let i=0;i<36;i++){
    A.tick(s,.025);
    if(projectile?!f.shots.length:!foe.pending||foe.pending.follow)break;
  }
  return {floor:a.floor,creature:foe.type,move,heading:a.heading,elapsed:+(a.clock-start).toFixed(3),hpBefore:hp,hpAfter:s.hp,damage:hp-s.hp,postureBefore:posture,postureAfter:foe.posture||0};
}
function matrix(run){
  const rows=[];
  for(const attack of ['melee','projectile'])for(const position of ['front','back'])for(const timing of ['none','normal','perfect'])
    rows.push({...run(position,timing,attack==='projectile'),attack,position,timing});
  return rows;
}
function write(name,rows){
  fs.mkdirSync(folder,{recursive:true});
  fs.writeFileSync(path.join(folder,name+'.json'),JSON.stringify(rows,null,2)+'\n');
}
async function browser({c,load,evaluate,click,until,viewport,press,errors}){
  const rows=await evaluate('('+matrix.toString()+')((h,t,p)=>('+duel.toString()+')(Estado,Aventura,'+JSON.stringify(checkpoint)+',h,t,p))');
  if(errors.length)throw Error(errors.join('\n'));
  write('chromium',rows);
  const assert=require('node:assert/strict'),cases=[];
  const read=()=>evaluate('(()=>{const s=window.guardWalker;return {active:Aventura.guardActive(s),energy:s.energy,clock:s.adv.clock,speed:Aventura.speed(s),scene:s.scene};})()');
  for(const [width,height,touch] of [[1024,720,false],[412,850,true],[850,412,true]]){
    await viewport(width,height);await c('Emulation.setTouchEmulationEnabled',{enabled:touch,maxTouchPoints:5});
    await evaluate('('+function(source){
      // Só o controlador de entrada é exercitado aqui. Isola ameaças do save real.
      const a=source.adv,f=a.visited[a.run+'-'+a.floor];f.enemies=[];f.shots=[];f.trap=false;
      a.dot=null;a.fonteExposure=null;a.guard=0;source.energy=100;source.hp=100;
      localStorage.setItem('cindars-hope.web.v1.campanha',JSON.stringify(source));
    }.toString()+')('+JSON.stringify(checkpoint)+')');
    await load();
    await evaluate('(()=>{const tick=Aventura.tick;Aventura.tick=(s,dt)=>{window.guardWalker=s;return tick(s,dt);};})()');
    await click('#start');await until('!!window.guardWalker');
    const initial=await read(),point=await evaluate(`(()=>{const r=document.querySelector('[data-touch-action="block"]').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2,id:1};})()`);
    const begin=()=>touch?c('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]}):c('Input.dispatchKeyEvent',{type:'keyDown',key:'Shift',code:'ShiftLeft',windowsVirtualKeyCode:16});
    const end=()=>touch?c('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}):c('Input.dispatchKeyEvent',{type:'keyUp',key:'Shift',code:'ShiftLeft',windowsVirtualKeyCode:16});
    await begin();await until('Aventura.guardActive(guardWalker)');await until('guardWalker.adv.clock>'+JSON.stringify(initial.clock+2.35));
    const held=await read();await end();const released=await read();
    assert.ok(held.active&&held.energy<initial.energy-34);assert.ok(!released.active);assert.ok(released.speed>held.speed);
    await begin();await until('Aventura.guardActive(guardWalker)');
    if(touch)await c('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
    else{await press('i','KeyI');await end();}
    const cancelled=await read();assert.ok(!cancelled.active);
    cases.push({width,height,touch,initial,held,released,cancelled});
  }
  assert.deepEqual(errors,[]);write('controles',cases);
}
module.exports={duel,matrix,checkpoint,browser};
if(require.main===module){
  const E=require('../estado'),A=require('../aventura');require('../aldeia');require('../mochila');
  const rows=matrix((h,t,p)=>duel(E,A,checkpoint,h,t,p));
  write(process.argv[2]||'depois',rows);
  console.table(rows.map(({attack,position,timing,damage,move})=>({attack,position,timing,damage,move})));
}
