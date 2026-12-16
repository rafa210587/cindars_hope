// Cada emblema identifica o mesmo projeto no quadro, no terreno e na oficina.
(()=>{
  'use strict';
  const plans={
    coop:['Ninhos, poleiros e comedouro','Cesto de ovos e pá de ração','#b15c31',[
      '       rr   ','      rrrr  ','      www   ',' w   wwwkwy ',' ww  wwwww  ',' wwwwwwwr   ','  wwyyww    ','  wyyyyw    ','   wwww     ','    y y     ','   yy yy    ']],
    barn:['Baias, manjedoura e bebedouro','Balde de ordenha e tesoura de tosquia','#914536',[
      ' y        y ',' ywwwwwwwwy ','  wkkwwkkw  ','wwwkkwwkkwww',' yywwwwwwyy ','  wkwwwwkw  ','  wwwwwwww  ','  wrrrrrrw  ','  rrkrrkrr  ','   rrrrrr   ','    wwww    ']],
    cheese:['Leite de cabra e sala de cura','Cuba, prensa e formas','#986528',[
      '            ','     yyyy   ','    yywwwy  ','   yywgywwy ','  yywwwwyyy ',' yywg yyyy  ','yyyyyyyyyyy ','yggyyyyygyy ','yyyyyggyyyy ',' yyyyyyyyy  ','            ']],
    wine:['Uva Brigandini e barricas','Lagar, prensa e torneira','#774660',[
      '   ll   g   ','  llllg gll ','    llgglll ','  pp pp pp  ',' pvvpvvpvvp ','  pp pp pp  ','    pp pp   ','   pvvpvvp  ','    pp pp   ','      pp    ','     pvvp   ','      pp    ']],
    kitchen:['Fogão e bancada de preparo','Panela e utensílios de cozinha','#a34b2c',[
      '  w  w  w   ','   w  w  w  ','            ','     yy     ','  yyyyyyyy  ','wwssssssssww','  wswwssss  ','  wswwssss  ','  wsssssss  ','   ssssss   ','  yrryyrry  ']],
    pantry:['Segundo acesso ao baú da casa','Prateleiras e baú compartilhado','#806036',[
      '            ','  gggggggg  ',' gyyyyyyyyg ',' gyggggggyg ',' gyyyyyyyyg ',' kkkkyykkkk ',' gyywyywyyg ',' gygwkkwgyg ',' gyyyyyyyyg ',' gggggggggg ',' gg      gg ']],
    expansion:['Quatro canteiros no campo','Enxada e regador da fazenda','#687337',[
      '        ll  ',' ll    llll ',' lll   lll  ','  lll ll    ','    lll     ','     l      ','     l      ','   gyyyyg   ','  gyyggyyg  ',' gggggggggg ','            ']],
    greenhouse:['Cultivo protegido o ano inteiro','Bancada de mudas, pás e regador','#367570',[
      '     yy     ','    yssy    ','   yswssy   ','  yswsswsy  ',' yssssssssy ',' yyyyyyyyyy ',' yslyssylsy ',' ylllyyllly ',' ysgyssygsy ',' ysgyssygsy ',' yyyyyyyyyy ']]
  };
  const colors={k:'#2f1c18',w:'#fff3ce',s:'#85bec4',r:'#eb6b47',y:'#ffd267',g:'#a46532',l:'#a8d85b',p:'#c38acc',v:'#87548e'};
  function icon(g,id,x,y,scale=1){
    const rows=plans[id][3];
    g.save();g.translate(x,y);g.scale(scale,scale);
    for(const outline of [true,false])rows.forEach((row,j)=>{
      for(let i=0;i<row.length;i++)if(colors[row[i]]){
        g.fillStyle=outline?'#352720':colors[row[i]];
        if(outline)g.fillRect(i-1,j-1,3,3);else g.fillRect(i,j,1,1);
      }
    });
    g.restore();
  }
  function beam(g,x,y,w,h){
    g.fillStyle='#38251a';g.fillRect(x,y,w,h);
    g.fillStyle='#8b4b27';g.fillRect(x+1,y+1,w-2,h-2);
    g.fillStyle='#d89850';g.fillRect(x+1,y+1,w>h?w-2:1,w>h?1:h-2);
    g.fillStyle='#f6c474';g.fillRect(x+2,y+1,1,1);
  }
  function badge(g,id,x,y){
    beam(g,x-2,y-6,5,9);beam(g,x-11,y-24,23,19);
    g.fillStyle=plans[id][2];g.fillRect(x-9,y-22,19,15);
    icon(g,id,x-6,y-20);
  }
  const tiles=new Map();
  function site(g,id,rect,stage){
    if(typeof document==='undefined')return drawSite(g,id,rect,stage);
    const [l,t,r,b]=rect,key=id+'-'+stage;
    if(!tiles.has(key)){
      const canvas=document.createElement('canvas');
      canvas.width=r-l+16;canvas.height=b-t+58;
      const c=canvas.getContext('2d');
      c.translate(6,48);drawSite(c,id,[0,0,r-l,b-t],stage);
      tiles.set(key,canvas);
    }
    g.drawImage(tiles.get(key),l-6,t-48);
  }
  function drawSite(g,id,rect,stage){
    const [left,top,right,bottom]=rect,w=right-left,h=bottom-top,m=Math.floor(w/2);
    g.save();g.translate(left,top);
    if(stage){
      g.fillStyle='#35270b50';g.fillRect(-1,1,w+5,h+2);
      g.fillStyle='#9b7137';g.fillRect(0,0,w,h);
      let seed=w*h;
      const random=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n);};
      for(let i=0;i<w*h/9;i++){
        const x=random(w),y=random(h);
        g.fillStyle=['#492e1f54','#ffda8140','#4e410e66','#ffcf6c33'][random(4)];
        g.fillRect(x,y,random(4)+1,random(2)+1);
      }
    }
    if(!stage){
      // Marcas de terra rala e capim na área reservada. O caminho entra pela frente.
      for(let j=0;j<w*h/10;j++){
        const x=(j*73+j*j*7)%997%w,y=(j*41+j*j*11)%991%h;
        if(((x-m)/m)**2+((y-h*.55)/(h*.6))**2>1)continue;
        g.fillStyle=['#b0813438','#f3c26444','#58372233','#ffe19930'][j%4];
        g.fillRect(x,y,2+j%5,1+j%2);
      }
    }
    for(const dy of [0,h-3]){
      if(!stage&&id!=='greenhouse'&&(!dy||id==='coop'))continue;
      if(stage){
        for(let x=0;x<w-3;x+=8){
          g.fillStyle='#3f3028';g.fillRect(x,dy,8,5);
          g.fillStyle=x%16?'#93806a':'#786756';g.fillRect(x,dy,7,4);
          g.fillStyle='#d5b387';g.fillRect(x+1,dy,5,1);
        }
      }else{
        // Estacas de canto com laços, sem desenhar uma caixa sobre a relva.
        for(const x of [0,w-4]){
          g.fillStyle='#30231455';g.fillRect(x-2,dy+2,11,3);
          g.fillStyle='#92602c';g.fillRect(x===0?x+4:x-8,dy-5,9,2);
        }
      }
      for(const x of [0,w-4]){
        const rise=stage?(stage===2?42:23):10;
        beam(g,x,dy-rise,5,rise+5);
        g.fillStyle=stage?'#d9984d':'#f3c375';g.fillRect(x,dy-rise+3,5,2);
        if(!stage){g.fillStyle='#a83f26';g.fillRect(x,dy-rise+5,5,2);}
      }
      if(stage===2){
        beam(g,0,dy-43,w,5);
        for(let x=10;x<w-4;x+=15)beam(g,x,dy-40,4,41);
      }
    }
    for(const x of [0,w-4]){
      if(stage)beam(g,x,0,5,h);
    }
    if(stage){
      beam(g,0,1,w,5);
      for(let j=0;j<3;j++)beam(g,8+j%2*3,h-7-j*4,m-15,5);
      for(let j=0;j<24;j++){
        const x=w-34+j%6*4,y=h-8-Math.floor(j/6)*4;
        g.fillStyle=j%2?'#665444':'#857362';g.fillRect(x,y,4,4);
        g.fillStyle='#cfaf83';g.fillRect(x,y,3,1);
      }
      g.save();g.translate(w-22,h-5);g.rotate(.34);
      beam(g,0,-33,4,34);g.fillStyle='#2b2824';g.fillRect(-4,-36,13,7);
      g.fillStyle='#b3b7a8';g.fillRect(-3,-35,11,3);g.restore();
    }
    badge(g,id,m,h-1);g.restore();
  }
  function upgrade(g,id,level,l,top,w,h,time){
    if(level<2)return;
    const ink='#38251c',brass='#e0a34e',light='#ffdb88',roof=plans[id][2];
    const glass=id==='greenhouse',x=Math.round(l+w*(glass?.32:.53)),y=Math.round(top+h*.12);
    const px=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
    g.save();g.translate(x,y);
    // Água-furtada e bandeirola da segunda ala.
    px(ink,-13,0,27,16);px('#996039',-12,0,25,14);
    for(let i=-10;i<=9;i+=5)px('#be8450',i,0,4,14);
    px(ink,-9,1,19,12);px('#3d5863',-8,2,17,10);
    for(const a of [-7,-2,3]){
      px(glass?'#94dabd':'#ffd787',a,2,4,9);px('#ffecbc',a,3,3,3);
      px('#77472b',a,6,4,1);
    }
    for(let i=9;i>=0;i--){
      const r=Math.round(1.65*(10-i));
      px(ink,-r,-i,r*2+1,4);px(roof,1-r,-i,r*2-1,2);px(brass,-r,-i,2,2);
      if(i%3===0)px('#512c2066',2-r,-i,2*r-3,1);
    }
    px(brass,-13,14,27,2);px(ink,0,-26,2,19);px(light,0,-26,1,18);
    for(let i=0;i<15;i++){
      const y=-24+Math.round(1.3*Math.sin(time*3-i*.46)),d=Math.round(i*.22);
      px(ink,2+i,y+d,1,10-2*d);px(i<3?light:roof,2+i,y+1+d,1,8-2*d);
      if(i>4&&i<10)px(light,2+i,y+4,1,2);
    }
    if(level===3){
      g.translate(Math.round(w*.23),Math.round(h*(glass?.12:.19)));
      if(id==='wine'||id==='cheese'){
        px(ink,-5,-29,12,31);px('#975642',-4,-28,10,29);
        for(let i=-26;i<0;i+=4){px('#d08b5d',-4,i,10,1);px('#613d34',i%8===0?2:-2,i,1,4);}
        px(ink,-7,-31,16,5);px(brass,-6,-30,14,2);
        for(let i=0;i<4;i++){
          const a=(time*.29+i*.25)%1;
          px('#fceac96b',Math.round(5*Math.sin(a*5)+a*8),-32-Math.round(20*a),3+i,4);
        }
      }else{
        px(ink,-9,-17,19,18);px('#af834b',-8,-16,17,15);
        for(let i=-14;i<0;i+=4){px('#403829',-6,i,13,3);px(brass,-6,i,13,1);}
        for(let i=6;i>=0;i--){const r=12-i*2;px(ink,-r,-18-i,2*r+1,3);px(roof,-r+1,-18-i,Math.max(1,2*r-1),1);}
        px(light,-1,-26,3,3);
        if(glass){
          for(const side of [-1,1])for(let i=0;i<5;i++){
            const a=time*1.3+side*Math.PI+i*.05;
            px('#fff4d9',Math.round(Math.cos(a)*i*2),-9+Math.round(Math.sin(a)*i*2),2,2);
          }
        }
      }
    }
    g.restore();
  }
  const api={plans,icon,site,badge,upgrade};
  globalThis.ObrasRurais=api;
  if(typeof module!=='undefined')module.exports=api;
})();
