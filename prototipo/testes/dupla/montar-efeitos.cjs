'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const {kits,catalog}=require('../../grimorio');
const root='Library/Efeitos29/',out='prototipo/evidencia/efeitos-elenco/';
const bin='Library/revisao-codecs/imageio_ffmpeg/binaries/',ff=bin+fs.readdirSync(bin).find(n=>n.endsWith('.exe'));
fs.mkdirSync(out,{recursive:true});
const text=(label,x,y,size,color='fff1de')=>"drawtext=fontfile='C\\:/Windows/Fonts/segoeuib.ttf':text='"+label.replace(/'/g,'’')+"':fontsize="+size+":fontcolor=0x"+color+":x="+x+"-tw/2:y="+y;
const dirs=['L','NE','N','NO','O','SO','S','SE'],rows=['npc,rumo,tecnica,ativacao_ms,quadros_com_retrato,quadros_com_mudanca_na_mascara'],matrix=['npc,rumo,tecnica,instante_ms,retrato,pixels_repostos'];
const read=p=>JSON.parse(fs.readFileSync(p));
const encode=args=>execFileSync(ff,['-v','error','-y',...args]);
for(const [key,kit] of kits){
 if(key==='npc_hess')continue;
 const old=root+'antes/'+key+'/',now='Library/IA30/'+key+'/',sample=root+'matriz/'+key+'/';
 const a=read(old+'skill.json'),b=read(now+'skill.json');
 if(!b[0].frames.some(f=>f.portraitPass)&&process.argv.includes('--parcial'))continue;
 const filters=['scale=1200:624:flags=neighbor','pad=1320:900:60:112:color=0x122025',
   text(kit.name+'   /   '+b[0].name,660,12,30),text('Antes',360,61,27),text('Depois',960,61,27,'9ae2cb'),
   text('Câmera do jogo    ·    técnica escolhida pela IA    ·    kobold batedor',660,826,24,'a4babc')];
 for(const [i,label] of dirs.entries()){
   const x=a[i],y=b[i];
   for(const k of ['actor','enemy','id','dir','at','chosen','damageMs','remaining','intent'])assert.equal(y[k],x[k],key+' '+k);
   const state=l=>l.frames.map(({ms,hp,h,dir,point,rig})=>[ms,hp,h,dir,point,rig]);
   assert.deepEqual(state(y),state(x),key+' '+label);
   const protectedFrames=y.frames.filter(f=>f.portraitPass);
   assert(protectedFrames.length&&y.chosen===y.technique&&y.steps>0,key+' '+label);
   rows.push([key,label,y.chosen,y.at,protectedFrames.length,y.frames.filter((f,j)=>f.effectPixels!==x.frames[j].effectPixels).length].join(','));
   filters.push(text(label+'    /    '+y.chosen+'    ·    ativação em '+y.at+' ms',660,765,29,'ffce82')+":enable='between(n,"+i*24+","+(i*24+23)+")'");
 }
 const dest=out+key+'.mp4';
 const outdated=(file,src)=>!fs.existsSync(file)||fs.statSync(file).mtimeMs<fs.statSync(src).mtimeMs||process.argv.includes('--refazer');
 const split='untile=8x3,settb=3/50,setpts=N';
 if(outdated(dest,now+'skill.json'))encode([...[old,now].flatMap(p=>['-framerate','25/36','-i',p+'skill%d.png']),'-filter_complex_threads','2','-filter_complex',
   '[0:v]'+split+'[a];[1:v]'+split+'[b];[a][b]hstack,'+filters.join(','),
   '-r','50/3','-threads','3','-preset','veryfast','-c:v','libx264','-g','24','-sc_threshold','0','-pix_fmt','yuv420p','-crf','15','-movflags','+faststart',dest]);
 if(!fs.existsSync(sample+'amostras.json')&&process.argv.includes('--parcial'))continue;
 const shots=read(sample+'amostras.json'),ids=kit.ids.filter(id=>catalog[id].fx);
 assert.equal(shots.length,96);
 for(const [i,q] of shots.entries()){
   assert(q.dir===b[i%8].dir&&q.chosen===ids[Math.floor(i/8)]&&q.portraitPass);
   matrix.push([key,dirs[i%8],q.chosen,q.ms,q.portraitPass,q.pixels].join(','));
 }
 const board=['tile=8x12','pad=1560:1800:280:72:color=0x122025',text(kit.name,140,20,23),
  ...dirs.map((d,i)=>text(d,360+160*i,20,23,'9ae2cb')),
  ...ids.flatMap((id,i)=>[text(id,140,112+i*144,20,'ffce82'),text(catalog[id].name,140,145+i*144,Math.min(18,Math.floor(420/catalog[id].name.length)))])];
 if(outdated(out+key+'.png',sample+'amostras.json'))encode(['-i',sample+'%d.png','-vf',board.join(','),'-frames:v','1',out+key+'.png']);
}
if(rows.length===233)fs.writeFileSync(out+'ia.csv',rows.join('\n')+'\n');
if(matrix.length===2785)fs.writeFileSync(out+'amostras.csv',matrix.join('\n')+'\n');
if(matrix.length===2785){
 const shots=[['thalindra',88],['nimble',10],['mella',159],['sael',88]];
 const tiles=shots.map(([,frame],i)=>"["+i+":v]select='eq(n,"+frame+")',setpts=PTS-STARTPTS,crop=1200:624:60:112[s"+i+"]");
 encode([...shots.flatMap(([key])=>['-i',out+'npc_'+key+'.mp4']),'-filter_complex',tiles.join(';')+
   ';[s0][s1][s2][s3]vstack=inputs=4,scale=800:1664:flags=neighbor,pad=800:1720:0:56:color=0x122025,'+
   text('Antes',200,10,26)+','+text('Depois',600,10,26,'9ae2cb'),'-frames:v','1',out+'comparacao.png']);
}
console.log(rows.length-1,matrix.length-1);
