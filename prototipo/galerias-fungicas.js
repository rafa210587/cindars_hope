/* Câmaras de micélio, desenhadas sobre a mesma malha que guarda a colisão. */
(() => {
  const W=1536,H=1024,cell=16;
  const rounded=p=>p.map(Math.round);
  function build(f,noise){
    const rng=(i,j)=>noise(i+471,j+1743,f.layout);
    const drift=(x,y,spread,i)=>rounded([x+(rng(i,1)-.5)*spread,y+(rng(i,2)-.5)*spread]);
    const mask=Array.from({length:H/cell},()=>Array(W/cell).fill('#'));
    function carve([x,y],rx,ry){
      for(let j=Math.max(8,Math.floor((y-ry)/cell));j<=Math.min(58,Math.floor((y+ry)/cell));j++){
        for(let i=Math.max(6,Math.floor((x-rx)/cell));i<=Math.min(90,Math.floor((x+rx)/cell));i++){
          const dx=((i+.5)*cell-x)/rx,dy=((j+.5)*cell-y)/ry;
          if(dx*dx+dy*dy<1)mask[j][i]='.';
        }
      }
    }
    const entrance=[261,819],landing=[768,614],grove=[983,266],exit=[1290,236];
    const centers=[entrance,drift(436,717,55,1),drift(603,674,70,2),landing,
      drift(908,500,62,4),drift(889,382,62,5),grove,drift(1103,325,55,7),drift(1184,253,48,8),exit,
      drift(319,514,88,10),drift(400,348,85,11),drift(590,278,90,12),drift(720,389,59,13),
      drift(1112,530,90,14),drift(1246,620,82,15),drift(1050,757,84,16),drift(842,791,65,17),
      [184,881],drift(527,499,64,20),drift(242,286,58,21)];
    const altar=rounded([(.23+.54*noise(18,7,f.layout))*W,(.24+.48*noise(22,31,f.layout))*H]);
    const chambers=[...centers,altar];
    const end=centers.length;
    for(const [i,p] of chambers.entries()){
      const large=[0,3,6,9].includes(i);
      carve(p,(large?75:52)+rng(i,3)*22,(large?59:40)+rng(i,4)*16);
      if(large||i===end)carve([p[0],p[1]+22],41,34);
    }
    function connect(ai,bi,offset,width){
      const a=chambers[ai],b=chambers[bi],length=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
      const nx=-(b[1]-a[1])/length,ny=(b[0]-a[0])/length;
      const count=Math.ceil(length/10),points=[];
      for(let k=0;k<=count;k++){
        const t=k/count,u=offset*Math.sin(t*Math.PI)*(1+.24*Math.sin(t*Math.PI*2));
        const pos=rounded([a[0]+(b[0]-a[0])*t+nx*u,a[1]+(b[1]-a[1])*t+ny*u]);
        carve(pos,width+2*Math.sin(t*6.28),width*.91);
        if(k===0||k===count||k%3===0)points.push(pos);
      }
      return points;
    }
    const rail=[centers[0]];
    for(let i=1;i<=9;i++)rail.push(...connect(i-1,i,(rng(i,5)-.5)*60,39+rng(i,6)*8).slice(1));
    const nursery=[12,15,17,20][Math.floor(rng(37,16)*4)],nest=centers[nursery];
    carve(nest,92,64);
    const loopEdges=[[0,18],[1,10],[10,11],[11,12],[12,13],[13,5],[13,19],[19,10],
      [19,2],[11,20],[4,14],[14,7],[14,15],[15,16],[16,17],[17,3]];
    for(const [i,[a,b]] of loopEdges.entries())connect(a,b,(rng(i,7)-.5)*85,34+rng(i,8)*7);
    // Filamentos mais finos levam da galeria-mãe ao berçário escolhido neste andar.
    const via=({12:5,15:7,17:2,20:1})[nursery];
    const tendril=connect(via,nursery,(rng(37,17)-.5)*100,32);
    const nearest=centers.map((p,i)=>[i,Math.hypot(p[0]-altar[0],p[1]-altar[1])]).sort((a,b)=>a[1]-b[1]);
    connect(nearest[0][0],end,10,36);
    return {cell,rows:mask.map(r=>r.join('')),rail,lamps:[],chambers,nursery,tendril,overlook:nest};
  }

  function polygon(ctx,pts,color){
    ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(...pts[0]);
    for(let k=1;k<pts.length;k++)ctx.lineTo(...pts[k]);
    ctx.closePath();ctx.fill();
  }
  function line(ctx,pts,color,width=1){
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(...pts[0]);
    for(let k=1;k<pts.length;k++)ctx.lineTo(...pts[k]);
    ctx.stroke();
  }
  function spot(ctx,x,y,w,h,ink){ctx.fillStyle=ink;ctx.fillRect(Math.round(x),Math.round(y),w,h);}
  function haze(ctx,x,y,r,color,opacity){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color+'00');
    ctx.save();ctx.globalAlpha=opacity;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore();
  }

  // Marching squares at the centers of the collision cells softens the stepped wall edge.
  function outlines(m){
    const segments=[],links=new Map(),c=m.cell;
    const opened=(x,y)=>m.rows[y]?.[x]==='.';
    const pairs=[[],[[3,2]],[[2,1]],[[3,1]],[[1,0]],[[3,2],[1,0]],[[2,0]],[[3,0]],
      [[0,3]],[[0,2]],[[0,3],[2,1]],[[0,1]],[[1,3]],[[1,2]],[[2,3]],[]];
    for(let y=0;y<m.rows.length-1;y++)for(let x=0;x<m.rows[0].length-1;x++){
      const flag=8*opened(x,y)+4*opened(x+1,y)+2*opened(x+1,y+1)+Number(opened(x,y+1));
      if(!flag||flag===15)continue;
      const coords=[[(x+1)*c,(y+.5)*c],[(x+1.5)*c,(y+1)*c],[(x+1)*c,(y+1.5)*c],[(x+.5)*c,(y+1)*c]];
      for(const [i,j] of pairs[flag]){
        const a=coords[i],b=coords[j];segments.push([a,b]);
        links.set(a.join(','),b);
      }
    }
    const path=new Path2D();
    while(links.size){
      const start=links.keys().next().value;
      let key=start,first=true;
      while(links.has(key)){
        const [x,y]=key.split(',').map(Number),next=links.get(key);
        if(first){path.moveTo(x,y);first=false;}else path.lineTo(x,y);
        links.delete(key);key=next.join(',');
      }
      path.closePath();
    }
    return {path,segments};
  }

  const capPalettes=[
    ['#243d41','#396762','#5c9284','#8cbe99','#b0dfb3','#e2edce','#426b6a'],
    ['#373343','#5b4867','#84677f','#ae829d','#e0b1c2','#f3d9d4','#705366'],
    ['#303c35','#596746','#848e53','#acc276','#d7de8d','#edf0be','#676f48']
  ];
  function cap(ctx,x,y,w,h,p,t){
    const crown=y-h,lean=Math.round(w*.16*Math.sin(t*5.9));
    polygon(ctx,[[x-6,y],[x-3,y-7],[x+lean-3,crown],[x+lean+3,crown],[x+2,y-10],[x+4,y-3],[x+8,y]],'#354d48');
    line(ctx,[[x-2,y-2],[x+lean-1,crown+3]],'#98ae8e',2);
    const cx=x+lean,lip=w*.11;
    const top=[[cx-w,crown],[cx-w*.78,crown-w*.20],[cx-w*.19,crown-w*.37],[cx+w*.28,crown-w*.34],[cx+w*.70,crown-w*.22],[cx+w,crown]];
    polygon(ctx,[...top,[cx+w*.84,crown+lip],[cx+w*.2,crown+lip*1.5],[cx-w*.62,crown+lip]],p[0]);
    polygon(ctx,[...top,[cx+w*.30,crown+lip*.22],[cx-w*.38,crown-1]],p[2]);
    polygon(ctx,[top[1],top[2],top[3],[cx+w*.17,crown-w*.20],[cx-w*.36,crown-w*.22]],p[3]);
    line(ctx,[[cx-w*.9,crown+1],[cx-w*.3,crown+lip],[cx+w*.18,crown+lip*1.2],[cx+w*.86,crown+lip*.45]],p[4],2);
    for(let i=-4;i<=4;i++)line(ctx,[[cx,crown],[cx+i*w/5,crown+lip*(1.3-Math.abs(i)*.14)]],p[3]);
    for(let i=0;i<7;i++)spot(ctx,cx+Math.sin(i*13.2+t)*w*.55,crown-w*(.13+.08*Math.sin(i*2.3)),2,1,p[4]);
    line(ctx,[[x-6,y],[x-2,y-3],[x+2,y],[x+10,y+1]],'#58735d',2);
  }
  function fern(ctx,x,y,size,turn){
    for(let j=0;j<5;j++){
      const a=-Math.PI*.94+j*.65+turn*.14,dx=Math.cos(a)*size,dy=Math.sin(a)*size*.83;
      const stem=[[x,y],[x+dx*.33,y+dy*.52],[x+dx*.73,y+dy*.88],[x+dx,y+dy]];
      line(ctx,stem,'#577d66',1.4);
      for(let k=1;k<=4;k++)for(const side of [-1,1]){
        const u=k/5,px=x+dx*u,py=y+dy*(u+.11*Math.sin(u*Math.PI));
        const l=(1-u*.73)*size*.19;
        polygon(ctx,[[px,py],[px+dx*.09-side*l*.25,py+dy*.05+side*l*.26],[px+dx*.09-side*l*.8,py+dy*.11+side*l*.42]],j%2?'#426653':'#65876a');
      }
    }
  }
  function shelf(ctx,x,y,scale,color){
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
    polygon(ctx,[[-13,-2],[-10,-6],[-4,-9],[4,-9],[11,-6],[14,-1],[10,2],[0,4],[-9,2]],color[0]);
    polygon(ctx,[[-12,-3],[-8,-7],[-2,-9],[6,-8],[11,-5],[13,-2],[7,0],[-3,1],[-9,0]],color[2]);
    line(ctx,[[-12,-2],[-8,0],[-2,1],[6,0],[12,-2]],color[4],2);
    line(ctx,[[-7,-4],[-3,-5],[2,-6],[7,-5]],color[3]);
    ctx.restore();
  }
  function deadwood(ctx,x,y,sign){
    ctx.save();ctx.translate(x,y);ctx.scale(sign,1);
    polygon(ctx,[[-28,-2],[-21,-11],[-6,-10],[10,-14],[24,-12],[30,-7],[23,-2],[7,-4],[-8,0]],'#3f4d43');
    line(ctx,[[-24,-5],[-15,-8],[-6,-7],[9,-11],[23,-10]],'#9a9e78',3);
    line(ctx,[[-18,-4],[-2,-6],[3,-5],[15,-9]],'#707e61',2);
    line(ctx,[[1,-8],[5,-15],[11,-19]],'#78856b',2);
    shelf(ctx,-9,-9,.53,capPalettes[1]);shelf(ctx,-15,-7,.42,capPalettes[0]);
    ctx.restore();
  }
  function coral(ctx,x,y,h){
    for(let j=0;j<6;j++){
      const dx=Math.sin(j*2.4+.3)*h*.50,dy=h*(.45+.44*Math.abs(Math.cos(j*1.15)));
      const trunk=[[x+dx*.4,y],[x+dx*.42,y-dy*.42],[x+dx*.84,y-dy*.63],[x+dx,y-dy]];
      line(ctx,trunk,'#46584d',4);line(ctx,trunk,'#96a68a',1.6);
      line(ctx,[[x+dx*.84,y-dy*.63],[x+dx*1.28+2,y-dy*.78],[x+dx*1.31+3,y-dy*.97]],'#a9ac8f',1.4);
      spot(ctx,x+dx,y-dy-1,2,2,'#cfccaa');
    }
  }
  function mycelium(ctx,route){
    const veins=[[],[],[]];
    let dist=0;
    for(let i=0;i<route.length;i++){
      const [x,y]=route[i],a=route[Math.max(0,i-1)],b=route[Math.min(route.length-1,i+1)];
      const len=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/len,ny=(b[0]-a[0])/len;
      if(i)dist+=Math.hypot(x-route[i-1][0],y-route[i-1][1]);
      const sway=Math.sin(dist*.032)*4+Math.sin(dist*.013)*6;
      for(let k=0;k<3;k++){
        const offset=sway+(k-1)*(4+Math.sin(dist*.056+k)*3);
        veins[k].push([Math.round(x+nx*offset),Math.round(y+ny*offset)]);
      }
      if(i%3===1){
        const sign=i%2?1:-1;
        const p=veins[1].at(-1);
        const q=[x+nx*sign*17+(b[0]-a[0])*.15,y+ny*sign*17+(b[1]-a[1])*.15];
        const tip=[q[0]+nx*sign*8+(b[0]-a[0])*.13,q[1]+ny*sign*8+(b[1]-a[1])*.13];
        line(ctx,[p,q,tip],'#527f73',1.5);line(ctx,[q,[q[0]+nx*sign*8,q[1]+ny*sign*8]],'#74988a',1);
      }
    }
    line(ctx,veins[1],'#4a6a59',12);
    line(ctx,veins[0],'#679380',2);line(ctx,veins[2],'#688c78',1.4);line(ctx,veins[1],'#8ba79a',2.2);
    for(let i=2;i<route.length;i+=4){const [x,y]=veins[1][i];spot(ctx,x,y,3,2,'#aed4b4');}
  }

  function draw(ctx,mine,seed,hash,width=W,height=H){
    const {path,segments}=outlines(mine),rng=(i,j)=>hash(i+1781,j+2373,seed);
    // O berçário e os focos úmidos do encontro alimentam colônias próximas.
    const wet=mine.encounter?.details.filter(p=>p.kind==='growth').map(p=>[p.x*width,p.y*height]);
    const nursery=mine.chambers[mine.nursery];
    if(wet&&nursery)wet.push(nursery);
    const moisture=(x,y,r)=>!wet||wet.some(([cx,cy])=>((x-cx)/r)**2+((y-cy)/(r*.78))**2<1);
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.fillStyle='#152327';ctx.fillRect(0,0,width,height);
    ctx.lineJoin='round';
    for(const [weight,ink] of [[142,'#19292c'],[95,'#20302e'],[56,'#27372f'],[28,'#2b3a32']]){
      ctx.strokeStyle=ink;ctx.lineWidth=weight;ctx.stroke(path);
    }
    for(let i=0;i<650;i++){
      const x=rng(i,1)*width,y=rng(i,2)*height,w=7+rng(i,3)*34,h=w*.46;
      polygon(ctx,[[x-w,y+2],[x-w*.6,y-h],[x+w*.28,y-h*.9],[x+w,y-h*.36],[x+w*.72,y+h*.35],[x-w*.3,y+h*.46]],i%5?'#1e2e2d':'#283732');
    }
    ctx.save();ctx.clip(path,'evenodd');
    ctx.fillStyle='#4a5744';ctx.fillRect(0,0,width,height);
    // Low-contrast moss islands and submerged plates keep feet and effects readable.
    for(let i=0;i<1450;i++){
      const x=rng(i,11)*width,y=rng(i,12)*height,w=7+rng(i,13)*42,h=3+rng(i,14)*17;
      const inks=['#475543','#4c5945','#4b5741','#505b46','#465742','#526049'];
      const p=[[x-w,y],[x-w*.65,y-h*.62],[x-w*.25,y-h],[x+w*.39,y-h*.75],[x+w,y-h*.21],[x+w*.73,y+h*.36],[x+w*.31,y+h*.54],[x-w*.32,y+h*.39]];
      polygon(ctx,p,inks[i%inks.length]);
      if(i%5===0)line(ctx,p.slice(0,4),'#5b634c',1);
      if(i%7===0)for(let j=0;j<4;j++)spot(ctx,x+w*Math.sin(j+3),y+h*Math.sin(j*4),3+(j%2)*2,1,'#68705a');
    }
    for(let j=0;j<mine.chambers.length;j++){
      const [x,y]=mine.chambers[j];
      if(!moisture(x,y,110))continue;
      for(let k=0;k<13;k++){
        const az=rng(j,k+130)*Math.PI*2,px=x+Math.cos(az)*(48+rng(k,j)*31),py=y+Math.sin(az)*41;
        const tone=k%3?'#53664b':'#657356';
        for(let n=0;n<3;n++){
          const xx=px+n*3,yy=py+Math.sin(n*4.1)*2;
          line(ctx,[[xx-3,yy-3],[xx,yy],[xx+2,yy-4]],tone,1.3);
        }
      }
    }
    ctx.lineWidth=21;ctx.strokeStyle='#34483699';ctx.stroke(path);
    ctx.lineWidth=5;ctx.strokeStyle='#354937';ctx.stroke(path);
    mycelium(ctx,mine.rail);
    if(mine.tendril){
      ctx.save();ctx.globalAlpha=.69;mycelium(ctx,mine.tendril);ctx.restore();
    }
    ctx.restore();
    const decor=[];
    for(let i=0;i<segments.length;i++){
      // Marching square segments run clockwise around the traversable chamber.
      const [a,b]=segments[i],dx=b[0]-a[0],dy=b[1]-a[1];
      const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,v=rng(x,y);
      if(dx<=0){line(ctx,[a,b],dy?'#31483a':'#43533c',2);continue;}
      const up=P=>Math.round(27+7*Math.sin(P[0]*.012+P[1]*.03)+3*Math.cos(P[0]*.06));
      const A=[a[0]-3,a[1]-up(a)],B=[b[0]-3,b[1]-up(b)];
      polygon(ctx,[A,B,b,a],v>.68?'#3a3933':'#403e35');
      const seam=(p,top,t)=>[top[0]+(p[0]-top[0])*t,top[1]+(p[1]-top[1])*t];
      const q=seam(a,A,.54+.11*Math.sin(a[0]/20)),r=seam(b,B,.54+.11*Math.sin(b[0]/20));
      line(ctx,[q,r],'#2d302d',2);
      line(ctx,[a,b],'#2c382e',2);
      polygon(ctx,[[A[0]-2,A[1]-5],[B[0]-2,B[1]-5],B,A],v>.55?'#4d5a43':'#46563f');
      line(ctx,[A,B],v>.58?'#77805c':'#5e6c4f',2);
      if(v>.52){
        const xx=x-2,yy=(A[1]+B[1])/2;
        const tail=y-4-v*4;
        line(ctx,[[xx,yy-1],[xx+3,yy+5],[xx+1,tail-3],[xx-1,tail]],'#607058',2);
        if(v>.79)line(ctx,[[xx+2,yy+5],[xx+5,yy+9],[xx+6,tail-6]],'#849174');
      }
      if(v>.34&&v<.59){
        const cx=x-4,cy=A[1]-4;
        for(let j=0;j<5;j++){
          const tx=cx+j*2,ty=cy-Math.sin(j*3)*3;
          polygon(ctx,[[tx-2,ty],[tx-1,ty-4],[tx,ty-5],[tx+1,ty-2],[tx+3,ty-3],[tx+1,ty+1]],j%2?'#5a7354':'#758365');
        }
      }
      if(moisture(x,y,150)){
        if(v>.86)decor.push([x,y,'shelf',v]);
        if(v<.10)decor.push([x,y,'fern',v]);
      }
    }
    // Each chamber owns a niche on its northern wall. The stems stay on the solid bank.
    for(let j=0;j<mine.chambers.length;j++){
      const [x,y]=mine.chambers[j],col=Math.floor(x/cell);
      if(!moisture(x,y,155))continue;
      let row=Math.floor(y/cell);
      while(mine.rows[row-1]?.[col]==='.')row--;
      const anchor=x+(rng(j,81)-.5)*13;
      decor.push([anchor,row*cell-1,'grove',j]);
    }
    decor.sort((a,b)=>a[1]-b[1]);
    for(const [x,y,kind,v] of decor){
      if(kind==='shelf'){
        const pal=capPalettes[v>.934?1:0];
        shelf(ctx,x,y-12,.5+v*.19,pal);shelf(ctx,x+5,y-19,.41,pal);
      }else if(kind==='fern'){
        fern(ctx,x,y-12,14+rng(x,y)*7,v);
      }else{
        if(v===mine.nursery){
          const pal=capPalettes[2];
          haze(ctx,x,y-57,87,pal[4],.30);
          for(const [dx,w,h] of [[-37,14,29],[29,18,37],[-19,25,54],[4,34,74],[17,10,16]]){
            cap(ctx,x+dx,y-Math.abs(dx)*.11,w,h,pal,rng(v,dx));
          }
          continue;
        }
        const color=capPalettes[v%3===0?1:0],h=35+rng(v,82)*20;
        if(v%6===2){
          deadwood(ctx,x,y-2,v%2?1:-1);fern(ctx,x+16,y-4,19,v);continue;
        }
        if(v%6===4){
          coral(ctx,x,y-2,28);coral(ctx,x+16,y-3,16);shelf(ctx,x-12,y-8,.62,capPalettes[1]);continue;
        }
        if(v%6===5){
          fern(ctx,x-9,y-5,29,v);fern(ctx,x+8,y-3,24,v+2);cap(ctx,x-16,y-3,9,14,color,.6);continue;
        }
        haze(ctx,x,y-h,58,color[4],.16);
        cap(ctx,x-16,y-3,13,19,capPalettes[(v+1)%3],.2);
        cap(ctx,x,y-4,17+h*.15,h,color,v);
        cap(ctx,x+18,y-4,10,22,color,.7);
        fern(ctx,x-22,y-2,18,v);
      }
    }
    ctx.restore();
  }
  const api={build,draw};globalThis.GaleriasFungicas=api;
  if(typeof module!=='undefined')module.exports=api;
})();
