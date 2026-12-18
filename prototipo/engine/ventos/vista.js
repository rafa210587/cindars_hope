'use strict';
(()=>{
 const P=Paisagem;
 let projeto={},som,animacao;
 function aplicar(p,emitir){projeto=p;som=emitir;}
 function gesto(id){animacao={id,ate:performance.now()/1000+.65}}
 function personalizado(ctx,id,x,y,t,dir,s,mov){
   const nome=s?.visuais30?.[id];
   if(projeto.imagens50){
     const altura=projeto.mapas?.find(m=>m.id===s?.mapa)?.planta53?.altura;
     if(Imagens50.mundo(ctx,projeto,id,x,y,t,dir,mov,altura&&Math.round(altura*1.45)))return true;
   }
   if(!projeto.artes30)return false;
   if(nome&&Artes30.sprite(ctx,projeto,nome,x,y,t,3))return true;
   const acao=animacao?.ate>t&&(id===animacao.id||id==='player');
   return Artes30.desenhar(ctx,projeto,id,x,y,t,acao?'acao':mov?'walk':'idle',dir,som,s);
 }
 function pessoa(ctx,x,y,perfil,t,mov,dir='downright',altura=62,cor,medidas,visual,ator,previa){
   const f=visual||Personagens.criar('',perfil,cor);
   ctx.save();ctx.fillStyle='#172c3c48';ctx.beginPath();ctx.ellipse(x,y,altura*.235,altura*.068,0,0,Math.PI*2);ctx.fill();
   const op={x,y,altura,dir,medidas,texturas:RostosDoVale.obter(perfil,t,f),acao:mov?'walk':'idle',fase:(t/(mov?.58:3.4))%1,paleta:f,roupa:f.roupa,capa:f.capa,arma:false};
   const resultado=globalThis.Poses20?Poses20.desenhar(ctx,op,t,f,ator,previa):ManequimEngine.desenhar(ctx,op);
   ctx.restore();return resultado;
 }
 function medidas(m){
   let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
   for(let i=0;i<m.piso.length;i++){
     if(m.piso[i]==='~')continue;
     const [x,y]=P.pos(m,i);
     x0=Math.min(x0,x-48);x1=Math.max(x1,x+48);
     y0=Math.min(y0,y-26);y1=Math.max(y1,y+150);
   }
   for(const o of m.objetos){const [x,y]=P.pos(m,o.i);y0=Math.min(y0,y-alt(o)-20);x0=Math.min(x0,x-67);x1=Math.max(x1,x+67);}
   return {x0,x1,y0,y1};
 }
 const alt=o=>{
   if(projeto.atlas50&&Atlas50.altura(projeto,o.id))return Atlas50.altura(projeto,o.id);
   if(projeto.casas30?.[o.id])return Casas30.altura(projeto,o.id);
   const r=projeto.artes30?.rigs[o.id];
   const s=r&&projeto.artes30.sprites.find(x=>x.id===r.ossos[0].arte);
   return s?s.h*r.escala:o.tipo==='pessoa'?64:P.altura?.(o)||85;
 };
 function camera(m,w,h,zoom=1,foco,ui){
   if(m.frontal51&&m.planta53){
     const margem=projeto.moldura53&&foco&&h>400?116:0;
     const r=Planta53.camera(m,w,h-margem,foco,zoom/(ui?.zoom||1));
     if(margem)r.y+=62;return r;
   }
   const sy=ui?.projecao??1;h/=sy;
   const r=medidas(m),portrait=h>w;
   const livreH=h-(portrait?225:h>540?112:62);
   const base=foco&&ui?.seguir==="escala"?Math.min(w/1100,livreH/680,1.5):Math.min((w-12)/(r.x1-r.x0),livreH/(r.y1-r.y0),1.72);
   const k=Math.max(.1,base*zoom);
   let x=w/2-(r.x0+r.x1)*k/2,y=h/2-(r.y0+r.y1)*k/2+(portrait?-8:5);
   if(foco){
     if(k*(r.x1-r.x0)>w)x=Math.max(w-r.x1*k-10,Math.min(-r.x0*k+10,w/2-foco[0]*k));
     if(k*(r.y1-r.y0)>livreH)y=Math.max(h-r.y1*k-(portrait?110:15),Math.min(75-r.y0*k,h/2-foco[1]*k+35));
   }
   return {x:x+(ui?.offsetX||0),y:y*sy+(ui?.offsetY||0),k,sy};
 }
 function celula(m,cam,x,y){
   if(m.frontal51){
     const col=Math.round((x-cam.x)/cam.k/(m.planta53?.passo||64)),lin=Math.round((y-cam.y)/cam.k/(cam.sy||1)/(m.planta53?.passo||52));
     return col>=0&&col<m.w&&lin>=0&&lin<m.h?lin*m.w+col:-1;
   }
   const a=(x-cam.x)/cam.k/92,b=(y-cam.y)/cam.k/(cam.sy||1)/48;
   const col=Math.round(a+b),lin=Math.round(b-a);
   return col>=0&&col<m.w&&lin>=0&&lin<m.h?lin*m.w+col:-1;
 }
 function marcar(ctx,x,y,cor,m){
   if(m.planta53){const l=m.planta53.passo;ctx.fillStyle=cor+'77';ctx.fillRect(x-l/2,y-l/2,l,l);return}
   if(m.frontal51){ctx.fillStyle=cor+'55';ctx.fillRect(x-32,y-26,64,52);ctx.strokeStyle=cor;ctx.strokeRect(x-31,y-25,62,50);return}
   ctx.beginPath();ctx.moveTo(x,y-23);ctx.lineTo(x+44,y);ctx.lineTo(x,y+23);ctx.lineTo(x-44,y);ctx.closePath();
   ctx.fillStyle=cor+'55';ctx.fill();ctx.strokeStyle=cor;ctx.lineWidth=2;ctx.stroke();
 }
 function apontar(ctx,x,y,t,k){
   ctx.save();ctx.translate(x,y+3*Math.sin(t*3.3));ctx.scale(k,k);
   ctx.fillStyle='#133e4e';ctx.strokeStyle='#ffe094';ctx.lineWidth=2;ctx.beginPath();
   ctx.moveTo(-14,-14);ctx.lineTo(14,-14);ctx.lineTo(14,6);ctx.lineTo(0,17);ctx.lineTo(-14,6);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.fillStyle='#ffdc83';ctx.fillRect(-8,-7,16,12);ctx.strokeStyle='#143644';ctx.lineWidth=1.6;
   ctx.beginPath();ctx.moveTo(-8,-6);ctx.lineTo(0,0);ctx.lineTo(8,-6);ctx.stroke();ctx.restore();
 }
 function desenhar(ctx,m,cam,t,{s,heroi,alvo,foco,hover=-1,mov=false,dir,trilha=[],perfil=1,cor,medidas,elenco}={}){
   const {x,y,k,sy=1}=cam;
   ctx.save();ctx.translate(x,y);ctx.scale(k,k*sy);ctx.imageSmoothingEnabled=false;
   const local=m.frontal51&&m.planta53;
   const coberto=m.frontal51&&projeto.chao53&&Chao53.desenhar(ctx,projeto,m,t,Math.floor(((s?.dia||1)-1)/28)%4);
   if(local&&!coberto){
     const d=local.passo;ctx.fillStyle='#648848';ctx.fillRect(0,0,m.w*d,m.h*d);
     ctx.fillStyle='#364036';for(let i=0;i<m.piso.length;i++)if('#~'.includes(m.piso[i]))ctx.fillRect(i%m.w*d-d/2,Math.floor(i/m.w)*d-d/2,d,d);
   }else if(!coberto)P.solo(ctx,projeto?.mapas?.find(q=>q.id===m.id)||m,t,projeto?.fisica30?.[m.id]?.chao==='vale');
   if(!coberto&&projeto?.ambiente50)Ambiente50.fundo(ctx,projeto,m,s,t);
   if(!local&&projeto.fisica30)Fisica30.pintar(ctx,projeto,m,t,!s);
   if(hover>=0&&m.piso[hover]!=='~')marcar(ctx,...P.pos(m,hover),'#fff7bd',m);
   for(const i of trilha){const [a,b]=P.pos(m,i);ctx.fillStyle='#fff4b2';ctx.beginPath();ctx.arc(a,b,4,0,Math.PI*2);ctx.fill();}
   const fila=m.objetos.map(o=>({o,xy:P.pos(m,o.i)}));
   if(m.frontal51&&projeto.pecas53?.[m.id])for(const item of Pecas53.extras(projeto,m))fila.push({item,xy:[item.x,item.z??item.y]});
   if(!local?.camada&&projeto.atlas50)for(const extra of Atlas50.extras(projeto,m))fila.push({extra,xy:[extra.x,extra.y]});
   if(m.frontal51&&projeto.cultivo53?.mapa===m.id)fila.push({cultivo:true,xy:[0,-1]});
   if(heroi)fila.push({xy:heroi});
   fila.sort((a,b)=>a.xy[1]-b.xy[1]);
   const hits=[];
   for(const {o,extra,item,cultivo,xy:[a,b]} of fila){
     if(cultivo){Cultivo53.desenhar(ctx,projeto,m,s,t);continue}
     if(item){
       ctx.save();
       if(heroi&&b>heroi[1]&&b-heroi[1]<70&&Math.abs(a-heroi[0])<26)ctx.globalAlpha=.5;
       Pecas53.desenhar(ctx,projeto,item,t);ctx.restore();continue;
     }
     if(o&&local?.camada&&o.tipo!=='pessoa'){
       if(!s||o.id===foco)marcar(ctx,a,b,'#fff0aa',m);
       if(o.tipo!=='arvore')hits.push({o,x:x+a*k,y:y+b*k*sy,h:(projeto.casas30?.[o.id]?40:20)*k*sy,r:Math.max(12,13*k)});
       continue;
     }
     if(extra){
       ctx.save();if(heroi&&Math.abs(a-heroi[0])<42&&b>heroi[1]&&b-heroi[1]<108)ctx.globalAlpha=.42;
       extra.desenhar(ctx);ctx.restore();continue;
     }
     if(!o){if(!personalizado(ctx,'player',a,b,t,dir,s||(local?{mapa:m.id}:s),mov))pessoa(ctx,a,b,0,t,mov,dir,local?.altura||62,cor,medidas?.player,elenco?.player,{id:'player',evento:foco?'foco':undefined});continue;}
     const secou=s?.colhidos.includes(o.id);
     const h=local&&o.tipo==='pessoa'?local.altura:alt(o),perto=heroi&&b>heroi[1]&&b-heroi[1]<h+20&&Math.abs(a-heroi[0])<(o.tipo==='pessoa'?24:48);
     ctx.save();
     if(perto)ctx.globalAlpha=.47;
     if(o.id===foco)marcar(ctx,a,b,'#ffffc0',m);
     const feito=projeto.atlas50&&Atlas50.desenhar(ctx,projeto,o.id,a,b)|| (projeto.casas30?.[o.id]?Casas30.desenhar(ctx,projeto,o.id,a,b,t):personalizado(ctx,o.id,a,b,t,'downleft',s||(local?{mapa:m.id}:s),false));
     if(feito){/* A camada própria já foi desenhada. */}
     else if(o.tipo==='peca'&&!projeto.mundo20?.pecas[o.id]){
       ctx.fillStyle='#162f42';ctx.fillRect(a-5,b-30,10,32);ctx.fillRect(a-18,b-42,36,21);
       ctx.fillStyle='#edc473';ctx.fillRect(a-16,b-40,32,17);ctx.fillStyle='#683d31';ctx.fillRect(a-10,b-34,20,4);
     }
     else if(o.tipo==='pessoa')pessoa(ctx,a,b,perfil,t,false,'downleft',64,null,medidas?.[o.id],elenco?.[o.id],{id:o.id,evento:o.id===foco?'foco':heroi&&Math.hypot(a-heroi[0],b-heroi[1])<100?'perto':undefined});
     else{
       ctx.translate(a,b);
       if(secou)ctx.globalAlpha=.48;
       const vento=s?.ventos[o.id]??o.inicial;
       P.peca(ctx,m,{...o,vento},t,o.tipo==='moinho'?vento===o.meta:!secou);
     }
     ctx.restore();
     if(o.tipo!=='arvore'||projeto.blocos30?.fluxos.some(f=>f.objeto===o.id))hits.push({o,x:x+a*k,y:y+b*k*sy,h:h*k*sy,r:Math.max(19,Math.min(47,h*.49)*k)});
   }
   if(projeto?.ambiente50)Ambiente50.frente(ctx,projeto,m,s,t);
   ctx.restore();
   if(!local)P.atmosfera?.(ctx,m,t);
   const hi=hits.find(a=>a.o.id===alvo);
   if(hi)apontar(ctx,hi.x,hi.y-hi.h-17,t,Math.max(.78,Math.min(k,1.2)));
   return hits;
 }
 function hit(hits,x,y,alvo){
   const pontos=hits.filter(p=>Math.abs(x-p.x)<p.r&&y<p.y+10&&y>=p.y-p.h-(p.o.id===alvo?38:4));
   return pontos.sort((a,b)=>Math.abs(x-a.x)-Math.abs(x-b.x)||b.y-a.y)[0];
 }
 function direcao(a,b,m){
   const indice=Math.round(Math.atan2((b[1]-a[1])*(m?.frontal51?64/52:46/24),b[0]-a[0])*4/Math.PI);
   return ['right','downright','down','downleft','left','upleft','up','upright'][(8+indice)%8];
 }
 globalThis.VistaRotas={aplicar,gesto,desenhar,hit,camera,celula,direcao,pessoa};
})();
