// Assinaturas do primeiro impacto. A resolução, o raio e o pulso continuam no Grimório.
(function(){
'use strict';
const {cos,sin,PI,round}=Math;
// Miniaturas desenhadas em 7 x 7. O realce acompanha a borda superior do metal e dos cristais.
const shapes={
 blade:'.....##/....###/...###./#.###../.###.../..#..../.#.#...',
 shield:'...#.../.#####./##...##/.#.#.#./.#...#./..###../...#...',
 axe:'...#.../.#####./###.###/##.#.##/...#.../...#.../...#...',
 fang:'##...##/##...##/.#...#./.#...#./..#.#../..#.#../...#...',
 crown:'...#.../#..#..#/#.###.#/##.#.##/.#####./......./.#####.',
 wall:'##.#.##/#######/.#####./.##.##./.#...#./.#...#./.#...#.',
 feather:'....###/...####/..###../.#####./.##..../.#...../#......',
 cross:'...#.../...#.../..###../#######/..###../...#.../...#...',
 arrow:'...#.../..###../.#####./##.#.##/...#.../..###../..#.#..',
 drop:'...#.../...#.../..###../.#####./.#.###./.#####./..###..',
 pin:'..###../.#####./.#####./..###../.#####./...#.../...#...',
 bell:'...#.../..###../.##.##./.#..##./##..###/#######/...#...',
 moon:'...##../..##.../.##..../.##..../.###..#/..####./...##..',
 sun:'#..#..#/.#####./.##.##./##...##/.##.##./.#####./#..#..#',
 star:'...#.../...#.../..#.#../##...##/..#.#../...#.../...#...',
 fire:'...#.../...##../.#.##../.####.#/###.###/##...##/.##.##.',
 frost:'.#.#.#./..###../#..#..#/#######/#..#..#/..###../.#.#.#.',
 bolt:'...###./..###../.###.../.#####./...##../..##.../.#.....',
 skull:'..###../.#####./#######/#..#..#/#######/.#.#.#./.#.#.#.',
 rune:'...#.../..#.#../.#.#.#./#..#..#/.#.#.#./..#.#../...#...',
 leaf:'....###/..#####/.###.##/.##.###/.#.###./.###.../#......',
 eye:'......./..###../.#...#./#..#..#/.#...#./..###../.......',
 flower:'..###../..#.#../##.#.##/#.###.#/##.#.##/..#.#../..###..',
 heart:'......./.##.##./#######/#.#####/.#####./..###../...#...',
 thorn:'...#.../...#.../..###../#..#..#/##.#.##/.#####./...#...',
 gear:'..###../#..#..#/###.###/##...##/###.###/#..#..#/..###..',
 hammer:'..###../#######/#######/..###../...#.../...#.../...#...',
 flask:'..###../...#.../...#.../..#.#../.#...#./#######/.#####.',
 mine:'.....#./...##../..###../.#####./.#.###./.#####./..###..',
 coil:'..###../.#...#./#..##.#/#.#.#.#/#..##.#/.#....#/..####.'
};
const stamps={};
for(const [name,map] of Object.entries(shapes)){
 const rows=map.split('/');
 stamps[name]=[];
 rows.forEach((row,y)=>[...row].forEach((cell,x)=>{
   if(cell==='#')stamps[name].push([x-3,y-3,rows[y-1]?.[x]!=='#']);
 }));
}
const colors={
 steel:'#b1e8ff',ember:'#ff7935',gold:'#ffc052',blood:'#ff525c',mist:'#bfb8ff',wind:'#66f6ce',
 jade:'#82ed73',ice:'#61deff',night:'#aa81ff',sun:'#ffe75d',rose:'#ff91b0',acid:'#b9fd41',
 storm:'#8fafff',copper:'#eb975d',arcane:'#ec94ff'
};
// Ícone, trajetória e luz de cada técnica. Os glifos nascem nas bordas do ataque.
const motifs={
 C01:'blade thrust steel',C03:'shield rise steel',C05:'blade orbit gold',C06:'blade cross ember',C08:'fang rise blood',
 C10:'hammer crack copper',C11:'feather thrust gold',C13:'axe crack ember',C15:'star crack steel',C16:'shield crack blood',
 C18:'heart burst gold',C20:'fang crack ember',C21:'blade spiral wind',C23:'wall rise steel',C24:'crown orbit sun',
 D01:'eye close jade',D03:'arrow thrust steel',D05:'feather burst ice',D06:'drop rain blood',D08:'arrow thrust wind',
 D10:'moon rain ice',D11:'feather cross gold',D13:'pin close jade',D15:'bell burst sun',D16:'moon spiral mist',
 D18:'eye orbit night',D20:'star web mist',D21:'sun burst sun',D23:'moon orbit ice',D24:'moon web mist',
 M01:'fire thrust gold',M03:'frost close ice',M05:'fire burst ember',M06:'shield orbit arcane',M08:'frost cross steel',
 M10:'bolt web storm',M11:'skull bubble acid',M13:'rune close mist',M15:'feather rise wind',M16:'fire spiral copper',
 M18:'bolt rain ice',M20:'rune spiral arcane',M21:'star thrust arcane',M23:'frost rise ice',M24:'fire rain ember',
 S01:'eye burst jade',S03:'flower bubble sun',S05:'cross rise jade',S06:'arrow cross wind',S08:'leaf crack jade',
 S10:'shield web jade',S11:'feather spiral night',S13:'flask bubble jade',S15:'star rise gold',S16:'heart web rose',
 S18:'heart rise wind',S20:'thorn crack acid',S21:'flower spiral rose',S23:'eye spiral ice',S24:'leaf orbit wind',
 O01:'hammer close copper',O03:'mine burst ember',O05:'drop bubble ice',O06:'hammer burst gold',O08:'fang close steel',
 O10:'hammer rain copper',O11:'flask rain night',O13:'bolt rise storm',O15:'gear close gold',O16:'gear web copper',
 O18:'arrow thrust copper',O20:'mine rain blood',O21:'mine web ember',O23:'coil orbit storm',O24:'gear spiral ember'
};
for(const key in motifs)motifs[key]=motifs[key].split(' ');
function draw(ctx,ev,age,W,H){
 if(ev.kind!=='grimPulse'||ev.cancelled||ev.step>0||age<=0||age>=600||ev.ally)return;
 const d=globalThis.Grimorio?.actions[ev.art];if(!d||d.id!==ev.code||!motifs[d.id])return;
 const [shape,motion,palette]=motifs[d.id],ink=colors[palette];
 const r=ev.rank||1,t=age/600,fade=Math.min(1,t*8,(1-t)*2.8);
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const z=reduced?.5:1-(1-t)**2,reach=Math.min(55,Math.max(26,(ev.radius||36)*.81));
 const angle=Math.atan2((ev.ty-ev.y)*H,(ev.tx-ev.x)*W)||0;
 const dot=(u,v,c,w=1)=>{ctx.fillStyle=c;ctx.fillRect(round(u),round(v),w,w)};
 function line(x,y,u,v,c,w=1){
   const n=Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y)))||1;
   for(let j=0;j<=n;j++)dot(x+(u-x)*j/n,y+(v-y)*j/n,c,w);
 }
 ctx.save();ctx.translate(round(ev.tx*W),round(ev.ty*H));
 ctx.globalAlpha*=fade*(reduced?.42:.92);
 const count=r+2,points=[];
 for(let i=0;i<count;i++){
   const a=(i+.5)*2*PI/count,side=i%2?1:-1,k=i/(count-1)*2-1;
   let rad=reach*(.54+.56*z),b=a;
   if(motion==='orbit')b+=z*1.8;
   if(motion==='spiral'){rad=reach*(1.24-.6*z);b+=z*3.4}
   if(motion==='close')rad=reach*(1.62-.97*z);
   let x=cos(b)*rad,y=sin(b)*rad*.55-9;
   switch(motion){
     case 'thrust':{
       const q=rad*(1.32-.52*Math.abs(k)),s=k*20;
       x=q*cos(angle)-s*sin(angle);y=q*sin(angle)+s*cos(angle)-14;
       line(x,y,x-cos(angle)*13,y-sin(angle)*13,ink);break;
     }
     case 'cross':
       x=(i<2?-1:1)*rad*.8;y=side*rad*.7-13;
       if(i===4){x=0;y=-rad-18}
       line(x*.5,(y+13)*.5-13,x,y,ink);break;
     case 'crack':{
       const mx=x*.6+side*4,my=(y+9)*.5;
       line(0,0,mx,my,'#431c2a',3);line(mx,my,x,y+9,ink,2);
       line(x,y+9,x+side*4,y,ink);x+=side*4;break;
     }
     case 'rise':
       x=k*reach;y=-7-z*(22+18*(1-Math.abs(k)));
       line(x,y,x,y+8,ink);break;
     case 'bubble':
       x=k*reach+sin(i+5*z)*4;y=-z*(22+15*cos(i*7))-6;
       dot(x+3,y+8,ink,2);dot(x-2,y+12,'#ffffcd');break;
     case 'rain':
       x=k*reach+12*(1-z);y=-54+z*(46+side*8)-6*sin(i*7);
       line(x,y,x+4,y-11,ink);break;
     case 'orbit':case 'spiral':
       for(let j=1;j<=9;j++)dot(cos(b-j*.045)*rad,sin(b-j*.045)*rad*.55-9,ink,j<4?2:1);
       break;
     case 'close':case 'burst':{
       const mul=motion==='close'?1.35:.64;
       line(x,y,x*mul,(y+9)*mul-9,ink);break;
     }
   }
   points.push([x,y]);
 }
 if(motion==='web'){
   ctx.globalAlpha*=.6;
   points.forEach(([x,y],i)=>line(x,y,...points[(i+1)%count],ink));
   ctx.globalAlpha/=.6;
 }
 points.forEach(([x,y],i)=>{
   const pixels=stamps[shape];
   if(r<3&&i%2){dot(x-1,y-1,ink,3);dot(x,y,'#fffbe4');return}
   for(const [u,v] of pixels)dot(x+u-1,y+v-1,'#1b132e',3);
   for(const [u,v,lit] of pixels)dot(x+u,y+v,lit?'#fffbe4':ink);
   if(r===3){dot(x+5,y-5,ink,2);dot(x+6,y-7,'#fffbe4')}
 });
 ctx.restore();
}
globalThis.Assinaturas={draw,motifs};
})();
