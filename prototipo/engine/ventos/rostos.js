'use strict';
// Cada linha do atlas usa o mesmo pivô da cabeça durante toda a passada.
const RostosDoVale=(()=>{
 const atlas=new Map();
 const tinta='#281b30',ouro='#ffce53',luz='#fff3c6';
 function tom(c,...delta){
  return '#'+delta.map((d,i)=>Math.max(0,Math.min(255,parseInt(c.slice(1+i*2,3+i*2),16)+d)).toString(16).padStart(2,'0')).join('');
 }
 function quadro(g,f,v,pisca){
  const {pele,penteado,acessorio,barba,expressao}=f;
  const claro=tom(pele,30,31,22),sombra=tom(pele,-52,-50,-31),rubor=tom(pele,8,-35,-14);
  const raspado=penteado==='raspado',capuz=acessorio==='capuz';
  const meio=raspado?pele:f.cabelo,base=tom(meio,-43,-28,-23),brilho=tom(meio,50,38,28);
  const pelo=tom(f.pelo,50,38,28);
  const perfil=v===2,costas=v>=3,x=[0,3,6,7,0][v];
  function r(a,b,w,h,c){g.fillStyle=c;g.fillRect(a,b,w,h)}
  function o(a,b,w,h,c){
   for(let i=-h;i<=h;i++){
    const d=Math.round(w*Math.sqrt(1-(i/(h+.3))**2));
    r(a-d,b+i,2*d+1,1,c);
   }
  }
  function bola(a,b,w,h,c){o(a,b,w,h,tinta);o(a,b,w-1,h-1,c)}
  const coque=[0,-4,-7,-5,0][v];
  if(penteado==='coque'){
   bola(coque,-12,6,5,base);o(coque-1,-14,4,2,meio);r(coque-3,-15,3,1,brilho);
   bola(coque,-10,7,2,'#d94734');r(coque-5,-11,5,1,ouro);
  }
  if(penteado==='ondas')for(let i=-9;i<=9;i+=6)bola(i,6,5,5,base);
  if(capuz){
   bola(0,-1,14,14,'#144048');o(-1,-3,12,11,'#23695e');o(-3,-6,9,7,'#36927a');
   r(-6,-12,6,1,'#78c896');r(-9,-11,4,1,'#78c896');
   if(v===4){r(-9,6,14,1,'#23695e');r(-6,7,12,1,'#23695e');return}
   if(v===3){
    o(10,0,3,8,'#144048');o(11,0,2,6,base);
   }else bola(x,-1,12,12,'#64c091');
  }
  if(!capuz||!costas){
   bola(0,0,12,12,base);
   o(-1,-3,10,8,meio);o(-2,-6,8,4,brilho);
   if(penteado==='topete'){o(2,-9,6,4,meio);o(3,-10,5,2,brilho);r(5,-13,3,2,brilho)}
  }
  if(costas){
   if(!capuz&&!raspado){
    for(const a of [-8,-4,0,4,8]){
     const b=6-Math.abs(a)/2;
     o(a,b,2,3,meio);r(a-1,b-4,1,5,meio);
    }
    if(penteado==='coque'){bola(coque,-10,6,5,base);o(coque-1,-11,4,2,meio);r(coque-3,-12,3,1,brilho)}
   }
   if(v===3){bola(10,3,2,3,pele);r(10,3,1,2,sombra)}
  }else{
   const w=perfil?7:f.formato==='fino'?9:f.formato==='largo'?11:10;
   bola(x,2,w,10,sombra);o(x,2,w-1,8,pele);o(x,1,w-1,7,claro);
   if(perfil){
    const n=f.nariz==='pequeno'?2:3;
    r(12,2,n+1,3,tinta);r(12,2,n,2,claro);
   }
   if(barba==='cheia'){
    bola(x,8,w-1,6,f.pelo);o(x,8,w-2,4,pelo);
    o(x,4,w-2,3,claro);r(x-2,12,3,1,pelo);
   }
   if(barba==='cavanhaque'){bola(x,10,4,4,f.pelo);r(x-2,10,2,3,pelo)}
   for(const s of (perfil?[-1]:[-1,1])){
    const a=x+s*w;
    if(a>11)continue;
    bola(a,3,2,3,pele);r(a,3,1,2,sombra);
    if(f.brincos){r(a,6,2,3,tinta);r(a,6,1,2,ouro)}
   }
   for(const a of (perfil?[x+2]:[x-4,x+4])){
    const espessa=f.sobrancelhas==='grossas',lado=a<x?-1:1;
    const altura=expressao==='surpresa'?-4:-3;
    const angulo=expressao==='triste'?-1:expressao==='seria'||f.sobrancelhas==='inclinadas'?1:0;
    const cor=espessa?brilho:tom(f.cabelo,-35,-24,-16);
    r(a-2,altura,2,espessa?2:1,cor);
    r(a,altura-lado*angulo,2,espessa?2:1,cor);
    r(a-2,4,4,2,rubor);
    if(f.sardas){r(a-1,4,1,1,sombra);r(a+1,5,1,1,sombra)}
    if(pisca){r(a-2,2,4,1,tinta);continue}
    const h=expressao==='surpresa'?5:f.olhos==='estreitos'?2:f.olhos==='grandes'?5:4;
    const b=4-h;
    r(a-2,b,4,1,tinta);r(a-1,b,h===5?4:3,h,tinta);
    r(a-1,b+1,1,1,'#fffbea');r(a,3,1,h>3?2:1,f.iris);
   }
   const boca=x+(perfil?4:v?1:0);
   if(!perfil){
    if(f.nariz==='largo')r(boca-1,4,3,1,sombra);
    else r(boca,f.nariz==='longo'?2:4,1,f.nariz==='longo'?3:1,sombra);
   }
   if(barba==='cheia'||barba==='bigode'){
    o(boca-2,6,2,1,pelo);if(!perfil)o(boca+2,6,2,1,pelo);
   }
   const y=barba==='cheia'||barba==='bigode'?8:7;
   const tipo=({alegre:'sorriso',seria:'reta',surpresa:'aberta',triste:'triste'})[expressao]||f.boca;
   const labio=tom(pele,-94,-89,-48);
   if(tipo==='aberta'){o(boca,y,1,1,tinta);r(boca,y+1,1,1,'#ff8578')}
   else{
    r(boca-1,y,3,1,labio);
    if(tipo!=='reta'){
     const canto=y+(tipo==='triste'?1:-1);
     r(boca+(perfil?-2:2),canto,1,1,labio);
     if(!perfil&&(f.sardas||expressao!=='natural'))r(boca-2,canto,1,1,labio);
    }
    if(expressao==='alegre')r(boca-1,y-1,3,1,luz);
   }
   if(!raspado){
   // Mechas sobre a testa, com espaço livre até a linha das sobrancelhas.
   for(let i=-10;i<=10;i++){
    const a=x+i;
    if(Math.abs(a)>11)continue;
    const b=Math.round(-5+Math.abs(i)*.18-Math.abs(i+3)*.12)+(Math.abs(i)>7?3:0);
    const h=b-Math.round(-10+Math.abs(a)*.39);
    if(h>0){r(a,b-h,1,h,meio);r(a,b,1,2,base)}
   }
   if(perfil || v===1){o(x-w-2,0,2,5,base);o(x-w-3,-2,1,4,meio)}
   }
   if(penteado==='trancas'){
    for(const a of perfil?[-4]:[x-9,x+9]){
     if(a>11)continue;
     for(let i=0;i<3;i++){bola(a+i%2,4+i*3,2,2,meio);r(a,3+i*3,1,1,brilho)}
     r(a-1,11,3,2,ouro);
    }
   }
   if(capuz){
    for(let i=-10;i<=10;i++){
     if(Math.abs(x+i)>13)continue;
     const b=-10+Math.round(i*i*.055);
     r(x+i,b,1,3,'#23695e');r(x+i,b+3,1,1,'#73c999');
    }
    o(x,-7,2,3,tinta);o(x,-7,1,2,ouro);r(x,-8,1,2,luz);
   }else if(!raspado){
    const a=x-4;
    o(a,-7,5,2,meio);o(a-2,-6,3,2,meio);
    r(a-3,-7,4,1,brilho);r(a,-8,3,1,brilho);
   }
   if(acessorio==='presilha'){const a=x-4;r(a-4,-5,4,1,ouro);r(a-3,-6,2,3,ouro);r(a-3,-6,1,1,luz)}
  }
  if(acessorio==='coroa'){
   r(-9,-11,19,4,tinta);r(-8,-11,17,3,ouro);
   for(const a of [-7,0,7]){r(a-1,-14,3,4,ouro);r(a,-14,1,2,luz)}
   r(-1,-11,3,3,'#b32642');r(-1,-11,1,1,luz);
  }
  if(acessorio==='oculos'){
   if(costas)r(-11,-6,22,2,'#542534');
   else if(perfil)r(-11,-6,14,2,'#542534');
   else r(x-5,-8,10,2,'#542534');
   for(const a of (costas?(v===3?[10]:[]):perfil?[5]:[x-5,x+5])){
    bola(a,-8,4,4,ouro);o(a,-8,2,2,'#205068');r(a-1,-8,3,2,'#41b7bd');r(a-1,-9,2,1,luz);
   }
  }
 }
 function obter(id,t,f=Personagens.criar('',id)){
  const chave=JSON.stringify(f);
  if(!atlas.has(chave)){
   if(atlas.size>=48)atlas.delete(atlas.keys().next().value);
   const imagem=document.createElement('canvas');
   imagem.width=8*40;imagem.height=80;
   const g=imagem.getContext('2d');
   atlas.set(chave,[0,1].map(p=>{
    const vistas={};
    ['down','downright','right','upright','up','upleft','left','downleft'].forEach((dir,i)=>{
     g.save();g.translate(i*40+20,p*40+20);
     if(i>4){g.translate(1,0);g.scale(-1,1)}
     quadro(g,f,Math.min(i,8-i),p);g.restore();
     vistas[dir]=[i*40,p*40,40,40,20,20];
    });
    return {cabeca:{socket:'cabeca',imagem,vistas,recorte:vistas.down}};
   }));
  }
  return atlas.get(chave)[f.piscar&&(t+id*.71)%f.piscar>f.piscar-.12?1:0];
 }
 return {obter};
})();
