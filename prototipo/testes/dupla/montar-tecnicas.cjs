'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const {kits,catalog}=require('../../grimorio'),{slots}=require('../../piloto-catalogo');
const path='Library/Tecnicas30/',out='prototipo/evidencia/tecnicas-elenco/';
const bin='Library/revisao-codecs/imageio_ffmpeg/binaries/',ff=bin+fs.readdirSync(bin).find(n=>n.endsWith('.exe'));
fs.mkdirSync(out,{recursive:true});
const text=(label,x,y,size,color='fff1de')=>"drawtext=fontfile='C\\:/Windows/Fonts/segoeuib.ttf':text='"+label.replace(/'/g,'’')+"':fontsize="+size+":fontcolor=0x"+color+":x="+x+"-tw/2:y="+y;
const labels=['L','NE','N','NO','O','SO','S','SE'];
const index={},rows=['npc,rumo,inimigo,arma_pesado,dano_ms,contato,arma_tecnica,tecnica,ativacao_ms,pulsos_no_video,pv_inicio,pv_fim'];
for(const [key,kit] of kits){
 const dir=path+key+'/',dest=out+key+'.mp4';
 const files=['h','t'].map(c=>dir+c+'.json');
 if(process.argv.includes('--parcial')&&!files.every(f=>fs.existsSync(f)))continue;
 const [heavy,skill]=files.map(f=>JSON.parse(fs.readFileSync(f)));
 const info=index[key]={list:kit.ids.map(id=>id+' '+catalog[id].name+(catalog[id].fx?'':' (passiva)')),name:kit.name,weapon:slots.weapons[heavy[0].id].name.split(' · ')[0],swap:heavy[0].id!==kit.weapon,skill:skill[0].name,id:skill[0].technique};
 const filters=['scale=1200:624:flags=neighbor','pad=1200:760:0:80:color=0x122025',
   text(info.name,600,7,24),text('Pesado dirigido  /  '+info.weapon,300,43,22,'ffce82'),
   text(info.id+'  /  '+info.skill,900,43,22,'9ae2cb')];
 const when=(a,b)=>":enable='between(n,"+a+","+b+")'";
 for(const [i,label] of labels.entries()){
   const h=heavy[i],s=skill[i],f=h.frames.find(f=>f.ms===h.damageMs);
   assert.equal(h.actor,key);assert.equal(s.actor,key);assert.equal(h.dir,s.dir);
   assert.equal(s.chosen,info.id);assert.equal(s.id,kit.weapon);
   assert(f.contact&&f.frame===29&&f.action==='heavy'&&s.steps>0);
   const start=32*i,end=start+31,hit=start+Math.ceil(h.damageMs/60),cast=start+Math.ceil(s.at/60);
   filters.push(text(label,52,12,26,'ffce82')+when(start,end),
     text('Preparação',300,720,21)+when(start,hit-1),
     text('Dano em '+h.damageMs+' ms   ·   '+f.hp+' PV',300,720,21,'ffce82')+when(hit,end),
     text('Preparação da técnica',900,720,21)+when(start,cast-1),
     text('Ativação em '+s.at+' ms',900,720,21,'9ae2cb')+when(cast,end));
   rows.push([key,label,h.enemy,h.id,h.damageMs,f.contact,s.id,s.chosen,s.at,s.steps,s.hp,s.remaining].join(','));
 }
 if(fs.existsSync(dest)&&fs.statSync(dest).mtimeMs>Math.max(...[...files,__filename].map(f=>fs.statSync(f).mtimeMs)))continue;
 const input=c=>['-framerate','25/48','-i',dir+c+'%d.png'];
 const split='untile=8x4,settb=3/50,setpts=N';
 execFileSync(ff,['-v','error','-y',...input('h'),...input('t'),'-filter_complex_threads','2','-filter_complex',
   '[0:v]'+split+'[h];[1:v]'+split+'[t];[h][t]hstack,'+filters.join(','),
   '-r','50/3','-threads','3','-preset','veryfast','-c:v','libx264','-pix_fmt','yuv420p','-crf','15','-movflags','+faststart',dest]);
}
if(Object.keys(index).length===kits.size){
 fs.writeFileSync(out+'videos.js','globalThis.tecnicasFilmadas='+JSON.stringify(index,null,1)+';\n');
 fs.writeFileSync(out+'videos.csv',rows.join('\n')+'\n');
}
