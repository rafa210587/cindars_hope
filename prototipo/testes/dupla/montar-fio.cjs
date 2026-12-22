const fs=require('node:fs'),{execFileSync}=require('node:child_process');
const dir='prototipo/evidencia/dupla/',bin='Library/revisao-codecs/imageio_ffmpeg/binaries/';
const ff=bin+fs.readdirSync(bin).find(n=>n.endsWith('.exe'));
const args=['-loglevel','error','-y'],filters=[],cuts=[];
for(const [j,[family,d]] of [['axe',2],['great',2],['great',1],['great',3]].entries()){
 const n=family==='axe'?28:30;
 for(const [k,file] of ['Library/Alto/antes-fio-'+family,dir+'pesos-'+family].entries()){
   args.push('-i',file+'.mp4');
   filters.push('['+(j*2+k)+':v]trim=start_frame='+n*d+':end_frame='+n*(d+1)+',setpts=PTS-STARTPTS,'+
    "pad=1370:440:120:0:color=0x151c22,drawtext=fontfile='C\\:/Windows/Fonts/segoeuib.ttf':text='"+(k?'Depois':'Antes')+
    "':fontsize=24:fontcolor="+(k?'0xffcc78':'white')+":x=60-tw/2:y=216[s"+j+k+']');
 }
 filters.push('[s'+j+'0][s'+j+'1]vstack[c'+j+']');
 cuts.push('[c'+j+']');
}
filters.push(cuts.join('')+'concat=n=4:v=1:a=0,setpts=2*PTS[out]');
execFileSync(ff,[...args,'-filter_complex',filters.join(';'),'-map','[out]','-r','20','-c:v','libx264','-pix_fmt','yuv420p','-crf','15','-movflags','+faststart',dir+'fio.mp4']);
