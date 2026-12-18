'use strict';
// O lote exterior usa eixos (46,24),(-46,24) e a peça marca a porta.
// O interior é frontal elevado, com a soleira na borda inferior.
(()=>{
 const interiores=()=>typeof module==='undefined'?globalThis.Interiores53:require('./interiores53');
 const nomes={C:'Cama',F:'Fogão',B:'Baú',M:'Mesa',A:'Armário',V:'Vaso',S:'Cadeira',L:'Lareira'};
 const simbolos={G:'Girar móvel','.':'Piso','#':'Parede',...nomes};
 const telhados={duas:'Duas águas',plano:'Terraço',alto:'Íngreme'};
 const janelas={esquerda:'Esquerda',direita:'Direita',ambas:'Ambos os lados',nenhuma:'Sem janelas'};
 const criar=(compacta=false)=>({largura:compacta?1:3,profundidade:compacta?1:2,altura:74,porta:compacta?1:2,portao:'arco',janelas:'esquerda',telhado:'duas',parede:'#ab6a38',telha:'#c66a2d',estrutura:'#573322',piso:'#ab673c',salas:[Array(5).fill('......')]});
 const int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
 const checar=(ok,msg)=>{if(!ok)throw Error(msg)};
 const obj=v=>v&&typeof v==='object'&&!Array.isArray(v);
 const campoValido=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
 function entrada(linhas){return (linhas.length-1)*linhas[0].length+Math.floor(linhas[0].length/2)}
 function vizinhos(i,w,h){return [i>=w?i-w:-1,i%w?i-1:-1,i%w<w-1?i+1:-1,i+w<w*h?i+w:-1].filter(n=>n>=0)}
 function buscar(linhas,inicio,destino){
   const piso=linhas.join(''),w=linhas[0].length,h=linhas.length;
   if(piso[inicio]!=='.'||!int(destino,0,piso.length-1)||piso[destino]==='#')return null;
   const possiveis=piso[destino]==='.'?[destino]:vizinhos(destino,w,h);
   const fila=[inicio],prev=new Map([[inicio,null]]);
   for(let i=0;i<fila.length;i++){
     const n=fila[i];
     if(possiveis.includes(n)){
       const rota=[];for(let j=n;j!==inicio;j=prev.get(j))rota.push(j);
       return rota.reverse();
     }
     for(const v of vizinhos(n,w,h))if(!prev.has(v)&&piso[v]==='.'){prev.set(v,n);fila.push(v)}
   }
   return null;
 }
 function validarSala(linhas){
   checar(Array.isArray(linhas)&&int(linhas.length,3,16)&&int(linhas[0]?.length,3,20)&&linhas.every(l=>typeof l==='string'&&l.length===linhas[0].length&&/^[.#CFBMAVSL]+$/.test(l)),'Desenhe entre 3 e 16 linhas iguais com 3 a 20 colunas.');
   const inicio=entrada(linhas),piso=linhas.join('');
   checar(piso[inicio]==='.','Deixe a soleira livre no centro da última linha.');
   const livres=new Set([inicio]),acesso=new Set([inicio]);
   for(const celula of livres)for(const n of vizinhos(celula,linhas[0].length,linhas.length)){
     acesso.add(n);if(piso[n]==='.')livres.add(n);
   }
   for(let i=0;i<piso.length;i++)if(piso[i]!=='#')checar(acesso.has(i),'Acesso bloqueado na linha '+(1+Math.floor(i/linhas[0].length))+', coluna '+(1+i%linhas[0].length)+'.');
 }
 function validarPlanta(a){
   checar(obj(a)&&Object.keys(a).every(k=>Object.hasOwn(criar(),k)||k==='interior53'||k==='anexos'||k==='giros'||k==='acabamento')&&int(a.largura,1,7)&&int(a.profundidade,1,5)&&int(a.porta,1,a.largura)&&int(a.altura,58,110),'Confira a largura, a profundidade, a posição da porta e a altura.');
   checar(a.acabamento===undefined||campoValido(acabamentos,a.acabamento),'Acabamento inválido.');
   checar(campoValido(janelas,a.janelas)&&campoValido(telhados,a.telhado)&&['arco','reta','dupla'].includes(a.portao),'Confira janelas, porta e telhado.');
   for(const k of ['parede','telha','estrutura','piso'])checar(typeof a[k]==='string'&&/^#[0-9a-f]{6}$/i.test(a[k]),'Cor de construção inválida.');
   checar(Array.isArray(a.salas)&&int(a.salas.length,1,4),'Use entre um e quatro andares.');
   for(const linhas of a.salas)validarSala(linhas);
   if(a.interior53!==undefined){
     const d=a.interior53;interiores().validar(d);const texto=v=>typeof v==='string'&&v.length<=120&&!/[<>]/.test(v);
     const registro=(v,n)=>Array.isArray(v)&&v.length===n&&texto(v[0])&&v.slice(1).every(t=>Number.isFinite(t)&&Math.abs(t)<=1024);
     checar(obj(d)&&texto(d.provider)&&Array.isArray(d.size)&&d.size.length===2&&d.size.every(x=>Number.isFinite(x)&&x>0&&x<=1024),'Dimensões internas inválidas.');
     checar(Array.isArray(d.rooms)&&d.rooms.length<=100&&d.rooms.every(v=>registro(v,5)&&v[3]>0&&v[4]>0),'Confira a planta dos cômodos.');
     checar(Array.isArray(d.props)&&d.props.length<=320&&d.props.every(v=>registro(v,3))&&Array.isArray(d.celulas)&&d.celulas.length===d.props.length&&new Set(d.celulas).size===d.celulas.length&&d.celulas.every(i=>int(i,0,a.salas[0].join('').length-1)),'Confira a posição de cada móvel.');
   }
   if(a.anexos!==undefined){
     checar(Array.isArray(a.anexos)&&a.anexos.length<=20,'Use até 20 anexos.');
     for(const v of a.anexos)checar(obj(v)&&int(v.x,-32,32)&&int(v.y,-32,32)&&int(v.largura,1,7)&&int(v.profundidade,1,5)&&int(v.altura,58,110)&&campoValido(telhados,v.telhado)&&typeof v.telha==='string'&&/^#[0-9a-f]{6}$/i.test(v.telha),'Confira as medidas e a cobertura do anexo.');
   }
   if(a.giros!==undefined)checar(Array.isArray(a.giros)&&a.giros.length===a.salas.length&&a.giros.every((d,j)=>obj(d)&&Object.entries(d).every(([k,v])=>/^\d+$/.test(k)&&campoValido(nomes,a.salas[j].join('')[k])&&int(v,0,3))),'Confira o giro de cada móvel.');

 }
 function lote(a,m,i){
   checar(Number.isInteger(a.largura)&&a.largura>=1&&a.largura<=7&&Number.isInteger(a.profundidade)&&a.profundidade>=1&&a.profundidade<=5,'Dimensões inválidas.');
   const ret=[];
   for(let coluna=1;coluna<=a.largura;coluna++)for(let fundo=0;fundo<a.profundidade;fundo++){
     const x=i%m.w+coluna-a.porta,y=Math.floor(i/m.w)-fundo;
     checar(x>=0&&x<m.w&&y>=0&&y<m.h,'A construção ultrapassa a borda da ilha.');
     const k=x+y*m.w;
     checar(!'~#'.includes(m.piso[k]),'O lote precisa de terreno firme.');
     if(k!==i)ret.push(k);
   }
   if(a.anexos!==undefined){
     checar(Array.isArray(a.anexos)&&a.anexos.length<=20,'Anexos inválidos.');
     const corpo=new Set([i,...ret]);
     for(const v of a.anexos){
       const x=i%m.w+v.x,y=Math.floor(i/m.w)+v.y;
       checar(int(x,0,m.w-1)&&int(y,0,m.h-1),'Anexo fora do mapa.');
       const n=x+y*m.w;
       checar(!'~#'.includes(m.piso[n]),'O anexo precisa de terreno firme.');
       const bloco=[n,...lote({porta:1,largura:v.largura,profundidade:v.profundidade},m,n)];
       checar(bloco.every(j=>!corpo.has(j))&&bloco.some(j=>vizinhos(j,m.w,m.h).some(k=>corpo.has(k))),'Encoste o anexo na construção sem sobrepor os lotes.');
       for(const j of bloco){corpo.add(j);ret.push(j)}
     }
   }
   return ret;
 }
 function ocupadas(p,m){
   const bloqueio=new Set(m.objetos.map(o=>o.i)),extras=[],acessos=[];
   for(const o of m.objetos){
     const a=p.casas30?.[o.id];if(!a)continue;
     for(const i of (m.planta53?.camada?[]:lote(a,m,o.i))){
       checar(!bloqueio.has(i),'O lote de '+o.nome+' coincide com outra peça.');
       bloqueio.add(i);extras.push(i);
     }
     acessos.push(o.i+m.w);
   }
   for(const i of acessos)checar(i<m.w*m.h&&!bloqueio.has(i)&&!'~#'.includes(m.piso[i]),'Deixe o terreno livre diante da porta.');
   return extras;
 }
 function validar(p){
   if(p.casas30===undefined)return;
   checar(obj(p.casas30)&&Object.keys(p.casas30).length<=512,'Lista inválida de edifícios.');
   for(const [id,a] of Object.entries(p.casas30)){
     checar(/^[a-zA-Z][a-zA-Z0-9_-]{0,69}$/.test(id)&&!(id in Object.prototype)&&id!=='prototype'&&p.mapas.some(m=>m.objetos.some(o=>o.id===id&&o.tipo!=='pessoa'&&o.tipo!=='arvore')),'Selecione uma peça válida para o edifício.');
     validarPlanta(a);
   }
   for(const m of p.mapas){
     const extras=ocupadas(p,m);
     if(m.id===p.inicio?.mapa)checar(!extras.includes(p.inicio.i),'A construção cobre o início da campanha.');
   }
 }
 function tom(c,d){return '#'+[1,3,5].map(i=>Math.max(0,Math.min(255,parseInt(c.slice(i,i+2),16)+d)).toString(16).padStart(2,'0')).join('')}
 const cume=a=>a.telhado==='plano'?5:a.telhado==='alto'?54:34;
 function altura(p,id){const a=p?.casas30?.[id];if(a&&frontal(p,id))return a.altura*a.salas.length+52*(a.profundidade-1)+cume(a)+20;return a?a.altura*a.salas.length+cume(a)+24*(a.porta+a.profundidade-1)+8:0}
 const acabamentos={auto:'Pela cobertura',jardim:'Jardineiras',loja:'Toldos de feira',oficina:'Oficina de pedra',simples:'Madeira natural'};
 const estilo=a=>a.acabamento&&a.acabamento!=='auto'?a.acabamento:['jardim','loja','oficina'][parseInt(a.telha.slice(1),16)%3];
 const frontal=(p,id)=>p.mapas?.some(m=>m.frontal51===true&&m.objetos.some(o=>o.id===id));
 const fachadas=new WeakMap();
 // Soleira em (0, 0). O fundo ocupa as linhas anteriores ao lote.
 function frente(g,a,x,y){
   const chave=[a.largura,a.profundidade,a.altura,a.porta,a.salas.length,a.telhado,a.portao,a.janelas,a.parede,a.telha,a.estrutura,a.acabamento,a.ala].join('/');
   const X=32+64*(a.porta-1),H=a.altura*a.salas.length,D=H+52*(a.profundidade-1)+cume(a)+32,W=64*a.largura;
   let cache=fachadas.get(a);
   if(!cache||cache.chave!==chave){
     const cv=typeof OffscreenCanvas==='function'?new OffscreenCanvas(W+16,D+24):document.createElement('canvas');
     cv.width=W+16;cv.height=D+24;
     const ctx=cv.getContext('2d');ctx.translate(8,D);
     pintarFachada(ctx,a,X,H,W);
     cache={chave,cv};fachadas.set(a,cache);
   }
   g.save();g.imageSmoothingEnabled=false;g.drawImage(cache.cv,x-X-8,y-D);g.restore();return true;
 }
 function pintarFachada(g,a,X,H,W){
   const tipo=estilo(a),ferro=tipo==='oficina',loja=tipo==='loja',jardim=tipo==='jardim';
   const viga=a.estrutura,borda='#30211c',brilho='#ffdc88',telha=a.telha;
   const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
   function moldura(x,y,w,h,c){r(x-2,y-2,w+4,h+4,borda);r(x,y,w,h,c);r(x,y,w,2,tom(c,38));r(x,y+h-2,w,2,tom(c,-28))}
   const flor=(x,y)=>{
     r(x-4,y-3,9,6,'#305029');r(x-3,y-4,4,3,'#94b944');r(x+2,y+1,5,3,'#548236');
     r(x-1,y-2,4,5,'#c44449');r(x-2,y-2,5,3,'#fc9091');r(x,y-1,2,2,'#ffe498');
   };
   r(0,-9,W+5,16,'#2325176b');
   moldura(4,-H,W-8,H,ferro?'#7b6853':a.parede);
   for(let j=0;j<H;j+=9){
     if(ferro||j<17){
       for(let k=4-(j%2)*9;k<W-5;k+=18){
         const u=Math.max(k,4),l=Math.min(k+16,W-4)-u;
         if(l>1){r(u,-j-8,l,7,(k+j)%4?'#998168':'#be9e75');r(u,-j-8,l,1,'#d9b88d')}
       }
     }else{
       r(4,-j,W-8,1,tom(a.parede,-35));r(4,-j-1,W-8,1,tom(a.parede,29));
       for(let k=5;k<W-16;k+=19)r(k+(j%7),-j-4,7,1,tom(a.parede,-16));
     }
   }
   for(let k=0;k<=a.largura;k++){
     const u=Math.min(W-10,Math.max(4,k*64-3));moldura(u,-H,6,H,viga);r(u+1,-H,1,H,tom(viga,54));
   }
   for(let nivel=0;nivel<a.salas.length;nivel++){
     const b=-nivel*a.altura;
     r(3,b-a.altura,W-6,9,'#3519158c');
     for(let j=1;j<=a.largura;j++){
       const u=j*64-32;
       if(!nivel&&j===a.porta&&!a.ala)continue;
       if(a.janelas!=='ambas'&&a.janelas!==(j<a.porta?'esquerda':'direita')){
         for(let k=0;k<42;k+=2)r(u-22+k,b-18-k*.69,6,5,viga);
         continue;
       }
       moldura(u-17,b-48,34,31,viga);moldura(u-13,b-45,26,25,'#e49638');
       r(u-12,b-41,24,19,brilho);r(u-10,b-32,20,10,'#fff4a2');r(u-1,b-46,3,28,viga);r(u-15,b-35,30,3,viga);
       moldura(u-21,b-17,42,4,'#ac6933');
       if(loja)for(let k=-24;k<24;k+=8){
         r(u+k,b-53,8,14,borda);r(u+k,b-53,8,11,k%16?telha:'#fad998');
         r(u+k+1,b-42,6,2,k%16?tom(telha,-22):'#d5ab62');
       }
       if(jardim){moldura(u-17,b-14,34,8,'#88542e');for(let k=-15;k<=15;k+=6)flor(u+k,b-16+(k%4))}
     }
   }
   if(!a.ala){
     moldura(X-20,-51,40,52,viga);
     if(a.portao==='arco')for(let h=0;h<9;h++)r(X-18+h,-51-h,36-2*h,2,viga);
     moldura(X-15,-47,30,46,'#905328');
     for(let j=-14;j<14;j+=5){r(X+j,-44,1,42,'#533526');r(X+j+1,-44,1,42,'#be7840')}
     moldura(X-10,-44,20,12,brilho);r(X-1,-44,3,12,viga);
     if(a.portao==='dupla')r(X-2,-47,4,47,borda);
     r(X+7,-22,6,7,borda);r(X+8,-22,4,4,brilho);
     moldura(X-24,1,48,5,'#b8a076');
     moldura(X-28,-36,6,12,'#e69232');r(X-27,-35,4,7,'#fff38c');
   }
   const R=cume(a)+(a.profundidade-1)*52;
   moldura(-2,-H-R,W+4,R,viga);
   for(let h=0;h<R;h+=9){
     for(let k=0;k<W;k+=11){
       const u=Math.round((1-h/R)*Math.min(18,W/7)),l=Math.min(11,W-k);
       const c=tom(telha,Math.round(Math.sin(k*13+h*3)*19)+(k<W/2?18:-8));
       if(k+5<u||k>W-u)continue;
       r(k,-H-R+h,l,8,c);r(k+1,-H-R+h,Math.max(1,l-2),2,tom(c,49));
       r(k,-H-R+h+3,2,5,tom(c,-33));r(k+3,-H-R+h+7,Math.min(6,l),1,tom(c,21));
     }
   }
   moldura(-3,-H,W+6,5,viga);
   if(a.telhado!=='plano'){
     const topo=Math.min(R-2,38);
     for(let h=topo;h>=0;h--){
       const l=Math.round(h*26/topo);
       r(X-l-4,-H-topo+h,2*l+8,4,borda);
       r(X-l-2,-H-topo+h,2*l+4,2,tom(telha,37));
       if(l>3)r(X-l+2,-H-topo+h,2*l-4,1,h%7?viga:tom(viga,39));
     }
     if(topo>=24){moldura(X-6,-H-17,12,12,brilho);r(X-1,-H-17,2,12,viga);r(X-6,-H-12,12,2,viga)}
   }
   if(ferro){moldura(W-25,-H-R-15,13,29,'#7c705e');moldura(W-27,-H-R-16,17,5,'#ad9671')}
   if(jardim)for(let k=0;k<7;k++)flor(W-14-4*k,-H+20-k*6);
 }
 function desenhar(g,p,id,x,y,t,plano=frontal(p,id)){
   const a=p.casas30?.[id];if(!a)return false;
   if(a.anexos?.length){
     const volumes=[{...a,x:0,y:0,anexos:[]},...a.anexos.map(v=>({...a,...v,anexos:[],ala:true,porta:1,salas:[a.salas[0]]}))];
     volumes.sort((a,b)=>(a.x+a.y-a.porta)-(b.x+b.y-b.porta));
     for(const v of volumes)desenhar(g,{casas30:{[id]:v}},id,x+(plano?v.x*64:(v.x-v.y)*46),y+(plano?v.y*52:(v.x+v.y)*24),t,plano);
     return true;
   }
   if(plano)return frente(g,a,x,y);
   const H=a.altura*a.salas.length,R=cume(a),u=.55-a.porta,v=u+a.largura-.1,d=a.profundidade-.1,w=v-u;
   const P=(i,j,h)=>[Math.round(46*(i+j)),Math.round(24*(i-j)-h)];
   g.save();g.translate(x-20,y+10);g.lineJoin='round';
   const borda='#321f22',luz='#f9d493',s=a.estrutura;
   function pol(c,pts,linha=0){
     g.beginPath();pts.forEach((pt,i)=>g[i?'lineTo':'moveTo'](...pt));g.closePath();g.fillStyle=c;g.fill();
     if(linha){g.strokeStyle=borda;g.lineWidth=linha;g.stroke()}
   }
   function pano(i,j,h,w,r,c,l=0,lateral=false){
     const q=(f,b)=>P(i+(lateral?0:f),j+(lateral?f:0),h+b);
     pol(c,[q(0,0),q(w,0),q(w,r),q(0,r)],l);
   }
   pol('#321a2844',[P(u-.04,-.05,0),P(v+.12,-.05,0),P(v+.19,d,0),P(u,d,0)]);
   for(const lateral of [true,false]){
     const L=lateral?d:w,tinta=lateral?tom(a.parede,-29):a.parede;
     const ret=(pos,h,l,r,c,linha=0)=>pano(lateral?v:u+pos,lateral?pos:0,h,l,r,c,linha,lateral);
     ret(0,0,L,H,tinta,2);
     for(let h=0;h<H;h+=9){
       ret(0,h,L,1,tom(tinta,-29));ret(0,h+1,L,1,tom(tinta,17));
       if(h%3===0)ret(((h/9)%4)*.15,h+4,.21,1,tom(tinta,-12));
     }
     ret(0,0,L,12,'#665041',1);
     for(let j=0;j<L;j+=.4)ret(j,3,Math.min(.35,L-j),7,'#ac9071');
     for(let r=0;r<a.salas.length;r++){
       const b=r*a.altura;ret(0,b+a.altura-6,L,6,s);ret(0,b+a.altura-5,L,1,luz);
       for(let j=0;j<(lateral?a.profundidade:a.largura);j++){
         const janela=lateral?a.janelas!=='nenhuma':(a.janelas==='ambas'||a.janelas===(j+1<a.porta?'esquerda':'direita'))&&(a.ala||j+1!==a.porta||r>0);
         if(!janela)continue;
         ret(j+.11,b+24,.66,32,s,2);ret(j+.17,b+28,.54,25,'#eba447');
         ret(j+.2,b+40,.45,11,'#ffef9e');ret(j+.41,b+27,.06,26,s);ret(j+.15,b+38,.56,3,s);
         ret(j+.06,b+23,.75,4,luz,1);
         if(estilo(a)==='loja')for(let k=0;k<8;k++)ret(j+.04+k*.1,b+48,.1,10,k%2?a.telha:'#f9da9c',.4);
         if(estilo(a)==='jardim'){
           ret(j+.11,b+14,.65,9,'#945735',1);ret(j+.1,b+21,.67,5,'#427035');
           for(let k=0;k<6;k++)ret(j+.13+k*.1,b+23+k%3,.08,4,k%2?'#ff8b80':'#fff09e');
         }
       }
     }
     for(const k of [0,L-.08])ret(k,0,.08,H,s,1);
   }
   if(!a.ala){
   pano(-.42,0,0,.84,53,s,2);
   if(a.portao==='arco'){
     for(const [i,h] of [[.36,57],[.28,60],[.16,62]])pano(-i,0,51,i*2,h-51,s);
   }
   pano(-.33,0,1,.66,48,'#be7136',1);
   for(let j=0;j<6;j++)pano(-.33+j*.11,0,2,.03,46,'#854222');
   if(a.portao==='dupla')pano(-.03,0,1,.06,48,s);
   pano(-.22,0,32,.44,12,'#ffe395',2);pano(-.03,0,32,.06,12,s);
   pano(.18,0,20,.1,5,luz,1);pano(-.45,0,0,.9,4,luz,1);
   }
   const z=j=>H+R*Math.max(0,1-Math.abs(2*j/d-1));
   pol(tom(a.parede,-18),[P(v,0,H),P(v,d,H),P(v,d/2,H+R)],2);
   const bord=-.09,fim=d/2;
   pol(a.telha,[P(u-.1,bord,H),P(v+.1,bord,H),P(v+.1,fim,H+R),P(u-.1,fim,H+R)],2);
   for(let j=0;j<d/2;j+=.12){
     const b=Math.min(j+.12,fim);
     for(let k=u-.07;k<v;k+=.23){
       const f=Math.min(k+.22,v+.06),col=tom(a.telha,Math.round(Math.sin(k*71+j*9)*15));
       pol(col,[P(k,j,z(j)),P(f,j,z(j)),P(f,b,z(b)),P(k,b,z(b))],.6);
     }
   }
   if(estilo(a)==='oficina')for(let i=0;i<4;i++)pano(v-.56,fim,H+R-3+i*6,.28,6,'#96836e',1);
   if(R<d*12)pol(tom(a.telha,18),[P(u-.1,fim,H+R),P(v+.1,fim,H+R),P(v+.1,d+.08,H),P(u-.1,d+.08,H)],1);
   pano(u-.1,bord,H-6,w+.2,6,s,1);pano(u-.1,bord,H-4,w+.2,2,luz);
   pano(u-.1,fim,H+R-3,w+.2,5,tom(a.telha,34),1);
   g.restore();return true;
 }
 const tw=54,th=45;
 function pintar(g,a,andar,pos,t,p,dir,mov=false){
   const linhas=a.salas[andar],w=linhas[0].length,h=linhas.length,cv=g.canvas;
   if(cv.width!==w*tw+40)cv.width=w*tw+40;
   if(cv.height!==h*th+125)cv.height=h*th+125;
   g.clearRect(0,0,cv.width,cv.height);
   g.save();g.translate(20,80);g.imageSmoothingEnabled=false;
   const r=(x,y,l,h,c)=>{g.fillStyle=c;g.fillRect(x,y,l,h)};
   const s=a.estrutura,esc='#311f26',luz='#f8c585';
   const interior=!andar&&a.interior53&&interiores().fundo(g,a);
   if(!interior){
   r(-7,-73,w*tw+14,h*th+80,esc);
   for(let j=-70;j<0;j+=10){
     r(0,j,w*tw,9,a.parede);r(0,j,w*tw,1,tom(a.parede,22));
   }
   for(let j=0;j<h*th;j+=15){
     for(let i=(j%30?-46:0);i<w*tw;i+=92){
       const comeco=Math.max(0,i),fim=Math.min(w*tw,i+91),c=tom(a.piso,Math.round(13*Math.sin(i+j)));
       r(comeco,j,fim-comeco,14,c);r(comeco,j,fim-comeco,1,tom(c,25));r(comeco+5,j+6,2,2,s);
     }
   }
   r(0,-6,w*tw,6,s);
   for(const k of [-5,w*tw-2]){r(k,-69,7,h*th+71,s);r(k,-67,2,h*th+66,luz)}
   for(const i of [1,w-2]){
     if(a.janelas==='nenhuma'||(a.janelas==='esquerda'&&i!==1)||(a.janelas==='direita'&&i!==w-2))continue;
     const x=i*tw+5;r(x,-62,44,46,esc);r(x+4,-58,36,38,'#b1e4e1');r(x+4,-58,36,14,'#eeffee');
     r(x+20,-58,4,38,s);r(x,-41,44,4,s);r(x-3,-18,50,4,luz);
   }
   }
   const porta=(entrada(linhas)%w)*tw;
   r(porta,h*th,tw,19,s);r(porta,h*th+2,tw,3,luz);r(porta,h*th+16,tw,3,luz);
   for(let dx=0;dx<10;dx++){r(porta+17+dx,h*th+6+dx,2,2,'#fff2be');r(porta+36-dx,h*th+6+dx,2,2,'#fff2be')}
   function movel(k,x,y,giro){
     const lado=giro%2,verso=giro===2;
     r(x-23,y-8,46,10,'#32152755');
     function caixa(z,cor){
       r(x-22,y-z,44,z,esc);r(x-20,y-z+2,40,z-4,cor);r(x-20,y-z+2,40,11,tom(cor,27));r(x-20,y-z+13,40,2,s);
     }
     if(k==='#'){caixa(54,a.parede);r(x-27,y-53,54,48,a.parede);r(x-27,y-53,54,7,s)}
     if(lado&&k!=='V'){
       const d=giro===1?1:-1;
       if(k==='C'){
         caixa(35,s);r(x-20,y-32,40,25,'#376678');r(x-d*13-5,y-31,10,22,'#fff4cb');r(x+d*10-2,y-31,3,22,luz);
         r(x-d*21-2,y-44,4,44,s);r(x+d*21-2,y-35,4,35,s);
       }else if(k==='S'||k==='M'){
         const l=k==='S'?12:17;
         r(x-l,y-20,4,20,s);r(x+l-4,y-20,4,20,s);
         r(x-l,y-33,2*l,21,esc);r(x-l+2,y-31,2*l-4,15,'#da8e4a');
         if(k==='S')r(x-d*l-2,y-44,5,31,s);
       }else{
         const z=k==='A'?60:k==='B'?32:44;
         if(k==='F'||k==='L')r(x-d*8-5,y-68,10,30,'#594847');
         r(x-15,y-z,30,z,esc);r(x-13,y-z+2,26,z-4,k==='A'||k==='B'?s:'#62504b');
         r(x-13,y-z+2,26,13,tom(s,48));r(x+d*11-2,y-z+12,4,z-12,luz);
       }
       return;
     }
     if(verso&&k!=='V'){
       if(k==='F'||k==='L'){caixa(43,'#62504b');r(x-9,y-68,18,55,'#4f413b')}
       else if(k==='C'){caixa(52,s);r(x-17,y-48,34,30,'#376678');r(x-16,y-31,32,10,'#fff4cb');r(x-21,y-20,42,19,tom(s,25))}
       else if(k==='S'){r(x-13,y-42,26,38,s);r(x-11,y-40,22,19,'#c97d42')}
       else {caixa(k==='A'?61:k==='B'?33:29,s);r(x-18,y-16,36,2,luz)}
       return;
     }
     if(k==='C'){
       caixa(58,s);r(x-17,y-52,34,40,'#376678');r(x-17,y-52,34,13,'#fff4cb');r(x-17,y-38,34,4,'#79b3a8');r(x-16,y-19,32,3,'#d3a952');
       for(const i of [-21,16])r(x+i,y-18,5,18,luz);
     }
     if(k==='F'||k==='L'){
       r(x-10,y-68,20,36,esc);r(x-8,y-68,13,30,'#776559');caixa(42,'#62504b');
       r(x-15,y-24,30,18,esc);for(let j=-10;j<=10;j+=5)r(x+j,y-11,4,-5-Math.round(Math.sin(t*7+j)*3),'#ffa32e');
     }
     if(k==='A'||k==='B'){caixa(k==='A'?60:32,'#99532a');r(x-2,y-(k==='A'?45:17),4,k==='A'?42:15,s);r(x-5,y-15,10,6,luz)}
     if(k==='M'||k==='S'){
       const l=k==='M'?23:13;
       for(const i of [-l+2,l-6])r(x+i,y-16,5,16,s);
       if(k==='S')r(x-l,y-41,l*2,25,s);
       r(x-l,y-29,l*2,19,esc);r(x-l+2,y-27,l*2-4,12,'#d98d45');
     }
     if(k==='V'){r(x+[-6,6,2,-3][giro],y-45,5,10,'#609638');r(x-10,y-18,20,18,'#bd5f38');r(x-13,y-20,26,6,luz);r(x-2,y-42,4,22,'#459846');r(x-13,y-35,25,10,'#68ae53');r(x-5,y-41,11,10,'#ffd25b')}
   }
   const px=(pos%w)*tw+tw/2,py=Math.floor(pos/w)*th+th-4;
   for(let j=0;j<h;j++){
     for(let i=0;i<w;i++){const k=linhas[j][i];if(k!=='.'&&!(interior&&interiores().peca(g,a,j*w+i,pos,t)))movel(k,i*tw+tw/2,(j+1)*th-3,a.giros?.[andar]?.[j*w+i]||0)}
     if(j===Math.floor(pos/w)&&p){
       if(!globalThis.Artes30?.desenhar(g,p,'player',px,py,t,mov?'walk':'idle',dir))
         globalThis.VistaRotas?.pessoa(g,px,py,0,t,mov,dir,56,null,p.medidas?.player,p.elenco?.player,{id:'player'});
     }
   }
   g.restore();
 }
 function entrar(p,id,aoSair,interagir){
   const a=p.casas30?.[id];if(!a||document.getElementById('edificio30'))return false;
   const d=document.createElement('dialog');d.id='edificio30';
   d.style.cssText='padding:14px;border:1px solid #987642;background:#201826;color:#fff4d2;border-radius:12px;width:min(700px,96vw);height:fit-content;max-height:97dvh;overflow:auto;margin:auto';
   const add=(tag,txt,pai=d)=>{const e=document.createElement(tag);e.textContent=txt;pai.append(e);return e};
   const nome=p.mapas.flatMap(m=>m.objetos).find(o=>o.id===id)?.nome||id;
   const titulo=add('strong',nome),c=add('canvas',''),g=c.getContext('2d');
   c.id='interior30';c.style.cssText='display:block;width:100%;height:auto;max-width:100%;max-height:62dvh;object-fit:contain;margin:auto;cursor:pointer;image-rendering:pixelated';
   const status=add('div','Clique para andar ou usar móveis. Setas para caminhar.');status.setAttribute('role','status');
   const nav=add('div','');nav.style.cssText='display:flex;gap:6px;flex-wrap:wrap;margin-top:8px';
   let andar=0,pos=entrada(a.salas[0]),dir='up',timer=0,frame=0,aberto=true;
   function fechar(){
     if(!aberto)return;
     aberto=false;clearTimeout(timer);cancelAnimationFrame(frame);document.removeEventListener('keydown',tecla,true);
     d.close();d.remove();aoSair?.();
   }
   function ir(i,fim){
     const linhas=a.salas[andar],w=linhas[0].length,caminho=buscar(linhas,pos,i);
     if(!caminho){status.textContent='Passagem bloqueada.';return}
     clearTimeout(timer);
     function andarUm(){
       timer=0;
       if(!caminho.length){
         if(fim){fim();return}
         const k=linhas.join('')[i];
         if(nomes[k]){
           status.textContent=nomes[k]+' · '+({C:'Descansar',F:'Cozinhar',B:'Abrir',M:'Examinar',L:'Aquecer',V:'Regar',S:'Sentar',A:'Guardar'})[k];
           const msg=interagir?.(nomes[k]);if(msg)status.textContent=msg;
         }
         return;
       }
       const n=caminho.shift(),delta=n-pos;dir=delta===w?'down':delta===-w?'up':delta===1?'right':'left';pos=n;
       timer=setTimeout(andarUm,80);
     }
     andarUm();
   }
   function carregar(n){
     andar=n;const linhas=a.salas[n];pos=entrada(linhas);c.style.width="min(100%, "+(62*(linhas[0].length*tw+40)/(linhas.length*th+125))+"dvh)";titulo.textContent=nome+' · '+(n+1)+'º piso';nav.replaceChildren();
     function botao(t,fn){const b=add('button',t,nav);b.onclick=fn;return b}
     const k=entrada(linhas);
     const sair=botao('Voltar à porta',()=>ir(k,fechar));sair.id='sair-casa';
     if(n>0)botao('Descer',()=>ir(k,()=>carregar(n-1)));
     if(n<a.salas.length-1)botao('Subir',()=>ir(k,()=>carregar(n+1)));
     [...linhas.join('')].forEach((v,i)=>{if(nomes[v])botao(nomes[v],()=>ir(i)).dataset.movel=v});
   }
   function tecla(e){
     e.stopPropagation();
     if(e.key==='Escape'){e.preventDefault();fechar();return}
     const linhas=a.salas[andar],w=linhas[0].length;
     const n={ArrowLeft:-1,ArrowRight:1,ArrowDown:w,ArrowUp:-w,a:-1,d:1,w:-w,s:w}[e.key];
     if(n){
       e.preventDefault();if(n===w&&pos===entrada(linhas)){fechar();return}
       if(vizinhos(pos,w,linhas.length).includes(pos+n))ir(pos+n);
     }
   }
   d.oncancel=e=>{e.preventDefault();fechar()};
   c.onclick=e=>{
     const b=c.getBoundingClientRect(),linhas=a.salas[andar],w=linhas[0].length;
     const x=Math.floor(((e.clientX-b.left)*c.width/b.width-20)/tw),y=Math.floor(((e.clientY-b.top)*c.height/b.height-80)/th);
     if(x===Math.floor(w/2)&&y===linhas.length){ir(entrada(linhas),fechar);return}
     if(x>=0&&y>=0&&x<w&&y<linhas.length)ir(x+y*w);
   };
   document.body.append(d);carregar(0);d.showModal();
   document.addEventListener('keydown',tecla,true);
   function tick(ms){if(!aberto)return;pintar(g,a,andar,pos,ms/1000,p,dir,!!timer);frame=requestAnimationFrame(tick)}
   tick(performance.now());return true;
 }
 let id='',andar=0,ferramenta='C';
 function editar({p,raiz,el,btn,campo,mudar,mapa,render,aviso}){
   if(p.casas30){
     const lote=el(raiz,'details','');el(lote,'summary','Plantas de interiores por endereço');
     el(lote,'p','Aplique um conjunto de cômodos às casas existentes. Editar a grade do térreo substitui as coordenadas detalhadas pela grade desenhada.');
     const dados=el(lote,'textarea','');dados.rows=4;dados.id='salas53';
     btn(lote,'Aplicar interiores',()=>mudar(()=>{
       const casas=JSON.parse(dados.value);FormatoVaalara.seguro(casas);
       checar(obj(casas)&&Object.keys(casas).length,'Coleção vazia.');
       for(const [id,v] of Object.entries(casas)){
         checar(Object.hasOwn(p.casas30,id)&&obj(v)&&v.interior53,'Casa ou planta inválida · '+id);
         const a=p.casas30[id];Object.assign(a,{salas:v.salas,giros:v.giros,interior53:v.interior53});validarPlanta(a);
       }
     })).id='aplicar-salas53';
   }
   const lista=mapa().objetos.filter(o=>o.tipo!=='pessoa'&&o.tipo!=='arvore');
   el(raiz,'h2','Construção e interiores');
   if(!lista.length){el(raiz,'p','Adicione uma peça para marcar a porta.');return}
   if(!lista.some(o=>o.id===id)){id=lista[0].id;andar=0}
   const selecao=el(el(raiz,'label','Peça da entrada'),'select','');selecao.id='edificio-id';
   for(const o of lista)selecao.add(new Option(o.nome+' · '+o.id,o.id));
   selecao.value=id;selecao.onchange=()=>{id=selecao.value;andar=0;render()};
   const a=p.casas30?.[id];
   function gravar(casa){mudar(()=>{p.casas30??={};p.casas30[id]=casa;validar(p);andar=0})}
   el(raiz,'p','A porta marca a frente. A largura cresce pelas colunas e a profundidade pelas linhas anteriores. Deixe uma célula livre na linha seguinte.');
   if(!a){
     btn(raiz,'Erguer 3 × 2',()=>gravar(criar())).id='nova-casa';
     btn(raiz,'Erguer 1 × 1',()=>gravar(criar(true))).id='casa-compacta';
   }
   const modelos=Object.keys(p.casas30||{}).filter(k=>k!==id);
   if(modelos.length){
     const fonte=el(raiz,'select','');for(const k of modelos)fonte.add(new Option('Copiar de '+k,k));
     btn(raiz,'Copiar edifício',()=>gravar(structuredClone(p.casas30[fonte.value])));
   }
   if(!a)return;
   interiores().editar({p,raiz,el,btn,campo,mudar,aviso},a);
   andar=Math.min(andar,a.salas.length-1);
   const linhas=a.salas[andar];
   btn(raiz,'Entrar na prévia',()=>entrar(p,id,()=>aviso('De volta à entrada.'))).id='abrir-casa';
   btn(raiz,'Remover edifício',()=>mudar(()=>delete p.casas30[id]));
   const par=el(raiz,'div','');par.className='pares';
   for(const [k,t,min,max] of [['largura','Largura',1,7],['profundidade','Profundidade',1,5],['porta','Coluna da porta',1,a.largura],['altura','Altura em pixels',58,110]]){
     const n=campo(par,t,a,k);n.min=min;n.max=max;n.onchange=()=>mudar(()=>{a[k]=n.valueAsNumber;a.porta=Math.min(a.porta,a.largura);validar(p)});
   }
   campo(par,'Acabamento',a,'acabamento',acabamentos).value=a.acabamento??'auto';
   campo(par,'Telhado',a,'telhado',telhados);campo(par,'Janelas',a,'janelas',janelas);campo(par,'Porta',a,'portao',{arco:'Arco',reta:'Reta',dupla:'Dupla'});
   for(const [k,t] of Object.entries({parede:'Paredes',telha:'Cobertura',estrutura:'Vigas',piso:'Assoalho'})){
     const f=campo(par,t,a,k);f.type='color';f.value=a[k];
   }
   el(raiz,'h3','Anexos');
   el(raiz,'p','Desloque em colunas e linhas a partir da porta. Mantenha cada ala encostada no corpo anterior. Desenhe por dentro a distribuição dos cômodos na planta abaixo.');
   const anexos=a.anexos||[];
   for(const [i,v] of anexos.entries()){
     const box=el(raiz,'details','');el(box,'summary','Ala '+(i+1)+' · '+v.largura+' × '+v.profundidade);
     const grid=el(box,'div','');grid.className='pares';
     for(const [k,n] of Object.entries({x:'Colunas',y:'Linhas',largura:'Largura',profundidade:'Profundidade',altura:'Altura'}))campo(grid,n,v,k);
     campo(grid,'Telhado',v,'telhado',telhados);campo(grid,'Telha',v,'telha').type='color';
     btn(box,'Excluir ala',()=>mudar(()=>anexos.splice(i,1)));
   }
   const entradaAla=el(raiz,'div','');entradaAla.className='pares';
   const deslocar=(k,n,v)=>{const f=el(el(entradaAla,'label',n),'input','');f.id=k;f.type='number';f.value=v;return f};
   const dx=deslocar('ala-x50','Nova ala · colunas',a.largura-a.porta+1),dy=deslocar('ala-y50','Linhas',0);
   btn(raiz,'Acrescentar ala',()=>mudar(()=>{
     a.anexos??=[];a.anexos.push({x:dx.valueAsNumber,y:dy.valueAsNumber,largura:1,profundidade:1,altura:60,telhado:a.telhado,telha:a.telha});
   })).id='anexar50';
   el(raiz,'h3','Planta · '+(andar+1)+'º piso');
   for(const i of a.salas.keys())btn(raiz,'Piso '+(i+1),()=>{andar=i;render()});
   if(a.salas.length<4)btn(raiz,'Novo andar',()=>mudar(()=>{if(a.giros)a.giros.push({});a.salas.push(linhas.map(l=>'.'.repeat(l.length)));andar=a.salas.length-1})).id='mais-piso';
   if(a.salas.length>1)btn(raiz,'Remover andar',()=>mudar(()=>{a.giros?.splice(andar,1);a.salas.splice(andar,1);andar=0}));
   const escolha=el(raiz,'select','');escolha.id='mobilia30';
   for(const [k,v] of Object.entries(simbolos))escolha.add(new Option(k+' · '+v,k));
   escolha.value=ferramenta;escolha.onchange=()=>ferramenta=escolha.value;
   const cv=el(raiz,'canvas','');cv.id='interior-previa30';cv.style.cssText='width:100%;background:#211920;cursor:crosshair';
   const planta=el(el(raiz,'label','Pinte na prévia ou desenhe linhas de 3 a 20 colunas.'),'textarea','');planta.id='planta-casa';planta.wrap='off';planta.style.fontFamily='monospace';planta.value=linhas.join('\n');
   const salvar=novas=>mudar(()=>{validarSala(novas);if(!andar&&a.interior53)delete a.interior53;if(a.giros&&linhas[0].length!==novas[0].length)a.giros[andar]={};if(a.giros)for(const k of Object.keys(a.giros[andar]))if(linhas.join('')[k]!==novas.join('')[k])delete a.giros[andar][k];a.salas[andar]=novas});
   btn(raiz,'Aplicar planta',()=>salvar(planta.value.trim().split(/\r?\n/))).id='gravar-planta';
   el(raiz,'p','Use 3 a 16 linhas. O centro da última linha deve permanecer livre para entrar e trocar de piso.');
   cv.onclick=e=>{
     const b=cv.getBoundingClientRect();
     const x=Math.floor(((e.clientX-b.left)*cv.width/b.width-20)/tw),y=Math.floor(((e.clientY-b.top)*cv.height/b.height-80)/th);
     if(x<0||y<0||x>=linhas[0].length||y>=linhas.length)return;
     if(ferramenta==='G'){
       const n=y*linhas[0].length+x;
       if(!Object.hasOwn(nomes,linhas[y][x])){aviso('Clique sobre um móvel.');return}
       mudar(()=>{a.giros??=a.salas.map(()=>({}));const g=a.giros[andar];g[n]=((g[n]||0)+1)%4});return;
     }
     const novas=linhas.slice();novas[y]=novas[y].slice(0,x)+ferramenta+novas[y].slice(x+1);salvar(novas);
   };
   return t=>pintar(cv.getContext('2d'),a,andar,-1,t);
 }
 const api={validar,editar,desenhar,ocupadas,entrar,altura,criar,validarSala,buscar,entrada,pintar};
 if(typeof module!=='undefined')module.exports=api;else globalThis.Casas30=api;
})();

