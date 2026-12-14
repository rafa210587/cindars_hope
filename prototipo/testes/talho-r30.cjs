'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
function prepare(raw){
  const s=Estado.carregar('teste',{getItem:()=>raw}),a=s.adv,f=a.visited[a.run+'-'+a.floor];
  const e=f.enemies.find(o=>o.id==='182-91-e57');f.enemies=[e];f.shots=[];
  Aventura.view(s);
  const home={x:e.x,y:e.y};let found=false;
  for(let radius=0;!found&&radius<=12;radius++)for(let j=-radius;j<=radius&&!found;j++)for(let i=-radius;i<=radius&&!found;i++){
    const x=home.x+i*16/3072,y=home.y+j*16/2048;
    if(Math.max(Math.abs(i),Math.abs(j))!==radius)continue;
    found=[-40,0,24,60,95,120].every(dx=>[0,24].every(dy=>PisoCaverna.clear(x+dx/3072,y+dy/2048,f.nodes)&&Aventura.sight(s,{x,y},{x:x+dx/3072,y:y+dy/2048})));
    if(found){e.x=x;e.y=y;}
  }
  if(!found)throw Error('Câmara sem espaço para o ensaio');
  s.x=e.x+24/3072;s.y=e.y;a.heading='left';a.grace=0;a.guard=0;e.uses=1;e.next=0;e.pending=null;
  if(!Estado.salvar(s,'campanha'))throw Error('Falha ao copiar');
  const q=window.cleave={inputs:[],start:null,end:null},tick=Aventura.tick,act=Aventura.act;
  Aventura.act=function(s,id){const r=act(s,id);q.inputs.push({id,r});return r;};
  Aventura.tick=function(s,dt){
    const a=s.adv,e=a.visited[a.run+'-'+a.floor].enemies[0],snap=()=>({clock:a.clock,hp:s.hp,corruption:a.corruption,energy:s.energy,x:s.x,y:s.y,ex:e.x,ey:e.y,guard:a.guard,grace:a.grace,heading:a.heading});
    const before=snap(),p=e.pending,r=tick(s,dt);q.debug={before,sight:Aventura.sight(s,s,e),next:e.next,scene:s.scene,uses:e.uses};
    if(!q.start&&e.pending){q.start={...snap(),pending:{...e.pending}};}
    if(q.start&&!q.end&&p?.id===q.start.pending.id&&!e.pending)q.end={before,...snap()};
    return r;
  };
  return {level:s.level,run:a.run,floor:a.floor,id:e.id,gear:a.worn,hp:s.hp};
}
module.exports=async({load,evaluate,c,press,click,until,sleep,assert,errors})=>{
  const edition=process.env.PROTO_TALHO_R30;
  const dir=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r30'),out=path.join(dir,'talho');
  fs.mkdirSync(out,{recursive:true});
  const raw=fs.readFileSync(path.join(dir,'checkpoint-nivel-72.json'),'utf8'),rows=[];
  const key=(type,key,code)=>c('Input.dispatchKeyEvent',{type,key,code});
  for(const tactic of ['parado','guarda','recuar','esquiva','flanco']){
    await load();const setup=await evaluate('('+prepare.toString()+')('+JSON.stringify(raw)+')');
    await click('#start');try{await until('!!cleave.start',40);}catch(err){throw Error(err.message+' '+JSON.stringify(await evaluate('cleave.debug')));}
    let held=null;
    if(tactic==='guarda')held=['Shift','ShiftLeft'];
    if(tactic==='recuar')held=['d','KeyD'];
    if(tactic==='flanco'){await key('keyDown','s','KeyS');await sleep(210);await key('keyUp','s','KeyS');held=['a','KeyA'];}
    if(tactic==='esquiva'){await sleep(210);held=['w','KeyW'];}
    if(held)await key('keyDown',...held);
    if(tactic==='esquiva')await press(' ','Space');
    await until('!!cleave.end');
    if(held)await key('keyUp',...held);
    const data=await evaluate('cleave'),{start,end}=data;
    rows.push({tactic,setup,damage:start.hp-end.hp,corruption:end.corruption-start.corruption,windup:start.pending.duration,msObserved:Math.round((end.clock-start.clock)*1000),dxAtContact:(end.before.x-end.ex)*3072,dyAtContact:(end.before.y-end.ey)*2048,...data});
    fs.writeFileSync(path.join(out,edition+'.json'),JSON.stringify({saveSha256:crypto.createHash('sha256').update(raw).digest('hex'),rows},null,2));
    assert.equal(start.pending.id,edition==='antes'?'action_corrupted_bone_knight_special':'corruptedCleave');
  }
  if(edition!=='antes'){
    const by=Object.fromEntries(rows.map(row=>[row.tactic,row]));
    assert.ok(by.parado.damage>by.guarda.damage&&by.guarda.damage>0);
    for(const name of ['esquiva','flanco','recuar'])assert.equal(by[name].damage,0,name);
    assert.ok(by.flanco.dxAtContact<0&&Math.hypot(by.flanco.dxAtContact,by.flanco.dyAtContact)<by.parado.start.pending.sweepPx);
    assert.ok(by.parado.corruption>0);assert.equal(by.flanco.corruption,0);
  }
  assert.deepEqual(errors,[]);
};
