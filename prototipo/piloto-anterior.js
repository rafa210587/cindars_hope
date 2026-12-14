const Anterior=(()=>{
/* Estudo isolado. Coordenadas locais em pixels, origem entre as solas.
   A profundidade é projetada só após resolver cada articulação. */
const Piloto = (() => {
  const dirs=['right','downright','down','downleft','left','upleft','up','upright'];
  const tau=2*Math.PI, {sin,cos,round,abs}=Math;
  const clamp=x=>Math.max(0,Math.min(1,x)), ease=x=>(x=clamp(x),x*x*(3-2*x));
  const mix=(a,b,t)=>a+(b-a)*t;
  const track=(keys,t)=>{
    for(let i=1;i<keys.length;i++){
      const [a,x]=keys[i-1],[b,y]=keys[i];
      if(t<=b)return mix(x,y,ease((t-a)/(b-a)));
    }
    return keys.at(-1)[1];
  };
  const actions={
    idle:['Repouso',12,2.4], walk:['Caminhar',16,.72], draw:['Sacar',10,.4],
    light:['Corte leve',20,.34], heavy:['Corte pesado',28,.578],
    guard:['Defender',26,.94], dodge:['Esquiva frontal',16,.31],
    backstep:['Recuar',16,.31],leftstep:['Esquiva à esquerda',16,.31],rightstep:['Esquiva à direita',16,.31],
    shot:['Disparar',26,.58], aim:['Mirar',20,1.2], store:['Guardar',10,.4]
  };
  function duration(action,id){
    const w=ArsenalVisual.weapon(id);
    return ['light','heavy','shot'].includes(action)?w.recover*(action==='heavy'?1.7:1):actions[action][2];
  }
  const evasions={dodge:[1,0],backstep:[-1,0],leftstep:[0,-1],rightstep:[0,1]};
  // Dois segmentos de comprimento fixo em coordenadas locais, antes da projeção.
  function solveArm(origin,target,pole){
    const sub=(v,w)=>v.map((x,i)=>x-w[i]),dot=(v,w)=>v.reduce((sum,x,i)=>sum+x*w[i],0);
    const along=(v,w,d)=>v.map((x,i)=>x+w[i]*d);
    const diff=sub(target,origin),len=Math.hypot(...diff)||.001;
    const axis=diff.map(x=>x/len),reach=Math.min(len,19.98);
    const offset=along(pole,axis,-dot(axis,pole));
    const bend=Math.sqrt(100-reach*reach/4)/(Math.hypot(...offset)||1);
    return [along(origin,axis,reach),along(along(origin,axis,reach/2),offset,bend)];
  }
  function pose({dir,action,id,shield},frame){
    const i=dirs.indexOf(dir),a=i*tau/8,dx=cos(a),dy=sin(a);
    const n=actions[action][1], cycle=['walk','idle','aim'].includes(action);
    const t=frame/(cycle?n:n-1),phase=t*tau,walk=action==='walk',idle=action==='idle';
    const heavy=action==='heavy',cut=heavy||action==='light',guard=action==='guard',dodge=!!evasions[action];
    const [forward,lateral]=evasions[action]||[0,0];
    const w=ArsenalVisual.weapon(id),bow=w.family==='bow',aim=action==='aim',shot=action==='shot';
    const change=action==='draw'||action==='store',draw=action==='store'?1-t:t;
    const step=walk?cos(phase):0,breath=idle||aim?sin(phase):0;
    const anticipation=cut?track([[0,0],[w.wind,1],[w.contact,0]],t):0;
    const hit=cut?track([[0,0],[w.wind,0],[w.contact,1],[.64,1.1],[1,0]],t):0;
    const arc=cut?track([[0,.52],[w.wind,1.36],[w.contact,0],[.68,-1.02],[1,.52]],t):0;
    const block=guard?track([[0,0],[.24,1],[.48,1],[.56,.8],[.7,1],[.78,1],[1,0]],t):0;
    const recoil=guard?track([[0,0],[.47,0],[.56,1],[.75,0]],t):0;
    const ev=dodge?track([[0,0],[.14,.5],[.38,1],[.64,.84],[.81,.55],[1,0]],t):0;
    const flight=dodge?track([[0,0],[.16,0],[.45,1],[.78,0]],t):0;
    const travel=dodge?ease((t-.1)/.78)-.5:0;
    const shift=[(forward*dx-lateral*dy)*travel*42,(forward*dy+lateral*dx)*travel*23];
    const pull=aim?1:shot?ease((t-.16)/(w.wind-.16)):0;
    const release=shot?ease((t-w.wind)/.074):0;
    const raised=aim?1:shot?track([[0,0],[.28,.94],[w.wind,1],[.68,1],[1,0]],t):0;
    const armed=cut||guard||aim||shot||change;
    const ready=change?ease((draw-.27)/.73):armed?1:0;
    const sink=(walk?1.35*cos(2*phase):0)+breath*.8+ev*7-flight*5+block*4+recoil*2+anticipation*(heavy?4:2)+hit*(heavy?5:2);
    const push=hit*(heavy?10:7)-anticipation*(heavy?6:4)+block*3-recoil*4+ev*forward*6-raised;
    const lean=push*.48+ev*(forward>0?4:1);
    const twist=arc*.33+step*.18+raised*1.06+block*.59;
    const point=(f,r,h)=>[round(f*dx-r*dy),round((f*dy+r*dx)*.55-h),f*dy+r*dx];
    const sway=ev*lateral*6;
    const hip=point(push*.42,step*1.6+sway*.34,25-sink);
    const chest=point(push,step*1.2+sway,38-sink);
    const head=point(push+lean,step+sway*1.42,53-sink-ev*2);
    const limbs=[-1,1].map(s=>{
      const stride=walk?cos(phase)*s*10:0,lift=walk?Math.max(0,-sin(phase)*s)*6:0;
      const lead=lateral?s===lateral:s===-forward;
      const stretch=dodge?track([[0,0],[.18,.2],[lead?.42:.6,1],[.8,.54],[1,0]],t):0;
      const spread=5+ready*(raised?1:2)+stretch*(lateral?9:2);
      const footF=stride-s*(ready*(cut?6:3)+stretch*(lateral?3:10)+raised*5+block*4)+(s===1?0:hit*8);
      const up=lift+flight*(lead?6:4)+stretch*(lead?1:3);
      const foot=point(footF,spread*s,2+up);
      const knee=point((footF+push*.42)*.48+3+up*.78+ev*3,spread*s+sway*.42,13-sink*.43+up*.65);
      const thigh=point(push*.42,4*s+step+sway*.34,24-sink);
      const socket=[push-s*8*sin(twist),s*8*cos(twist)+sway,38-sink+step*s*.8];
      const shoulder=point(...socket);
      let f=-stride*.88+1,r=11*s,h=23-sink+abs(stride)*.28;
      if(cut&&s===1){
        f=push+6+cos(arc)*10;r=5+sin(arc)*12;
        h=32-sink+anticipation*(heavy?21:14)+hit*(heavy?-3:2)+sin(arc)*4;
      }else if(bow&&(shot||aim)){
        const follow=shot?track([[0,0],[w.wind,0],[.59,1],[.77,.65],[1,0]],t):0;
        f=s<0?mix(8,25,raised):mix(1,14-14*pull-8*follow,raised);
        r=s<0?mix(-9,-1,raised):mix(7,1+3*follow,raised);
        h=25-sink+raised*(14+follow*2);
      }else if(guard&&s<0){f=8+block*11-recoil*4;r=-10+block*6;h=25+block*7-sink;}
      else if(guard){f=4-block*7;r=12;h=26-sink+block*2;}
      else if(change&&s===(bow?-1:1)){
        f=track([[0,1],[.29,-5],[.52,-1],[1,8]],draw);
        r=s*track([[0,11],[.29,9],[.64,18],[1,10]],draw);
        h=track([[0,23],[.29,47],[.59,53],[1,29]],draw);
      }else if(armed){
        f=5+block*(s>0?-6:0)-hit*8;r=s*(11+hit*4);h=28-sink+anticipation*4;
      }else if(dodge){
        f=1+ev*(s*forward*12-lateral*6);r=s*11+sway-ev*lateral*6;h+=ev*(7-s*lateral*4);
      }
      const pole=[-1-raised*(s>0?3:0),s*(.7+raised),-1.5+raised*(s>0?2:0)];
      const [wrist,joint]=solveArm(socket,[f,r,h],pole);
      const hand=point(...wrist),elbow=point(...joint);
      return {s,foot,knee,thigh,shoulder,hand,elbow,near:shoulder[2]>=chest[2]};
    });
    const angle=a+(cut?arc:change?mix(-.9,.52,ready):.52);
    const elevation=cut?track([[0,.84],[w.wind,heavy?1.48:1.28],[w.contact,heavy?-.17:.04],[.69,-.52],[1,.84]],t):.84;
    const blade=[cos(angle)*cos(elevation),sin(angle)*cos(elevation)*.55-sin(elevation),sin(angle)*cos(elevation)];
    if(cut){
      // Lisibilidade do fio quando a trajetória aponta para a câmera.
      const side=Math.abs(dx);
      blade[0]=mix(blade[0],dx*cos(elevation+arc*.52),side*.82);
      blade[1]=mix(blade[1],-sin(elevation+arc*.46),side*.87);
      const len=Math.hypot(blade[0],blade[1]);
      if(len<.42){blade[0]+=Math.sign(blade[0]||1)*(.42-len)}
    }
    if(guard){
      blade[0]=-dx*.62-dy*.48;
      blade[1]=-.52-dy*.31;
    }
    return {shift,recoil,i,dx,dy,t,point,hip,chest,head,limbs,blade,bow,armed,ready,change,draw,
      raised,pull,release,hit,step,block,ev,phase,shield:shield&&!bow,cut,walk,idle,heavy,shot,aim,back:dy<-.1};
  }
  return {evasions,dirs,actions,pose,duration};
})();
/* Camadas em grade de pixel nativa. A cabeça é um recorte do atlas do jogo. */
const Oficina = (() => {
  const {round:R,abs:A,cos,sin}=Math;
  const ink='#241922',gold='#e7aa49',shine='#ffeab0',dark='#543225';
  const cloth=['#754223','#ac6630','#dda44b','#ffda79','#ffe69d'];
  const hide=['#46242a','#753421','#a34c29','#ce7638','#f8aa59'];
  const moss=['#142f36','#1b4946','#297063','#51a389','#91c995'];
  const blue=['#272044','#3a3064','#514594','#786dc6','#afa1ed'];
  const skin=['#934428','#d3753c','#f8aa5e','#ffce83','#ffe9a2'];
  const boot=['#35202a','#543126','#76402a','#a05c31','#cb8043'];
  const silver=['#303141','#535667','#85929c','#c4d6d7','#fff8da'];
  const ice=['#12354e','#166383','#39b8c6','#91f4ec','#f5ffff'];
  const dot=(p,x,y)=>[R(p[0]+x),R(p[1]+y)];
  const between=(a,b,t)=>dot(a,(b[0]-a[0])*t,(b[1]-a[1])*t);
  function paint(ctx,base,opt,frame,layer='all'){
    const p=Piloto.pose(opt,frame),{limbs,chest,hip,head,dx,dy}=p;
    const robe=opt.suit==='robe',leather=opt.suit==='leather',fabric=robe?blue:leather?moss:cloth;
    const metal=opt.id==='weapon_sword_mithril'?ice:silver;
    const [left,right]=limbs,front=dy>.1,side=A(dx)>.95;
    const group=(name,fn)=>{if(layer==='all'||name===layer)fn()};
    ctx.save();ctx.translate(80,104);ctx.imageSmoothingEnabled=false;
    function rect(col,x,y,w=1,h=1){ctx.fillStyle=col;ctx.fillRect(R(x),R(y),R(w),R(h))}
    function line(col,a,b,w=1){
      let n=Math.max(1,A(b[0]-a[0]),A(b[1]-a[1]));
      for(let j=0;j<=n;j++){const [x,y]=between(a,b,j/n);rect(col,x-(w>>1),y-(w>>1),w,w)}
    }
    function oval(c,x,y,rx,ry){
      for(let j=-ry;j<=ry;j++){const r=R(rx*Math.sqrt(1-j*j/((ry+.3)**2)));rect(c,x-r,y+j,2*r+1)}
    }
    function gem(pt,c=gold){
      const [x,y]=pt;oval(ink,x,y,2,2);oval(c,x,y,1,1);rect(shine,x,y-1);
    }
    // Modelled segments with a dark rim, reflected light and a high upper edge.
    function part(start,end,w,h,pal){
      const [x,y]=start,[u,v]=end,ax=u-x,ay=v-y,d=ax*ax+ay*ay||1,m=Math.max(w,h)+1;
      for(let j=Math.min(y,v)-m;j<=Math.max(y,v)+m;j++){
        for(let i=Math.min(x,u)-m;i<=Math.max(x,u)+m;i++){
          const q=Math.max(0,Math.min(1,((i-x)*ax+(j-y)*ay)/d));
          const a=i-x-ax*q,b=j-y-ay*q,r=w+(h-w)*q;
          const l=Math.hypot(a,b);
          if(l>r+.3)continue;
          const k=2.56-(a*.91+b*.84)/r-l*l/(r*r)*.83-.38*q;
          rect(l>r-.82?ink:pal[Math.min(4,Math.max(0,Math.floor(k*1.4)))],i,j);
        }
      }
    }
    function leg({foot,knee,thigh}){
      const toe=dot(foot,dx*4,dy*2-1);
      part(thigh,knee,6,5,leather?boot:robe?blue:hide);
      part(knee,dot(foot,0,-2),5,4,boot);
      part(dot(foot,0,-3),toe,4,4,boot);
      line(ink,dot(foot,-3,2),dot(foot,3,2),2);
      line('#c08143',dot(knee,-3,2),dot(knee,3,2));
      line(dark,dot(knee,-3,3),dot(knee,3,3));
    }
    function torso(){
      if(robe){
        const sway=R(p.step*3-p.ev*(p.shift[0]*.23+dx*3)+sin(p.phase)*1.5);
        const length=17-R(8*p.ev+2*p.hit);
        for(let j=0;j<=length;j++){
          const x=hip[0]+R(sway*j/17),y=hip[1]+j-2,r=9+R(j/4);
          rect(ink,x-r-1,y,r*2+3);
          for(let k=-r;k<=r;k++){
            const fold=R(k*9/r),edge=j+17-length+R(A(k)*.18);
            if(edge>18)continue;
            const shade=fold<-6?1:fold<-3?3:fold<0?2:fold<3?1:fold<6?2:0;
            rect(edge===18?ink:edge===17?gold:edge===15?blue[4]:blue[shade],x+k,y);
            if(!p.back&&A(fold-3*dx)<.65)rect(j%5===0?shine:gold,x+k,y);
          }
        }
      }
      part(chest,hip,11,9,leather?hide:fabric);
      const buckle=dot(hip,dx*6,-1);
      if(leather){
        const end=dot(hip,-2*dx+R(p.step*2),4);
        part(dot(end,-6,0),dot(end,6,0),3,3,hide);
        line(dark,dot(end,-7,0),dot(end,7,0));
        for(const j of [-5,0,5])rect(gold,end[0]+j,end[1]+1,1,1);
      }
      for(const s of [-1,1]){
        const top=dot(chest,s*(side?4:7)+dx*3,-3);
        const end=dot(hip,s*(side?2:5)+dx*4,-2);
        line(ink,top,end,4);line(robe?gold:boot[2],top,end,2);
        line(robe?shine:hide[3],dot(top,-1,0),dot(end,-1,0));
        if(!p.back)gem(between(top,end,.56),gold);
      }
      if(leather){
        for(let j=0;j<3;j++){
          const c=between(chest,hip,.34+j*.2);
          line(dark,dot(c,-6,0),dot(c,6,0),2);
          line(hide[3],dot(c,-5,-1),dot(c,4,-1));
          for(const s of [-1,1])rect(gold,c[0]+s*6,c[1]-1,1,1);
        }
      }
      part(dot(hip,-7,0),dot(hip,7,0),3,3,boot);
      if(!p.back){rect(gold,buckle[0]-2,buckle[1]-1,5,4);rect(dark,buckle[0]-1,buckle[1],3,2);rect(shine,buckle[0]-2,buckle[1]-1,3)}
      if(!robe&&!leather){
        line('#713922',dot(chest,-4,0),dot(chest,0,4),2);
        line('#713922',dot(chest,0,4),dot(chest,4,0),2);
        rect(shine,chest[0],chest[1]+5,1,2);
      }
      if(robe||leather){
        const collar=dot(chest,0,-1);
        part(dot(collar,-8,-1),dot(collar,8,-1),4,4,robe?blue:moss);
        if(!p.back)gem(dot(collar,dx*5,3),robe?ice[3]:gold);
      }
    }
    function arm({shoulder,elbow,hand}){
      const upper=between(shoulder,elbow,.68);
      part(shoulder,elbow,5,4,fabric);
      if(leather||robe){
        part(shoulder,between(shoulder,elbow,.26),5,5,robe?blue:hide);
        const rim=between(shoulder,elbow,.44);
        line(leather?dark:blue[0],dot(rim,-4,1),dot(rim,4,1),2);
        line(gold,dot(rim,-3,0),dot(rim,3,0));rect(shine,rim[0]-3,rim[1]);
      }else line(cloth[1],dot(upper,-3,1),dot(upper,3,1));
      part(elbow,hand,4,3,leather?boot:robe?blue:cloth);
      const cuff=between(elbow,hand,.62);
      part(between(elbow,hand,.31),cuff,4,3,robe?cloth:leather?hide:silver);
      rect(shine,cuff[0]-1,cuff[1]-2,2);
      part(hand,hand,3,3,leather?boot:skin);
    }
    function face(){
      const [sx,sy,w]=QuadrosPersonagem['walk/'+opt.dir].frames[0];
      const cx=[27,29,19,24,22,19,19,19][p.i];
      const top=dot(head,-17,-13);
      for(let j=0;j<30;j++){
        const half=j<23?17:[12,10,9,8,6,5,4][j-23];
        const shift=R(dx*Math.max(0,j-20)*.49);
        const l=Math.max(0,cx+shift-half),r=Math.min(w,cx+shift+half);
        ctx.drawImage(base,sx+l,sy+j,r-l,1,top[0]+17+l-cx,top[1]+j,r-l,1);
      }
    }
    function sword(h,v,sheathed=false){
      const [x,y]=v,len=metal===ice?37:32,mag=Math.max(.25,Math.hypot(x,y)),nx=-y/mag,ny=x/mag;
      const at=(d,k=0)=>dot(h,x*d+nx*k,y*d+ny*k);
      line(ink,at(-7),at(6),5);line(hide[1],at(-7),at(5),3);
      for(let j=-5;j<3;j+=3)line(gold,at(j,-1),at(j,1));
      gem(at(-8),metal[3]);
      for(let j=3;j<=len;j++){
        const r=Math.min(metal===ice?3:2,R((len-j)*.5));
        line(ink,at(j,-r-1),at(j,r+1),2);
      }
      for(let j=4;j<=len;j++){
        const r=Math.min(metal===ice?3:2,R((len-j)*.5));
        line(sheathed?boot[1]:metal[2],at(j,-r),at(j,r),2);
        line(sheathed?boot[3]:metal[4],at(j,-r),at(j,-r),2);
        line(sheathed?dark:metal[1],at(j,r),at(j,r));
        if(!sheathed&&r>1){
          line(metal[3],at(j,-r+1),at(j,0));
          if(j%10===0&&metal===ice)line(shine,at(j-1,-1),at(j,1));
        }
      }
      line(ink,at(3,-7),at(3,7),4);line(gold,at(3,-6),at(3,6),2);gem(at(3),metal[3]);
      if(sheathed)gem(at(len-1));
    }
    function shield(h){
      const x=h[0],y=h[1],r=R(12-6*dx*dx*(.7+.3*p.block)),tilt=R(dx*3);
      oval(ink,x-tilt,y+1,r,12);
      oval(silver[1],x-tilt,y+1,r-1,11);
      for(const [col,n] of [[ink,0],[silver[3],1],[silver[1],2],[dark,3],[hide[2],4]]){
        oval(col,x,y,r-n,12-n);
      }
      for(let k=-r+5;k<=r-5;k+=3)rect(dark,x+k,y-6,1,13);
      for(const j of [-1,1]){rect(shine,x-1,y+10*j,3);rect(shine,x+(r-2)*j,y,1,2)}
      oval(ink,x,y,Math.min(4,r-2),5);oval(silver[2],x,y,Math.min(3,r-3),4);gem(h);
    }
    function bow(h,nock,facing,angle,tension=0){
      const at=(u,v)=>dot(h,u*facing+angle*v,v+u*dy*.42);
      for(const s of [-1,1]){
        const pts=[[0,0],[1,5],[0,10],[-3,15],[-7-4*tension,19-2*tension],[-6-5*tension,22-2*tension]].map(([u,v])=>at(u,s*v));
        line('#ffe7b1',pts.at(-1),nock);
        for(const [c,w] of [[ink,4],[hide[2],2],[gold,1]])for(let j=1;j<pts.length;j++)line(c,pts[j-1],pts[j],w);
        for(const j of [1,4])rect(shine,pts[j][0]-1,pts[j][1],3,2);
      }
      line(dark,at(0,-4),at(0,4),3);
    }
    function carry(){
      const h=dot(chest,9*(p.back?1:-1),-9);
      if(p.bow)bow(dot(chest,-7,-2),dot(chest,2,-2),-1,.36);
      else sword(h,[p.back?-.59:.59,.86],true);
    }
    const onBack=!p.armed||(p.change&&p.draw<.29);
    function held(){
      if(onBack)return;
      if(!p.bow){
        let h=right.hand,v=p.blade;
        if(p.change){
          const q=Math.min(1,(p.draw-.29)/.4);
          h=between(dot(chest,9*(p.back?1:-1),-9),h,q);
          const a=Math.atan2(v[1],v[0]),start=p.back?2.17:1;
          const theta=start+(a-start-2*Math.PI)*q;
          v=q===1?v:[cos(theta),sin(theta)];
        }
        sword(h,v);
      }else{
        const h=left.hand,f=A(dx)<.1?.35:dx;
        const rest=dot(h,-6*f,-3*dy);
        const tension=p.pull*(1-p.release);
        const nock=between(rest,right.hand,Math.min(1,p.raised*1.6)*(1-p.release));
        bow(h,nock,f,-dx*.34-dy*.42*(1-A(dx))+.08*(1-p.raised),tension);
        if(p.aim||(p.shot&&p.raised>.34&&p.t<.68)){
          const travel=p.shot?Math.min(25,Math.max(0,p.t-ArsenalVisual.weapon(opt.id).wind)*135):0;
          const tail=dot(nock,dx*travel,dy*travel*.55);
          const tip=dot(tail,dx*33,dy*18);
          line(ink,tail,tip,3);line(shine,tail,tip);
          const back=dot(tip,-dx*4,-dy*2);
          line(silver[3],dot(back,-dy*2,dx*2),tip,2);
          line(silver[3],dot(back,dy*2,-dx*2),tip,2);
          line(hide[3],tail,dot(tail,dx*5,dy*3),2);
        }
      }
    }
    const rear=p.back||(!p.bow&&((p.cut&&p.blade[2]<-.3)||(opt.action==='guard'&&dx<-.3)));
    const shieldCenter=dot(left.hand,dx*(2+2*p.block),dy*2+1);
    const behind=p.back||(dx>.9&&p.block===0);
    group('costas',()=>{if(onBack&&!p.back)carry();if(rear)held();if(p.shield&&behind)shield(shieldCenter)});
    const legs=limbs.slice().sort((a,b)=>a.foot[2]-b.foot[2]);
    group('pernas',()=>legs.forEach(leg));
    group('bracos',()=>limbs.filter(l=>!l.near).forEach(arm));
    group('roupa',torso);
    group('frente',()=>{
      limbs.filter(l=>l.near).forEach(arm);
      face();
      if(onBack&&p.back)carry();
      if(!rear)held();
      if(!onBack&&!p.back){
        const h=p.bow?left.hand:right.hand;
        part(h,h,3,3,leather?boot:skin);
      }
      if(p.bow&&!p.back&&p.raised>.45)part(right.hand,right.hand,3,3,leather?boot:skin);
      if(p.shield&&!behind)shield(shieldCenter);
    });
    ctx.restore();
  }
  return {paint};
})();
return {Piloto,Oficina};})();
