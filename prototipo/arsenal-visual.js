/* Geometria da arma em pixels do mundo. O mesmo perfil comanda mão, recuperação e rastro. */
(() => {
  'use strict';
  const bows=globalThis.ArcosVisuais||(typeof require==='function'?require('./arcos-visuais.js'):null);
  const profiles={
    sword:{gesture:'swing',reach:32,wind:.24,contact:.48,recover:.34,arc:1.85},
    axe:{gesture:'swing',reach:27,wind:.34,contact:.55,recover:.43,arc:2.50},
    dagger:{gesture:'brace',reach:15,wind:.18,contact:.37,recover:.25,arc:.26},
    spear:{gesture:'brace',reach:40,wind:.28,contact:.49,recover:.38,arc:.09},
    hammer:{gesture:'swing',reach:28,wind:.41,contact:.61,recover:.47,arc:2.85},
    shovel:{gesture:'swing',reach:30,wind:.30,contact:.47,recover:.40,arc:1.19},
    staff:{gesture:'invoke',reach:33,wind:.29,contact:.51,recover:.44,arc:.73},
    wand:{gesture:'invoke',reach:15,wind:.17,contact:.42,recover:.32,arc:1.3},
    bow:{gesture:'bow',reach:24,wind:.49,contact:.74,recover:.58,arc:.32},
    unarmed:{gesture:'brace',reach:8,wind:.16,contact:.35,recover:.24,arc:0}
  };
  const materials={
    silver:['#82989e','#eef8ef'],steel:['#687d91','#d3e1eb'],iron:['#6c7574','#c0c7bd'],
    mithril:['#47888b','#b5ffff'],meteoric:['#78688c','#ffc6a1'],wood:['#785338','#d3a25d'],
    oak:['#60482e','#d1ad6a'],copper:['#995537','#ffb979'],blackstone:['#4f4159','#b497c9'],
    bromecian:['#536378','#dbba7e'],fire:['#a84a2b','#ffbd63'],frost:['#457e96','#aef7ff'],
    apprentice:['#644e80','#d9b8ff'],simple:['#7e6348','#e6bf82'],basic:['#735139','#d4b171']
  };
  const types={1:'sword',2:'spear',3:'axe',4:'bow',5:'staff',6:'dagger',7:'hammer',8:'hammer',100:'hammer',101:'wand',102:'shovel'};
  const dirs={right:[1,0],downright:[.707,.707],down:[0,1],downleft:[-.707,.707],left:[-1,0],upleft:[-.707,-.707],up:[0,-1],upright:[.707,-.707]};
  const clamp=v=>Math.max(0,Math.min(1,v));
  const smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
  const profileCache=new Map();
  // Antecipação do punho e ultrapassagem da cabeça da arma após o contato, em radianos.
  const wrist={axe:[.20,.54],hammer:[.24,.69],shovel:[-.27,.34],spear:[.19,-.12],
    dagger:[-.22,.18],staff:[-.34,-.32],wand:[.42,-.49],unarmed:[.12,.09]};
  function weapon(id='unarmed'){
    if(profileCache.has(id))return profileCache.get(id);
    const words=id.split('_'),data=globalThis.AventuraDados?.weapons?.[id];
    const family=types[data?.type]||((words[1]==='tool'?'shovel':words[1]) in profiles?(words[1]==='tool'?'shovel':words[1]):'unarmed');
    const material=words.at(-1),bow=family==='bow'?(bows.models[material]||bows.models.basic):undefined;
    const colors=bow?[bow.limb,bow.edge]:materials[material]||materials.iron;
    const w={...profiles[family],family,colors,bow,material};
    // Os gestos antigos ainda servem às técnicas especiais. O ataque comum usa o rig equipado.
    if(id.startsWith('weapon_crossbow_'))Object.assign(w,{wind:.32,contact:.55,recover:1.32});
    if(id.startsWith('weapon_flail_'))Object.assign(w,{wind:.37,contact:.55,recover:.74});
    if(id.startsWith('weapon_mace_'))Object.assign(w,{wind:.29,contact:.48,recover:.64});
    profileCache.set(id,w);return w;
  }
  // Encurta gestos quando o próximo ataque já ficaria disponível durante o retorno.
  function swingRate(event){
    if(!event?.recovery)return 1;
    const span=weapon(event.art).recover*(event.kind==='heavy'?1.7:1);
    return globalThis.HeroiEquipado&&globalThis.ForjaJogo?.model(event.art)?span/event.recovery:Math.max(1,span/event.recovery);
  }
  function motion(id,heavy,age,charging=false){
    const w=weapon(id),duration=w.recover*(heavy?1.70:1),t=charging?Math.min(w.wind,age*1.35):clamp(age/duration);
    const prepared=smooth(t/w.wind),swing=smooth((t-w.wind)/(w.contact-w.wind)),returning=smooth((t-w.contact)/(1-w.contact));
    const strength=heavy?1.23:1,drive=(swing-returning)*strength;
    const after=smooth((t-w.contact)/.14);
    const rotation=w.family==='bow'?((-w.arc*(.43+prepared*.57))*(1-swing)+w.arc*.43*swing)*(1-returning)-.40*returning:
      -w.arc*(.43+prepared*.57)*(1-swing)+w.arc*.54*after*(1-returning)-.40*returning;
    const wristPath=wrist[w.family];
    const flourish=wristPath?(t<w.contact?wristPath[0]*Math.sin(Math.PI*smooth(t/w.contact)):
      wristPath[1]*Math.sin(Math.PI*Math.sqrt(returning))*(1-returning)):0;
    const gestureTime=t<w.wind?.30*prepared:t<w.contact?.30+.38*swing:.68+.32*returning;
    return {w,t,duration,rotation:(rotation+flourish)*strength,drive,gestureTime,active:charging||age<duration};
  }
  function line(c,col,width,pts){
    c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...pts[0]);for(const v of pts.slice(1))c.lineTo(...v);c.stroke();
  }
  function polygon(c,col,pts){
    c.fillStyle=col;c.beginPath();c.moveTo(...pts[0]);for(const v of pts.slice(1))c.lineTo(...v);c.closePath();c.fill();
  }
  function blade(c,base,light,points){
    polygon(c,'#30272a',points);c.save();c.scale(.92,.72);polygon(c,base,points);c.restore();
    const tip=points.reduce((a,b)=>b[0]>a[0]?b:a);line(c,light,1,[[points[0][0],-1],[tip[0]-2,tip[1]]]);
  }
  function mountPoint(w,dir,step=0,secondary=false){
    const belt=w.family==='dagger'||w.family==='wand',side=dir.includes('left')?-1:1;
    const facingBack=dir.includes('up'),lateral=dir==='right'||dir==='left';
    const mirrored=(secondary?-1:1)*side;
    const broad=w.family!=='sword'&&!belt;
    const dx=mirrored*(belt?.46:broad?.59:-.61),dy=belt?.89:broad?-.81:.79;
    const angle=Math.atan2(dy,dx),length=w.family==='sword'?-16:w.family==='dagger'?-3:w.family==='bow'?0:broad?-10:0;
    return {x:(lateral?-side*6:0)+(belt?mirrored*(facingBack?7:8):0)+length*dx,
      y:-22+(belt?8:0)+step+length*dy,angle,size:belt?.80:.88};
  }
  // Empunhadura do cel em tensão, em pixels nativos relativos às solas.
  const bowHands={right:[29,-42],downright:[23,-32],down:[1,-25],downleft:[-23,-32],
    left:[-29,-42],upleft:[-23,-48],up:[0,-55],upright:[23,-48]};
  function bowHand(dir){return globalThis.ArcoCorpo?.release(dir)?.grip||bowHands[dir]||bowHands.right;}
  function arrowFlight(c,ev,age,W,H,release,flight,colors,spread=0,contact=null,style='',start=null){
    const progress=(age-release)/flight;if(progress<0||progress>1.00001)return;
    const x=ev.x*W,y=ev.y*H,height=ev.actorHeight||42;
    const dx=(ev.tx-ev.x)*W,dy=(ev.ty-ev.y)*H,dir=globalThis.PersonagemAnimado.heading(dx,dy);
    const hand=bowHand(dir),nock=globalThis.ArcoCorpo?.release(dir)?.nock;
    const scale=height/66,hx=hand[0]*scale,hy=hand[1]*scale;
    let ox=x+hx,oy=y+hy,releaseAngle,heldLength=20*height/42;
    if(nock){
      const nx=nock[0]*scale,ny=nock[1]*scale,draw=Math.hypot(hx-nx,hy-ny)||1;
      heldLength=Math.max(heldLength,draw+4*height/42);releaseAngle=Math.atan2(hy-ny,hx-nx);
      ox=x+nx+(hx-nx)*heldLength/draw;oy=y+ny+(hy-ny)*heldLength/draw;
    }
    if(ev.recovery&&!start&&globalThis.HeroiEquipado){
      const grip=HeroiEquipado.geometry(ev,dir,weapon(ev.art).wind,W,H);
      if(grip){ox=grip.tipX;oy=grip.tipY;heldLength=grip.reach;releaseAngle=grip.angle;}
    }
    if(start){ox=start.x*W;oy=start.y*H-17;}
    const endX=(contact?.x??ev.tx)*W,endY=(contact?.y??ev.ty)*H-17;
    const dist=Math.hypot(endX-ox,endY-oy),angle=Math.atan2(endY-oy,endX-ox)+(contact?0:spread);
    const length=heldLength,at=dist*progress;
    const turn=start||releaseAngle==null?0:Math.atan2(Math.sin(releaseAngle-angle),Math.cos(releaseAngle-angle))*(1-smooth(progress/.3));
    c.save();c.translate(ox+at*Math.cos(angle),oy+at*Math.sin(angle));c.rotate(angle+turn);
    if(style==='charged'||style==='pierce')line(c,style==='charged'?'#d59c4d':'#a6d3de',2,[[-length-6,0],[-2,0]]);
    bows.arrow(c,-length,0,1,0,length,style==='barb'?'#b65351':colors[1]);
    if(ev.element&&typeof Encanto!=='undefined'){
      Encanto.make(c,ev.element,Math.floor(age/24))?.arrow([0,0],1,0,at);
      if(ev.echo)line(c,'#c49aff',1,[[-length,4],[0,4]]);
    }
    c.restore();
  }
  function placement(p){
    const m=p.strike,w=m.w,[dx,dy]=dirs[p.dir],side=dx<0?-1:1;
    const seat=mountPoint(w,p.dir,p.carryStep||0,p.offhand);
    const grip=p.hand||[0,-27],aim=Math.atan2(dy,dx);
    const angle=w.family==='bow'?aim:aim+m.rotation*side;
    const drive=!p.stance&&['spear','dagger','unarmed'].includes(w.family)?m.drive*(w.family==='spear'?8:4):0;
    const actorScale=42/(p.stance||w.family==='sword'?globalThis.QuadrosPersonagem[p.key].height:w.family==='bow'?66:67);
    const x=grip[0]*actorScale+drive*Math.cos(angle),y=grip[1]*actorScale+drive*Math.sin(angle);
    if(!p.transition)return {x,y,angle,size:1,exposed:1};
    const u=p.transition.grip,arc=Math.sin(Math.PI*u),reach=w.family==='sword'?13:w.family==='dagger'?6:4;
    const diff=Math.atan2(Math.sin(angle-seat.angle),Math.cos(angle-seat.angle));
    return {x:seat.x+(x-seat.x)*u-Math.cos(seat.angle)*reach*arc,
      y:seat.y+(y-seat.y)*u-Math.sin(seat.angle)*reach*arc,
      angle:seat.angle+diff*u,size:seat.size+(1-seat.size)*u,exposed:u};
  }
  function held(c,p,height){
    const m=p.strike;if(!m)return;
    const at=placement(p);c.save();c.scale(height/42,height/42);c.translate(at.x,at.y);c.rotate(at.angle);c.scale(at.size,at.size);
    c.lineCap='square';c.lineJoin='round';
    if(m.w.bow){
      const pose=p.archery;
      const followsHand=pose&&at.exposed>.98&&(pose.attached||pose.tension>.05);
      let nock=null;
      if(followsHand){
        const dx=pose.nock[0]*42/66-at.x,dy=pose.nock[1]*42/66-at.y;
        const cos=Math.cos(at.angle),sin=Math.sin(at.angle);
        nock=[(dx*cos+dy*sin)/at.size,(-dx*sin+dy*cos)/at.size];
      }
      bows.paint(c,m.w.bow,pose?.tension||0,nock,!!(followsHand&&pose.attached),pose?.vibration||0);
      c.restore();return;
    }
    if(at.exposed<1&&['sword','dagger'].includes(m.w.family)){
      c.beginPath();c.rect(-14,-12,18+m.w.reach*at.exposed,24);c.clip();
    }
    weaponShape(c,m.w);
    c.restore();
  }
  function weaponShape(c,w){
    const {family,colors:[base,light],reach}=w;
    if(family==='bow'){
      bows.paint(c,w.bow);
    }else if(family==='unarmed'){c.fillStyle='#734234';c.fillRect(0,-3,7,6);c.fillStyle='#e1a26b';c.fillRect(1,-3,6,4);}
    else if(family==='sword'){
      polygon(c,'#302c2d',[[4,-2],[7,-3],[reach-6,-1.9],[reach+1,0],[reach-6,2],[7,2.7],[4,2]]);
      polygon(c,base,[[5,-1.5],[8,-2],[reach-5,-1.1],[reach,0],[8,1.8],[5,1.5]]);
      polygon(c,light,[[7,-1.8],[reach-6,-1.1],[reach,0],[8,.15]]);
      line(c,'#665340',1,[[8,1],[20,.45]]);
      line(c,'#493326',3,[[5,-4.5],[4,0],[5,4.5]]);line(c,'#d3aa68',1,[[5,-4.5],[3.5,0],[5,4.5]]);
      line(c,'#493226',3,[[-6,0],[3,0]]);line(c,'#a87a50',1,[[-5,-1],[2,-1]]);
      line(c,base,3,[[-6,-1],[-6,1]]);
    }else if(family==='dagger'){
      blade(c,base,light,[[4,-2],[8,-3],[reach-5,-2],[reach,0],[reach-6,2],[4,3]]);
      line(c,'#8e693d',3,[[4,-4],[4,4]]);line(c,'#573d30',3,[[-3,0],[3,0]]);
    }else if(family==='wand'){
      blade(c,'#8c6341','#d6ad74',[[-2,-2],[7,-2],[reach,0],[2,2]]);
      polygon(c,light,[[reach-5,-2],[reach-2,-4],[reach+1,-1],[reach-1,2]]);
    }else{
      const back=family==='spear'?-12:-6,head=reach-5;
      line(c,'#413028',4,[[back,0],[head,0]]);line(c,'#b48a56',2,[[back+1,-.6],[head,-.6]]);
      if(family==='spear')blade(c,base,light,[[head-7,-1],[head-4,-3],[reach+3,0],[head-4,3],[head-7,1]]);
      if(family==='shovel')blade(c,base,light,[[head-4,-2],[head-1,-5],[head+7,-4],[reach+5,0],[head+7,4],[head-1,5]]);
      if(family==='axe'){
        polygon(c,base,[[head-5,-2],[head+2,-3],[head+6,-7],[head+8,-4],[head+7,2],[head+4,7],[head-3,9],[head-2,4]]);
        line(c,light,2,[[head+7,-5],[head+7,1],[head+3,6],[head-3,8]]);
      }
      if(family==='hammer'){
        polygon(c,base,[[head-3,-7],[head+4,-8],[head+7,-5],[head+7,7],[head+1,9],[head-4,7]]);
        line(c,light,2,[[head-2,-6],[head+3,-7],[head+6,-5]]);line(c,'#3f363e',2,[[head,7],[head+6,5]]);
      }
      if(family==='staff'&&['mithril','meteoric','blackstone','bromecian'].includes(w.material)){
        // Arcos partidos da Fonte em torno do cristal dos cajados raros.
        for(const side of [-1,1]){
          line(c,'#342237',3,[[head-4,0],[head-1,side*6],[head+4,side*6]]);
          line(c,'#ffcf82',1,[[head-4,0],[head-1,side*6],[head+4,side*6]]);
        }
      }
      if(family==='staff'){line(c,base,3,[[head-2,0],[head+1,-4],[reach,-3],[reach+2,0],[head+1,3]]);polygon(c,light,[[head,0],[head+3,-3],[reach,0],[head+3,3]]);}
    }
  }
  function stowed(c,id,dir,height,step=0,secondary=false,empty=false,broken=false){
    const w=weapon(id);if(w.family==='unarmed')return;
    const seat=mountPoint(w,dir,step,secondary);
    c.save();c.scale(height/42,height/42);c.translate(seat.x,seat.y);c.rotate(seat.angle);c.scale(seat.size,seat.size);
    c.lineJoin='round';c.lineCap='square';
    if(w.family==='sword'||w.family==='dagger'){
      const n=w.reach+1;
      polygon(c,'#493727',[[3,-2],[n-3,-2],[n,0],[n-3,2],[3,2]]);
      line(c,'#ae885c',1,[[4,1],[n-3,1]]);line(c,'#be9b65',1.5,[[3,-2],[3,2]]);
      if(!empty){
        line(c,w.colors[0],3,[[3,-4],[3,4]]);line(c,w.colors[1],1,[[3,-4],[3,3]]);
        line(c,'#734831',3,[[-4,0],[2,0]]);
        c.fillStyle=broken?'#ac6c52':w.colors[1];c.fillRect(-6,-2,2,4);
      }
    }else if(!empty){
      weaponShape(c,w);c.fillStyle=broken?'#b27761':'#785438';c.fillRect(3,-2,3,4);
    }
    c.restore();
  }
  function impactPhase(w){
    return ['wand','staff'].includes(w.family)?w.contact+.68*(1-w.contact):w.contact;
  }
  function impactTime(id,heavy,fromDraw=false,flightSpeed=1){
    const m=motion(id,heavy,0),phase=impactPhase(m.w);
    if(m.w.family==='bow')return 1000*m.duration*((fromDraw?0:m.w.wind)+(phase-m.w.wind)/flightSpeed);
    if(!fromDraw)return 1000*m.duration*phase;
    return 1000*m.duration*(phase-m.w.wind)/(m.w.family==='bow'?1:1-m.w.wind);
  }
  function heldGeometry(ev,age,W,H){
    const actor=globalThis.PersonagemAnimado,h=ev.actorHeight||42,scale=h/42;
    const dir=actor.heading((ev.tx-ev.x)*W,(ev.ty-ev.y)*H);
    if(ev.recovery&&globalThis.HeroiEquipado){
      const span=weapon(ev.art).recover*(ev.kind==='heavy'?1.7:1);
      const start=ev.fromDraw?.44:0;
      const joint=HeroiEquipado.geometry(ev,dir,start+age/(1000*span)*(1-start),W,H);
      if(joint)return joint;
    }
    const action=ev.fromDraw?'released':ev.kind==='heavy'?'heavy':'sword';
    const p=actor.pose({weapon:ev.art,equipment:{right:ev.art},dir,action,age:age/1000,walking:false,distance:0,idleTime:0});
    if(!p.strike)return null;
    const hand=placement(p),x=Math.round(ev.x*W+p.lean)+hand.x*scale,y=Math.round(ev.y*H-p.lift)+hand.y*scale;
    const reach=p.strike.w.reach*hand.size*scale;
    return {x,y,angle:hand.angle,reach,tipX:x+Math.cos(hand.angle)*reach,tipY:y+Math.sin(hand.angle)*reach};
  }
  function trail(c,ev,age,W,H){
    if(ev.cancelled)return;
    if(ev.projectile){
      if(!ev.flight||ev.done)return;
      const w=weapon(ev.art),x=ev.flight.x*W,y=ev.flight.y*H-17;
      const dx=(ev.tx-ev.x)*W,dy=(ev.ty-ev.y)*H;
      const angle=Math.atan2(dy,dx),distance=Math.hypot((ev.flight.x-ev.x)*W,(ev.flight.y-ev.y)*H);
      const dir=globalThis.PersonagemAnimado.heading(dx,dy);
      const grip=globalThis.HeroiEquipado?.geometry(ev,dir,ev.phase,W,H);
      const blend=clamp(distance/36);
      c.save();c.translate(grip?grip.tipX*(1-blend)+x*blend:x,grip?grip.tipY*(1-blend)+y*blend:y);
      c.rotate(angle);
      if(ev.finisher){
        const glow=w.family==='bow'?'#ffda83':'#b8eaff';
        c.globalAlpha*=.8;
        for(const side of [-1,1])line(c,glow,1,[[-28,side*4],[-15,side*3],[-6,side*2]]);
        c.globalAlpha/=.8;
      }
      if(w.family==='bow'){
        bows.arrow(c,-20,0,1,0,20,w.colors[1]);
        if(ev.element&&typeof Encanto!=='undefined')Encanto.make(c,ev.element,Math.floor(age/24))?.arrow([0,0],1,0,distance);
        if(ev.echo)line(c,'#c49aff',1,[[-20,4],[0,4]]);
      }else{
        line(c,w.colors[0],w.family==='staff'?4:2,[[-12,0],[0,0]]);
        polygon(c,w.colors[1],[[3,0],[0,-3],[-5,0],[0,3]]);
      }
      c.restore();return;
    }
    age*=swingRate(ev);
    const heavy=ev.kind==='heavy',w=weapon(ev.art),duration=w.recover*(heavy?1.70:1);
    const visualAge=ev.fromDraw?duration*w.wind+age/1000*(1-w.wind):age/1000;
    const m=motion(ev.art,heavy,visualAge),{family,colors:[base,light]}=w;
    if(family==='bow'){
      const release=ev.fromDraw?0:m.duration*m.w.wind*1000;
      arrowFlight(c,ev,age,W,H,release,(m.w.contact-m.w.wind)*m.duration*1000/(ev.flightSpeed||1),m.w.colors);return;
    }
    if(!m.active||m.t<w.wind)return;
    if(ev.finisher&&m.t<w.contact+.12){
      const tip=heldGeometry(ev,age,W,H);
      if(tip){
        const pulse=clamp((m.t-w.wind)/(w.contact-w.wind))*clamp((w.contact+.12-m.t)/.12);
        c.save();c.globalAlpha*=pulse;
        c.translate(tip.tipX,tip.tipY);c.rotate(tip.angle);
        const color=family==='staff'||family==='wand'?'#b8eaff':'#ffda83';
        for(const side of [-1,1])line(c,color,1.5,[[-9,side*6],[-3,side*2],[2,0]]);
        c.restore();
      }
    }
    if(family==='wand'||family==='staff'){
      if(m.t<w.contact){
        const tip=heldGeometry(ev,age,W,H);if(!tip)return;
        const gather=clamp((m.t-w.wind)/(w.contact-w.wind)),specks=family==='staff'?4:2;
        c.save();c.globalAlpha*=gather;
        for(let i=0;i<specks;i++){
          const a=i*2*Math.PI/specks+gather*1.2,r=(1-gather)*(heavy?10:6)+1;
          c.fillStyle=i%2?base:light;c.fillRect(Math.round(tip.tipX+Math.cos(a)*r),Math.round(tip.tipY+Math.sin(a)*r),2,2);
        }
        c.restore();return;
      }
      if(m.t>impactPhase(w))return;
      const launch=1000*duration*(ev.fromDraw?(w.contact-w.wind)/(1-w.wind):w.contact);
      const muzzle=heldGeometry(ev,launch,W,H);
      if(!muzzle)return;
      const f=clamp((age-launch)/(impactTime(ev.art,heavy,ev.fromDraw)-launch)),tx=ev.tx*W,ty=ev.ty*H-17;
      const dx=tx-muzzle.tipX,dy=ty-muzzle.tipY,dist=Math.hypot(dx,dy);
      c.save();c.translate(muzzle.tipX+dx*f,muzzle.tipY+dy*f);c.rotate(Math.atan2(dy,dx));
      const tail=Math.min(dist*f,family==='staff'?15:9);
      line(c,base,family==='staff'?4:2,[[-tail,0],[0,0]]);
      polygon(c,light,[[2,0],[-2,-2],[-4,0],[-2,2]]);c.restore();return;
    }
    if(family==='spear'&&ev.recovery&&globalThis.HeroiEquipado){
      // A investida chega à extensão máxima mais tarde que a estocada.
      const phase=ev.fromDraw?.44+.56*age/(duration*1000):m.t;
      const peak=heavy?.66:.49,pulse=1-Math.abs(phase-peak)/.13;
      if(pulse<=0)return;
      const tip=heldGeometry(ev,age,W,H);if(!tip)return;
      const dx=ev.tx*W-tip.tipX,dy=ev.ty*H-18-tip.tipY,len=Math.hypot(dx,dy);
      c.save();c.globalAlpha*=pulse;
      line(c,light,1.5,[[tip.tipX-9*Math.cos(tip.angle),tip.tipY-9*Math.sin(tip.angle)],[tip.tipX,tip.tipY]]);
      // O brilho termina antes do centro do alvo e nunca volta sobre o braço.
      if(len>8&&dx*(ev.tx-ev.x)*W+dy*(ev.ty-ev.y)*H>0){
        const f=Math.min(20,len-8)*pulse/len;
        line(c,light,1,[[tip.tipX,tip.tipY],[tip.tipX+dx*f,tip.tipY+dy*f]]);
      }
      c.restore();return;
    }
    if(family==='sword'||family==='axe'){
      // O rastro pertence ao fio e acompanha também o avanço da mão.
      if(m.t>w.contact+.14)return;
      const hand=heldGeometry(ev,age,W,H);if(!hand)return;
      const start=ev.fromDraw?0:1000*w.wind*duration;
      const tail=[];
      for(let i=4;i>=0;i--){
        const point=heldGeometry(ev,Math.max(start,age-i*(heavy?10:7)),W,H);
        if(point)tail.push([point.tipX,point.tipY]);
      }
      if(tail.length>1){
        c.save();c.lineCap='round';c.globalAlpha*=.55*Math.sin(Math.PI*clamp((m.t-w.wind)/(w.contact+.14-w.wind)));
        line(c,base,family==='axe'?(heavy?5:3):(heavy?3:2),tail);line(c,light,1,tail.slice(-3));c.restore();
      }
      return;
    }
    if(m.t>w.contact+.13)return;
    const hand=heldGeometry(ev,age,W,H);if(!hand)return;
    const u=clamp((m.t-w.wind)/(w.contact+.13-w.wind));
    c.save();c.translate(hand.x,hand.y);c.rotate(hand.angle);c.globalAlpha*=Math.sin(Math.PI*u);c.lineCap='round';
    const r=hand.reach;
    if(['spear','dagger','unarmed'].includes(family)){
      if(family!=='unarmed')line(c,light,1.4,[[Math.max(0,r-8),-1],[r,0]]);
    }else{
      const sign=ev.tx<ev.x?-1:1,arc=.32;
      c.beginPath();c.arc(0,0,r,-sign*arc,0,sign<0);c.strokeStyle=base;c.lineWidth=family==='hammer'?4:3;c.stroke();
      c.beginPath();c.arc(0,0,r+1,-sign*arc*.8,0,sign<0);c.strokeStyle=light;c.lineWidth=1;c.stroke();
      if((family==='hammer'||family==='shovel')&&m.t>=w.contact){
        for(let i=-1;i<=1;i++)line(c,'#c9aa86',1.5,[[r,2],[r+u*(5+i),2+i*u*7]]);
      }
    }
    c.restore();
  }
  const enemyKinds=['slash','bow','cast','nova','buff','burrow','leap','blink','flurry','slam','summon','charge','debuff'];
  const actionWords=[
    [/shield bash|guard break|guard hit/,'bash'],[/claw/,'claw'],[/bite/,'bite'],[/scream|screech|roar|cry/,'scream'],
    [/breath|shadow flame/,'breath'],[/leap|jump/,'leap'],[/emerge|burrow/,'burrow'],[/step|blink/,'blink'],
    [/charge/,'charge'],[/lunge|jab|thrust/,'thrust'],[/throw|scrap/,'throw'],[/spit/,'spit'],[/arrow|thorn shot/,'bow'],
    [/guard|ward/,'buff'],[/crush|slam|crack/,'slam'],[/swipe|swing/,'cleave'],[/slash|strike/,'slash'],
    [/bolt|ray|splinter|dart/,'cast'],[/pulse|burst|pop/,'nova'],[/dust|cloud|snare|zone|glyph|seal/,'debuff']
  ];
  function enemyMove(action){
    const name=(action?.name||'').toLowerCase(),exact=/atk_(\w+)/.exec(name);
    return exact?.[1]||actionWords.find(([word])=>word.test(name))?.[1]||enemyKinds[action?.kind]||'slash';
  }
  function enemyDuration(action){return Math.max(220,Math.min(760,(action?.recovery||.38)*1000));}
  function enemyBody(action,preparing,p,height,side){
    const move=enemyMove(action),weight=preparing?smooth(p):Math.sin(Math.PI*smooth(p));
    const travel=['charge','thrust','bite','bash','flurry','claw'].includes(move);
    const jump=move==='leap',emerge=move==='burrow',smash=move==='slam'||move==='cleave';
    const ritual=['cast','summon','buff','debuff','nova','scream','breath'].includes(move);
    if(preparing)return {dx:-side*height*weight*(travel?.074:.025),lift:ritual?-height*.05*weight:0,
      angle:-side*weight*(smash?.14:travel?.075:.035),sx:1+weight*(jump?.12:.04),sy:1-weight*(jump||emerge?.14:.048)};
    return {dx:side*height*weight*(travel?.20:jump?.11:ritual?.015:.085),
      lift:(jump?-.27:emerge?-.13:smash?-.045:0)*height*weight,
      angle:side*weight*(smash?.19:move==='whip'?.11:ritual?-.05:.048),
      sx:1+weight*(travel?.08:-.025),sy:1+weight*(ritual?.075:jump?.08:travel?-.045:.025)};
  }
  function enemyTrace(c,action,x,y,tx,ty,p,col){
    const move=enemyMove(action),distance=Math.hypot(tx-x,ty-y),d=Math.min(74,Math.max(19,distance));
    const t=smooth(p),pulse=Math.sin(Math.PI*t),tip=d*t;
    c.save();c.translate(x,y);c.rotate(Math.atan2(ty-y,tx-x));c.lineCap='round';c.lineJoin='round';
    const streak=(width,pts)=>line(c,col[1],width,pts);
    const arc=(cx,cy,r,start,end,color,width)=>{c.beginPath();c.arc(cx,cy,r,start,end);c.strokeStyle=color;c.lineWidth=width;c.stroke();};
    if(move==='bite'){
      for(const sign of [-1,1])for(let i=0;i<3;i++){
        const a=d*(.45+i*.18),gap=(1-pulse)*8+2;
        polygon(c,col[2],[[a-2,sign*(gap+4)],[a+2,sign*(gap+4)],[a+1,sign*gap]]);
      }
    }else if(['claw','slash','flurry','cleave'].includes(move)){
      const count={claw:3,slash:1,cleave:1,flurry:Math.min(4,Math.max(2,action?.combo||3))}[move];
      for(let i=0;i<count;i++){
        const q=move==='flurry'?clamp(p*count-i):t;if(!q)continue;
        const r=move==='cleave'?d*.89:Math.min(d*.72,32),end=-.94+1.95*q;
        arc(d-r,(i-(count-1)/2)*4,r,end-.62,end,i===0?col[2]:col[1],move==='cleave'?4:2);
      }
    }else if(move==='whip'){
      const pts=[];for(let i=0;i<=12;i++){const u=i/12;pts.push([u*d*(.40+.60*pulse),Math.sin(7*u-p*8)*7*(1-u*.5)]);}
      streak(2,pts);
    }else if(['thrust','charge','bash'].includes(move)){
      const front=Math.max(9,d*pulse);for(const off of (move==='charge'?[-5,0,5]:[0]))streak(move==='bash'?4:2,[[front-12,off],[front,off]]);
      if(move==='bash')arc(front-6,0,8,-.87,.87,col[2],3);
    }else if(move==='slam'||move==='burrow'){
      for(let i=-2;i<=2;i++){const off=i*4,dir=move==='burrow'?-1:1;streak(1.6,[[d,0],[d+dir*t*5,off*t],[d+dir*t*12,(off+Math.sign(i)*4)*t]]);}
    }else if(move==='leap'||move==='blink'){
      for(let i=0;i<3;i++){const q=clamp(t-i*.1),ax=q*distance,ay=move==='leap'?-Math.sin(q*Math.PI)*14:0;
        streak(1.7,[[ax-5,ay+2],[ax+2,ay-2]]);}
    }else if(move==='bow'||move==='throw'||move==='spit'||move==='cast'){
      const at=distance*t,off=move==='throw'?-Math.sin(Math.PI*t)*14:0;
      if(move==='bow'){line(c,'#c19a71',2,[[at-12,0],[at,0]]);polygon(c,col[2],[[at-2,-2],[at+4,0],[at-2,2]]);}
      if(move==='throw'){c.translate(at,off);c.rotate(p*11);polygon(c,col[1],[[-4,-1],[0,-4],[4,1],[2,3]]);}
      if(move==='spit')for(let i=0;i<3;i++){c.fillStyle=i?col[1]:col[2];c.fillRect(at-i*4,-2+i%2,4-i,3-i*.5);}
      if(move==='cast'){streak(3,[[at-14,1],[at-6,-1],[at,0]]);line(c,col[2],1,[[at-8,0],[at+2,0]]);}
    }else if(move==='breath'||move==='scream'){
      for(let i=-2;i<=2;i++){
        if(move==='breath')streak(2.3,[[6,i],[tip*.55,i*(2+p*2)],[tip+4,i*(3+p*3)]]);
        else{const r=5+(t+i*.13)*d;if(r>4&&r<d+8)arc(0,0,r,-.43,.43,col[2],1.6);}
      }
    }else if(['buff','summon','debuff','nova'].includes(move)){
      const cx=move==='buff'||move==='summon'?0:distance,r=5+19*(move==='summon'?1-t:t);
      for(let i=0;i<6;i++){const a=i*Math.PI/3+t*.4;
        if(move==='nova')streak(1.8,[[cx+r*Math.cos(a),r*Math.sin(a)],[cx+(r+6)*Math.cos(a),(r+6)*Math.sin(a)]]);
        else arc(cx,0,r,a,a+(move==='debuff'?.29:.66),col[1],move==='buff'?2.6:1.5);}
    }
    c.restore();
  }

  const api={swingRate,impactTime,heldGeometry,bowHand,arrowFlight,weapon,motion,held,stowed,mountPoint,placement,trail,enemyMove,enemyBody,enemyTrace,enemyDuration};globalThis.ArsenalVisual=api;
  if(typeof module!=='undefined')module.exports=api;
})();
