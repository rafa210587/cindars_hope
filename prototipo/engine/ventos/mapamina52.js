'use strict';
// A vista acompanha os pés do herói e o mapa menor conserva o acesso ao andar inteiro.
(()=>{
 const L=550,A=290,t=19;
 const cores=[
   ['#6f6150','#947f64','#46382c','#5c4d39'],
   ['#505e50','#77826a','#2e3c33','#425043'],
   ['#455869','#798ea2','#2c3543','#39495a'],
   ['#6b4540','#a56950','#3e2a28','#57332d']
 ];
 const coluna=(q,i)=>i%q.w,linha=(q,i)=>Math.floor(i/q.w);
 function vista(q,cv){
   const ampla=cv?.dataset?.imersao==='sim';
   const escala=Math.min(144/q.w,96/q.h);
   if(ampla)return {x:cv.width/2-coluna(q,q.pos)*t,y:cv.height*.54-linha(q,q.pos)*t,esquerda:cv.width-9-q.w*escala,topo:cv.height-36-q.h*escala,escala,ampla,mini:cv.dataset.mini==='sim'};
   return {x:275-coluna(q,q.pos)*t,y:145-linha(q,q.pos)*t,
     esquerda:L-9-q.w*escala,topo:A-9-q.h*escala,escala};
 }
 function celula(q,x,y,cv){
   const L=cv?.width||550,A=cv?.height||290;
   if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||y<0||x>=L||y>=A)return -1;
   const v=vista(q,cv);
   const mini=(!v.ampla||v.mini)&&x>=v.esquerda&&y>=v.topo&&x<v.esquerda+q.w*v.escala&&y<v.topo+q.h*v.escala;
   if((!v.ampla||v.mini)&&!mini&&x>=v.esquerda-3&&y>=v.topo-3&&x<L-6&&y<A-6)return -1;
   const c=mini?Math.floor((x-v.esquerda)/v.escala):Math.floor((x-v.x)/t+.5);
   const l=mini?Math.floor((y-v.topo)/v.escala):Math.floor((y-v.y)/t+.5);
   return c>=0&&l>=0&&c<q.w&&l<q.h?l*q.w+c:-1;
 }
 function desenhar(g,q,n,p,tempo=0){
   const L=g.canvas?.width||550,A=g.canvas?.height||290;
   const v=vista(q,g.canvas),mine=q.original?.terrain?.mine||q.mine;
   const [chao,po,sombra,rocha]=cores[Math.floor((n-1)/5)%cores.length];
   const X=i=>v.x+coluna(q,i)*t,Y=i=>v.y+linha(q,i)*t;
   const visivel=i=>X(i)>-25&&Y(i)>-20&&X(i)<L+25&&Y(i)<A+40;
   function caixa(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
   function segmento(x,y,a,b,c,l){
     g.beginPath();g.strokeStyle=c;g.lineWidth=l;g.moveTo(x,y);g.lineTo(a,b);g.stroke();
   }
   g.save();
   try{
     g.imageSmoothingEnabled=false;caixa(0,0,L,A,'#17191b');
     const terreno=p?.profundezas50?.fundos53&&Fundos53.desenhar(g,p,q,n,v.x,v.y,t);
     if(!terreno){
     for(let i=0;i<q.piso.length;i++){
       if(!visivel(i))continue;
       const x=X(i)-9,y=Y(i)-9,k=(i*41+7*n)%97;
       if(q.piso[i]==='.'){
         caixa(x,y,t,t,chao);
         for(let j=0;j<8;j++)caixa(x+(k*7+j*13)%18,y+(k*13+j*7)%18,2,1,j%2?'#00000020':'#ffffff16');
         if(k%7===0)caixa(x+5,y+9,4,2,po);
         if(q.piso[i-q.w]==='#')caixa(x,y,t,3,'#19120f66');
         if(q.piso[i-1]==='#')caixa(x,y,2,t,'#19120f55');
         if(q.piso[i+q.w]==='#')caixa(x,y+t-3,t,3,sombra);
       }else if(q.piso[i+q.w]==='.'){
         caixa(x,y,t,t,'#2e2a25');
         for(let h=0;h<3;h++){
           const corte=4+(k+7*h)%10;
           caixa(x,y+1+6*h,corte,5,rocha);caixa(x+corte+1,y+1+6*h,t-corte-1,5,h%2?sombra:rocha);
           caixa(x+1,y+1+6*h,corte-2,1,'#ffffff20');
         }
       }else if(q.piso[i-q.w]==='.'||q.piso[i-1]==='.'||q.piso[i+1]==='.'){
         caixa(x,y,t,t,'#2a2c29');caixa(x+3,y+4,13,10,'#252623');
       }
     }
     const px=a=>v.x-t/2+a[0]*t/(mine.cell||16),py=a=>v.y-t/2+a[1]*t/(mine.cell||16);
     const ponto=a=>Array.isArray(a)&&Number.isFinite(a[0])&&Number.isFinite(a[1]);
     for(const lista of [mine?.rail,mine?.siding]){
       if(!Array.isArray(lista))continue;
       for(let j=1;j<lista.length;j++){
         const a=lista[j-1],b=lista[j];if(!ponto(a)||!ponto(b))continue;
         const x=px(a),y=py(a),u=px(b),w=py(b),d=Math.hypot(u-x,w-y);
         if(!d||d>5000)continue;
         const dx=(u-x)/d,dy=(w-y)/d;
         for(let l=0;l<d;l+=7)segmento(x+dx*l-5*dy,y+dy*l+5*dx,x+dx*l+5*dy,y+dy*l-5*dx,'#42352a',3);
         for(const m of [-3,3]){
           segmento(x+m*dy,y-m*dx,u+m*dy,w-m*dx,'#342923',2.5);
           segmento(x+m*dy,y-m*dx,u+m*dy,w-m*dx,'#c4b199',1);
         }
       }
     }
     if(Array.isArray(mine?.lamps))for(const a of mine.lamps){
       if(!ponto(a))continue;
       const x=px(a),y=py(a);
       const halo=g.createRadialGradient(x+9,y-12,2,x+9,y-12,64);
       halo.addColorStop(0,'#ffd1708a');halo.addColorStop(1,'#ffbd4200');
       caixa(x-55,y-76,128,128,halo);caixa(x-2,y-22,4,22,'#422c1e');caixa(x-3,y-23,16,4,'#825735');
       caixa(x+5,y-19,8,10,'#503820');caixa(x+7,y-16,4,6,'#ffe19b');
     }
     }
     for(const i of [q.entrada,q.saida]){
       if(!Number.isInteger(i)||!visivel(i))continue;
       const x=X(i),y=Y(i);
       const pagina=p?.profundezas50?.janela53?.[i===q.entrada?'subida':'descida'];
       const img=pagina&&Atlas50.pagina(p,pagina);
       if(img){g.drawImage(img,x-img.width*.3,y-img.height*.6,img.width*.6,img.height*.6);continue}
       caixa(x-11,y-14,22,17,sombra);caixa(x-8,y-12,16,11,'#181311');
       caixa(x-10,y-15,20,3,i===q.entrada?'#9d7951':'#e3b54c');
       for(let j=0;j<3;j++)caixa(x-6-j,y-6+j*3,12+2*j,2,'#ad9880');
     }
     for(const a of q.recursos)if(a.quantidade&&visivel(a.i)){
       const x=X(a.i),y=Y(a.i);
       caixa(x-7,y-5,14,8,sombra);
       for(const j of [-5,-1,3]){caixa(x+j,y-10+j%3,4,9,'#489897');caixa(x+j,y-10+j%3,2,4,'#aaffef')}
     }
     for(const e of q.inimigos)if(e.hp>0&&!e.selado&&visivel(e.i)){
       const x=X(e.i),y=Y(e.i);
       caixa(x-6,y+2,12,3,'#16110566');
       if(p?.imagens50&&Imagens50.mundo(g,p,e.tipo,x,y+3,tempo+e.i/11,x<275?'right':'left'))continue;
       if(/bat|morcego/i.test(e.tipo)){
         for(const m of [-1,1]){
           segmento(x,y-4,x+8*m,y-12,'#311f38',6);
           segmento(x,y-4,x+8*m,y-12,'#9653a7',3);
           segmento(x+8*m,y-13,x+11*m,y-10,'#cc8fca',1);
         }
         caixa(x-3,y-8,6,8,'#46294d');caixa(x-2,y-6,4,1,'#ffac6b');
       }else{
         caixa(x-5,y-10,10,13,'#35242a');caixa(x-4,y-8,8,6,e.chefe?'#d63c36':'#946955');
         caixa(x-3,y-6,6,2,'#ffd099');
       }
       if(e.chefe)caixa(x-7,y-15,14,3,'#ffd85b');
     }
     const x=X(q.pos),y=Y(q.pos);
     caixa(x-7,y+1,14,4,'#21181277');
     if(p?.imagens50?.mundo?.player&&Imagens50.mundo(g,p,'player',x,y+4,tempo,'down',false,31)){
       segmento(x+6,y-4,x+14,y-12,'#cdd9df',2);
     }else if(p?.elenco?.player&&globalThis.VistaRotas){
       VistaRotas.pessoa(g,x,y+4,0,tempo,false,'downright',28,p.identidade?.cor,p.medidas?.player,p.elenco.player,{id:'player'});
       segmento(x+6,y-4,x+14,y-12,'#402d1f',4);segmento(x+6,y-4,x+14,y-12,'#cdd9df',2);
     }else{
     for(const i of [-5,1])caixa(x+i,y-5,4,9,'#362622');
     heroi();
     }
     if(v.ampla&&!v.mini)return;
     caixa(v.esquerda-3,v.topo-3,q.w*v.escala+6,q.h*v.escala+6,'#b18e57');
     minimapa();
     function heroi(){
       caixa(x-6,y-12,12,10,'#55301b');caixa(x-4,y-11,8,7,'#e4b45f');
       caixa(x-5,y-20,10,10,'#e9ad73');caixa(x-6,y-21,12,6,'#813c1e');caixa(x-3,y-22,7,3,'#bd6730');
       caixa(x-3,y-14,1,2,'#2c1c17');caixa(x+2,y-14,1,2,'#2c1c17');
       segmento(x+4,y-4,x+15,y-15,'#352423',4);segmento(x+6,y-6,x+15,y-15,'#d6e5e5',2);
     }
     function minimapa(){
       const esc=v.escala,mx=i=>v.esquerda+(coluna(q,i)+.5)*esc,my=i=>v.topo+(linha(q,i)+.5)*esc;
       caixa(v.esquerda,v.topo,q.w*esc,q.h*esc,'#131519');
       for(let j=0;j<q.h;j++)for(let k=0;k<q.w;k++){
         if(q.piso[j*q.w+k]!=='.')continue;
         let f=k+1;while(f<q.w&&q.piso[j*q.w+f]==='.')f++;
         caixa(v.esquerda+k*esc,v.topo+j*esc,(f-k)*esc,Math.ceil(esc),chao);k=f-1;
       }
       for(const e of q.inimigos)if(e.hp>0)caixa(mx(e.i)-1,my(e.i)-1,2,2,e.chefe?'#f22426':'#f09074');
       for(const r of q.recursos)if(r.quantidade)caixa(mx(r.i)-1,my(r.i)-1,3,3,'#5cfff1');
       for(const i of [q.entrada,q.saida])if(Number.isInteger(i))caixa(mx(i)-2,my(i)-2,4,4,'#eec753');
       caixa(mx(q.pos)-2,my(q.pos)-2,4,4,'#ffffff');
     }
   }finally{g.restore()}
 }
 const api={desenhar,celula};
 if(typeof module!=='undefined')module.exports=api;else globalThis.MapaMina52=api;
})();
