/* Estudo do Brumdar. Medidas na grade de 96 px do desenho aprovado.
   Os dois lados do corpo têm encaixes próprios. A câmera gira em passos de 45°. */
globalThis.Manequim=(()=>{
  'use strict';
  // Frente, diagonal frontal, perfil, costas e diagonal traseira.
  // Ombros e cintura medidos no piso da célula neutra.
  const views=[
    {shoulders:[[30,41],[69,41]],belt:[49,60],width:17,head:[49,34],outline:[30,10,68,10,67,34,62,39,60,53,49,56,39,53,36,38,30,34]},
    {shoulders:[[33,42],[65,44]],belt:[49,60],width:16,head:[48,34],outline:[31,13,66,12,70,37,59,37,56,48,50,55,36,56,31,51]},
    {shoulders:[[44,46],[53,48]],belt:[48,64],width:16,head:[48,35],outline:[27,15,61,15,62,40,53,40,47,45,45,53,41,57,40,60,31,60,27,55]},
    {shoulders:[[32,40],[69,40]],belt:[50,61],width:18,head:[50,34],outline:[34,12,66,12,69,33,62,39,61,58,41,58,38,37,34,35]},
    {shoulders:[[33,42],[57,44]],belt:[47,62],width:17,head:[48,34],outline:[28,11,72,11,72,54,66,55,65,42,60,39,54,39,50,43,45,49,44,58,38,58,38,51,35,56,30,56,30,46,32,34]}
  ];
  const round=Math.round;
  // Multiplicadores em relação às medidas de cada atlas. Não alteram a passada.
  const defaults={legs:1,chest:1,waist:1,hem:1,arms:1};
  const profiles={
    player:{legs:1.1,chest:1.03,waist:1.08,hem:1.04,arms:1.08},
    npc_brumdar:{legs:1.27,chest:1,waist:1.06,hem:1.16,arms:1.16},
    // Ajustes sobre as medidas do atlas de cada morador.
    npc_alaric:{legs:1.08,waist:1.05},npc_dagna:{legs:1.16,arms:1.12,hem:1.05},
    npc_gurd:{arms:1.12,waist:1.08,legs:1.19},npc_hund:{arms:1.09,legs:1.15},
    npc_hess:{legs:1.15,waist:1.06,arms:1.08},npc_gruta:{legs:1.1,hem:.92},
    npc_orlan:{waist:.93,legs:1.12},npc_mella:{hem:.92,arms:1.04},
    npc_pip:{legs:1.09,arms:1.05},npc_nimble:{legs:1.12,waist:1.05},
    npc_corvus:{hem:.95,arms:1.08},npc_velorin:{hem:.96,arms:1.06},
    npc_eiran:{chest:1.05,legs:1.08},npc_sael:{legs:1.12,arms:1.08},
    npc_savra:{legs:1.09,waist:1.06},npc_sylveth:{chest:1.06,legs:1.08,hem:.96},
    npc_liora:{arms:1.06,hem:.94},npc_thalindra:{arms:1.04,hem:.96},
    npc_yael:{legs:1.12,arms:1.06},npc_maelor:{legs:1.1,waist:1.06},
    npc_mirela:{legs:1.09,waist:1.05},npc_mara:{arms:1.06,hem:.97},
    npc_ozzra:{legs:1.1,chest:1.04},npc_renko:{legs:1.07,waist:1.05},
    npc_tibbet:{arms:1.06,hem:.94},npc_tovin:{legs:1.12,arms:1.08},
    npc_zrix:{arms:1.08,hem:.96},npc_vaalara_wanderer_01:{arms:1.06,hem:1.07},
    npc_nymiriano:{arms:1.08,hem:.96}
  };
  function proportions(key,overrides){
    const result={...defaults,...profiles[key]};
    for(const k of Object.keys(defaults)){
      const value=overrides?.[k];
      if(Number.isFinite(value))result[k]=Math.min(1.4,Math.max(.8,value));
    }
    return result;
  }
  const add=(a,x,y)=>[round(a[0]+x),round(a[1]+y)];
  const middle=(a,b,f)=>add(a,(b[0]-a[0])*f,(b[1]-a[1])*f);
  // A junta fica dentro das duas peças adjacentes mesmo em flexão.
  function tile(ctx,sheet,uv,point,w,h,mirror=false,angle=0,shape='round'){
    const [row,x,y,sw,sh]=uv;
    ctx.save();ctx.translate(...point);if(angle)ctx.rotate(angle);if(mirror)ctx.scale(-1,1);
    ctx.beginPath();
    if(shape==='round')ctx.ellipse(0,0,w/2,h/2,0,0,Math.PI*2);
    else ctx.roundRect(-w/2,-h/2,w,h,Math.min(3,w/3,h/3));
    ctx.clip();ctx.drawImage(sheet,x,y+row*96,sw,sh,-w/2,-h/2,w,h);ctx.restore();
  }
  function bone(ctx,sheet,uv,a,b,w,mirror=false){
    const dx=b[0]-a[0],dy=b[1]-a[1];
    tile(ctx,sheet,uv,middle(a,b,.5),w,Math.round(Math.hypot(dx,dy))+w*.75,mirror,Math.atan2(-dx,dy),'bar');
  }
  // O mesmo contato da rotina governa o golpe e a inspeção. O minério
  // tem uma única origem, com os punhos nos lados opostos da pedra.
  function rig(p,row,flip,work){
    const v=views[row],dir=flip?-1:1;
    const x=round(p.hip[0]*.65),y=round(-p.hip[1]-(p.back?25:24));
    const pos=([u,w])=>[48+(u-48)*dir+x,w-y];
    const belt=pos(v.belt),head=add(pos(v.head),p.head[0]-p.chest[0],[1,0,-2,0,0][row]);
    const u=work?.contact||0;
    const ore=work?.row===16?add(belt,p.dx*(19+4*u),p.dy*3-5*u):null;
    const lean=work?round(p.dx*4*u):0;
    head[0]+=lean;
    const limbs=p.limbs.map(l=>{
      const right=row===0?l.s<0:row===3?l.s>0:l.near;
      const shoulder=add(pos(v.shoulders[+right]),round((p.chest[0]-p.hip[0])*.75)+lean,-1);
      const sign=right?dir:-dir;
      const swing=(l.hand[0]-p.hip[0]-p.dx*4+l.s*p.dy*14);
      const target=add(shoulder,sign*(row===2?0:1)+p.dx*4+swing*.95,22+Math.min(3,l.hand[1]-p.hip[1]-3)*.5);
      // O punho sobe nas pontas do arco, em vez de esticar a manga do anão.
      if(p.walk){
        const reach=target[0]-shoulder[0];
        const radius=l.near?24:22;
        target[1]=shoulder[1]+round(Math.sqrt(Math.max(0,radius*radius-reach*reach)));
      }
      const hammer=work&&!ore&&l.s===(p.dx<-.1?-1:1);
      if(ore){
        target[0]=ore[0]-round(l.s*p.dy*8);
        target[1]=ore[1]+round(l.s*p.dx*3);
        // Ao envolver a pedra, o ombro avança sob a gola antes de
        // estender o braço além dos dois segmentos de 13 px.
        const reach=Math.hypot(target[0]-shoulder[0],target[1]-shoulder[1]);
        if(reach>26){
          const socket=middle(target,shoulder,26/reach);
          shoulder[0]=socket[0];shoulder[1]=socket[1];
        }
      }else if(hammer){
        const reach=row===1?10:row===4?16:23;
        target[0]=shoulder[0]+round(p.dx*(reach-4*u)+sign*(1-Math.abs(p.dx))*6);
        target[1]=shoulder[1]+round(row===1?17+7*u:6+13*u);
      }
      // Flexão perpendicular à linha ombro–punho. A profundidade reduz
      // a abertura aparente de frente e a luva fecha o arco no retorno.
      const dx=target[0]-shoulder[0],dy=target[1]-shoulder[1];
      const span=Math.max(1,Math.hypot(dx,dy));
      const bend=ore||hammer?Math.sqrt(Math.max(4,13*13-span*span/4)):4+dx*p.dx*.13;
      const pole=ore||hammer?-Math.sign(dx):Math.abs(p.dx)>.1?-p.dx:sign*.45;
      const elbow=add(middle(shoulder,target,.5),pole*bend*dy/span,-pole*bend*dx/span);
      const root=add(belt,sign*(row===2?2:7),6);
      const side=row===2,diagonal=row===1||row===4;
      const foot=[48+round(l.foot[0]*(side?1.15:1.05)+sign*(diagonal?3:side?0:2)),86+round(l.foot[1]*(diagonal?.68:.8))];
      // A fase de balanço já está na pose do Piloto. Conserve a flexão
      // projetada, inclusive quando a bota passa sob o avental.
      const flex=l.knee[0]-(l.thigh[0]+l.foot[0])*.5;
      const knee=add(middle(root,foot,.5),flex,-1-Math.abs(flex)*.23);
      return {shoulder,elbow,hand:target,root,foot,knee,near:l.near,right,z:l.foot[2],roll:l.roll,hammer};
    });
    return {limbs,belt,head,ore};
  }
  function paint(ctx,a,sheet,p,options={},work,art){
    const row=Math.floor(a.frame/5),v=views[row],flip=a.flip;
    const {limbs,belt,head,ore}=rig(p,row,flip,work);
    const dims=proportions(a.key,options.proportions);
    const chest=round(v.width*dims.chest),waist=round(v.width*dims.waist),hem=round(v.width*dims.hem);
    const outfit=options.outfit||'forge',plate=outfit==='steel',plain=outfit==='shirt';
    const show=k=>!options.only||k===options.only;
    const piece=(...args)=>tile(ctx,sheet,...args);
    const segment=(...args)=>bone(ctx,sheet,...args);
    const metal=[2,46,42,15,13],cloth=[2,53,70,10,9];
    function leg({root,knee,foot,roll}){
      if(show('legs')){
        segment(cloth,root,knee,round(15*dims.legs));
        segment([0,35,76,10,7],knee,middle(knee,foot,.74),round(13*dims.legs));
      }
      if(show('boots')){
        const toe=add(foot,p.dx*3,0);
        const uv=row===0?[0,33,81,16,11]:row===3?[3,36,80,14,11]:row===2?[2,23,78,18,11]:row===1?[1,34,80,16,11]:[4,30,79,15,12];
        piece(uv,toe,(row===2?18:16)+round((dims.legs-1)*9),12,flip,p.dx*roll*.11,'bar');
        if(plate)piece(metal,knee,round(11*dims.legs),8,flip);
      }
    }
    function prop(point){
      if(!art||options.only)return;
      // Centro da empunhadura medido em cada célula de 32 px.
      const grip=ore?[16,22]:[[14,15],[15,15],[15,17],[15,17],[15,15],[14,15]][work.frame];
      ctx.save();ctx.translate(...point);
      ctx.scale(p.dx<-.1||row===0?-1.2:1.2,1.2);
      if(!ore)ctx.rotate(.25+work.contact*.48);
      ctx.drawImage(art,work.frame*32,work.row*32,32,32,-grip[0],-grip[1],32,32);
      ctx.restore();
    }
    function arm({shoulder,elbow,hand,right,hammer}){
      const mirror=right===flip;
      const width=round(12*dims.arms);
      if(show('arms')){
        segment([0,65,45,12,12],middle(shoulder,elbow,.22),elbow,width,mirror);
        piece([0,66,49,10,8],elbow,width-1,width-1,mirror);
        if(plate)segment(metal,shoulder,middle(shoulder,elbow,.65),13,mirror);
      }
      if(show('shoulders')){
        const cap=width+(row===2?4:row===1||row===4?3:2);
        piece(cloth,add(shoulder,0,2),cap,17,mirror);
        if(!plain){
          const uv=row===0?[0,63,34,13,12]:row===1?[1,59,37,14,12]:row===3?[3,62,34,14,11]:row===4?[4,51,39,14,12]:metal;
          piece(uv,shoulder,cap+(plate?2:0),plate?16:14,mirror);
        }
      }
      if(show('gloves')){
        segment(plate?metal:[0,65,55,12,12],middle(elbow,hand,.28),hand,width-1,mirror);
        if(hammer)prop(hand);
        piece([0,65,61,11,10],hand,width-1,12,mirror);
      }
    }
    const body=()=>{
      if(show('torso')){
        ctx.save();ctx.translate(...belt);ctx.beginPath();
        ctx.moveTo(-chest,-22);ctx.lineTo(chest,-22);
        ctx.quadraticCurveTo(waist-2,-10,waist,0);
        ctx.quadraticCurveTo(hem+1,8,hem-1,13);ctx.quadraticCurveTo(0,17,1-hem,13);
        ctx.lineTo(-waist,0);ctx.quadraticCurveTo(2-waist,-10,-chest,-22);
        ctx.closePath();ctx.clip();ctx.translate(-belt[0],-belt[1]);
        const span=Math.max(chest,waist,hem);
        piece(cloth,add(belt,0,-4),span*2+4,40,flip,0,'bar');
        if(!plate&&!plain&&row>0){
          piece([3,38,50,23,10],add(belt,0,-10),span*2,21,flip,0,'bar');
          piece([3,38,64,22,11],add(belt,0,8),span*2,16,flip,0,'bar');
        }
        if(plate){
          for(let i=0;i<5;i++)piece([2,47,44,13,9],add(belt,0,-17+i*7),span*2+4,13,flip,0,'bar');
        }else if(!plain){
          for(const s of [-1,1])segment([0,36,48,3,10],add(belt,s*10,-20),add(belt,s*9,-1),4);
          if(row===0)piece([0,34,50,30,27],add(belt,0,3),2*hem,27,flip,0,'bar');
        }
        ctx.restore();
      }
      if(show('belt')){
        if(row!==0||plain||plate)piece([3,40,61,19,7],belt,waist*2,7,flip,0,'bar');
        if(!plate&&!plain){
          const uv=[[0,39,62,22,17],[1,34,62,18,16],[2,31,64,13,14],[3,40,62,20,11],[4,30,61,16,14]][row];
          piece(uv,add(belt,p.dx*7,9),round((row===2?16:19)*dims.hem),row===3?13:17,flip,0,'bar');
        }
        if(row<3)piece([0,44,55,12,10],add(belt,p.dx*12,0),row===2?7:11,10,flip);
      }
    };
    function hair(){
      if(!show('braids'))return;
      if(row===2){
        // A mecha de perfil continua atrás da ombreira até a presilha.
        ctx.save();ctx.translate(...head);if(flip)ctx.scale(-1,1);
        ctx.drawImage(sheet,59,2*96+23,14,34,11,-12,14,34);
        ctx.restore();
      }
      if(row===1){
        const root=add(head,(flip?-1:1)*12,-5);
        const tip=add(root,(flip?-1:1)*(5+2*Math.sin(p.phase)),17);
        segment([2,63,32,5,19],root,tip,6,flip);
        piece([2,65,51,5,5],tip,6,6,flip);
      }
    }
    function face(){
      const fringe=row>=3?'braids':'beard';
      if(!show('head')&&!show(fringe))return;
      ctx.save();ctx.translate(...head);if(flip)ctx.scale(-1,1);
      ctx.translate(-v.head[0],-v.head[1]);
      ctx.beginPath();for(let j=0;j<v.outline.length;j+=2)ctx.lineTo(v.outline[j],v.outline[j+1]);
      ctx.closePath();ctx.clip();
      const seam=[39,39,40,34,34][row];
      if(show('head'))ctx.drawImage(sheet,27,row*96+8,45,seam-8,27,8,45,seam-8);
      if(show(fringe))ctx.drawImage(sheet,27,row*96+seam,45,60-seam,27,seam,45,60-seam);
      ctx.restore();
    }
    // No mapa, filtre apenas a redução. Com zoom, desenhe as peças na
    // resolução da câmera sem interpolar as bordas da folha de 96 px.
    ctx.save();ctx.imageSmoothingEnabled=!!a.world&&(ctx.getTransform?.()?.a??1)<1;
    limbs.slice().sort((a,b)=>a.z-b.z).forEach(leg);
    if(options.armor){
      // Projeta a roupa do protagonista nas juntas do anão. A escala converte
      // unidades do Piloto em pixels do atlas, sem deformar a fivela.
      const scale=1.5;
      const project=q=>[round(q[0]/scale),round(q[1]/scale)];
      const pose={...p,head:project(head),hip:project(belt),chest:project(add(belt,0,-17)),
        limbs:limbs.map((l,i)=>({...p.limbs[i],shoulder:project(l.shoulder),
          elbow:project(l.elbow),hand:project(l.hand),near:row===0||row!==3&&l.near}))};
      const costume={equipped:true,arm:round(4*dims.arms),forearm:round(3.6*dims.arms),
        chest:round(chest/scale),depth:round(chest/scale),waist:round(waist/scale),
        tabard:8,hem:11,hemScale:hem/(waist+4),palm:round(3.6*dims.arms)};
      const opt={...options.armor,costume,action:p.walk?'walk':'idle',portrait:()=>{}};
      function layer(name){
        ctx.save();ctx.scale(scale,scale);ctx.translate(-80,-104);
        Oficina.paint(ctx,null,opt,a.stepFrame||0,name,pose);ctx.restore();
      }
      layer('bracos');layer('roupa');hair();layer('frente');face();
      ctx.restore();return;
    }
    const front=l=>row===0||row!==3&&l.near;
    if(ore&&p.back)prop(ore);
    limbs.filter(l=>!front(l)).forEach(arm);
    body();hair();
    if(work)face();
    if(ore&&!p.back)prop(ore);
    limbs.filter(front).forEach(arm);
    if(!work)face();
    if(options.bones){
      ctx.strokeStyle='#ffe684';ctx.lineWidth=.75;
      for(const l of limbs)for(const chain of [[head,l.shoulder,l.elbow,l.hand],[head,belt,l.root,l.knee,l.foot]]){
        ctx.beginPath();for(const q of chain)ctx.lineTo(...q);ctx.stroke();
      }
    }
    ctx.restore();
  }
  return {paint,rig,proportions,hasProfile:key=>Object.hasOwn(profiles,key)};
})();
