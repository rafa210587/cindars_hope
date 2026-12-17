'use strict';
// Origem local no pé do ator. Cada osso parte da ponta do pai e aponta para cima em ângulo zero.
(()=>{
 const paleta=['#281b30','#fff1c4','#e55142','#ffc448','#61c68b','#2a8899','#8558af','#ae6f43','#68d8ff','#ffe1af'];
 const estados={idle:'Repouso',walk:'Caminhar',acao:'Ação'};
 const eventos={'':'Sem evento',passo:'Passo',giro:'Giro',coleta:'Coleta',viagem:'Viagem',fim:'Fim',carta:'Carta'};
 const curvas={linear:'Linear',suave:'Suave',corte:'Corte'};
 const criar=()=>({sprites:[],rigs:{},paleta:[...paleta]});
 const camada=()=>({nome:'Pintura',alpha:100,pixels:{}});
 const folha=(id,w=16,h=16)=>({id,nome:'Sprite '+id,w,h,fps:6,quadros:[[camada()]]});
 const osso=(pai=-1,arte='')=>({nome:pai<0?'Raiz':'Osso',pai,x:0,y:0,angulo:0,min:-180,max:180,longo:16,arte,escala:1,dx:0,dy:0});
 const rig=arte=>({ossos:[osso(-1,arte)],escala:3,clipes:[],mistura:.15});
 const lista=(a,n,min=0)=>Array.isArray(a)&&a.length>=min&&a.length<=n;
 const objeto=v=>v&&typeof v==='object'&&!Array.isArray(v);
 const texto=v=>typeof v==='string'&&v.trim()&&v.length<=60&&!/[<>\x00-\x1f]/.test(v);
 const faixa=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
 const int=(n,a,b)=>Number.isInteger(n)&&faixa(n,a,b);
 const cor=v=>typeof v==='string'&&/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(v);
 const opcao=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
 const vistas={down:'Frente',downright:'Frente direita',right:'Direita',upright:'Costas direita',up:'Costas',upleft:'Costas esquerda',left:'Esquerda',downleft:'Frente esquerda'};
 const camadas={corpo:'Corpo',cabelo:'Cabelo',roupa:'Roupa',armadura:'Armadura',arma:'Arma',acessorio:'Acessório'};
 const comparacoes={igual:'=',maior:'>',menor:'<',diferente:'≠',minimo:'≥',maximo:'≤'};
 const modelos={humano:'Humanoide',fera:'Quadrúpede',alado:'Monstro alado'};
 const personalizado=e=>typeof e==='string'&&/^especial[1-9][0-9]?$/.test(e);
 const condicao=()=>({variavel:'',teste:'igual',valor:1,item:''});
 function condicaoValida(c){
   return objeto(c)&&opcao(comparacoes,c.teste)&&int(c.valor,-999999,999999)&&[c.variavel,c.item].every(x=>typeof x==='string'&&(!x||(/^[\w-]{1,70}$/.test(x)&&!(x in Object.prototype)&&x!=='prototype')));
 }
 function confere(c,s){
   if(!c)return true;
   if(c.item&&!['arma','armadura'].some(k=>s?.rpg50?.[k]&&k+s.rpg50[k]===c.item))return false;
   if(!c.variavel)return true;
   const a=s?.vars?.[c.variavel]??s?.[c.variavel],b=c.valor;
   return Number.isFinite(a)&&({igual:a===b,maior:a>b,menor:a<b,diferente:a!==b,minimo:a>=b,maximo:a<=b})[c.teste];
 }
 function selecionar(r,estado,dir,s){
   const aceita=c=>personalizado(c.estado)&&(!c.origem||c.origem===estado)&&(!c.direcao||c.direcao===dir)&&confere(c.condicao,s);
   return r.clipes.find(aceita)||r.clipes.find(c=>c.estado===estado)||r.clipes.find(c=>c.estado==='idle');
 }
 // Os volumes são independentes da textura. Os comprimentos permanecem em unidades locais.
 function anatomia(tipo){
   if(!opcao(modelos,tipo))throw Error('Anatomia desconhecida.');
   const r=rig(''),fera=tipo==='fera',alado=tipo==='alado';
   r.escala=2;r.ossos=[];r.anatomia=tipo;const marcha=[];
   function parte(nome,pai,x,y,longo,angulo,largura,cor,ordem){
     r.ossos.push({...osso(pai),nome,x,y,longo,angulo,min:-360,max:360,largura,cor,ordem});
     return r.ossos.length-1;
   }
   const tronco=parte('Tronco',-1,0,fera?-11:-15,fera?5:10,0,fera?19:11,alado?'#7967ab':'#bb573a',5);
   const pele=alado?'#af95df':fera?'#d48746':'#ffc589';
   const pescoco=parte('Pescoço',tronco,fera?8:0,0,2,0,5,pele,6);
   const cabeca=parte('Cabeça',pescoco,0,0,8,0,10,pele,8);
   parte('Coroa',cabeca,0,0,2,0,11,alado?'#60caac':'#503048',9);
   for(const lado of [-1,1]){
     const sufixo=lado===1?' D':' E',ordem=lado===1?10:0;
     if(!fera){
       const braco=parte('Braço'+sufixo,tronco,lado*6,1,6,180-lado*12,4,'#ffa940',ordem);
       const pulso=parte('Antebraço'+sufixo,braco,0,0,5,lado*14,3,'#643840',ordem+1);
       parte('Mão'+sufixo,pulso,0,0,2,0,3,pele,ordem+2);
       marcha.push([braco,22*lado]);
     }
     for(const frente of (fera?[-1,1]:[1])){
       const nome=(fera?(frente>0?' anterior':' posterior'):'')+sufixo,x=fera?frente*6+lado*1.5:lado*3;
       const coxa=parte('Coxa'+nome,tronco,x,r.ossos[tronco].longo,fera?5:7,180,4,'#385078',ordem+1);
       const canela=parte('Perna'+nome,coxa,0,0,fera?4:6,0,4,'#613948',ordem+2);
       parte('Pé'+nome,canela,0,0,2,0,5,'#382538',ordem+3);
       marcha.push([coxa,-lado*frente*21],[canela,10*lado*frente]);
     }
     if(alado){
       const asa=parte('Asa'+sufixo,tronco,lado*5,1,10,lado*50,6,'#496195',-2);
       parte('Ponta'+sufixo,asa,0,0,10,lado*49,5,'#4c8c9a',-1);marcha.push([asa,lado*20]);
     }
   }
   if(fera||alado){
     const cauda=parte('Cauda',tronco,fera?-9:0,r.ossos[tronco].longo,9,-85,4,pele,-2);
     parte('Tufo',cauda,0,0,5,40,5,'#503048',-1);marcha.push([cauda,22]);
   }
   const ciclo=(estado,segundos,poses)=>({estado,nome:estados[estado],segundos,curva:'suave',chaves:poses.map((fase,i)=>{
     const angulos=base(r);if(estado==='walk')for(const [j,n] of marcha)angulos[j]+=n*fase;
     else angulos[cabeca]=fase*4;
     return {angulos,peso:1,evento:estado==='walk'&&i%2===0?'passo':''};
   })});
   r.clipes=[ciclo('idle',2.8,[-1,1]),ciclo('walk',.72,[1,0,-1,0])];return r;
 }
 function adaptar(r,dir){
   const manual=r.ossos.some(o=>o.vistas?.[dir]);
   if(!r.anatomia&&!manual)return r;
   const perfil=dir==='right'||dir==='left',costas=dir.startsWith('up');
   const lateral=perfil?1:dir==='down'||dir==='up'?0:Math.SQRT1_2;
   const transversal=(costas?-1:1)*(perfil?.24:lateral?Math.SQRT1_2:1);
   const sinal=manual&&dir.includes('left')?-1:1;
   return {...r,ossos:r.ossos.map((o,i)=>{
     const v=o.vistas?.[dir];
     if(v)return {...o,x:v.x,y:v.y,arte:v.arte,ordem:v.ordem};
     if(!r.anatomia)return o;
     const fera=r.anatomia==='fera';
     if(!i&&o.largura)return {...o,largura:o.largura*(fera?.55+.45*lateral:1-.25*lateral)};
     if(o.pai!==0)return o;
     const axial=fera&&Math.abs(o.x)>3;
     const z=axial?Math.sign(o.x)*(Math.abs(o.x)>7.5?Math.abs(o.x):6):0;
     const x=fera?z*lateral+(o.x-z)*transversal:o.x*transversal;
     return {...o,x:x*sinal,ordem:fera&&o.y===0&&costas?-3:o.ordem};
   })};
 }
 const reflexao=(r,dir)=>dir.includes('left')&&!r.ossos.some(o=>o.vistas?.[dir])?-1:1;
 function volume(g,o,dir){
   const n=Math.max(1,o.longo),x=-o.largura/2;
   g.fillStyle='#291e38';g.fillRect(x,-n,o.largura,n+.5);
   g.fillStyle=o.cor;g.fillRect(x+.5,-n+.5,o.largura-1,n-.5);
   g.fillStyle='#ffffff33';g.fillRect(x+.5,-n+.5,.75,n-.5);
   g.fillStyle='#15072044';g.fillRect(-x-1.5,-n+.5,1,n-.5);
   if(o.nome==='Cabeça'&&o.largura>=7&&!dir.startsWith('up')){
     const lado=dir==='right'||dir==='left',d=dir==='down'?0:1;
     g.fillStyle='#271930';for(const e of (lado?[1]:[-1,1]))g.fillRect(2*e+d-.5,-n*.65,1,1.7);
     g.fillStyle='#933946';g.fillRect(d-1,-n*.25,2,.8);
   }
 }
 function validar(p){
   const a=p.artes30;if(a===undefined)return;
   function ok(cond,msg){if(!cond)throw Error('Arte · '+msg)}
   ok(objeto(a)&&lista(a.sprites,128)&&objeto(a.rigs)&&Object.keys(a.rigs).length<=300&&lista(a.paleta,10,10)&&a.paleta.every(c=>cor(c)&&c.length===7),'catálogo inválido.');
   const ids=new Set();
   for(const s of a.sprites){
     ok(s&&typeof s.id==='string'&&/^s\d{1,6}$/.test(s.id)&&!ids.has(s.id)&&texto(s.nome)&&int(s.w,1,96)&&int(s.h,1,96)&&faixa(s.fps,1,30)&&lista(s.quadros,32,1),'confira nome, tamanho (1–96) e quadros (1–32).');ids.add(s.id);
     for(const q of s.quadros){
       ok(lista(q,12,1),'até 12 camadas por quadro.');
       for(const l of q){
         ok(l&&texto(l.nome)&&faixa(l.alpha,0,100)&&objeto(l.pixels),'confira a camada e sua opacidade.');
         for(const [k,c] of Object.entries(l.pixels))ok(/^(0|[1-9]\d{0,3})$/.test(k)&&+k<s.w*s.h&&cor(c),'pixel fora da grade ou sem cor.');
       }
     }
   }
   for(const [id,r] of Object.entries(a.rigs)){
     ok(/^[a-zA-Z][a-zA-Z_0-9-]{0,69}$/.test(id)&&!(id in Object.prototype)&&id!=='prototype'&&r&&lista(r.ossos,64,1)&&faixa(r.escala,.1,8)&&faixa(r.mistura,0,2)&&lista(r.clipes,32),'confira escala, transição e quantidade de ossos.');
     r.ossos.forEach((o,i)=>ok(o&&texto(o.nome)&&int(o.pai,-1,i-1)&&[o.x,o.y,o.dx,o.dy].every(n=>faixa(n,-150,150))&&faixa(o.min,-360,360)&&faixa(o.max,o.min,360)&&faixa(o.angulo,o.min,o.max)&&faixa(o.longo,0,128)&&faixa(o.escala,.1,8)&&(o.arte===''||ids.has(o.arte)),'pai, sprite ou limites inválidos no osso '+(i+1)+'.'));
     if(r.anatomia!==undefined)ok(opcao(modelos,r.anatomia),'anatomia desconhecida.');
     for(const o of r.ossos){
       if(o.largura!==undefined)ok(faixa(o.largura,1,64)&&cor(o.cor),'volume inválido.');
       if(o.ordem!==undefined)ok(int(o.ordem,-100,100),'ordem da camada inválida.');
       if(o.camada!==undefined)ok(opcao(camadas,o.camada),'camada inválida.');
       if(o.condicao!==undefined)ok(condicaoValida(o.condicao),'condição de equipamento inválida.');
       if(o.vistas!==undefined)ok(objeto(o.vistas)&&Object.entries(o.vistas).every(([dir,v])=>opcao(vistas,dir)&&objeto(v)&&[v.x,v.y].every(n=>faixa(n,-150,150))&&int(v.ordem,-100,100)&&(v.arte===''||ids.has(v.arte))),'vista inválida.');
     }
     if(r.transicoes!==undefined){
       ok(objeto(r.transicoes)&&Object.entries(r.transicoes).every(([k,v])=>/^(idle|walk|acao)>(idle|walk|acao)$/.test(k)&&faixa(v,0,2)),'transição inválida.');
     }
     const usados=new Set();
     for(const c of r.clipes){
       ok(c&&texto(c.nome)&&(opcao(estados,c.estado)||(personalizado(c.estado)&&condicaoValida(c.condicao)&&(!c.origem||opcao(estados,c.origem))&&(!c.direcao||opcao(vistas,c.direcao))&&faixa(c.mistura,0,2)))&&!usados.has(c.estado)&&opcao(curvas,c.curva)&&faixa(c.segundos,.1,30)&&lista(c.chaves,64,1),'use um clipe por estado, até 64 chaves e 0,1 a 30 s.');usados.add(c.estado);
       for(const k of c.chaves)ok(k&&opcao(eventos,k.evento)&&faixa(k.peso,.1,100)&&lista(k.angulos,r.ossos.length,r.ossos.length)&&k.angulos.every(n=>faixa(n,-360,360)),'chave de movimento inválida.');
     }
   }
   ok(JSON.stringify(a).length<=1200000,'reduza o conjunto para 1,2 MB.');
 }
 const limitar=(o,n)=>Math.min(o.max,Math.max(o.min,n));
 function calcular(r,angulos){
   const pontos=[];
   for(const [i,o] of r.ossos.entries()){
     const pai=pontos[o.pai]||{x:0,y:0,a:0},a=pai.a+limitar(o,angulos[i])*Math.PI/180;
     const x=pai.x+Math.cos(pai.a)*o.x-Math.sin(pai.a)*o.y;
     const y=pai.y+Math.sin(pai.a)*o.x+Math.cos(pai.a)*o.y;
     pontos.push({ox:x,oy:y,a,x:x+Math.sin(a)*o.longo,y:y-Math.cos(a)*o.longo});
   }
   return pontos;
 }
 // Cinemática inversa por rotações sucessivas, sempre limitada pelas juntas.
 function ik(r,angulos,i,x,y){
   const a=[...angulos];
   for(let n=0;n<10;n++)for(let j=i;j>=0;j=r.ossos[j].pai){
     const pts=calcular(r,a),fim=pts[i],{ox,oy}=pts[j];
     if(Math.hypot(fim.x-x,fim.y-y)<.05)return a;
     const d=Math.atan2(y-oy,x-ox)-Math.atan2(fim.y-oy,fim.x-ox);
     a[j]=limitar(r.ossos[j],a[j]+Math.atan2(Math.sin(d),Math.cos(d))*180/Math.PI);
   }
   return a;
 }
 const base=r=>r.ossos.map(o=>o.angulo);
 const misturar=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t);
 function amostra(r,c,t){
   if(!c)return {angulos:base(r),numero:0};
   const ks=c.chaves,total=ks.reduce((n,k)=>n+k.peso,0),ciclo=Math.floor(t/c.segundos);
   let pos=(t/c.segundos-ciclo)*total,i=0;
   while(i<ks.length-1&&pos>=ks[i].peso)pos-=ks[i++].peso;
   const f=pos/ks[i].peso;
   return {angulos:misturar(ks[i].angulos,ks[(i+1)%ks.length].angulos,c.curva==='corte'?0:c.curva==='suave'?f*f*(3-2*f):f),numero:ciclo*ks.length+i};
 }
 function pintar(g,s,t){
   const q=s.quadros[Math.floor(t*s.fps)%s.quadros.length];
   for(const l of q){
     if(!l.alpha)continue;
     g.save();g.globalAlpha*=l.alpha/100;
     for(const [n,c] of Object.entries(l.pixels)){g.fillStyle=c;g.fillRect(n%s.w,Math.floor(n/s.w),1,1)}
     g.restore();
   }
 }
 function sprite(g,p,nome,x,y,t=0,escala=1){
   const a=p.artes30?.sprites,s=a?.find(s=>s.id===nome)||a?.find(s=>s.nome===nome);
   if(!s)return false;
   g.save();g.translate(x,y);g.scale(escala,escala);g.translate(-s.w/2,-s.h);pintar(g,s,t);g.restore();return true;
 }
 function montar(g,p,r,angulos,t,guias=-1,dir='down',s){
   const pts=calcular(r,angulos);
   const ordem=Array.from(r.ossos.entries()).sort(([i,a],[j,b])=>(a.ordem??i)-(b.ordem??j));
   for(const [i,o] of ordem){
     if((!o.arte&&!o.largura)||(s&&!confere(o.condicao,s)))continue;
     const {a,ox,oy}=pts[i];g.save();g.translate(ox,oy);g.rotate(a);
     if(o.arte)sprite(g,p,o.arte,o.dx,o.dy,t,o.escala);else volume(g,o,dir);g.restore();
   }
   if(guias>=0)for(const [i,b] of pts.entries()){
     g.strokeStyle=i===guias?'#ffe351':'#70e9de';g.lineWidth=.45;g.beginPath();g.moveTo(b.ox,b.oy);g.lineTo(b.x,b.y);g.stroke();
     g.fillStyle=g.strokeStyle;g.fillRect(b.x-.65,b.y-.65,1.3,1.3);
   }
 }
 const ativos=new WeakMap();
 function desenhar(g,p,id,x,y,t=0,estado='idle',dir='down',emitir,s){
   const r=p.artes30?.rigs[id];
   if(!r)return false;
   const atual=adaptar(r,dir);if(!atual.ossos.some(o=>o.arte||o.largura))return false;
   const c=selecionar(r,estado,dir,s);
   let a=ativos.get(r);
   if(!a||a.c!==c||t<a.inicio||a.angulos?.length!==r.ossos.length){
     const mistura=c?.mistura??r.transicoes?.[(a?.c?.estado||'idle')+'>'+(c?.estado||'idle')]??r.mistura;
     a={c,inicio:t,anterior:a?.angulos?.length===r.ossos.length?a.angulos:null,numero:-1,mistura};ativos.set(r,a);
   }
   const {angulos,numero}=amostra(r,c,t-a.inicio);
   a.angulos=a.anterior&&t-a.inicio<a.mistura?misturar(a.anterior,angulos,(t-a.inicio)/a.mistura):angulos;
   if(c&&emitir)for(let i=Math.max(a.numero+1,numero-c.chaves.length+1);i<=numero;i++){
     const e=c.chaves[i%c.chaves.length].evento;if(e)emitir(e);
   }
   a.numero=numero;
   g.save();g.translate(x,y);g.scale(reflexao(r,dir)*r.escala,r.escala);montar(g,p,atual,a.angulos,t,-1,dir,s);g.restore();
   return true;
 }

 let direcao='down';
 let escolhido='',frame=0,layer=0,indiceCor=2,apagar=false,alvo='player',bone=0,clip=-1,key=0,rodar=false;
 function editar({p,raiz:F,el,btn,campo,mudar,render,aviso,aba}){
   const a=p.artes30||criar();
   const agir=(fn,refazer=true)=>mudar(()=>{p.artes30=a;fn();validar(p)},refazer);
   const botao=(id,t,fn,pai=F)=>{const b=btn(pai,t,fn);if(id)b.id=id;return b};
   const linha=()=>{const d=el(F,'div','');d.className='pares';return d};
   function selecao(id,nome,opts,valor,fn,pai=F){
     const s=el(el(pai,'label',nome),'select','');s.id=id;
     for(const [v,t] of Object.entries(opts))s.add(new Option(t,v));
     s.value=valor;s.onchange=()=>{fn(s.value);render()};return s;
   }
   function numero(t,n,fn,pai=F){
     const f=el(el(pai,'label',t),'input','');f.type='number';f.value=n;f.step='any';
     if(fn)f.onchange=()=>agir(()=>fn(f.valueAsNumber));return f;
   }
   function tela(id,w,h){const cv=el(F,'canvas','');cv.id=id;cv.width=w;cv.height=h;cv.style.cssText='background:#0b1d2a;touch-action:none;image-rendering:pixelated;border-radius:6px;cursor:crosshair';return cv}
   function xy(e,cv){const b=cv.getBoundingClientRect();return [(e.clientX-b.x)*cv.width/b.width,(e.clientY-b.y)*cv.height/b.height]}
   const atores={player:p.protagonista};
   for(const m of p.mapas)for(const o of m.objetos)atores[o.id]=o.nome+' · '+o.id;
   if(!opcao(atores,alvo))alvo='player';
   const sprites=Object.fromEntries(a.sprites.map(s=>[s.id,s.nome+' · '+s.id]));
   function trocar(v){alvo=v;bone=0;clip=-1;key=0;rodar=false}
   if(aba==='arte'){
     el(F,'h2','Ateliê de pixels');
     function novo(w,h,pixels={}){
       agir(()=>{
         let i=1;while(a.sprites.some(s=>s.id==='s'+i))i++;
         const s=folha('s'+i,w,h);s.quadros[0][0].pixels=pixels;
         a.sprites.push(s);escolhido=s.id;frame=layer=0;
       });
     }
     const d=linha(),w=numero('Largura · 1–96',16,null,d),h=numero('Altura · 1–96',16,null,d);w.id='largura30';h.id='altura30';
     botao('nova-arte','Criar sprite',()=>novo(+w.value,+h.value));
     const imp=el(F,'details','');el(imp,'summary','Importar e recortar imagem');
     const arq=el(imp,'input','');arq.type='file';arq.accept='image/png,image/jpeg,image/webp';arq.id='importar-arte';
     const rect=el(imp,'div','');rect.className='pares';
     const sx=numero('Recorte X',0,null,rect),sy=numero('Recorte Y',0,null,rect),sw=numero('Largura original',16,null,rect),sh=numero('Altura original',16,null,rect);
     el(imp,'p','O recorte será redimensionado às dimensões do novo sprite. PNG, JPEG ou WebP local até 8 MiB.');
     botao('recortar-arte','Recortar e criar',async()=>{
       let img;
       try{
         const f=arq.files[0];if(!f||f.size>8388608||!['image/png','image/jpeg','image/webp'].includes(f.type))throw Error('Selecione uma imagem local válida.');
         const [x,y,l,b,W,H]=[sx,sy,sw,sh,w,h].map(f=>f.valueAsNumber);
         if(!int(W,1,96)||!int(H,1,96)||![x,y,l,b].every(Number.isInteger)||x<0||y<0||l<1||b<1)throw Error('Confira as dimensões do recorte.');
         img=await createImageBitmap(f);
         if(!arq.isConnected)return;
         if(x+l>img.width||y+b>img.height)throw Error('Recorte fora da imagem '+img.width+' × '+img.height+'.');
         const cv=document.createElement('canvas');cv.width=W;cv.height=H;
         const g=cv.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(img,x,y,l,b,0,0,W,H);
         const bytes=g.getImageData(0,0,W,H).data,pixels={};
         for(let i=0;i<W*H;i++)if(bytes[i*4+3])pixels[i]='#'+Array.from(bytes.slice(i*4,i*4+4),n=>n.toString(16).padStart(2,'0')).join('');
         novo(W,H,pixels);
       }catch(e){aviso(e.message,true)}finally{img?.close()}
     },imp);
     const s=a.sprites.find(s=>s.id===escolhido)||a.sprites[0];if(!s)return;
     escolhido=s.id;frame=Math.min(frame,s.quadros.length-1);layer=Math.min(layer,s.quadros[frame].length-1);
     selecao('sprite30','Sprite',sprites,s.id,v=>{escolhido=v;frame=layer=0});
     const q=s.quadros[frame],l=q[layer];
     const cv=tela('grade-arte',s.w*10,s.h*10),g=cv.getContext('2d');
     let traco=null;
     function grade(){
       g.setTransform(10,0,0,10,0,0);
       for(let i=0;i<s.w*s.h;i++){const x=i%s.w,y=Math.floor(i/s.w);g.fillStyle=(x+y)%2?'#324758':'#213447';g.fillRect(x,y,1,1)}
       pintar(g,{...s,quadros:[q.map(v=>v===l&&traco?{...v,pixels:traco}:v)]},0);
     }
     grade();
     cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);traco={...l.pixels};cv.onpointermove(e)};
     cv.onpointermove=e=>{
       if(!traco)return;
       const [x,y]=xy(e,cv).map(n=>Math.floor(n/10));if(x<0||y<0||x>=s.w||y>=s.h)return;
       const i=x+y*s.w;if(apagar)delete traco[i];else traco[i]=a.paleta[indiceCor];grade();
     };
     cv.onpointercancel=()=>{traco=null;grade()};
     cv.onpointerup=()=>{if(traco)agir(()=>l.pixels=traco,false);traco=null;atualizar()};
     const cores=el(F,'div','');cores.style.display='flex';
     a.paleta.forEach((c,i)=>{
       const b=botao('',String(i),()=>{indiceCor=i;apagar=false;render()},cores);
       b.style.cssText='background:'+c+';color:white;text-shadow:0 1px 3px black;flex:1;padding:6px 0;border:2px solid '+(!apagar&&indiceCor===i?'#fff':'transparent');
     });
     const tinta=el(F,'input','');tinta.type='color';tinta.value=a.paleta[indiceCor];tinta.onchange=()=>agir(()=>{a.paleta[indiceCor]=tinta.value;apagar=false});
     botao('',apagar?'Usar pincel':'Borracha',()=>{apagar=!apagar;render()});
     botao('camada30','Nova camada',()=>agir(()=>{layer=q.length;q.push(camada())}));
     selecao('plano30','Camadas de baixo para cima',q.map((v,i)=>(i+1)+' · '+v.nome),layer,v=>layer=+v);
     const linhaC=linha();campo(linhaC,'Nome',l,'nome');numero('Opacidade · 0–100',l.alpha,n=>l.alpha=n,linhaC);
     if(q.length>1)botao('','Excluir camada',()=>agir(()=>q.splice(layer,1)));
     if(layer>0)botao('','Descer camada',()=>agir(()=>{q.splice(layer-1,0,q.splice(layer,1)[0]);layer--}));
     const art=el(F,'details','');el(art,'summary','Desenho por linhas');
     el(art,'p','Dígitos 0–9 usam a paleta. Ponto apaga e * conserva a cor original.');
     const mat=el(art,'textarea','');mat.id='mapa-arte';mat.wrap='off';mat.style.fontFamily='monospace';
     function atualizar(){mat.value=Array.from({length:s.h},(_,y)=>Array.from({length:s.w},(_,x)=>{
       const c=l.pixels[y*s.w+x];return c?a.paleta.includes(c)?a.paleta.indexOf(c):'*':'.';
     }).join('')).join('\n')}
     atualizar();
     botao('pintar-arte','Aplicar linhas',()=>agir(()=>{
       const rows=mat.value.trim().split(/\r?\n/);
       if(rows.length!==s.h||rows.some(r=>r.length!==s.w||/[^0-9.*]/.test(r)))throw Error('Use '+s.h+' linhas de '+s.w+' colunas.');
       [...rows.join('')].forEach((c,i)=>{if(c==='.')delete l.pixels[i];else if(c!=='*')l.pixels[i]=a.paleta[+c]});
     }),art);
     const material=el(F,'details','');el(material,'summary','Textura e exportação');
     el(material,'p','Repita um sprite como textura na camada ativa. Aplique em toda a área ou somente nos pixels pintados.');
     const origem=el(material,'select','');origem.id='textura30';
     for(const [id,nome] of Object.entries(sprites))origem.add(new Option(nome,id));
     function exportar(sequencia){
       const image=document.createElement('canvas');image.width=s.w*(sequencia?s.quadros.length:1);image.height=s.h;
       const ctx=image.getContext('2d');
       for(const [i,q] of (sequencia?s.quadros:[s.quadros[frame]]).entries()){
         ctx.setTransform(1,0,0,1,i*s.w,0);pintar(ctx,{...s,quadros:[q]},0);
       }
       const link=document.createElement('a');link.download=s.id+(sequencia?'-folha':'-quadro')+'.png';link.href=image.toDataURL();link.click();
     }
     function estampar(mascara){
       const ref=a.sprites.find(v=>v.id===origem.value);
       const image=document.createElement('canvas');image.width=ref.w;image.height=ref.h;
       const ctx=image.getContext('2d');pintar(ctx,ref,0);
       const data=ctx.getImageData(0,0,ref.w,ref.h).data;
       agir(()=>{
         const pixels={};
         for(let i=0;i<s.w*s.h;i++){
           if(mascara&&!l.pixels[i])continue;
           const j=4*((i%s.w)%ref.w+(Math.floor(i/s.w)%ref.h)*ref.w);
           if(data[j+3])pixels[i]='#'+Array.from(data.slice(j,j+4),n=>n.toString(16).padStart(2,'0')).join('');
         }
         l.pixels=pixels;
       });
     }
     botao('preencher30','Preencher camada',()=>estampar(false),material);
     botao('mascara30','Aplicar na pintura',()=>estampar(true),material);
     botao('','Baixar quadro PNG',()=>exportar(false),material);
     botao('','Baixar folha PNG',()=>exportar(true),material);
     el(F,'h3','Sequência');
     s.quadros.forEach((_,i)=>botao('',String(i+1),()=>{frame=i;render()}).classList.toggle('ativo',i===frame));
     botao('quadro30','Duplicar quadro',()=>agir(()=>s.quadros.splice(++frame,0,structuredClone(q))));
     if(s.quadros.length>1)botao('','Remover quadro',()=>agir(()=>s.quadros.splice(frame,1)));
     const ln=linha();campo(ln,'Nome do sprite',s,'nome');campo(ln,'Quadros por segundo',s,'fps');
     const preview=tela('sequencia30',s.w,s.h);preview.style.width='120px';
     selecao('alvo-arte','Aplicar como corpo',atores,alvo,trocar);
     botao('vestir-arte',a.rigs[alvo]?'Substituir esqueleto por sprite':'Vincular sprite',()=>agir(()=>{a.rigs[alvo]=rig(s.id);trocar(alvo)}));
     if(a.rigs[alvo])botao('','Restaurar desenho do jogo',()=>agir(()=>delete a.rigs[alvo]));
     if(!Object.values(a.rigs).some(r=>r.ossos.some(o=>o.arte===s.id||Object.values(o.vistas||{}).some(v=>v.arte===s.id))))botao('','Excluir sprite',()=>agir(()=>a.sprites.splice(a.sprites.indexOf(s),1)));
     return t=>{const ctx=preview.getContext('2d');ctx.clearRect(0,0,s.w,s.h);pintar(ctx,s,t)};
   }

   el(F,'h2','Esqueleto livre');
   selecao('ator30','Personagem ou peça',atores,alvo,trocar);
   const r=a.rigs[alvo];
   if(!r){
     el(F,'p','Crie as peças no ateliê. Um esqueleto sem sprites conserva a aparência original no jogo.');
     botao('novo-rig','Criar raiz',()=>agir(()=>a.rigs[alvo]=rig('')));
   }
   function condicoes(pai,v){
     const vars={'':'Sempre',dia:'Dia',moedas:'Moedas',fibra:'Fibra',cristal:'Cristal'};
     for(const n of p.blocos30?.variaveis||[])vars[n.id]=n.nome;
     if(v.variavel&&!vars[v.variavel])vars[v.variavel]=v.variavel+' · ausente';
     campo(pai,'Testar variável',v,'variavel',vars);
     campo(pai,'Comparação',v,'teste',comparacoes);
     campo(pai,'Valor',v,'valor');
     const itens={'':'Qualquer equipamento'};
     (p.rpg50?.itens||[]).forEach((it,i)=>{if(['arma','armadura'].includes(it.tipo))itens[it.tipo+(i+1)]=it.nome});
     if(v.item&&!itens[v.item])itens[v.item]=v.item+' · ausente';
     campo(pai,'Exige item equipado',v,'item',itens);
   }
   const opcoes=el(F,'details','');el(opcoes,'summary','Anatomia e camadas');
   const tipos=selecao('anatomia50','Estrutura inicial',modelos,'humano',()=>{},opcoes);
   tipos.onchange=null;
   botao('montar50','Substituir estrutura e movimentos',()=>agir(()=>{a.rigs[alvo]=anatomia(tipos.value);trocar(alvo)}),opcoes);
   el(opcoes,'p','Personalize cada osso com um volume ou sprite. Um sprite tem prioridade sobre o volume. Substituir reinicia também os movimentos. Use Desfazer para recuperar a estrutura anterior.');
   if(!r)return;
   selecao('vista50','Direção da prévia',vistas,direcao,v=>direcao=v);

   if(!r.ossos[bone])bone=0;
   if(!r.clipes[clip])clip=-1;
   const o=r.ossos[bone],c=r.clipes[clip];if(!c?.chaves[key])key=0;
   const k=c?.chaves[key];
   const cv=tela('esqueleto30',384,290),g=cv.getContext('2d');
   let pose=null,esc=4,mostrar=true;
   const fixar=angles=>{if(k)k.angulos=angles;else r.ossos.forEach((v,i)=>v.angulo=angles[i])};
   cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);rodar=false;pose=k?.angulos||base(r);cv.onpointermove(e)};
   cv.onpointermove=e=>{
     if(!pose)return;
     const [x,y]=xy(e,cv);pose=ik(adaptar(r,direcao),pose,bone,(x-192)*reflexao(r,direcao)/esc,(y-234)/esc);
   };
   cv.onpointerup=()=>{if(pose)agir(()=>fixar(pose.map(x=>Math.round(x*100)/100).map((n,i)=>limitar(r.ossos[i],n))));pose=null};
   cv.onpointercancel=()=>pose=null;
   el(F,'p','Clique ou arraste até o destino da ponta selecionada. A cadeia acompanha por cinemática inversa. O ponto inferior representa os pés.');
   const zoom=el(F,'input','');zoom.type='range';zoom.min=.5;zoom.max=12;zoom.step=.5;zoom.value=esc;zoom.oninput=()=>esc=+zoom.value;
   botao('','Mostrar ou ocultar ossos',()=>mostrar=!mostrar);
   const movimentos={'-1':'Pose base'};r.clipes.forEach((v,i)=>movimentos[i]=v.nome);
   selecao('movimento30','Linha do tempo',movimentos,clip,v=>{clip=+v;key=0;rodar=false});
   const livres=Object.keys(estados).filter(e=>!r.clipes.some(c=>c.estado===e));
   const nova=()=>({peso:1,evento:'',angulos:base(r)});
   if(livres.length)botao('novo-movimento','Novo movimento',()=>agir(()=>{
     const estado=livres[0];clip=r.clipes.length;key=0;rodar=false;
     r.clipes.push({nome:estados[estado],estado,curva:'suave',segundos:1,chaves:[nova()]});
   }));
   if(r.clipes.length<32)botao('estado50','Novo estado condicional',()=>agir(()=>{
     let i=1;while(r.clipes.some(c=>c.estado==='especial'+i))i++;
     clip=r.clipes.length;key=0;rodar=false;
     r.clipes.push({nome:'Estado '+i,estado:'especial'+i,condicao:condicao(),origem:'idle',direcao:direcao,mistura:r.mistura,curva:c?.curva||'suave',segundos:c?.segundos||1,chaves:c?structuredClone(c.chaves):[nova()]});
   }));
   if(c){
     const play=botao('',rodar?'Pausar':'Reproduzir',()=>{rodar=!rodar;play.textContent=rodar?'Pausar':'Reproduzir'});
     const d=linha();
     campo(d,'Nome',c,'nome');
     if(personalizado(c.estado)){
       el(F,'p','O primeiro estado condicional compatível na linha do tempo tem prioridade. A prévia reproduz o movimento mesmo sem satisfazer a condição.');
       campo(d,'Durante',c,'origem',{'':'Qualquer movimento',...estados});
       campo(d,'Rumo',c,'direcao',{'':'Todos',...vistas});
       campo(d,'Mistura de entrada',c,'mistura').step=.05;
       condicoes(d,c.condicao);
       if(clip>0)botao('priorizar50','Dar prioridade',()=>agir(()=>{r.clipes.unshift(r.clipes.splice(clip,1)[0]);clip=0}));
     }else campo(d,'Estado',c,'estado',Object.fromEntries(Object.entries(estados).filter(([e])=>livres.includes(e)||e===c.estado)));
     campo(d,'Curva',c,'curva',curvas);
     campo(d,'Duração em s',c,'segundos').step=.05;
     el(F,'h3','Chaves');
     c.chaves.forEach((v,i)=>botao('',String(i+1),()=>{key=i;rodar=false;render()}).classList.toggle('ativo',i===key));
     botao('chave30','Duplicar chave',()=>agir(()=>{rodar=false;c.chaves.splice(++key,0,structuredClone(k))}));
     if(c.chaves.length>1)botao('','Excluir chave',()=>agir(()=>c.chaves.splice(key,1)));
     const linhaK=linha();
     campo(linhaK,'Peso de tempo',k,'peso').step=.1;
     campo(linhaK,'Evento sonoro',k,'evento',eventos);
     botao('','Excluir clipe',()=>agir(()=>{r.clipes.splice(clip,1);clip=-1;rodar=false}));
   }
   el(F,'h3','Encaixe e limites');
   const ossos=r.ossos.map((v,i)=>(i+1)+' · '+v.nome);
   selecao('osso30','Osso',ossos,bone,v=>bone=+v);
   botao('novo-osso','Criar filho',()=>agir(()=>{
     r.ossos.push(osso(bone));bone=r.ossos.length-1;
     for(const c of r.clipes)for(const k of c.chaves)k.angulos.push(0);
   }));
   if(r.ossos.length>1&&!r.ossos.some(v=>v.pai===bone))botao('','Excluir osso',()=>agir(()=>{
     r.ossos.splice(bone,1);
     for(const v of r.ossos)if(v.pai>bone)v.pai--;
     for(const c of r.clipes)for(const k of c.chaves)k.angulos.splice(bone,1);
     bone=0;
   }));
   campo(F,'Nome do encaixe',o,'nome');
   if(bone)selecao('pai30','Pai',{'-1':'Origem',...ossos.slice(0,bone)},o.pai,v=>agir(()=>o.pai=+v));
   const info=linha();
   numero(k?'Ângulo na chave':'Ângulo base',k?k.angulos[bone]:o.angulo,n=>{
     rodar=false;
     if(k)k.angulos[bone]=limitar(o,n);else o.angulo=n;
   },info).id='angulo30';
   for(const [ch,t] of Object.entries({longo:'Comprimento',min:'Mínimo °',max:'Máximo °',x:'Origem X',y:'Origem Y'}))campo(info,t,o,ch);
   campo(F,'Sprite preso ao osso',o,'arte',{'':'Sem sprite',...sprites});
   const pos=linha();campo(pos,'Ajuste X',o,'dx');campo(pos,'Ajuste Y',o,'dy');Object.assign(campo(pos,'Escala da peça',o,'escala'),{step:.1,id:'escala-peca30'});
   Object.assign(campo(pos,'Escala do corpo',r,'escala'),{step:.1,id:'escala-corpo30'});
   const d=el(F,'details','');d.open=!!o.camada;el(d,'summary','Roupa, volume e vista do osso');
   if(!o.largura)botao('volume50','Adicionar volume',()=>agir(()=>Object.assign(o,{largura:5,cor:'#dd8252'})),d);
   else{
     campo(d,'Largura do volume',o,'largura').step=.5;campo(d,'Cor do volume',o,'cor');
     botao('','Remover volume',()=>agir(()=>{delete o.largura;delete o.cor}),d);
   }
   if(o.ordem===undefined)botao('ordem50','Definir ordem da camada',()=>agir(()=>o.ordem=bone),d);
   else campo(d,'Ordem · menor ao fundo',o,'ordem');
   const vista=o.vistas?.[direcao];
   if(!vista)botao('personalizar50','Personalizar nesta direção',()=>agir(()=>{
     const atual=adaptar(r,direcao).ossos[bone];
     (o.vistas??={})[direcao]={arte:o.arte,x:atual.x*reflexao(r,direcao),y:atual.y,ordem:atual.ordem??bone};
   }),d);
   else{
     el(d,'p','A primeira vista personalizada no lado esquerdo desliga o espelho do corpo para essa direção.');
     campo(d,'Sprite · '+vistas[direcao],vista,'arte',{'':'Sem sprite',...sprites}).id='sprite50';
     campo(d,'Ordem da vista',vista,'ordem').id='ordem-vista50';
     campo(d,'Junta X',vista,'x').id='x-vista50';campo(d,'Junta Y',vista,'y').id='y-vista50';
     botao('','Restaurar vista',()=>agir(()=>delete o.vistas[direcao]),d);
   }
   el(d,'p','Anexe ao encaixe selecionado. A camada segue o movimento e pode depender de uma variável ou item equipado. A prévia mostra as camadas mesmo sem equipamento.');
   botao('equipar50','Nova camada no encaixe',()=>agir(()=>{
     const filho={...osso(bone),nome:'Acessório',longo:0,camada:'acessorio',ordem:64,condicao:condicao()};
     r.ossos.push(filho);bone=r.ossos.length-1;
     for(const v of r.clipes)for(const k of v.chaves)k.angulos.push(0);
   }),d);
   if(!o.condicao)botao('vinculo50','Vincular a regra de exibição',()=>agir(()=>{o.camada='corpo';o.condicao=condicao()}),d);
   else{
     campo(d,'Tipo de camada',o,'camada',camadas).id='camada50';
     condicoes(d,o.condicao);
   }
   campo(F,'Mistura entre estados em segundos',r,'mistura').step=.05;
   const trans=el(F,'details','');el(trans,'summary','Mapa de transições');
   el(trans,'p','O movimento do ator determina o estado de destino. Cada seta mostra o tempo de mistura em segundos. Use zero para corte imediato. Estados sem clipe usam repouso ou a pose base.');
   const tabela=el(trans,'div','');
   tabela.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:0 10px';
   for(const de of Object.keys(estados))for(const para of Object.keys(estados)){
     if(de===para)continue;
     const edge=de+'>'+para;
     numero(estados[de]+' → '+estados[para],r.transicoes?.[edge]??r.mistura,v=>(r.transicoes??={})[edge]=v,tabela).step=.05;
   }
   botao('','Restaurar mistura geral',()=>agir(()=>delete r.transicoes),trans);
   botao('','Remover esqueleto',()=>agir(()=>{delete a.rigs[alvo];trocar(alvo)}));
   return t=>{
     g.clearRect(0,0,384,290);g.fillStyle='#365269';g.fillRect(0,234,384,1);
     g.save();g.translate(192,234);g.scale(esc*reflexao(r,direcao),esc);
     montar(g,p,adaptar(r,direcao),pose||(rodar&&c?amostra(r,c,t).angulos:k?.angulos||base(r)),t,mostrar?bone:-1,direcao);g.restore();
   };
 }
 function encaixes(p,id,x,y,dir='down'){
   const r=p.artes30?.rigs[id];if(!r)return [];
   const sinal=reflexao(r,dir);
   return calcular(adaptar(r,dir),ativos.get(r)?.angulos||base(r)).map((pt,i)=>({nome:r.ossos[i].nome,x:x+sinal*r.escala*pt.x,y:y+r.escala*pt.y,angulo:sinal*pt.a}));
 }
 const api={anatomia,selecionar,adaptar,confere,encaixes,validar,editar,desenhar,sprite,criar,folha,rig,osso,calcular,ik,amostra};
 if(typeof module!=='undefined')module.exports=api;else globalThis.Artes30=api;
})();
