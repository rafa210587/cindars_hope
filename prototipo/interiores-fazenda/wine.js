(()=>{
  'use strict';
  function bloco(g,cor,x,y,w,h){g.fillStyle=cor;g.fillRect(x,y,w,h);}
  function oval(g,cor,x,y,rx,ry){
    g.fillStyle=cor;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();
  }
  function lagar(g,x,y){
    oval(g,'#372b254a',x+2,y-2,36,6);
    bloco(g,'#513928',x-34,y-8,68,7);
    bloco(g,'#785434',x-28,y-26,56,20);
    for(let i=0;i<9;i++)bloco(g,i%2?'#a77a49':'#94653a',x-27+i*6,y-25,5,16);
    bloco(g,'#574d40',x-29,y-13,59,3);
    oval(g,'#af8655',x,y-26,29,6);oval(g,'#623646',x,y-26,25,4);
    for(const k of [-32,27]){
      bloco(g,'#583722',x+k,y-58,6,50);bloco(g,'#a57c4d',x+k+1,y-57,2,47);
    }
    bloco(g,'#765034',x-35,y-61,70,7);bloco(g,'#af8659',x-35,y-61,70,2);
    bloco(g,'#514337',x-3,y-66,6,38);
    for(let i=0;i<8;i++)bloco(g,'#af9b73',x-3,y-66+i*4,5,1);
    bloco(g,'#5b3b2a',x-17,y-66,34,3);
    oval(g,'#b08657',x,y-30,20,3);
  }
  function barricas(g,x,y){
    bloco(g,'#725036',x-50,y-8,100,6);
    for(const dx of [-32,0,32]){
      const cx=x+dx;
      bloco(g,'#583721',cx-12,y-6,5,6);bloco(g,'#583721',cx+7,y-6,5,6);
      oval(g,'#4f372b',cx,y-24,15,21);oval(g,'#956842',cx,y-25,14,19);
      oval(g,'#574b3d',cx,y-16,15,13);oval(g,'#b68658',cx,y-16,12,10);
      for(let i=-7;i<=7;i+=7)bloco(g,'#845b38',cx+i,y-22,1,13);
      bloco(g,'#66533b',cx-2,y-13,4,4);bloco(g,'#c49d64',cx,y-11,4,2);
    }
  }
  function estoque(g,x,y){
    for(const [dx,dy] of [[-16,-2],[12,-8]]){
      bloco(g,'#533d2c',x+dx-12,y+dy-14,25,14);
      for(let i=0;i<23;i+=4)bloco(g,'#886545',x+dx-11+i,y+dy-14,3,12);
      oval(g,'#503647',x+dx,y+dy-14,12,4);
      for(let i=0;i<17;i++)oval(g,i%3?'#714c74':'#8f6985',x+dx-8+i%5*4,y+dy-18+Math.floor(i/5)*2,2,2);
      bloco(g,'#ae8555',x+dx-13,y+dy-9,26,2);
    }
  }
  function garrafas(g,x,y){
    bloco(g,'#503a2b',x-30,y-42,60,40);
    for(const dy of [-24,-6]){
      for(let i=0;i<6;i++){
        const bx=x-24+9*i;
        bloco(g,'#788e67',bx+2,y+dy-14,2,4);bloco(g,'#46634e',bx,y+dy-10,6,9);
        bloco(g,'#ad9766',bx+1,y+dy-7,4,3);
      }
      bloco(g,'#a77c50',x-30,y+dy,60,3);
    }
  }
  function garrafao(g,x,y){
    bloco(g,'#352432',x-6,y-35,13,21);bloco(g,'#638665',x-4,y-33,9,14);
    bloco(g,'#c7945b',x-5,y-38,11,5);
    oval(g,'#342731',x,y-12,14,13);oval(g,'#436253',x,y-13,12,11);
    oval(g,'#628266',x-3,y-16,8,6);bloco(g,'#a0c998',x-8,y-18,4,5);
    bloco(g,'#342731',x-14,y-13,29,13);
    for(let i=0;i<7;i++)bloco(g,i%2?'#946340':'#bc8c50',x-13+i*4,y-12,3,11);
    for(let dy=-10;dy<0;dy+=6)bloco(g,'#735139',x-14,y+dy,29,2);
  }
  function coleta(g,x,y,s){
    const job=s?.village?.process?.wine;
    if(!job)return;
    if(job.ready>s.day){
      for(let i=0;i<5;i++)oval(g,'#eedca6',x-29+i%2*4,y-50-i*3,i%2+1,i%2+1);
    }else for(const dx of [-32,0,32]){
      bloco(g,'#182d29',x+dx-2,y-56,5,15);bloco(g,'#244f39',x+dx-4,y-49,9,11);
      bloco(g,'#c2ab76',x+dx-3,y-46,7,5);bloco(g,'#e0ba64',x+dx-2,y-56,5,2);
    }
  }
  const planta={id:'wine',nome:'Vinícola',largura:320,profundidade:178,piso:'pedra',parede:'#664932',
    objetos:[
      {x:59,y:80,w:70,h:66,base:[66,18],acao:'workshop',posto:'process',nome:'Prensar as uvas',material:10,desenhar:lagar},
      {x:232,y:49,w:100,h:46,base:[100,20],acao:'workshop',posto:'finish',detalhar:coleta,nome:'Recolher das barricas',material:11,desenhar:barricas},
      {x:47,y:137,w:55,h:27,base:[51,16],nome:'Caixotes de uvas',material:12,desenhar:estoque},
      {x:121,y:46,w:29,h:38,base:[28,14],nome:'Garrafão para decantação',desenhar:garrafao},
      {x:269,y:137,w:60,h:42,base:[60,12],nome:'Estante de garrafas',material:13,desenhar:garrafas}
    ],
    decorar(g,draw){
      draw(g,'window_wood',121,-2,23);
      for(const x of [16,160,302]){bloco(g,'#593d2e',x,-34,6,37);bloco(g,'#94734d',x+1,-34,2,36);}
      bloco(g,'#595748',26,92,67,4);
      for(let x=27;x<92;x+=6)bloco(g,'#34382e',x,93,3,2);
    }};
  (globalThis.PlantasDaFazenda??={}).wine=planta;
  if(typeof module!=='undefined')module.exports=planta;
})();
