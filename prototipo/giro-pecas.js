// A frente continua no catálogo original. As três outras vistas compartilham
// o mesmo pivô no chão, inclusive na projeção de toque.
(()=>{
  'use strict';
  const items=new Map(),images=new Map();
  AtlasGiro.forEach((batch,i)=>{
    for(const [keys,w,h,left,back,right] of batch){
      const ratio=(left[2]/left[3]+right[2]/right[3])/2;
      // A profundidade do tampo fica visível quando a peça vira de lado.
      const height=keys.includes('@cot')?52:Math.round(h+Math.max(0,w-h)*.29);
      const side=keys.includes('Bakery/counter_npc_mella')?[34,57]:
        keys.includes('Fishery/cleaning_table')?[72,80]:
        [Math.round(height*ratio),height];
      const model={i,frames:[null,left,back,right],front:[w,h],side};
      for(const key of keys){
        // O mesmo armário tem duas escalas na mansão e no mercado.
        items.set(key,key==='MarketHall/stock_shelf'?{...model,front:[61,76],side:[41,76]}:model);
      }
    }
  });
  function sheet(i,f,detail){
    const src='arte/giro-'+(detail||i+'-'+' END'[f])+'.png';
    if(!images.has(src)){
      const img=new Image();
      img.src=src;
      images.set(src,img);
    }
    return images.get(src);
  }
  function preload(){
    AtlasGiro.forEach((_,i)=>{for(let f=1;f<=3;f++)sheet(i,f)});
    for(const model of items.values())for(const frame of model.frames){
      if(frame?.[4])sheet(null,null,frame[4]);
    }
  }
  function lookup(address,p){
    return items.get(p.acervo?'@'+p.acervo:address?.replace(/^House_/,'')+'/'+p.name);
  }
  function size(address,p){
    const model=lookup(address,p);
    return p.facing%2?model?.side:model?.front;
  }
  // Reutiliza o gesto do ofício, reposicionando a área de trabalho na vista atual.
  function feedback(g,house,p,w,h,t,use){
    const name=p.name,dir=p.facing-2;
    if(name==='lareira'){
      SalaoEstalagem.luz(g,{name,x:dir*w*.38,y:dir?0:-h*.68},t);
      return;
    }
    const shop=ExclusivosOficios.catalog[house]?.[name];
    const key=shop?.[4];
    const fire=key==='oven'||key==='forge';
    if(!use&&!fire)return;
    if(key){
      if(fire){
        // A alvenaria encobre o fogo quando vista por trás.
        if(!dir){
          // Só a luz refletida no aro da chaminé permanece visível.
          const radius=w*.13;
          const glow=g.createRadialGradient(0,-h+4,0,0,-h+4,radius);
          glow.addColorStop(0,'#ffb441aa');glow.addColorStop(1,'#ffb44100');
          g.globalAlpha*=.52+.15*Math.sin(t*5)+.3*use;
          g.fillStyle=glow;g.fillRect(-radius,-h,2*radius,radius+4);
          return;
        }
        g.translate(dir*w*.35,0);
      }else if(key==='fish'){
        g.translate(dir*w*.17,-h*.8);
        g.rotate(.15*Math.sin(12*t)*use);
        g.fillStyle='#ffdc76';g.fillRect(-9,0,18,2);
        for(const x of [-8,8]){g.fillRect(x,0,1,6);g.fillRect(x-3,6,7,2)}
        return;
      }else{
        g.scale(w/shop[2],h/shop[3]);
        if(!dir)g.scale(-1,1);
      }
      ExclusivosOficios.effect(g,key,t,use,shop[0]);
      return;
    }
    const service=ExclusivosServicos.catalog[house]?.[name];
    const home=ExclusivosMoradias.catalog[house]?.[name];
    if(!service&&!home)return;
    const [fw,fh]=service?service.slice(2,4):home.slice(1,3);
    g.translate(-w/2,-h);
    g.scale(w/fw,h/fh);
    if(!dir){g.translate(fw,0);g.scale(-1,1)}
    if(service?.[4]){
      g.globalAlpha*=use;
      ExclusivosServicos.response(g,service[4],fw,fh,t);
    }else if(home)ExclusivosMoradias.animate(g,home[0],t,use);
  }
  function draw(g,address,p,t=0,use=0){
    const model=lookup(address,p),f=p.facing,frame=model?.frames[f];
    if(!frame)return false;
    const img=sheet(model.i,f,frame[4]);
    if(!img.naturalWidth)return false;
    const [w,h]=size(address,p);
    g.save();
    g.translate(Math.round(p.x),Math.round(p.y)-(p.acervo&&!p.support?4:0));
    g.imageSmoothingEnabled=false;
    if(p.acervo!=='shield'&&p.acervo!=='oak'){
      g.fillStyle='#30170d50';
      g.beginPath();g.ellipse(0,-2,w*.47,Math.min(5,h*.09),0,0,Math.PI*2);g.fill();
    }
    g.drawImage(img,frame[0],frame[1],frame[2],frame[3],-Math.round(w/2),-h,w,h);
    if(!p.acervo)feedback(g,address.replace(/^House_/,''),p,w,h,t,use);
    g.restore();
    return true;
  }
  globalThis.GiroPecas={size,draw,preload};
})();
