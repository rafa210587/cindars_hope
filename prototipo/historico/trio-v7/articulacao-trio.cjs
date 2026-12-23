// Oficina offline. Coordenadas locais do atlas original (160 px, antes do espelho).
// Cada junta move um grupo de pixels, com transição curta junto à articulação.
module.exports=function articulate(source,kind,row,k,dir){
  if(row===0||row>=4&&(!k||k===8||k===15))return source;
  const back=dir==='up'||dir==='upRight',side=back?-1:1;
  const depth=dir==='up'||dir==='down'?1:dir==='right'?0:.58;
  const bones=[];
  function joint(x,y,rx,ry,dx,dy,angle=0,px=x,py=y){
    bones.push({x,y,rx,ry,dx,dy,px,py,s:Math.sin(angle),c:Math.cos(angle)});
  }
  // Os valores positivos avançam na linha de ataque, os negativos carregam.
  const wind=[0,.16,.36,.58,.79,.95,1,.60,0,0,0,0,0,0,0,0][k];
  const settle=[0,0,0,0,0,0,0,0,0,.72,1,.84,.54,.32,.13,0][k];
  const sweep=[0,.08,.19,.38,.63,.88,1,.24,0,-.86,-1,-.76,-.52,-.27,-.1,0][k];
  let advance=0,lift=0,lean=0;
  if(row===1){
    // A passada vem do deslocamento. Mãos e asas atrasam em relação ao apoio.
    const phase=k*Math.PI/8,stride=Math.sin(phase),lag=Math.sin(phase-.65);
    lift=[1.5,2,2.5][kind]*Math.sin(phase*2);
    lean=.042*stride;
    if(kind===1){
      joint(52,86,34,34,-2*lag,-8*lag,.23*lag,75,87);
      joint(87,75,20,23,2*stride,-5*stride,-.17*stride,80,85);
      joint(56,119,24,18,-3*lag,4*lag,.16*lag,69,110);
    }else for(const s of [-1,1]){
      const arm=s*side*lag;
      joint(80+s*22,103,24,28,arm*(kind===0?5:3),-arm*2,.12*arm,80+s*15,88);
    }
  }else if(row===2||row===3){
    // Percussão curta, absorção e retorno. A base fica plantada.
    const pulse=[0,.45,.88,1,.93,.8,.65,.48,.29,.1,-.07,-.14,-.11,-.06,-.02,0][k]*(row===3?1.36:1);
    advance=-[6,5,3][kind]*pulse;lift=-[2,3,4][kind]*pulse;lean=-.07*pulse;
    if(kind===1){
      joint(102,85,25,23,-5*pulse,-6*pulse,-.23*pulse,84,94);
      joint(52,81,33,31,-3*pulse,-7*pulse,.24*pulse,74,86);
      joint(86,75,20,20,2*pulse,-5*pulse,-.13*pulse,76,86);
    }else for(const s of [-1,1]){
      joint(80+s*21,96,22,26,-s*4*pulse,-5*pulse,s*.16*pulse,80+s*15,86);
    }
  }else if(kind===0){
    if(row===6){
      // Corrupção: mão livre fecha junto ao peito, abre e sofre recuo.
      advance=-3*wind-4*settle;lift=3*wind-settle;
      joint(80-side*24,103,23,24,side*(6*wind-3*settle),-7*wind+4*settle,
        side*.32*sweep,80-side*17,90);
      joint(80+side*24,106,19,24,side*3*wind,4*wind,-side*.2*sweep,80+side*14,90);
    }else{
      // Corte: quadril preso, ombro da lâmina sobe, o braço livre compensa.
      advance=-6*wind+5*settle;lift=2*wind-3*settle;lean=.075*sweep;
      const raised=k>=5&&k<8;
      joint(80+side*22,raised?76:101,23,raised?21:30,side*2*wind,-6*wind+3*settle,
        -side*(raised?.48:.31)*sweep,80+side*14,89);
      joint(80-side*21,103,20,23,side*4*sweep,3*sweep,side*.18*sweep,80-side*16,91);
    }
  }else if(kind===1){
    // As duas asas têm apoios e defasagens próprias. A membrana acompanha
    // o ombro. O pescoço e a cauda recebem impulsos distintos.
    const bite=row===4,fire=row===5;
    const flap=[0,.26,.6,.85,1,.68,.2,-.38,0,.54,.8,.64,.24,-.15,-.1,0][k];
    const spread=fire?wind:bite?flap:-flap;
    joint(52,83,31,30,-3*spread,-8*spread,.24*spread,73,85);
    joint(85,70,23,18,2*spread,-4*spread-2*sweep,-.16*spread,77,86);
    if(bite){
      advance=-4*wind+6*settle;lift=2*sweep;
      joint(101,87,27,25,-5*wind+3*settle,-5*wind+2*side*settle,-.22*sweep,86,91);
      joint(108,96,11,8,0,3*wind,.18*wind,99,92);
    }else if(fire){
      advance=-3*wind-3*settle;lift=5*wind-2*settle;
      joint(83,100,24,20,3*wind,-2*wind);
      joint(98,79,21,23,-3*wind,-4*wind,-.25*wind,85,89);
      joint(98,88,12,9,0,3*wind,.25*wind,89,85);
    }else{
      advance=-4*wind+4*settle;lift=3*wind;lean=-.12*sweep;
      // Enrolar junto à garupa antes da chicotada. De costas a ponta
      // passa acima do dorso, na vista frontal ela cruza abaixo do peito.
      joint(58,113,26,22,-5*wind,-4*wind,.38*wind,68,105);
      joint(back?91:76,back?75:117,31,18,-6*wind+4*settle,
        side*(5*wind+5*settle),side*.38*sweep,66,back?85:107);
    }
  }else if(row===4){
    // Punho de pedra: ombreira recua, tronco comprime após o contato.
    advance=-5*wind+5*settle;lift=4*wind-4*settle;lean=.07*sweep;
    joint(80+side*21,k<8?82:106,22,26,-side*3*wind,-7*wind+3*settle,
      -side*.37*sweep,80+side*12,89);
    joint(80-side*20,99,21,24,side*5*sweep,3*wind,side*.25*sweep,80-side*12,87);
  }else{
    // Reflexo: fecha as placas em torno do núcleo e reabre em dois tempos.
    advance=-2*wind;lift=-4*wind+3*settle;
    for(const s of [-1,1]){
      joint(80+s*19,85,20,19,s*4*wind,-5*wind+s*settle,s*.22*sweep,80+s*10,92);
      joint(80+s*19,101,19,18,s*(-5*wind+4*settle),-4*wind+3*settle,s*.32*sweep,80+s*16,89);
    }
  }
  const cv=document.createElement('canvas');cv.width=cv.height=160;
  const g=cv.getContext('2d'),out=g.createImageData(160,160);
  const src=new Uint32Array(source.getContext('2d').getImageData(0,0,160,160).data.buffer);
  const dst=new Uint32Array(out.data.buffer);
  const dx=advance*(1-.63*depth),dy=side*advance*depth-lift;
  for(let y=0;y<160;y++)for(let x=0;x<160;x++){
    const w=Math.max(0,Math.min(1,(131-y)/27));
    const u=x-w*(dx+lean*(108-y)),v=y-w*dy;
    let sx=u,sy=v;
    for(const b of bones){
      const distance=((u-b.x)/b.rx)**2+((v-b.y)/b.ry)**2;
      if(distance>=1.65)continue;
      // A cabeça acompanha o tronco sem receber os pesos das ombreiras.
      const head=kind===1?1:Math.min(1,Math.max(0,(Math.hypot(u-80,v-(kind===0?84:78))-8)/10));
      const weight=w*head*(kind===1?.72:.63)*Math.min(1,(1.65-distance)/1.35);
      const ax=u-b.px-b.dx,ay=v-b.py-b.dy;
      sx+=weight*(ax*b.c+ay*b.s+b.px-u);
      sy+=weight*(ay*b.c-ax*b.s+b.py-v);
    }
    const i=Math.round(sx),j=Math.round(sy);
    if(i>=0&&i<160&&j>=0&&j<160)dst[y*160+x]=src[j*160+i];
  }
  g.putImageData(out,0,0);return cv;
};
