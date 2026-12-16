'use strict';
const path=require('node:path'),fs=require('node:fs');
module.exports=async function({load,evaluate,click,label,press,until,sleep,assert,errors}){
 await load();
 const samples=await evaluate(`(()=>{const rows=[];
  for(const [band,depth] of [1,11,26,41,56,71,86,100,101].entries()){
   const s=Estado.novo();s.scene='cave';s.adv.floor=depth;Aventura.view(s);
   const f=s.adv.visited[s.adv.run+'-'+depth];f.trap=true;f.terrain.mine.encounter.trap={x:.5,y:.7};s.x=.5;s.y=.7;
   Aventura.stepTrap(s);const pulse=Aventura.effects(s).find(e=>e.kind==='trap');
   const frames=[50,220,420,1050].map(time=>{
    const c=document.createElement('canvas');c.width=96;c.height=96;const ctx=c.getContext('2d');
    CombateAnimado.studyFrame(s,pulse.at+time,[pulse]);
    CombateAnimado.drawEffects(ctx,s,{enemies:[],shots:[]},pulse.at+time,96,96,{},()=>{});
    const bytes=ctx.getImageData(0,0,96,96).data;let colored=0,hash=1;
    for(let i=0;i<bytes.length;i++){hash=(Math.imul(31,hash)+bytes[i])>>>0;if(i%4===3&&bytes[i])colored++;}
    return {time,colored,hash};
   });rows.push({band,depth,frames});
  }return rows;})()`);
 for(const r of samples){assert.ok(r.frames.slice(0,3).every(x=>x.colored>0));assert.equal(new Set(r.frames.slice(0,3).map(x=>x.hash)).size,3);assert.equal(r.frames[3].colored,0);}
 assert.equal(new Set(samples.map(r=>r.frames[1].hash)).size,9);
 const site=await evaluate(`(()=>{const s=Estado.novo();Aventura.preset(s,'av-bioma-0');
  const f=s.adv.visited[s.adv.run+'-'+s.adv.floor];f.enemies=[];
  const p=f.sites.find(x=>x.kind==='breakable');s.x=p.x-32/3072;s.y=p.y;
  s.adv.heading='right';s.intro=-1;s.tutorial=false;Estado.salvar(s,'teste');
  const view=Aventura.view;Aventura.view=state=>{window.mecanismoObservado=state;return view(state);};return p.id;})()`);
 await click('#secondary');await label('Retomar a última cópia de teste');await until('document.querySelector("#shade").hidden');
 const state=()=>evaluate("(()=>{const s=window.mecanismoObservado||Estado.carregar('teste'),p=s.adv.visited[s.adv.run+'-'+s.adv.floor].sites.find(p=>p.id==="+JSON.stringify(site)+");return {hp:p.hp,wood:s.bag.item_material_wood||0,hero:[s.x,s.y],site:[p.x,p.y],heading:s.adv.heading,notice:document.querySelector('#toast').textContent};})()");
 const before=await state();await press('x','KeyX');
 await until('mecanismoObservado.adv.clock>=mecanismoObservado.adv.cooldowns.weapon',32);
 const cracked=await state();
 await press('q','KeyQ');
 await until('mecanismoObservado.adv.clock>=mecanismoObservado.adv.cooldowns.weapon',32);
 const broken=await state();
 assert.deepEqual([before.hp,cracked.hp,broken.hp,broken.wood-before.wood],[2,1,0,1],JSON.stringify({before,cracked,broken}));
 await press('Escape','Escape');await label('Salvar agora');
 await load();await click('#secondary');await label('Retomar a última cópia de teste');
 await until('document.querySelector("#shade").hidden');
 const restored=await state();assert.deepEqual([restored.hp,restored.wood],[0,broken.wood]);
 assert.deepEqual(errors,[]);
 const folder=path.join(__dirname,'../evidencia/pos-correcoes/mecanismos-caverna');fs.mkdirSync(folder,{recursive:true});
 fs.writeFileSync(path.join(folder,'chromium.json'),JSON.stringify({samples,site,before,cracked,broken,restored},null,2)+'\n');
 // O navegador codifica os quadros e o contêiner WebP preserva a animação em loop no chat.
 const frames=await evaluate(`(()=>{const out=[],c=document.createElement('canvas');c.width=510;c.height=330;
  const ctx=c.getContext('2d');for(let age=-160;age<=960;age+=80){
   ctx.fillStyle='#172025';ctx.fillRect(0,0,510,330);
   for(let i=0;i<9;i++){
    const x=(i%3)*170+85,y=Math.floor(i/3)*110+58;
    ctx.fillStyle='#273036';ctx.fillRect(x-81,y-51,162,101);
    ctx.save();ctx.translate(x,y);ctx.scale(2,2);BiomasCaverna.trapBurst(ctx,i,0,0,age);ctx.restore();
    ctx.fillStyle='#f1ead9';ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.fillText(BiomasCaverna.catalog[i].name,x,y+37);
   }out.push(c.toDataURL('image/webp',.88).split(',')[1]);
  }return out;})()`);
 const chunk=(tag,data)=>{const header=Buffer.alloc(8);header.write(tag);header.writeUInt32LE(data.length,4);return Buffer.concat([header,data,Buffer.alloc(data.length%2)]);};
 const header=Buffer.alloc(10);header[0]=2;header.writeUIntLE(509,4,3);header.writeUIntLE(329,7,3);
 const parts=[chunk('VP8X',header),chunk('ANIM',Buffer.alloc(6))];
 for(const frame of frames){
  const source=Buffer.from(frame,'base64'),rect=Buffer.alloc(16);rect.writeUIntLE(509,6,3);rect.writeUIntLE(329,9,3);rect.writeUIntLE(80,12,3);rect[15]=2;
  const blocks=[];for(let i=12;i<source.length;){const size=source.readUInt32LE(i+4),end=i+8+size+size%2;
   if(['VP8 ','VP8L','ALPH'].includes(source.toString('ascii',i,i+4)))blocks.push(source.subarray(i,end));i=end;}
  parts.push(chunk('ANMF',Buffer.concat([rect,...blocks])));
 }
 const body=Buffer.concat([Buffer.from('WEBP'),...parts]),riff=Buffer.alloc(8);riff.write('RIFF');riff.writeUInt32LE(body.length,4);
 fs.writeFileSync(path.join(folder,'armadilhas.webp'),Buffer.concat([riff,body]));
 console.log('PASS · nove animações de gatilho em três instantes, desaparecimento após disparo e caixote quebrado pelas teclas X e Q com um material.');
};
