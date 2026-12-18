// O primeiro contato e os procs usam a mesma biblioteca de cels em pixels.
// Os pontos de dano, a área e o tempo de voo são definidos pelo grimório.
(()=>{
'use strict';
const {sin,cos,PI,round,min,max,abs}=Math;
const palettes={
 steel:'27314a 506683 93b7c6 d8faff fffae0',brass:'442737 995536 d88631 ffd578 fff4c7',
 bronze:'322330 734339 b97344 eab577 fff7cf',ash:'281d36 533648 936257 d5946a f8d39b',
 sun:'7d3528 c85b18 f99719 ffe251 fffdd6',fire:'60203b c93024 f66212 ffac24 fff3a6',
 blood:'381530 731537 c32140 ff505c ffb781',rose:'491941 962655 e65781 ffabb0 ffe0cd',
 frost:'22385b 384e94 329fdf 8ce5ff ecffff',water:'162d52 134e9a 189ac0 47eee8 edffff',
 mint:'16334a 1c6e74 31c1a3 93ffd6 f9ffcf',leaf:'2c3026 396337 65a536 b2df43 f9fa9b',
 moss:'27321f 60622d 94ad39 e3f351 fff0af',acid:'242435 3e602e 74ad23 beff3b f4ffae',
 moon:'322951 5e5798 958beb b3e4ff fdf5ff',storm:'1a214a 40529b 6888ff aacfff eeffff',
 veil:'211530 482460 79469d b581f9 f9d7ff',arcane:'351749 672187 b65dda f69fac fff2ff',
 bone:'352643 694563 af8e8c ead6b2 ffffe2'
};
for(const [name,p] of Object.entries(palettes))palettes[name]=['',...p.split(' ').map(c=>'#'+c)];
// Cada número é uma face iluminada do material. As lacunas são transparentes.
const maps={
 blade:'........45/.......453/......4532/.....4532/....4532/.3.4532/..3432/..2323/.32..3/42',
 shield:'....5/...454/.4454444/432454232/423454232/423454232/.3245423/.3224223/..32223/...323/....3',
 fang:'54......45/453....354/.43....34/.453..354/..43..34/..43..34/...4334/...4334/...343/...33',
 plate:'..4444/.455554/43344332/42333322/42344322/42233222/.322222/..3222',
 fist:'..44.44/.45345344/4543343453/3422323232/2333332222/..45433222/..3333322/...32222',
 hammer:'....33/..4454544/4555344442/4433233322/3322322222/222..32/.....32/....32/....32/....22',
 stone:'...44/..45443/.4433332/43333222/22332222/.222221',
 plume:'.....444/....4543/...44533/..4453.2/.445332/.453.2/.4322/.32/32/2',
 talon:'....44/...453/..443/..43/.43/.43/432/43/32/2',
 hoof:'...44.44/..453.453/..433.433/..332.332/..22..22/...3333/..343332/..332222',
 thorn:'.....4/....45/....43/...432/..4432/.44332/4533322/4222222',
 leaf:'....4444/..445433/.4454332/44543332/4543322/443322/3322/2',
 bud:'...44/..4543/.44343/..433/44.32.44/.443343/..3332/...32/...32',
 flower:'...44/...453/.4433344/453555343/.3354322/..43432/..43243/...2.2',
 moth:'.44.....44/4534...4354/44334.43344/.433353334/.233454332/..3435343/.343.3.343/.22..3..22',
 eye:'...44444/.445555544/45334243334/.433424334/...33333',
 feather:'......4/.....453/....454/...4432/..44.3/.4532/.43/32',
 arrow:'.......45/......454/.....4533/......32/.....32/....32/.4.32/.432/3433/2..3',
 barb:'....5/...454/..44543/.4454332/443353322/32.353.22/...343/...232',
 pin:'..4444/.455543/.432232/.432232/..3433/...43/...43/...32/...32/...2',
 bell:'...44/...32/..4543/.453332/.433232/.433232/44333332/55544444/...33',
 drop:'...4/...43/..453/..4533/.453332/45333332/45333332/43333222/.322222',
 splash:'..4.....4/..43...43/4.443.343.4/43443334432/.433453332/..4333332/...2222',
 star:'....5/....5/...454/.4445444/555555555/.4445444/...454/....5/....5',
 sun:'....4/.4..5..4/..44544/..45554/455555554/..45554/..44544/.4..5..4/....4',
 moon:'....444/...454/..453/.453/.453/.453..44/.4433343/..43332/...222',
 flame:'....4/....43/..4.443/..43453.4/.44345343/443455433/434555332/33455532/.334432',
 shard:'...5/..454/..4543/.44533/.45332/.4332/.432/.32',
 bolt:'....445/...454/...453/..453/.455554/..2253/...43/..43/.4',
 skull:'..44444/.4555554/454444443/441141143/431131133/.4332332/..43434/..32323',
 feathered:'.....44/....453/..44533/.4533.3/443332/.33.2/..2222',
 book:'..44..44/.45434454/4533433353/4333433332/4333433332/2333433332/2222222222',
 wing:'44/454/44544/.433454/..4433344/...4433332/....433332/...443332/....222',
 heart:'.444..444/4553445543/4533333332/4333333332/.43333332/..433332/...4332/....32',
 bone:'......43/.....4543/.....43344/....43.32/...43/..43/443/45343/.334',
 mask:'44.....44/454...454/443444344/.4114114/.3314133/..34443/...323/....3',
 cog:'...443/.4.343.4/443444344/.4311134/433141334/443111344/.3344433/.2.333.2/...332',
 rivet:'..44/.4554/443332/332222/.3432/..32/..32',
 gear:'...44/.444444/44323323/43.443.3/43344333/43.233.3/.433333/..3332',
 flask:'..44444/...332/...432/...432/..43322/.4333322/453444432/453333332/433333322/.3222222',
 trap:'44.....44/454...454/443...343/443...343/.4334332/.3335332/..33432',
 mine:'....5/...43/.444444/45333332/43343332/22353322/..22.22',
 ore:'...4/...54/.444433/45443332/45333222/.332222',
 coil:'...55/..4543/...33/..4543/.443332/..4543/.443332/...33/44444444/32222222',
 bag:'..4444/..2332/.443443/45544332/44333332/43344332/43333332/.222222',
 sprig:'....44/..4.43/.45332/..433.44/...4343/..4332/.43/32',
 wind:'......44/.....453/..44432/445432/...4433344/....222243/......332',
 scale:'..4.4.4/..43434/454343454/433232332/.432.234/..32.23'
};
const stamps={};
for(const [key,pattern] of Object.entries(maps)){
 const rows=pattern.split('/'),w=max(...rows.map(row=>row.length));
 const runs=[];
 rows.forEach((row,y)=>{
   for(let j=0;j<row.length;){
     const c=row[j],from=j++;
     while(row[j]===c)j++;
     if(c!=='.')runs.push([from-w/2,y-rows.length/2,j-from,+c]);
   }
 });
 stamps[key]=runs;
}
function stamp(g,key,color,x,y,k=1,mirror=false){
 const p=palettes[color];
 for(const [u,v,n,c] of stamps[key]){
   const dx=mirror?-u-n:u;
   const a=round(x+dx*k),b=round(y+v*k);
   g.fillStyle=p[c];
   g.fillRect(a,b,max(1,round(x+(dx+n)*k)-a),max(1,round(y+(v+1)*k)-b));
 }
}
// Silhueta, movimento e material de cada impacto. A trajetória acompanha a direção do golpe.
const motifs={
 C01:'blade pierce steel',C03:'shield flank steel',C05:'blade spin brass',C06:'blade scissors fire',C08:'fang roar blood',
 C10:'stone heave bronze',C11:'plume recoil brass',C13:'stone scatter ash',C15:'fist punch steel',C16:'plate shatter blood',
 C18:'heart beat sun',C20:'stone heave fire',C21:'feather spin mint',C23:'plate fortify steel',C24:'wing rise sun',
 D01:'talon grip leaf',D03:'barb pierce steel',D05:'feather volley frost',D06:'drop scatter blood',D08:'shard pierce mint',
 D10:'moon shower frost',D11:'plume recoil mint',D13:'pin grip bronze',D15:'bell toll brass',D16:'moon skip moon',
 D18:'moth swallow veil',D20:'star volley moon',D21:'plume pierce sun',D23:'feather spin frost',D24:'plume shower moon',
 M01:'flame dart fire',M03:'shard shatter frost',M05:'flame scatter fire',M06:'plate flank arcane',M08:'shard volley water',
 M10:'bolt shatter storm',M11:'drop boil acid',M13:'shard grip veil',M15:'wing rise mint',M16:'plume recoil ash',
 M18:'bolt shower frost',M20:'ore swallow arcane',M21:'shard dart arcane',M23:'shard heave water',M24:'stone scatter fire',
 S01:'eye blink leaf',S03:'flower bloom brass',S05:'sprig rise leaf',S06:'feather recoil water',S08:'leaf heave leaf',
 S10:'bud fortify mint',S11:'moth recoil veil',S13:'flask boil leaf',S15:'star dart brass',S16:'heart beat rose',
 S18:'wing beat mint',S20:'thorn heave moss',S21:'flower rise rose',S23:'plume spin water',S24:'leaf rise mint',
 O01:'rivet grip bronze',O03:'ore scatter ash',O05:'drop shower water',O06:'flame heave sun',O08:'trap grip steel',
 O10:'hammer punch bronze',O11:'drop scatter veil',O13:'bolt heave storm',O15:'gear beat brass',O16:'plate fortify bronze',
 O18:'barb pierce bronze',O20:'ore scatter blood',O21:'gear shatter fire',O23:'bolt spin storm',O24:'hammer punch fire'
};
const schools={
 P1:'ore heave bronze',L1:'blade recoil moon',L2:'wind pierce mint',L3:'talon dart veil',L4:'mask scissors moon',
 E1:'splash volley water',J1:'leaf scatter leaf',J2:'splash boil water',J3:'gear fortify bronze',J4:'talon scissors veil',
 N1:'skull swallow veil',N2:'bone heave bone',N3:'moth boil acid',N4:'bone scatter ash',N5:'drop swallow blood',
 N6:'skull rise veil',N7:'plume swallow veil',A1:'shield flank brass',A2:'feather rise water',A3:'shard fortify moon',
 A4:'bud bloom sun',A5:'wing bloom mint'
};
const passives={
 C02:'fist steel',C04:'blade brass',C07:'stone ash',C09:'hammer fire',C12:'hoof mint',C14:'shield steel',C17:'bolt brass',C19:'drop blood',C22:'plate moon',
 D02:'eye mint',D04:'arrow steel',D07:'fist leaf',D09:'hoof leaf',D12:'eye leaf',D14:'barb brass',D17:'wing sun',D19:'plume frost',D22:'arrow moon',
 M02:'blade arcane',M04:'drop water',M07:'flame arcane',M09:'bolt storm',M12:'shard arcane',M14:'shard frost',M17:'pin storm',M19:'flame frost',M22:'bolt mint',
 S02:'wind mint',S04:'plate leaf',S07:'hoof bronze',S09:'bag moss',S12:'scale frost',S14:'scale fire',S17:'skull acid',S19:'heart leaf',S22:'sprig mint',
 O02:'fist bronze',O04:'ore frost',O07:'bag brass',O09:'rivet steel',O12:'hammer bronze',O14:'gear steel',O17:'shield bronze',O19:'cog sun',O22:'cog bronze',
 PP1:'stone fire',LP1:'hoof moon',LP2:'heart mint',JP1:'wing leaf',JP2:'fang mint',NP1:'skull frost',NP2:'bone bone',NP3:'eye veil',NP4:'shield ash',AP1:'bud moon'
};
for(const table of [motifs,schools,passives])for(const id in table)table[id]=table[id].split(' ');
const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
function passive(g,id,x,y,age,rank){
 const item=passives[id];
 if(!item||age<0||age>=960)return;
 const [key,pal]=item,t=age/960,open=min(1,t*5);
 g.save();g.globalAlpha*=min(open,(1-t)*3);
 const lift=reduced?.matches?0:sin(t*PI)*6;
 for(const side of [-1,1]){
   const dx=side*(13+open*8),dy=lift*(side===1?1:.5);
   stamp(g,key,pal,x+dx,y-19-dy,rank>1?1.28:1,side<0);
   if(rank>1)stamp(g,'star',pal,x+dx+side*5,y-21-lift*2,.64);
 }
 g.restore();
}
function draw(g,ev,age,W,H){
 if(ev.kind!=='grimPulse'||ev.cancelled||ev.step>0||age<=0||age>=600||ev.ally)return;
 const id=ev.code,d=globalThis.Grimorio?.actions[ev.art],motif=motifs[id]||schools[id];
 if(!d||d.id!==id||!motif)return;
 const [shape,motion,pal]=motif,rank=ev.rank||1;
 const phase=age/600,t=reduced?.matches ? .45 : phase,q=1-(1-t)**3,hop=4*t*(1-t);
 const reach=min(54,max(19,(ev.radius||34)*.78)),strength=rank===3?1.28:rank===2?1.04:.86;
 const a=Math.atan2((ev.ty-ev.y)*H,(ev.tx-ev.x)*W),dx=cos(a),dy=sin(a);
 const originX=ev.tx*W,originY=ev.ty*H;
 const put=(x,y,size=1,flip=false,key=shape)=>stamp(g,key,pal,originX+x,originY+y,size*strength,flip);
 const count=rank+2;
 g.save();g.globalAlpha*=min(1,phase*12,(1-phase)*3)*(reduced?.matches ? .45 : .95);
 switch(motion){
 case 'pierce':case 'dart':case 'recoil':{
   const sign=motion==='recoil'?-1:1,dist=motion==='dart'?23:reach;
   for(let i=0;i<rank+1;i++){
     const side=i%2?1:-1,f=max(0,q-i*.11),u=dist*sign*f,w=side*(6+i*2)*hop;
     put(u*dx-w*dy,-17+u*dy+dx*w-6*hop,i===0?1.24:.78,dx*sign<0);
   }break;
 }
 case 'scissors':case 'spin':case 'volley':{
   const n=motion==='scissors'?2:motion==='volley'?(id==='D20'?5:3):count;
   for(let i=0;i<n;i++){
     const u=i-(n-1)/2,b=motion==='spin'?a+PI*2*i/n+q*3:a+u*(motion==='volley'?.42:1.8);
     const dist=motion==='scissors'?reach*(2*q-1):reach*(.44+.62*q);
     put(cos(b)*dist,-15+sin(b)*dist*.64-10*hop,1,cos(b)<0);
   }break;
 }
 case 'shatter':case 'scatter':case 'skip':{
   for(let i=0;i<2*rank+2;i++){
     const b=i*2.4+a,f=(.5+.54*abs(sin(i+2)))*q;
     const r=reach*f,u=cos(b)*r,h=(i%3*8+12)*hop;
     const bounce=motion==='skip'?abs(sin(t*PI*2))*12:0;
     put(u,sin(b)*r*.48-h-bounce-13*(1-t),(.65+i%3*.14)*(1-.32*t),u<0);
   }break;
 }
 case 'punch':case 'heave':case 'fortify':{
   const n=motion==='punch'?1:count;
   for(let i=0;i<n;i++){
     const off=n===1?0:i/(n-1)*2-1,f=min(1,max(0,t*3-abs(off)*.66));
     const y=n===1?-10-33*(1-f)**3:abs(off)*4-(motion==='fortify'?18:10)*sin(f*PI*.62);
     put(off*reach,y,(n===1?2:1.32)*(.58+.42*f),off<0);
     if(rank>1&&f>.48)put(off*reach+7,y-7-12*hop,.68,false,'star');
   }break;
 }
 case 'swallow':case 'boil':case 'bloom':case 'shower':{
   for(let i=0;i<count;i++){
     const b=i*2.4+.4,f=(i/(count-1)-.5)*2;
     if(motion==='swallow'){
       const r=(1-q)*reach+8;
       put(r*cos(b+t*4),-17+.55*r*sin(b+t*4),.6+hop*.55,f>0);
     }else if(motion==='shower')put(f*reach+10*(1-t),-57+(43+i%3*6)*min(1,t*2+i*.045),.91,f>0);
     else if(motion==='boil')put(f*reach*.8+sin(i+t*6)*5,-7-t*(19+i%3*11),.65+.43*hop,f>0,i%2?'drop':shape);
     else put(reach*q*cos(b),reach*q*.47*sin(b)-9*hop,.56+.64*hop,f>0);
   }break;
 }
 case 'rise':case 'flank':case 'grip':case 'roar':{
   for(const side of [-1,1]){
     const u=motion==='grip'?8+reach*(1-q):motion==='roar'?10+q*reach:motion==='rise'?11+15*hop:17+6*(1-q);
     const y=motion==='rise'?-8-33*q:motion==='flank'?-15-6*hop:motion==='roar'?-21-13*hop:-8-5*hop;
     put(u*side,y,1+.38*hop,side>0);
     if(rank>1)put(side*(u+4),y-6-9*hop,.73,side>0,rank===3?shape:'star');
   }break;
 }
 case 'blink':case 'toll':case 'beat':{
   const swing=motion==='toll'?sin(PI*4*t)*9*(1-t):0;
   const pulse=motion==='blink'?abs(cos(t*PI*2)):.6+.4*sin(t*PI*4);
   put(swing,-39-6*hop,1.24+.56*pulse,swing<0);
   for(let i=0;i<rank;i++)for(const s of [-1,1])put(s*(9+14*q+i*5),-28-i*5-6*hop,.55,false,'star');
   break;
 }
 }
 g.restore();
}
globalThis.Assinaturas={draw,motifs,schools,passives,stamp,passive};
})();
