(()=>{
  'use strict';
  const largura=358,profundidade=203;
  function poligono(g,cor,vertices){
    g.fillStyle=cor;g.beginPath();g.moveTo(...vertices[0]);
    for(const v of vertices.slice(1))g.lineTo(...v);
    g.closePath();g.fill();
  }
  function tábua(g,x,y,w,h){
    g.fillStyle='#503a29';g.fillRect(x,y,w,h);
    g.fillStyle='#946b42';g.fillRect(x+1,y+1,w-2,h-2);
    g.fillStyle='#b48d59';g.fillRect(x+1,y+1,w-2,1);
    g.fillStyle='#68492f';g.fillRect(x+4,y+h-2,w-9,1);
  }
  function grade(g,x,y){
    tábua(g,x-36,y-22,72,6);tábua(g,x-36,y-12,72,6);
    for(const dx of [-35,31]){
      tábua(g,x+dx,y-27,6,27);
      g.fillStyle='#cab38e';g.fillRect(x+dx+2,y-20,2,2);
    }
  }
  function divisoria(g,x,y){
    for(const dy of [-18,-8]){
      poligono(g,'#65472f',[[x-2,y-53+dy],[x+3,y-52+dy],[x+3,y+dy],[x-2,y+dy]]);
      g.fillStyle='#ac8758';g.fillRect(x-2,y-51+dy,2,50);
    }
    for(const dy of [-50,-25,0])tábua(g,x-3,y+dy-21,6,21);
  }
  function fardo(g,x,y){
    poligono(g,'#7a622d',[[x-18,y-20],[x-9,y-27],[x+19,y-26],[x+20,y-6],[x+13,y],[x-18,y]]);
    poligono(g,'#d7b766',[[x-17,y-20],[x-9,y-26],[x+18,y-25],[x+12,y-19]]);
    g.fillStyle='#b39745';g.fillRect(x-16,y-18,28,16);
    for(let i=0;i<32;i++){
      g.fillStyle=['#d0b25c','#e1c77b','#8c763c'][i%3];
      g.fillRect(x-16+i*7%25,y-18+i*13%16,3+i%3,1);
    }
    for(const dx of [-10,6]){
      g.fillStyle='#6e633e';g.fillRect(x+dx,y-19,2,18);
      poligono(g,'#8a7850',[[x+dx,y-19],[x+dx+7,y-26],[x+dx+9,y-26],[x+dx+2,y-19]]);
    }
  }
  function pilha(g,x,y){fardo(g,x-16,y-2);fardo(g,x+13,y);fardo(g,x,y-18);}
  function cocho(g,x,y){
    const topo=y-18;
    poligono(g,'#543e2c',[[x-30,topo],[x-25,topo-8],[x+31,topo-8],[x+27,topo],[x+23,y-4],[x-24,y-4]]);
    poligono(g,'#85916c',[[x-24,topo-2],[x-21,topo-6],[x+24,topo-6],[x+22,topo-2]]);
    g.fillStyle='#acb99b';g.fillRect(x-13,topo-4,17,1);
    tábua(g,x-28,topo,54,10);tábua(g,x-21,y-8,5,8);tábua(g,x+16,y-8,5,8);
    for(const dx of [-22,17]){g.fillStyle='#504b40';g.fillRect(x+dx,topo,2,10);}
  }
  function manejo(g,x,y){
    tábua(g,x-20,y-18,40,7);
    tábua(g,x-18,y-12,4,12);tábua(g,x+13,y-12,4,12);
    poligono(g,'#85918a',[[x-12,y-32],[x-2,y-32],[x,y-20],[x-14,y-20]]);
    g.fillStyle='#c9d1bb';g.fillRect(x-12,y-32,10,2);g.fillRect(x-11,y-28,2,6);
    g.strokeStyle='#645343';g.lineWidth=2;g.beginPath();g.arc(x-7,y-31,5,Math.PI,Math.PI*2);g.stroke();
    g.fillStyle='#b28c62';g.fillRect(x+5,y-25,10,4);g.fillStyle='#6e6248';g.fillRect(x+6,y-22,8,2);
  }
  const objetos=[
    {x:70,y:74,h:27,base:[72,4],material:3,desenhar:grade},
    {x:128,y:68,h:76,base:[6,51],desenhar:divisoria},
    {x:233,y:68,h:76,base:[6,51],desenhar:divisoria},
    {x:295,y:74,h:27,base:[72,4],material:3,desenhar:grade},
    {x:44,y:180,h:47,base:[70,18],material:4,desenhar:pilha,nome:'Reserva de feno'},
    {x:70,y:114,h:26,base:[60,13],material:5,desenhar:cocho,nome:'Tratar do rebanho',acao:'animals'},
    {x:311,y:155,h:39,base:[40,10],material:6,desenhar:manejo,nome:'Ordenha e coleta',acao:'animals'},
    {sprite:'barrel_keyart_v4',x:331,y:185,h:26,base:[18,9],nome:'Água de reserva'}
  ];
  const planta={id:'barn',nome:'Celeiro',largura,profundidade,piso:'madeira',parede:'#795138',objetos,
    repouso:{cow:[70,48,1],goat:[274,34,1],sheep:[315,56,-1]},
    decorar(g,draw){
      for(const x of [72,298]){
        draw(g,'window_wood',x,-3,25);
        g.fillStyle='#806b42';g.fillRect(x-51,10,102,57);
        for(let i=0;i<260;i++){
          const dx=(i*37)%97,dy=(Math.floor(i/97)*19+i*31)%52;
          g.fillStyle=['#b29b59','#9b864b','#c1a668','#8c7648'][i%4];
          g.fillRect(x-50+dx,12+dy,2+i%4,1);
          if(i%3===0)g.fillRect(x-48+dx,11+dy,2,1);
        }
      }
      for(const x of [17,151,206,342]){
        tábua(g,x-2,-35,5,39);tábua(g,x-5,-33,11,4);
      }
    }
  };
  (globalThis.PlantasDaFazenda??={}).barn=planta;
  if(typeof module!=='undefined')module.exports=planta;
})();
