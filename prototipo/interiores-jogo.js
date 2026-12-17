// Composição da arte da oficina na câmera do jogo. O mundo mantém a ordem
// de profundidade, as posições de apoio, os moradores e as interações.
(()=>{
  'use strict';
  let current;
  const motion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  const ink='#291d27',brass='#976035',gold='#e5a953',daylight='#ffdf91',navy='#193349';
  function tile(g,c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h);}
  // Escudo em esmalte azul atrás da balança de Kanthor.
  function reredos(g,x,y){
    g.save();g.translate(Math.round(x),Math.round(y)-122);
    for(const side of [-1,1]){
      const u=side*38;
      tile(g,ink,u-8,11,17,68);tile(g,'#75635a',u-6,12,13,65);
      tile(g,'#bda283',u-5,14,4,61);tile(g,'#efd29f',u-5,14,1,61);
      for(const v of [11,65,73]){
        tile(g,ink,u-11,v,23,6);tile(g,brass,u-10,v+1,21,4);tile(g,gold,u-10,v+1,21,1);
      }
      for(let i=0;i<6;i++){
        tile(g,ink,u-6+i,i* -2+9,13-2*i,3);
        tile(g,i%2?gold:daylight,u-5+i,i* -2+9,11-2*i,2);
      }
    }
    for(const [d,c] of [[0,ink],[2,brass],[4,daylight],[6,navy],[9,'#285172']]){
      for(let i=d;i<64-d;i++){
        const w=32-d-Math.max(0,Math.floor((i-35+d)*1.04));
        if(w>0)tile(g,c,-w,i,2*w+1,1);
      }
    }
    for(const side of [-1,1])for(let i=0;i<8;i++){
      tile(g,'#478393',side*(20-i*2)-1,14+i*2,3,7);
      tile(g,gold,side*(20-i*2)-1,13+i*2,3,2);
    }
    for(let i=0;i<=8;i++){
      const w=1+Math.floor((8-i)*.7);
      for(const s of [-1,1])tile(g,i%2?gold:daylight,-w,20+s*i,2*w+1,1);
    }
    tile(g,'#fff9cd',-1,9,3,23);g.restore();
  }
  function brand(g,x,y,hot){
    tile(g,ink,x-9,y-6,19,14);tile(g,brass,x-8,y-5,17,12);
    tile(g,ink,x-7,y-4,15,10);
    for(const d of [-5,0,5])tile(g,hot?daylight:gold,x+d-1,y-3,3,6);
    tile(g,hot?gold:brass,x-6,y+2,13,2);
  }
  function forge(g,t){
    const hot=Math.sin(t*7)>0;
    for(const s of [-1,1]){
      for(let i=0;i<7;i++){
        const x=s*(36-i*4);
        tile(g,ink,x-6,-75-i*3,13,12);
        tile(g,'#4e4441',x-5,-74-i*3,11,9);
        tile(g,'#a27553',x-5,-74-i*3,11,2);
        tile(g,hot?'#fc9436':'#bf622a',x-5,-66-i*3,11,1);
      }
      for(const y of [-62,-45,-28]){
        tile(g,ink,s*35-8,y,17,6);tile(g,brass,s*35-7,y+1,15,4);
        tile(g,gold,s*35-6,y+1,11,1);
      }
    }
    brand(g,0,-83,hot);
    for(let i=0;i<4;i++){
      const f=(t*.82+i/4)%1;
      tile(g,i%2?daylight:'#ff8433',Math.round(Math.sin(8*f+i*4)*16),-28-Math.round(f*24),2,2);
    }
  }
  function stall(g,t){
    const w=Math.max(2,Math.round(Math.abs(Math.cos(t*1.35))*11));
    tile(g,ink,-1,-73,3,12);tile(g,gold,0,-73,1,12);
    for(let i=-11;i<=11;i++){
      const r=Math.max(1,Math.round(w*Math.sqrt(1-i*i/121)));
      tile(g,ink,-r-1,-51+i,2*r+3,1);
      tile(g,brass,-r,-51+i,2*r+1,1);
      if(r>1)tile(g,i<-6?daylight:gold,-r+1,-51+i,2*r-1,1);
    }
    if(w>4){
      const r=Math.floor(w*.36);
      tile(g,daylight,-r,-54,2*r+1,8);tile(g,'#503326',-r,-55,2*r+1,8);
    }
  }
  function mark(g,p,t){
    const id=p.name;
    if(id!=='Station_Forge'&&id!=='anvil'&&id!=='decor_notice_board'&&!id.startsWith('display_table_'))return;
    g.save();g.translate(Math.round(p.x),Math.round(p.y));
    if(id==='Station_Forge')forge(g,t);
    else if(id==='anvil')brand(g,0,-13,false);
    else if(id==='decor_notice_board'){
      tile(g,'#933831',5,-29,4,19);tile(g,'#722933',12,-29,4,17);
      tile(g,ink,2,-34,17,16);tile(g,'#b4422b',3,-33,15,14);
      tile(g,'#f88c4d',5,-31,11,2);tile(g,'#efad62',8,-28,5,5);
    }else stall(g,t+p.x);
    g.restore();
  }
  function scene(address,geometry){
    const versao=(globalThis.MoveisCidade?.versao||0)*8+4*Number(!!globalThis.MoveisVale?.decor?.naturalWidth)+2*Number(!!globalThis.MoveisVale?.kitchen?.naturalWidth)+Number(!!globalThis.MoveisVale?.sheet.naturalWidth);
    if(current?.address!==address||current.versao!==versao){
      current={address,versao,room:OficinaInteriores.runtime(address,geometry),images:new Map()};
    }
    return current;
  }
  // Guardar só as camadas estáticas do endereço ativo. O veio da madeira é
  // calculado uma vez em pixels nativos, inclusive quando a câmera se move.
  function layer(ctx,view,key,left,top,right,bottom,paint){
    let image=view.images.get(key);
    if(!image||image.facing!==key.facing||image.x!==Math.floor(left)||image.y!==Math.floor(top)){
      const canvas=document.createElement('canvas'),x=Math.floor(left),y=Math.floor(top);
      canvas.width=Math.ceil(right)-x;canvas.height=Math.ceil(bottom)-y;
      const g=canvas.getContext('2d');g.imageSmoothingEnabled=false;g.translate(-x,-y);
      paint(OficinaInteriores.artist(g,view.room,0),g);
      image={canvas,x,y,facing:key.facing};view.images.set(key,image);
    }
    ctx.drawImage(image.canvas,image.x,image.y);
  }
  function ground(g,address,geo,hour){
    const view=scene(address,geo),{l,r,t,b}=view.room.geometry.frame;
    view.room.night=hour>=18||hour<6;
    layer(g,view,view.room.night?'floor-night':'floor',l-45,t-95,r+45,b+28,(art,c)=>{
      art.backdrop(true);art.finish();
      if(address==='House_Inn')SalaoEstalagem.tapetes(c,geo);
      if(address==='House_Temple'){
        const altar=geo.furniture.find(o=>o.name==='kanthor_altar');
        if(!altar)return;
        // Fio azul sobrevivente junto à bainha da nave.
        c.save();c.translate(Math.round(altar.x),Math.round(altar.y)+145);
        for(let i=0;i<9;i++){
          const y=8-Math.round(Math.sqrt(64-i*i));
          tile(c,i%3?'#609da6':'#87c1bd',-i-6,y,2,3);
          if(i>5)tile(c,'#5c898f',i+6,y,2,2);
        }
        tile(c,'#85bfbe',-1,-3,2,6);tile(c,'#72a5af',-2,0,4,4);c.restore();
      }
    });
  }
  // Peças tecidas presas às divisórias da oficina. A posição acompanha a parede
  // e a imagem é guardada na própria camada, fora do custo do quadro animado.
  const weaves={
    House_Temple:{shades:['#10213b','#18416b','#296794','#3d8eae'],glyph:[
      '       *       ','      ***      ',' **    +    ** ','  ***********  ',
      '   +   +   +   ','  + +  +  + +  ',' +   + + +   + ','******* *******',
      ' +++++ + +++++ ','   +   +   +   ','       +       ','     *****     ',
      '    +++++++    ','       *       ']},
    House_Blacksmith:{shades:['#391325','#71212b','#a33831','#cd5537'],glyph:[
      '      *      ','    *****    ','   ++***++   ','  +++ + +++  ',
      ' **  +++  ** ','**** +++ ****','  +  +++  +  ','     +++     ',
      ' **   +   ** ',' ***  +  *** ','  *********  ','    +++++    ',
      '      +      ','      *      ']},
    House_MarketHall:{shades:['#0d2929','#105249','#218471','#4aa373'],glyph:[
      '      *      ','    *****    ','   **+++**   ','  **+   +**  ',
      ' **+ *** +** ',' **+ * * +** ',' **+ *** +** ','  **+   +**  ',
      '   **+++**   ','  + ***** +  ',' ++   +   ++ ',' +   +++   + ',
      '    +   +    ','      *      ']}
  };
  function standard(g,x,y,{shades,glyph}){
    g.save();g.translate(Math.round(x),Math.round(y)-70);
    const [shadow,dark,base,fold]=shades;
    tile(g,'#23142077',-30,3,68,80);
    tile(g,ink,-41,-3,83,8);tile(g,brass,-40,-2,81,6);tile(g,daylight,-40,-2,81,2);
    for(const s of [-1,1]){
      tile(g,ink,s*40-4,-5,9,12);tile(g,gold,s*40-3,-4,7,9);
      tile(g,daylight,s*40-2,-3,4,3);
    }
    for(let i=-16;i<=16;i++){
      const u=Math.abs(i),h=95-u;
      tile(g,ink,i*2,2,2,h+3);
      tile(g,u===16?shadow:u===14?gold:u===15?brass:u===11?fold:u===10||u===13||u<2?dark:base,i*2,2,2,h);
      tile(g,i<0?daylight:gold,i*2,h-4,2,2);
      if(u%4===0)tile(g,brass,i*2,h+2,2,7);
    }
    for(const u of [-24,-8,8,24]){
      tile(g,shadow,u-4,-5,9,15);tile(g,fold,u-3,-5,6,11);tile(g,gold,u-2,5,5,3);
    }
    glyph.forEach((row,j)=>{
      for(let i=0;i<row.length;i++)if(row[i]!==' '){
        const a=3*(i-(row.length-1)/2),b=21+j*3;
        tile(g,shadow,a,b+2,3,4);tile(g,row[i]==='*'?daylight:gold,a,b,3,3);
      }
    });
    for(let i=-3;i<=3;i++)tile(g,i?gold:daylight,i*6,77-Math.abs(i)*2,3,3);
    g.restore();
  }
  function partition(g,address,geo,w){
    const iso=globalThis.ProjecaoInteriores?.planta(geo);
    g.save();
    if(w.top==null)iso?.parede(g,w.y);
    layer(g,scene(address,geo),w,w.x1-14,(w.top??w.y)-86,w.x2+14,w.y+39,(art,c)=>{
      art.partition(w);
      if(address==='House_Inn'&&w.y===geo.rectangles.find(q=>q.id==='salon')?.t)SalaoEstalagem.paredeSalao(c,w,geo.furniture);
      const cloth=weaves[address];
      if(!cloth||w.top!=null||w.x2-w.x1<50)return;
      const fromLeft=Math.round(w.x1-geo.frame.l);
      const row=Math.round(w.y-geo.frame.t);
      if(address==='House_Temple'&&row===246&&(fromLeft===213||fromLeft===324))
      {
        // Mantém os tecidos entre os nichos, dentro da faixa pintada de cada parede.
        c.save();c.translate(fromLeft===213?w.x2-36:w.x1+36,w.y-18);c.scale(.34,.34);
        standard(c,0,0,cloth);c.restore();
      }
      const forge=address==='House_Blacksmith'&&row===180&&(fromLeft===294||fromLeft===492);
      const market=address==='House_MarketHall'&&row===108&&(fromLeft===0||fromLeft===296);
      if(forge||market){
        c.save();c.translate(forge?(w.x1+w.x2)/2:fromLeft?w.x1+38:w.x2-38,w.y-17);
        c.scale(.34,.34);standard(c,0,0,cloth);c.restore();
      }
    });
    g.restore();
  }
  function item(g,view,p,t){
    if(p.name==='Station_Forge'||p.name==='oven'||p.sprite==='forge'||p.sprite==='fireplace'||p.name==='Station_Alchemy'){
      OficinaInteriores.artist(g,view.room,t).furnishing(p);
      return;
    }
    const span=Math.max(60,(p.fixture?.width||0)/2+8,p.name.startsWith('counter_')?97:0);
    layer(g,view,p,p.x-span,p.y-134,p.x+span,p.y+36,(art,c)=>{
      if(p.name==='kanthor_altar')reredos(c,p.x,p.y);
      art.furnishing(p);
    });
  }
  function furniture(g,address,geo,p,t){
    const view=scene(address,geo);
    if(globalThis.PecasInteriores?.draw(g,address,p,t)){
      if(!p.facing&&address==='House_Inn'&&p.room==='salon')SalaoEstalagem.luz(g,p,motion?.matches?0:t);
      return;
    }
    if(/^GuestBed/.test(p.name)){
      const lift=globalThis.PecasInteriores?.activity(p);
      if(lift&&MoveisVale.bedding.naturalWidth){
        // Mesma pose, escala e apoio do repouso. Só a dobra da colcha se move.
        if(MoveisVale.interior(g,p,true,lift))return;
      }
    }
    if(address==='House_Inn'&&p.name==='counter_npc_orlan'){
      SalaoEstalagem.recepcao(g,p,motion?.matches?0:t);return;
    }
    item(g,view,p,motion?.matches?0:t);
    if(address==='House_Inn'&&p.room==='salon')SalaoEstalagem.luz(g,p,motion?.matches?0:t);
    if(globalThis.MoveisCidade?.pronto(view.room,p))return;
    if(address==='House_Blacksmith'||address==='House_MarketHall')mark(g,p,motion?.matches?0:t);
  }
  function quilt(g,address,geo,p){
    g.save();g.beginPath();g.rect(p.x-35,p.y-46,70,46);g.clip();
    furniture(g,address,geo,p,0);g.restore();
  }
  function houseFloor(g,l,top,hour){
    g.save();g.translate(l,top);g.scale(1/3,1/3);
    ground(g,'farmhouse',null,hour);g.restore();
  }
  function houseItem(g,key,x,y,height,t){
    if(globalThis.MoveisVale?.sheet.naturalWidth&&['bed','table','chair','cupboard','chest_closed'].includes(key)){
      MoveisVale.sprite(g,key,x,y,height);return;
    }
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
