'use strict';
globalThis.IconeGrimorio=function icon(el,k,i){
const g=el.getContext('2d'),col=GrimorioDados.trees[k].color;
const lib={
b:['#94cfff','M6 14L15 3L20 2L18 7L8 16Z','M3 19L18 4M3 11L11 19'],
f:['#ff5729','M11 1L15 10L18 6L19 15L14 20H7L3 15L4 8L7 11Z','M8 17L11 10L14 17L11 19Z'],
l:['#ffba32','M12 1H18L12 9H18L6 21L10 12H4Z','M14 3L9 10H14L9 16'],
g:['#68b954','M5 16L4 10L8 5L19 2L17 13L12 17Z','M2 20L16 6M10 7V12L15 11'],
a:['#c98037','M2 2L11 5L17 11L20 20L14 12L10 8Z','M3 4V19H18M3 19L19 3L13 4M18 3L17 9'],
h:['#91afc7','M6 5L10 1L21 10L16 15Z M11 9L14 12L5 21L2 18Z','M7 5L10 2L19 9M4 18L11 11'],
s:[col,'M3 5L11 2L19 5L18 14L11 20L4 14Z','M6 7L11 5L16 7L15 13L11 17L7 13Z'],
c:['#65d780','M8 3H14V8H19V14H14V19H8V14H3V8H8Z','M11 5V17M5 11H17'],
i:['#83e0ff','M1 11L11 1L21 11L11 21Z','M2 11H20M11 2V20M5 5L17 17M5 17L17 5'],
o:[col,'M11 2L19 7V15L11 20L3 15V7Z','M5 10L10 6L14 7M7 14L12 17'],
p:['#91c632','M8 2H14V9L19 15L16 19H5L3 15L8 9Z','M7 3H15M5 13H16M7 16H10'],
w:[col,'M1 11L7 3L19 4L11 7Z M21 11L15 19L3 18L11 15Z','M19 7L8 15L6 11L14 8L12 12']};
Object.assign(lib,{
arrow:['#dba351','M2 16L6 15L15 6L14 3L21 1L19 9L16 7L7 16L6 21L3 19Z','M3 19L19 3M13 4L20 2L19 9'],
eye:['#faca66','M1 11Q11 -3 21 11Q11 25 1 11','M6 11L11 6L16 11L11 16Z'],
boot:['#ac6334','M5 2L15 3L14 12L20 16L19 20H2L3 14L6 12Z','M4 4L16 5M7 8L12 9M6 11L12 12M3 18H19'],
hand:['#c98152','M3 12L3 6L7 4H16L19 7V14L15 16V20H6V16Z','M4 9H12L9 13M8 4V8M12 4V9M16 5V11M6 17H15'],
moon:['#9fc3ff','M15 1A10 10 0 1 0 21 14Q6 18 15 1','M10 4Q-2 15 15 20'],
sun:['#f48c22','M11 0L14 6L21 4L17 11L21 18L14 16L11 22L8 16L1 18L5 11L1 4L8 6Z','M6 11L11 6L16 11L11 16Z'],
ring:[col,'M11 1A10 10 0 1 0 11.1 1M11 5A6 6 0 1 1 10.9 5','M3 10Q4 4 11 3M12 19Q17 18 19 12'],
wing:['#a2d8ee','M2 20L7 6L21 1L19 7L11 10L18 9L14 14L9 14L12 16Z','M4 17L10 8L19 4'],
drop:['#39aafa','M11 1Q28 21 11 21Q-5 21 11 1','M9 9Q3 16 10 18'],
star:['#ffd966','M11 0L14 8L22 11L14 14L11 22L8 14L0 11L8 8Z','M11 5V17M5 11H17'],
crystal:['#36bcee','M2 18L1 7L6 12L10 1L15 11L21 6L18 19L9 21Z','M6 12L10 4L9 18M14 18L17 12'],
skull:['#b8d981','M4 15L1 9L5 3L12 1L19 5L21 12L16 15V20H6V15Z','M4 9L9 11M13 11L18 9M9 17V21M13 17V21'],
web:['#ebac67','M1 1L21 4L19 20L3 18Z','M2 2L19 20M3 18L21 4M1 10L20 12M11 3V20M11 6L16 11L11 16L6 10Z'],
root:['#ac723e','M8 21L9 14L2 10L1 2L5 8L10 9L11 1L14 11L19 6L21 8L14 15L17 21Z','M4 8L11 12L12 19M14 12L19 9'],
bag:['#bd7136','M3 20V7L7 3H15L19 7V20Z','M3 8L11 11L19 8M8 4V2H14V4M7 18V14H15V18'],
anvil:['#85a0b9','M1 4H21L18 11L13 13L15 17L19 20H4L9 15V12L4 10Z','M2 5H20M8 18H16'],
bomb:['#687082','M9 7V4H16V8Q23 16 15 20H6Q-3 13 9 7','M5 14L8 10M12 6Q12 1 18 4'],
cloud:['#849abb','M2 15Q-2 8 6 8Q10 -2 16 7Q24 8 20 16Z','M3 11L7 9Q9 3 15 6'],
wall:['#8ea2a6','M1 3H5V6H9V3H13V6H17V3H21V19H1Z','M2 10H20M2 15H20M7 10V15M15 10V15M11 15V19'],
trail:[col,'M1 7L20 5L13 8ZM1 13L17 10L14 14ZM1 19L10 16L9 19Z','M4 7L16 6M4 13L12 12'],
horn:['#bc763b','M1 9Q10 10 19 1L20 21Q9 13 1 13Z','M5 10L6 14M10 8L12 16M17 5L18 18'],
paw:['#cf9554','M2 16L8 10H14L20 17L17 21L10 19L4 21ZM1 6H5V11H1ZM7 1H11V7H7ZM13 2H17V8H13ZM18 7H22V12H18Z','M6 16L10 12L15 15'],
bolt:['#ffe196','M4 3H18V7H14V13L11 21L8 13V7H4Z','M6 5H16M11 6V16'],
bell:['#d99433','M2 17L5 12L6 6L11 2L16 6L17 12L20 17ZM9 19H13V22H9Z','M8 11L9 6M5 15H17'],
feather:['#81cf9a','M3 16L7 6L15 1L21 2L18 11L14 12L15 14L7 17Z','M2 21L17 5M10 12H15M10 11V7'],
tent:['#bf7835','M0 19L10 2L21 19Z','M4 18L10 6L16 18M10 10V19'],
gear:['#e79442','M8 1H14L15 5L19 4L21 9L18 12L21 16L16 20L12 18L8 21L3 18L4 14L0 10L3 5H7Z','M6 11L11 6L16 11L11 16Z'],
heart:['#ec5361','M11 20L1 10Q0 -1 11 6Q21 -1 21 10Z','M4 9L6 6L9 7'],
scroll:['#ebc886','M4 5L17 1L20 16L6 21Z','M3 5L17 2M7 9L15 7M8 13L16 11M5 19L20 15'],
coin:['#e3931f','M4 3L15 1L21 7V15L15 21H7L1 15V8Z','M11 5L16 11L11 17L6 11Z']
});
const layouts=[
['trail b:14:10:16','boot gear:16:6:10','s wing:15:14:12','b:7:12:15 b:15:10:15','ring b:11:11:15','b b:11:11:21:90','wall boot:11:10:14','horn star:17:9:9','hand b:15:7:13','wall:11:16:16 h:10:8:17','trail boot:14:10:16','w wing:13:8:13','wing h:13:12:17','s hand:11:11:12','sun h:13:9:15:90','s:7:11:12 s:16:11:12 l:11:10:13','heart trail:10:10:14','b:9:9:17 l:15:14:13','drop i:11:13:13','wall l:11:10:20','w b:7:10:12 b:15:12:12:180','s heart:11:10:13','s:5:11:11 s:17:11:11 s:11:12:14','wing:6:10:12:270 wing:16:10:12 b:11:11:19:-45'],
['ring arrow:13:9:17','eye star:11:11:10','a l:12:9:15','trail arrow:14:10:16','arrow:6:11:14:-72 arrow:16:11:14:-18 arrow:11:10:17:-45','arrow drop:15:15:12','hand arrow:14:7:13','ring:6:15:12 arrow','paw feather:15:9:14','moon arrow:12:12:16:135 arrow:18:12:12:135','wing arrow:10:12:17:180','eye paw:11:11:11','bolt ring:11:17:9','gear arrow:12:10:16','bell arrow:15:8:12','moon arrow:11:9:13:40','wing eye:10:14:15','sun moon:11:11:15','feather feather:8:7:12','star arrow:6:7:10 arrow:16:14:10','sun arrow','ring:7:11:13 ring:15:11:13','ring moon:12:11:14','moon:6:12:12 moon:16:12:12 moon:11:7:13'],
['f star:16:6:9','w star:10:11:10','ring i:11:11:14','drop o:11:14:10','trail f:13:10:17','s f:11:11:12','trail o:14:9:14','crystal trail:9:8:14','hand:9:13:17 star:16:5:10','l:7:11:17 l:15:11:17','skull:10:10:17 drop:17:16:9','o h:15:7:12','ring:6:12:11 ring:16:12:11 bolt:11:8:11','i drop:15:15:12','wing c:9:14:13','f boot:13:12:13','s o:11:11:11','cloud:11:7:19 l:11:14:15','f:7:11:15 i:15:11:15','w ring:11:11:11','o:6:15:10 o:11:10:10 o:16:5:10','drop l:11:12:13','crystal wall:11:16:14','f:9:12:17:40 f:17:7:10:40 f:17:17:8:40'],
['paw','g:7:11:14:-60 g:15:11:14','g sun:13:7:13','s g:11:11:13','bag c:11:13:12','horn wing:14:7:12','boot g:16:7:11','root ring:12:13:13','bag g:14:13:13','tent star:16:6:10','cloud boot:13:12:14','boot i:15:7:12','p:8:10:17 c:15:14:13','s sun:11:10:13','bolt:11:14:15 f:11:7:13','heart:6:11:12 heart:16:11:12','eye skull:11:11:12','wing heart:9:14:13','paw c:11:14:12','root g:5:8:10 g:16:8:11','sun c:11:11:13','hand heart:14:8:12','w eye:11:11:13','wing:6:11:12:270 wing:16:11:12 c:11:11:13'],
['scroll c:11:11:13','trail hand:14:10:15','bomb star:16:5:10','eye crystal:11:11:10','gear drop:11:11:14','f h:11:12:15','bag','gear bolt:11:10:13','h c:15:15:11','anvil','p drop:13:13:11','anvil eye:11:8:15','bolt:10:12:20 l:17:5:9','gear h:12:10:14','scroll gear:12:11:14','web','s h:11:11:12','gear trail:11:11:13','coin','anvil bomb:14:7:13','bomb:6:13:11 bomb:16:13:11 bomb:11:6:10','ring g:11:11:15','gear:11:11:21 l:11:11:12','f anvil:11:15:16']
];
layouts[0].push('root h:11:7:15','moon b:13:10:15','wing b:13:10:15','moon bolt:11:12:15','eye b:5:11:12 b:17:11:12:90','wall gear:11:11:15','boot ring:16:7:11','hand moon:11:10:12');
layouts[2].push('w drop:10:9:14','g paw:12:13:16','drop s:12:13:13','wall anvil:11:10:14','paw eye:11:15:14',
 'moon hand:11:12:14','skull root:11:14:15','cloud p:14:14:13','f skull:11:13:14','drop heart:10:13:13','cloud skull:11:10:12','moon skull:11:12:16',
 's star:11:11:14','s drop:11:11:12','moon i:13:12:13','ring g:11:11:14','wing sun:11:9:15 c:11:11:10',
 'paw star:16:6:10','horn paw:10:11:12','moon i:9:10:12','skull s:16:16:11','heart eye:11:10:13','s skull:11:10:13','s feather:12:11:16');
for(const item of layouts[k][i-1].split(' ')){
const [id,x=11,y=11,size=20,rotation=0]=item.split(':'),[color,p,q]=lib[id];
g.save();g.translate(+x,+y);g.rotate(rotation*Math.PI/180);g.scale(size/22,size/22);g.translate(-11,-11);
const path=new Path2D(p);g.lineJoin='round';g.lineWidth=3;g.strokeStyle='#180f24';g.stroke(path);g.fillStyle=color;g.fill(path);g.save();g.clip(path);g.translate(1,3);g.fillStyle='#180d3360';g.fill(path);g.restore();g.strokeStyle='#fff4be';g.lineWidth=1.65;g.stroke(new Path2D(q));g.restore()
}
};
