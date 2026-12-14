// Oito quadros até a soltura, oito de recuperação. Só anima a silhueta e sinais
// locais. Projéteis, clones, zonas e acertos continuam sob controle do combate.
(()=>{
  'use strict';
  const api=globalThis.MovimentosB??={}, {sin,cos,PI,abs}=Math;
  const frost='#a0eeff',voidLight='#e2a4ff',fire='#ffb64c',spore='#c5ea64',ivory='#fff1c8';
  const species=r=>r.id.replace(/^enemy_/,'');
  const exposed=r=>r.row===3?sin(r.k*PI/15):0;
  const intensity=r=>r.charge+r.hit;
  function faded(r,alpha,paint){
    r.g.save();r.g.globalAlpha*=alpha;paint();r.g.restore();
  }
  function orbit(r,x,y,radius,n,color,aspect=1){
    for(let j=0;j<n;j++){
      const a=r.phase+2*PI*j/n;
      r.star(x+radius*cos(a),y+aspect*radius*sin(a),2+(j%2),color);
    }
  }
  // Juntas sobrepostas para manter os pixels do tecido entre cintura e barra.
  function robe(r,x,y,lean,weight,hem){
    const sway=hem*(r.row===1?1:.6);
    for(const side of [-1,1]){
      const up=Math.max(0,side*sway);
      r.part(side<0?0:.485,.69,side<0?.515:1,1,x,y-up*2,
        .055*sway+.035*side*up,.5,0,1,1-up*.06);
    }
    r.part(0,0,1,.735,x,y,lean,.5,1,1,weight);
  }
  function voice(r,x,y,n,color){
    const p=intensity(r);
    if(!p)return;
    for(let j=0;j<n;j++){
      const cx=x+(j-(n-1)/2)*26;
      if(r.hit)r.arc(cx,y,7+23*(1-r.hit),0,2*PI,color,1+r.hit,.65);
      r.star(cx,y,2+4*p,color);
    }
  }
  api.mantle=r=>{
    const {row,phase,step,dx,dy,hurt,charge,hit}=r;
    const id=species(r),moving=row===1,special=row>=5,p=intensity(r);
    const spectral=/ninrorin|haunt|shade|wyrm|lich_shard|dread|whisper|wailer/.test(id);
    const choir=id==='dread_choir',blink=id==='ninrorin_phasewalker';
    const claws=row===4||blink||id==='cinder_shade';
    const pull=id==='cinder_shade'&&special;
    const reach=(claws?7:3)*hit-4*charge-5*hurt;
    const x=dx*reach+(moving?step*2:0);
    const y=dy*reach+(spectral?-5+4*step:-(moving?abs(step)*3:0))-charge*(claws?0:4);
    const lean=dx*(hit*(claws?.09:.045)-charge*.055-hurt*.065)+(moving?.03*step:0);
    const weight=1+.025*step-.14*hurt-.13*exposed(r)+(claws?-.09:.08)*charge;
    const echo=(id==='mirror_adept'||id==='veilkin_witch'||id==='ninrorin_echo_shade')&&row===6;
    if(echo)faded(r,p*.35,()=>{
      for(const side of [-1,1])r.draw(side*(5+p*17),y-1,0,.78,.94);
    });
    const visibility=blink?(special?1-.82*charge:.82+.16*sin(phase*2)):
      id==='night_haunt'?.68+.21*step:1;
    faded(r,visibility,()=>{
      if(id==='corrupt_pseudowyrm'){
        // Cauda espectral em contrafase com a cabeça durante o sopro.
        r.part(0,.56,1,1,x,y,sin(phase+.7)*.14,.5,0);
        r.part(0,0,1,.61,x,y,lean+.055*hit,.5,1,1,weight);
      }else robe(r,x,y,lean,weight,spectral?sin(phase+.6):step);
    });
    const X=80+x,Y=78+y;
    if(id==='frost_wailer')faded(r,.48,()=>{
      for(let j=0;j<4;j++){
        const t=(r.k+4*j)%16;
        r.star(X+dx*(9+t*2),Y-12-t+sin(phase+j)*4,3-t/8,frost);
      }
    });
    if(!special||!p)return;
    faded(r,Math.min(1,2.6*p),()=>{
      if(choir||id==='dread_chorister'||id==='frost_wailer'||id==='ninrorin_phantom'||
        id==='whisper_of_veyraath'||id==='ninrorin_echo_shade'||id==='night_haunt'){
        voice(r,X,Y-10,choir?3:1,/frost|ninrorin/.test(id)?frost:voidLight);
      }else if(id==='gravedelver_runepriest'&&row===6){
        for(let j=0;j<6;j++){
          const a=j*PI/3+phase*.5;
          r.arc(X,Y+9,50*p,a,a+.9,voidLight,3);
        }
      }else if(/lich/.test(id)&&row===6){
        orbit(r,X,125,42*p,id==='corrupted_lich_shard'?2:3,ivory,.22);
      }else if(id==='drow_arcane_adept'&&row===6){
        const a=Math.atan2(dy,dx);
        for(const turn of [-.5,0,.5])r.star(X+cos(a+turn)*36,Y+sin(a+turn)*36,5*p,frost);
      }else if(pull||blink){
        const a=Math.atan2(dy,dx);
        for(const side of [-1,1])r.arc(X,Y,46+side*4,a-.6,a+.6,pull?fire:frost,2);
      }else if(id==='corrupt_pseudowyrm'){
        orbit(r,X+dx*34,Y+dy*34,16-10*p,5,voidLight);
      }else{
        const color=id==='veilkin_pyromancer'?fire:/cold|mirror/.test(id)?frost:voidLight;
        const hands=/pyromancer|void_acolyte/.test(id);
        for(const side of hands?[-1,1]:[1]){
          const cx=X+side*Math.min(37,r.w*.34);
          orbit(r,cx,Y,12-7*p,3,color);r.star(cx,Y,p*5,color);
        }
      }
    });
  };

  api.hover=r=>{
    const {row,step,phase,dx,dy,hurt,charge,hit}=r,id=species(r);
    const ward=id==='gravedelver_warder',leap=id==='crystal_leaper';
    const moving=row===1,p=intensity(r),special=row>=5;
    const reach=hit*(ward&&special?2:7)-charge*4-hurt*5;
    const x=dx*reach,y=dy*reach;
    if(ward){
      robe(r,x,y,moving?.033*step:dx*(hit-charge)*.06,
        1-.09*charge-.12*hurt-.12*exposed(r)+.015*step,moving?step:0);
      if(special&&p){
        const a=Math.atan2(dy,dx);
        r.arc(80+x,87+y,46,a-.85,a+.85,'#eecc86',1+3*p);
      }
      return;
    }
    if(leap){
      const jump=special?16*sin(hit*PI):0;
      for(const side of [-1,1]){
        const stride=moving?side*step:0;
        r.part(side<0?0:.48,.49,side<0?.52:1,1,x,y-jump,
          .09*stride-side*.1*charge,.5,0,1,1-.19*charge-.10*Math.max(0,stride));
      }
      r.part(0,0,1,.59,x,y-jump+charge*5-(moving?3*abs(step):0),0,.5,1,1,
        1+.03*step-.14*hurt-.12*exposed(r)-.13*charge);
      return;
    }
    if(id==='mirrorfin_shoal'){
      for(let j=0;j<3;j++){
        const t=phase*(special?2:1)+j*1.8;
        r.part(0,j/3,1,(j+1)/3,x+cos(t)*4,y+sin(t)*3-4,0,.5,.5,1,1-.11*hurt);
      }
      return;
    }
    const eye=id==='sealed_observer',stone=id==='cracked_golem_shard';
    const bob=step*(eye||stone?2:5)-5;
    const spin=eye||stone?0:(id==='rune_shard'?.16:.06)*step;
    r.draw(x,y+bob,spin,1+.04*charge,1+.02*step-.13*hurt-.12*exposed(r)-.09*charge+.07*hit);
    if(!p)return;
    faded(r,Math.min(1,p*3),()=>{
      if(eye)r.star(80+x,72+y+bob,8*p,ivory);
      else if(stone)orbit(r,80+x,119+y,46-20*charge,5,ivory,.3);
      else if(id==='starfall_remnant')orbit(r,80+x,82+y,50-30*p,7,'#ffc27a',.6);
      else if(id==='rune_shard')orbit(r,80+x,82+y,34,4,voidLight);
      else orbit(r,80+x,82+y,id==='frost_wisp'?18+26*p:42-29*p,6,frost);
    });
  };

  api.tendril=r=>{
    const {row,step,phase,dx,dy,hurt,charge,hit}=r,id=species(r);
    const p=intensity(r),roots=id==='rootsnare',ceiling=id==='gloomspine_lurker';
    const gate=id==='abyssal_gatekeeper',fungal=id==='fungal_spreader',chargeLine=id==='reality_render';
    const moving=row===1,buried=roots&&row===5,grab=ceiling&&row===5;
    const shift=hit*(chargeLine?8:4)-4*charge-hurt*4;
    const x=shift*dx,y=shift*dy+(fungal?step*4-6:grab?hit*8-11*charge:0);
    const swell=(id==='spore_amalgam'||id==='rotcap_cluster')?.085:.03;
    const height=1+.021*step-.12*exposed(r)-.09*hurt+hit*.065-charge*(buried?.48:.08);
    // As pontas se abrem antes do golpe, mantendo a junção com a base.
    const top=roots||id==='emberroot_horror'||chargeLine;
    const split=top?.62:.46;
    const anchorY=y+(top?(1-height)*(1-split)*96:0);
    for(let j=0;j<3;j++){
      const flex=sin(phase+j*1.7)*(moving?.07:.042)+(j-1)*(.06*charge-.10*hit);
      r.part(Math.max(0,j/3-.015),top?0:split-.03,Math.min(1,(j+1)/3+.015),top?split+.03:1,
        x,anchorY,flex,.5,top?1:0,1+swell*charge,height);
    }
    r.part(0,top?split-.025:0,1,top?1:split+.025,x,anchorY,0,.5,top?0:1,1+swell*charge,height);
    if(!p)return;
    faded(r,Math.min(1,p*3),()=>{
      if(gate&&row===5){
        for(const sign of [-1,1])r.arc(80+sign*44,84,p*14,0,2*PI,voidLight,3,1.65);
      }else if(gate&&row===6)orbit(r,80,119,61-15*charge,9,voidLight,.36);
      else if(id==='void_tendril_watcher')r.star(80+x,68+y,10*p,voidLight);
      else if(id==='emberroot_horror')orbit(r,80+x,60+y,32,4,fire,.55);
      else if(fungal||id==='rotcap_cluster'||id==='spore_amalgam')orbit(r,80+x,92+y,48-23*charge,7,spore);
      else if(chargeLine)r.arc(80+x,80+y,40,-1.1,1.1,voidLight,3);
    });
  };

  api.soft=r=>{
    const {row,step,phase,dx,dy,hurt,charge,hit}=r,id=species(r);
    const king=id==='meteor_ooze_king',slug=id==='magma_slug',special=row===5;
    const diving=id==='burrowing_maggot'&&special;
    const travel=row===1,thrust=hit*7-charge*4-hurt*5;
    const x=thrust*dx,y=thrust*dy;
    if(king){
      r.draw(x,y,0,1+.055*charge-.025*step,1+.04*step-.19*charge+.10*hit-.14*hurt-.16*exposed(r));
      if(special&&intensity(r))orbit(r,80,120,50,3,voidLight,.23);
      return;
    }
    // Onda de contração da cauda até as mandíbulas, pivôs junto ao piso.
    for(let j=0;j<5;j++){
      const wave=sin(phase*(id==='void_brood_larva'?2:1)-j*1.1);
      const height=1+(travel?.068:.023)*wave-.12*hurt-.12*exposed(r)
        -(diving?.55:.1)*charge+.1*hit*j/4;
      r.part(Math.max(0,j*.2-.012),0,Math.min(1,(j+1)*.2+.012),1,
        x,y-(travel?Math.max(0,wave)*2:0),0,.5,1,1,height);
    }
    if(!special||!intensity(r))return;
    if(slug)orbit(r,80-dx*28,130,20,4,fire,.34);
    else if(id==='pale_grub')voice(r,80+dx*26,90+dy*21,1,ivory);
    else orbit(r,80,120,42,5,diving?'#c1a482':voidLight,.24);
  };
})();
