// Pivôs nos pés. Cada desenho usa a paleta do ataque e uma silhueta própria.
(()=>{
'use strict';
const {cos,sin,round,PI}=Math;
const ink={
 ember:['#5e1a30','#cf3820','#ff8e21','#ffea7a','#fffce0'],
 shard:['#242f62','#397eac','#66d9ef','#c3f6ff','#ffffff'],
 skull:['#30213f','#5b3877','#a8db51','#d3f28a','#fffbc4'],
 briar:['#251e38','#774037','#6f963f','#b5d444','#f3ffb0'],
 barb:['#3b1727','#99303d','#ea5563','#ff9b68','#fff4c6'],
 steel:['#1c1b35','#52425c','#8396ad','#dfedec','#fff8db'],
 steam:['#3c2531','#96473a','#e59248','#ffcf64','#ffffdc'],
 rift:['#211430','#502358','#ae4ca8','#f29ccd','#fff1dc'],
 spirit:['#251d49','#4c4d99','#868ae4','#9ce6fb','#effeff'],
 claw:['#391e29','#7c4434','#cb8652','#f7d199','#ffefd2']
};
const art={
 ember:['     3','    32','   43  2','  243  3','2 344 33','33454332','2345432','1234321',' 12221'],
 shard:['    5','   543','   543','  54432','  54332',' 4543321',' 4433221',' 432221','  3211','   1'],
 skull:['  33333',' 4544443','344444443','341141143','231141132',' 3331333','  43434','  21212'],
 briar:['      44','   3 43','  43 32','   333  3',' 4 32 43',' 343232','  3221','  21  3','  2322',' 21'],
 barb:['    5','   54','  5443',' 544432','43243221','  342','  332','  321','   1'],
 steel:['   55','  5443','  5432','  5432','  5432','  5421','4 432 4','3444443','   2','   3'],
 steam:['   4  5','    43','   22','  3433',' 212221','24333321','34254221','13333321',' 222221','  1111'],
 rift:['  2    2',' 32    32','  332233',' 33455433','2434114342',' 33455433','  332233',' 2  33  2','    2'],
 spirit:['   444','  45443',' 4544433',' 4114113',' 4114113','  43432','  3132',' 32 21',' 2  1'],
 claw:['4        4','34  54  43',' 43 43  32',' 43 43 42',' 32 42 32','  2 32 2','  1 21 1']
};
const school={M11:'skull',M13:'spirit',M20:'rift',N1:'rift',C06:'claw',C15:'steam',M10:'spirit',D13:'briar',C20:'steel',M05:'ember',M01:'ember',M03:'shard',M08:'shard',N3:'skull',S08:'briar',O03:'steam',C05:'claw',C10:'steel',L2:'rift',D03:'steel',D06:'barb'};
const rules=[
 [/burn|pyro|flame|fire|ember|ash|cinder|spark|meteorLunge/i,'ember'],[/cold|frost|chill|ice|glacier|crystal/i,'shard'],
 [/root|bramble|thorn|vine|wood/i,'briar'],[/rot|corros|toxi|acid|poison|plague|fung|spore|undead|lich|bone|leech|venom/i,'skull'],
 [/ghost|echo|mirror|whisper|hymn|starfall|wail|spect|spirit|lightning/i,'spirit'],[/shade|phase|witch|shadow|void|rift|dimens|gate|doom|dark|veil|abyss|herald|tentacle|lurker/i,'rift'],
 [/artificer|construct|steam|golem|bomb|warbeast|tinker|trap|duergar|explos|gnome/i,'steam'],[/arrow|archer|crossbow|bleed|sting|fang|blood|ranged/i,'barb'],
 [/bite|pounce|claw|beast|beetle|spider|wyvern|dragon|wyrm|wolf|rat|mite|bat|leap|jaw|brood/i,'claw']
];
const cache=new Map();
function style(id='',element='',creature=''){
 const key=id+'|'+element+'|'+creature;
 if(cache.has(key))return cache.get(key);
 let motif=id.startsWith('school_')?school[id.slice(7)]:({aid_heal:'briar',aid_rally:'ember',aid_guard:'shard',aid_raise:'rift'})[id];
 for(const word of [id,element,creature])if(!motif)motif=rules.find(([rx])=>rx.test(word))?.[1];
 motif=motif||'steel';
 let seed=0;
 for(let i=0;i<key.length;i++)seed=(seed*31+key.charCodeAt(i))>>>0;
 const attack=globalThis.AventuraDados?.enemyActions?.[id];
 const pose=/atk_(\w+)/.exec(attack?.name||'')?.[1];
 const result={id,motif,colors:ink[motif],seed,pose};
 cache.set(key,result);return result;
}
function tile(g,c,x,y,w=2,h=w){
 g.fillStyle=c;g.fillRect(round(x),round(y),w,h);
}
function glyph(g,s,x,y,k=1,a=0,flip=false){
 const rows=art[s.motif],c=s.colors,u=cos(a),v=sin(a),dir=flip?-1:1;
 for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
   const index=+rows[j][i];
   if(!index)continue;
   const h=(i-4)*k*dir,d=(j-4)*k;
   tile(g,c[index-1],x+h*u-d*v,y+h*v+d*u,k);
 }
}
// A ponta permanece no limite de colisão. As escamas apontam para o avanço.
function trail(g,x,y,tx,ty,p,width,hot,palette=ink.claw,active=false){
 const dx=tx-x,dy=ty-y,length=Math.hypot(dx,dy)||1,u=dx/length,v=dy/length;
 const count=Math.max(3,Math.ceil(length/15)),t=active?1:p;
 for(let j=0;j<=count;j++){
   const d=j/count,bright=hot||Math.abs(t-d)<.15;
   for(const sign of [-1,1]){
     const w=width*sign;
     const cx=x+dx*d-v*w,cy=y+dy*d+u*w;
     tile(g,palette[0],cx-1,cy-1,3);
     tile(g,hot?'#fff4bd':palette[3],cx,cy,2);
     if(j&&bright){
       for(let k=1;k<=3;k++)tile(g,palette[2],cx-u*k*1.6+v*k*sign,cy-v*k*1.6-u*k*sign,2);
     }
   }
 }
}
function boundary(g,x,y,rx,ry,p,tint,hot=false){
 for(let i=0;i<12;i++){
   const a=PI*i/6,u=cos(a),v=sin(a),cnt=i%3?2:4;
   for(let j=0;j<cnt;j++){
     const inset=j*(1.2+p);
     tile(g,j===0&&hot?'#fff4bd':j===0?tint:'#50263c',x+(rx-inset)*u,y+(ry-inset)*v,2);
   }
 }
}
function wind(g,s,x,y,p,hot){
 const c=s.colors,q=Math.floor(p*10);
 g.save();g.globalAlpha*=hot?1.35:1.55;
 const lift=10+p*13+sin(q*.85)*1.5;
 // Duas marcas convergem no símbolo. Mantêm livre o centro do aviso e não sugerem outra área de dano.
 if(s.id.endsWith('_special')){
   const gap=round(17-7*p),cy=round(y-lift);
   for(const side of [-1,1])for(let i=-3;i<=3;i++){
     const u=x+side*(gap+Math.abs(i)*2);
     tile(g,c[0],u-1,cy+2*i-1,5,4);
     tile(g,hot?c[4]:c[3],u,cy+2*i,3,2);
   }
 }
 glyph(g,s,x,y-lift,hot?2:1,0,s.seed%2);
 for(let i=0;i<5;i++){
   const a=s.seed+i*2.4+q*.26,d=19-9*p+i;
   tile(g,c[i%3+2],x+cos(a)*d,y-lift+sin(a)*d*.72,2,3);
 }
 g.restore();
}
// Silhuetas pequenas continuam legíveis sobre o aliado mesmo quando o conjurador se afasta.
const tokens={
 aid_heal:['  x  ','  x  ','xxxxx','  x  ','  x  '],
 aid_guard:['xxxxx','x   x','x x x',' xxx ','  x  '],
 aid_raise:[' xxx ','xxxxx','x x x',' xxx ',' x x '],
 aid_rally:['  x  ',' xxx ','xx xx','  x  ',' xxx ','xx xx']
};
function aid(g,id,x,y,p){
 const icon=tokens[id];if(!icon)return;
 const c=style(id).colors;
 const h=round(y-32-5*sin(p*PI)),u=round(x)-5;
 for(const dy of [2,0])icon.forEach((row,j)=>{
   for(let i=0;i<row.length;i++)if(row[i]==='x')tile(g,dy?c[0]:c[j<2?4:3],u+i*2,h+j*2+dy,2);
 });
}
function release(g,ev,age,W,H){
 const {art:id,form,creature,element}=ev;
 const s=style(id,element,creature),c=s.colors,p=age/490;
 if(p<0||p>=1)return;
 const x=ev.x*W,y=ev.y*H,tx=ev.tx*W,ty=ev.ty*H,a=Math.atan2(ty-y,tx-x);
 const bow=form===1||form===2,buff=form===4||form===10;
 const k=Math.floor(p*14),grow=1-(1-p)**4;
 g.save();g.globalAlpha*=Math.min(1,2*(1-p));
 if(tokens[id]){
   for(let j=0;j<4;j++){
     const q=Math.min(1,p*1.65-j*.125);
     if(q>=0)glyph(g,s,x+(tx-x)*q,y+(ty-y)*q-9-18*sin(PI*q),1);
   }
   aid(g,id,tx,ty,p);
 }else if(id==='school_C05'){
   const r=ev.radiusPx||48;
   for(let j=0;j<3;j++){
     for(let i=0;i<18;i++){
       const b=(j/3+p)*PI*2-i*.057,d=r*(1-i*.018);
       tile(g,c[i<4?4:i<10?3:2],x+cos(b)*d,y+sin(b)*d,i<8?4:2);
     }
   }
 }else if(id==='school_C20'||id==='wardenBash'||s.pose==='slam'||s.pose==='burrow'){
   const r=ev.radiusPx||48;
   for(let i=0;i<12;i++){
     const b=i*2.4,d=r*(.4+.6*(i%4)/3)*grow,h=(1+i%4)*5*sin(PI*Math.sqrt(p));
     const cx=x+cos(b)*d,cy=y+sin(b)*d;
     tile(g,'#4a2833',cx-4,cy-h,9,4+round(h));
     tile(g,'#bf6d44',cx-3,cy-h-2,7,4);
     tile(g,'#ffce75',cx-2,cy-h-3,4,2);
   }
 }else if(bow){
   // A viagem usa a posição do projétil do jogo.
   for(let j=0;j<6;j++){
     const b=a+(j-2.5)*.34,d=4+grow*(7+j%2*6);
     tile(g,c[4-j%3],x+d*cos(b),y-10+d*sin(b),3-k%2);
   }
 }else if(ev.sweepPx||form===0&&!ev.radiusPx&&!ev.conePx||form===8){
   const r=ev.sweepPx||Math.min(54,Math.hypot(tx-x,ty-y)),side=ev.returnSwing?-1:1;
   const teeth=s.motif==='claw'||s.motif==='barb'||id==='school_L2'||s.pose==='claw'||s.pose==='bite';
   for(let j=0;j<(teeth?3:1);j++)for(let i=0;i<24;i++){
     const u=i/23,b=a+side*(grow*2.5-1.4*u-1.2),d=(r-6*j)*(.83+.17*sin(u*PI));
     tile(g,c[i<5?4:i<16?3:2],x+cos(b)*d,y+sin(b)*d-7,2+round(3*sin(u*PI)*(1-p)));
   }
   if(id==='school_C10'){
     const cx=x+cos(a)*r*.78,cy=y-9+sin(a)*r*.78-12*(1-grow);
     tile(g,c[0],cx-2,cy,5,16);tile(g,c[2],cx,cy,2,16);
     tile(g,c[0],cx-10,cy-5,21,12);tile(g,c[2],cx-9,cy-4,19,9);tile(g,c[4],cx-8,cy-3,17,2);
   }else if(!teeth)glyph(g,s,x+cos(a)*r*.78,y-10+sin(a)*r*.78,2,a+PI/2);
 }else if(ev.chargeWidth||ev.beamWidth||ev.conePx||ev.lanes){
   for(const line of ev.lanes||[ev]){
     const ox=line.x*W,oy=line.y*H,dx=line.tx*W-ox,dy=line.ty*H-oy,b=Math.atan2(dy,dx),r=ev.conePx||Math.hypot(dx,dy);
     const steps=Math.max(3,Math.min(22,Math.floor(r/13)));
     for(let j=0;j<steps;j++){
       const z=(j+.5)/steps,width=ev.conePx?8+r*z*.32:ev.chargeWidth||ev.beamWidth||8;
       const offset=sin(j*2.3+k*.55)*width*.73;
       const cx=ox+cos(b)*r*z-sin(b)*offset,cy=oy+sin(b)*r*z+cos(b)*offset;
       if(s.motif==='ember'&&globalThis.BrasasVaalara&&j%3===0)BrasasVaalara.sprite(g,cx,cy,p,Math.min(22,width));
       else if(j%3===0||s.motif==='shard'||s.motif==='briar')
         glyph(g,s,cx,cy-4,j%3===0?2:1,b+PI/2,j%2);
       else for(let i=0;i<4;i++)tile(g,c[4-i],cx-i*cos(b)*2,cy-4-i*sin(b)*2+sin(k+j)*2,3);

     }
   }
 }else{
   for(const point of ev.areas||[{x:buff?ev.x:ev.tx,y:buff?ev.y:ev.ty,radiusPx:ev.radiusPx}]){
     const cx=point.x*W,cy=point.y*H,r=point.radiusPx||26;
     if(s.motif==='ember'&&globalThis.BrasasVaalara){
       if(id.endsWith('_special')){
         // Desloca o brilho para as laterais após o impacto. O alvo continua visível entre as chamas.
         g.save();g.globalAlpha*=Math.max(.16,.88-p*3);
         BrasasVaalara.sprite(g,cx,cy,p,r);g.restore();
         for(const side of [-1,1]){
           const u=cx+side*r*(.38+.35*grow);
           glyph(g,s,u,cy-5-8*p,1,0,side<0);
           for(let i=0;i<4;i++)tile(g,c[2+i%3],u+side*sin(k*.4+i)*4,cy-6-((i*7+k*2)%23),2,3);
         }
       }else BrasasVaalara.sprite(g,cx,cy,p,r);
     }
     else{
       if(id==='school_M11'){
         for(let j=0;j<18;j++){
           const a=j*2.4,d=r*grow*.8*(j+1)/18;
           const x=cx+cos(a)*d,y=cy+sin(a)*d;
           tile(g,c[0],x-5,y,13,6);tile(g,c[j%2+1],x-4,y,11,4);
           tile(g,c[3],x,y-((k+j*3)%9),3);
         }
         continue;
       }
       if(id==='school_M20'){
         for(let j=0;j<24;j++){
           const a=j*2.4+6*p,d=r*(1-p)*(.3+.7*j/24);
           glyph(g,s,cx+cos(a)*d,cy+sin(a)*d-p*13,1,a);
         }
         continue;
       }
       if(id==='school_O03'){
         for(let i=0;i<20;i++){
           const b=i*2.4,d=r*grow*(.6+(i%4)*.12),u=cx+cos(b)*d,v=cy+sin(b)*d;
           tile(g,c[1+i%4],u,v,2+i%3);
           tile(g,c[1],u+cos(b)*4,v+sin(b)*4,2);
         }
         glyph(g,s,cx,cy-8,2,k*.2);
         continue;
       }
       if(s.motif==='briar'){
         for(let j=0;j<7;j++){
           const b=j*2.4,u=cx+cos(b)*r*.67,v=cy+sin(b)*r*.65;
           const h=sin(PI*Math.sqrt(p))*(16+j%3*6);
           for(let i=0;i<h;i++){
             const pos=u+sin(i*.28+j)*2;
             tile(g,c[0],pos-1,v-i,4,2);tile(g,c[1+i%2],pos,v-i,2);
           }
           glyph(g,s,u+sin(h*.28+j)*2,v-h,1,0,j%2);
         }
         continue;
       }
       if(s.motif==='skull'||s.motif==='spirit'||s.motif==='rift'){
         glyph(g,s,cx,cy-9-grow*11,2);
         for(let j=0;j<16;j++){
           const a=j*2.4+s.seed%13,d=r*(.32+.58*j/16)*grow;
           const u=cx+cos(a)*d,v=cy+sin(a)*d-((k+j)%10);
           tile(g,c[0],u-1,v,5,4);tile(g,c[2+j%3],u,v-1,3);
         }
         continue;
       }
       const aimed=s.motif==='shard'||s.motif==='briar';
       const count=buff?4:5+s.seed%4;
       for(let j=0;j<count;j++){
         const theta=j*2.4+s.seed%13+(buff?p*2:0),d=r*(.32+.58*j/count)*(aimed?1:grow);
         const h=buff?grow*21:sin(PI*p)*(aimed?14:7);
         glyph(g,s,cx+cos(theta)*d,cy+sin(theta)*d-h,1,aimed?cos(theta)*.6:0,j%2);
       }
       glyph(g,s,cx,cy-8-grow*(buff?23:4),p<.6?2:1,0,k%6<3);
     }
   }
 }
 g.restore();
}
function shot(g,q,x,y,clock){
 const s=style(q.art,q.element,q.creature),c=s.colors,a=Math.atan2(q.dy,q.dx);
 const k=Math.floor(clock*18);
 for(let i=1;i<=7;i++){
   const d=i*2.6,side=sin(k*.7+i*3.5)*i*.48;
   tile(g,c[4-i%4],x-cos(a)*d-sin(a)*side,y-sin(a)*d+cos(a)*side,i<4?3:2);
 }
 glyph(g,s,x,y,1,a+PI/2);
}
const api={aid,style,glyph,trail,boundary,wind,release,shot};
globalThis.PoderesMonstros=api;
if(typeof module!=='undefined')module.exports=api;
})();
