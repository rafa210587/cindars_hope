'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const {kits}=require('../../grimorio');
const path='Library/IA30/',out='prototipo/evidencia/oclusao-elenco/';
const bin='Library/revisao-codecs/imageio_ffmpeg/binaries/',ff=bin+fs.readdirSync(bin).find(n=>n.endsWith('.exe'));
fs.mkdirSync(out,{recursive:true});
const text=(label,x,y,size,color='fff1de')=>"drawtext=fontfile='C\\:/Windows/Fonts/segoeuib.ttf':text='"+label.replace(/'/g,'’')+"':fontsize="+size+":fontcolor=0x"+color+":x="+x+"-tw/2:y="+y;
const labels=['L','NE','N','NO','O','SO','S','SE'];
const before='Library/Oclusao30/armas-antes/',modes=['light','heavy','skill'];
if(process.argv.includes('--congelar')){
 // Não sobrescrever a tomada anterior quando a captura for retomada.
 assert(!fs.existsSync(before),'Já existe uma referência em '+before);
 const names=[...kits.keys()].flatMap(k=>modes.flatMap(m=>
   [m+'.json',...labels.map((_,i)=>m+i+'.png')].map(n=>k+'/'+n)));
 for(const file of names)assert(fs.statSync(path+file).size>0,file);
 for(const key of kits.keys())fs.mkdirSync(before+key,{recursive:true});
 for(const file of names)fs.copyFileSync(path+file,before+file,fs.constants.COPYFILE_EXCL);
 console.log(names.length,'arquivos preservados');
 process.exit(0);
}
function sheet(dir,clips){
 const graph=clips.map((set,j)=>{
   const frames=set.map((l,i)=>'eq(n,'+(24*i+Math.ceil((j===2?l.at+180:l.damageMs)/60))+')');
   return '['+j+":v]untile=8x3,select='"+frames.join('+')+"',tile=4x2[t"+j+']';
 });
 execFileSync(ff,['-v','error','-y',...modes.flatMap(c=>['-framerate','1','-i',dir+c+'%d.png']),
   '-filter_complex_threads','1','-filter_complex',graph.join(';')+';[t0][t1][t2]vstack=inputs=3','-frames:v','1',dir+'poses.png']);
}
const rows=['npc,rumo,modo,arma,tecnica,evento_ms,pv_antes,pv_depois,contato_antes,contato_depois,distancia_px_antes,distancia_px_depois,passagens_evento,px_alvo_evento,px_efeitos_evento,max_px_alvo,max_px_efeitos'];
const root=process.argv.find(a=>a.startsWith('--npc='))?.slice(6);
const reference=process.argv.find(a=>a.startsWith('--referencia='))?.slice(13);
if(reference)assert(root&&kits.has(root),'A referência individual exige --npc');
let contacts=0;
for(const [key,kit] of kits){
 if(root&&root!==key)continue;
 const dirs=[(reference||before+key)+'/',path+key+'/'],dest=out+key+'.mp4';
 const files=dirs.flatMap(dir=>modes.map(m=>dir+m+'.json'));
 const clips=files.map(f=>JSON.parse(fs.readFileSync(f)));
 for(const group of clips)assert.equal(group.length,8);
 if(process.argv.includes('--pranchas')){
   sheet(dirs[0],clips.slice(0,3));sheet(dirs[1],clips.slice(3));
 }
 const filters=['scale=1200:832:flags=neighbor','pad=1320:900:120:68:color=0x122025',
   text(kit.name.startsWith('Ser ')?'Ser Alaric':kit.name.split(' ')[0],60,3,18),text('Antes',60,260,23),text('Depois',60,676,23,'9ae2cb'),
   ...['Leve','Pesado','Técnica'].map((m,j)=>text(m,320+j*400,33,24,'ffce82'))];
 for(const [i,label] of labels.entries()){
   filters.push(text(label,60,27,26,'ffce82')+":enable='between(n,"+i*24+","+(i*24+23)+")'");
   for(const [j,mode] of modes.entries()){
     const a=clips[j][i],b=clips[j+3][i],where=[key,label,mode].join(' ');
     assert.equal(b.actor,key);assert.equal(b.intent,mode);assert.equal(b.id,kit.weapon);
     for(const prop of ['actor','dir','intent','id','action','chosen','at','damageMs','hp','remaining'])
       assert.equal(a[prop],b[prop],where+' '+prop);
     const timeline=l=>l.frames.map(f=>[f.ms,f.hp,f.h,f.foe,f.dist,f.rig,f.dir,f.id,f.frame]);
     assert.deepEqual(timeline(a),timeline(b),where);
     assert.deepEqual(a.frames.map(f=>f.joints),b.frames.map(f=>f.joints),where+' articulação');
     const at=j===2?b.at:b.damageMs;
     const event=i*24+Math.ceil(at/60);
     const mark=j===2?'Ativação':'−'+(b.hp-b.frames.find(f=>f.ms===at).hp)+' PV';
     filters.push(text(mark+' · '+at+' ms',320+j*400,5,17,'9ae2cb')+
       ":enable='between(n,"+event+","+(i*24+23)+")'");
     const [old,now]=[a,b].map(l=>l.frames.find(f=>f.ms===at));
     assert(now.foe&&now.rig===key&&now.dir===b.dir,where);
     if(j<2&&/^weapon_(hammer|sword)_/.test(b.id)){
       assert(now.contact&&now.frame===(j?29:13),where);contacts++;
     }
     assert(now.gripPasses>=1,where+' sem máscara no evento');
     const peak=field=>Math.max(...b.frames.map(f=>f[field]));
     rows.push([key,label,mode,b.id,b.chosen,at,old.hp,now.hp,old.contact,now.contact,old.gap,now.gap,
       now.gripPasses,now.enemyPixels,now.effectPixels,peak('enemyPixels'),peak('effectPixels')].join(','));
   }
 }
 if(!reference&&fs.existsSync(dest)&&fs.statSync(dest).mtimeMs>Math.max(...[...files,__filename].map(f=>fs.statSync(f).mtimeMs)))continue;
 const input=dirs.flatMap(dir=>modes.flatMap(c=>['-framerate','25/36','-i',dir+c+'%d.png']));
 const graph=files.map((_,i)=>'['+i+':v]untile=8x3,settb=3/50,setpts=N[q'+i+']').join(';')+
   ';[q0][q1][q2]hstack=inputs=3[top];[q3][q4][q5]hstack=inputs=3[bot];[top][bot]vstack,'+filters.join(',');
 execFileSync(ff,['-v','error','-y',...input,'-filter_complex_threads','2','-filter_complex',graph,
   '-r','50/3','-threads','3','-preset','veryfast','-c:v','libx264','-pix_fmt','yuv420p','-crf','15','-movflags','+faststart',dest]);
 console.log(key);
}
if(!root)fs.writeFileSync(out+'auditoria.csv',rows.join('\n')+'\n');
console.log(rows.length-1,'pares',contacts,'contatos');
