/* Horta em pixels da planta 1500 × 1000. Só a corrente, as folhas e a umidade
   usam o relógio. Os torrões permanecem no mesmo lugar ao regar ou salvar. */
(()=>{
  'use strict';
  const earth=['#392216','#4c2c19','#60351b','#713f20','#804922','#915427',
    '#9f602d','#af7036','#c18142','#d79751','#eab372'];
  const wet=['#251c1a','#30211e','#39251d','#47291e','#53321f','#603c26',
    '#70492d','#805739','#927050','#a6815f','#bc9f7e'];
  const turf=['#313511','#42470f','#545b13','#677014','#7c831a','#92951a','#a7ac27','#c6c942'];
  const wild=['#52421b','#645024','#725923','#796222','#857125','#8e7d24','#a79530','#b5a342'];
  const pick=(a,i)=>a[Math.max(0,Math.min(a.length-1,Math.round(i)))];
  const {abs,round,sin,floor}=Math;
  function random(seed){
    return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  }
  function surface(w,h){
    const c=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):document.createElement('canvas');
    c.width=w;c.height=h;
    return c;
  }
  function dot(g,x,y,c,w=1,h=1){
    g.fillStyle=c;g.fillRect(x,y,w,h);
  }
  function clod(g,x,y,r,colors,n){
    const w=1+floor(r()*3);
    dot(g,x,y,pick(colors,n-2),w+1);
    dot(g,x,y-1,pick(colors,n+1),w);
    if(w>1)dot(g,x,y-1,pick(colors,n+3));
  }
  function tuft(g,x,y,h,lean,bloom){
    dot(g,x-2,y,'#2c301379',6);
    for(let i=-1;i<2;i++){
      const l=h-abs(i)*2,dx=lean+i;
      for(let j=0;j<l;j++){
        const a=x+i+round(dx*j/l);
        dot(g,a,y-j,turf[j<2?1:3],2);
        dot(g,a,y-j,turf[j<2?3:j===l-1?7:5]);
      }
    }
    if(bloom){
      dot(g,x+lean-1,y-h,'#b2801c',3,2);
      dot(g,x+lean-1,y-h,'#ffe472',3);dot(g,x+lean,y-h-1,'#fffabc');
    }
  }
  // Limites das duas glebas seguem a curva da trilha e deixam intactos
  // os pilares da ponte e a comporta ao sul.
  function limits(y,north){
    if(north)return [Math.max(601,605-(y-331)*.07),Math.min(846,792+(y-331)*.9,808+(y-349)*.42)];
    return [Math.max(590,595-(y-464)*.077),Math.min(855,845+(y-464)*.34,852+(y-485)*.1)];
  }
  const blades=[],leaves=new Map();
  function sway(ctx,s,x,y,h,flower,lean){
    const id=(flower?30:0)+h*3+lean;
    if(!leaves.has(id)){
      const leaf=surface(10,10);
      tuft(leaf.getContext('2d'),4,8,h,lean,flower);
      leaves.set(id,leaf);
    }
    const leaf=leaves.get(id);
    ctx.drawImage(globalThis.AtmosferaRural?.terrain(s,leaf)||leaf,x-4,y-8);
  }
  function pebble(g,x,y){
    dot(g,x-2,y+1,'#62391c',6);dot(g,x-2,y,'#73502c',4);
    dot(g,x-2,y-1,'#af804c',4);dot(g,x-1,y-2,'#d5a863',2);
    dot(g,x-3,y,'#b88946');dot(g,x+4,y-1,'#daa169',2);
    dot(g,x+4,y,'#785027',2);
  }
  function field(g,north,stage){
    const r=random(north?790:228);
    const top=north?331:464,bottom=north?446:571;
    for(let y=top-2;y<=bottom+2;y++){
      const [left,right]=limits(y,north);
      for(let x=floor(left)-2;x<right+2;x++){
        if(!north&&x>=701&&x<=726 || north&&x>=698&&x<=728&&y>446)continue;
        const channel=north?999:Math.max(701-x,x-726);
        const edge=Math.min(y-top,bottom-y,x-left,right-x);
        const bend=sin(x*.36+y*.41)+sin(x*.17-y*.19)*1.5+sin(x*.91-y*.32)*.7;
        const d=edge+bend+r()*1.6;
        if(edge<0&&d<.5)continue;
        const light=(sin(x*.34+y*.49)+sin(x*.18-y*.28)+sin(x*.65-y*.81))*.52+(r()-.5)*1.95;
        const side=Math.min(x-left,right-x,channel);
        const corner=Math.max(0,13-side)*Math.max(0,13-Math.min(y-top,bottom-y));
        const rim=Math.min(d,channel+light)-corner*.075;
        if(rim<5){
          const n=3.6+light*1.35+(rim<2?.9:0);
          dot(g,x,y,pick(turf,n));
          if(r()<.031&&edge>=0&&channel>2)tuft(g,x,y,3+floor(r()*3),round(r()*2-1),r()<.08);
          continue;
        }
        const row=north?(y<388?362:415):(y<518?493:541);
        const v=y-row+sin(x*.073)*.8+sin(x*.13+y*.08)*.42;
        const depth=abs(v)+light*.55;
        const locked=row===493&&stage<3;
        const fallow=locked&&(stage===0||stage===1&&x>726||stage===2&&depth>11);
        const palette=fallow?wild:earth;
        // Canteiros abaulados com passagem de terra batida entre as fileiras.
        let tone=4.1+light*.72+sin(x*.16+y*.38)*.4+sin(x*.058+y*.067)*.34;
        if(depth>17)tone+=depth<19?-1.3:1;
        else if(depth>14)tone+=v<0?-2.1:-2.8;
        else tone+=.65-v*.085+sin(v*1.17)*.62;
        if(rim<7)tone-=2.6;
        else if(rim<9)tone-=1;
        dot(g,x,y,pick(palette,tone));
        if(r()<.036&&rim>8)clod(g,x,y,r,palette,tone-1);
        if(depth>19&&rim>8&&((x*913^y*2431)>>>0)%337===0)pebble(g,x,y);
        if(fallow&&depth<17&&r()<.034)tuft(g,x,y,3+floor(r()*5),round(r()*3-1),r()<.08);
        if(rim>=5&&rim<6&&r()<.16){
          const h=3+floor(r()*5),flower=r()<.12;
          if((x+y)%7===0)blades.push([x,y,h,flower]);
          else tuft(g,x,y,h,0,flower);
        }
      }
    }
  }
  function post(g,x,y){
    dot(g,x-2,y,'#351e15a0',7,2);dot(g,x-2,y-9,'#432818',4,11);
    dot(g,x-1,y-8,'#985828',2,9);dot(g,x-1,y-7,'#d89042',1,7);
    dot(g,x-2,y-10,'#5e3819',4,3);dot(g,x-1,y-10,'#f3be75',2,2);
    dot(g,x-2,y-6,'#f2d598',4);
  }
  function markers(g,stage){
    for(const [x,end] of [[602,691],[738,842]]){
      for(let i=x;i<end;i++){
        const y=509+round(2*sin(Math.PI*(i-x)/(end-x)));
        dot(g,i,y+1,'#4e321d');dot(g,i,y,stage?'#ffd78e':'#c6a361');
      }
      post(g,x,515);post(g,end,515);
      if(stage)for(let a=0;a<5;a++)dot(g,x+2,505+a,'#df6228',7-a);
    }
  }
  function channel(g){
    const r=random(1378);
    for(const x of [701,719]){
      for(let y=484;y<546;y+=5){
        dot(g,x,y,'#372315',8,5);
        dot(g,x+1,y,'#805126',6,4);
        dot(g,x+1,y,pick(earth,5+r()*3),5);
        dot(g,x+1+floor(r()*3),y+1,'#ae783a',2);
        dot(g,x+2+floor(r()*3),y+3,'#573119',3);
        if(r()<.65)tuft(g,x===701?703:722,y+2,4,round(r()*2-1),false);
      }
    }
    for(let y=484;y<548;y++)for(let x=709;x<719;x++){
      const n=Math.min(4,x-709,718-x,(y-484)*.4)+sin(y*.34+x)*.68+r();
      dot(g,x,y,pick(['#11262a','#0e3947','#0e4d62','#146580','#167998','#278fa4','#52b8b5'],n));
    }
  }
  let land,previous;
  function base(ctx,s,t=0){
    const job=s.village?.construction;
    const stage=s.village?.homesBuilt?.includes('expansion')?3:
      job?.id==='expansion'?(job.ready-s.day<=1?2:1):0;
    if(previous!==stage){
      land=surface(282,264);
      const g=land.getContext('2d');g.translate(-580,-318);
      blades.length=0;
      field(g,true,stage);field(g,false,stage);
      if(stage<3)markers(g,stage);
      channel(g);
      previous=stage;
    }
    ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(globalThis.AtmosferaRural?.terrain(s,land)||land,580,318);
    for(const [x,y,h,bloom] of blades)sway(ctx,s,x,y,h,bloom,round(sin(t*2.2-x*.09-y*.04)));
    for(let i=0;i<16;i++){
      const v=(t*10+i*23)%59,x=710+(i*13)%6+round(sin(v*.42+i));
      const y=487+floor(v);
      dot(ctx,x,y,i%3?'#68d5d6a0':'#abf6e7',i%3?2:3);
      dot(ctx,x+1,y+1,'#55aabd',1,2);
    }
    const leafY=(t*6)%96;
    if(leafY<58){
      const x=712+round(sin(leafY*.19)*2),y=487+floor(leafY);
      dot(ctx,x,y+1,'#13596b',4);dot(ctx,x,y,'#8d8b24',3);
      dot(ctx,x+1,y-1,'#e2be39',2);dot(ctx,x+3,y-2,'#8aad43');
    }
    ctx.restore();
  }
  const tiles=new Map();
  function tile(tilled,watered,variant){
    const key=variant+(tilled?4:0)+(watered?8:0);
    if(tiles.has(key))return tiles.get(key);
    const c=surface(34,24),g=c.getContext('2d'),r=random(63+variant);
    g.translate(17,12);
    const palette=watered?wet:earth;
    for(let y=-10;y<=10;y++)for(let x=-16;x<=15;x++){
      const edge=Math.max(abs(x+.5)-15,abs(y)-9,abs(x+.5)*.6+abs(y)-16);
      const z=edge+r()*1.4;
      if(z>1)continue;
      const dy=y+round(.65*sin(x*.21+variant));
      const ridge=[1,2,1,-1,-3,-1][(dy+15)%6];
      let n=4.7-y*.13+(r()-.5)*1.8+sin(x*.62+y)*.41;
      if(tilled)n+=ridge;
      else n+=sin(x*.31+y*.47)*.45-.9;
      if(z>-.5)n-=y<0?1:tilled?2.8:1.5;
      else if(!tilled&&y< -6)n+=1;
      dot(g,x,y,pick(palette,n));
      if(z< -2&&r()<.045)clod(g,x,y,r,palette,n-.5);
    }
    tiles.set(key,c);return c;
  }
  function cell(ctx,s,p,x,y,t=0){
    ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(x,y);
    const wet=p.tilled&&p.watered;
    ctx.drawImage(tile(p.tilled,wet,(floor(x/32)+floor(y/24))&3),-17,-12);
    if(p.fert)for(const [a,b] of [[-10,-4],[10,2],[5,-6],[-7,5],[3,6]]){
      dot(ctx,a,b,'#412419',3,2);dot(ctx,a,b,p.fert==='improved'?'#ffde79':'#cea568',2);
    }
    if(p.seed&&!(p.age>0))for(const [a,b] of [[-6,-2],[1,1],[6,-2]]){
      dot(ctx,a-1,b,'#341a12',4,2);dot(ctx,a,b-1,'#d28c3c',2,2);dot(ctx,a,b-1,'#ffe596');
    }
    if(wet)for(let i=0;i<3;i++){
      const a=i*8-10,b=i===1?-5:5;
      const glint=sin(t*3+x+y+i*2);
      dot(ctx,a,b,'#445151',5);dot(ctx,a+1,b,glint>.7?'#fee8be':'#809493',glint>.3?3:1);
      if(glint>.95)dot(ctx,a+2,b-1,'#edffe9');
    }
    if(!p.tilled&&x===625&&y===362){
      post(ctx,-16,-1);
      dot(ctx,-21,-16,'#452917',11,8);dot(ctx,-20,-15,'#e4ad62',9,6);
      dot(ctx,-19,-14,'#52721b',3,2);dot(ctx,-16,-12,'#406121',1,3);
      dot(ctx,-15,-13,'#719424',3,2);
    }
    ctx.restore();
  }
  globalThis.SoloVivo={base,cell};
})();
