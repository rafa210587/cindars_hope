// Pixel art procedural original para a galeria do protótipo.
(()=>{
 'use strict';
 const extraBeast=new Set(['enemy_frost_gnawer','enemy_hollow_stagling','enemy_stone_rat','enemy_draconic_guardian','enemy_glacier_maw','enemy_deep_angler','enemy_lake_lurker','enemy_hoardmaw','enemy_corrupt_pseudowyrm']);
 const extraCrawler=new Set(['enemy_void_tick']);
 const palettes=[['#292238','#65516b','#b88d93','#f4cb83','#6ed8cb'],['#202d38','#526b68','#a5b794','#e7d7a5','#74cee4'],['#34252d','#82485a','#d78b76','#f5d3a2','#a6ddbd'],['#292d32','#59604a','#b0a875','#e5c276','#d18b55'],['#282540','#56538a','#aaa1d1','#f0d5ae','#e98eb0'],['#292a3a','#626b88','#c3c8cd','#eed28e','#84d8df'],['#392b28','#78573d','#c99355','#f3d88b','#72c4ac']];
 const hash=s=>{let n=2166136261;for(let i=0;i<s.length;i++)n=Math.imul(n^s.charCodeAt(i),16777619);return n>>>0;};
 function Feras13(p){
  if(!p||!p.type||!p.box||!p.poly||!p.gem||!p.at)return false;
  const id=p.type,fam=extraBeast.has(id)?'beast':extraCrawler.has(id)?'crawler':p.family;
  if(id==='enemy_abyssal_hound'||!['beast','wing','soft','crawler'].includes(fam))return false;
  const seed=hash(id),pal=palettes[seed%palettes.length],ink='#171521',shade=pal[0],mid=pal[1],hi=pal[2],gold=pal[3],glow=pal[4];
  const k=p.k|0,row=p.row|0,walk=row===1,hit=row===2||row===3,act=row>=4,t=k*Math.PI/8;
  const prep=act&&k<8?k/7:0,strike=act&&k>=8?Math.cos((k-8)*Math.PI/14)**2:0;
  const bob=walk?-Math.round(Math.abs(Math.sin(t))*2):0,step=walk?Math.sin(t):0,recoil=hit?Math.sin(t)*2:0;
  const attack=String(p.attack||'').toLowerCase(),actionDef=globalThis.AventuraDados?.enemyActions?.[p.attack]||null;
  const actionName=String(actionDef?.name||'').toLowerCase(),element=String(actionDef?.element||'').toLowerCase();
  const actionKind=Number.isFinite(actionDef?.kind)?actionDef.kind:-1;
  const dir=({right:0,downRight:1,down:2,upRight:3,up:4})[p.dir]??0;
  // Track transforms ourselves so every primitive is clamped after all nested offsets.
  let ox=0,oy=0;
  const at=(x,y,fn)=>{ox+=x;oy+=y;fn();ox-=x;oy-=y;};
  const B=(c,x,y,w,h)=>{let X=Math.round(x+ox),Y=Math.round(y+oy+bob);X=Math.max(-36,Math.min(35,X));Y=Math.max(-63,Math.min(8,Y));w=Math.max(1,Math.min(36-X,Math.round(w)));h=Math.max(1,Math.min(8-Y,Math.round(h)));if(w&&h)p.box(c,X,Y,w,h);};
  const G=(c,x,y,w,h,d=2)=>{let X=Math.round(x+ox),Y=Math.round(y+oy+bob);X=Math.max(-36,Math.min(34,X));Y=Math.max(-63,Math.min(7,Y));w=Math.max(2,Math.min(36-X,Math.round(w)));h=Math.max(2,Math.min(8-Y,Math.round(h)));if(w>=2&&h>=2)p.gem(c,X,Y,w,h,d);};
  const P=(c,...a)=>{for(let i=0;i<a.length;i+=2){a[i]=Math.max(-36,Math.min(36,Math.round(a[i]+ox)));a[i+1]=Math.max(-63,Math.min(8,Math.round(a[i+1]+oy+bob)));}p.poly(c,...a);};
  const eye=(x,y,s=3,c=glow)=>{G(ink,x-2,y-2,s+3,5,1);B(c,x,y,s,2);B('#fff5d9',x,y-1,1,1);};
  const claw=(x,y)=>{P(ink,x,y,x+3,y,x+2,y+5,x+1,y+3);P('#eee0be',x+1,y+2,x+3,y+1,x+2,y+5);};
  const paw=(x,y,wide=7)=>{G(ink,x-wide/2,y-8,wide,9,2);B(mid,x-wide/2+2,y-7,wide-4,6);for(let q=0;q<3;q++)claw(x-wide/2+1+q*2,y-3);};
  const leg=(x,y,scale=1,fore=false)=>{at(x,0,()=>{P(ink,-4*scale,y,-2*scale,y-10*scale,3*scale,y-10*scale,4*scale,y-3*scale,5*scale,y-2*scale,5*scale,y, -4*scale,y);P(fore?mid:shade,-2*scale,y-2*scale,-1*scale,y-8*scale,2*scale,y-8*scale,3*scale,y-2*scale);paw(1*scale,y,7);});};
  const eyesFront=(y=-30)=>{eye(-6,y,3);eye(4,y,3);};
  const mouth=(x,y,w=8)=>{B(ink,x,y,w,4);for(let q=0;q<Math.floor(w/3);q++)P('#fff1cf',x+1+q*3,y,x+3+q*3,y,x+2+q*3,y+3);B('#a94355',x+2,y+3,w-4,1);};
  const aura=(x,y,c=glow)=>{G(c,x-3,y-3,7,7,1);B('#fff3cc',x-1,y-2,2,5);};
  const paws4=(x1=-13,x2=13,y=-10,scale=1)=>{leg(x1,y,scale,false);leg(x2,y,scale,true);};
  const snout=(x,y,w=12)=>{P(ink,x-2,y,x+w-3,y+2,x+w,y+6,x+w-5,y+9,x,y+6);P(hi,x,y+1,x+w-4,y+3,x+w-2,y+5,x+1,y+4);B(ink,x+w-3,y+2,2,2);mouth(x+w-3,y+6,7);};
  const tail=(x,y,len=13,kind='taper')=>{
   if(kind==='club'){P(ink,x,y,x-len*.55,y-3,x-len,y-8,x-len+1,y-2,x-len*.65,y+2,x,y+2);P(mid,x-1,y,x-len*.55,y-2,x-len+2,y-6,x-len+3,y-1);}
   else if(kind==='spine'){P(ink,x,y,x-len*.55,y-4,x-len,y-12,x-len+2,y-3,x-len*.6,y+2,x,y+2);for(let q=0;q<3;q++)P(gold,x-4-q*4,-18-q%2*2,x-6-q*4,-24-q%2*2,x-1-q*4,-20-q%2*2);}
   else {P(ink,x,y,x-len*.5,y-2,x-len,y-7,x-len+2,y-2,x-len*.5,y+2,x,y+2);P(mid,x-1,y,x-len*.5,y-1,x-len+3,y-5,x-len+3,y-1);}
  };
  const dragonHead=(x,y,large=false)=>{
   const sc=large?1.2:1;
   P(ink,x-4,y-10,x-5,y-19,x,y-25,x+10,y-25,x+18,y-19,x+16,y-11,x+9,y-8,x,y-9);
   P(mid,x-2,y-12,x-3,y-19,x+2,y-23,x+10,y-23,x+15,y-18,x+13,y-13,x+7,y-10,x+1,y-11);
   // Brow, nostril, hooked horns and an open jaw show a dragon rather than a long-snouted mammal.
   P(ink,x+1,y-21,x+7,y-24,x+14,y-21,x+9,y-20);P(gold,x+2,y-22,x+8,y-23,x+12,y-21,x+7,y-21);
   eye(x+7,y-19,3,'#fff0a1');
   P(ink,x+9,y-15,x+22*sc,y-13,x+25*sc,y-10,x+19*sc,y-8,x+10,y-10);
   P(hi,x+11,y-14,x+20*sc,y-12,x+22*sc,y-10,x+14,y-11);
   mouth(x+14,y-11,Math.round(8*sc));
   P(ink,x,y-23,x-5,y-33,x+3,y-28,x+6,y-23);P(hi,x-2,y-27,x-3,y-31,x+2,y-26);
   P(ink,x+9,y-24,x+16,y-34,x+14,y-23);P(hi,x+12,y-28,x+14,y-32,x+12,y-25);
  };
  const rear=dir===4,diag=dir===1||dir===3,sign=rear?-1:1;
  const drake=/dragon|draconic|wyrm|wyvern|ithryndor/.test(id),air=fam==='wing',small=fam==='soft'||fam==='crawler';
  const advance=4*strike-3*prep-recoil,breath=Math.sin(t);
  ox=dir===0?advance:diag?advance*.7:0;
  oy=(dir?sign*advance:0)+(air?breath*3:row===0?breath:hit?Math.abs(recoil)*2:0);
  function wings(){
    const flap=breath*(walk?10:4)+prep*5-strike*7;
    for(const s of [-1,1]){
      P(ink,s*5,-28,s*18,-44-flap,s*35,-51-flap,s*32,-34-flap,s*35,-23-flap,s*24,-27-flap,s*17,-18,s*8,-23);
      P(mid,s*7,-28,s*19,-42-flap,s*33,-48-flap,s*29,-35-flap,s*32,-26-flap,s*23,-30-flap,s*17,-21);
      P(hi,s*9,-30,s*20,-42-flap,s*32,-47-flap,s*20,-38-flap);
      P(shade,s*20,-39-flap,s*28,-31-flap,s*23,-32-flap,s*17,-23);
      if(/moth/.test(id))G(glow,s*25-3,-38-flap,6,8);
    }
  }
  if(dir!==0){
    const rat=/rat|gnawer/.test(id),stag=id.includes('stag'),wide=small?12:drake?17:14;
    const headX=diag?(small?9:13):0,headY=(rear?-36:-21)+(small?8:0)+strike*sign*3;
    if(air||drake)wings();
    if(fam==='soft'){
      for(let j=-2;j<=2;j++){
        const v=walk?Math.sin(t+j)*3:0;
        G(ink,j*5-5,-10+v,10,9);G(mid,j*5-3,-9+v,6,6);
      }
    }else if(fam==='crawler'){
      for(const s of [-1,1])for(let i=0;i<4;i++){
        const y=-24+i*6,x=s*(20+Math.sin(t+i)*3);
        P(ink,0,y,x,y-4,x+s*4,y+6,x,y+1,0,y+4);
        B(hi,x-2,y-3,4,3);
      }
    }else if(!small){
      for(const s of [-1,1])for(const n of [-1,1]){
        const lift=walk?Math.max(0,s*n*Math.cos(t)*5):0,x=s*(wide-4)+n*(diag?7:2);
        const y=(n===sign?0:-9)-lift+step*s*n*3;
        G(ink,x-5,y-18,10,18);B(n===sign?mid:shade,x-3,y-15,6,11);paw(x,y);
      }
    }
    const head=()=>at(headX,headY,()=>{
      for(const s of [-1,1]){
        if(rat){G(ink,s*10-6,-15,12,14,5);G(gold,s*10-4,-13,8,10,3);}
        else if(!small){
          const tip=drake||stag?-25:-16;
          P(ink,s*4,-7,s*16,tip,s*12,1);
          P(drake||stag?gold:hi,s*7,-7,s*14,tip+5,s*10,-4);
          if(stag)P(gold,s*9,-10,s*6,-23,s*11,-14);
        }
      }
      G(ink,-13,-11,26,22,6);G(mid,-11,-9,22,18,5);G(hi,-7,-8,13,5);
      if(rear){for(let j=0;j<3;j++)P(shade,-6,-4+j*5,0,j*5,6,-4+j*5,0,4+j*5);return;}
      at(diag?3:0,0,()=>{eyesFront(-2);G(ink,-6,3,13,8);B(hi,-4,4,9,2);if(!rat)mouth(-5,7+strike*3,11);});
    });
    if(rear)head();
    const top=small?-26:-35;
    G(ink,-wide,top,wide*2,-top-4,8);G(mid,-wide+2,top+2,wide*2-4,-top-8,6);
    for(let j=0;j<4;j++){
      const y=top+4+j*(small?4:6),x=(diag?5-j*3:0)+step*Math.sin(j)*2;
      P(shade,x-9,y,x,y+3,x+9,y,x,y+6);B(drake?gold:hi,x-2,y,4,3);
    }
    if(!rear)head();
    else if(!small){
      const x=(diag?-21:-8)+breath*6;
      P(ink,-6,-13,x-5,-7,x,-25,x+4,-12,3,-5,6,-13);
      P(hi,-4,-11,x-2,-10,x,-20,x+2,-11,0,-8);
    }
  }else if(fam==='beast'){
   const dragon=/dragon|draconic|wyrm|pseudowyrm/.test(id),stag=/stag/.test(id),rat=/rat|tick|gnawer/.test(id),angler=/angler|lake|lurker/.test(id),boar=/maw|hoard|glacier/.test(id),cat=/grimfang|rime_stalker|ember_hound|cave_stalker|crystal_hound/.test(id);
   const L=dragon?25:rat?15:stag?21:angler?23:boar?25:cat?22:20;
   // Weight-bearing legs are placed behind body, then front legs over the chest.
   for(const side of [-1,1])for(const depth of [-1,1]){
     const x=side*L*.55+depth*4+step*side*depth*5;
     const y=(depth<0?-4:-1)-(walk?Math.max(0,side*depth*Math.cos(t)*5):0);
     G(ink,x-4,y-17,9,16);B(depth<0?shade:mid,x-2,y-15,5,12);paw(x,y);
   }
   if(rat){leg(-8,-7,.68,false);leg(7,-7,.72,true);}
   // Different torso silhouette by animal family; backline, belly and shoulders have separate planes.
   if(dragon){
    P(ink,-L,-19,-L+4,-29,-L*.55,-35,L*.15,-37,L*.72,-34,L,-25,L-2,-15,L*.45,-9,-L*.55,-10);
    P(mid,-L+3,-20,-L+6,-28,-L*.5,-33,L*.15,-34,L*.65,-32,L-3,-24,L-5,-17,L*.4,-13,-L*.52,-13);
    P(hi,-L+7,-25,-L*.4,-32,0,-33,-9,-28,-L*.68,-22);
    for(let q=0;q<5;q++)P(gold,-12+q*5,-33+(q%2)*2,-9+q*5,-41+(q%2)*2,-5+q*5,-32);
    tail(-L+3,-22,20,'spine');
    // folded winglets on draconic beasts: two distinct membrane panels.
    P(ink,-3,-30,-9,-43,-5,-39,1,-47,4,-34,13,-42,9,-29);P(mid,-3,-31,-7,-40,-3,-37,1,-43,4,-33,10,-39,8,-30);P(glow,0,-38,2,-43,3,-32);
    dragonHead(5,-9,true);
    at(-5,0,()=>{const h=-50+breath*5+strike*9;P(ink,-7,-23,-20,h,-4,h+6,12,-24,-1,-29,-6,-20);
      P(mid,-7,-28,-17,h+4,-5,h+8,7,-28,-2,-32);
      P(hi,-7,-28,-17,h+4,-12,h+7);P(gold,-16,h+3,-5,h+7,8,-28,-6,h+10);});
    // Large shoulder plates and clawed forefeet.
    for(let q=0;q<3;q++)P(hi,2+q*6,-26,5+q*6,-31,8+q*6,-25);
   }else if(stag){
    P(ink,-L,-18,-L+5,-30,-L*.35,-35,L*.5,-33,L,-25,L-3,-13,L*.4,-9,-L*.5,-10);
    P(mid,-L+3,-20,-L+7,-28,-L*.3,-32,L*.45,-30,L-4,-23,L-6,-16,L*.3,-13,-L*.45,-13);
    P(hi,-L+7,-25,-L*.25,-31,5,-29,-4,-24,-L*.6,-22);
    tail(-L+4,-22,7,'taper');
    // branching antlers and long deer muzzle
    at(L*.58,-3,()=>{P(ink,-2,-24,4,-30,10,-28,15,-23,13,-14,7,-11,0,-15);P(mid,0,-23,5,-28,10,-26,12,-22,10,-16,5,-14,1,-17);eye(8,-22,2);snout(9,-19,10);P(ink,3,-27,0,-39,4,-36,7,-42,7,-31,13,-39,12,-29);P(gold,2,-33,3,-37,5,-34);P(ink,9,-27,13,-38,15,-32,18,-36,15,-27);});
   }else if(rat){
    P(ink,-L,-16,-L+4,-25,-L*.5,-30,L*.35,-29,L,-21,L+1,-13,L*.35,-8,-L*.7,-8);
    P(mid,-L+3,-17,-L+6,-24,-L*.4,-27,L*.3,-26,L-3,-20,L-2,-14,L*.25,-11,-L*.6,-11);
    P(hi,-L+7,-22,-L*.35,-26,0,-25,-9,-20,-L*.6,-18);
    tail(-L+2,-18,18,'taper');
    at(L*.55,-2,()=>{G(ink,-3,-21,15,12,3);G(mid,-1,-19,11,9,3);G(ink,7,-21,5,6,2);P(ink,7,-27,11,-34,14,-27);P(mid,9,-27,12,-32,13,-27);eye(8,-21,3,'#ffdb82');snout(7,-17,12);});
    for(let q=0;q<3;q++)B(hi,-10+q*6,-21-q%2*2,3,2);
   }else if(angler){
    P(ink,-L,-18,-L+5,-29,-L*.4,-32,L*.5,-30,L,-24,L-2,-13,L*.45,-8,-L*.5,-9);
    P(mid,-L+3,-19,-L+7,-27,-L*.35,-29,L*.5,-28,L-4,-22,L-5,-15,L*.4,-12,-L*.4,-12);
    P(hi,-L+7,-25,-L*.3,-29,4,-27,-5,-22,-L*.6,-21);
    tail(-L+3,-20,17,'taper');
    for(let q=0;q<4;q++)P(glow,-8+q*6,-27+(q%2)*3,-5+q*6,-31+(q%2)*3,-2+q*6,-27);
    at(L*.52,-3,()=>{P(ink,-3,-22,3,-28,12,-26,19,-21,18,-15,9,-11,0,-14);P(mid,-1,-22,4,-26,12,-24,16,-20,15,-16,8,-13,1,-16);P(ink,9,-17,23,-16,26,-13,18,-11,9,-13);eye(10,-23,3);P(ink,2,-25,5,-40,8,-27);G(glow,3,-43,5,5,1);mouth(17,-14,8);});
   }else if(boar){
    P(ink,-L,-20,-L+5,-30,-L*.48,-35,L*.48,-34,L,-27,L+2,-14,L*.55,-8,-L*.55,-9);
    P(mid,-L+4,-21,-L+8,-29,-L*.4,-32,L*.48,-31,L-4,-25,L-4,-16,L*.48,-12,-L*.5,-12);
    P(hi,-L+8,-27,-L*.3,-32,5,-30,-5,-25,-L*.6,-23);
    tail(-L+4,-23,10,'club');
    at(L*.52,-2,()=>{G(ink,-5,-25,19,17,5);G(mid,-2,-23,14,13,4);P(ink,6,-25,14,-35,17,-28,22,-33,19,-23);P(ink,4,-17,14,-12,22,-16,18,-11,8,-11);eye(10,-24,3,'#ffca69');P(ink,11,-19,23,-16,25,-13,13,-13);P(gold,8,-17,10,-23,14,-17);P(gold,17,-17,21,-23,21,-15);});
    for(let q=0;q<4;q++)P(hi,-13+q*6,-31,-10+q*6,-36,-7+q*6,-30);
   }else{
    // Athletic canine or armored cave hunter, with shoulder mass, waist and flexed hocks.
    P(ink,-L,-18,-L+4,-29,-L*.48,-34,L*.22,-35,L*.72,-31,L,-22,L-2,-13,L*.4,-9,-L*.55,-10);
    P(mid,-L+3,-19,-L+6,-27,-L*.42,-31,L*.2,-32,L*.66,-29,L-4,-22,L-5,-15,L*.4,-13,-L*.48,-13);
    P(hi,-L+8,-25,-L*.38,-31,-1,-31,-10,-25,-L*.56,-21);
    tail(-L+3,-22,cat?17:13,cat?'spine':'taper');
    // rib lines, shoulder muscle and neck fur are intentional anatomy accents.
    for(let q=0;q<3;q++)P(shade,-3+q*6,-27,0+q*6,-27, -2+q*6,-17);
    at(L*.58,-2,()=>{P(ink,-5,-25,0,-32,10,-31,17,-25,16,-17,9,-11,1,-13,-4,-18);P(mid,-2,-25,2,-30,10,-29,14,-24,13,-18,8,-14,2,-15);P(hi,0,-25,5,-29,11,-27,7,-24);eye(10,-25,3);snout(10,-21,14);P(ink,1,-30,0,-39,5,-34,9,-40,9,-30);P(ink,9,-30,15,-37,15,-29);});
   }
   // Front/back/diagonal views materially change face plane and limb overlap.
   if(dir===2||dir===4){const y=stag?-22:dragon?-23:-24;if(dir===2){eyesFront(y);mouth(-5,y+6,12);if(dragon){P(ink,-20,-22,-14,-34,-9,-24);P(ink,10,-24,17,-35,18,-23);}}else{B(shade,-7,y-1,15,5);B(hi,-4,y+1,9,2);if(dragon){P(ink,-13,-24,-18,-34,-8,-25);P(ink,7,-25,17,-35,12,-23);}}}
   if(dir===1||dir===3){B(shade,-2,-31,5,18);eye(8,-27,2);if(dragon)P(gold,-10,-15,-2,-17,4,-14);}
  }else if(fam==='wing'){
   const dragon=/dragon|draconic|wyvern|ithryndor|spawn/.test(id),moth=/moth|nyx/.test(id),bird=/bat|roost/.test(id);
   const W=dragon?23:moth?19:17;
   // Back wing membranes: each panel has a strong spar and scalloped trailing edge.
   if(dragon){
    P(ink,-5,-29,-14,-39,-30,-49,-28,-39,-36,-37,-27,-33,-34,-28,-22,-29,-16,-21);
    P(mid,-7,-29,-15,-38,-27,-46,-25,-38,-32,-36,-25,-32,-31,-29,-21,-30,-16,-22);
    P(gold,-15,-38,-26,-46,-24,-38,-20,-31);
    P(ink,4,-30,14,-40,31,-49,28,-39,37,-37,28,-33,35,-28,22,-29,15,-20);
    P(mid,6,-29,15,-39,28,-46,26,-38,33,-36,25,-32,31,-29,21,-30,15,-22);
    P(gold,15,-39,27,-46,24,-38,20,-31);
   }else if(moth){
    P(ink,-4,-25,-12,-37,-25,-43,-20,-31,-29,-29,-17,-24,-11,-17);P(mid,-5,-25,-13,-35,-22,-40,-18,-31,-25,-29,-16,-24,-11,-18);P(glow,-18,-35,-22,-39,-19,-31);
    P(ink,4,-25,12,-37,25,-43,20,-31,29,-29,17,-24,11,-17);P(mid,5,-25,13,-35,22,-40,18,-31,25,-29,16,-24,11,-18);P(glow,18,-35,22,-39,19,-31);
   }else{
    P(ink,-4,-25,-11,-36,-25,-45,-20,-32,-30,-30,-17,-23,-11,-16);P(mid,-5,-25,-12,-35,-22,-42,-19,-32,-26,-30,-16,-23,-10,-17);P(ink,4,-25,11,-36,25,-45,20,-32,30,-30,17,-23,11,-16);P(mid,5,-25,12,-35,22,-42,19,-32,26,-30,16,-23,10,-17);
   }
   // Body, shoulders and flight legs.
   leg(-9,-7,.76,false);leg(10,-7,.76,true);
   P(ink,-13,-19,-10,-30,-3,-36,6,-35,14,-28,15,-16,8,-10,-8,-11);
   P(mid,-10,-20,-8,-29,-2,-33,5,-32,11,-27,12,-18,6,-13,-6,-14);
   P(hi,-7,-27,-2,-32,4,-30,1,-25);
   if(dragon){
    // Long winged drake: neck, horned skull, spined tail and plated chest.
    P(ink,-5,-25,1,-35,8,-39,15,-35,20,-30,17,-25,11,-23,6,-28,2,-28);
    dragonHead(11,-9,true);
    tail(-12,-18,19,'spine');
    for(let q=0;q<4;q++)P(gold,-8+q*5,-31+(q%2)*2,-6+q*5,-37+(q%2)*2,-3+q*5,-30);
    for(let q=0;q<3;q++)P(hi,-3+q*5,-18,0+q*5,-14,-1+q*5,-22);
   }else if(moth){
    at(8,-2,()=>{G(ink,-8,-22,17,18,5);G(mid,-5,-20,11,14,4);G(hi,-4,-20,8,7,3);P(ink,-5,-24,-7,-31,-2,-27,2,-32,5,-25);eye(-2,-20,2,'#fff4a4');eye(4,-20,2,'#fff4a4');});
    for(let q=0;q<4;q++){G(gold,-23+q*14,-39+(q%2)*5,3,3,1);}
   }else{
    at(8,-2,()=>{G(ink,-7,-22,16,16,4);G(mid,-5,-20,12,12,3);P(ink,0,-21,4,-29,7,-25,13,-24,18,-18,12,-15,7,-17);P(mid,4,-23,8,-27,12,-22,15,-18,10,-17);eye(12,-22,2,'#ffe0a0');snout(13,-18,8);});
    tail(-9,-18,12,'taper');
   }
   const flap=walk?Math.round(Math.sin(t)*4):Math.round(Math.sin(t)*2);
   if(flap<0){P(glow,-3,-18,-6,-12,-4,-11);P(glow,4,-18,7,-12,5,-11);}
   if(dir===2||dir===4){if(dir===2)eyesFront(-26);else B(shade,-5,-27,11,3);P(ink,-12,-22,-19,-34,-13,-28,-7,-22);P(ink,7,-22,14,-34,18,-29,12,-21);}
   if(dir===1||dir===3){B(shade,-2,-31,5,17);eye(8,-28,2);}
  }else if(fam==='soft'){
   ox+=step*4;
   for(let j=0;j<5;j++){const y=-6+(walk?Math.sin(t+j)*3:0);G(ink,j*9-23,y,12,6);B(hi,j*9-20,y+1,6,2);}
   const king=/king|patriarch/.test(id),slug=/slug|magma/.test(id),larva=/larva|maggot|grub/.test(id);
   if(larva){
    P(ink,-27,-5,-29,-14,-23,-21,-14,-23,-9,-28,0,-25,9,-28,19,-24,27,-16,27,-6,18,-3,-17,-3);
    P(mid,-24,-6,-25,-14,-20,-19,-13,-20,-8,-24,0,-22,9,-25,17,-21,23,-15,24,-8,16,-6,-16,-6);
    for(let q=0;q<4;q++)P(hi,-17+q*9,-18,-13+q*9,-21,-10+q*9,-17);
    eye(16,-17,3);eye(22,-15,2);snout(19,-12,9);
   }else{
    const top=king?-37:slug?-27:-33;
    P(ink,-27,-6,-28,-17,-22,-26,-15,top+3,-7,top,7,top+2,19,-29,26,-17,28,-7,18,-3,-18,-3);
    P(mid,-24,-7,-25,-17,-20,-24,-14,top+5,-7,top+3,7,top+5,18,-26,23,-16,24,-8,16,-6,-17,-6);
    P(hi,-20,-17,-16,top+5,-7,top+4,2,top+6,12,top+8,3,-18,-11,-16);
    if(king){for(let q=0;q<3;q++){P(gold,-15+q*13,-29,-12+q*13,-36,-8+q*13,-28);G(glow,-13+q*13,-31,4,4,1);}}
    else if(slug){P(gold,-18,-11,-13,-20,-10,-13,-4,-22,0,-11,6,-20,10,-11,17,-17,14,-8);}
    else {for(let q=0;q<4;q++)B(hi,-18+q*10,-10+(q%2)*2,5,2);}
    at(10,-2,()=>{G(ink,-8,-21,17,17,5);G(mid,-5,-19,12,13,4);eye(-1,-17,3,'#f9f4bd');eye(7,-17,3,'#f9f4bd');mouth(-1,-11,12);});
   }
   if(dir===2)eyesFront(-18);else if(dir===4)B(shade,-6,-19,12,3);
  }else{
   const beetle=/beetle|mite|tick|scorpion/.test(id),centi=/centipede/.test(id),spore=/spore|mushroom/.test(id);
   const worm=/maggot|grub|crawler|larva/.test(id),spider=/matron|burrower|leaper/.test(id);
   const segments=centi?6:beetle?3:worm?5:4;
   for(let q=0;q<segments;q++){
    const x=-27+q*(54/Math.max(1,segments-1)), yy=centi?-12-Math.sin(q*.8)*2:-15;
    const dx=walk?Math.round(Math.sin(t+q*Math.PI/2)*3):0;
    P(ink,x-3,yy,x-8,yy-7+dx,x-5,yy-6,x,yy-2);P(ink,x+3,yy,x+8,yy-7-dx,x+5,yy-6,x,yy-2);
   }
   if(beetle){P(ink,-27,-9,-24,-22,-14,-27,5,-26,22,-20,27,-10,22,-5,-20,-5);P(mid,-23,-10,-21,-20,-13,-24,4,-23,18,-19,22,-11,18,-8,-18,-8);P(hi,-14,-22,-8,-25,0,-24,-6,-18);P(gold,-20,-18,-17,-22,-15,-17);}
   else if(centi){for(let q=0;q<6;q++){const x=-25+q*9;G(ink,x,-21,11,15,4);G(q%2?mid:shade,x+2,-19,7,11,3);P(hi,x+2,-18,x+7,-20,x+9,-16,x+4,-14);}}
   else if(spore){P(ink,-24,-7,-25,-18,-17,-22,-12,-28,0,-31,13,-26,23,-18,25,-7,16,-4,-16,-4);P(mid,-21,-8,-22,-17,-15,-20,-10,-25,0,-28,12,-24,20,-17,21,-9,14,-6,-15,-6);P(gold,-17,-18,-10,-25,0,-27,9,-24,15,-18,4,-20,-4,-19);for(let q=0;q<4;q++)B(glow,-12+q*7,-22+(q%2)*3,2,2);}
   else if(worm){
    // Thick segmented larval body with visible rings, prolegs, head capsule and paired mandibles.
    P(ink,-30,-7,-30,-15,-25,-21,-17,-24,-9,-21,0,-24,9,-20,18,-21,25,-17,28,-10,25,-5,-23,-4);
    P(mid,-26,-8,-27,-14,-23,-18,-17,-20,-10,-18,-1,-21,8,-17,16,-18,22,-15,24,-10,21,-7,-21,-6);
    for(let q=0;q<5;q++){const x=-22+q*10;P(shade,x,-19,x+4,-20,x+7,-15,x+3,-10,x-1,-12);P(hi,x+1,-17,x+4,-18,x+5,-14,x+2,-12);P(ink,x+1,-8,x-1,-4,x+3,-5,x+5,-9);}
    P(ink,19,-17,25,-21,31,-19,34,-14,31,-9,23,-8);P(mid,21,-16,26,-19,30,-17,31,-13,28,-10,23,-10);
    eye(27,-17,3,'#f4f0bc');P(ink,28,-11,34,-8,30,-6,25,-9);P('#fff0cf',29,-10,32,-9,30,-7);
    tail(-27,-13,10,'taper');
   }
   else if(spider){
    // High domed crawler with eight articulated legs, twin pedipalps and rear abdomen.
    G(ink,-23,-25,31,24,9);G(mid,-20,-23,25,19,8);G(hi,-15,-22,14,7,4);
    P(ink,4,-20,15,-23,26,-18,29,-11,23,-6,11,-7,4,-12);P(mid,7,-18,16,-20,23,-16,25,-12,21,-9,11,-10,7,-13);
    for(let q=0;q<4;q++){
     const y=-20+q*5,x=-10+q*5;
     P(ink,x,y,x-7,y-6,x-15,y-9,x-18,y-7,x-8,y-3,x-4,y+2);
     P(ink,x+4,y,x+9,y-6,x+17,y-8,x+20,y-5,x+10,y-2,x+6,y+2);
     P(hi,x-14,y-8,x-18,y-9,x-16,y-6);P(hi,x+16,y-7,x+20,y-8,x+18,y-5);
    }
    at(18,-3,()=>{G(ink,-6,-18,15,13,4);G(mid,-4,-16,11,9,3);eye(2,-16,3);P(ink,5,-11,12,-8,8,-6,3,-9);});
    for(let q=0;q<3;q++)B(gold,-17+q*7,-22,3,2);
   }
   else { // compact six-legged insect, but with a deep thorax and separate abdomen
    P(ink,-29,-9,-29,-19,-23,-26,-14,-27,-8,-22,1,-22,8,-27,19,-25,27,-18,29,-9,24,-5,-24,-4);
    P(mid,-25,-10,-25,-18,-20,-23,-14,-24,-9,-20,0,-20,7,-24,17,-22,23,-17,24,-10,20,-7,-20,-7);
    G(ink,-24,-24,19,18,6);G(shade,-21,-22,14,14,5);G(ink,-5,-22,16,16,5);G(mid,-2,-20,11,12,4);
    P(ink,6,-19,16,-23,25,-20,29,-15,26,-9,17,-8,8,-12);P(mid,9,-18,17,-21,23,-18,25,-15,22,-11,16,-10,10,-13);
    for(let s of [-1,1])for(let q=0;q<3;q++){const x=-12+q*9,y=-11-q%2*3;P(ink,x,y,s*(18+q*2),y-5,s*(23+q*2),y-1,s*(19+q),y+2);P(hi,s*(18+q*2),y-5,s*(23+q*2),y-6,s*(21+q*2),y-2);}
    eye(21,-17,3);P(ink,22,-11,30,-8,26,-6,20,-9);P('#fff0cf',24,-10,27,-9,25,-7);
    for(let q=0;q<4;q++)P(gold,-17+q*8,-22,-14+q*8,-25,-11+q*8,-21);
   }
   if(beetle&&/scorpion/.test(id)){P(ink,-22,-18,-29,-26,-25,-22,-15,-19);P(ink,22,-16,29,-22,31,-31,35,-28,31,-18,25,-13);P(gold,32,-28,35,-31,35,-26);}
   at(23,-3,()=>{G(ink,-8,-19,15,14,4);G(mid,-5,-17,11,10,3);eye(2,-17,3);P(ink,5,-13,12,-11,8,-8,3,-10);P(gold,6,-12,9,-14,11,-11);});
   if(dir===2)eyesFront(-17);else if(dir===4)B(shade,-5,-19,11,3);
  }
  // Frontal/back portraits need species anatomy rather than the side-view silhouette turned flat.
  if(dir===2||dir===4){
   if(fam==='crawler'){
    // Broad armored cephalothorax, segmented abdomen, eight visible legs and species-specific crown.
    for(let s of [-1,1])for(let q=0;q<4;q++){
     const y=-17+q*4,reach=11+(q%2)*5;
     P(ink,s*6,y,s*reach,y-5,s*(reach+4),y-3,s*(reach+2),y+2,s*7,y+3);
     P(q%2?mid:shade,s*8,y,s*(reach-1),y-3,s*(reach+1),y-1,s*8,y+2);
     claw(s*(reach+1),y-1);
    }
    P(ink,-14,-20,-12,-34,-6,-39,6,-39,13,-33,15,-19,12,-7,5,-3,-6,-3,-13,-9);
    P(mid,-11,-21,-10,-32,-5,-36,5,-36,10,-31,12,-20,9,-9,4,-6,-5,-6,-10,-11);
    for(let q=0;q<4;q++){
     const y=-29+q*6;
     P(ink,-11,y,0,y-4,11,y,8,y+4,-8,y+4);
     P(q%2?shade:hi,-7,y,0,y-2,7,y,4,y+2,-4,y+2);
    }
    if(/beetle|mite|tick|scorpion/.test(id)){P(ink,-8,-36,-5,-44,0,-39,5,-44,9,-35);P(gold,-4,-40,0,-43,4,-40);}
    else if(/matron|spider|burrower/.test(id)){P(ink,-11,-35,-15,-44,-8,-39,-3,-46,0,-36,4,-46,8,-39,14,-44,9,-34);}
    else if(/spore|mushroom/.test(id)){G(gold,-12,-42,24,10,4);for(let q=0;q<5;q++)B(glow,-9+q*4,-39+(q%2)*2,2,2);}
    else {P(ink,-9,-35,-15,-43,-8,-39,-4,-46,0,-36,6,-44,8,-35);}
    if(dir===2){eye(-5,-29,3);eye(4,-29,3);mouth(-4,-22,8);P(gold,-8,-20,-5,-16,-2,-20,3,-20,6,-16,9,-20);}
    else {B(shade,-7,-31,14,5);P(hi,-9,-20,0,-23,9,-20,5,-15,-5,-15);}
   }else if(fam==='beast'){
    const dragon=/dragon|draconic|wyrm|wyvern|ithryndor/.test(id),stag=/stag/.test(id),rat=/rat|gnawer/.test(id);
    P(ink,-17,-26,-15,-36,-9,-43,0,-46,9,-43,15,-36,17,-25,14,-15,9,-8,6,-1,-6,-1,-9,-8,-14,-15);
    P(mid,-13,-26,-12,-35,-7,-40,0,-43,7,-40,12,-35,13,-26,11,-17,6,-11,4,-4,-4,-4,-6,-11,-11,-17);
    if(dragon){
     P(ink,-8,-38,-13,-49,-6,-45,-2,-53,1,-44,8,-50,7,-40);P(gold,-8,-43,-10,-47,-5,-43);P(gold,2,-45,7,-48,6,-42);
     if(dir===2){eye(-7,-34,3,'#fff0a1');eye(5,-34,3,'#fff0a1');P(ink,-8,-25,0,-21,8,-25,5,-16,0,-13,-5,-16);mouth(-5,-22,10);}
     else {P(shade,-7,-34,0,-37,7,-34,5,-29,-5,-29);P(gold,-4,-26,0,-24,4,-26);}
     for(let q=0;q<3;q++)P(gold,-11+q*8,-16, -8+q*8,-9,-5+q*8,-16);
    }else if(stag){
     P(ink,-8,-38,-12,-51,-6,-46,-3,-55,1,-45,8,-53,6,-39);P(gold,-7,-46,-10,-50,-5,-46);P(gold,3,-46,7,-51,5,-44);
     if(dir===2){eye(-5,-34,3);eye(5,-34,3);P(ink,-3,-30,3,-30,2,-21,0,-18,-2,-21);}
     else {B(shade,-6,-36,12,3);P(hi,-4,-25,0,-22,4,-25);}
    }else if(rat){
     G(ink,-16,-45,12,16,4);G(ink,4,-45,12,16,4);G(mid,-13,-42,7,11,3);G(mid,7,-42,7,11,3);
     if(dir===2){eye(-5,-34,3,'#ffdb82');eye(5,-34,3,'#ffdb82');G(ink,-3,-28,6,5,2);P('#fff1cf',-3,-25,0,-21,3,-25);}
     else {B(shade,-6,-34,12,3);P(hi,-3,-24,0,-22,3,-24);}
    }else{
     if(dir===2){eye(-6,-35,3);eye(5,-35,3);P(ink,-8,-28,-3,-24,4,-24,9,-28,7,-20,0,-17,-7,-20);mouth(-5,-25,10);}
     else {B(shade,-8,-35,16,4);P(hi,-5,-24,0,-21,5,-24);}
     P(gold,-14,-20,-17,-26,-12,-22);P(gold,13,-20,17,-26,12,-22);
    }
    // Paired forepaws and hind haunches make the upright plane still read as quadruped.
    for(const s of [-1,1]){G(ink,s*10-5,-14,10,15,3);B(s<0?shade:mid,s*10-3,-12,6,10);paw(s*10,-1,8);}
    if(dir===4){for(let q=0;q<4;q++)P(dragon?gold:hi,-9+q*6,-18,0+q*6,-22,3+q*6,-17);}
   }else if(fam==='wing'){
    const dragon=/dragon|draconic|wyvern|ithryndor|spawn/.test(id),moth=/moth|nyx/.test(id);
    // Two broad, visibly veined wings frame the front/back body.
    for(const s of [-1,1]){
     P(ink,s*5,-21,s*13,-31,s*29,-40,s*27,-29,s*34,-22,s*22,-19,s*16,-10,s*8,-15);
     P(mid,s*7,-21,s*14,-29,s*26,-36,s*25,-28,s*30,-23,s*21,-20,s*15,-13,s*9,-16);
     P(hi,s*10,-22,s*15,-29,s*26,-35,s*16,-25);
     P(shade,s*15,-25,s*24,-24,s*17,-21,s*11,-17);
    }
    P(ink,-10,-11,-12,-25,-8,-36,0,-40,8,-36,12,-25,10,-11,7,-2,-7,-2);
    P(mid,-7,-12,-9,-24,-6,-33,0,-36,6,-33,9,-24,7,-12,5,-5,-5,-5);
    if(moth){G(hi,-8,-31,7,7,3);G(hi,1,-31,7,7,3);eye(-4,-27,2,'#fff0a1');eye(4,-27,2,'#fff0a1');}
    else if(dragon){P(ink,-7,-35,-11,-47,-4,-42,0,-51,4,-42,11,-48,7,-35);if(dir===2){eye(-4,-31,3,'#fff0a1');eye(4,-31,3,'#fff0a1');P(ink,-7,-23,0,-19,7,-23,5,-16,-5,-16);mouth(-4,-21,8);}else B(shade,-6,-31,12,4);}
    else {P(ink,-6,-33,-12,-42,-2,-38,0,-46,4,-38,12,-42,7,-32);if(dir===2){eye(-4,-29,2,'#ffe0a0');eye(4,-29,2,'#ffe0a0');}else B(shade,-5,-30,10,3);}
    for(const s of [-1,1]){P(ink,s*5,-14,s*12,-10,s*16,-4,s*12,-2,s*7,-6);claw(s*12,-3);}
   }else if(fam==='soft'){
    // Front soft bodies keep their bulbous, radial outline instead of a generic face disc.
    const king=/king|patriarch/.test(id),slug=/slug|magma/.test(id);
    G(ink,-22,-33,44,32,10);G(mid,-19,-31,38,27,9);G(hi,-13,-30,24,8,5);
    if(king)for(let q=0;q<5;q++){P(gold,-18+q*9,-27,-16+q*9,-40,-11+q*9,-28);aura(-14+q*9,-33);}
    else if(slug){P(gold,-18,-14,-15,-25,-10,-17,-5,-28,0,-16,6,-27,11,-16,17,-23,14,-11);}
    else for(let q=0;q<5;q++){const x=-16+q*8;G(q%2?shade:hi,x-3,-20+(q%2)*4,7,7,2);}
    if(dir===2){eye(-7,-21,3,'#f9f4bd');eye(5,-21,3,'#f9f4bd');mouth(-5,-14,11);}else B(shade,-7,-23,14,4);
   }
  }
  // Hit flash and readable action motifs; never pushes the sprite beyond its safe inset.
  if(hit){B('#fff2df',-5,-33,4,2);if(k<8){P('#df8c83',-25,-18,-31,-24,-26,-21);}}
  if(act&&attack){
   // Action data drives the pose and motif. Names distinguish bites, sweeps, leaps and spells
   // even where the catalog reuses the same numeric kind; the ID hash prevents clone effects.
   const kind=actionKind,meta=actionName+' '+attack,fx=hash(attack),jitter=(fx%7)-3;
   const c=element==='fire'?'#ff9850':element==='ice'?'#a9efff':element==='poison'?'#91dc78':element==='arcane'?'#bd8cff':element==='lightning'?'#fff176':element==='void'?'#d474ff':glow;
   const projectile=kind===1||kind===2||kind===3||kind===4||kind===5||kind===9||/ranged|bolt|breath|spit|beam|project|throw/.test(meta);
   const leap=kind===6||/leap|pounce|jump|dive|charge/.test(meta);
   const blink=kind===7||/blink|phase|teleport/.test(meta);
   const summon=kind===10||/summon|raise|call/.test(meta);
   const rush=kind===11||/charge|lunge|rush/.test(meta);
   const debuff=kind===12||/debuff|curse|root|drain/.test(meta);
   if(dir){
    const x=(diag?12:0)+strike*(diag?10:0),y=(rear?-39:-13)+sign*(strike*8-prep*6);
    at(x,y,()=>{
     if(projectile||summon||debuff){
      for(let q=0;q<3;q++){const d=4+q*5;G(c,-d/2,-d/2,d,d,2);}
      if(summon){P(c,-11,5,0,-12,11,5,0,1);G('#fff3d0',-3,-5,6,6,1);}
      else if(debuff){for(let q=0;q<3;q++)P(c,-13+q*12,-4-q*5,0,-15-q*3,13-q*12,-4-q*5);}
      else P(c,-14,-2,-3,-7,5,-2,14,-3,5,2,-5,4,-14,2,-5);
     }else if(leap||rush){P(ink,-13,4,-4,-8,1,-18,11,-7,15,4,3,1,-4,8);P(c,-8,1,-2,-5,2,-14,9,-6,10,0,2,-2,-3,4);}
     else if(blink){for(let q=0;q<3;q++)P(c,-14+q*6,-9,-8+q*6,-13,-3+q*6,-9,-8+q*6,-3);}
     else {P(ink,-8,0,0,-9,11,-5,14,2,8,5,-2,3);for(let q=0;q<3;q++)P('#fff0cf',4+q*4,-5,8+q*4,-8,6+q*4,-2);}
    });
   }else if(summon){
    P(c,-19,-14,-8,-26,0,-29,9,-26,20,-14,10,-17,0,-10,-11,-17);G('#fff3d0',-3,-22,7,7,1);
    for(let q=0;q<3;q++)G(c,-19+q*18,-32+(q%2)*5,5,5,1);
   }else if(debuff){
    for(let q=0;q<3;q++){P(c,20+q*3,-35-q*2,30+q*3,-28,20+q*3,-21);G(c,23+q*4,-29,4,4,1);}
   }else if(blink){
    for(let q=0;q<4;q++)P(c,-28+q*13,-15-q%2*7,-22+q*13,-25-q%2*7,-17+q*13,-15-q%2*7);
    G('#fff3d0',18,-30,7,7,1);
   }else if(leap||rush){
    const h=Math.round(prep*7+strike*5),reach=Math.round(strike*9);
    P(ink,7,-12-h,18+reach,-24-h,26+reach,-21-h,21+reach,-10-h,12,-7-h);
    P(c,13,-16-h,20+reach,-22-h,22+reach,-19-h,17,-12-h);
    for(let q=0;q<3;q++)P(gold,17+q*4+reach,-19-h,20+q*4+reach,-23-h,20+q*4+reach,-17-h);
    if(k>=8){P(c,8,-4,24,-2,34,-5,25,-3,16,-1);}
   }else if(projectile){
    const charge=prep>0?prep:Math.max(0,strike);
    G(c,17-charge*6,-31-charge*4,6+charge*10,6+charge*10,2);aura(20,-28,c);
    if(strike>.05){
     const width=actionDef?.aoe>2?8:4;
     P(c,19,-25,27,-25-width,36,-23,31,-20,36,-17+width,27,-17,19,-20);
     G('#fff3d0',20+strike*8,-22,5,5,1);
     if(kind===9){for(let q=0;q<4;q++)P(element==='fire'?'#ffd170':c,22,-23+q*3,37,-28+q*3,36,-26+q*3);}
    }
   }else{
    const raise=Math.round(prep*5),reach=Math.round(strike*8),variant=jitter;
    if(/bite|chomp|gnaw/.test(meta)){P(ink,15,-18,23+reach,-21,29+reach,-18,25+reach,-11,17,-12);P('#fff0cf',21+reach,-18,25+reach,-20,24+reach,-15);B('#b94355',21+reach,-13,7,2);}
    else if(/tail|sting|whip/.test(meta)){P(ink,6,-11,17,-16+variant,27+reach,-28,32+reach,-22,20,-10,12,-6);P(c,20+reach,-25,29+reach,-27,25+reach,-21);}
    else if(/claw|slash|swing|cleave|rend/.test(meta)){P(ink,13,-14-raise,22+reach,-29-raise,30+reach,-25-raise,23,-8,14,-7);for(let q=0;q<3;q++)P('#fff0cf',23+q*3+reach,-27-raise,28+q*3+reach,-31-raise,26+q*3+reach,-23-raise);}
    else {P(ink,15,-13-raise,22+reach,-22-raise,30+reach,-19-raise,25,-8,16,-7);P(c,21+reach,-19-raise,26+reach,-22-raise,25+reach,-16-raise);}
    if(k===8||k===9){G('#fff0ad',28+variant,-27,5,5,1);P(c,20,-5,31,-3,36,-5,28,-4);}
   }
  }
  return true;
 }
 globalThis.Feras13=Feras13;
})();
