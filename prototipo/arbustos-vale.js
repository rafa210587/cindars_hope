// Sprites do jardim em pixels nativos. O compositor guarda a pintura por estação.
(()=>{
  'use strict';
  const folhagem=[
    ['#132820','#173c25','#265528','#3c772b','#6e9a32','#9fc540','#d8e864'],
    ['#20251b','#304121','#4c5c20','#70822a','#9ea434','#caca48','#ffe484'],
    ['#331e25','#57282a','#813624','#b34c24','#dd752e','#f3a743','#ffd470'],
    ['#182736','#243b49','#38575b','#497579','#70a4a4','#a1d0cd','#d5ece0']
  ];
  function pintar(g,p,season=0){
    const bed=p.id==='flor-porta';
    if(!bed&&p.tipo!=='arbusto')return;
    const {w,h}=p,c=folhagem[season],round=Math.round;
    let seed=83;
    for(const ch of p.id)seed=(seed*31+ch.charCodeAt(0))>>>0;
    const variation=seed%3;
    function rnd(n){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return Math.floor(n*seed/4294967296);
    }
    function px(color,x,y,width=1,height=1){
      g.fillStyle=color;g.fillRect(round(x),round(y),width,height);
    }
    function oval(color,x,y,a,b){
      for(let i=-b;i<=b;i++){
        const span=round(a*Math.sqrt(1-(i/(b+.32))**2));
        px(color,x-span,y+i,span*2+1);
      }
    }
    // Pares de folhas com recorte escuro por baixo e nervura voltada à luz.
    function sprig(x,y,tone,d){
      const u=d>0?x:x-4;
      px(c[tone-2],u,y,5,2);px(c[tone-2],x-1,y+1,3,2);
      px(c[tone],u+1,y-1,3,2);px(c[tone],x+3*d,y-2,2);
      px(c[tone+1],u+2,y-1,2);
      px(c[tone-1],x-2*d-1,y,3,2);px(c[tone],x-3*d-1,y-1,2);
    }
    function bunch(x,y,a,b,light){
      oval(c[0],x,y,a,b);
      oval(c[1],x,y-1,a-1,b-1);
      oval(c[light-1],x-1,y-2,a-2,b-2);
      oval(c[light],x-2,y-3,a-4,b-3);
      for(let j=3-b;j<b;j+=3){
        const reach=round((a-1)*Math.sqrt(1-(j/b)**2));
        for(let i=-reach+rnd(4);i<reach;i+=5+rnd(3)){
          const t=Math.max(2,Math.min(5,light-Math.round(j/b+i/a*.6)-rnd(2)));
          sprig(x+i,y+j+rnd(3)-1,t,rnd(2)?1:-1);
        }
      }
      if(season===3){
        oval('#83a5bd',x,y-b+4,a-2,4);
        oval('#c3e2eb',x-1,y-b+3,a-3,4);
        oval('#f4fbff',x-2,y-b+2,a-5,3);
        px('#d7eff4',x+2,y-b+6,3,4);px('#effbff',x-4,y-b+6,2,2);
      }
    }
    function fruit(x,y){
      px('#3d1a2c',x-2,y-1,5,4);px('#3d1a2c',x-1,y-2,3,6);
      px('#b32c32',x-1,y-1,3,4);px('#f65439',x-1,y-1,3,2);px('#ffca75',x-1,y-1);
    }
    function bloom(x,y,pink){
      const shade=pink?'#cc6a64':'#e4b485',petal=pink?'#ffb49a':'#fff8d2';
      px('#45232d',x-3,y-1,7,4);px('#45232d',x-1,y-3,3,8);
      px(shade,x-3,y-1,7,3);px(shade,x-1,y-3,3,7);
      px(petal,x-1,y-3,3,2);px(petal,x-3,y-1,2,2);
      px(petal,x+1,y-1,2,2);px(petal,x-1,y+1,2,2);
      px('#c06425',x-1,y-1,3,3);px('#ffdb5b',x-1,y-1,2,2);
    }
    if(bed){
      oval('#241c1b70',30,35,27,5);
      for(const [x,y] of [[12,25],[27,20],[44,23],[20,30],[36,30],[49,29]])
        bunch(x,y,10,8,y<27?4:3);
      for(const [x,y] of [[10,14],[20,19],[28,8],[36,16],[45,11],[51,20],[27,25]]){
        if(season===3){fruit(x,y+9);continue;}
        px(c[1],x-1,y+1,2,9);px(c[5],x-1,y+1,1,7);sprig(x,y+7,4,1);
        if(season===2){fruit(x,y);fruit(x-4,y+3);}
        else bloom(x,y,season===1||x===20||x===45);
      }
      return;
    }
    const a=Math.floor(w/2),b=Math.floor(h/2);
    oval('#20191869',a,h-5,a-2,4);
    oval(c[0],a,b,a-6,b-6);
    // As copas menores cobrem o pé das maiores.
    const lobes=[[.5,.28,.28,.25],[.27,.41,.21,.25],[.72,.44,.21,.26],
      [.47,.54,.27,.26],[.24,.67,.17,.19],[.73,.69,.20,.19],[.47,.78,.24,.16]];
    for(const [u,v,r,s] of lobes){
      const x=round(w*(variation===1?1-u:u)),y=round(h*v);
      const offset=variation===2&&v<.5?round((u-.4)*h*.2):0;
      bunch(x,y+offset,Math.max(6,round(w*r)),Math.max(6,round(h*s)),u+v<1.16?4:3);
    }
    for(const [u,v] of [[.43,.2],[.22,.43],[.73,.37],[.47,.6],[.75,.68],[.3,.73]]){
      if(rnd(3)===0||season===3&&variation===1)continue;
      const x=round(u*w),y=round(v*h);
      if(season===0&&variation!==2)bloom(x,y,variation===1);
      else{fruit(x,y);fruit(x+4,y+3);}
    }
  }
  globalThis.ArbustosVale={pintar};
})();
