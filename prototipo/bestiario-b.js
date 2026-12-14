// A altura nominal vem da ficha. As articulações usam o espaço do corpo,
// independentemente da margem disponível para o golpe e seus efeitos.
(()=>{
  'use strict';
  if(!globalThis.Bestia_norte)return;
  const front=globalThis.Bestia_frente,back=globalThis.Bestia_norte;
  const root=document.currentScript.src,ids=front.ids;
  const indices=new Map(ids.map((id,i)=>[id,i])),cache=new Map();
  const directions=['down','downRight','right','upRight','up'];
  const palette={fire:'#ff963f',ice:'#81dfff',physical:'#ffdaa2',toxic:'#b3e858',poison:'#8fed91',lightning:'#80caff',arcane:'#d493ff'};
  const images=['frente','norte'].map(key=>{
    const im=new Image();im.src=new URL('arte/bestia-'+key+'.png',root).href;return im;
  });
  const ready=Promise.all(images.map(im=>im.decode())).then(()=>images.every(im=>im.naturalWidth===2016&&im.naturalHeight===1456),()=>false);
  function accents(r){
    const {g,action,kind,element,phase,dx,dy,charge,hit,star,arc,projectiles,k}=r;
    const power=charge||hit,color=palette[element]||palette.arcane;
    if(action==='wargolemOverheat'){
      for(let j=0;j<4;j++)star(55+j*16,66-((j*11+k*3)%30),3,color);
      return;
    }
    if(!power)return;
    const t=Math.atan2(dy,dx),x=80+dx*41,y=83+dy*36;
    g.globalAlpha=Math.min(1,power*1.8);
    if(kind===2||kind===1||/bolt|volley|spit|breath/i.test(action)){
      // O projétil em trânsito é desenhado no mundo pelo próprio combate.
      for(let j=0;j<Math.min(projectiles,5);j++){
        const d=(j-(Math.min(projectiles,5)-1)/2)*9;
        star(x-dy*d,y+dx*d,Math.round(2+power*5),color);
      }
    }else if(kind===4||kind===10||action==='gatePortal'){
      for(let j=0;j<5;j++){
        const a=phase+j*2*Math.PI/5;
        star(80+Math.sin(a)*48,87+Math.cos(a)*21-28*power,4,color);
      }
    }else if(kind===3||kind===9||kind===12){
      const radius=hit?55-hit*22:47-charge*18;
      for(let j=0;j<6;j++){
        const a=j*Math.PI/3+phase;
        arc(80,116,radius,a,a+.77,color,2,.34);
      }
    }else if(kind===6||kind===7||kind===11){
      // As partículas se desfazem atrás da criatura durante a arrancada.
      if(hit)for(let j=0;j<8;j++){
        const side=Math.sin(j*7.1)*23,d=30+((k*5+j*13)%33);
        g.globalAlpha=hit*(1-(d-30)/40);
        star(80-dx*d-dy*side,82-dy*d+dx*side,1+j%3,color);
      }
    }else if(hit&&r.id!=='enemy_orc_drummer'){
      const start=t-1.1+(1-hit)*1.7;
      if(r.gesture==='slam'){
        for(let j=0;j<2;j++)arc(80+dx*23,129+dy*8,36-26*hit+j*9,0,Math.PI*2,color,2,.23);
      }else if(r.gesture==='bite'){
        for(const side of [-1,1])arc(x,y,14,t+side*.65-.34,t+side*.65+.34,color,2);
      }else if(r.gesture==='claw'){
        for(let j=0;j<3;j++)arc(80,82,46+j*5,start,start+1.2*hit,color,2);
      }else if(r.gesture==='slash'){
        arc(80,82,49,start,start+1.55*hit,color,2.5);
        arc(80,82,53,start+.32*hit,start+1.55*hit,'#fff3d5',1);
      }else star(x+dx*12,y+dy*12,Math.round(5*hit),color);
    }
  }
  function tile(id,[row,k],dir='right',requested){
    const i=indices.get(id),v=directions.indexOf(dir);
    if(i===undefined||v<0)return null;
    const north=v>=3,atlas=images[+north];
    if(!atlas.complete||!atlas.naturalWidth)return null;
    const [family,,map]=FichasCriaturas[id],render=MovimentosB[family];
    const action=requested&&map[requested]===row?requested:row<4?'':Object.keys(map).find(key=>map[key]===row)||'';
    const cacheKey=[id,row,k,v,action].join('/');
    if(cache.has(cacheKey))return cache.get(cacheKey);
    const [kind,element,projectiles,gesture]=front.actions[action]||[-1,'physical',1];
    const cv=document.createElement('canvas');cv.width=cv.height=160;
    const g=cv.getContext('2d');g.imageSmoothingEnabled=false;
    const [w,h]=(north?back:front).sizes[i],sx=i%14*144,sy=Math.floor(i/14)*112;
    cv.bodyHeight=h/2;
    const phase=k*Math.PI/8,step=Math.sin(phase),dx=v===4?0:Math.sin(v*Math.PI/4),dy=v===2?0:Math.cos(v*Math.PI/4);
    const charge=row>=4&&k<8?k/7:0,hit=row>=4&&k>=8?((15-k)/7)**2:0,hurt=row===2?Math.sin(Math.PI*k/15):0;
    function part(l,t,r,b,x=0,y=0,rot=0,px=.5,py=.5,scaleX=1,scaleY=1){
      const L=Math.round(l*w),T=Math.round(t*h),W=Math.round(r*w)-L,H=Math.round(b*h)-T;
      if(W<=0||H<=0)return;
      g.save();g.translate(80-w/2+L+W*px+x,134-h+T+H*py+y);
      g.rotate(rot);g.scale(-scaleX,scaleY);
      g.drawImage(atlas,sx+w-L-W,sy+T,W,H,-W*(1-px),-H*py,W,H);g.restore();
    }
    function draw(x=0,y=0,rot=0,xScale=1,yScale=1){part(0,0,1,1,x,y,rot,.5,1,xScale,yScale)}
    function star(x,y,size,color){
      g.fillStyle=color;g.fillRect(Math.round(x-size),Math.round(y-1),2*size,2);g.fillRect(Math.round(x-1),Math.round(y-size),2,2*size);
    }
    function arc(x,y,r,a,b,color,width=2,aspect=1){
      g.beginPath();g.strokeStyle=color;g.lineWidth=width;g.ellipse(x,y,r,r*aspect,0,a,b);g.stroke();
    }
    const rig={id,g,k,row,dir,action,kind,element,projectiles,gesture,w,h,dx,dy,phase,step,charge,hit,hurt,draw,part,star,arc};
    g.save();
    // O perfil é mais estreito que a diagonal. Mantém os pés no eixo.
    g.translate(80,134);g.scale(v===2?.89:v===0||v===4?.97:1,1);g.translate(-80,-134);
    if(hit&&[6,7,11].includes(kind)){
      g.save();g.globalAlpha=.24*hit;draw(-dx*12,-dy*12);g.restore();
    }
    render(rig);g.restore();
    if(hurt){
      g.save();g.globalCompositeOperation='source-atop';g.globalAlpha=.43*hurt;g.fillStyle='#ffb395';g.fillRect(0,0,160,160);g.restore();
    }
    if(action)accents(rig);
    if(cache.size>=320)cache.delete(cache.keys().next().value);
    cache.set(cacheKey,cv);return cv;
  }
  globalThis.BestiarioB={tile,ids,ready};
})();
