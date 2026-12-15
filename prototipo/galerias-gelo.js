/* Câmaras glaciares. A superfície desenhada, a água e o atalho usam a mesma planta salva. */
(()=>{
  'use strict';
  const W=1536,H=1024,cell=16;
  const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const round=p=>p.map(Math.round);
  function segment(x,y,a,b){
    const dx=b[0]-a[0],dy=b[1]-a[1],u=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));
    return Math.hypot(x-a[0]-u*dx,y-a[1]-u*dy);
  }
  function lakeEdge(l,angle){
    return 1+.093*Math.sin(3*angle+l.phase)+.042*Math.sin(5*angle-l.phase)+.035*Math.cos(9*angle+l.phase/2);
  }
  function plateEdges(l,x){
    const u=(x-l.x)/l.rx;
    const spine=l.y-l.slope*(x-l.x)+Math.sin(u*2.6+l.phase)*9;
    const north=l.width*(.93+.21*Math.sin(u*5+l.phase)+.10*Math.cos(u*12));
    const south=l.width*(1.02+.15*Math.cos(u*7-l.phase)+.08*Math.sin(u*17));
    return [spine-north,spine+south];
  }
  function lakeSurface(l,x,y){
    const u=(x-l.x)/l.rx,v=(y-l.y)/l.ry;
    if(Math.hypot(u,v)>lakeEdge(l,Math.atan2(v,u)))return null;
    const [upper,lower]=plateEdges(l,x);
    return y>upper&&y<lower?'ice':'water';
  }
  function isSlick(mine,x,y){
    return !!mine?.lake&&mine.rows[Math.floor(y/cell)]?.[Math.floor(x/cell)]==='.'&&lakeSurface(mine.lake,x,y)==='ice';
  }
  function build(f,noise){
    const n=(a,b)=>noise(a+487,b+829,f.layout);
    const entry=[261,819],exit=[1290,236],hub=[768,614],cart=[983,266],surface=[184,881];
    const altar=round([(0.23+0.54*noise(18,7,f.layout))*W,(0.24+0.48*noise(22,31,f.layout))*H]);
    const anchors=[hub,cart,altar,entry,exit,surface];
    const slope=(n(4,1)>.42?1:-1)*(.10+n(6,1)*.17);
    const l={rx:141+Math.floor(n(1,1)*65),ry:94+Math.floor(n(2,1)*29),phase:n(3,1)*Math.PI*2,slope,width:26+n(5,1)*8};
    let score=-Infinity;
    // Uma bacia cabe ao lado dos apoios existentes, sem afogar um altar ou ponto de chegada.
    for(let i=0;i<36;i++){
      const x=Math.round(577+385*n(i,2)),y=Math.round(370+140*n(i,3));
      const clearance=Math.min(...anchors.map(a=>Math.hypot((a[0]-x)/(l.rx+54),(a[1]-y)/(l.ry+48))));
      if(clearance>score){score=clearance;l.x=x;l.y=y;}
    }
    // Deixa pelo menos um corpo de folga nas seis chegadas, inclusive quando
    // o altar da semente ficou perto da borda recortada do lago.
    while(anchors.some(([x,y])=>Math.hypot((x-l.x)/(l.rx+27),(y-l.y)/(l.ry+27))<1.15)){
      l.rx*=.92;l.ry*=.92;
    }
    const where=u=>round([l.x+l.rx*u,l.y-l.slope*l.rx*u+Math.sin(u*2.6+l.phase)*9]);
    const near=where(-1.18),far=where(1.18);
    const vestibule=round([350+n(8,1)*100,750+n(9,1)*42]),choir=round([1125+n(11,1)*54,315+n(12,1)*40]);
    const south=round([l.x,l.y+l.ry+69]),north=round([l.x,l.y-l.ry-58]);
    const rail=[entry,vestibule,near,where(-.55),where(0),where(.55),far,choir,exit];
    const halls=[
      [vestibule,160+n(7,5)*24,105],[[l.x,l.y],l.rx+133,l.ry+102],
      [choir,165+n(7,6)*42,124],[hub,145,93],[exit,96,74],[altar,79,62]
    ];
    // Galerias curtas se abrem em câmaras largas. A margem seca contorna a bacia.
    const passages=[[entry,vestibule,near],[surface,entry],[far,choir,exit],[far,cart,choir],[south,hub,vestibule],[north,cart]];
    passages.push([altar,halls.slice(0,5).map(h=>h[0]).reduce((a,b)=>dist(a,altar)<dist(b,altar)?a:b)]);
    // Um anfiteatro lateral liga o coro ao salão inferior, além da bacia central.
    const organ=round([1170+n(32,1)*145,590+n(33,1)*132]);
    halls.push([organ,97+n(34,1)*49,79]);
    passages.push([choir,[organ[0]+31,(choir[1]+organ[1])/2],organ],
      [organ,[organ[0]-91,organ[1]+27],hub]);
    const rows=[];
    for(let j=0;j<H/cell;j++){
      let row='';
      for(let i=0;i<W/cell;i++){
        const x=(i+.5)*cell,y=(j+.5)*cell;
        let open=halls.some(([[hx,hy],rx,ry],k)=>{
          const u=(x-hx)/rx,v=(y-hy)/ry,theta=Math.atan2(v,u);
          return Math.hypot(u,v)<1+.057*Math.sin(theta*3+l.phase+k)+.026*Math.cos(theta*7+k);
        });
        if(!open)open=passages.some(line=>line.some((p,k)=>k>0&&segment(x,y,line[k-1],p)<56+4*Math.sin((x+y)/45)));
        if(i<7||i>89||j<9||j>57||lakeSurface(l,x,y)==='water')open=false;
        row+=open?'.':'#';
      }
      rows.push(row);
    }
    const chambers=[vestibule,near,far,choir,hub,exit,altar,north,south,organ];
    return {cell,rows,rail,lamps:[],chambers,lake:l,overlook:near,organ};
  }
  const terrain=typeof Image==='undefined'?globalThis.texturasPiso?.['biomas-terreno.png']:new Image();
  if(terrain&&typeof Image!=='undefined')terrain.src='arte/biomas-terreno.png';
  function polygon(ctx,a,ink){
    ctx.beginPath();ctx.moveTo(...a[0]);for(let i=1;i<a.length;i++)ctx.lineTo(...a[i]);ctx.closePath();ctx.fillStyle=ink;ctx.fill();
  }
  function line(ctx,a,ink,width=1){
    ctx.beginPath();ctx.moveTo(...a[0]);for(let i=1;i<a.length;i++)ctx.lineTo(...a[i]);ctx.strokeStyle=ink;ctx.lineWidth=width;ctx.stroke();
  }
  function crystal(ctx,x,y,s,lean){
    const top=[x+lean*s,y-s],left=[x-s*.20,y-s*.23],right=[x+s*.21,y-s*.15],axis=[x+s*.025,y-s*.31];
    polygon(ctx,[top,left,[x-s*.09,y],axis],'#78a6bb');
    polygon(ctx,[top,axis,[x+s*.09,y],right],'#396780');
    polygon(ctx,[top,[x+lean*s*.7+s*.03,y-s*.69],axis,left],'#a1cedc');
    line(ctx,[top,left],'#d7edf0',1.6);
  }
  function pathOf(rings){
    const p=new Path2D();for(const a of rings){p.moveTo(...a[0]);for(let i=1;i<a.length;i++)p.lineTo(...a[i]);p.closePath();}return p;
  }
  function draw(ctx,mine,seed,hash,W,H,contour){
    const l=mine.lake;if(!l)return;
    // A lâmina de água pertence à cavidade escavada, mas não à superfície pisável.
    const mask=mine.rows.map((row,j)=>Array.from(row,(c,i)=>c==='.'||lakeSurface(l,(i+.5)*cell,(j+.5)*cell)?'.':'#').join(''));
    const rings=contour?contour({rows:mask,cell},seed,hash):[],cavern=pathOf(rings);
    if(!rings.length)for(let j=0;j<mask.length;j++)for(let i=0;i<mask[j].length;i++)if(mask[j][i]==='.')cavern.rect(i*cell,j*cell,cell,cell);
    ctx.fillStyle='#111e31';ctx.fillRect(0,0,W,H);
    ctx.save();ctx.lineJoin='round';
    for(const [width,ink] of [[140,'#152a3c'],[78,'#1b3548'],[42,'#234454']]){
      ctx.strokeStyle=ink;ctx.lineWidth=width;ctx.stroke(cavern);
    }
    ctx.clip(cavern,'evenodd');ctx.fillStyle='#667f8c';ctx.fillRect(0,0,W,H);
    if(terrain?.naturalWidth||terrain?.width&&globalThis.texturasPiso){
      ctx.globalAlpha=.41;
      // A mesma largura limita cada cópia e o passo. Sobrepor um pixel
      // escurecia a emenda porque a textura é translúcida.
      const step=172;
      for(let j=0;j<H;j+=step)for(let i=0;i<W;i+=step){
        const flipX=!!(i/step%2),flipY=!!(j/step%2);
        ctx.save();ctx.translate(i+(flipX?step:0),j+(flipY?step:0));ctx.scale(flipX?-1:1,flipY?-1:1);
        ctx.drawImage(terrain,0,2*192,192,192,0,0,step,step);ctx.restore();
      }
      ctx.globalAlpha=1;
    }
    // Bancos de neve descansam contra o perímetro. O centro é um plano livre.
    ctx.strokeStyle='#9cb4bb85';ctx.lineWidth=22;ctx.stroke(cavern);
    ctx.strokeStyle='#bcd1d3a6';ctx.lineWidth=6;ctx.stroke(cavern);
    for(let i=0;i<190;i++){
      const x=W*hash(i,701,seed),y=H*hash(i,702,seed),w=5+hash(i,703,seed)*32;
      line(ctx,[[x-w,y+4],[x,y],[x+w*.6,y+1]],'#849da535',1.8);
    }
    // A água encontrou a câmara por esta fenda na muralha e congelou na queda.
    // Uma faixa rasa liga o pé da cascata à bacia; os detritos se acumulam na margem.
    const feederX=Math.round(l.x+l.rx*.17*Math.sin(l.phase)),column=Math.floor(feederX/cell);
    let feedRow=Math.floor(l.y/cell);
    while(mask[feedRow-1]?.[column]==='.')feedRow--;
    const feedTop=feedRow*cell,source=[feederX,feedTop+3],delta=l.y-l.ry-feedTop+14;
    const frozenRun=[source,[feederX-11,feedTop+delta*.30],[feederX+8,feedTop+delta*.57],[feederX-8,feedTop+delta*.82],[feederX-4,feedTop+delta]];
    line(ctx,frozenRun,'#5e8396',14);line(ctx,frozenRun,'#8baab7',7);
    line(ctx,frozenRun.map(([x,y])=>[x-3,y]),'#a8c5ce',2);
    const shore=[];
    for(let i=0;i<82;i++){
      const a=i*Math.PI*2/82,r=lakeEdge(l,a);
      shore.push(round([l.x+Math.cos(a)*l.rx*r,l.y+Math.sin(a)*l.ry*r]));
    }
    const basin=pathOf([shore]);ctx.save();ctx.clip(basin);
    ctx.fillStyle='#304f66';ctx.fillRect(l.x-l.rx*1.2,l.y-l.ry*1.2,l.rx*2.4,l.ry*2.4);
    for(const [factor,ink] of [[.95,'#315e74'],[.88,'#254e68'],[.78,'#1b3f59'],[.60,'#18394e']]){
      polygon(ctx,shore.map(([x,y],i)=>{
        const rag=(1-factor)*.15*Math.sin(i*.32+l.phase);
        return [l.x+(x-l.x)*(factor+rag)+(1-factor)*l.rx*.12,l.y+(y-l.y)*(factor-rag)+4];
      }),ink);
    }
    for(let i=0;i<44;i++){
      const x=l.x+(hash(i,761,seed)-.5)*l.rx*2,y=l.y+(hash(i,762,seed)-.5)*l.ry*2;
      const w=4+hash(i,763,seed)*24;
      line(ctx,[[x-w,y+1],[x,y],[x+w*.4,y]],i%4?'#55819766':'#91b8c2a6',1.4);
    }
    // A placa desenhada acompanha a mesma curva usada pela travessia.
    const upper=[],lower=[];
    for(let x=l.x-l.rx*1.2;x<=l.x+l.rx*1.25;x+=8){
      const [a,b]=plateEdges(l,x);
      upper.push(round([x,a]));lower.push(round([x,b]));
    }
    const bridge=pathOf([[...upper,...lower.slice().reverse()]]);
    ctx.save();ctx.clip(bridge);
    const spread=ctx.createLinearGradient(l.x-l.rx,l.y,l.x+l.rx,l.y);
    spread.addColorStop(0,'#b0cbd0');spread.addColorStop(.39,'#6695aa');spread.addColorStop(.73,'#81adbb');spread.addColorStop(1,'#aac9cd');
    ctx.fillStyle=spread;ctx.fillRect(l.x-l.rx*1.3,l.y-l.ry*1.4,l.rx*2.6,l.ry*2.8);
    for(let i=0;i<7;i++){
      const x=l.x+l.rx*(-1.04+i*.33)+hash(i,785,seed)*18,[a,b]=plateEdges(l,x);
      const points=[[x-19,a-6],[x-4,a+10],[x-8,a+15],[x+7,(a+b)/2],[x+4,(a+b)/2+6],[x+19,b+7]];
      polygon(ctx,[...points,[x+50,b+8],[x+15,a-8]],i%2?'#adcbd043':'#54889d40');
      line(ctx,points,'#528299',1.9);
      line(ctx,[[x-5,a+10],[x-9,a+16],[x+6,(a+b)/2]],'#d4e3df',1.2);
      line(ctx,[[x+7,(a+b)/2],[x+17,(a+b)/2-3],[x+25,(a+b)/2+1]],'#6c9bad',1);
    }
    for(let i=0;i<58;i++){
      const x=l.x+(hash(i,787,seed)*2-1)*l.rx,[a,b]=plateEdges(l,x),y=a+(b-a)*hash(i,788,seed);
      const width=1+hash(i,789,seed)*3;
      ctx.fillStyle='#ccdedb85';ctx.fillRect(x,y,width,1.5);
      if(i%7===0)line(ctx,[[x-9,y+2],[x,y],[x+18,y-1]],'#c4dbdb77',1.8);
    }
    ctx.restore();
    line(ctx,upper,'#d0e5e4',2.3);line(ctx,lower,'#75a5b8',2.2);
    ctx.restore();line(ctx,[...shore,shore[0]],'#8cafbb',2);
    for(let i=0;i<shore.length;i+=3){
      const a=shore[i],b=shore[(i+1)%shore.length],k=hash(i,790,seed);
      if(k>.56)line(ctx,[a,b],k>.8?'#d0dedb':'#b4ced2',2.4);
    }
    for(const origin of [1.1,2.08,4.46,5.53]){
      const start=origin+.24*Math.sin(l.phase+origin);
      for(let k=0;k<4;k++){
        const a=start+k*.065,r=lakeEdge(l,a),x=l.x+Math.cos(a)*l.rx*r,y=l.y+Math.sin(a)*l.ry*r;
        const w=5+hash(k,Math.floor(origin*10),seed)*8;
        const slab=[[x-w,y+1],[x-w*.45,y-w*.40],[x+w*.23,y-w*.66],[x+w,y-w*.24],[x+w*.44,y+2],[x-w*.37,y+3]];
        polygon(ctx,slab.map(([u,v])=>[u,v+3]),'#4a7184');polygon(ctx,slab,'#a6c3ca');
      }
    }
    ctx.restore();
    // Cascatas congeladas e cristais apenas onde existe contato com parede norte.
    for(const a of rings)for(let i=0;i<a.length;i++){
      const p=a[i],q=a[(i+1)%a.length],dx=q[0]-p[0];
      if(dx<-4){line(ctx,[p,q],'#405c67',3);continue;}
      const height=29+10*Math.sin(p[0]/53+p[1]/107);
      const top=[p[0]-5,p[1]-height],next=[q[0]-5,q[1]-29-10*Math.sin(q[0]/53+q[1]/107)];
      const k=hash(Math.round(p[0]),Math.round(p[1]),seed);
      polygon(ctx,[top,next,q,p],k>.5?'#426980':'#537b90');
      polygon(ctx,[top,next,[q[0]-4,q[1]-10]],k>.4?'#80a5b6':'#6992a5');
      line(ctx,[top,next],'#b5d3da',1.9);
      if(k>.85&&dx>4){
        crystal(ctx,p[0]+3,p[1]-1,13+k*19,-.18);
        crystal(ctx,p[0]-7,p[1]-3,10+k*11,.14);
      }
    }
    if(rings.length){
      const [x,y]=source;
      for(let j=-4;j<5;j++){
        const xx=x+j*4,h=23+14*hash(j+4,795,seed),drop=4+hash(j+4,796,seed)*14;
        polygon(ctx,[[xx-3,y-h],[xx+4,y-h-2],[xx+3,y+drop*.39],[xx+1,y+drop],[xx-2,y+2]],
          j%3?'#8cb6c8':'#c2dbe0');
        line(ctx,[[xx-2,y-h+2],[xx-1,y-3],[xx+1,y+drop]],'#c7dce1',1.1);
      }
    }
    if(mine.organ){
      const [cx,cy]=mine.organ;
      // A galeria de saída pode atravessar a parede norte do anfiteatro.
      // Assentar o conjunto na face rochosa mais próxima da câmara.
      let baseX=cx,baseY=cy,best=Infinity;
      for(let dx=-112;dx<=112;dx+=cell){
        const col=Math.floor((cx+dx)/cell),start=Math.floor(cy/cell);
        if(mine.rows[start]?.[col]!=='.')continue;
        let row=start;while(mine.rows[row-1]?.[col]==='.')row--;
        const y=row*cell,score=Math.hypot(dx,cy-y);
        if(score<best){best=score;baseX=(col+.5)*cell;baseY=y;}
      }
      for(let j=-4;j<=4;j++){
        const x=baseX+j*7,y=baseY-7-Math.abs(j)*2;
        const h=34+(4-Math.abs(j))*8+hash(j+4,805,seed)*14;
        if(mine.rows[Math.floor(y/cell)]?.[Math.floor(x/cell)]==='.')continue;
        crystal(ctx,x,y,h,(j-1)*.035);
        crystal(ctx,x-4,y+2,h*.53,.12);
      }
    }
  }
  const api={build,draw,isSlick};globalThis.GaleriasGelo=api;if(typeof module!=='undefined')module.exports=api;
})();
