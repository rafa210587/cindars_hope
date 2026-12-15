// Composição da arte da oficina na câmera do jogo. O mundo mantém a ordem
// de profundidade, as posições de apoio, os moradores e as interações.
(()=>{
  'use strict';
  let current;
  function scene(address,geometry){
    if(current?.address!==address){
      current={address,room:OficinaInteriores.runtime(address,geometry),images:new Map()};
    }
    return current;
  }
  // Guardar só as camadas estáticas do endereço ativo. O veio da madeira é
  // calculado uma vez em pixels nativos, inclusive quando a câmera se move.
  function layer(ctx,view,key,left,top,right,bottom,paint){
    let image=view.images.get(key);
    if(!image){
      const canvas=document.createElement('canvas'),x=Math.floor(left),y=Math.floor(top);
      canvas.width=Math.ceil(right)-x;canvas.height=Math.ceil(bottom)-y;
      const g=canvas.getContext('2d');g.imageSmoothingEnabled=false;g.translate(-x,-y);
      paint(OficinaInteriores.artist(g,view.room,0),g);
      image={canvas,x,y};view.images.set(key,image);
    }
    ctx.drawImage(image.canvas,image.x,image.y);
  }
  function ground(g,address,geo,hour){
    const view=scene(address,geo),{l,r,t,b}=view.room.geometry.frame;
    view.room.night=hour>=18||hour<6;
    layer(g,view,view.room.night?'floor-night':'floor',l-45,t-95,r+45,b+28,art=>{art.backdrop(true);art.finish();});
  }
  function partition(g,address,geo,w){
    layer(g,scene(address,geo),w,w.x1-14,(w.top??w.y)-86,w.x2+14,w.y+39,art=>art.partition(w));
  }
  function item(g,view,p,t){
    if(p.sprite==='forge'||p.sprite==='fireplace'||p.name==='Station_Alchemy'){
      OficinaInteriores.artist(g,view.room,t).furnishing(p);
      return;
    }
    const span=Math.max(60,(p.fixture?.width||0)/2+8,p.name.startsWith('counter_')?97:0);
    layer(g,view,p,p.x-span,p.y-134,p.x+span,p.y+36,art=>art.furnishing(p));
  }
  function furniture(g,address,geo,p,t){
    item(g,scene(address,geo),p,t);
  }
  function quilt(g,address,geo,p){
    g.save();g.beginPath();g.rect(p.x-39,p.y-p.height*.48,78,p.height*.48+2);g.clip();
    furniture(g,address,geo,p,0);g.restore();
  }
  function houseFloor(g,l,top,hour){
    g.save();g.translate(l,top);g.scale(1/3,1/3);
    ground(g,'farmhouse',null,hour);g.restore();
  }
  function houseItem(g,key,x,y,height,t){
    const view=scene('farmhouse');
    // Os pés vêm de homeContents, mesmo quando a ala adjacente está fechada.
    const id=key+'-'+x+'-'+y;
    const heights={bed:88,cupboard:75,fireplace:80,kitchen_counter:62,table:48,chair:37,chest_closed:35};
    const scale=height/(heights[key]*1.42);
    g.save();g.translate(x,y);g.scale(scale,scale);
    const paint=art=>art.furnishing({name:key,sprite:key,x:0,y:0});
    if(key==='fireplace')paint(OficinaInteriores.artist(g,view.room,t));
    else layer(g,view,id,-86,-142,86,12,paint);
    g.restore();
  }
  globalThis.InterioresJogo={ground,partition,furniture,quilt,houseFloor,houseItem};
})();
