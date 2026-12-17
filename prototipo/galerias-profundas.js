/* Plantas do subsolo profundo. Cada faixa escava sua própria rede na malha do snapshot. */
(()=>{
  'use strict';
  const width=1536,height=1024,cell=16;
  const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const rounded=point=>point.map(Math.round);
  function build(f,noise){
    const theme=['fire','ruins','abyss','core','gate','archive'][f.biomeBand-3]||
      (f.depth<=55?'fire':f.depth<=70?'ruins':f.depth<=85?'abyss':
      f.depth<=99?'core':f.depth===100?'gate':'archive');
    let salt=0;
    const random=(min,max)=>min+(max-min)*noise(4801+salt++,f.depth+915,f.layout);
    const mask=Array.from({length:height/cell},()=>Array(width/cell).fill('#'));
    const chambers=[],paths=new Map();
    function dig([x,y],rx,ry,square=false){
      for(let j=Math.max(9,Math.floor((y-ry)/cell));j<=Math.min(57,Math.floor((y+ry)/cell));j++){
        for(let i=Math.max(7,Math.floor((x-rx)/cell));i<=Math.min(89,Math.floor((x+rx)/cell));i++){
          const u=Math.abs(((i+.5)*cell-x)/rx),v=Math.abs(((j+.5)*cell-y)/ry);
          if(square?Math.max(u,v)<=1:u*u+v*v<=1)mask[j][i]='.';
        }
      }
    }
    function room(x,y,rx,ry,square=false){
      const p=rounded([Math.max(145,Math.min(1395,x)),Math.max(180,Math.min(884,y))]);dig(p,rx,ry,square);
      chambers.push(p);paths.set(p,[]);return p;
    }
    function connect(a,b,r,shape='straight'){
      const line=[a];
      if(shape==='elbow')line.push(random(0,1)<.5?[b[0],a[1]]:[a[0],b[1]]);
      if(shape==='bend'){
        const len=distance(a,b)||1,k=random(-.20,.20)*Math.min(len,330)/len;
        line.push(rounded([(a[0]+b[0])/2-(b[1]-a[1])*k,(a[1]+b[1])/2+(b[0]-a[0])*k]));
      }
      line.push(b);
      for(let j=1;j<line.length;j++){
        const p=line[j-1],q=line[j],steps=Math.max(1,Math.ceil(distance(p,q)/12));
        for(let i=0;i<=steps;i++)dig([p[0]+(q[0]-p[0])*i/steps,p[1]+(q[1]-p[1])*i/steps],r,r*.92);
      }
      paths.get(a).push([b,line]);paths.get(b).push([a,line.slice().reverse()]);
    }
    let overlook;
    if(theme==='fire'){
      const near=[],far=[],count=Math.floor(random(4,7));
      const phase=random(0,6.28),separation=random(212,290);
      for(let i=0;i<count;i++){
        const t=i/(count-1),x=295+t*922,y=686-t*321+56*Math.sin(phase+t*5);
        near.push(room(x+random(-23,23),y+separation/2,random(84,127),random(61,78)));
        far.push(room(x+random(-36,36),y-separation/2,random(81,104),random(57,83)));
        if(i){connect(near[i-1],near[i],46,'bend');connect(far[i-1],far[i],39,'bend');}
      }
      const crossing=Math.floor(random(1,count-1));
      for(const i of [0,crossing,count-1])connect(near[i],far[i],i===crossing?36:44);
      overlook=far[crossing];
    }else if(theme==='ruins'){
      const grid=[],xs=[random(290,350),random(540,630),random(831,918),random(1160,1245)];
      const ys=[random(237,296),random(475,532),random(717,789)];
      for(let j=0;j<ys.length;j++){
        const row=[];grid.push(row);
        for(let i=0;i<xs.length;i++){
          const p=room(xs[i],ys[j],random(61,104),random(50,83),true);row.push(p);
          if(i)connect(row[i-1],p,36);
        }
        if(j){
          const stair=Math.floor(random(0,4)),other=(stair+Math.floor(random(1,4)))%4;
          for(const i of [stair,other])connect(grid[j-1][i],row[i],34);
        }
      }
      overlook=grid[1][Math.floor(random(1,3))];
    }else if(theme==='abyss'){
      // Patamares se alternam entre as duas bordas de um desfiladeiro.
      const count=Math.floor(random(5,8)),islands=[];
      for(let i=0;i<count;i++){
        const t=i/(count-1),x=289+t*936,y=705-t*345+(i%2?1:-1)*random(90,131);
        const p=room(x,y,random(85,121),random(56,89));islands.push(p);
        if(i)connect(islands[i-1],p,34,'bend');
        if(i>0&&i<count-1){
          const ledge=room(x+random(-85,85),y+(i%2?1:-1)*random(132,186),random(61,89),random(48,65));
          connect(p,ledge,32,'bend');
        }
      }
      overlook=islands[Math.floor(count/2)];
    }else if(theme==='core'){
      const cx=random(682,807),cy=random(475,558),arms=Math.floor(random(6,9)),phase=random(0,6.28);
      const heart=room(cx,cy,148,112),buds=[];
      for(let i=0;i<arms;i++){
        const a=phase+i*2*Math.PI/arms,b=a+random(-.24,.24);
        const fork=room(cx+205*Math.cos(a),cy+141*Math.sin(a),68,53);
        const bud=room(cx+random(413,487)*Math.cos(b),cy+random(236,302)*Math.sin(b),random(88,117),65);
        connect(heart,fork,45,'bend');connect(fork,bud,38,'bend');buds.push(bud);
        if(i%2===0){
          const tip=room(cx+425*Math.cos(b+.32),cy+284*Math.sin(b+.32),57,47);
          connect(fork,tip,33,'bend');
        }
      }
      const i=Math.floor(random(0,arms));connect(buds[i],buds[(i+1)%arms],34,'bend');overlook=heart;
    }else if(theme==='gate'){
      const axis=random(470,568),west=room(360,axis+random(57,114),114,92,true);
      let previous=west;
      const throne=room(random(1084,1186),axis-107,171,132);
      const gallerySide=random(0,1)<.5?-1:1,stages=Math.floor(random(2,4));
      for(let i=0;i<stages;i++){
        const x=527+i*(430/(stages-1)),y=axis+(i%2?-17:17);
        const gate=room(x,y,75,68,true);connect(previous,gate,44,'elbow');previous=gate;
        for(const side of [-1,1]){
          const guard=room(x+random(-43,43),y+side*random(146,202),random(67,85),59,true);
          connect(gate,guard,34);
          if(side===gallerySide&&i===stages-1)connect(guard,throne,35,'elbow');
        }
      }
      connect(previous,throne,51);overlook=throne;
    }else{
      const cx=random(713,807),cy=random(456,535),rx=random(258,326),ry=random(152,189);
      const phase=random(0,6.28),count=Math.floor(random(7,11)),ring=[];
      for(let i=0;i<count;i++){
        const a=phase+i*2*Math.PI/count;
        const p=room(cx+rx*Math.cos(a),cy+ry*Math.sin(a),69,55);ring.push(p);
        const alcove=room(cx+(rx+random(118,190))*Math.cos(a),cy+(ry+random(89,135))*Math.sin(a),77,57,true);
        connect(p,alcove,36);
        if(i)connect(ring[i-1],p,39);
      }
      connect(ring.at(-1),ring[0],39);overlook=room(cx,cy,99,78);
      const i=Math.floor(random(0,count));connect(overlook,ring[i],38);connect(overlook,ring[(i+Math.floor(count/2))%count],38);
    }
    // Liga cada acesso canônico ao salão mais próximo, sem mover escadas ou o altar.
    const themed=chambers.slice();
    function access(p){
      const nearest=themed.reduce((a,b)=>distance(p,a)<distance(p,b)?a:b);
      const landing=room(...p,73,61);
      connect(landing,nearest,43);return landing;
    }
    const entry=access([261,819]),exit=access([1290,236]);
    access([184,881]);access([768,614]);access([983,266]);
    access([(.23+.54*noise(18,7,f.layout))*width,(.24+.48*noise(22,31,f.layout))*height]);
    // Registra a rota contínua entre as escadas na mesma malha usada pelo contato.
    const queue=[entry],back=new Map([[entry,null]]);
    for(let i=0;i<queue.length&&!back.has(exit);i++){
      for(const [next,line] of paths.get(queue[i])){
        if(back.has(next))continue;
        back.set(next,[queue[i],line]);queue.push(next);
      }
    }
    const segments=[];
    for(let p=exit;p!==entry;){const [prev,line]=back.get(p);segments.push(line.slice(1));p=prev;}
    return {theme,cell,rows:mask.map(r=>r.join('')),chambers,overlook,rail:[entry,...segments.reverse().flat()],lamps:[]};
  }
  const api={build};globalThis.GaleriasProfundas=api;
  if(typeof module!=='undefined')module.exports=api;
})();
