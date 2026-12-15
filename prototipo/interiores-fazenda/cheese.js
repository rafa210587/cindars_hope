(()=>{
  'use strict';
  function ret(g,cor,x,y,w,h){g.fillStyle=cor;g.fillRect(x,y,w,h);}
  // Elipses em degraus inteiros para o rebordo da cuba e as rodas de queijo.
  function oval(g,cor,x,y,rx,ry){
    for(let dy=-ry;dy<=ry;dy++){
      const dx=Math.round(rx*Math.sqrt(1-(dy/(ry+.4))**2));
      ret(g,cor,x-dx,y+dy,dx*2+1,1);
    }
  }
  function queijo(g,x,y,r){
    oval(g,'#734a28',x,y,r,3);oval(g,'#ce9849',x,y-2,r,3);
    oval(g,'#edc477',x,y-4,r,3);
    ret(g,'#b88847',x-r+2,y-4,2,1);ret(g,'#f6df9e',x+1,y-6,3,1);
  }
  function cuba(g,x,y){
    oval(g,'#44382977',x+3,y-3,28,5);
    for(const k of [-18,11])ret(g,'#4d4738',x+k,y-9,6,9);
    oval(g,'#583a2a',x,y-11,24,8);
    ret(g,'#995b39',x-25,y-29,50,18);
    oval(g,'#a46a43',x,y-15,24,6);
    ret(g,'#c18a55',x-19,y-27,4,13);ret(g,'#bb7d4b',x-14,y-26,2,16);
    ret(g,'#835030',x+16,y-26,6,13);
    oval(g,'#6c432d',x,y-31,26,8);oval(g,'#e1a269',x,y-32,25,7);
    oval(g,'#a47651',x,y-32,22,5);oval(g,'#e7d8ae',x,y-31,21,4);
    ret(g,'#fff0c9',x-13,y-33,12,2);
    for(let i=0;i<12;i++)ret(g,i<6?'#66503b':'#93683e',x+4+i,y-33-i,3,3);
    for(const k of [-29,24]){
      ret(g,'#604331',x+k,y-29,6,7);ret(g,'#c48950',x+k+1,y-28,4,2);
    }
  }
  function prensa(g,x,y){
    oval(g,'#45372862',x+3,y-3,32,4);
    for(const dx of [-27,21])ret(g,'#60432c',x+dx,y-16,5,16);
    ret(g,'#60422e',x-32,y-23,63,9);ret(g,'#b69368',x-32,y-25,63,6);
    ret(g,'#dcc395',x-31,y-25,61,2);ret(g,'#805e41',x-29,y-15,55,3);
    for(const dx of [-25,-1])ret(g,'#735037',x+dx,y-46,4,22);
    ret(g,'#513d2e',x-27,y-49,33,6);ret(g,'#b18452',x-26,y-49,32,2);
    ret(g,'#635e51',x-13,y-56,3,21);ret(g,'#9a764d',x-21,y-56,19,3);
    for(let i=0;i<4;i++)ret(g,'#b1a58b',x-13,y-43+i*2,3,1);
    ret(g,'#524534',x-21,y-35,19,5);ret(g,'#ae9666',x-22,y-31,21,6);
    for(const dx of [-19,-14,-7,-4])ret(g,'#735b42',x+dx,y-30,1,4);
    ret(g,'#e7dfbf',x+10,y-29,13,6);ret(g,'#beb89b',x+19,y-28,6,9);
  }
  function cura(g,x,y){
    oval(g,'#49403060',x+2,y-3,36,5);
    ret(g,'#66513d',x-34,y-51,68,48);
    for(let i=0;i<8;i++)ret(g,'#735c45',x-31+i*8,y-49,5,45);
    for(const [i,sy] of [-34,-15].entries()){
      ret(g,'#513c2c',x-36,y+sy+3,72,5);ret(g,'#ad875a',x-36,y+sy+3,72,2);
      for(const col of [-20,0,20])queijo(g,x+col,y+sy,i===0?7:8);
    }
    for(const pos of [-36,31]){ret(g,'#5d412f',x+pos,y-54,5,54);ret(g,'#a08057',x+pos,y-53,2,49);}
    ret(g,'#91704a',x-37,y-55,74,4);
  }
  function latão(g,x,y){
    oval(g,'#403b31',x,y-4,10,4);
    ret(g,'#434b48',x-10,y-23,21,19);
    for(const [dx,w,cor] of [[-9,16,'#728080'],[-7,10,'#acb9ac'],[-6,3,'#e0e1ce'],[5,2,'#8f9e94']])
      ret(g,cor,x+dx,y-22,w,19);
    oval(g,'#98a598',x,y-23,10,4);
    ret(g,'#5b6964',x-6,y-31,13,9);ret(g,'#bdc7b7',x-5,y-30,8,7);
    oval(g,'#4e574d',x,y-31,7,3);oval(g,'#dddec8',x,y-32,6,2);
    for(const dx of [-14,9]){
      ret(g,'#34423e',x+dx,y-25,6,8);ret(g,'#b4beb6',x+dx+1,y-24,4,5);
    }
    for(const dy of [-19,-5])ret(g,'#4c6057',x-10,y+dy,21,2);
  }
  function reserva(g,x,y){
    g.save();g.translate(x,y);g.scale(.8,.8);
    latão(g,10,-11);latão(g,-11,0);
    g.restore();
  }
  function salga(g,x,y){
    ret(g,'#403328',x-30,y-27,61,26);
    for(let i=0;i<6;i++)ret(g,i%2?'#976b45':'#a67846',x-28+i*10,y-26,9,24);
    for(const dy of [-24,-7])ret(g,'#5e5742',x-30,y+dy,61,3);
    ret(g,'#614025',x-30,y-36,61,12);ret(g,'#bf985e',x-29,y-35,59,9);
    ret(g,'#52847a',x-26,y-34,52,7);
    for(const dx of [-16,0,16])queijo(g,x+dx,y-28,6);
    ret(g,'#d2d9bf',x+14,y-27,10,16);ret(g,'#46726c',x+14,y-16,10,2);
  }
  function pronto(g,x,y,s){
    if(!(s?.village?.process?.cheese?.ready<=s?.day))return;
    queijo(g,x-14,y-50,10);queijo(g,x+7,y-51,9);
  }
  function decorar(g,draw){
    // Rodapé de azulejos e canais de escoamento ao lado da cuba.
    for(let x=0;x<286;x+=13){
      ret(g,'#778e83',x,-11,12,10);ret(g,'#a8b9a5',x,-11,12,2);
    }
    draw(g,'window_wood',91,-13,24);
    ret(g,'#697068',25,76,43,5);
    for(let x=27;x<66;x+=5)ret(g,'#454e48',x,77,2,3);
  }
  const planta={id:'cheese',nome:'Queijaria',largura:286,profundidade:164,piso:'pedra',parede:'#73664f',
    objetos:[
      {x:45,y:55,h:46,w:58,base:[48,14],nome:'Cuba de leite',acao:'workshop',posto:'process',material:7,desenhar:cuba},
      {x:231,y:55,h:55,w:74,base:[69,14],nome:'Retirar da prateleira de cura',acao:'workshop',posto:'finish',detalhar:pronto,material:9,desenhar:cura},
      {x:45,y:132,h:38,base:[39,20],nome:'Latões de leite',desenhar:reserva},
      {x:140,y:46,h:39,base:[61,19],nome:'Salmoura e formas',desenhar:salga},
      {x:207,y:119,h:56,w:64,base:[60,16],nome:'Prensar e moldar queijo',acao:'workshop',posto:'process',material:8,desenhar:prensa}
    ],decorar};
  (globalThis.PlantasDaFazenda??={}).cheese=planta;
  if(typeof module!=='undefined')module.exports=planta;
})();
