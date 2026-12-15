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
  function forragem(g,x,y,s){
    const cuidados=Object.entries(s?.village?.herd||{}).filter(([id,a])=>!/^animal_(chicken|duck|rabbit)/.test(id)&&a.fed===s.day).length;
    if(!cuidados)return;
    for(let i=0;i<50;i++){
      g.fillStyle=['#d49a40','#f4d672','#9f7633'][i%3];g.fillRect(x-22+(i*13%41),y-24+i%5,4,2);
    }
  }
  function agua(g,x,y){
    tábua(g,x-28,y-17,56,16);
    for(const dx of [-26,18])tábua(g,x+dx,y-17,7,18);
    poligono(g,'#503926',[[x-28,y-17],[x-23,y-27],[x+24,y-27],[x+28,y-17]]);
    poligono(g,'#618787',[[x-25,y-18],[x-21,y-25],[x+21,y-25],[x+25,y-18]]);
    g.fillStyle='#add3be';g.fillRect(x-21,y-23,28,1);g.fillRect(x+10,y-21,11,1);
    tábua(g,x+14,y-45,7,21);tábua(g,x+4,y-40,11,6);
    g.fillStyle='#6d7061';g.fillRect(x+3,y-40,4,9);
    g.fillStyle='#aed1bb';g.fillRect(x+4,y-31,2,10);
  }
  function tosquia(g,x,y){
    tábua(g,x-22,y-28,44,26);
    for(let i=0;i<5;i++)tábua(g,x-21+8*i,y-27,8,24);
    for(const dy of [-28,-9])tábua(g,x-23,y+dy,46,6);
    for(let i=0;i<9;i++){
      const cx=x-16+(i%5)*8+(i>4?3:0),cy=y-31-(i>4?6:0);
      g.fillStyle='#867964';g.fillRect(cx-5,cy-4,11,8);
      g.fillStyle='#d5c7a0';g.fillRect(cx-4,cy-5,8,8);
      g.fillStyle='#fff1cc';g.fillRect(cx-3,cy-5,6,3);
    }
    // Tesoura de tosquia fechada no suporte da caixa.
    g.fillStyle='#47362b';g.fillRect(x-16,y-21,32,10);
    for(const dy of [-19,-15]){
      g.fillStyle='#c98645';g.fillRect(x-13,y+dy,8,3);
      g.fillStyle='#4c3022';g.fillRect(x-11,y+dy+1,4,1);
    }
    g.fillStyle='#99a9a2';g.fillRect(x-5,y-18,15,4);
    g.fillStyle='#edede1';g.fillRect(x-3,y-18,12,1);g.fillRect(x+10,y-17,4,2);
    g.fillStyle='#e7b963';g.fillRect(x-4,y-17,2,2);
  }
  const objetos=[
    {x:70,y:74,h:27,base:[72,4],material:3,desenhar:grade},
    {x:128,y:68,h:76,base:[6,51],desenhar:divisoria},
    {x:233,y:68,h:76,base:[6,51],desenhar:divisoria},
    {x:295,y:74,h:27,base:[72,4],material:3,desenhar:grade},
    {x:44,y:180,h:47,base:[70,18],material:4,desenhar:pilha,nome:'Reserva de feno'},
    {x:70,y:114,h:26,base:[60,13],material:5,desenhar:cocho,nome:'Tratar do rebanho',acao:'animals',posto:'feed',detalhar:forragem},
    {x:311,y:155,h:39,base:[40,10],material:6,desenhar:manejo,nome:'Ordenhar vacas e cabras',acao:'animals',posto:'collect'},
    {x:285,y:111,h:45,base:[56,18],desenhar:agua,nome:'Bebedouro do estábulo'},
    {x:266,y:181,h:43,base:[46,15],desenhar:tosquia,nome:'Tosquiar ovelhas',acao:'animals',posto:'shear'},
    {sprite:'barrel_keyart_v4',x:331,y:185,h:26,base:[18,9],nome:'Água de reserva'}
  ];
  const planta={id:'barn',nome:'Celeiro',largura,profundidade,piso:'madeira',parede:'#795138',objetos,
    repouso:{cow:[62,48,1],goat:[164,46,1],sheep:[285,48,-1]},
    decorar(g,draw){
      const palha=['#cd994b','#ac7435','#e6b959','#956337'];
      for(const x of [72,180,298]){
        draw(g,'window_wood',x,-3,25);
        g.fillStyle='#52352095';g.fillRect(x-51,10,102,57);
        for(let i=0;i<420;i++){
          const dx=(i*37)%97,dy=(Math.floor(i/97)*19+i*31)%52;
          g.fillStyle=palha[i%4];
          g.fillRect(x-50+dx,12+dy,2+i%4,1);
          if(i%3===0)g.fillRect(x-48+dx,11+dy,2,1);
        }
      }
      // Garfos para feno, escova e arreios ficam nos ganchos da travessa.
      for(const x of [117,227]){
        tábua(g,x-19,-29,39,5);
        g.fillStyle='#432920';g.fillRect(x-11,-25,4,22);
        g.fillStyle='#d3a56b';g.fillRect(x-10,-25,2,21);
        g.fillStyle='#a1a292';g.fillRect(x-15,-20,12,2);
        for(const dx of [-15,-10,-5])g.fillRect(x+dx,-26,2,7);
        g.strokeStyle='#412920';g.lineWidth=4;g.beginPath();g.ellipse(x+9,-14,6,9,0,0,2*Math.PI);g.stroke();
        g.strokeStyle='#c58b48';g.lineWidth=2;g.stroke();
        g.fillStyle='#ffcc6d';g.fillRect(x+7,-24,4,4);
      }
      for(const x of [17,151,206,342]){
        tábua(g,x-2,-35,5,39);tábua(g,x-5,-33,11,4);
      }
    }
  };
  (globalThis.PlantasDaFazenda??={}).barn=planta;
  if(typeof module!=='undefined')module.exports=planta;
})();
