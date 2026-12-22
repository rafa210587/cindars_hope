'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const {kits,catalog}=require('../../grimorio'),{slots}=require('../../piloto-catalogo');
const path='Library/IA30/',out='prototipo/evidencia/ia-elenco/';
const bin='Library/revisao-codecs/imageio_ffmpeg/binaries/',ff=bin+fs.readdirSync(bin).find(n=>n.endsWith('.exe'));
fs.mkdirSync(out,{recursive:true});
const text=(label,x,y,size,color='fff1de')=>"drawtext=fontfile='C\\:/Windows/Fonts/segoeuib.ttf':text='"+label.replace(/'/g,'’')+"':fontsize="+size+":fontcolor=0x"+color+":x="+x+"-tw/2:y="+y;
const labels=['L','NE','N','NO','O','SO','S','SE'];
const modes=['light','heavy','skill'],index={},rows=['npc,rumo,arma,decisao,animacao,tecnica,ativacao_ms,primeira_perda_pv_ms,pv_inicio,pv_fim,contato'];
for(const [key,kit] of kits){
 const dir=path+key+'/',dest=out+key+'.mp4',files=modes.map(c=>dir+c+'.json');
 if(process.argv.includes('--parcial')&&!files.every(f=>fs.existsSync(f)))continue;
 const clips=files.map(f=>JSON.parse(fs.readFileSync(f)));
 const name=slots.weapons[kit.weapon].name.split(' · ')[0];
 const skills=[...new Set(clips[2].map(l=>l.chosen))];
 const secondary=clips[2].flatMap(l=>l.frames).find(f=>f.id&&f.id!==kit.weapon)?.id;
 if(secondary)assert.equal(secondary,kit.secondary);
 index[key]={weapon:name,secondary:secondary&&slots.weapons[secondary].name.split(' · ')[0],skills:skills.map(id=>catalog[id].name)};
 const filters=['scale=1800:624:flags=neighbor','pad=1800:788:0:100:color=0x122025',
   text(kit.name+'  /  '+name,900,10,28),text('Leve',300,58,27,'9ae2cb'),text('Pesado',900,58,27,'ffce82'),text(secondary?'Técnica  /  '+index[key].secondary:'Técnica',1500,58,27,'bfbcff')];
 const when=(a,b)=>":enable='between(n,"+a+","+b+")'";
 for(const [i,label] of labels.entries()){
   const start=i*24,end=start+23;
   filters.push(text(label,52,13,26,'ffce82')+when(start,end));
   for(const [j,mode] of modes.entries()){
     const r=clips[j][i],skill=j===2,at=skill?r.at:r.damageMs;
     assert.equal(r.actor,key);assert.equal(r.intent,mode);assert.equal(r.id,kit.weapon);
     assert.equal(r.dir,['right','upright','up','upleft','left','downleft','down','downright'][i]);
     const f=r.frames.find(f=>f.ms===at);
     assert(f.foe&&f.rig===key&&f.dir===r.dir);
     if(skill)assert(kit.ids.includes(r.chosen)&&r.steps>0);
     else{
       assert(f.hp<r.hp&&f.id===kit.weapon&&!r.chosen);
       if(/^weapon_(hammer|sword)_/.test(r.id))assert(f.contact&&f.frame===(j?29:13),key+' '+mode+' '+label);
     }
     const event=start+Math.ceil(at/60),x=300+j*600;
     filters.push(text(['Abertura curta','Abertura longa','Guarda normal'][j],x,741,24)+when(start,event-1),
      text((skill?r.name:'−'+(r.hp-f.hp)+' PV')+'   ·   '+at+' ms',x,741,23,['9ae2cb','ffce82','bfbcff'][j])+when(event,end));
     rows.push([key,label,r.id,r.intent,r.action,r.chosen||'',r.at??'',r.damageMs??'',r.hp,r.remaining,f.contact??'n/a'].join(','));
   }
 }
 if(fs.existsSync(dest)&&fs.statSync(dest).mtimeMs>Math.max(...[...files,__filename].map(f=>fs.statSync(f).mtimeMs)))continue;
 const input=c=>['-framerate','25/36','-i',dir+c+'%d.png'];
 const split='untile=8x3,settb=3/50,setpts=N';
 execFileSync(ff,['-v','error','-y',...modes.flatMap(input),'-filter_complex_threads','2','-filter_complex',
   '[0:v]'+split+'[a];[1:v]'+split+'[b];[2:v]'+split+'[c];[a][b][c]hstack=inputs=3,'+filters.join(','),
   '-r','50/3','-threads','3','-preset','veryfast','-c:v','libx264','-pix_fmt','yuv420p','-crf','15','-movflags','+faststart',dest]);
}
if(Object.keys(index).length===kits.size){
 fs.writeFileSync(out+'videos.js','globalThis.decisoesFilmadas='+JSON.stringify(index,null,1)+';\n');
 fs.writeFileSync(out+'videos.csv',rows.join('\n')+'\n');
}
