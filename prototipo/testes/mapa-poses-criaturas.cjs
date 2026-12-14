'use strict';
const path=require('node:path'),fs=require('node:fs');
const candidates=[
 ['enemy_abyssal_void_reaver','reaverPhaseRend','Reaver abissal','Rasgo de Fase'],
 ['enemy_veilkin_blademaster','mirrorRiposte','Mestre da lâmina','Aparar Espelhado'],
 ['enemy_blackstone_wyvern','wyvernBarbedSting','Serpe de Blackstone','Ferrão Farpado'],
 ['enemy_corrupted_orc_champion','action_corrupted_orc_champion_special','Campeão orc','Pancada enfurecida'],
 ['enemy_draconic_guardian','guardianThrust','Guardião dracônico','Estocada'],
 ['enemy_drow_shadowblade','shadowDance','Lâmina das sombras','Dança das Sombras']
];
async function textures(types){
 const results=[];
 for(const type of types){
  let image;
  for(let i=0;i<100&&!image;i++){image=CriaturasAnimadas.texture(type);if(!image)await new Promise(r=>setTimeout(r,20));}
  if(!image)throw Error('Folha ausente: '+type);
  results.push({type,src:image.src.split('/prototipo/').pop(),dimensions:[image.naturalWidth,image.naturalHeight]});
 }
 return results;
}
function openStage(list){
 document.documentElement.style.overflow='hidden';document.body.style.overflow='hidden';
 const canvas=document.createElement('canvas');canvas.width=432;canvas.height=450;
 Object.assign(canvas.style,{display:'block',position:'fixed',inset:'0',width:'432px',height:'450px',zIndex:999999});
 document.body.append(canvas);
 const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
 const world={x:.8,y:.9,adv:{clock:0,run:1,floor:85},scene:'cave'};
 const records=[],draw=CriaturasAnimadas.draw;
 CriaturasAnimadas.draw=function(c,img,type,frame,...rest){records.push({type,frame});return draw(c,img,type,frame,...rest);};
 window.posePanel={records,draw(k){
  const contact=k>=8,now=contact?900+(k-8)*45:k*125;
  ctx.fillStyle='#192022';ctx.fillRect(0,0,432,450);
  ctx.fillStyle='#ede4c7';ctx.font='bold 17px system-ui';ctx.fillText('Golpes das criaturas',14,24);
  ctx.font='13px system-ui';ctx.fillText(contact?'Contato e recuperação':'Preparação do ataque',14,44);
  list.forEach(([type,id,title,name],i)=>{
   const cx=14+i%2*212,cy=57+Math.floor(i/2)*128;
   ctx.fillStyle='#283434';ctx.fillRect(cx,cy,199,120);
   ctx.fillStyle='#ecede5';ctx.font='bold 13px system-ui';ctx.fillText(title,cx+8,cy+17);
   ctx.fillStyle='#c1c9b9';ctx.font='12px system-ui';ctx.fillText(name,cx+8,cy+33);
   const e={...AventuraDados.enemies[type],id:'preview'+i,type,x:.4,y:.4,phase:2,hp:100,maxHp:100};
   if(!contact)e.pending={id,at:.9,duration:.9,x:.52,y:.4};
   world.adv.clock=now/1000;
   const events=contact?[{actor:e.id,kind:'release',at:900,art:id,x:.4,y:.4,tx:.52,ty:.4}]:[];
   CombateAnimado.studyFrame(world,now,events);
   CombateAnimado.drawEnemy(ctx,world,{},now,e,cx+99,cy+111,67,1000,700,QuadrosMundo,()=>'',()=>{},()=>{});
  });
 }};
}
module.exports=async({load,evaluate,c,viewport,until,sleep,assert,errors})=>{
 const root=path.join(__dirname,'../evidencia/animacoes-criaturas');fs.mkdirSync(root,{recursive:true});
 await viewport(432,450);await load();
 const types=await evaluate('Object.keys(FichasCriaturas)');
 const inventory=[];
 for(let i=0;i<types.length;i+=12)inventory.push(...await evaluate('('+textures.toString()+')('+JSON.stringify(types.slice(i,i+12))+')'));
 const url=await evaluate('location.href');
 await c('Page.navigate',{url:url+(url.includes('?')?'&':'?')+'semhd'});
 await until('document.readyState==="complete" && !!globalThis.CriaturasAnimadas');
 const standard=[];
 for(let i=0;i<types.length;i+=12)standard.push(...await evaluate('('+textures.toString()+')('+JSON.stringify(types.slice(i,i+12))+')'));
 assert.equal(standard.length,inventory.length);
 for(let i=0;i<standard.length;i++){assert.ok(!standard[i].src.includes('arte-hd/'));assert.deepEqual(standard[i].dimensions,inventory[i].dimensions);}
 await load();
 await evaluate('('+textures.toString()+')('+JSON.stringify(candidates.map(x=>x[0]))+')');
 await evaluate('('+openStage.toString()+')('+JSON.stringify(candidates)+')');
 const framesDir=path.join(root,'quadros');fs.mkdirSync(framesDir,{recursive:true});
 for(let i=0;i<16;i++){
  await evaluate('posePanel.draw('+i+')');
  const shot=await c('Page.captureScreenshot',{format:'png'});
  fs.writeFileSync(path.join(framesDir,String(i).padStart(2,'0')+'.png'),Buffer.from(shot.data,'base64'));
 }
 const frames=await evaluate('posePanel.records');
 const catalog=require('../criaturas-fichas.js');
 const actual=candidates.map(([type,id])=>({type,id,expected:catalog[type][2][id],frames:frames.filter(r=>r.type===type).map(r=>r.frame)}));
 fs.writeFileSync(path.join(root,'chromium.json'),JSON.stringify({inventory,standard,actual},null,2));
 assert.equal(inventory.length,178);for(const row of actual){
  assert.ok(row.frames.length>=15,row.type);
  assert.ok(row.frames.slice(0,12).every(f=>f[0]===row.expected),row.id);
  assert.ok(new Set(row.frames.filter(f=>f[0]===row.expected).map(f=>f[1])).size>=10,row.type);
 }
 await load();
 const raw=fs.readFileSync(path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r39/vigor/vigor-natural.json'),'utf8');
 await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(raw)+')');
 await load();await evaluate('('+textures.toString()+')(["enemy_abyssal_void_reaver","enemy_void_tick"])');
 await evaluate(`(()=>{window.livePoses=[];const seq=CriaturasAnimadas.sequence,draw=CriaturasAnimadas.draw,frames=new WeakMap();
  CriaturasAnimadas.sequence=(type,o)=>{const f=seq(type,o),id=o.pending?.id||o.release?.art;
   if(f&&id)frames.set(f,{id,phase:o.pending?'aviso':'soltura',clock:o.clock});return f;};
  CriaturasAnimadas.draw=(ctx,img,type,f,...args)=>{const frame=frames.get(f);if(frame)livePoses.push({type,...frame,row:f[0],column:f[1]});return draw(ctx,img,type,f,...args);};
  document.querySelector('#start').click();})()`);
 await until('livePoses.some(p=>p.id==="reaverPhaseRend"&&p.phase==="soltura")');
 await sleep(700);
 const live=await evaluate('livePoses');
 fs.writeFileSync(path.join(root,'encontro-85.json'),JSON.stringify(live,null,2));
 assert.ok(live.some(v=>v.type==='enemy_abyssal_void_reaver'&&v.id==='reaverPhaseRend'&&v.phase==='aviso'&&v.column<8));
 assert.ok(live.some(v=>v.type==='enemy_abyssal_void_reaver'&&v.id==='reaverPhaseRend'&&v.phase==='soltura'&&v.column>=8));
 assert.deepEqual(errors,[]);console.log(inventory.length+' texturas, '+actual.length+' golpes e combate no 85.');
};
