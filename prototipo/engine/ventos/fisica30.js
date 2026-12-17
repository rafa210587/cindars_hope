'use strict';
(()=>{
 const limites={gravidade:[0,1000],velocidade:[30,500],elasticidade:[0,100],aceleracao:[-200,200],passo:[70,600]};
 const padrao=()=>({chao:"ilha",gravidade:280,velocidade:330,elasticidade:60,aceleracao:0,passo:145,alvo:'',elementos:[],piso:{},areas:{}});
 const pincel={limpar:'Apagar',bloqueio:'Colisor',area:'Área de interação',terra:'Canteiro',agua:'Água',pedra:'Laje',cerca:'Cerca',tabua:'Passarela',rio:'Rio',colina:'Escarpa',areia:'Areia',neve:'Neve',bosque:'Vegetação rasteira',lava:'Lava',trilha:'Trilha'};
 const terreno={rio:['#1d638a','#3987a5','#a9e8e2'],colina:['#473039','#6b5642','#8db45e'],areia:['#d59e5d','#ebc784','#ffe0a6'],neve:['#adcde0','#d7eef3','#f7ffff'],bosque:['#2c6448','#49855b','#a3cd65'],lava:['#581f36','#ce3f2d','#ffd455'],trilha:['#a7714b','#cd9653','#e8b870']};
 function bioma(g,v,i,t,frente){
   const [escuro,meio,luz]=terreno[v],alto=v==='colina',onda=v==='rio'||v==='lava';
   function topo(y,c){
     g.beginPath();if(frente)g.rect(-32,y-26,64,52);else{g.moveTo(-46,y);g.lineTo(0,y-24);g.lineTo(46,y);g.lineTo(0,y+24);g.closePath()}
     g.fillStyle=c;g.fill();
   }
   if(alto){
     for(let j=0;j<26;j++)topo(-j,j%8===0?escuro:meio);
     g.translate(0,-26);
   }
   topo(0,alto?luz:meio);g.clip();
   for(let j=0;j<38;j++){
     const x=((i*17+j*19.13+(onda?18*t:0))%110)-55,y=(i*7+j*j*2.43)%50-25;
     g.fillStyle=j%3===0?escuro:alto?meio:luz;
     g.fillRect(Math.floor(x),Math.floor(y),onda?12:3,2);
     if(v==='bosque')g.fillRect(Math.floor(x)+2,Math.floor(y)-3,1,3);
   }
 }
 const formas={plataforma:'Plataforma',meta:'Alvo',mola:'Impulso',parede:'Parede',risco:'Destruir projétil'};
 function validar(p){
  const d=p.fisica30;
  if(!d||typeof d!=='object'||Array.isArray(d))throw Error('Física inválida.');
  for(const [id,a] of Object.entries(d)){
   const m=p.mapas.find(x=>x.id===id);
   const chave=k=>/^\d+$/.test(k)&&Number(k)<m.w*m.h;
   const interativo=k=>m.objetos.some(o=>o.id===k&&o.tipo!=='arvore');
   if(!m||!a||!["ilha","vale"].includes(a.chao??"ilha")||Object.entries(limites).some(([k,[min,max]])=>!Number.isInteger(a[k])||a[k]<min||a[k]>max)||
     a.alvo!==''&&!interativo(a.alvo)||!Array.isArray(a.elementos)||a.elementos.length>100||
     a.elementos.some(b=>!b||!Object.hasOwn(formas,b.tipo)||![b.x,b.y,b.w,b.h].every(Number.isInteger)||b.x<0||b.y<0||b.w<4||b.h<4||b.x+b.w>480||b.y+b.h>240)||
     !a.piso||!a.areas||Object.entries(a.piso).some(([i,v])=>!chave(i)||!Object.hasOwn(pincel,v))||
     Object.entries(a.areas).some(([i,v])=>!chave(i)||!interativo(v)))throw Error('Confira a pintura, as áreas e a pista de física em '+id+'.');
  }
 }
 function ocupadas(p,m){
   return Object.entries(p.fisica30?.[m.id]?.piso||{}).filter(([,v])=>['agua','rio','lava','colina','cerca','bloqueio'].includes(v)).map(([i])=>+i);
 }
 function pintar(g,p,m,t,edicao){
   const a=p.fisica30?.[m.id];if(!a)return;
   const frente=Paisagem.frontal?.(m),caminhos=[];
   for(const [i,v] of Object.entries(a.piso)){
     const [x,y]=Paisagem.pos(m,+i);
     g.save();g.translate(x,y);
     g.beginPath();if(frente)g.rect(-32,-26,64,52);else{g.moveTo(-46,0);g.lineTo(0,-24);g.lineTo(46,0);g.lineTo(0,24);g.closePath()}
     if(v==='trilha')caminhos.push(+i);
     if(frente&&v==='terra'){
       g.fillStyle='#683e20';g.fillRect(-32,-26,64,52);
       for(let h=-24;h<26;h+=13){
         g.fillStyle='#885025';g.fillRect(-32,h,64,11);
         g.fillStyle='#ad7438';g.fillRect(-32,h+2,64,5);
         for(let n=0;n<24;n++){g.fillStyle=n%2?'#48221547':'#ffd58150';g.fillRect((+i*3+73+n*23+h)%61-32,h+(n*n%11),3,2)}
       }
     }else if(frente&&v==='cerca'){
       const postes=[-29,24];
       for(const h of [-22,-10]){
         g.fillStyle='#412b1d';g.fillRect(-32,h,64,8);
         g.fillStyle='#ac7540';g.fillRect(-32,h+2,64,4);
         g.fillStyle='#e8b26a';g.fillRect(-32,h+2,64,1);
       }
       for(const k of postes){g.fillStyle='#432819';g.fillRect(k-2,-29,10,34);g.fillStyle='#b47740';g.fillRect(k,-27,6,30);g.fillStyle='#ffce7f';g.fillRect(k,-27,6,3)}
     }else if(terreno[v])bioma(g,v,+i,t,frente);
     else if(v==='cerca'){
       g.fillStyle='#522e26';g.fillRect(-30,-19,60,5);
       for(let k=-30;k<=30;k+=20){g.fillRect(k-4,-28,8,31);g.fillStyle='#c68b4b';g.fillRect(k-3,-27,5,28);g.fillStyle='#522e26'}
     }else if(v!=='bloqueio'||edicao){
       g.clip();g.fillStyle=({terra:'#7c442e',agua:'#2b7b99',pedra:'#998d7d',tabua:'#754537'})[v]||'#de625bbb';g.fillRect(-47,-26,94,52);
       g.fillStyle=({terra:'#af6942',agua:'#72c7c4',pedra:'#c6baa4',tabua:'#c78b55'})[v]||'#ffe195';
       if(v==='agua'){
         for(let j=0;j<9;j++)g.fillRect(((i*53+j*27+t*9)%116)-64,j*5-20,14,2);
       }else{
         if(frente)g.scale(64/46,52/44);else g.transform(1,.52,-1,.52,0,0);
         for(let j=-23;j<23;j+=8)g.fillRect(j,-22,6,44);
         g.fillStyle='#35192650';for(let j=0;j<10;j++)g.fillRect((j*7)%43-21,(j*13)%41-21,2,2);
       }
     }
     g.restore();
   }
   for(const i of caminhos){
     g.save();g.translate(...Paisagem.pos(m,i));
     Paisagem.bordas(g,m,i,j=>a.piso[j]==='trilha'||m.piso[j]==='p');
     g.restore();
   }
 }
 // Passo fixo para verificar o lançamento ao reproduzir a partida.
 function lancar(a,angulo,fuerza){
   if(!Number.isInteger(angulo)||angulo<0||angulo>89||!Number.isInteger(fuerza)||fuerza<10||fuerza>100)throw Error('Lançamento inválido.');
   const v=fuerza*a.velocidade/100,r=angulo*Math.PI/180,dt=1/240,trajeto=[];
   let x=18,y=214,vx=Math.cos(r)*v,vy=-Math.sin(r)*v;
   for(let i=0;i<2400;i++){
     const ox=x,oy=y;
     vy+=a.gravidade*dt;vx+=a.aceleracao*dt;x+=vx*dt;y+=vy*dt;
     if(i%4===0)trajeto.push([x,y]);
     if(x<0||y>246||x>486||y< -500)break;
     for(const b of a.elementos){
       if(x<b.x-4||x>b.x+b.w+4||y<b.y-4||y>b.y+b.h+4)continue;
       if(b.tipo==='meta'||b.tipo==='risco')return {trajeto,acerto:b.tipo==='meta'};
       const f=b.tipo==='mola'?1.25:a.elasticidade/100;
       if(oy<=b.y-4||oy>=b.y+b.h+4){y=oy;vy*=-f;}
       else{x=ox;vx*=-f;}
     }
   }
   return {trajeto,acerto:false};
 }
 function pista(c,a,linha=[],fim=linha.length){
   const g=c.getContext('2d');g.fillStyle='#0b2030';g.fillRect(0,0,480,240);
   g.fillStyle='#294253';for(let i=0;i<480;i+=20)for(let j=0;j<240;j+=20)g.fillRect(i,j,2,2);
   for(const b of a.elementos){
     g.fillStyle={meta:'#ffcd58',risco:'#ef5d54',plataforma:'#83bdbd',mola:'#b785f0',parede:'#657da8'}[b.tipo];
     g.fillRect(b.x,b.y,b.w,b.h);g.fillStyle='#fff6';g.fillRect(b.x,b.y,b.w,2);
   }
   g.fillStyle='#fff3bf';g.fillRect(12,208,12,12);
   for(let j=0;j<fim&&j<linha.length;j+=3)g.fillRect(linha[j][0],linha[j][1],2,2);
   const ponto=linha[Math.min(fim,linha.length)-1];if(ponto){g.fillStyle='#ff824b';g.beginPath();g.arc(...ponto,5,0,Math.PI*2);g.fill()}
 }
 function desafio(a,ok,voltar){
   const d=document.createElement('dialog');d.id='pista30';
   d.style.cssText='background:#142c3a;color:#fff0cd;border:1px solid #779493;border-radius:14px;width:min(620px,96vw);height:auto;padding:20px';
   d.innerHTML='<strong>Acerte o alvo dourado</strong><canvas width="480" height="240" style="display:block;width:100%;margin:12px 0"></canvas><label>Ângulo <input type="range" min="0" max="89" value="30"></label><label> Potência <input type="range" min="10" max="100" value="100"></label><p></p><button id="lancar30">Lançar</button> <button>Voltar</button>';
   document.body.append(d);d.showModal();
   const c=d.querySelector('canvas'),[x,y]=d.querySelectorAll('input'),[b,sair]=d.querySelectorAll('button'),texto=d.querySelector('p');
   let frame;
   const linha=()=>lancar(a,+x.value,+y.value);
   x.oninput=y.oninput=()=>{texto.textContent=x.value+'° · '+y.value+'%';pista(c,a,linha().trajeto,15)};x.oninput();
   sair.onclick=()=>d.close();
   d.onclose=()=>{cancelAnimationFrame(frame);d.remove();voltar()};
   b.onclick=()=>{
     const l=linha();b.disabled=x.disabled=y.disabled=true;
     const inicio=performance.now();
     function passo(t){
       if(!d.open)return;
       const fim=Math.floor((t-inicio)*.09);
       pista(c,a,l.trajeto,fim);
       if(fim<l.trajeto.length)frame=requestAnimationFrame(passo);
       else if(l.acerto){d.onclose=null;d.close();d.remove();ok(+x.value,+y.value)}
       else{texto.textContent='Errou. Ajuste a trajetória.';b.disabled=x.disabled=y.disabled=false;}
     }
     frame=requestAnimationFrame(passo);
   }
 }
 function editar({raiz,p,el,btn,campo,mudar,mapa}){
   const m=mapa(),a=p.fisica30?.[m.id];
   el(raiz,'h2','Colisão e movimento');
   if(!a){btn(raiz,'Configurar mapa',()=>mudar(()=>{p.fisica30??={};p.fisica30[m.id]=padrao()})).id='ativar-fisica';return;}
   const lista=Object.fromEntries(m.objetos.filter(o=>o.tipo!=='arvore').map(o=>[o.id,o.nome]));
   const pinc=el(raiz,'select','');pinc.id='pincel30';
   for(const [k,n] of Object.entries(pincel))pinc.add(new Option(n,k));
   const obj=el(raiz,'select','');obj.id='zona30';for(const [k,n] of Object.entries(lista))obj.add(new Option('Interagir com '+n,k));
   el(raiz,'p','Pinte na grade. Água, rios, lava, escarpas, cercas e colisores bloqueiam o caminho. Em uma área colorida é possível interagir à distância.');
   const c=el(raiz,'canvas','');c.id='grade-fisica';c.width=m.w*16;c.height=m.h*16;c.style.touchAction='none';
   const g=c.getContext('2d');
   let r;
   function grade(){
     const d=r||a;
     for(let i=0;i<m.piso.length;i++){
       g.fillStyle=terreno[d.piso[i]]?.[1]||({agua:'#51b8ed',cerca:'#be8550',terra:'#915933',pedra:'#999',tabua:'#dbac74',bloqueio:'#aa443d'})[d.piso[i]]||({'.':'#406e56','~':'#102837','#':'#303941'})[m.piso[i]]||'#ae975a';
       const x=i%m.w*16,y=Math.floor(i/m.w)*16;g.fillRect(x,y,15,15);
       if(d.areas[i]){g.fillStyle='#a881fc';g.fillRect(x+3,y+3,9,9)}
       if(m.objetos.some(o=>o.i===i)){g.fillStyle='#fff6c3';g.fillRect(x+5,y+5,5,5)}
     }
   }
   function pintarCelula(i,d){
     if(pinc.value==='limpar'){delete d.areas[i];delete d.piso[i]}
     else if(pinc.value==='area'){if(obj.value)d.areas[i]=obj.value}
     else d.piso[i]=pinc.value;
   }
   c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);r=structuredClone(a);c.onpointermove(e)};
   c.onpointermove=e=>{if(!r)return;const b=c.getBoundingClientRect(),x=Math.floor((e.clientX-b.left)/b.width*m.w),y=Math.floor((e.clientY-b.top)/b.height*m.h);
     if(x>=0&&y>=0&&x<m.w&&y<m.h)pintarCelula(y*m.w+x,r);grade()};
   c.onpointerup=()=>{if(r)mudar(()=>Object.assign(a,r),false);r=null};c.onpointercancel=()=>{r=null;grade()};grade();
   const cel=el(el(raiz,'label','Células · coluna,linha separadas por espaço (início em 1)'),'input','');cel.id='celulas30';
   btn(raiz,'Pintar seleção',()=>{mudar(()=>{
     for(const par of cel.value.trim().split(/\s+/)){
       const [x,y]=par.split(',').map(Number);
       if(!Number.isInteger(x)||!Number.isInteger(y)||x<1||y<1||x>m.w||y>m.h)throw Error('Célula fora do mapa.');
       pintarCelula((y-1)*m.w+x-1,a);
     }
   },false);grade()}).id='aplicar-piso30';
   campo(raiz,'Paisagem',a,'chao',{ilha:'Ilha suspensa',vale:'Vale arborizado'});
   campo(raiz,'Tempo do passo em ms · 70–600',a,'passo');
   el(raiz,'h3','Pista de projéteis');
   campo(raiz,'Abrir ao interagir com',a,'alvo',{'':'Desativado',...lista});
   const pc=el(raiz,'canvas','');pc.id='pista-editor';pc.width=480;pc.height=240;pista(pc,a);
   const forma=el(raiz,'select','');for(const [k,n] of Object.entries(formas))forma.add(new Option(n,k));
   el(raiz,'p','Clique na pista para colocar um corpo. No jogo, acertar a meta dispara o evento de impacto.');
   pc.onclick=e=>{const b=pc.getBoundingClientRect();mudar(()=>a.elementos.push({tipo:forma.value,x:Math.max(0,Math.min(420,Math.floor((e.clientX-b.left)*480/b.width)-30)),y:Math.max(0,Math.min(224,Math.floor((e.clientY-b.top)*240/b.height)-8)),w:60,h:16}))};
   btn(raiz,'Adicionar alvo',()=>mudar(()=>a.elementos.push({tipo:'meta',x:295,y:185,w:35,h:44}))).id='meta-fisica';
   btn(raiz,'Testar pista',()=>desafio(a,()=>{},()=>{})).id='testar-fisica';
   for(const [k,n] of Object.entries({gravidade:'Gravidade',velocidade:'Velocidade',aceleracao:'Aceleração lateral',elasticidade:'Restituição %'}))campo(raiz,n,a,k);
   a.elementos.forEach((b,i)=>{
     const d=el(raiz,'details','');el(d,'summary',i+1+' · '+formas[b.tipo]);campo(d,'Corpo',b,'tipo',formas);
     for(const k of ['x','y','w','h'])campo(d,k.toUpperCase(),b,k);
     btn(d,'Excluir',()=>mudar(()=>a.elementos.splice(i,1)));
   });
   raiz.onchange=()=>pista(pc,a);
 }
 const api={editar,validar,padrao,ocupadas,pintar,desafio,lancar};
 if(typeof module!=='undefined')module.exports=api;else globalThis.Fisica30=api;
})();
