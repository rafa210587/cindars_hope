'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const {kits}=require('../../grimorio'),{slots}=require('../../piloto-catalogo');
const path='Library/Revisao30/',out='prototipo/evidencia/combate-elenco/';
const bin='Library/revisao-codecs/imageio_ffmpeg/binaries/',ff=bin+fs.readdirSync(bin).find(n=>n.endsWith('.exe'));
fs.mkdirSync(out,{recursive:true});
const text=(label,x,y,size,color='fff1de')=>"drawtext=fontfile='C\\:/Windows/Fonts/segoeuib.ttf':text='"+label.replace(/'/g,'’')+"':fontsize="+size+":fontcolor=0x"+color+":x="+x+"-tw/2:y="+y;
const labels=['L','NE','N','NO','O','SO','S','SE'];
const csv=['npc,inimigo,arma,acao,direcao,distancia,pv_inicial,pv_final,dano_ms,primeiro_quadro_video,pose_no_dano,contato_corpo_a_corpo,atlas'];
for(const [key,kit] of kits){
 const dir=path+key+'/',src=dir+'log.json',dest=out+key+'.mp4';
 if(process.argv.includes('--parcial')&&!fs.existsSync(src))continue;
 const data=JSON.parse(fs.readFileSync(src)),{name}=JSON.parse(fs.readFileSync('Library/ElencoRig/'+key+'/dados.json'));
 assert.equal(data.length,8);
 const filters=['untile=8x4','settb=1/25','setpts=N','pad=200:208:0:(oh-ih)/2:color=0x0e191c','scale=800:832:flags=neighbor','pad=800:952:0:60:color=0x122025',text(name,170,12,26,'ffce82'),text(slots.weapons[kit.weapon].name.split(' · ')[0],468,15,22)];
 const hits=[];
 for(const [i,r] of data.entries()){
   const f=r.frames.find(f=>f.hp<r.hp);
   assert.equal(r.actor,key);assert.equal(f.rig,key);assert.equal(f.id,kit.weapon);assert.equal(f.ms,r.damageMs);
   if(/^weapon_(hammer|sword)_/.test(r.id))assert(f.contact&&f.frame===13,key+' '+r.dir);
   assert.equal(f.dir,['right','upright','up','upleft','left','downleft','down','downright'][i]);
   const start=32*i,end=start+31,hit=start+Math.ceil(f.ms/40);
   hits.push('eq(n,'+hit+')');
   const when=(a,b)=>":enable='between(n,"+a+","+b+")'";
   filters.push(text(labels[i],732,12,26,'9ae2cb')+when(start,end),
     text('Kobold   /   '+r.hp+' PV',400,908,22)+when(start,hit-1),
     text('Kobold   /   '+f.hp+' PV      ·      −'+(r.hp-f.hp)+' PV em '+f.ms+' ms',400,908,22,'ffce82')+when(hit,end));
   csv.push([key,r.enemy,r.id,r.action,labels[i],r.d,r.hp,f.hp,f.ms,hit,f.frame,f.contact??'n/a',f.atlas.join('|')].join(','));
 }
 const run=(vf,args)=>execFileSync(ff,['-v','error','-y','-framerate','1','-i',dir+'%d.png','-filter_threads','2','-vf',vf,...args]);
 const stale=file=>!fs.existsSync(file)||fs.statSync(file).mtimeMs<Math.max(fs.statSync(src).mtimeMs,fs.statSync(__filename).mtimeMs);
 if(stale(dir+'impacto.png'))run("untile=8x4,select='"+hits.join('+')+"',tile=4x2",['-frames:v','1',dir+'impacto.png']);
 if(!process.argv.includes('--quadros')&&stale(dest))run(filters.join(','),['-r','25','-threads','3','-preset','veryfast','-c:v','libx264','-pix_fmt','yuv420p','-crf','15','-movflags','+faststart',dest]);
}
if(csv.length===241)fs.writeFileSync(out+'auditoria.csv',csv.join('\n')+'\n');
