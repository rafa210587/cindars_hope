(() => {
  'use strict';
  const largura=254,profundidade=157;

  function poligono(g,cor,pontos){
    g.fillStyle=cor;g.beginPath();g.moveTo(...pontos[0]);
    for(const p of pontos.slice(1))g.lineTo(...p);
    g.closePath();g.fill();
  }
  function madeira(g,x,y,w,h){
    g.fillStyle='#463221';g.fillRect(x,y,w,h);
    g.fillStyle='#825532';g.fillRect(x+1,y+1,w-2,h-2);
    g.fillStyle='#b1834a';g.fillRect(x+1,y+1,w-2,1);
    g.fillStyle='#65432a';g.fillRect(x+3,y+h-3,Math.max(1,w-7),1);
  }
  function palha(g,x,y,n,seed){
    const cores=['#a98a46','#d8b765','#bf984d','#84703c'];
    for(let i=0;i<n;i++){
      const a=((i*37+seed*17)%29)-14,b=(i*13+seed)%9-4;
      g.fillStyle=cores[i%4];g.fillRect(x+a,y+b,3+i%3,1);
      if(i%3!==0)g.fillRect(x+a+2,y+b-1,2,1);
    }
  }
  function ninhos(g,x,y,s){
    g.save();g.translate(x,y);
    poligono(g,'#4b3b2a70',[[-50,-6],[48,-6],[54,-2],[46,1],[-48,1]]);
    madeira(g,-47,-35,94,32);
    const ovos=Object.entries(s?.village?.herd||{}).reduce((n,[id,a])=>/^animal_(chicken|duck)/.test(id)?n+(a.stock||0):n,0);
    for(const [i,cx] of [-30,0,30].entries()){
      g.fillStyle='#3c3022';g.fillRect(cx-13,-29,26,20);
      g.fillStyle='#514029';g.fillRect(cx-12,-26,24,14);
      g.fillStyle='#685533';g.fillRect(cx-12,-16,24,7);
      palha(g,cx,-11,20,i);
      for(let n=i;n<Math.min(ovos,6);n+=3){
        const px=cx+(n<3?-4:4);
        g.fillStyle='#ddd4b0';g.fillRect(px-3,-16,7,6);g.fillRect(px-2,-18,5,3);
        g.fillStyle='#fff9e0';g.fillRect(px-1,-17,3,5);
      }
      madeira(g,cx-14,-9,28,5);
    }
    poligono(g,'#b1854e',[[-50,-34],[-44,-41],[45,-41],[50,-34]]);
    madeira(g,-50,-35,100,4);
    madeira(g,-44,-5,4,5);madeira(g,40,-5,4,5);g.restore();
  }
  function poleiro(g,x,y){
    g.save();g.translate(x,y);
    poligono(g,'#42302360',[[-29,-6],[16,-7],[35,-2],[32,1],[-26,1]]);
    for(const lado of [-21,21]){
      poligono(g,'#543c29',[[lado-4,0],[lado+2,-32],[lado+6,-32],[lado+1,0]]);
      poligono(g,'#966b42',[[lado-4,0],[lado+2,-32],[lado+4,-32],[lado-1,0]]);
      poligono(g,'#775031',[[lado+6,-31],[lado+13,-6],[lado+10,-6],[lado+3,-31]]);
    }
    madeira(g,-23,-31,53,4);madeira(g,-26,-18,54,4);
    madeira(g,-28,-6,55,3);g.restore();
  }
  function comedouro(g,x,y){
    g.save();g.translate(x,y);
    poligono(g,'#42302370',[[-24,-4],[22,-5],[28,-1],[21,1],[-22,1]]);
    poligono(g,'#4c3827',[[-24,-14],[-19,-19],[24,-19],[20,-12]]);
    poligono(g,'#ba934f',[[-20,-14],[-17,-17],[18,-17],[16,-14]]);
    for(let i=0;i<12;i++){
      g.fillStyle=i%2?'#e2bc78':'#a07936';g.fillRect(-16+i*3,-16-(i%2),2,1);
    }
    madeira(g,-24,-13,44,7);
    poligono(g,'#7d5733',[[20,-13],[24,-18],[24,-10],[20,-6]]);
    madeira(g,-20,-6,4,6);madeira(g,13,-6,4,6);g.restore();
  }
  function bebedouro(g,x,y){
    madeira(g,x-18,y-9,36,7);
    for(const dx of [-14,9])madeira(g,x+dx,y-4,5,4);
    g.fillStyle='#303b3b';g.fillRect(x-14,y-14,28,6);
    g.fillStyle='#679b9b';g.fillRect(x-12,y-13,24,3);
    g.fillStyle='#b1ddd3';g.fillRect(x-10,y-12,6,1);
    for(const [w,dy,h,cor] of [[17,-28,15,'#394643'],[15,-26,12,'#8d9885'],[9,-26,11,'#c8c9a7'],[3,-25,9,'#fff1c6'],[13,-31,3,'#5d4030'],[11,-30,2,'#ae7040']]){
      g.fillStyle=cor;g.fillRect(x-Math.floor(w/2),y+dy,w,h);
    }
  }
  function cesto(g,x,y,s){
    madeira(g,x-16,y-14,32,14);
    for(let n=0;n<3;n++){
      g.fillStyle='#b58a4b';g.fillRect(x-14,y-12+n*4,28,2);
      g.fillStyle='#ecc780';g.fillRect(x-12+n*7,y-12+n*4,5,1);
    }
  }
  const planta={
    id:'coop',nome:'Galinheiro',largura,profundidade,piso:'madeira',parede:'#855d3c',
    repouso:{chicken:[182,66,-1]},
    objetos:[
      {sprite:'crate',x:60,y:122,h:20,w:50,base:[48,12],acao:'animals',posto:'feed',nome:'Abastecer o comedouro',material:2,desenhar:comedouro},
      {sprite:'crate',x:64,y:39,h:41,w:100,base:[94,12],acao:'animals',posto:'collect',nome:'Recolher ovos nos ninhos',interacao:[78,54],desenhar:ninhos},
      {sprite:'bench',x:201,y:52,h:32,w:61,base:[59,14],nome:'Poleiros',material:1,desenhar:poleiro},
      {sprite:'barrel_keyart_v4',x:27,y:113,h:28,w:24,base:[22,11],nome:'Reserva de ração'},
      {x:213,y:123,h:32,base:[36,12],nome:'Bebedouro de barro',desenhar:bebedouro},
      {x:38,y:77,h:28,base:[32,12],nome:'Cesto de ovos',desenhar:cesto}
    ],
    decorar(g){
      g.save();
      const cores=['#ba8239','#c99c4c','#946737','#e3bd6d'];
      for(const [x,y,w,h] of [[12,17,105,42],[162,19,76,58],[177,105,60,28]]){
        g.fillStyle='#6e442975';g.fillRect(x,y,w,h);
        for(let i=0;i<w*h/12;i++){
          const dx=x+(i*43% (w-7)),dy=y+((i*17+Math.floor(i/9))%(h-2));
          g.fillStyle=cores[i%4];g.fillRect(dx,dy,3+i%4,1);
          if(i%3===0)g.fillRect(dx+3,dy+1,3,1);
        }
      }
      madeira(g,66,-26,89,5);
      for(const x of [74,93,112,131,147]){
        g.fillStyle='#3a2b20';g.fillRect(x,-24,2,9);
        for(let i=0;i<9;i++){
          g.fillStyle=['#607540','#a39a55','#917335'][i%3];
          g.fillRect(x-4+i%4*2,-18+Math.floor(i/3)*3,3,5);
        }
      }
      for(const [i,[x,y]] of [[35,54],[66,57],[92,55],[180,62],[204,59],[217,62],[53,119],[62,125]].entries())palha(g,x,y,14,i);
      g.restore();
    }
  };
  (globalThis.PlantasDaFazenda??={}).coop=planta;
  if(typeof module!=='undefined')module.exports=planta;
})();
