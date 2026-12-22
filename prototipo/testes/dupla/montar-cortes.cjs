'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const {kits}=require('../../grimorio');
const round=process.argv.find(a=>a.startsWith('--rodada='))?.slice(9);
assert(!round||/^[a-z0-9_-]+$/.test(round));
const suffix=round?round+'/':'';
const root='Library/Cortes29/'+suffix,out='prototipo/evidencia/cortes-elenco/'+suffix;
const prism=round==='prisma';
const selected=fs.readdirSync(root+'antes').filter(key=>kits.has(key));
assert(selected.length&&(!round?selected.length===kits.size:true));
const bin='Library/revisao-codecs/imageio_ffmpeg/binaries/',ff=bin+fs.readdirSync(bin).find(n=>n.endsWith('.exe'));
fs.mkdirSync(out,{recursive:true});
const text=(label,x,y,size,color='fff1de')=>"drawtext=fontfile='C\\:/Windows/Fonts/segoeuib.ttf':text='"+label.replace(/'/g,'’')+"':fontsize="+size+":fontcolor=0x"+color+":x="+x+"-tw/2:y="+y;
const labels=['L','NE','N','NO','O','SO','S','SE'];
const jobs={guard:'Guarda',craft:'Fabricação',listen:'Atendimento',examine:'Inspeção',tend:'Cuidados',cook:'Cozinha',play:'Música',read:'Leitura',trade:'Comércio',deliver:'Entrega',fish:'Pesca'};
const rows=['npc,rumo,acao,quadros,margem_antes_px,margem_depois_px,quadros_fragmentos_antes,quadros_fragmentos_depois,evento_ms,pv_alvo'];
const read=name=>JSON.parse(fs.readFileSync(name));
// Compare os pixels nativos antes da compressão. Não confundir altura
// constante da silhueta com estabilidade do rosto e da roupa.
function checkHorns(dirs,old,now){
 const csv=['rumo,acao,quadros,quadros_alterados,desvio_topo_max_px,ultima_linha_alterada_desde_topo_px'];
 for(const [d,label] of labels.entries())for(const action of ['andar','oficio']){
   const [before,after]=dirs.map(dir=>execFileSync(ff,['-v','error','-i',dir+action+d+'.png',
     '-pix_fmt','rgb24','-f','rawvideo','pipe:1'],{maxBuffer:4000000}));
   assert.equal(before.length,1600*624*3);assert.equal(after.length,before.length);
   let changed=0,last=-1,shift=0;
   for(let f=0;f<24;f++){
     const index=(action==='andar'?0:192)+d*24+f;
     const top=old.frames[index].bounds[1];
     shift=Math.max(shift,Math.abs(top-now.frames[index].bounds[1]));
     let end=-1;
     for(let y=0;y<208;y++){
       const start=((Math.floor(f/8)*208+y)*1600+f%8*200)*3;
       if(!before.subarray(start,start+600).equals(after.subarray(start,start+600)))end=y;
     }
     if(end>=0){changed++;last=Math.max(last,end-top)}
   }
   csv.push([label,action,24,changed,shift,last].join(','));
   assert.equal(shift,0,'Topo de Hess '+label);
   assert.equal(changed,(prism?[1,3,5,7]:[1,3,6]).includes(d)?24:0,'Rumo de Hess '+label);
   assert(last<24,'Mudança abaixo da copa '+label+' '+last);
 }
 fs.writeFileSync(out+'chifres.csv',csv.join('\n')+'\n');
}
const only=process.argv.find(a=>a.startsWith('--npc='))?.slice(6);
if(only)assert(selected.includes(only));
for(const [key,kit] of kits){
 if(!selected.includes(key)||only&&key!==only)continue;
 const a=root+'antes/'+key+'/',b=root+'depois/'+key+'/',c='Library/IA30/'+key+'/';
 const battle=prism?'skill':'heavy';
 const sheets=[a+'andar',a+'oficio',a+battle,b+'andar',b+'oficio',c+battle];
 const [old,now]=[a,b].map(dir=>read(dir+'dados.json'));
 assert.equal(now.key,key);assert.equal(old.work,now.work);assert(jobs[now.work]);
 if((prism||round==='flexao')&&key==='npc_hess')checkHorns([a,b],old,now);
 const filters=['scale=1200:832:flags=neighbor','pad=1320:900:120:68:color=0x122025',
   text(kit.name.startsWith('Ser ')?'Ser Alaric':kit.name.split(' ')[0],60,3,18),text('Antes',60,260,23),text('Depois',60,676,23,'9ae2cb'),
   ...['Marcha',jobs[now.work],prism?'Prisma de Alihana':'Combate · pesado'].map((m,j)=>text(m,320+j*400,26,24,'ffce82'))];
 for(const [d,label] of labels.entries()){
   filters.push(text(label,60,27,26,'ffce82')+":enable='between(n,"+d*24+","+(d*24+23)+")'");
   for(const id of ['walk',now.work]){
     const clips=[old,now].map(r=>r.frames.filter(f=>f.d===d&&f.id===id));
     for(const clip of clips)assert.deepEqual(clip.map(f=>f.f),Array.from({length:24},(_,i)=>i));
     const margins=clips.map(clip=>Math.min(...clip.flatMap(({bounds:[x,y,r,s]})=>[x,y,199-r,207-s])));
     assert(Math.min(...margins)>0,key);
     rows.push([key,label,id,24,...margins,...clips.map(clip=>clip.filter(f=>f.parts.length>1).length),'',''].join(','));
   }
   for(const mode of ['light','heavy','skill']){
     const [prev,next]=[a,c].map(dir=>read(dir+mode+'.json')[d]);
     assert.equal(next.actor,key);assert.equal(next.intent,mode);assert.equal(next.id,kit.weapon);
     for(const prop of ['dir','action','chosen','at','damageMs','remaining'])assert.equal(prev[prop],next[prop],key+' '+prop);
     const timeline=l=>l.frames.map(f=>[f.ms,f.hp,f.h,f.foe,f.dist,f.rig,f.dir,f.id,f.frame]);
     assert.deepEqual(timeline(prev),timeline(next),key);
     if(prism||round==='acabamento'||round==='flexao')assert.deepEqual(prev.frames.map(f=>f.joints),next.frames.map(f=>f.joints),key+' juntas');
     if(prism){
       const protectedFrames=next.frames.filter(f=>f.portraitPass);
       if(mode==='skill'&&label==='NO'){
         assert.equal(next.chosen,'A3');
         const impacts=next.frames.filter(f=>f.ms>=next.at&&f.ms<=next.at+800);
         assert(impacts.length&&impacts.every(f=>f.portraitPass),'Prisma sem máscara no rosto');
         const log=next.frames.map((f,i)=>[f.ms,+f.portraitPass,prev.frames[i].effectPixels,f.effectPixels].join(','));
         fs.writeFileSync(out+'prisma.csv',['ms,mascara_retrato,px_restaurados_antes,px_restaurados_depois',...log].join('\n')+'\n');
       }else assert.equal(protectedFrames.length,0,'Máscara indevida '+label+' '+mode);
     }
     const ms=mode==='skill'?next.at:next.damageMs,event=next.frames.find(f=>f.ms===ms);
     assert(event.foe&&event.rig===key&&event.gripPasses>=1,key);
     rows.push([key,label,mode,next.frames.length,'','','','',ms,event.hp].join(','));
   }
 }
 const dest=out+key+'.mp4';
 const files=sheets.flatMap(s=>labels.map((_,i)=>s+i+'.png'));
 if(fs.existsSync(dest)&&fs.statSync(dest).mtimeMs>Math.max(...[...files,__filename].map(f=>fs.statSync(f).mtimeMs)))continue;
 const graph=sheets.map((_,i)=>'['+i+':v]untile=8x3,settb=3/50,setpts=N[q'+i+']').join(';')+
   ';[q0][q1][q2]hstack=inputs=3[top];[q3][q4][q5]hstack=inputs=3[bot];[top][bot]vstack,'+filters.join(',');
 execFileSync(ff,['-v','error','-y',...sheets.flatMap(s=>['-framerate','25/36','-i',s+'%d.png']),'-filter_complex_threads','2','-filter_complex',graph,
   '-r','50/3','-threads','3','-preset','veryfast','-c:v','libx264','-g','24','-keyint_min','24','-sc_threshold','0','-pix_fmt','yuv420p','-crf','15','-movflags','+faststart',dest]);
 console.log(key);
}
if(!only)fs.writeFileSync(out+'auditoria.csv',rows.join('\n')+'\n');
