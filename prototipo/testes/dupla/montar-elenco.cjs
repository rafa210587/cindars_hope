'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const {kits}=require('../../grimorio'),{slots}=require('../../piloto-catalogo');
const path='Library/ElencoRig/',out='prototipo/evidencia/elenco-rig/';
const bin='Library/revisao-codecs/imageio_ffmpeg/binaries/',ff=bin+fs.readdirSync(bin).find(n=>n.endsWith('.exe'));
fs.mkdirSync(out,{recursive:true});
const text=(label,x,y,size,color='fff1de')=>"drawtext=fontfile='C\\:/Windows/Fonts/segoeuib.ttf':text='"+label.replace(/'/g,'’')+"':fontsize="+size+":fontcolor=0x"+color+":x="+x+"-tw/2:y="+y;
const atlas=process.argv.includes('--atlas27');
const actors=[],rows=['npc,casos,quadros,direcoes,conjunto,arma,traje,escudo,capa,elemento'];
for(const key of kits.keys()){
 const dir=path+key+'/',src=dir+'dados.json',dest=out+key+'.mp4';
 if(!fs.existsSync(src)&&process.argv.includes('--parcial'))continue;
 const data=JSON.parse(fs.readFileSync(src));
 assert.equal(key,data.key);const novo=!!data.atlas;
 assert.equal(data.frames,novo?192:160);
 if(novo){
   assert.equal(new Set(data.gear.map(g=>g.armor)).size,5);
   assert.equal(data.vistas.length,6);
   assert.equal(data.width,256);assert.equal(data.height,240);
   assert.deepEqual(data.bordas,[],key+' encostou na borda');
   for(let j=0;j<4;j++)assert(fs.readFileSync(dir+'tira-'+j+'.png').equals(fs.readFileSync(dir+'tira-'+(20+j)+'.png')),key+' não voltou ao traje original');
   for(const v of data.vistas)assert(Object.keys(v).length===8&&Object.values(v).every(n=>n===32));
 }assert.equal(data.cases,1024);
 assert.equal(data.gear[0].id,kits.get(key).weapon);
 const labels=data.gear.map((g,i)=>{
   rows.push([key,data.cases,data.frames,8,i+1,g.id,g.armor,g.shield,g.cape,g.element].join(','));
   return slots.weapons[g.id].name.split(' · ')[0]+(g.shield?' + escudo':'')+'   /   '+slots.armor[g.armor].name;
 });
 actors.push({key,name:data.name,labels});
 if(atlas&&['npc_gurd','npc_brumdar','npc_sael'].includes(key))continue;
 if(atlas)assert(novo,key+' precisa de nova captura');
 if(fs.existsSync(dest)&&fs.statSync(dest).mtimeMs>Math.max(fs.statSync(src).mtimeMs,fs.statSync(__filename).mtimeMs))continue;
 const w=2*(data.width||192),h=2*(data.height||176);
 const filters=['untile=2x4','setpts=N/(20*TB)','scale='+4*w+':'+2*h+':flags=neighbor','pad='+4*w+':'+(2*h+90)+':0:90:color=0x122025',text(data.name,2*w,10,30,'ffce82')];
 for(const [i,label] of ['L','NE','N','NO','O','SO','S','SE'].entries()){
   const y=90+Math.floor(i/4)*h;
   filters.push('drawbox=x='+(i%4*w)+':y='+y+':w='+w+':h='+h+':color=0x142326:t=2',text(label,32+i%4*w,y+14,22));
 }
 if(novo)filters.push(text('Retorno ao traje original   /   '+labels[0],2*w,51,23,'9ae2cb')+":enable='between(n,160,191)'");
 labels.forEach((label,i)=>filters.push(text((i+1)+' / 5     '+label,2*w,51,23,'fff2d4')+":enable='between(n,"+(i*32)+","+(i*32+31)+")'"));

 execFileSync(ff,['-v','error','-y','-framerate','2.5','-i',dir+'tira-%d.png','-vf',filters.join(','),'-frames:v',String(data.frames),'-r','20','-c:v','libx264','-threads','3','-preset','veryfast','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',dest+'.tmp.mp4']);
 fs.renameSync(dest+'.tmp.mp4',dest);
 console.log(key);
}
if(actors.length===kits.size){
 fs.writeFileSync(out+'elenco.js','globalThis.elencoEquipado='+JSON.stringify(actors,null,1)+';\n');
 fs.writeFileSync(out+'equipamentos.csv',rows.join('\n')+'\n');
}
