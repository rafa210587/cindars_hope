// Atlas B: o espelhamento externo já escolheu o lado. As coordenadas das
// articulações são frações da silhueta, não da célula do atlas.
(()=>{
  'use strict';
  const animations=globalThis.MovimentosB??={};
  const {sin,cos,PI,abs,max,min}=Math;
  const positive=x=>max(0,x);
  const species=r=>r.id.replace(/^enemy_/,'');
  const exposed=r=>r.row===3?sin(PI*r.k/15):0;
  const walk=r=>r.row===1;
  const reach=(r,d)=>min(d,Math.max(2,73-r.w/2));
  function place(r,x,y,tilt=0){
    const g=r.g;
    g.save();
    g.translate(Math.round(x)+80,Math.round(y)+134);
    g.rotate(tilt);
    g.translate(-80,-134);
  }
  // A raiz de cada passada sobe com o tronco, a pata de apoio continua no
  // chão. A faixa de articulação é coberta pela barriga na última passada.
  function feet(r,hip,count,rise,stride,lift,beat){
    const h=r.h||96,leg=h*(1-hip),moving=walk(r);
    for(let j=0;j<count;j++){
      const t=beat+j*(count===2?PI:PI*.72);
      const swing=moving?cos(t):0;
      const up=moving?positive(sin(t)):0;
      const angle=-swing*stride/max(15,leg)*(.42+.58*r.dx);
      const size=(leg+rise-up*lift+swing*r.dy*1.6)/leg;
      r.part(j/count,hip,(j+1)/count,1,0,-rise,angle,.5,0,1,size);
    }
  }
  function trunk(r,hip,rise,breathe){
    r.part(0,0,1,hip+.04,0,-rise,0,.5,1,1,1+breathe);
  }
  function motes(r,x,y,strength,color,n=5){
    if(strength<=0)return;
    r.g.save();
    r.g.globalAlpha*=min(1,strength*1.6);
    for(let j=0;j<n;j++){
      const f=(j/n+r.k/16)%1;
      r.star(x+sin(j*8.3+f*2)*13,y-23*f,1+Math.round(1.5*(1-f)),color);
    }
    r.g.restore();
  }
  function cry(r,x,y,color){
    if(!r.hit)return;
    const theta=Math.atan2(r.dy,r.dx);
    r.g.save();
    r.g.globalAlpha*=Math.sqrt(r.hit);
    for(let j=0;j<2;j++){
      const radius=10+18*(1-r.hit)+j*8;
      r.arc(x,y,radius,theta-.83,theta+.83,color,2);
    }
    r.g.restore();
  }
  function dig(r,lava){
    const depth=r.charge*.58;
    r.part(0,0,1,1-depth,0,(r.h||96)*depth-r.hit*16);
    for(let j=0;j<7;j++){
      const t=j/6;
      const x=48+t*64;
      const y=132-abs(sin(r.phase*2+t*8))*(5*r.charge+26*r.hit);
      r.g.fillStyle=lava&&j%2?'#ffc35f':j%2?'#61473c':'#96775f';
      r.g.fillRect(Math.round(x),Math.round(y),3+j%3,3);
    }
  }
  // Quadrúpedes. A altura da bacia separa o passo dos felinos da carga pesada.
  animations.beast=r=>{
    const s=species(r),{row,k,phase,step,charge:c,hit:h,hurt:u,dx,dy}=r;
    const power=c+h;
    if(s==='stone_burrower'&&row===5&&power){dig(r,false);return}
    const howl=row===5&&(s==='grimfang_packleader'||s==='crystal_hound');
    const blink=s==='abyssal_hound'&&row===5;
    const swell=s==='ember_hound'&&row===5;
    const leap=row>=5&&(/cave_leaper|stalker/.test(s)||row===6&&s==='grimfang_packleader');
    const bull=s==='runic_warbeast',voidWyrm=s==='draconic_void_wyrm';
    const casting=row>=5&&(voidWyrm||s==='sulfur_wyrmling'||s==='draconic_ashspitter');
    const cat=s==='cave_stalker_cat'||s==='cave_leaper';
    const hip=cat ? .71:bull ? .78:s==='stone_burrower' ? .82:.75;
    const attack=howl||casting||swell?0:1;
    const travel=(h*reach(r,bull||leap?12:8)-c*5)*attack-u*5;
    const air=leap?positive(sin((k-5)*PI/6))*(s==='cave_leaper'?19:13):0;
    const rise=walk(r)?abs(step)*(cat?4:bull?1.5:3):0;
    const tilt=howl?-.095*power:casting?-.045*c+.03*h:bull?-.04*h:.04*(h-c);
    place(r,dx*travel,dy*travel-air-(voidWyrm?6+step*4:0),tilt);
    if(blink){
      r.g.globalAlpha*=1-.62*c;
      motes(r,80,103,power,'#d697ff',8);
    }
    const breath=.018*step-.09*u-.12*exposed(r);
    if(voidWyrm||swell){
      r.draw(0,0,0,1+(swell ? .09*c:0),1+breath+(swell ? .13*c-.1*h:.04*c));
    }else{
      feet(r,hip,2,rise,cat?6:bull?3:4,cat?6:4,phase);
      const posture=howl ? .12*power:casting ? .08*c-.04*h:-(leap ? .17:.095)*c+.04*h;
      trunk(r,hip,rise,breath+posture);
    }
    r.g.restore();
    if(howl)cry(r,80+dx*29,69+dy*17,s==='crystal_hound'?'#94ecff':'#ffdfa6');
    if(casting){
      const color=voidWyrm?'#d295ff':s==='sulfur_wyrmling'?'#fff588':'#ffae56';
      motes(r,80+dx*36,92+dy*24,power,color);
    }
    if(bull&&row===5)motes(r,77,75,power,'#87eaff');
    if(s==='ember_hound')motes(r,62,73,.32+power*.68,'#ffa336',3);
    if(s==='rime_stalker'&&leap)motes(r,63,124,power,'#b0efff');
  };

  // Morcegos e mariposas articulam as duas asas em torno do tórax.
  function fly(r,s){
    const moth=s.endsWith('moth'),nyx=s==='nyx_moth';
    const {row,phase,charge:c,hit:h,dx,dy,hurt}=r;
    const cycle=phase*(walk(r)&&!moth?2:1);
    const wave=sin(cycle),special=row===5;
    const fold=(wave+1)*.5,open=1-fold;
    const dive=special?0:h;
    const lift=8+cos(cycle)*4+5*c-6*dive;
    const move=dive*8-c*4-hurt*4;
    place(r,move*dx+(moth?cos(phase)*2:0),move*dy-lift,.03*wave);
    const edge=moth ? .43:.39;
    const turn=(moth ? .25:.40)*fold-.045*c;
    const span=1-fold*(moth ? .40:.26);
    r.part(0,0,edge,1,0,0,-turn,1,.48,span,1);
    r.part(1-edge,0,1,1,0,0,turn,0,.48,span,1);
    r.part(edge-.027,0,1-edge+.027,1,0,0,0,.5,.5,1,1+.04*open-.09*hurt-.08*exposed(r));
    r.g.restore();
    if(moth&&special){
      for(const x of [49,111])motes(r,x,120,c+h,nyx?'#ca91ff':'#efb4ff',7);
    }else if(special)cry(r,80+dx*18,85+dy*16,s==='cave_bat'?'#a9ddff':'#e3bdff');
  }

  // A raiz da asa dorsal varia com o desenho de cada dragão.
  const wings={
    ashwing_matriarch:[.43,.49],blackstone_wyvern:[.43,.43],
    cindershard_wyrm:[.43,.53],corrupted_draconic_spawn:[.49,.46],
    draconic_elder:[.39,.55],draconic_elder_kin:[.32,.37],draconic_wyrmling:[.45,.48]
  };
  animations.wing=r=>{
    const s=species(r);
    if(!(s in wings)){fly(r,s);return}
    const {row,phase,step,charge:c,hit:h,hurt:u,dx,dy}=r;
    const [joint,root]=wings[s],storm=s==='ashwing_matriarch'&&row===6;
    const dive=s==='ashwing_matriarch'&&row===5||s==='blackstone_wyvern'&&row===6||s==='draconic_elder'&&row===6;
    const roar=s==='cindershard_wyrm'&&row===6,swipe=row===7;
    const breath=row>=5&&!dive&&!swipe&&!storm&&!roar;
    const flying=s==='corrupted_draconic_spawn'||s==='ashwing_matriarch';
    const lift=flying?7+step*3:0;
    const travel=h*reach(r,dive?10:6)-c*3-u*4;
    const angle=swipe ? .065*c-.086*h:dive ? .048*h-.025*c:breath?-.04*c+.025*h:0;
    const drop=exposed(r);
    place(r,dx*travel,dy*travel-lift-(dive?12*c:storm?8*c:0),angle);
    const rise=walk(r)&&!flying?abs(step)*2:0;
    const wingBeat=sin(phase*(storm?2:1))*(flying ? .145:walk(r) ? .08:.036);
    const flap=wingBeat+(dive||storm ? .13:.065)*c-.095*h-.09*drop;
    // O limite da escápula fica oculto pela camada do pescoço e do peito.
    r.part(0,0,joint,root,0,-rise,flap,1,1,1,.99+.035*step);
    feet(r,.79,2,rise,3,4,phase);
    r.part(0,root-.055,joint,.83,0,-rise,0,1,.5,1+.045*(c-h),1);
    r.part(joint-.045,0,1,.83,0,-rise,0,.5,1,1,1+.016*step+.065*c-.08*u-.115*drop);
    r.g.restore();
    if(storm)for(const x of [44,80,116])motes(r,x,95,c+h,'#e6c7ac',7);
    if(roar)cry(r,80+dx*22,70+dy*18,'#ffb069');
    if(breath){
      const color=s==='corrupted_draconic_spawn'?'#a8fa70':s==='draconic_elder_kin'?'#c5aaff':'#ffbd6c';
      motes(r,80+dx*36,76+dy*21,c+h,color,6);
    }
    if(swipe)r.arc(80,105,56,PI*(1.1-.8*h),PI*(1.1+.65*c+.17*h),'#f4bc7999',2,.49);
    if(drop)motes(r,78,110,drop,'#ffdb84',3);
  };

  animations.crawler=r=>{
    const s=species(r),{row,step,phase,charge:c,hit:h,hurt:u,dx,dy}=r;
    const worm=s==='burrow_matron'||s==='cave_burrower_elite';
    const special=row>=5;
    if(worm&&special&&(c||h)){dig(r,s==='cave_burrower_elite');return}
    const centipede=s==='glimmer_centipede',scorpion=s==='ember_scorpion';
    const queen=s==='cave_mite_queen',puff=s==='mushroom_puffball';
    const burst=puff||special&&(s==='ember_tick'||s==='spore_crawler');
    const charge=special&&(s==='ash_crawler'||scorpion);
    const heavy=queen||s==='rot_beetle';
    const shift=burst||centipede&&special||queen&&row===6?0:reach(r,charge?11:6)*h-4*c-4*u;
    const rise=walk(r)&&!puff?abs(step)*(heavy?1.5:2.7):0;
    const breathe=.023*step-.085*u-.11*exposed(r);
    place(r,shift*dx,shift*dy,charge ? .025*(h-c):0);
    if(worm||burst||puff){
      r.draw(0,0,0,1+(burst ? .085*c:.025*step),1+breathe+(burst ? .14*c-.15*h:.1*c-.1*h));
    }else if(centipede){
      for(let j=0;j<8;j++){
        const wave=sin(phase*2-j*.72);
        const x=80+(j+.5-4)*r.w/8,y=wave*(walk(r)?3:1);
        r.part(j/8,0,min(1,(j+1)/8+.012),1,0,y);
        if(special)r.star(x,67+j*5+y,1+Math.round((c+h)*3),'#9ef3ff');
      }
    }else{
      const hip=heavy ? .74:.70;
      feet(r,hip,scorpion?3:4,rise,heavy?2:3,heavy?3:4,phase*2);
      if(scorpion){
        r.part(0,0,1,.46,0,-rise,.045*step-.11*c+.19*h,.36,1);
        r.part(0,.41,1,hip+.04,0,-rise);
      }else trunk(r,hip,rise,breathe+(queen&&row===6 ? .1*c:-.095*c+.045*h));
    }
    r.g.restore();
    if(queen&&row===6)for(const x of [52,80,108])motes(r,x,130,c+h,'#deed72',3);
    if(burst)motes(r,80,75,c+h,s==='ember_tick'?'#ff9843':'#cced87',8);
    if(centipede&&special)cry(r,80,88,'#b4fcff');
    if(s==='ash_crawler'&&special)motes(r,58,123,c+h,'#ff9656');
    if(s==='glacier_tick'&&special)motes(r,80+dx*31,104+dy*18,c+h,'#95dfff');
    if(s==='verdant_mite'&&special)motes(r,74,76,c+h,'#b8e473');
    if(s==='cave_mite'&&special)motes(r,80+dx*30,110+dy*17,c+h,'#a7e646',3);
  };
})();

