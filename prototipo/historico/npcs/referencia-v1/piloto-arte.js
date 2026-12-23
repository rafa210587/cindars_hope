/* Camadas em grade de pixel nativa. A cabeça é um recorte do atlas do jogo. */
const Oficina = (() => {
  const {round:R,abs:A,cos,sin}=Math;
  const ink='#241922',gold='#e7aa49',shine='#ffeab0',dark='#543225';
  const vest=['#4c2923','#764126','#995630','#b9773d','#ce914c'];
  const linen=['#69482f','#98704a','#c8a87a','#e9ce99','#ffedbe'];
  const canvasPants=['#45251d','#6b391e','#925126','#b67235','#d89648'];
  const rolledLinen=['#393639','#60574c','#898679','#ada996','#ddd1b0'];
  const cloth=['#754223','#ac6630','#dda44b','#ffda79','#ffe69d'];
  const hide=['#46242a','#753421','#a34c29','#ce7638','#f8aa59'];
  const moss=['#142f36','#1b4946','#297063','#51a389','#91c995'];
  const blue=['#272044','#3a3064','#514594','#786dc6','#afa1ed'];
  const skin=['#934428','#d3753c','#f8aa5e','#ffce83','#ffe9a2'];
  const boot=['#35202a','#543126','#76402a','#a05c31','#cb8043'];
  const defaultSilver=['#303141','#535667','#85929c','#c4d6d7','#fff8da'];
  const ice=['#12354e','#166383','#39b8c6','#91f4ec','#f5ffff'];
  const dot=(p,x,y)=>[R(p[0]+x),R(p[1]+y)];
  const between=(a,b,t)=>dot(a,(b[0]-a[0])*t,(b[1]-a[1])*t);
  const dyes={
    wine:['#3c1526','#672136','#a52c3d','#df5351','#ff9580'],
    ocean:['#14243f','#1d3e75','#2669a5','#56a8d7','#b3edff'],
    pine:['#132c28','#1e4937','#327452','#62ac6d','#b8db78'],
    violet:['#2c1a46','#522467','#853993','#b775d8','#e7b6ff'],
    ivory:['#543b38','#86705c','#b8a581','#e6d7ae','#fff5dc']
  };
  function paint(ctx,base,opt,frame,layer='all',pose=Piloto.pose(opt,frame)){
    const costume=opt.costume,fit=costume?null:opt.proportions;
    const silver=opt.metalPalette||defaultSilver;
    const p=pose,{limbs,chest,hip,head,dx,dy}=p;
    const model=Mostruario.slots.weapons[opt.id]||{},family=model.family;
    const accent=({blackstone:'#bc7aec',copper:'#ff9657',meteoric:'#ff6544',mithril:'#61fafa',bromecian:'#ffc150',silver:'#fffcef',steel:'#b5d2e7',oak:'#cc8540',wood:'#af6e47',frost:'#99eaff',fire:'#ff661c'})[model.mat]||gold;
    const variant=opt.armorVariant||0,g=opt.gesture;
    const bare=!['robe','leather','mail','steel'].includes(opt.suit);
    const robe=opt.suit==='robe',leather=opt.suit==='leather',mail=opt.suit==='mail',plate=opt.suit==='steel';
    const farmShirt=bare&&opt.farmer&&!costume;
    const dye=opt.livery||dyes[opt.dye],fabric=dye||(robe?[blue,dyes.wine,dyes.ivory,dyes.violet][variant]:
      leather?[moss,hide,ice,dyes.ocean,dyes.pine][variant]:plate?dyes.wine:opt.farmer?linen:cloth);
    const steel=[silver,['#171828','#303146','#4d5267','#8288a4','#bec7ee'],['#4b2d24','#966334','#c68c48','#f7c468','#fff5bf'],ice][variant%4];
    const cuirass=leather?(dye||[hide,boot,ice,dyes.ocean,dyes.pine][variant]):plate?steel:mail?silver:fabric;
    const fx=Encanto.make(ctx,opt.element,frame);
    const metal=model.mat==='mithril'?ice:model.mat==='blackstone'?['#141427','#31204b','#574070','#9d80bd','#dbc4dd']:silver;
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
    function leg({foot,knee,thigh,roll}){
      if(costume?.leg)return costume.leg(ctx,{foot,knee,thigh,roll},p,{part,dot,between});
      const toe=dot(foot,dx*5,dy*2-1+roll);
      const footwear=costume?.shoes||boot;
      part(thigh,knee,costume?.thigh??6*(fit?.legs??1),5*(fit?.legs??1),costume?.pants||(plate?fabric:leather?boot:robe?fabric:farmShirt?canvasPants:hide));
      const scale=costume?.legScale??fit?.legs??1;
      part(knee,dot(foot,0,-2),5*scale,4*scale,footwear);
      part(dot(foot,0,-3),toe,4,3,footwear);
      if(farmShirt){
        const [x,y]=toe;
        oval(ink,x,y,4,3);oval(boot[2],x,y-1,3,2);
        rect(vest[3],x-2,y-2,3,1);
        line(boot[0],dot(foot,-2*dx,2),dot(toe,dx,2),2);
      }else if(costume&&!costume.equipped){
        // Sola visível também de frente. O peito do pé recebe a luz do chão.
        const [x,y]=toe;
        oval(ink,x,y,5,3);oval(footwear[2],x,y-1,4,2);
        rect(footwear[3],x-3,y-2,4,1);
        if(costume.id==='pip'||costume.id==='nimble')
          for(let i=-3;i<=3;i+=2)rect(footwear[1],x+i,y,1,2);
      }else line(ink,dot(foot,-2*dx,2),dot(toe,dx,3),2);
      line('#c08143',dot(knee,-3,2),dot(knee,3,2));
      line(dark,dot(knee,-3,3),dot(knee,3,3));
      if(plate){
        part(knee,between(knee,foot,.62),5*scale,4*scale,silver);
        line(silver[4],dot(knee,-3,-1),dot(knee,1,-2));
        rect(gold,knee[0]+2,knee[1],2,1);
      }
    }
    function torso(){
      if(robe&&!costume?.fullApron){
        const trim=costume?.trim??gold;
        const sway=R(p.step*3-p.ev*(p.shift[0]*.23+dx*3)+sin(p.phase)*1.5);
        const length=(costume?.hem??17)-R(8*p.ev+2*p.hit+11*(g?.knees||0));
        for(let j=0;j<=length;j++){
          const x=hip[0]+R(sway*j/17),y=hip[1]+j-2;
          const r=R(((costume?.waist??9*(fit?.waist??1))+R(j/4))*(1+((costume?.hemScale??fit?.hem??1)-1)*j/Math.max(1,length)));
          rect(ink,x-r-1,y,r*2+3);
          for(let k=-r;k<=r;k++){
            const fold=R(k*9/r),edge=j+17-length+R(A(k)*.18);
            if(edge>18)continue;
            const shade=fold<-6?1:fold<-3?3:fold<0?2:fold<3?1:fold<6?2:0;
            rect(edge===18?ink:edge===17?trim:edge===15?fabric[4]:fabric[shade],x+k,y);
            if(!p.back&&A(fold-3*dx)<.65)rect(j%5===0?shine:trim,x+k,y);
          }
        }
      }
      if(costume?.panel)return costume.panel(ctx,p,{part,dot,between});
      if(farmShirt){
        // A camisa termina no cinto. O quadril acompanha o tecido da calça.
        part(dot(hip,-4,1),dot(hip,4,1),5,5,canvasPants);
        ctx.save();ctx.beginPath();ctx.rect(-80,-104,160,hip[1]+105);ctx.clip();
      }else if(costume&&!costume.equipped){
        // Terminar a peça na barra, sem projetar a cintura sobre os joelhos.
        ctx.save();ctx.beginPath();ctx.rect(-80,-104,160,hip[1]+109);ctx.clip();
      }
      const chestWidth=costume?(side?costume.depth:costume.chest):(plate?12:side?9:11)*(fit?.chest??1);
      const waist=costume?.waist??(side?8:9)*(fit?.waist??1);
      part(chest,hip,chestWidth,waist,bare&&!opt.farmer&&!dye&&(side||p.back)?vest:cuirass);
      if(farmShirt)ctx.restore();
      if(costume&&!costume.equipped){
        ctx.restore();
        line(ink,dot(hip,1-costume.waist,4),dot(hip,costume.waist-1,4));
        return;
      }
      if(bare&&!opt.farmer&&(side||p.back)){
        line(boot[1],dot(chest,side?-dx*6:-7,-1),dot(hip,side?-dx*4:6,-2),4);
        line(hide[3],dot(chest,side?-dx*6:-7,-1),dot(hip,side?-dx*4:6,-2),1);
      }
      const buckle=dot(hip,dx*6,-1);
      if(leather){
        const end=dot(hip,-2*dx+R(p.step*2),4);
        part(dot(end,-6,0),dot(end,6,0),3,3,cuirass);
        line(dark,dot(end,-7,0),dot(end,7,0));
        for(const j of [-5,0,5])rect(gold,end[0]+j,end[1]+1,1,1);
      }
      if(farmShirt){
        // Dobras de tecido sob os suspensórios.
        for(const s of [-1,1]){
          const seam=dot(hip,s*3,-4);
          line(fabric[2],dot(seam,s,-5),seam);
          line(fabric[4],dot(seam,-1,-3),dot(seam,-1,-1));
        }
      }
      for(const s of (bare&&p.back&&!opt.farmer?[]:[-1,1])){
        const top=dot(chest,s*(side?4:7)+dx*3,-3);
        const end=dot(hip,s*(farmShirt&&p.back?1:side?2:5)+dx*4,-2);
        line(ink,top,end,4);line(robe?gold:boot[2],top,end,2);
        line(robe?shine:hide[3],dot(top,-1,0),dot(end,-1,0));
        if(!p.back)gem(between(top,end,.56),gold);
      }
      if(leather){
        for(let j=0;j<3;j++){
          const c=between(chest,hip,.34+j*.2);
          line(dark,dot(c,-6,0),dot(c,6,0),2);
          line(cuirass[3],dot(c,-5,-1),dot(c,4,-1));
          for(const s of [-1,1])rect(gold,c[0]+s*6,c[1]-1,1,1);
        }
      }
      if(leather&&variant===1)for(let n=-1;n<=1;n++)gem(dot(chest,n*5,4),silver[3]);
      if(mail){
        for(let row=0;row<5;row++){
          const m=between(chest,hip,row*.2);
          for(let i=-7+(row%2);i<=7;i+=variant===4?5:3){
            rect(silver[0],m[0]+i,m[1],3,2);rect(steel[3],m[0]+i,m[1],2);
          }
        }
        line(fabric[2],dot(chest,-7,-2),dot(hip,5,-2),4);
        if(variant>0)gem(dot(chest,0,5),steel[3]);
      }
      if(plate){
        // Cota, peitoral sobreposto e faixa tingida entre as placas.
        const center=dot(hip,dx*4,0);
        const length=costume?.tabard??12;
        for(let j=0;j<length;j++){
          const width=6-Math.max(0,j-length+4),x=center[0]+R(p.step*j*.18),y=center[1]+j;
          rect(ink,x-width-1,y,width*2+3);
          rect(j===length-2?gold:fabric[2],x-width,y,2*width+1);
          rect(fabric[3],x-width+1,y,2,1);
        }
        for(let j=0;j<3;j++){
          const pivot=between(chest,hip,.2+j*.23);
          for(const s of [-1,1]){
            const a=dot(pivot,s*(9-j),-2),b=dot(pivot,dx*3,1);
            line(silver[0],a,b,2);line(s<0?silver[4]:silver[2],dot(a,0,-1),dot(b,0,-1));
          }
        }
        part(dot(chest,-8,-1),dot(chest,8,-1),4,4,fabric);
        gem(dot(chest,dx*5,2));
      }
      const beltWidth=R(waist)-2;
      part(dot(hip,-beltWidth,0),dot(hip,beltWidth,0),3,3,boot);
      if(!p.back){rect(gold,buckle[0]-2,buckle[1]-1,5,4);rect(dark,buckle[0]-1,buckle[1],3,2);rect(shine,buckle[0]-2,buckle[1]-1,3)}
      if(!robe&&!leather&&!plate&&!mail&&!(farmShirt&&p.back)){
        line('#713922',dot(chest,-4,0),dot(chest,0,4),2);
        line('#713922',dot(chest,0,4),dot(chest,4,0),2);
        rect(shine,chest[0],chest[1]+5,1,2);
      }
      if(robe&&variant){
        for(let j=0;j<variant;j++)gem(dot(hip,dx*4+(j-(variant-1)/2)*5,6+2*(j%2)),fabric[4]);
      }
      if(robe||leather){
        const collar=dot(chest,0,-1);
        part(dot(collar,-8,-1),dot(collar,8,-1),4,4,fabric);
        if(!p.back)gem(dot(collar,dx*5,3),robe?ice[3]:gold);
      }
    }
    function mantle(){
      if(!opt.cloak)return;
      if((p.back||opt.cloak.civil)&&costume?.cape)return costume.cape(ctx,p);
      const {color}=opt.cloak,drift=R(sin(p.phase-.8)*(p.walk?3:1)-dx*(p.ev*8+p.hit*5));
      const end=R((opt.cloakLength||26)-p.ev*8-p.hit*3-12*(g?.knees||0));
      for(let j=0;j<end;j++){
        const u=j/end,width=R((side?5:8)+u*(costume?(side?7:13):5));
        const x=R(chest[0]-dx*(7+u*(6+11*(g?.fold||0)))+drift*u),y=chest[1]-3+j;
        for(let i=-width;i<=width;i++){
          const q=i/width,hem=end-j-R(A(q)*3)-R(sin(q*6+p.phase)*u);
          if(hem<1)continue;
          rect(hem===1||A(i)===width?ink:hem===3?gold:color,x+i,y);
          if(hem>3&&A(i)<width){
            if(q>.45||A(q+.28)<.12)rect('#0b112b65',x+i,y);
            else if(q<-.52)rect('#fff6b631',x+i,y);
          }
        }
      }
      if(p.back)gem(dot(chest,-dx*6,7));
    }
    function pendant(){
      if(!opt.pendant||p.back)return;
      const pin=dot(chest,dx*6+p.step*1.5,7);
      for(const s of [-1,1])line(gold,dot(chest,dx*4+s*5,0),pin);
      gem(pin,opt.pendant.color);
    }
    const axialWalk=!costume&&A(dx)<.1&&(p.walk||p.idle)&&!g;
    function arm({shoulder,elbow,hand,s}){
      if(costume?.armArt)return costume.armArt(ctx,{shoulder,elbow,hand,s},p,{part,dot,between});
      // Volume da manga visto por trás, sem mudar a pega nem a costura do rig.
      if(axialWalk&&p.back&&farmShirt){
        shoulder=dot(shoulder,2*s,0);
        elbow=dot(elbow,s,0);
      }
      const upper=between(shoulder,elbow,.68);
      part(shoulder,elbow,costume?.arm??5*(fit?.arms??1),costume?.forearm??4*(fit?.arms??1),costume?.sleeve||(bare&&!opt.farmer?hide:fabric));
      if(bare&&!opt.farmer){
        const cap=between(shoulder,elbow,.4);
        part(shoulder,cap,5,5,dye||vest);
        if(side){
          // A costura curva separa a manga do colete sob o cabelo.
          const rim=dot(shoulder,dx*4,0);
          line(boot[1],dot(rim,-dx,-3),rim,2);
          line(boot[1],rim,dot(cap,dx*4,1),2);
          line(hide[3],dot(shoulder,-2,0),dot(shoulder,1,-1));
          rect(cloth[2],shoulder[0]-2,shoulder[1]);
        }
        line(boot[1],dot(cap,-3,2),dot(cap,3,2),2);
        line(hide[3],dot(cap,-3,1),dot(cap,2,1));
      }
      if(plate||opt.pauldrons){
        part(shoulder,between(shoulder,elbow,.28),7,6,steel);
        const edge=between(shoulder,elbow,.34);
        line(silver[0],dot(edge,-5,2),dot(edge,5,2),2);
        line(gold,dot(edge,-4,1),dot(edge,4,1));
        rect(shine,shoulder[0]-3,shoulder[1]-3,3,1);
      }else if(costume&&!costume.equipped){
        const cuff=between(shoulder,elbow,.42);
        line(costume.sleeve[1],dot(cuff,-3,1),dot(cuff,3,1),2);
        line(costume.sleeve[3],dot(cuff,-3,0),dot(cuff,3,0));
      }else if(leather||robe){
        part(shoulder,between(shoulder,elbow,.26),5,5,cuirass);
        const rim=between(shoulder,elbow,.44);
        line(leather?dark:blue[0],dot(rim,-4,1),dot(rim,4,1),2);
        line(gold,dot(rim,-3,0),dot(rim,3,0));rect(shine,rim[0]-3,rim[1]);
      }else line(cloth[1],dot(upper,-3,1),dot(upper,3,1));
      part(elbow,hand,costume?.forearm??4*(fit?.arms??1),3*(fit?.arms??1),costume?.sleeve||(plate?silver:leather?boot:bare?skin:fabric));
      if(farmShirt){
        // A dobra e o punho seguem o eixo do antebraço mesmo com a ferramenta erguida.
        part(between(shoulder,elbow,.72),elbow,5,4.5,fabric);
        part(elbow,between(elbow,hand,.32),4.3,4,rolledLinen);
      }else{
        const cuff=between(elbow,hand,.62);
        part(between(elbow,hand,.31),cuff,4,3,costume?.sleeve||(robe?(costume?.equipped?fabric:cloth):leather||bare?hide:silver));
        rect(bare?gold:shine,cuff[0]-1,cuff[1]-2,2);
      }
      const palm=costume?.palm??(costume&&!costume.equipped?4:3);
      part(hand,hand,palm,palm,costume?.skin||(leather?boot:skin));
    }
    function face(){
      const tilt=p.headTilt||dx*(g?.fold||0)*.87;
      if(tilt){ctx.save();ctx.translate(head[0],head[1]);ctx.rotate(tilt);ctx.translate(-head[0],-head[1]);}
      if(opt.portrait){
        opt.portrait(ctx,p);
        if(tilt)ctx.restore();
        return;
      }
      const [sx,sy,w]=QuadrosPersonagem['walk/'+opt.dir].frames[0];
      const cx=[27,29,19,24,22,19,19,19][p.i];
      const top=dot(head,-17,-13);
      for(let j=0;j<30;j++){
        const half=j<23?17:[12,10,9,8,6,5,4][j-23];
        const shift=R(dx*Math.max(0,j-20)*.49);
        const l=Math.max(0,cx+shift-half),r=Math.min(w,cx+shift+half);
        ctx.drawImage(base,sx+l,sy+j,r-l,1,top[0]+17+l-cx,top[1]+j,r-l,1);
      }
      if(tilt){
        if(tilt>.6&&side){
          const eye=dot(head,dx*5,5);
          rect('#f2b56a',eye[0]-2,eye[1]-2,4,5);
          rect('#522d1e',eye[0]-2,eye[1],4);
        }
        ctx.restore();
      }
    }
    // Faíscas determinísticas em torno da peça. A afinidade mantém a própria cor.
    const rank=opt.level??Mostruario.cost(Mostruario.read(opt.id));
    // Centelhas de melhoria flutuam além do contorno projetado.
    function sparks(a,b,seed=0,width=3){
      if(!rank)return;
      const vx=b[0]-a[0],vy=b[1]-a[1],length=Math.hypot(vx,vy);
      if(length<1)return;
      const count=[0,1,1,2,2,3,4,5,6,7,9][rank];
      const time=opt.sparkTime??p.t;
      const history=opt.trails;
      const key=[opt.id,rank,opt.element,seed].join('/');
      const past=history?.get(key)||[];
      const points=[];
      const ox=opt.worldX||0,oy=opt.worldY||0;
      const tone=Encanto.palette[opt.element]||['#e99632','#ffd777','#fffae4'];
      ctx.save();
      // As amostras ficam no mundo quando a mão ou o personagem avança.
      while(past.length&&(time-past[0].time>.145||time<past[0].time))past.shift();
      for(const sample of past){
        const fade=1-(time-sample.time)/.145;
        for(const [x,y,light] of sample.points){
          ctx.globalAlpha=light*fade*fade*.52;
          rect(tone[1],x-ox,y-oy);
        }
      }
      for(let i=0;i<count;i++){
        const life=rank<5?.18+rank*.15:.65+rank*.035;
        const age=((time*1.65+seed+i*.618)%1)/life;
        if(age>=1)continue;
        const center=between(a,b,.19+((seed+.24+i*.391)%.64)+age*.14);
        const radius=(width+4+age*4+sin(i*2.4+age*3))*(i%2?-1:1);
        const pos=dot(center,-vy/length*radius,vx/length*radius);
        if(pos[0]<-76||pos[0]>76||pos[1]<-100||pos[1]>35)continue;
        const light=sin(Math.PI*age);
        points.push([pos[0]+ox,pos[1]+oy,light]);
        if(rank>=3){
          ctx.globalAlpha=light*(.12+.012*rank);
          oval(tone[0],pos[0],pos[1],rank===10?3:2,rank===10?3:2);
        }
        ctx.globalAlpha=light*(rank<3?.78:1);
        if(rank>=3&&light>(rank<5?.78:.68)&&(rank<=4||rank===10||i%2===0)){
          const r=rank===10&&light>.92?2:1;
          line(tone[1],dot(pos,0,-r),dot(pos,0,r));line(tone[1],dot(pos,-1,0),dot(pos,1,0));
        }
        rect(tone[2],pos[0],pos[1]);
      }
      if(history&&(!past.length||time-past.at(-1).time>=.016)){
        past.push({time,points});history.set(key,past);
      }
      ctx.restore();
    }
    function sword(h,v,sheathed=false,offhand=false){
      const [x,y]=v,len=Piloto.weaponLength(model)+(opt.stance?.shaftExtra||0),mag=Math.max(.25,Math.hypot(x,y)),nx=-y/mag,ny=x/mag;
      // A mão dominante segura perto do pomo. Deslocar a peça inteira,
      // preservando o comprimento e o segundo ponto de apoio.
      const grip=p.joined&&p.cut&&!sheathed&&!offhand?(opt.stance?.gripEnd||0):0;
      const at=(d,k=0)=>dot(h,x*(d+grip)+nx*k,y*(d+grip)+ny*k);
      line(ink,at(-7),at(6),5);line(hide[1],at(-7),at(5),3);
      for(let j=-5;j<3;j+=3)line(gold,at(j,-1),at(j,1));
      gem(at(-8),accent);
      if(!['sword','dagger'].includes(family)&&family){
        const reach=len;
        const end=at(reach);
        const shaft=family==='spear'?reach-17:reach;
        line(ink,at(-8),at(shaft),5);line(boot[3],at(-8),at(shaft),3);line(accent,at(-6,-1),at(shaft,-1));
        if(family==='spear'){
          for(const outline of [true,false])for(let j=-19;j<=0;j++){
            const radius=R(j<-15?2+(j+19)*.65:-j*.31);
            if(outline){line(ink,at(reach+j,-radius),at(reach+j,radius),3);continue;}
            line(silver[3],at(reach+j,-radius),at(reach+j,radius),1);
            line(silver[1],at(reach+j),at(reach+j,radius),1);
          }
          line(silver[4],at(shaft),end);
          line(gold,at(shaft-3,-3),at(shaft-3,3),2);
        }else if(family==='hammer'||family==='axe'){
          // Visto pelas costas, o machado desce pelo ombro esquerdo. O fio lidera a descida.
          const axe=family==='axe',sign=dx<-.1||(axe&&dy<-.99&&!sheathed)?-1:1;
          for(const outline of [true,false])for(let j=axe?-10:-6;j<=(axe?7:6);j++){
            const width=axe?13-R((j+1)*(j+1)*.067):9-(A(j)>4?2:0);
            const base=axe?(j<-4?-R(6*Math.sqrt((-4-j)/6)):j>5?0:4):width;
            const edge=at(reach+j,width*sign),heel=at(reach+j,-base*sign);
            if(outline){line(ink,heel,edge,3);continue;}
            if(!axe&&j===0&&!sheathed)opt.contactSample?.(end,at(0),
              Array.from({length:13},(_,i)=>{
                const r=Math.abs(i-6)>4?7:9;
                return [at(reach+i-6,r),at(reach+i-6,-r),at(reach+i-6)];
              }).flat());
            if(axe&&j===-1)opt.contactSample?.(edge,heel,
              Array.from({length:18},(_,i)=>at(reach+i-10,(13-R((i-9)*(i-9)*.067))*sign)));
            line(silver[j===5?4:j>1?3:j===-5?2:1],heel,edge);
            line(silver[4],edge,at(reach+j,(width-1)*sign),2);
            if(!axe)line(silver[2],heel,at(reach+j,(-base+1)*sign),2);
          }
          if(axe)line(boot[3],at(reach-7),at(reach+6),3);
          else for(const s of [-1,1])line(gold,at(reach-4,s*5),at(reach+4,s*5));
          gem(end,accent);
        }else if(family==='flail'){
          // A corrente tensiona na saída, passa pelo alvo depois da mão e volta a pender.
          const lead=p.heavy?.735:.55;
          const tension=p.cut?Math.min(1,p.t/.24,(1-p.t)/.21):0;
          const angle=(p.t-lead)*Math.PI*(p.heavy?4.2:2.3);
          const drop=(1-tension)*1.42+.39*sin(angle)*tension;
          const chain=18*cos(drop);
          const ball=dot(end,(dx*cos(angle)-dy*sin(angle))*chain,
            (dy*cos(angle)+dx*sin(angle))*.55*chain+18*sin(drop));
          const weight=tension;
          let previous=end;
          for(let k=1;k<=7;k++){
            const lag=sin(Math.PI*k/7);
            const joint=dot(between(end,ball,k/7),lag*3*weight*sin(angle),lag*(2-weight*2));
            line(ink,previous,joint,3);line(k%2?silver[3]:silver[1],previous,joint);
            previous=joint;
          }
          for(let j=0;j<6;j++){
            const a=j*Math.PI/3+p.phase;
            line(ink,ball,dot(ball,cos(a)*8,sin(a)*8),3);
            line(silver[3],ball,dot(ball,cos(a)*8,sin(a)*8));
          }
          part(ball,ball,6,6,silver);gem(ball,accent);
          if(fx)fx.glow(ball,10);
          sparks(end,ball,0,10);
        }else{
          const size=family==='wand'?4:6;
          part(end,end,size,size,family==='mace'?silver:hide);
          if(family==='mace'){
            for(const j of [-4,0,4]){
              line(ink,at(reach-5,j),at(reach+5,j),3);
              line(silver[3],at(reach-5,j),at(reach+5,j));
            }
          }else if(family==='staff'){
            for(const s of [-1,1])line(gold,at(reach-4,4*s),at(reach+5,6*s),2);
          }
          gem(end,accent);
        }
        if(family!=='flail')sparks(at(10),end,0,({axe:10,hammer:10,spear:5,wand:5})[family]||7);
        if(layer!=='pegada'&&p.cut&&(family==='staff'||family==='wand')){
          const staff=family==='staff',release=staff?(p.heavy?.69:.53):(p.heavy?.67:.45);
          const key=fx?opt.element:model.mat==='fire'?'fire':staff?'storm':'frost';
          const aura=fx||Encanto.make(ctx,key,frame);
          const charge=Math.min(1,p.t/release)*Math.min(1,(1-p.t)*3);
          aura.glow(end,5+charge*(staff?11:7));
          for(let i=0;i<(p.heavy?5:3);i++){
            const theta=p.phase*1.6+i*Math.PI*2/(p.heavy?5:3);
            const radius=3+charge*(staff?9:5);
            const rune=dot(end,cos(theta)*radius,sin(theta)*radius*.66);
            rect(Encanto.palette[key][2],rune[0],rune[1],2,2);
          }
        }else if(fx){fx.glow(end,10);fx.spark(end,1,true)}
        return;
      }
      const guard=p.great&&!sheathed?12:3;
      if((p.great||family==='sword')&&!sheathed&&!offhand)opt.contactSample?.(at(len),at(guard),
        Array.from({length:len-guard},(_,i)=>{
          const r=Math.min(p.great?4:metal===ice?3:2,R((len-guard-i-1)*.5));
          return [at(guard+i+1,r),at(guard+i+1,-r)];
        }).flat());
      if(guard>3){
        line(ink,at(-5),at(guard),6);line(boot[2],at(-5),at(guard),4);
        for(let k=-4;k<guard;k+=3)line(gold,at(k,-1),at(k,1));
      }
      for(let j=guard;j<=len;j++){
        const r=Math.min(p.great?4:metal===ice?3:2,R((len-j)*.5));
        line(ink,at(j,-r-1),at(j,r+1),2);
      }
      for(let j=guard+1;j<=len;j++){
        const r=Math.min(p.great?4:metal===ice?3:2,R((len-j)*.5));
        line(sheathed?boot[1]:metal[2],at(j,-r),at(j,r),2);
        line(sheathed?boot[3]:metal[4],at(j,-r),at(j,-r),2);
        line(sheathed?dark:metal[1],at(j,r),at(j,r));
        if(!sheathed&&r>1){
          line(metal[3],at(j,-r+1),at(j,0));
          if(j%10===0&&metal===ice)line(shine,at(j-1,-1),at(j,1));
        }
      }
      const quillon=p.dual||side&&sheathed?4:p.great?9:7;
      line(ink,at(guard,-quillon),at(guard,quillon),4);line(gold,at(guard,1-quillon),at(guard,quillon-1),2);gem(at(guard),accent);
      sparks(at(guard),at(len-2),offhand?.47:0,p.great?7:p.dual?4:5);
      if(sheathed)gem(at(len-1));
      if(fx){
        fx.glow(at(3),6);
        if(!sheathed)fx.edge(Array.from({length:7},(_,i)=>at(guard+2+(len-guard-4)*i/6,-1)));
      }
    }
    function shield({center:[x,y],nx,inside}){
      if(opt.shieldType==='tower'){
        const w=R(14-8*nx*nx),lip=R(3*nx*(inside?-1:1));
        // A borda inferior afunila e a superior tem dois cantos chanfrados.
        for(let j=-17;j<=16;j++){
          const half=w-R(Math.max(0,-j-13)*.8+Math.max(0,j-10)*.55);
          rect(ink,x-half-Math.max(0,lip),y+j,2*half+1+A(lip),1);
          if(j===-17||j===16)continue;
          rect(silver[1],x-half+1,y+j,half*2-1,1);
          rect(inside?boot[1]:silver[3],x-half+2,y+j,Math.max(1,half*2-3),1);
          if(j>-15&&j<14&&half>3){
            rect(inside?boot[2]:fabric[1],x-half+3,y+j,half*2-5);
            if(!inside)rect(fabric[2],x-half+3,y+j,half-2);
          }
        }
        if(inside){
          for(const j of [-1,1]){rect(ink,x+j*R(w*.4)-1,y-12,3,25);rect(hide[3],x+j*R(w*.4),y-10,1,21)}
        }else{
          line(gold,[x,y-13],[x,y+11],2);
          for(const s of [-1,1]){
            line(gold,[x,y+4],[x+s*(w-3),y-3],2);
            for(const j of [-11,10])rect(shine,x+s*(w-2),y+j,1,2);
          }
          gem([x,y-3],silver[3]);
        }
        return;
      }
      // A face interna tem ripas, correias e rebites. O umbo só aparece por fora.
      const r=R(11-7*nx*nx),rim=R(nx*(inside?-2:2));
      oval(ink,x-rim,y+1,r,11);
      oval(silver[1],x-rim,y+1,r-1,10);
      oval(ink,x,y,r,11);
      oval(inside?silver[1]:silver[3],x,y,r-1,10);
      oval(silver[1],x,y,r-2,9);
      oval(inside?boot[1]:hide[2],x,y,r-3,8);
      for(let k=-r+5;k<=r-5;k+=3)rect(dark,x+k,y-6,1,13);
      for(const j of [-1,1])rect(shine,x-1,y+9*j,3);
      if(inside){
        for(const j of [-1,1]){
          const u=x+j*R(r*.42);
          rect(ink,u-1,y-6,3,13);
          rect(boot[3],u,y-5,1,11);
          rect(gold,u,y-6);rect(gold,u,y+6);
        }
      }else{
        oval(ink,x,y,Math.min(4,r-2),4);
        oval(silver[2],x,y,Math.min(3,r-3),3);
        if(r>=6)gem([x,y]);else rect(shine,x,y-1);
      }
    }
    function bow(h,nock,facing,angle,tension=0){
      // Ao apontar para norte/sul o arco abre na horizontal, com a corda na mão de tração.
      const aim=p.cross?0:p.raised;
      const at=(u,v)=>dot(h,(1-aim)*(u*facing+angle*v)+aim*(u*dx-v*dy*(dx<-.1?-1:1)),
        (1-aim)*(v+u*dy*.42)+aim*(u*dy*.55+v*(A(dx)+.16*A(dy))));
      if(family==='crossbow'){
        const axis=(u,v)=>p.bolt?dot(h,u*dx-v*dy,(u*dy+v*dx)*.55+u*p.stockPitch):at(u,v);
        line(ink,axis(-16,0),axis(12,0),7);line(boot[3],axis(-16,0),axis(12,0),5);
        line(silver[1],axis(-11,0),axis(12,0),2);
        const latch=p.shot&&p.t>=.32?7-15*Math.max(0,Math.min(1,(p.t-.55)/.19)):-8;
        for(const s of [-1,1]){
          const tip=axis(5,15*s);
          line(ink,axis(9,0),tip,5);line(accent,axis(9,0),tip,2);
          line(shine,tip,axis(latch,0));
          if(fx)fx.glow(tip,6);
          sparks(axis(6,0),tip,s<0?.4:0);
        }
        if(p.aim||p.shot&&(p.t<.32||p.t>.83)){
          line(shine,axis(-7,0),axis(15,0),2);gem(axis(15,0),silver[3]);
        }
        return;
      }
      for(const s of [-1,1]){
        const pts=[[0,0],[1,5],[0,10],[-3,15],[-7-4*tension,19-2*tension],[-6-5*tension,22-2*tension]].map(([u,v])=>at(u,s*v));
        line('#ffe7b1',pts.at(-1),nock);
        for(const [c,w] of [[ink,4],[hide[2],2],[gold,1]])for(let j=1;j<pts.length;j++)line(c,pts[j-1],pts[j],w);
        if(fx)fx.edge(pts.slice(1),!p.armed);
        sparks(pts[1],pts[4],s<0?.4:0);
        for(const j of [1,4])rect(accent,pts[j][0]-1,pts[j][1],3,2);
      }
      line(dark,at(0,-4),at(0,4),3);
    }
    // A ferramenta levantada continua no plano da mão nas vistas frontais.
    const behindBody=p.back||(g?.pitch>1&&!(opt.oficioRevisto&&g.kind==='hammer'&&dy>0));
    function accessory(){
      if(!g)return;
      const {kind,t,p:old,pulse}=g,h=right.hand;
      if(opt.oficioRevisto&&globalThis.FerramentasOficio?.special(g,h,dx,dy,{line,rect,dot,oval,gem,between})){
        if(kind==='hammer')part(h,h,3,3,costume?.skin||skin);
        return;
      }
      if(old.oficio||old.survival){
        const unit=QuadrosPersonagem[old.key].height/66;
        const draw=old.oficio?OficioVisual.tool:SobrevivenciaVisual.held;
        draw(ctx,{...old,hand:[h[0]*unit,h[1]*unit]},66);
      }else if(g.tool&&!['axe','pick'].includes(g.tool)&&globalThis.GestosRurais?.held){
        g.tip=GestosRurais.held(ctx,g,h,dx,dy);
        if(kind==='water'&&old.action==='water'&&!g.targeted&&t>.27&&t<.83){
          for(let j=0;j<6;j++){
            const r=(t*4+j/6)%1;
            rect(j%2?'#a5ecff':'#6fbedd',g.tip[0]+dx*r*6+j%3,g.tip[1]+r*r*16,2,2);
          }
        }
      }else if(['pick','axe','hoe','shovel'].includes(kind)){
        const u=cos(g.pitch)*dx+(g.arcSide??(dx<0?-1:1))*.31*Math.abs(dy);
        const v=cos(g.pitch)*dy*.34-sin(g.pitch);
        const at=(d,k=0)=>dot(h,u*d-v*k,v*d+u*k);
        const length=kind==='axe'?20:kind==='pick'?22:27,end=at(length);
        line(ink,at(-5),end,5);line(hide[2],at(-5),end,3);line(hide[4],at(-4,-1),at(length-1,-1));
        if(kind==='shovel'){
          for(let i=-4;i<6;i++){
            const r=5-Math.max(0,i);
            line(ink,at(27+i,-r),at(27+i,r),3);
            line(silver[i<2?2:4],at(27+i,-r),at(27+i,r));
          }
        }else if(kind==='pick'){
          for(const edge of [true,false])for(let i=-9;i<=9;i++){
            const d=length-i*i*.05,w=Math.max(0,2-Math.floor(Math.abs(i)/4));
            line(edge?ink:silver[i<0?3:2],at(d-w,i),at(d+w,i),edge?3:1);
            if(!edge)rect(silver[4],...at(d+w,i),1,1);
          }
        }else{
          if(kind==='axe'){
            const metal=globalThis.GestosRurais?.liga(g.tier)??[silver[1],silver[3],silver[4]];
            // Contornar antes de preencher preserva o fio claro nos dois sentidos.
            for(const edge of [true,false])for(let i=-3;i<=9;i++){
              const w=2+Math.floor(Math.max(0,i)*.42),k=u<0?-i:i;
              line(edge?ink:metal[i>=7?2:i<2?0:1],at(length-1-w,k),at(length-1+w,k),edge?3:1);
            }
          }else for(let i=-4;i<=8;i++){
            const w=i<4?1:5;
            line(ink,at(26-w,i),at(26+w,i),3);line(silver[i>5?4:2],at(26-w,i),at(26+w,i));
          }
        }
        gem(end,gold);
        const q=(t-.54)*3;
        if(q>0&&q<1)for(let i=-2;i<=2;i++)rect(kind==='pick'?silver[3]:hide[3],end[0]+i*q*6,end[1]-sin(q*Math.PI)*(6+i*2),2,2);
      }else if(kind==='water'){
        const spout=dot(h,dx*15,dy*8+5*pulse);
        line(ink,h,spout,5);line('#85bac4',h,spout,3);
        oval(ink,h[0],h[1],8,7);oval('#518798',h[0],h[1],7,6);
        line('#bee2df',dot(h,-5,-3),dot(h,5,-3),2);
        if(t>.27&&t<.83)for(let j=0;j<7;j++){
          const u=(t*4+j/7)%1;
          rect(j%2?'#a5ecff':'#6fbedd',spout[0]+dx*u*6+j%3,spout[1]+u*u*16,2,2);
        }
      }else if(kind==='fish'||kind==='reel'){
        const tip=dot(h,dx*34*cos(g.pitch),dy*18*cos(g.pitch)-34*sin(g.pitch));
        const u=kind==='fish'?pulse:1-pulse;
        const float=dot(h,dx*(23+27*u),dy*(13+12*u)+17);
        line(ink,h,tip,3);line(hide[4],h,tip);
        const mid=dot(between(tip,float,.5),0,5);line('#e3e5ca',tip,mid);line('#e3e5ca',mid,float);
        gem(float,'#fc5945');
      }else if(kind==='feed'){
        const rim=dot(h,dx*5,-2);
        oval(ink,...rim.slice(0,2),7,5);
        oval('#a26233',rim[0],rim[1],6,4);
        oval('#ffd078',rim[0],rim[1]-2,6,2);
        for(let i=0;i<5;i++){
          const u=(t-.37-i*.035)*3;
          if(u>0&&u<1)rect(gold,rim[0]+dx*(5+6*u)+i-2,rim[1]+15*u*u,2,2);
        }
      }else if(['sow','harvest','gather'].includes(kind)){
        for(let j=0;j<4;j++){
          const u=Math.max(0,Math.min(1,(t-.32-j*.035)*3));
          if(!u||u===1)continue;
          const k=kind==='sow'?u:1-u;
          rect(kind==='sow'?gold:'#b2db65',h[0]+dx*7*k+j*2-3,h[1]+k*8-sin(u*Math.PI)*6,2,2);
        }
      }
      if(g.color&&pulse>.06){
        ctx.save();ctx.globalAlpha=pulse;
        for(let j=0;j<5;j++){
          const a=t*9+j*1.257;rect(g.color,h[0]+cos(a)*8,h[1]+sin(a)*7,2,2);
        }
        oval(g.color,h[0],h[1],4,4);oval(shine,h[0],h[1],2,2);ctx.restore();
      }else if(!['fall','hurt'].includes(kind))part(h,h,3,3,costume?.skin||(leather?boot:skin));
    }
    function mountPoint(){
      return dot(chest,side?-dx*12:p.back?11:-11,side?-4:-8);
    }
    function carry(){
      if(opt.shovel&&g?.kind!=='shovel'){
        const h=mountPoint(),end=dot(h,side?-dx*3:p.back?-15:15,25);
        line(ink,h,end,5);line(hide[2],h,end,3);part(end,dot(end,0,6),5,2,silver);
      }
      if(opt.empty)return;
      const h=mountPoint();
      if(side&&!p.dual&&!p.bow){
        for(const d of [4,14]){
          const grip=dot(h,-dx*2,d);
          line(ink,grip,dot(hip,0,d-11),5);
          line(hide[2],grip,dot(hip,0,d-11),3);
          rect(gold,grip[0]+dx*3,grip[1],2,2);
        }
      }
      if(p.bow){
        const mount=dot(chest,-6*dx+9*dy,(-6*dy-9*dx)*.55-3);
        const facing=A(dx)<.1?.35:dx;
        bow(mount,dot(mount,-6*facing,-3*dy),facing,.58*dy-.29*dx);
      }
      else if(p.dual){
        for(const s of [-1,1])sword(dot(hip,s*9,0),[s*.35,.77],true,s<0);
      }else sword(h,side?[dx*(.17-.88*(g?.fold||0)),.84-.65*(g?.fold||0)]:[p.back?-.64:.64,.78],true);
    }
    const onBack=(!p.armed&&!p.handCarry)||(p.change&&p.draw<(p.bow?4/15:.29));
    function held(){
      if(onBack||opt.empty)return;
      if(!p.bow){
        let h=right.hand,v=p.blade;
        if(p.change&&!p.joined&&!p.dual){
          const q=Math.min(1,(p.draw-.29)/.4);
          h=between(mountPoint(),h,q);
          const a=Math.atan2(v[1],v[0]),start=p.back?2.17:1;
          const theta=start+(a-start-2*Math.PI)*q;
          v=q===1?v:[cos(theta),sin(theta)];
        }
        if(p.cut&&opt.runes?.includes('echo')&&frame>2){
          const old=Piloto.pose(opt,frame-3),from=old.limbs[1].hand;
          ctx.save();ctx.globalAlpha=.42;
          line('#bd9aff',from,dot(from,old.blade[0]*26,old.blade[1]*26),4);
          ctx.restore();
        }
        sword(h,v);
      }else{
        const h=left.hand,f=A(dx)<.1?.35:dx;
        const rest=dot(h,-6*f,-3*dy);
        const tension=p.pull*(1-p.release);
        const nock=between(rest,right.hand,Math.min(1,p.raised*1.6)*(1-p.release));
        const low=-dx*.34-dy*.42*(1-A(dx))+.08*(1-p.raised);
        const tilt=p.pickup?(.58*dy-.29*dx)*(1-p.gripPhase)+low*p.gripPhase:low;
        bow(h,nock,f,tilt,tension);
        if(!p.cross&&(p.aim||(p.shot&&p.raised>.34&&p.t<Piloto.profile(opt.id).wind))){
          const travel=p.shot?Math.min(25,Math.max(0,p.t-Piloto.profile(opt.id).wind)*135):0;
          const tail=dot(nock,dx*travel,dy*travel*.55);
          const elevation=opt.form?Math.max(-14,Math.min(14,(h[1]-tail[1])-dy*13)):0;
          const tip=dot(tail,dx*33,dy*18+elevation);
          line(ink,tail,tip,3);line(shine,tail,tip);
          const back=dot(tip,-dx*4,-dy*2);
          line(silver[3],dot(back,-dy*2,dx*2),tip,2);
          line(silver[3],dot(back,dy*2,-dx*2),tip,2);
          if(fx)fx.arrow(tip,dx,dy,0);
          line(hide[3],tail,dot(tail,dx*5,dy*3),2);
        }
      }
    }
    const rear=p.overhead||p.highGuard?false:p.pickup&&p.draw<.5?!p.back:p.back||(!p.bow&&((p.cut&&p.blade[2]<-.3)||(opt.action==='guard'&&dx<-.3)));
    const mount=p.buckler;
    const dualFar=p.dual&&!onBack&&(left.hand[2]<chest[2]-2);
    function offhand(){
      sword(left.hand,p.secondBlade,false,true);
      part(left.hand,left.hand,3,3,costume?.skin||(leather?boot:skin));
    }
    if(layer==='retrato'){
      face();
      ctx.restore();return;
    }
    if(layer==='pegada'){
      held();
      if(p.dual&&!onBack)offhand();
      for(const {hand,elbow} of limbs){
        const cuff=between(elbow,hand,.65);
        part(cuff,hand,3,4,skin);
      }
      ctx.restore();return;
    }
    if(layer==='secundaria'){
      const s=p.back?-1:1;
      sword(dot(hip,s*12,-4),[s*.48,.57],true,true);
      ctx.restore();return;
    }
    const adorn=slot=>costume?.draw?.(slot,p,{ctx,rect,line,oval,gem,part,dot,between});
    group('costas',()=>{
      if(!p.back)mantle();
      costume?.hairBehind?.(ctx,p);
      adorn('costas');
      if(onBack&&!p.back&&!opt.hideStarter)carry();
      if(rear)held();
      if(rear&&p.bow&&opt.stance?.bowArm&&p.raised>.45){
        // Dedos sobre a empunhadura, atrás da cabeça e da roupa.
        const palm=costume?.skin||skin;
        part(left.hand,left.hand,3,3,palm);
        line(palm[3],dot(left.hand,-1,-1),dot(left.hand,1,-1),1);
      }
      if(behindBody)accessory();
      if(dualFar)offhand();
      if(mount?.behind)shield(mount);
    });
    const legs=limbs.slice().sort((a,b)=>p.walk&&A(dx)>.1?(a.s-b.s)*dx:a.foot[2]-b.foot[2]);
    group('pernas',()=>legs.forEach(leg));
    // No eixo vertical, a torção da passada não troca a camada das mangas.
    const fixedSeam=(opt.stance?.seam||opt.stance?.depth)&&(p.walk||p.idle)&&!g;
    const axialSleeves=axialWalk||costume&&(!costume.equipped||fixedSeam)&&A(dx)<.1;
    const inFront=l=>{
      if((opt.foregroundGrip||opt.stance?.twoHandFront)&&p.joined)return true;
      if(opt.stance?.bowArm){
        if(l.s<0)return !p.back||l.near;
        return !p.back;
      }
      return opt.stance?.rearGrip?false:axialSleeves?dy>0:l.near;
    };
    group('bracos',()=>limbs.filter(l=>!inFront(l)).forEach(arm));
    group('roupa',()=>{
      torso();
      if(opt.neckHeight&&!opt.portrait&&!p.back&&!g?.fold){
        const nape=dot(head,-dx*2,12),collar=dot(chest,dx*2,-1);
        part(nape,collar,4,3,skin);
        line(boot[1],dot(collar,-3,0),dot(collar,0,2));
        line(boot[1],dot(collar,0,2),dot(collar,3,0));
      }
      opt.insignia?.(ctx,p);pendant();if(p.back)mantle();adorn('roupa')});
    group('frente',()=>{
      limbs.filter(inFront).forEach(arm);
      // Preserve o contorno da cabeça em todo o arco, inclusive no saque e no retorno.
      // A parte da lâmina que ultrapassa o cabelo continua visível.
      if(onBack&&p.back&&!opt.hideStarter)carry();
      if(mount&&!mount.behind)shield(mount);
      if(p.dual&&!onBack&&!dualFar)offhand();
      if(!rear&&p.joined&&!left.near&&!inFront(left)){
        part(between(left.elbow,left.hand,.35),left.hand,3,3,fabric);
      }
      if(!right.near&&(p.overhead||p.highGuard)&&right.hand[0]>chest[0]+5)arm(right);
      if(!rear)held();
      if(!behindBody)accessory();
      const broadGrip=opt.stance?.gripSpacing&&p.joined&&p.cut&&!onBack&&!rear;
      if(!onBack&&!rear&&!broadGrip){
        const h=p.bow?left.hand:right.hand;
        if(!p.bow&&p.cut){
          const palm=costume?.skin||(leather?boot:skin);
          const cuff=between(right.elbow,h,.67);
          part(cuff,h,3,3,palm);
          // Dedos cruzam o cabo, sem girar o antebraço com a lâmina.
          const [u,v]=p.blade,mag=Math.hypot(u,v)||1;
          for(let j=-2;j<=1;j+=2){
            const knuckle=dot(h,j*u/mag,j*v/mag);
            line(palm[3],dot(knuckle,-2*v/mag,2*u/mag),dot(knuckle,2*v/mag,-2*u/mag),2);
          }
          if(p.joined){
            part(left.hand,left.hand,3,3,palm);
            line(palm[3],dot(left.hand,-v/mag*2,u/mag*2),dot(left.hand,v/mag*2,-u/mag*2),2);
          }
        }else part(h,h,3,3,costume?.skin||(leather?boot:skin));
      }
      if(p.joined&&!rear&&!p.cut)part(left.hand,left.hand,3,3,costume?.skin||(leather?boot:skin));
      if(p.bow&&!p.back&&(p.bolt||p.raised>.45))part(right.hand,right.hand,3,3,costume?.skin||(leather?boot:skin));
      adorn('maos');
      face();
      // Na elevação frontal o braço de apoio cruza diante da barba.
      if(opt.stance?.twoHandFront&&p.cut&&p.joined&&right.hand[1]<chest[1]+3){
        ctx.save();
        ctx.beginPath();
        ctx.rect(chest[0]-17,head[1]+7,34,28);
        ctx.rect(chest[0]+10,head[1]-5,16,20);
        ctx.clip();
        arm(right);
        ctx.restore();
      }
      if(broadGrip){
        // A manga frontal já foi pintada. Feche os dedos por cima do cabo
        // e preserve a faixa de madeira visível entre as duas mãos.
        const palm=costume?.skin||skin;
        const [u,v]=p.blade,mag=Math.hypot(u,v)||1;
        const along=(h,d,k)=>dot(h,(d*u-k*v)/mag,(d*v+k*u)/mag);
        for(const {hand,elbow} of [left,right]){
          const wrist=between(elbow,hand,.68);
          part(wrist,wrist,4,4,boot);
          part(hand,hand,3,3,palm);
          for(const d of [-1,1]){
            line(palm[1],along(hand,d,-2),along(hand,d,2));
            line(palm[4],along(hand,d,-2),along(hand,d,0));
          }
        }
      }
      adorn('frente');

    });
    ctx.restore();
    if(layer==='all'&&opt.gripMask){
      const mask=opt.gripMask;
      mask.setTransform(1,0,0,1,0,0);
      mask.clearRect(0,0,mask.canvas.width,mask.canvas.height);
      const transform=ctx.getTransform();
      mask.setTransform(transform);
      if(opt.deferPortrait)opt.deferPortrait(()=>{
        mask.save();mask.setTransform(transform);
        paint(mask,base,opt,frame,'retrato',pose);
        mask.restore();
      });
      paint(mask,base,{...opt,contactSample:null,element:null,runes:null},frame,'pegada',pose);
      mask.resetTransform();
      mask.globalCompositeOperation='source-in';
      mask.drawImage(ctx.canvas,0,0);
      mask.globalCompositeOperation='source-over';
    }
  }
  return {paint};
})();
