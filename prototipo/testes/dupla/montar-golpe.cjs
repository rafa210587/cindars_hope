const fs=require('fs'),{execFileSync}=require('child_process');
const root='prototipo/evidencia/dupla/',bin='Library/revisao-codecs/imageio_ffmpeg/binaries/';
const ff=bin+fs.readdirSync(bin).find(n=>n.endsWith('.exe'));
const title=(text,x,color)=>"drawtext=fontfile='C\\:/Windows/Fonts/segoeuib.ttf':text='"+text+"':x="+x+"-tw/2:y=19:fontsize=24:fontcolor=0x"+color;
const clips=[];
for(const [name,file] of [['Brumdar','novo-brumdar-luta'],['Gurd','gurd-maos']]){
 const out=root+'golpe-'+name.toLowerCase()+'.mp4';
 const filter='[0:v]crop=620:600:620:66[a];[1:v]crop=620:600:620:66[b];[a][b]hstack,pad=1240:666:0:66:color=0x151c22,'+
   title('Antes',290,'e8e6dd')+','+title(name,620,'efbf6c')+','+title('Depois',950,'ffffff');
 execFileSync(ff,['-v','error','-y','-i','Library/Golpe/'+file+'.mp4','-i',root+file+'.mp4','-filter_complex',filter,
  '-frames:v','544','-an','-c:v','libx264','-crf','13','-pix_fmt','yuv420p','-movflags','+faststart',out]);
 clips.push('-i',out);
}
const slice='trim=start_frame=68:end_frame=136,setpts=PTS-STARTPTS';
execFileSync(ff,['-v','error','-y',...clips,'-filter_complex','[0:v]'+slice+'[a];[1:v]'+slice+'[b];[a][b]concat=n=2:v=1:a=0,setpts=2*PTS','-r','30','-an','-c:v','libx264','-crf','13','-pix_fmt','yuv420p','-movflags','+faststart',root+'golpe-se.mp4']);
