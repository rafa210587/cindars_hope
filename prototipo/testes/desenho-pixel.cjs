// Folhas 2D autorais. Coordenadas em pixels, pivô no chão.
// Cada peça tem seu desenho e sua ordem de pintura. Sem texturas de entrada.
module.exports=function atelier(){
 const {sin,cos,round,abs,max,min,PI}=Math;
 const pal={};
 for(const [keys,inks] of [
 ['#1234567','100f18 211a22 382931 553c35 79513a a4754b d2a46c ffe5aa'],
 ['abcdefgh','1a1720 292432 423940 605359 85716a b19b84 dfc79f fff7d9'],
 ['ijklmno','181a16 30301b 474923 666d28 8f9837 b6bf57 e5db81'],
 ['ABCDXYZ','101529 192b51 205490 228edf 41d6ff abf4ff ffffff'],
 ['uvwxyzt','161827 29304a 424e67 607795 92afc7 cbe1ef ffffff'],
 ['PQRSTUVW','190f26 291733 40214d 603469 82449a ac6ec0 d79cdd fce1ff'],
 ['!@$%','622132 a83536 fc7937 ffdc76']
 ]){
   inks.split(' ').forEach((h,i)=>pal[keys[i]]=parseInt(h.slice(4)+h.slice(2,4)+h.slice(0,2),16)|0xff000000);
 }
 let pixels;
 function dot(x,y,c){x=round(x);y=round(y);if(x<0||x>=160||y<0||y>=160)throw Error('Corte '+x+','+y);pixels[y*160+x]=pal[c]}
 function stamp(x,y,rows,s=1){
   const w=Math.floor(Math.max(...rows.map(a=>a.length))/2),h=Math.floor(rows.length/2);
   rows.forEach((line,j)=>{for(let i=0;i<line.length;i++)if(pal[line[i]])dot(x+s*(i-w),y+j-h,line[i])});
 }
 function line(c,x,y,u,v,r=0){
   const n=max(1,Math.ceil(max(abs(u-x),abs(v-y))));
   for(let i=0;i<=n;i++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)if(a*a+b*b<=r*r+r*.6)dot(x+(u-x)*i/n+a,y+(v-y)*i/n+b,c)
 }
 function fill(c,...q){
   const ys=q.filter((_,i)=>i%2);
   for(let y=round(min(...ys));y<=round(max(...ys));y++){
     const xs=[];
     for(let j=0;j<q.length;j+=2){
       const k=(j+2)%q.length,a=q[j+1],b=q[k+1];
       if((a>y)!==(b>y))xs.push(q[j]+(q[k]-q[j])*(y-a)/(b-a));
     }
     xs.sort((a,b)=>a-b);
     for(let i=0;i<xs.length;i+=2)for(let x=round(xs[i]);x<=round(xs[i+1]);x++)dot(x,y,c);
   }
 }
 function chain(c,...p){for(let j=2;j<p.length;j+=2)line(c,p[j-2],p[j-1],p[j],p[j+1])}
 function limb(x,y,u,v,r,colors){
   line('#',x,y,u,v,r);line(colors[0],x,y,u,v,r-1);
   line(colors[1],x-1,y-1,u-1,v-1,r-2);
   line(colors[2],x-1,y-2,u-1,v-2,max(0,r-4));
 }
 const face=[
 '       #########',
 '     ##123332211##',
 '    #1322111122211#',
 '   #112jkllklkkji11#',
 '   #1jkllmmmmllkki1#',
 '## #1klmnnmmmnmmlkj# ##',
 '#m##jkjkklllklkkjkj##m#',
 ' #lmjlnmlkkllklmmnkjml#',
 ' #klljj##jkklkj##jjllk#',
 '  #kjj#YX#jmlj#XY#jjk#',
 '   #jjk##klmmmk##kjj#',
 '    #jlkklmnnmlkklj#',
 '    #kk7ljijklijl7k#',
 '    #jl7j#######j7l#',
 '    #j67h#21212#h76#',
 '    #kk66klllllk66k#',
 '     #jklmmnnmmmlk#',
 '     #ijkkllllkkji#',
 '      ##ijjjjjii##',
 '        ########'];
 const cheek=[
 '      ###########',
 '    ##12344332211##',
 '   #123211122222111#',
 '  #11211jllkklmlkj1#',
 '  #2121kllmnmlllmkj#',
 '  #121kmlmmnnmllmlk#',
 '###11jkkklllkkklkkj#',
 '#ml##jllmmllklkkmnk#',
 ' #knljkkjjjklmlkj###',
 '  #klljji##jjklj#X#',
 '   #kjkjj#YX#kml##l#',
 '    #jjlkj##klnnmmk#',
 '    #ikllmllkijkjil#',
 '    #ijkkl7lkjjjjj7#',
 '     #ijjl7j######7#',
 '     #ijk67h#2112h6#',
 '      #jjl66kllmlk#',
 '       #jkklnnmmll#',
 '        #ijkllkkkj#',
 '         #########'];
 const profile=[
 '    ###########',
 '  ##12344332211#',
 ' #12321111221111#',
 ' #13212111jklllk#',
 '#12221111kmlmnmmk#',
 '#2121111jlklmmnmll#',
 '##1##11jkkklkkkkkj#',
 '#mnkl##jkllmmmmlkj#',
 ' #knmlkjkkjjkkjj###',
 '  #klkkjklj###j##',
 '   #jkkjklj#YX#ml#',
 '    #jjkkllk##lmnmk#',
 '    #ijjklmlkkiijk#',
 '     #ijjklkkkl7kj#',
 '     #iijkkkjlj7###',
 '      #ijjkklj67hll#',
 '       #jjllkll66ll#',
 '        #jjklmmllk#',
 '         #########'];
 const back=[
 '     ##########',
 '   ##1234432221##',
 '  #12234323221111#',
 ' #1212211211222211#',
 ' #2121112112112111#',
 '##1112111111121111##',
 '#ml#1111121111111#lm#',
 ' #kljkk2112112kkjlk#',
 '  #jklmlkkjjkllkkj#',
 '   #jjkllmmllkkjj#',
 '    #ijkkllllkjj#',
 '     #jjkkkkjjj#',
 '      #########'];
 const pad=[
 '          #',
 '     #   #g#',
 '    #h# #gf#   #',
 '    #fg#gfec###g#',
 '  ##cedfefdcabgf#',
 ' #efebcddcedcefb#',
 ' #fdcaebbbdcbbca###',
 '#egcdg#dedaefddcag#',
 '#ecaefaacbbefbcafb#',
 '#dbcbabfedccbcaca#',
 ' #bfcbegfadaeefdb#',
 ' #aedbcedabegfba#',
 '  #abccbbcbccba#',
 '   #a#ge##gf#a#',
 '      #a  #a'];
 const glove=[
 '   #######',
 ' ##BCDCBAA#',
 '#CDXCDCDBCA#',
 '#BDBABBCDXB#',
 ' #BABDXCBBB#',
 '#CDCD#BC#BC#',
 '#BAAC#DA#CA#',
 '#BA#B#CA#BA#',
 ' #A#A#AA#A#',
 '  # # ## #'];
 const fist=[
 '  #######',
 ' #kllmmkk#',
 '#klmllklkj#',
 '#lmkkjkjkj#',
 '#kllljljkj#',
 ' #jkljjjji#',
 '  #ijjjji#',
 '   ######'];
 const skull=[
 '  #####',
 ' #fgefd#',
 '#gfefedd#',
 '#da#ed#a#',
 ' #a#dc#a#',
 ' #edabed#',
 '  #fdfa#',
 '  #a#a##'];
 const gem=[
 '     ###',
 '   ##CDC##',
 '  #DXBABCX#',
 ' #CBAABBABC#',
 ' #ABCAAAACB#',
 '#BADCBAACDAA#',
 '#AAABDXDBAAB#',
 '#BAABAXABBCA#',
 ' #ACBAACDAA#',
 ' #BAAABABDB#',
 '  #CBBAABC#',
 '   ##BDC##',
 '     ###'];
 const helm=[
 '      ######',
 '    ##667654#',
 '   #65wxyzzx5#',
 '  #6wytzzxzyx5#',
 ' #6vwxztxywzyx#',
 ' #4wxxyzyywxxy#',
 '#54wvuuzyuuvvw4#',
 '#64vYXuvxuuXYv5#',
 '#34vuuvyzyvuuv4#',
 ' #4wwuyztyxuw4#',
 '  #5vxxyzyxv5#',
 '   #5wyxyxw5#',
 '    #54vuv5#',
 '      ####'];
 const prism=[
 '       ####',
 '     ##5676##',
 '   ##57yxwxy6#',
 '  #6yztywxyty5#',
 ' #6yxzywxxtyzx5#',
 ' #5wxxtyztyxxw4#',
 '#4vuwxytzxvvwu5#',
 '#5xwwyxyyxvuw45#',
 '#6xxyxywxywuw4#',
 ' #5wxwvvvwxv54#',
 ' #45vuvuuuv64#',
 '  ##45566554#',
 '    ########'];
 const gauntlet=[
 '   #######',
 '  #5677665#',
 ' #5xyzyxwv4#',
 '#6wtyxxyxw4#',
 '#5yxyztxwu4#',
 '#4wwxyzxvu4#',
 ' #56wuvv54#',
 ' #u456654u#',
 '#yx#yx#xw#x#',
 '#vw#vw#vw#u#',
 ' ##u##u##u#'];


 function axe(x,y,a,len){
   const u=cos(a),v=sin(a);
   const at=(t,r=0)=>[x+t*u-r*v,y+t*v+r*u];
   line('#',...at(-6),...at(len),2);line('4',...at(-5),...at(len),1);
   line('6',...at(-4,-1),...at(len,-1));
   const t=len-5;
   const pt=(i,j)=>at(t+i,j);
   const blade=[...pt(-6,-2),...pt(6,-3),...pt(8,6),...pt(10,10),...pt(2,9),...pt(-4,6)];
   fill('#',...blade);fill('b',...pt(-4,-1),...pt(5,-2),...pt(6,5),...pt(8,9),...pt(2,8),...pt(-3,5));
   fill('d',...pt(3,0),...pt(5,0),...pt(6,6),...pt(1,5));
   chain('f',...pt(-3,5),...pt(2,8),...pt(8,9));chain('h',...pt(4,8),...pt(8,9));
   line('a',...pt(-4,-2),...pt(5,-2),1);line('e',...pt(-4,-3),...pt(5,-3));
   line('#',...pt(0,0),...pt(1,0),2);line('6',...pt(0,0),...pt(1,0),1);dot(...pt(0,0),'2');
 }
 function soldier(orc,row,k,d){
   const f=[1,1,0,-1,-1,-1,0,1][d],rear=d>=5,side=d===0||d===4,front=d===2||d===6;
   const s=f||1,a=row>=4,special=row>4,walk=row===1;
   const wave=sin(k*PI/8),step=walk?wave:0;
   const prep=a?[0,.12,.3,.56,.78,.94,1,.74][k]||0:0;
   const hit=a?[.28,1,1,.86,.65,.41,.22,.08][k-7]||0:0;
   const hurt=row===2?sin(k*PI/15):0;
   const tired=row===3?sin(k*PI/15):0;
   const lunge=hit*(special?5:8)-3*prep-4*hurt;
   const x=80+round(f*lunge),y=(orc?99:92)+round((walk?abs(cos(k*PI/8))*2:wave*.65)+4*hit-2*prep+4*tired+hurt*2);
   const width=side?8:front?17:14;
   const eyes=y-15+(rear?-2:side?0:1),hx=x+f*(side?7:4);
   // Câmera elevada. A lâmina pertence à direita anatômica do campeão.
   const sword=rear?1:side?s:-1;
   function leg(q){
     const sign=rear?-q:q,travel=step*sign,lift=walk?max(0,cos(k*PI/8)*sign):0;
     const bx=round(80+q*(side?5:9)+f*(travel*7+hit*q*3)),by=round(128+(side?-q*s*2:front?0:-q*f*3)+(rear?-1:1)*travel*3-5*lift);
     const nx=round((bx+x+q*8)/2+f*(3+3*lift)),ny=round((by+y+11)/2-3*lift);
     limb(x+q*6,y+9,nx,ny,7,orc?'123':'uvw');limb(nx,ny,bx,by-1,6,orc?'123':'uvw');
     if(orc){
       stamp(bx,by, ['   #######','  #1cdedc1#',' #123222321#',' #212454121#',' #143322112##','#dbcdfdefccda#','#acbbcbcbcbba#',' ############'],s);
       stamp(nx,ny,skull,s);
       line('4',bx-4,by-4,bx+4,by-5);
     }else{
       stamp(bx,by,['  #########',' #6xyzxww54#',' #4wxyyvuw5##',' #5yztyxwwx65#','#4xytxyxvvvw54#','#5666566666544#',' #############'],s);
       stamp(nx,ny,prism,q);
     }
   }
   function arm(q){
     const right=q===sword;
     const bx=x+q*width,by=y-(q*f)*3-3;
     const lift=orc?(right&&!special?prep:0):(!special?prep:0);
     const thrust=orc?(right===!special?hit:0):hit;
     const guard=special&&!right||special&&!orc;
     const swing=q*step*(rear?1:-1);
     let elbowX=bx+q*(4+4*prep)-f*swing*3;
     let elbowY=by+9-13*lift-5*thrust-4*prep;
     let px=bx+q*(3+5*lift)-f*swing*6;
     let py=by+17+3*swing;
     if(guard){px-=q*prep*10;py-=prep*15}
     if(lift){px-=f*lift*5;py-=lift*33}
     const goal=!orc&&special?x+q*26+f*6:orc&&right?x+f*14+q*(front?10:3):x+f*19+q*(front?12:8);
     px+=thrust*(goal-px);py+=thrust*(y+(rear?-16:side?4:front?26:16)+(special?(orc?-5:-12):0)-py);
     px=round(px);py=round(py);
     const bend=max(lift,thrust);
     elbowX+=bend*((bx+px)*.5+q*5-elbowX);
     elbowY+=bend*((by+py)*.5+4-elbowY);
     limb(bx,by,elbowX,elbowY,7,orc?'jkl':'uvw');
     limb(elbowX,elbowY,px,py,6,orc?(right?'bcd':'BCD'):'wxy');
     if(!orc){
       stamp(round((px+elbowX)/2),round((py+elbowY)/2),prism,q);
     }else{
       stamp(round(elbowX),round(elbowY),right?['  ######',' #ddfebc#','#fgdcaccb#','#ecdbabda#','#bdccbbac#',' #abaaca#','  ######']:['  ######',' #CBCCDB#','#BCXDCBCA#','#BCDABBCB#','#DCABCDBC#',' #ABAACA#','  ######'],q);
       for(const t of [.21,.69]){
         const l=round(elbowX+(px-elbowX)*t),v=round(elbowY+(py-elbowY)*t);
         line('a',l-5,v,l+5,v-1,1);line('f',l-4,v-1,l+3,v-2);
         dot(l-2,v,'5');dot(l+2,v,'5');
       }
       if(right){
         let angle=.83+.2*swing-2.79*lift;
         if(thrust)angle+=(rear?-.84:side?0:front?1.26:.51)*thrust-.83*thrust;
         if(rear&&!a)angle=.58;
         axe(px,py,s>0?angle:PI-angle,19);
         stamp(px,py,fist,q);
       }else{
         stamp(px,py,glove,q);
         if(guard&&prep>.35)for(let j=0;j<4;j++){
           const t=j*PI/2+prep*3,r=13-5*prep;
           line('X',px+cos(t)*r,py+sin(t)*r,px+cos(t+.35)*r,py+sin(t+.35)*r);
         }
       }
     }
     if(!orc)stamp(px,py,gauntlet,q);
     stamp(bx,by,orc?pad:prism,q);
   }
   leg(s);leg(-s);
   const over=!front&&!rear&&a&&((!special&&s===sword)||(special&&s!==sword))&&hit>.2;
   if(!front&&!over)arm(s);
   if(rear&&!front)arm(-s);
   limb(x,y-3,80,y+(orc?10:7),orc?12:10,orc?'123':'uvw');
   const mid=x+f*3;
   if(orc){
     for(const q of [-1,1]){
       limb(x+q*3,y-6,x+q*10,y-2,6,'jkl');
       chain('1',x+q*12,y-8,mid+q*5,y+1,mid+q*3,y+7);
       for(let j=0;j<5;j++)dot(x+q*(11-j),y-6+2*j,'6');
     }
     for(let j=-2;j<=2;j++){
       const u=80+4*j;
       fill('1',u-3,y+9,u+3,y+9,u+2,y+16-abs(j),u,y+20-abs(j),u-2,y+17);
       chain('4',u-2,y+12,u,y+16-abs(j),u+2,y+11);
     }
     for(const q of [-1,1])for(let j=0;j<4;j++){
       line('4',mid+q*(6+j),y+3-j*3,mid+q*(7+j),y+2-j*3);
       dot(mid+q*(6+j),y+2-j*3,'6');
     }
     line('1',70,y+10,90,y+10,2);line('5',70,y+9,90,y+9);
     if(!rear){stamp(mid,y+1,gem);stamp(mid,y+11,skull)}
     else for(let j=0;j<3;j++)chain('5',x-7,y-5+4*j,x,y-1+4*j,x+7,y-5+4*j);
   }else{
     for(const q of [-1,1])stamp(x+q*6,y-2,prism,q);
     stamp(mid,y+10,['   ###########','  #56654545665#',' #5wyxw434wxyw5#','#4vwxtz767ztxwu4#','#5vxzytyxyytzxv5#',' #5yzyxwwxyzy54#','  #4xuvwxyxuv4#','   #54wyyxw45#','    #45xxv54#','     #4vw54#','      #44#','       ##']);
     for(const q of [-1,1])for(let j=0;j<3;j++){
       const u=x+q*10,v=y+j*3;
       chain('5',u,v,u-q*3,v+2,u-q*6,v+1);
       line('y',u,v-1,u-q*3,v);
     }
     if(!rear)stamp(mid,y+1,gem);
     if(special)for(const q of [-1,1]){
       const l=mid+q*(5+9*hit);
       line('t',l,y-3,l,y+2);line('X',l-2,y,l+2,y);
     }
   }
   if(!rear||front)arm(-s);
   if(over)arm(s);
   if(front&&!rear)arm(s);
   if(orc){
     const tip=hx-s*(4+round(2*wave));
     line('#',hx,eyes-8,tip,eyes-14,3);
     stamp(tip,eyes-14,['     ######','   ##23211#',' ##1232111##','#1221111221#','#12##1211##',' ##  #11#','     ###'],s);
     line('5',hx-2,eyes-10,hx+1,eyes-11,1);
     stamp(hx,eyes,rear?back:front?face:side?profile:cheek,s);
   }else{
     if(!rear)stamp(hx,eyes+2,helm,s);
     else stamp(hx,eyes+2,prism,s);
   }
   if(rear&&front)arm(s);
 }


 const muzzle=[
 '   ##          ##',
 '   #VU##     ##V#',
 '    #TSU####UVT#',
 '    #RSUTTTTTSR#',
 '  ###RTVUTTUVTS###',
 '  #SURTSUTTUTSRTU#',
 '   #STURTSSRTUTR#',
 '    #RSTPSSPTSR#',
 '    #TP$!TT!$PT#',
 '     #RPSTTSRP#',
 '     #STRSSRTS#',
 '      #RTPPTR#',
 '      #7RSSR7#',
 '       #PPPP#'];
 const snout=[
 '   ##    ##',
 '   #V##  #U##',
 '    #VU##RSTU##',
 '    #STUVUTUSTT#',
 '  ###RSSUVUTSSUT##',
 '  #TUTTURSUUTSSRT#',
 '   #RSVUTRPUUTSRR#',
 '  ##TSRRTRP!$PTTUR##',
 '   #SRTSSTRPPRRSSUTT#',
 '    #RSRSSTTUTRSSRPR#',
 '    #QRSTRRSRTTSRRR#',
 '     #RSP#7PP#7P77#',
 '      ##  #   #  #'];
 function wyvern(row,k,d){
   const s=[1,1,1,-1,-1,-1,1,1][d],f=[1,.76,0,-.76,-1,-.76,0,.76][d],rear=d>=5,front=d===2||d===6,turn=abs(f);
   const w=k*PI/8,step=row===1?sin(w):0;
   const prep=row>=4?[0,.12,.34,.56,.76,.94,1,.66][k]||0:0;
   const hit=row>=4?[.32,1,.98,.81,.64,.39,.17,.04][k-7]||0:0;
   const sting=row===6?hit:0,bite=row===4?hit:0;
   const air=row===6?prep:0,open=prep+(row===5?hit:0);
   const x=80+round(f*(hit*6-prep*3)),y=103+round(cos(w)*1.6+hit*5-prep*5-air*7+(row===2?sin(w/2)*5:0));
   function wing(q){
     const near=q===-s;
     const edge=front?q:q===s?s:-s;
     const beat=sin(w+(near?.3:0))*(row===1?.72:.32)+1.2*prep-hit;
     const ax=x+q*8,ay=y-9;
     const wx=round(x+edge*((near||front?24:16)-beat*4)-f*6);
     const wy=round(y-(near||front?43:45)-beat*6);
     const extent=(front?1:near?1:turn===1?.54:.87);
     let last=[ax,ay+6];
     for(let j=0;j<5;j++){
       const tx=round(x+edge*(18+9*j)*extent-f*7-edge*beat*3);
       const ty=round(y+8-j*10-(j+2)*beat*1.65);
       const a=round((tx+wx)*.5+edge*5),b=round((wy+ty)*.5-7);
       const mid=round((tx+last[0])/2),h=round((ty+last[1])/2-8);
       fill('P',wx,wy,...last,mid,h,tx,ty,a,b);
       fill(near?'R':'Q',wx,wy,last[0]+edge,last[1]-4,mid,h-1,tx-edge,ty-4,a-edge,b);
       fill(near?'S':'R',wx,wy,mid,h-4,a-edge,b+3);
       chain('P',...last,mid,h,tx,ty,a,b,wx,wy);
       chain('T',wx,wy+1,a-edge,b+1,tx-edge,ty-3);
       chain('U',wx,wy+1,a-edge,b+1);
       line('R',a,b,tx,ty-2);
       last=[tx,ty];
     }
     limb(ax,ay,wx,wy,4,'RST');
     for(let j=1;j<=4;j++){
       const u=round(ax+(wx-ax)*j/5),v=round(ay+(wy-ay)*j/5);
       chain('Q',u-3,v,u,v+2,u+3,v);
       chain('U',u-2,v-1,u,v+1,u+2,v-1);
       line('S',u,v-2,u+q*4,v-6);
     }
     line('P',wx,wy,wx-edge*7,wy-6,1);
     line('V',wx-edge,wy,wx-edge*7,wy-6);
     stamp(wx,wy,['   ##',' ##76#','#VUR6#','#TURS#',' #RT#','  ##'],q);
   }
   function tail(){
     let u=x,v=y+5;
     const tx=x-s*(21+7*sin(w-.5))*(1-sting)+f*46*sting;
     const ty=y+11-6*prep+sting*(rear?-29:front?20:4);
     for(let j=1;j<=17;j++){
       const t=j/17;
       const xx=round(x+(tx-x)*t-s*(29+5*turn)*sin(t*PI));
       const yy=round(y+5+(ty-y-5)*t+sin(t*PI)*(14+5*sin(w-.5)-prep*27));
       const r=round(6-4*t);
       line('P',u,v,xx,yy,r);
       line('R',u,v,xx,yy,r-1);
       line('T',u,v-r+2,xx,yy-r+2);
       if(j%3===0)line('S',xx-1,yy,xx+1,yy+1);
       if(j%2===0){line('P',xx-1,yy-r,xx-2,yy-r-2);line('U',xx,yy-r+1,xx-1,yy-r-2)}
       if(j===17){
         const vx=xx+s*10,vy=yy-6+round(8*sting);
         fill('P',xx,yy-5,vx,vy,xx,yy+5,xx-s*3,yy);
         fill('U',xx,yy-3,vx-s*2,vy,xx,yy+2);
         line('V',xx,yy-3,vx-s*2,vy);
       }
       u=xx;v=yy;
     }
   }
   function claw(q){
     const hip=x+q*8,foot=round(x+q*11+q*step*8*turn);
     const fy=round(129+q*(front?step*4:-s*3)-air*11-(row===1?max(0,q*cos(w))*5:0));
     const knee=round(hip+q*3+f*6),ky=round(y+11-3*step*q);
     limb(hip,y+4,knee,ky,8,'QRS');limb(knee,ky,foot,fy,5,'QRS');
     stamp(knee,ky,['  #####',' #STUTS#','#TUVUTRS#','#STTSTSQ#','#RSTRSQS#',' #RQRSS#','  #PQQ#'],q);
     stamp(foot,fy,['    ######','  ##STUTSR#',' #RSSSTSSTR#','#QRUURSUURUR#','#P76P76P76R7#',' #7##7##7###'],s);
   }
   if(sting<.2)tail();
   wing(s);
   claw(s);
   limb(x,y+7,x+f*5,y-7,14,'QRS');
   if(!rear)for(let j=0;j<6;j++){
     const n=round(x+f*(6+j)),m=y+9-4*j;
     fill('R',n-6,m-4,n+7,m-4,n+6,m,n,m+3,n-6,m);
     chain('5',n-5,m-2,n,m+1,n+5,m-2);
     chain('7',n-3,m-2,n,m,n+3,m-2);
   }
   claw(-s);
   const neckX=round(x+f*(12+5*bite-5*prep)),neckY=y-(front?13:19)+round(9*hit-4*prep);
   const headX=round(x+f*(22+13*bite-4*prep)),headY=round(y-(front?12:turn===1?24:18)+(rear?-9:7)*hit-8*prep);
   function neck(){
     limb(x+f*5,y-7,neckX,neckY,9,'QRS');limb(neckX,neckY,headX,headY,7,'RST');
     for(let j=0;j<4;j++){
       const a=neckX-s*(3+j*2),b=neckY+j*4;
       fill('P',a,b,a-s*8,b-8,a-s*3,b+3);line('U',a-1,b,a-s*7,b-7);
     }
     if(rear){
       stamp(headX,headY,['##           ##','#VU##     ##UV#',' #RUU#####UUR#','  #RSTUVUUTR#','  #TRSSUTSRT#','   #RSSRSSR#','   #QRSURRQ#','    #RRTRR#','     #PSP#']);
     }else{
       const jaw=round(headY+6+open*5);
       line('P',headX,jaw,headX+s*(front?3:8),jaw,2);
       line('S',headX,jaw+1,headX+s*(front?3:8),jaw+1);
       if(open>.4)line('!',headX,jaw-1,headX+s*5,jaw-1);
       stamp(headX,headY,front?muzzle:snout,s);
     }
   }
   if(rear)neck();
   wing(-s);
   if(!rear){
     neck();
     const cx=round(x+f*7);
     for(let j=0;j<4;j++){
       const v=y+1+j*3,r=6-j;
       fill('R',cx-r-1,v-1,cx+r+1,v-1,cx,v+4);
       chain('5',cx-r,v,cx,v+3,cx+r,v);
       chain('7',cx-r+1,v-1,cx,v+1,cx+r-1,v-1);
     }
     for(const q of [-1,1]){
       const u=headX+q*4,v=headY-4;
       fill('P',u-3,v,u+q*8,v-12,u+4,v);
       line('T',u,v-1,u+q*7,v-11,1);
       line('V',u-1,v-1,u+q*7,v-11);
     }
     stamp(headX,headY,front?muzzle:snout,s);
   }
   if(sting>=.2)tail();
 }
 return function render(i,row,k,d){
   pixels=new Uint32Array(160*160);
   if(i===1)wyvern(row,k,d);else soldier(i===0,row,k,d);
   return pixels;
 };
};
