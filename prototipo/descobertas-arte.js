// Mina (evidencia/biomas/mina-entrada-celular.webp). Herói 42 px, base em (0,0).
// Arestas do chão em 2:1, tampo iluminado, face direita em sombra.
(()=>{
'use strict';
const ink='#201d29',stone='#514957',gray='#807783',light='#bfb09e',wood='#77422e',oak='#bf7842',gold='#ffca62',white='#fff6c3';
const colors={Kaand:'#ff7148',Selen:'#78bbff',Kanthor:'#b6deef',Senya:'#ff9148',Thandra:'#b2ec6a',Thoren:'#ffa143',Alihana:'#d6ffff',Nyx:'#cc9cff',Telisandra:'#efbe77',Finan:gold,Merithus:'#ff8068',Anya:'#84fff2'};
const still=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
const {round,sin,cos}=Math;
function seal(c,img,god,x,y,size){
  const sprite=god!=='Selen'&&god!=='Telisandra'&&img('arte/selo-'+god.toLowerCase()+'.svg');
  if(sprite){c.drawImage(sprite,x-size/2,y-size/2,size,size);return;}
  const rows=god==='Selen'?['  *   ',' **   ',' **  *',' **   ',' *** *','  *** ']:['*   *','* * *',' *** ','  *  ',' *** ','*   *'];
  const px=Math.max(1,Math.floor(size/7));
  c.fillStyle=colors[god];
  rows.forEach((r,j)=>[...r].forEach((k,i)=>{if(k==='*')c.fillRect(x+(i-2)*px,y+(j-3)*px,px,px);}));
}
function draw(c,p,x,y,time,clock,img){
  const t=still?.matches?0:Math.floor(time*10)/10+p.x*7,used=!!p.used;
  const god=p.type==='lake'?'Anya':p.god,glint=used?gray:colors[god]||gold;
  c.save();c.translate(round(x),round(y));c.imageSmoothingEnabled=false;
  function box(color,u,v,w=1,h=1){c.fillStyle=color;c.fillRect(round(u),round(v),w,h);}
  function line(color,u,v,a,b,w=1){
    const n=Math.ceil(Math.max(Math.abs(a-u),Math.abs(b-v)))||1;
    for(let i=0;i<=n;i++)box(color,u+(a-u)*i/n,v+(b-v)*i/n,w,w);
  }
  // Faixas inteiras mantêm os degraus dos contornos ao mudar o zoom.
  function poly(color,...pts){
    let top=Infinity,end=-Infinity;
    for(let i=1;i<pts.length;i+=2){top=Math.min(top,pts[i]);end=Math.max(end,pts[i]);}
    for(let j=Math.ceil(top);j<end;j++){
      let l=Infinity,r=-Infinity;
      for(let i=0,k=pts.length-2;i<pts.length;k=i,i+=2){
        if((pts[i+1]>j)===(pts[k+1]>j))continue;
        const a=pts[i]+(j-pts[i+1])*(pts[k]-pts[i])/(pts[k+1]-pts[i+1]);
        l=Math.min(l,a);r=Math.max(r,a);
      }
      if(r>=l)box(color,l,j,round(r)-round(l)+1);
    }
  }
  function slab(u,v,w,h,face=gray,top=light,side=stone){
    const d=Math.ceil(w*.47),a=v-h;
    poly(ink,u-w-1,a,u,a-d-1,u+w+1,a,u+w+1,v+1,u,v+d+2,u-w-1,v+1);
    poly(face,u-w,a,u,a+d,u,v+d+1,u-w,v+1);
    poly(side,u,a+d,u+w,a,u+w,v+1,u,v+d+1);
    poly(top,u-w,a,u,a-d,u+w,a,u,a+d+1);
  }
  function spark(color,u,v,n=8){
    if(used&&!p.pulses)return;
    for(let i=0;i<n;i++){
      const h=(i*.618+t*.69)%1,a=u+sin(i*8+h*2)*13,b=v-h*20;
      box(color,a,b,h>.77?1:2,2);
      if(h>.49&&h<.62)box(white,a-1,b,4);
    }
  }
  function shard(u,v,h,w,a,color,shine){
    const b=u+a;
    poly(ink,u-w-1,v-2,b-w,v-h+4,b,v-h-2,b+w+1,v-h+3,u+w+1,v,u,v+2);
    poly(color,u-w,v-1,b-w+1,v-h+4,b,v-h,b+w,v-h+3,u+w,v,u,v+1);
    poly('#231d436e',b,v-h+5,b+w,v-h+3,u+w,v,u,v+1);
    line(shine,b-w+1,v-h+4,b,v-h);line(shine,b-w+1,v-h+4,u-w+1,v-3);
  }
  function flame(u,v){
    if(used&&!p.pulses&&p.type!=='unstable')return;
    const f=round(3*sin(t*12+u));
    poly('#b53128',u-5,v,u-4,v-10,u+f,v-17,u+5,v-6,u+4,v);
    poly('#ff872f',u-4,v,u+f,v-13,u+4,v);
    poly(white,u-2,v,u,v-7+f,u+2,v+1);
  }
  function chest(u,v,w){
    slab(u,v,w,10,oak,gold,wood);
    line(ink,u-w,v-6,u,v-6+w*.47,2);line(ink,u,v-6+w*.47,u+w,v-6,2);
    box(ink,u-w/2-2,v-5,5,6);box(gold,u-w/2-1,v-4,3,3);
    if(used)poly(ink,u-w+1,v-10,u,v-14,u+w-1,v-10,u,v-6);
  }
  poly('#140f2099',-22,-2,-9,-8,11,-6,24,1,8,8,-9,6);
  for(let j=0;j<9;j++)box(j%2?stone:gray,sin(j*5)*21,cos(j*5)*7,2+j%3,2);
  switch(p.type){
    case 'altar':{
      const sides=[-1,1],ivory='#f3e2bd',silver='#deefff',pulse=used?0:round(sin(t*3)*2);
      slab(0,-5,21,5,gray,light,stone);
      slab(0,-9,15,4,stone,gray,ink);
      function roots(){
        for(const i of sides)for(let j=0;j<3;j++){
          const a=i*(5+5*j),b=-4-j*3;
          line(ink,0,-23,a,b,5);line(wood,0,-23,a,b,4);
          line(oak,0,-23,a,b,1);line(wood,a,b,a+i*7,b+3,3);
        }
      }
      function balance(span,top){
        line(ink,-span,top-pulse,span,top+pulse,3);
        line(gold,-span,top-pulse,span,top+pulse);
        for(const i of sides){
          const u=span*i,v=top+i*pulse;
          for(const j of sides)line(ivory,u,v,u+j*6,v+11);
          poly(wood,u-7,v+11,u+7,v+11,u+3,v+16,u-3,v+16);
          box(gold,u-7,v+11,15,2);
        }
      }
      function moon(color){
        for(let j=-13;j<=13;j++){
          const r=round(Math.sqrt(169-j*j)),w=round(7-3*(j/13)**2);
          box(ink,-r-1,-36+j,w+3,2);box(color,-r,-36+j,w+1);box(white,-r,-36+j,2);
        }
      }
      switch(god){
        case 'Merithus':
          box(ink,-6,-46,11,35);box(wood,-4,-46,7,35);box(oak,-4,-46,2,30);
          for(const i of sides){
            const v=i===1?-47:-36;
            poly(ink,-14*i,v-1,17*i,v-1,24*i,v+4,17*i,v+10,-14*i,v+10);
            poly(oak,-13*i,v,17*i,v,22*i,v+4,17*i,v+8,-13*i,v+8);
            line(wood,-11*i,v+6,16*i,v+6,2);
            for(let j=0;j<3;j++){box(wood,i*13-4,-10-j*3,9,3);box(gold,i*13-4,-10-j*3,8,1);}
          }
          balance(13,-32);break;
        case 'Kanthor':
          poly(ink,-18,-41,0,-49,18,-41,15,-22,0,-8,-15,-22);
          poly(silver,-16,-40,0,-47,16,-40,13,-23,0,-10,-13,-23);
          poly('#396087',-13,-38,0,-44,13,-38,10,-24,0,-14,-10,-24);
          poly('#203857',0,-44,13,-38,10,-24,0,-14);
          box(gold,-1,-46,3,31);balance(18,-38);break;
        case 'Kaand':
          for(const i of sides){
            line(ink,-14*i,-12,15*i,-31,6);line(ivory,-13*i,-12,15*i,-31,3);
            poly(ink,5*i,-12,15*i,-27,21*i,-46,23*i,-27,14*i,-10);
            poly(ivory,7*i,-13,16*i,-26,21*i,-43,21*i,-27,13*i,-12);
            line(light,20*i,-27,13*i,-13,2);
            flame(i*17,-7);
            for(let j=0;j<6;j++){
              const u=i*j*4,v=-20-round(j*j*.4);
              box(ink,u-2,v,6,5);box(gray,u-1,v,4,2);box(light,u-1,v+2,1,2);
            }
          }
          flame(0,-23);break;
        case 'Finan':
          for(let j=0;j<3;j++){
            const u=[-10,10,0][j],v=j===2?-26+pulse:-10;
            slab(u,v,12,13,ivory,white,oak);
            for(let k=0;k<=j;k++)box(ink,u-9+k*3,v-10+k*4,2,3);
            box(wood,u-2,v-15,4,3);box(ink,u+4,v-7,3,3);box(ink,u+8,v-12,2,3);
          }break;
        case 'Thoren':
          slab(0,-13,10,19,wood,oak,stone);roots();
          slab(0,-27,13,4);slab(0,-31,7,8);
          poly(ink,-25,-45,18,-45,18,-37,8,-32,-11,-32,-22,-40);
          box(gray,-10,-43,26,7);box(silver,-23,-45,40,2);
          line(stone,-19,-41,-10,-37,3);
          for(const i of sides)line(oak,14*i,-14,6*i,-35,2);
          spark(gold,0,-37,4);break;
        case 'Thandra':
          roots();line(wood,-2,-14,-4,-38,8);
          for(let j=0;j<9;j++){
            const u=round(sin(j*4)*19),v=round(-39+cos(j*4)*9);
            line(wood,0,-22,u,v,4);
            box('#143b30',u-8,v-4,17,10);box('#398445',u-7,v-5,15,9);
            box('#398445',u-5,v-8,11,4);box('#699d41',u-3,v-9,5,3);
            box('#96bc51',u-6,v-7,9,3);box('#9d342d',u-3,v+2+pulse,6,6);
            box('#ff8944',u-3,v+2+pulse,5,4);box(white,u-2,v+2+pulse,2,2);
          }break;
        case 'Telisandra':
          roots();
          for(const i of sides){
            line(wood,i*6,-32,i*20,-39,5);line(oak,i*18,-37,i*21,-52,3);
            line(ivory,i*13,-37,i*12,-47,2);line(ivory,i*20,-42,i*27,-48,2);
          }
          poly(ink,-14,-35,0,-42,14,-35,13,-27,5,-13,-5,-13,-13,-27);
          poly(ivory,-12,-34,0,-40,12,-34,11,-27,4,-14,-4,-14,-11,-27);
          for(const i of sides){box(ink,i*7-3,-33,6,6);box(glint,i*7-1,-30,2,2);line(ink,2*i,-22,2*i,-16,2);}
          break;
        case 'Alihana':
          for(const i of sides)shard(i*9,-11,17,4,i*6,'#6ba3ba',silver);
          moon(silver);
          for(let j=0;j<3;j++){
            const u=4+j*6,v=-32+(j===1?-10:0)+pulse;
            box(glint,u-3,v,7);box(glint,u,v-3,1,7);box(white,u-1,v-1,3,3);
          }break;
        case 'Senya':
          moon('#ed373a');
          slab(0,-11,8,4,oak,gold,wood);box(oak,-2,-26,5,15);
          poly(wood,-14,-31,14,-31,7,-20,-7,-20);
          poly(gold,-12,-30,10,-30,5,-21,-5,-21);
          box('#992037',-12,-31,24,3);box(glint,-8,-31,13,1);
          flame(8,-32);break;
        case 'Nyx':
          shard(0,-11,44,11,0,'#332345','#a47bb6');
          for(const i of sides)for(let j=0;j<3;j++){
            const a=i*(16+j*4),v=-12-j*5+i*pulse;
            poly('#503263',i*7,-47,a,-30,a+i*pulse,v,i*7,-26);
            line('#b789db',i*7,-47,a,-30);line('#8569ab',a,-30,a+i*pulse,v);
          }break;
        case 'Selen':
          for(const i of sides){
            shard(i*12,-11,19,5,6*i,'#264c86',silver);
            poly(ink,0,-42,18*i,-49,14*i,-24,0,-14);
            poly(i<0?silver:'#30669b',0,-40,16*i,-47,12*i,-25,0,-16);
            line(ink,i*4,-30,i*12,-35,4);line(glint,i*5,-30,i*11,-34);
          }break;
      }
      if(!used){
        spark(glint,0,-32,4);
        seal(c,img,god,0,-7+pulse,16);
      }
      break;
    }
    case 'lake':case 'spring':case 'oil':{
      const oil=p.type==='oil',lake=p.type==='lake';
      c.save();if(lake)c.scale(2,2);
      const edge=oil?'#261c34':'#255365',water=oil?'#161324':used?'#34607a':'#158a9c',wave=oil?'#985ead':used?'#7595ab':'#85ffed';
      poly(ink,-29,-2,-15,-12,8,-15,27,-8,32,2,14,12,-10,14,-26,8);
      poly(edge,-28,-2,-14,-11,8,-14,26,-7,31,2,13,11,-10,13,-25,7);
      poly(water,-25,-2,-11,-10,7,-11,23,-6,28,2,10,9,-9,11,-21,5);
      for(let i=0;i<12;i++)box(wave,sin(3.7*i)*17+sin(t+i)*3-3,cos(i*3.7)*8,round(4+sin(i+t*4)*3));
      for(let i=0;i<14;i++){
        const u=round(29*cos(i*.45)),v=round(13*sin(i*.45));
        if(!oil&&i%5!==1)slab(u,v,3+i%3,2+i%4);
        if(lake&&i%3===0){line('#72b471',u,v,u+3,v-8);box('#ffd9dc',u+1,v-9,4,3);}
      }
      if(lake){
        for(const [u,v] of [[-14,2],[12,-5],[9,8]]){
          box('#215956',u-6,v,13,3);
          for(let i=-2;i<=2;i++){
            const a=u+i*(used?1:3),b=v-8+Math.abs(i)*(used?1:2);
            poly(i%2?'#9cc8e1':'#ebf9ff',u-2,v,a,b,u+2,v);
            line('#ffffff',u,v-1,a,b);
          }
          box(gold,u-1,v-2,3,2);
        }
        // A gota acompanha a superfície e se desprende no instante da cura.
        const elapsed=clock-p.activated;
        if(!used)spark(wave,0,1);
        if(!used||(!still?.matches&&elapsed>=0&&elapsed<1.15)){
          const lift=used?elapsed/1.15:0;
          const bob=still?.matches?0:round(2*sin(t*2.7));
          c.globalAlpha*=1-lift*lift;
          seal(c,img,god,0,-10+bob-round(32*lift*(2-lift)),14);
        }
      }
      if(!lake&&!oil){slab(-10,-6,9,12);line(wave,-14,-15,-12,1,3);box(white,-15,sin(t*9)*6-7,3,2);}
      if(oil&&used)for(let i=-2;i<=2;i++)line(wood,i*6,5,i*6+6,-6,2);
      c.restore();break;
    }
    case 'camp':
      poly(ink,-25,-1,-10,-29,9,-34,22,-9,-3,2);
      poly(wood,-9,-28,9,-32,20,-10,0,0);line(oak,-9,-28,9,-32,2);
      poly('#bc8658',-23,-2,-10,-28,0,1);
      poly(ink,-19,-2,-10,-22,-6,1);
      line(gold,-12,-31,1,1);line(oak,-23,-2,-8,-32,2);
      line(wood,4,6,20,0,4);line(oak,5,0,19,7,3);flame(12,3);spark(gold,12,-7,4);break;
    case 'anvil':
      slab(0,-3,12,10,wood,oak,'#532e29');slab(0,-13,7,11);
      poly(ink,-20,-29,12,-29,17,-24,8,-17,-9,-17,-18,-23);
      box(gray,-10,-28,24,7);box(light,-18,-29,31,2);line(stone,-16,-25,-9,-22,3);
      line(oak,9,-32,19,-10,3);box(ink,1,-37,14,8);box(gray,2,-36,12,4);spark(gold,-3,-26,4);break;
    case 'pack':
      box(ink,-15,-22,27,24);box(wood,-14,-21,25,22);box(oak,-13,-20,20,19);
      box(ink,-17,-26,29,10);box('#897751',-16,-25,27,7);box('#d1c18c',-15,-24,25,2);
      for(const u of [-12,4]){box(wood,u,-26,3,24);box(gold,u,-14,3,3);}
      box(wood,-8,-10,11,9);box(light,-7,-9,9,3);box(gold,-4,-6,3,2);
      if(!used){line(light,11,-5,18,-27,3);box(gray,12,-28,12,4);spark(gold,1,-14,3);}break;
    case 'crystal':case 'unstable':case 'vein':{
      const ore=p.type==='vein',danger=p.type==='unstable',color=danger?'#ec3941':ore?'#ce793a':'#4e92ff';
      for(let i=0;i<7;i++)slab(round(13*cos(i*4)),round(4*sin(i*4)),7,5+i%3);
      if(!used){
        for(const i of [-1,1,0])shard(i*9,-5,ore?16:40-Math.abs(i)*14,ore?5:7,i*8,color,sin(t*6+i)>0?white:danger?gold:light);
        spark(color,0,-12);
      }break;
    }
    case 'garden':case 'spores':
      for(let i=0;i<8;i++){
        const u=round(16*sin(i*4)),v=round(i*1.5-6),a=u+round(sin(t*3+i)*2),b=v-(used?3:12+i%3*5);
        line('#40663f',u,v,a,b,3);line('#9dcf64',u,v,a-5,b+4,2);
        if(used)continue;
        if(p.type==='garden'){
          poly('#70b64d',u,v,a+8,b,a+7,b+8);box(light,a,b,2,9);
          box('#ac4753',a-5,b-2,11,4);box('#ff8464',a-3,b-5,7,4);box(white,a-2,b-4,3,2);
        }else{
          box(light,a-1,b,3,7);box('#563365',a-6,b-2,13,4);box('#ba59cb',a-4,b-6,9,5);box('#edb5ff',a-2,b-5,3,2);
        }
      }
      spark(p.type==='garden'?gold:'#cff75c',0,-17,6);break;
    case 'wall':
      for(let j=3;j>=0;j--)for(let i=-2;i<=2;i++){
        if(used&&Math.abs(i)<2&&j<3)continue;
        slab(i*11,Math.abs(i)*3-7*j-4,7,8,gray,light,stone);
      }
      if(!used){
        for(let i=0;i<5;i++)line(ink,i%2?3:-3,-35+i*7,i%2?-3:3,-28+i*7,3);
        spark(gold,0,-3,3);
      }else poly('#100f19',-15,0,-14,-21,0,-26,14,-21,15,0,0,6);
      break;
    case 'cart':
      for(const i of [-1,1])line(stone,-24,-6+i*5,24,6+i*5,3);
      slab(0,-10,20,15,wood,oak,stone);
      if(!used)for(let i=0;i<6;i++)slab(round(10*sin(i*4)),round(-25+3*cos(i*4)),5,5,stone,gray,ink);
      for(const u of [-15,-3,10]){box(ink,u-4,-6,9,9);box(gray,u-3,-5,7,6);box(ink,u-1,-4,3,3);}
      spark(gold,0,-22,3);break;
    case 'nest':case 'eggs':
      for(let j=0;j<19;j++){
        const a=round(17*cos(j*4)),b=round(7*sin(j*4));
        line(j%2?wood:oak,a,b,a+round(9*sin(j*4)),b-round(4*cos(j*4)),3);
      }
      if(!used)for(const i of [0,-1,1]){
        const a=i*8+round(sin(t*5+i)),b=i?2:-4;
        if(p.type==='eggs'){
          box(ink,a-5,b-12,10,12);box('#88bcb3',a-4,b-13,8,12);box(white,a-2,b-14,4,6);box(stone,a,b-6,2,2);
        }else{shard(a,b,13,4,i*2,stone,gray);box('#ff5834',a-2,b-6,4,2);}
      }break;
    case 'statue':
      slab(0,-4,15,8);slab(0,-13,9,20);slab(0,-31,13,7);slab(0,-39,7,11);
      for(const i of [-1,1]){box(used?ink:gold,3*i-1,-44,3,2);line(stone,10*i,-33,12*i,-18,4);}
      line(light,12,-38,12,-4,2);shard(12,-36,14,4,0,gray,white);spark(gold,0,-39,4);break;
    case 'cursed':
      chest(0,-5,18);
      if(!used){line(ink,-13,-23,8,-2,3);line(ink,13,-23,-8,-2,3);box('#fc437d',-2,-13,5,5);spark('#e756ac',0,-12);}
      break;
    case 'tomb':
      slab(-6,-4,13,24);slab(-6,-27,15,4);
      box(ink,-14,-23,3,14);box(ink,-17,-20,9,3);slab(6,1,13,4);spark('#89e5be',7,-4);break;
    case 'remains':
      for(let i=0;i<6;i++){line(light,-9+i*4,-5,-12+i*4,4,2);box(gray,-9+i*4,2,4,2);}
      line(light,-14,-3,14,1,2);
      slab(-13,-4,7,9,light,white,gray);box(ink,-18,-8,3,4);box(ink,-13,-7,3,4);
      if(!used){line(gray,4,4,19,-19,3);line(gold,8,-18,21,-10,2);spark(white,6,-4,3);}break;
  }
  const impact=clock-p.chipped;
  if(p.integrity>0&&!p.used){
    const start=p.type==='vein'?-19:-32;
    for(let j=0;j<5;j++)box(ink,j%2?1:-1,start+3*j,3,4);
  }
  if(impact>=0&&impact<.48&&!still?.matches){
    const phase=impact/.48,color=p.type==='garden'?'#9dcf64':p.type==='crystal'?'#8ae6ff':oak;
    for(let j=0;j<12;j++){
      const u=sin(j*7)*phase*(16+j*2),v=cos(j*7)*phase*9-4*phase*(1-phase)*(12+j)-6;
      const size=1+round((1-phase)*3);
      box(j%3?color:light,u,v,size,size);box(ink,u,v+size,size);
    }
  }
  const age=clock-p.activated;
  if(p.pulses>0||p.type==='unstable'&&used&&age>=0&&age<.55){
    for(let i=0;i<26;i++){
      const r=(i*17+t*25)%78,u=round(r*cos(i*2.4)),v=round(r*sin(i*2.4));
      if(p.type==='spores')spark('#c6ff68',u,v,3);
      else flame(u,v);
    }
  }
  const apparitionAge=age-(p.type==='lake'?.85:0);
  if(god&&used&&p.activated!=null&&apparitionAge>=0&&apparitionAge<2.5){
    const phase=apparitionAge/2.5,portrait=globalThis.AparicoesVaalara?.portrait(god,still?.matches ? .4 : phase);
    if(portrait){
      c.globalAlpha=Math.min(.92,phase*8,(1-phase)*4);
      c.drawImage(portrait,-56,-99-round(phase*13),112,84);
    }
  }
  c.restore();
}
function blessing(c,s,v,t,w,h,img){
  const b=s.adv.blessing;
  if(!b||!(b.until>s.adv.clock))return;
  if(still?.matches)t=0;
  c.save();c.imageSmoothingEnabled=false;c.translate(round(s.x*w),round(s.y*h));
  seal(c,img,b.god,-16,-40+round(sin(t*3)),14);
  const pixel=(x,y,width,height,color=colors[b.god])=>{
    c.fillStyle=color;c.fillRect(round(x),round(y),width,height);
  };
  for(const i of [-1,1]){
    const f=(t*1.7+(i+1)*.25)%1,u=i*10,v=-16-round(4*f);
    switch(b.god){
      case 'Merithus':
        for(let j=0;j<3;j++)pixel(i*(7+f*9+j*2)-3,-3-j*3,6-j,1,j===0?white:'#ed9d70');
        break;
      case 'Kanthor':
        pixel(i*14,-23,2,11);pixel(i*12,-14,2,4);pixel(i*14,-23+f*10,2,2,white);break;
      case 'Kaand':
        pixel(u-2,-18,5,4,'#bd3527');pixel(u-1,-21+4*f,3,6);pixel(u,-18,1,3,white);
        pixel(u+sin(t*9)*2,-20-f*7,1,2,gold);break;
      case 'Finan':
        pixel(u+i*4,-7-20*f,round(1+3*sin(f*Math.PI)),5);pixel(u+i*4,-6-20*f,1,2,white);break;
      case 'Thoren':
        pixel(u,-15,4,3,stone);pixel(u,-15,4,1,gold);pixel(u+i*7*f,-16-5*sin(f*Math.PI),2,2);break;
      case 'Thandra':{
        const a=u+i*5+4*sin(t*4),y=-38+34*f;
        pixel(a,y,4,2,'#639b47');pixel(a+i,y-1,3,2);pixel(a+2*i,y-2,2,1);break;
      }
      case 'Telisandra':
        for(let k=0;k<3;k++)pixel(u+i*k*2,v+k,1,4);
        break;
      case 'Alihana':
        pixel(i*13,-12-f*20,5,1);pixel(i*13+2,-14-f*20,1,5);break;
      case 'Senya':
        for(let k=0;k<4;k++)pixel(u+i*3*sin(t*6+k),-16-k*2,2,2,k%2?'#e03041':gold);
        break;
      case 'Nyx':
        for(let k=0;k<6;k++)pixel(u+i*3*sin(t*5+k*.6),-2-k*3,5-k%3,4,k===5?'#9574bc':'#221531ab');
        break;
      case 'Selen':
        for(let k=0;k<4;k++)pixel(i*cos(t*4-k*.25)*16,-16+i*sin(t*4-k*.25)*5,2,2,k===0?white:'#72c6ff');
        break;
    }
  }
  if(b.god==='Alihana'){
    let best=320,angle,tint;
    function sense(p,color){
      const dx=(p.x-s.x)*w,dy=(p.y-s.y)*h,d=Math.hypot(dx,dy);
      if(d<best){best=d;angle=Math.atan2(dy,dx);tint=color;}
    }
    for(const p of v.sites){
      if((p.kind==='treasure'&&!p.opened)||(p.type==='cursed'&&!p.used))sense(p,gold);
      if(p.type==='wall'&&!p.used)sense(p,colors.Alihana);
    }
    if(v.trap?.armed)sense(v.trap,'#ff6c54');
    if(best>20&&angle!=null){
      c.rotate(angle);c.translate(26+round(sin(t*4)*2),0);
      for(let i=-4;i<=4;i++){
        c.fillStyle=ink;c.fillRect(-Math.abs(i),i,5,2);
        c.fillStyle=tint;c.fillRect(1-Math.abs(i),i,3,1);
      }
    }
  }
  c.restore();
}
globalThis.DescobertasArte={draw,blessing};
})();
