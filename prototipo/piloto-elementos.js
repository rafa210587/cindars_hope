/* Efeitos por quadro. Sem aleatoriedade, para pausa e inspeção reproduzíveis. */
const Encanto=(()=>{
  const palette={
    fire:['#f44313','#ff9723','#fff395'],
    frost:['#1e9fff','#6cedff','#f2ffff'],
    storm:['#7442ff','#c69aff','#fbfcff'],
    venom:['#38ae36','#a1ee34','#f2ff81']
  };
  const {round:r,sin,cos}=Math;
  const move=(p,x,y)=>[r(p[0]+x),r(p[1]+y)];
  function make(c,key,frame){
    const colors=palette[key];if(!colors)return null;
    const [dark,mid,light]=colors;
    function pixel(p,color,w=1){
      c.fillStyle=color;c.fillRect(r(p[0])-Math.floor(w/2),r(p[1])-Math.floor(w/2),w,w);
    }
    function stroke(a,b,color,w=1){
      const dx=b[0]-a[0],dy=b[1]-a[1],n=Math.max(1,Math.abs(dx),Math.abs(dy));
      for(let j=0;j<=n;j++)pixel(move(a,j*dx/n,j*dy/n),color,w);
    }
    function glow([x,y],radius){
      const size=radius*(1+.1*sin(frame*.65));
      const g=c.createRadialGradient(x,y,0,x,y,size);
      g.addColorStop(0,mid+'ae');g.addColorStop(.44,dark+'55');g.addColorStop(1,dark+'00');
      c.fillStyle=g;c.fillRect(x-size,y-size,2*size,2*size);
    }
    function spark(p,i,big=false){
      const q=(frame+i*3)%8;
      if(key==='fire'){
        const tip=move(p,sin(frame+i)*2,-(big?6:3)-q*.65);
        stroke(p,tip,dark,3);stroke(p,move(tip,0,2),mid,2);
        pixel(p,light,2);pixel(move(tip,1,-2),mid);
      }else if(key==='frost'){
        const a=big?4:2;
        stroke(move(p,0,-a),move(p,0,a),mid);stroke(move(p,-a,0),move(p,a,0),light);
        pixel(p,light,2);
      }else if(key==='venom'){
        const bubble=move(p,sin(i+frame*.6)*2,-q);
        pixel(bubble,dark,big?5:3);pixel(bubble,mid,big?3:2);pixel(move(bubble,-1,-1),light);
      }else{
        const a=move(p,3,-4-q*.5),b=move(p,-2,-2);
        stroke(p,a,mid);stroke(a,b,light);stroke(b,move(p,0,3),light);
      }
    }
    function edge(points,quiet=false){
      let last=points[0];
      points.forEach((p,i)=>{
        glow(p,quiet?4:7);
        const tip=key==='storm'?move(p,sin(frame*3+i*5)*2,cos(frame+i*4)*2):p;
        stroke(last,tip,mid,quiet?1:2);stroke(last,tip,light);
        if(!quiet&&(i+frame)%3===0)spark(p,i);
        last=tip;
      });
    }
    function arrow(tip,dx,dy,travel){
      glow(tip,12);
      const normal=[-dy,dx];
      let last=tip;
      for(let i=1;i<=Math.min(13,Math.floor(travel/3));i++){
        const jitter=sin(frame*2.3+i*5)*(key==='storm'?4:1.6);
        const p=move(tip,-dx*i*3+normal[0]*jitter,-dy*i*1.65+normal[1]*jitter);
        if(key==='storm'||i<7)stroke(last,p,i<4?light:mid,key==='fire'?3:1);
        if(i%3===1)spark(p,i);
        last=p;
      }
      spark(tip,0,true);pixel(tip,light,3);
    }
    return {edge,glow,spark,arrow};
  }
  // A origem fica presa à última pose em tensão, mesmo enquanto o braço relaxa.
  function flight(ctx,opt,frame){
    const family=Tecnica.family(opt.id),staff=family==='staff',magic=staff||family==='wand',heavy=opt.action==='heavy';
    if(opt.action!=='shot'&&!(magic&&(heavy||opt.action==='light')))return;
    const n=Piloto.frames(opt.action,opt.id)-1;
    const release=(magic?(staff?(heavy?.69:.53):(heavy?.67:.45)):Piloto.profile(opt.id).wind)*n;
    if(frame<release)return;
    const p=Piloto.pose(opt,Math.floor(release)),[hand,string]=p.limbs.map(l=>l.hand);
    const f=(frame-release)/(n-release),travel=f*(p.cross?290:120);
    if(travel>155)return;
    const anchor=magic?move(string,p.blade[0]*(staff?36:20),p.blade[1]*(staff?36:20)):p.cross?move(hand,-7*p.dx,-4*p.dy):string;
    const tail=move(anchor,travel*p.dx,travel*p.dy*.55);
    const size=p.cross?22:33,tip=move(tail,size*p.dx,size*p.dy*.55);
    const type=palette[opt.element]?opt.element:magic?(opt.id.endsWith('fire')?'fire':staff?'storm':'frost'):null;
    const fx=make(ctx,type,frame);
    ctx.save();ctx.translate(184,160);
    if(magic){
      for(let j=0;j<=6;j++){
        const pos=move(tail,-j*p.dx*2,-j*p.dy+Math.sin(j+frame)*1.5);
        fx.glow(pos,Math.max(2,(heavy?11:8)-j));ctx.fillStyle=palette[type][j>2?1:2];
        ctx.fillRect(pos[0]-1,pos[1]-1,j<2?4:2,j<2?4:2);
      }
      fx.spark(tail,frame,true);ctx.restore();return;
    }
    if(f<.29)fx?.glow(hand,14*(1-f/.29));
    ctx.fillStyle='#f2ddac';
    for(let i=0;i<=size;i++)ctx.fillRect(r(tail[0]+p.dx*i),r(tail[1]+p.dy*i*.55),2,2);
    fx?.arrow(tip,p.dx,p.dy,travel);
    if(opt.runes?.includes('echo')){
      ctx.fillStyle='#bf94f9';for(let i=0;i<size;i++)ctx.fillRect(r(tail[0]+p.dx*i),r(tail[1]+p.dy*i*.55)+6,1,1);
    }
    for(const s of [-1,1])for(let j=0;j<6;j++){
      const k=move(tip,-p.dx*j-p.dy*s*j*.46,-p.dy*j*.55+p.dx*s*j*.46);
      ctx.fillStyle='#fffce4';ctx.fillRect(k[0],k[1],2,2);
    }
    ctx.restore();
  }
  return {make,flight,palette};
})();
