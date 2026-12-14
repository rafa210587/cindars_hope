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
  function ninhos(g,x,y){
    g.save();g.translate(x,y);
    poligono(g,'#4b3b2a70',[[-50,-6],[48,-6],[54,-2],[46,1],[-48,1]]);
    madeira(g,-47,-35,94,32);
    for(const [i,cx] of [-30,0,30].entries()){
      g.fillStyle='#3c3022';g.fillRect(cx-13,-29,26,20);
      g.fillStyle='#514029';g.fillRect(cx-12,-26,24,14);
      g.fillStyle='#685533';g.fillRect(cx-12,-16,24,7);
      palha(g,cx,-11,20,i);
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
  const planta={
    id:'coop',nome:'Galinheiro',largura,profundidade,piso:'madeira',parede:'#855d3c',
    repouso:{chicken:[182,66,-1]},
    objetos:[
      {sprite:'crate',x:64,y:39,h:41,w:100,base:[94,12],acao:'animals',nome:'Cuidar dos ninhos',material:0,desenhar:ninhos},
      {sprite:'bench',x:201,y:52,h:32,w:61,base:[59,14],nome:'Poleiros',material:1,desenhar:poleiro},
      {sprite:'barrel_keyart_v4',x:27,y:113,h:28,w:24,base:[22,11],nome:'Reserva de ração'},
      {sprite:'crate',x:60,y:122,h:20,w:50,base:[48,12],acao:'animals',nome:'Abastecer o comedouro',material:2,desenhar:comedouro}
    ],
    decorar(g){
      g.save();
      for(const [i,[x,y]] of [[35,54],[66,57],[92,55],[180,62],[204,59],[217,62],[53,119],[62,125]].entries())palha(g,x,y,14,i);
      g.restore();
    }
  };
  (globalThis.PlantasDaFazenda??={}).coop=planta;
  if(typeof module!=='undefined')module.exports=planta;
})();
