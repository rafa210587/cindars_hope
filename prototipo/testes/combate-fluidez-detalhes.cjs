'use strict';
// Inspeção a meia velocidade, usando o mesmo relógio da gravação original, sem interpolar poses.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const dir=path.resolve(__dirname,'../../Library/FilmeVaalara/combos-partida');
const source=path.resolve(__dirname,'../evidencia/combate-fluidez-partida.mp4');
const bin=path.resolve(__dirname,'../../Library/revisao-codecs/imageio_ffmpeg/binaries');
const ff=process.env.FFMPEG||path.join(bin,fs.readdirSync(bin).find(f=>f.endsWith('.exe')));
const cuts=[
 [2.12,4.85,'Orcs   /   Esquiva perfeita e Bola de Fogo'],
 [7.68,10.09,'Arqueiros   /   Tiro Triplo contra três alvos'],
 [12.40,15.92,'Colosso   /   Esquiva, giro e finalização da espada'],
 [45.15,48.06,'Artífice   /   Esquiva entre as sentinelas']
];
const filter=cuts.map(([t,end,title],i)=>
 "[0:v]trim=start="+t+":end="+end+",setpts=2*(PTS-STARTPTS),crop=640:360:320:180,scale=1280:720:flags=neighbor,drawbox=x=0:y=0:w=iw:h=64:color=0x101D1D:t=fill,drawtext=fontfile=segoeuib.ttf:fontcolor=0xf5c783:fontsize=24:x=28:y=18:text='0,5×',drawtext=fontfile=georgiab.ttf:fontsize=25:fontcolor=0xffebce:x=130:y=18:text='"+title+"'[v"+i+"]").join(';')+';[v0][v1][v2][v3]concat=n=4:v=1:a=0[out]';
for(const font of ['segoeuib.ttf','georgiab.ttf'])fs.copyFileSync(path.join(process.env.WINDIR,'Fonts',font),path.join(dir,font));
cp.execFileSync(ff,['-loglevel','error','-y','-i',source,'-filter_complex',filter,'-map','[out]','-r','30','-an','-c:v','libx264','-threads','4','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',path.resolve(__dirname,'../evidencia/combate-fluidez-detalhes.mp4')],{windowsHide:true,cwd:dir});
