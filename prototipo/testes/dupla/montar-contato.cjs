const fs=require('node:fs'),{execFileSync}=require('node:child_process');
const root='prototipo/evidencia/dupla/',bin='Library/revisao-codecs/imageio_ffmpeg/binaries/';
const ff=bin+fs.readdirSync(bin).find(n=>n.endsWith('.exe'));
const args=['-v','error','-y'],filters=[];
const title=(text,x,color)=>"drawtext=fontfile='C\\:/Windows/Fonts/segoeuib.ttf':text='"+text+"':x="+x+"-tw/2:y=19:fontsize=24:fontcolor=0x"+color;
const alto=process.argv.includes('--alto');
const samples=alto?[
 ['novo-brumdar-luta',0,'Brumdar · Frente'],['novo-brumdar-luta',272,'Brumdar · Norte'],
 ['gurd-maos',0,'Gurd · Frente'],['gurd-maos',272,'Gurd · Norte']
]:[['novo-sael-luta',340,'Sael · NO'],['novo-brumdar-luta',68,'Brumdar · SE'],['gurd-maos',272,'Gurd · N']];
for(const [j,[file,i,label]] of samples.entries()){
 for(const [k,base] of [alto?'Library/Alto/':'Library/Contato/',root].entries()){
  args.push('-i',base+file+'.mp4');
  filters.push('['+(2*j+k)+':v]trim=start_frame='+i+':end_frame='+(i+68)+',setpts=PTS-STARTPTS,crop=620:600:620:66[v'+j+k+']');
 }
 filters.push('[v'+j+'0][v'+j+'1]hstack,pad=1240:666:0:66:color=0x151c22,'+title('Antes',290,'e8e6dd')+','+title(label,620,'efbf6c')+','+title('Depois',950,'ffffff')+'[s'+j+']');
}
filters.push(samples.map((_,i)=>'[s'+i+']').join('')+'concat=n='+samples.length+':v=1:a=0,setpts=2*PTS[out]');
const options=['-r','30','-an','-c:v','libx264','-crf','13','-pix_fmt','yuv420p','-movflags','+faststart'];
execFileSync(ff,[...args,'-filter_complex',filters.join(';'),'-map','[out]',...options,root+(alto?'alto.mp4':'contato.mp4')]);
if(!alto)execFileSync(ff,['-v','error','-y','-i',root+'gurd-maos.mp4','-vf','trim=start_frame=204:end_frame=408,setpts=2*(PTS-STARTPTS)',...options,root+'gurd-norte.mp4']);
