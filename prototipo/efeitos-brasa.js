// Sprites originais de Vaalara. Grade 80 × 80. Pivô nos pés (40, 54).
// Cada pose é montada uma vez em pixels inteiros. As cores são índices de paleta.
(()=>{
'use strict';
const size=80,total=16;
const smoke=['#251c32','#403148','#624258','#986066','#d78964'];
const fire=['#792239','#c73724','#f96316','#ffab1b','#ffe554','#fff8c1','#fffef3'];
const sun=['#91382d','#d86617','#ff9920','#ffcd26','#fff68a','#fffbd7','#ffffff'];
const palettes=[['',...smoke,...fire],['',...smoke,...sun]];
// Largura, elevação, tamanho e temperatura dos gomos de fogo.
// A expansão ocupa quatro poses. A fumaça sobe e se desfaz por mais doze.
const poses=[
 [1,3,5,6],[6,5,11,6],[12,7,13,5],[17,9,14,4],
 [19,11,13,3],[20,13,11,2],[21,14,9,2],[22,15,7,1],
 [22,17,5,1],[22,18,3,0],[23,19,2,0],[23,20,0,0],
 [23,21,0,0],[23,22,0,0],[23,23,0,0],[23,24,0,0]
];
const lobes=[[-.64,-.39,.92],[-.13,-.84,1.2],[.53,-.55,.86],[.89,-.13,.81],[-.97,.06,.69],
 [-.62,.34,.81],[.61,.32,.95],[.21,-.11,1.16],[-.32,-.08,1.08],[.02,.47,.76]];
function cel(f){
 const pixels=new Uint8Array(size*size);
 function stamp(x,y,r,h,shade,seed,hot){
   if(r<.6||h<.6)return;
   x=Math.round(x)+40;y=Math.round(y)+54;
   for(let v=-Math.ceil(h);v<=h;v++)for(let u=-Math.ceil(r);u<=r;u++){
     if(x+u<0||x+u>=size||y+v<0||y+v>=size)continue;
     const i=(y+v)*size+x+u;
     const noise=.084*Math.sin(.82*u+seed)*Math.cos(.73*v+seed)+.053*Math.sin(u*1.8+v*1.3);
     const d=(u/r)**2+(v/h)**2+noise;
     if(d>1)continue;
     if(hot){
       // Coalescência no núcleo. A orla esfria antes do centro.
       const n=6+Math.max(0,Math.min(6,Math.floor(shade+.72-3.9*d+v/h)));
       pixels[i]=pixels[i]>6&&d>.86?pixels[i]:n;
     }else{
       const light=1.5-1.1*v/h-.55*u/r+.4*Math.sin(u*.6+v*.4+seed);
       pixels[i]=d>.85?1:Math.min(5,Math.max(2,Math.round(shade+light)));
     }
   }
 }
 const [width,lift,rad,heat]=poses[f];
 if(f>=3)for(let j=0;j<13;j++){
   const t=f-3-(j%3)*.64;if(t<0)continue;
   const [u,v,w]=lobes[j%10];
   const x=u*(width+1)+Math.sin(t*.38+j)*3+t*.36;
   const y=v*15-6-t*(1.5+j%4*.43)+(j>9?7:0);
   const r=Math.max(0,Math.min(12,t*3+3,2.3*(11.6-t)))*w;
   stamp(x,y,r,r*.94,Math.max(.1,2-t*.31),j+f,false);
   stamp(x-r*.48,y-r*.57,r*.51,r*.43,Math.max(.4,2-t*.21),j,false);
 }
 for(let j=0;j<lobes.length&&rad;j++){
   const [u,v,w]=lobes[j],x=u*width,y=v*width-lift;
   const r=Math.max(0,rad*w*.9-(f>4?j%4:0));
   stamp(x,y,r,r*(1+.22*Math.cos(j+f)),heat+(j%3)*.45,j+f,true);
   if(f>1&&f<9)stamp(x+Math.sin(j+f)*3,y-r*.82,r*.53,r*.73,heat-1,j,true);
 }
 if(f<=5)stamp(0,-4,rad*.94,rad*.64,7-f*.45,f,true);
 // Brasa e detrito têm uma trajetória de queda e tempos de voo independentes.
 for(let i=0;i<29;i++){
   const t=(f-i%3)/(9+i%7);if(t<=0||t>=1)continue;
   const a=i*2.4,r=24+i%13;
   const x=r*Math.cos(a)*(1-(1-t)**3),y=r*.49*Math.sin(a)*t-4*(19+i%29)*t*(1-t);
   const k=t<.45?1.7:t<.78?1:.72;
   stamp(x,y,k,k*1.3,5-4*t,i,i%4!==0);
 }
 if(f>=2&&f<8)for(let j=0;j<9;j++){
   const t=(f-1)/7,a=j*2.4+.1,r=(24+j%4*4)*(1-(1-t)**3);
   const x=r*Math.cos(a),y=r*.63*Math.sin(a)-13-8*t;
   stamp(x,y,3-t*2,4-t*2,4-t*3,j,true);
   stamp(x*1.1,y-6,1.2,1.5,5,j,true);
 }
 const runs=[];
 for(let y=0;y<size;y++)for(let x=0;x<size;){
   const start=x,c=pixels[y*size+x++];
   while(x<size&&pixels[y*size+x]===c)x++;
   if(c)runs.push([start,y,x-start,c]);
 }
 return runs;
}
const frames=[],atlases=[];
function paint(g,f,style){
 const palette=palettes[style];
 for(const [x,y,w,c] of (frames[f]??=cel(f))){
   g.fillStyle=palette[c];g.fillRect(x,y,w,1);
 }
}
function sprite(g,x,y,t,r,solar=false,mirror=false){
 if(t<0||t>=1||!(r>0))return;
 const f=Math.floor(t*total),style=solar?1:0;
 const scale=Math.max(.5,r/32);
 g.save();
 if(typeof document==='undefined'||!g.drawImage){
   for(const [u,v,w,c] of (frames[f]??=cel(f))){
     g.fillStyle=palettes[style][c];
     g.fillRect(x+(mirror?40-u-w:u-40)*scale,y+(v-54)*scale,w*scale,scale);
   }
   g.restore();return;
 }
 g.translate(Math.round(x),Math.round(y));g.scale(mirror?-scale:scale,scale);
 g.globalAlpha*=Math.min(1,(1-t)*4);
 {
   let sheet=atlases[style];
   if(!sheet){
     sheet=atlases[style]=document.createElement('canvas');
     sheet.width=size*total;sheet.height=size;
     const ctx=sheet.getContext('2d');
     for(let j=0;j<total;j++){paint(ctx,j,style);ctx.translate(size,0)}
   }
   g.imageSmoothingEnabled=false;
   g.drawImage(sheet,f*size,0,size,size,-40,-54,size,size);
 }
 g.restore();
}
globalThis.BrasasVaalara={sprite};
})();
