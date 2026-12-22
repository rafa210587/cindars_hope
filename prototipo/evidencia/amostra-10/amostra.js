'use strict';
// Estudo de perfil. Cada entrada representa poses desenhadas, em ordem de
// reprodução. Os tempos são de apresentação, independentes da simulação.
const names=['Orc de infantaria','Goblin retalhador','Lâmina sombria','Arqueiro de espinhos','Cão abissal','Felino da caverna','Wyvern de pedra negra','Escorpião de brasa','Vel-Karaúm','Ithryndor'];
const range=(a,b)=>Array.from({length:b-a+1},(_,j)=>a+j);
const tracks=[
 [['Marcha pesada',range(0,9),2],['Preparação',range(10,14),3],['Ceifada em arco',range(15,19),1],['Retomada',range(20,24),2]],
 [['Flanco',range(0,4),2],['Corrida',range(5,9),1],['Primeiro corte',range(10,14),2],['Segundo corte',range(15,19),2],['Retomada',range(20,24),2]],
 [['Aproximação',range(0,4),2],['Corrida',[5,6,7,8,9,6,7,8,9],1],['Dança das sombras  ·  1',[10,11,11,12,13,13,14],1],['Dança das sombras  ·  2',[15,16,16,17,18,18,19],1],['Dança das sombras  ·  3',[20,20,21,22,22,22,23,24],1]],
 [['Recuo',[0,1,2,3,4,1,2,3,4],2],['Preparação',[5,6,7,8,9],2],['Salva  ·  1',[10,11,12,12,12,13,14],1],['Salva  ·  2',[15,16,17,18,18,19],1],['Salva  ·  3',[20,21,21,22,23,24],1]],
 [['Rastreio',range(0,4),2],['Galope',[5,6,7,8,9,5,6,7,8,9],1],['Passo sombrio',[10,11,11,12,12,13,14],1],['Mordida',[15,16,16,17,17,18,19],1],['Retomada',range(20,24),2]],
 [['Espreita',[0,1,2,3,4,1,2,3,4],2],['Agachamento',range(5,9),2],['Bote',[10,11,12,12,13,14],1],['Garrada',[15,16,17,18,18,19],1],['Retomada',range(20,24),2]],
 [['Passos',range(0,4),2],['Garras',range(5,9),2],['Impulso',range(10,14),2],['Ferrão farpado',range(15,19),2],['Pouso',range(20,24),2]],
 [['Deslocamento',range(0,4),2],['Pinça',range(5,9),2],['Preparação',range(10,14),2],['Investida',range(15,19),1],['Ferrão',range(20,24),2]],
 [['Vigília',range(0,4),2],['Apoio',range(5,14),2],['Alinhamento',range(15,24),2],['Carga',range(25,34),2],['Feixe do Arco',range(35,39),2],['Sobrecarga',range(40,44),2],['Reativação',range(45,49),2]],
 [['Passos',range(0,4),2],['Garra',range(5,9),2],['Salto',range(10,14),2],['Inspiração',range(15,19),2],['Sopro da aurora',range(20,24),2],['Abalo  ·  preparo',range(25,39),2],['Abalo  ·  impacto',range(40,44),2],['Retomada',range(45,49),2]]
];
const clips=tracks.map((track,i)=>{
  const list=[];
  for(const [label,frames,hold] of track){
    for(const index of frames)for(let j=0;j<hold;j++)list.push({label,index});
  }
  return list;
});
const atlas=poses.map((_,i)=>{const im=new Image();im.src=(window.isometric?'mapa':'atlas')+i+'.png';return im});
const ready=Promise.all(atlas.map(x=>x.decode()));
const stages=[
 [[0,209],[9,154],[14,162],[18,130],[24,146]],
 [[0,205],[4,183],[9,145],[11,148],[14,126],[19,109],[24,139]],
 [[0,215],[4,192],[10,160],[11,164],[13,132],[15,150],[18,141],[20,146],[22,113],[24,130]],
 [[0,112],[4,151],[6,188],[24,188]],
 [[0,208],[4,180],[10,151],[12,161],[14,135],[16,137],[18,110],[24,134]],
 [[0,213],[4,181],[7,172],[9,175],[12,148],[14,110],[17,111],[24,132]],
 [[0,202],[4,181],[8,159],[11,178],[14,171],[18,131],[24,143]],
 [[0,211],[4,179],[8,159],[14,177],[19,120],[24,132]],
 [[0,194],[14,172],[24,175],[35,179],[39,189],[49,181]],
 [[0,196],[4,176],[9,158],[11,179],[14,131],[17,165],[23,149],[29,167],[42,153],[49,165]]
];
function at(curve,k){
 const j=curve.findIndex(([t])=>t>=k);if(!j)return curve[0][1];if(j<0)return curve.at(-1)[1];
 const [a,x]=curve[j-1],[b,y]=curve[j];return x+(y-x)*(k-a)/(b-a);
}
const lift=[{}, {6:4,7:9,8:4}, {6:4,7:7,8:4}, {}, {5:3,6:10,7:5,14:9},{10:3,11:15,12:29,13:15,14:4},{11:5,12:12,13:25,14:30,15:28,16:20,17:12,18:5},{},{},{11:12,12:23,13:12}];
const duration=i=>clips[i].length+10;
function frame(i,t){
 const seq=clips[i];t=t%duration(i);
 return t<seq.length?seq[t]:{label:'Repouso',index:seq.at(-1).index};
}
function scene(g,i,t){
 const {label,index:k}=frame(i,t),n=k<25?i:i+2,j=k%25;
 const [sw,sh,w,h,area]=poses[n][j];
 const nominal=[130,109,122,118,111,104,132,107,139,135][i];
 const base=poses[i][0],unit=nominal/base[3];
 const scale=unit*Math.pow(base[4]/area,.38);
 const dw=Math.round(w*scale),dh=Math.round(h*scale);
 const air=lift[i][k]||0;
 const end=Math.max(0,t-clips[i].length+1)/10;
 const travel=(stages[i][0][1]-stages[i].at(-1)[1])*(1-Math.cos(end*Math.PI))/2;
 const x=Math.round(at(stages[i],k)+travel),foot=202-air;
 const left=x-Math.floor(dw/2),top=foot-dh;
 const blink=i===4&&(k===12||k===13);
 g.save();g.beginPath();g.rect(0,0,320,258);g.clip();
 g.fillStyle='#121c28';g.fillRect(0,0,320,258);
 g.fillStyle='#203045';g.fillRect(0,38,320,189);
 for(let row=0;row<6;row++)for(let b=-2;b<10;b++){
   const px=b*43+row%2*21+Math.round(travel*.32),py=39+row*22;
   g.fillStyle=['#24344a','#223349','#25364b'][(row*5+b+6)%3];g.fillRect(px,py,41,20);
 }
 g.fillStyle='#304355';g.fillRect(0,170,320,56);
 for(let b=0;b<42;b++){
   g.fillStyle=b%2?'#283b4e':'#394d5f';g.fillRect((b*79+320+Math.round(travel))%320,174+(b*37)%50,5+b%9,2);
 }
 g.fillStyle='#131f2f';g.beginPath();g.ellipse(x,203,dw*.38-air*.37,7,0,0,Math.PI*2);g.fill();
 g.save();g.imageSmoothingQuality='high';
 if(blink)g.globalAlpha=k===12?.45:.16;
 g.drawImage(atlas[n],j%5*192,Math.floor(j/5)*192,sw,sh,left,top,dw,dh);g.restore();
 // Projéteis separados do sprite para a soltura ficar visível.
 if(i===3)for(const release of [13,19,22]){
   const age=t-clips[i].findIndex(q=>q.index===release);
   if(age<0||age>3)continue;
   const tip=left-8-age*44,yy=Math.round(top+dh*.455);
   g.fillStyle='#c69362';g.fillRect(tip,yy,41,2);
   g.fillStyle='#d89cfb';g.beginPath();g.moveTo(tip-6,yy+1);g.lineTo(tip+5,yy-3);g.lineTo(tip+5,yy+5);g.fill();
 }
 if(i===8&&k>=35&&k<=39){
   const yy=Math.round(top+dh*([.55,.54,.53,.53,.53][k-35]));
   const r=k===39?4:8;
   g.fillStyle='#ce702d85';g.fillRect(0,yy-r*2,left+4,r*4);
   g.fillStyle='#ffd572';g.fillRect(0,yy-r,left+4,r*2);
   g.fillStyle='#fffdd8';g.fillRect(0,yy-3,left+4,6);
 }
 if(i===9&&k>=20&&k<=22){
   const xx=left+dw*.155,yy=top+dh*([.39,.29,.32][k-20]);
   for(let j=0;j<45;j++){
     const f=((j*19+t*11)%100)/100;
     const x0=xx-(xx+8)*f,y0=yy+f*(25+Math.sin(j*2.7)*23);
     g.fillStyle=['#ff8530','#ffb336','#ffdd86','#fff3ae'][j%4];
     g.fillRect(Math.round(x0),Math.round(y0),9,6);
   }
 }
 if(i===9&&k>=42&&k<=45){
   const age=t-clips[i].findIndex(q=>q.index===42);
   g.globalAlpha=1-age/8;g.strokeStyle='#e6b67a';g.lineWidth=2;
   g.beginPath();g.ellipse(x-17,201,40+age*16,4+age,0,0,Math.PI*2);g.stroke();
   for(let j=0;j<12;j++){
     g.fillStyle=j%2?'#947964':'#c99661';
     g.fillRect(x-18+(j-6)*(13+age*2),202-(2+j%4)*Math.sin(age*Math.PI/8)*6,5,4);
   }
   g.globalAlpha=1;
 }
 g.textAlign='center';g.font='bold 19px Georgia';g.fillStyle='#ffe4b2';g.fillText(names[i],160,26);
 g.font='bold 15px Arial';g.fillStyle='#c8dded';g.fillText(label,160,247);
 g.restore();return {left,top,right:left+dw,k};
}
