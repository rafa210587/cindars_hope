'use strict';
(()=>{
 const climas={sol:'Céu limpo',chuva:'Chuva',neve:'Neve',nevoa:'Nevoeiro',ciclo:'Variável por dia'};
 const estacoes={ciclo:'Calendário',primavera:'Primavera',verao:'Verão',outono:'Outono',inverno:'Inverno'};
 const luas=['Nova','Crescente','Quarto crescente','Gibosa crescente','Cheia','Gibosa minguante','Quarto minguante','Minguante'];
 const padrao=()=>({clima:'ciclo',estacao:'ciclo',hora:12,diasEstacao:7,lua:0,intensidade:60,sombra:50,passosHora:0,luzes:{}});
 const obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
 const int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
 function validar(p){
   if(!obj(p.ambiente50))throw Error('Ambientes inválidos.');
   for(const [id,a] of Object.entries(p.ambiente50)){
     const m=p.mapas.find(m=>m.id===id);
     if(!m||!obj(a)||(a.luz53!==undefined&&typeof a.luz53!=='boolean')||!Object.hasOwn(climas,a.clima)||typeof a.clima!=='string'||typeof a.estacao!=='string'||!Object.hasOwn(estacoes,a.estacao)||!int(a.hora,0,23)||!int(a.lua,0,7)||!int(a.diasEstacao,1,90)||!int(a.intensidade,0,100)||!int(a.sombra,0,100)||!int(a.passosHora,0,200)||!obj(a.luzes)||Object.keys(a.luzes).length>128)throw Error('Confira o ambiente de '+id+'.');
     for(const [k,v] of Object.entries(a.luzes))if(!m.objetos.some(o=>o.id===k)||!obj(v)||!int(v.raio,10,360)||typeof v.cor!=='string'||!/^#[a-f\d]{6}$/i.test(v.cor))throw Error('Confira os pontos de luz e suas peças.');
   }
 }
 function tempo(a,s){
   const dia=(s?.dia||1)-1;
   const hora=(a.hora+(a.passosHora?Math.floor((s?.passos50||0)/a.passosHora):0))%24;
   const lua=(dia+a.lua)%8;
   const estacao=a.estacao==='ciclo'?Object.keys(estacoes)[1+Math.floor(dia/a.diasEstacao)%4]:a.estacao;
   const sorte=(dia*37+Math.floor(dia/7)*17)%100;
   const clima=a.clima!=='ciclo'?a.clima:sorte>=80?'nevoa':sorte>=40&&sorte<70?(estacao==='inverno'?'neve':'chuva'):'sol';
   const noite=Math.max(0,Math.min(1,(Math.abs(hora-12)-4)/3));
   const luar=(1-Math.cos(lua*Math.PI/4))/2;
   return {hora,lua,estacao,clima,noite,luar};
 }
 function editar({p,raiz,el,btn,campo,mudar,mapa}){
   const m=mapa(),a=p.ambiente50?.[m.id];
   el(raiz,'h2','Luz e calendário');
   if(!a){btn(raiz,'Configurar região',()=>mudar(()=>{p.ambiente50??={};p.ambiente50[m.id]=padrao()})).id='ativar-ambiente50';return}
   const linha=el(raiz,'div','');linha.className='pares';
   const configurar=(...args)=>{const n=campo(linha,...args);n.onchange=()=>mudar(()=>{a[n.dataset.campo]=n.type==='number'?n.valueAsNumber:n.value});return n};
   const luz=el(el(raiz,'label','Luz rural por estação'),'input','');luz.type='checkbox';luz.checked=!!a.luz53;luz.id='luz-rural53';
   luz.onchange=()=>mudar(()=>a.luz53=luz.checked);
   configurar('Tempo',a,'clima',climas);configurar('Estação',a,'estacao',estacoes);
   for(const [k,t,min,max] of [['hora','Hora inicial',0,23],['passosHora','Passos por hora · 0 fixa',0,200],['diasEstacao','Dias por estação',1,90],['lua','Fase inicial · 0 a 7',0,7],['intensidade','Clima %',0,100],['sombra','Sombra %',0,100]]){
     const n=configurar(t,a,k);n.min=min;n.max=max;
   }
   el(raiz,'p','Cada dia avança uma fase da Lua. O relógio visual não provoca amanhecer.');
   for(let dia=1;dia<=8;dia++){
     const r=tempo(a,{dia});
     el(raiz,'div','Dia '+dia+' · '+estacoes[r.estacao]+' · '+climas[r.clima]+' · '+luas[r.lua]);
   }
   el(raiz,'h3','Iluminação local');
   const alvo=el(raiz,'select','');alvo.id='luz50';
   for(const o of m.objetos)if(!Object.hasOwn(a.luzes,o.id))alvo.add(new Option(o.nome,o.id));
   if(alvo.length)btn(raiz,'Acender',()=>mudar(()=>{a.luzes[alvo.value]={cor:'#ffbd65',raio:115}})).id='acender50';
   for(const [k,v] of Object.entries(a.luzes)){
     const l=el(raiz,'div','');l.className='pares';
     campo(l,k,v,'cor');campo(l,'Raio 10–360',v,'raio');
     btn(raiz,'Apagar '+k,()=>mudar(()=>delete a.luzes[k]));
   }
   btn(raiz,'Remover clima desta região',()=>mudar(()=>delete p.ambiente50[m.id]));
 }
 const dinamicas=new WeakSet();
 function fundo(g,p,m,s,t){
   const a=p.ambiente50?.[m.id];if(!a)return;
   dinamicas.add(m);
   const {hora,estacao,noite}=tempo(a,s);
   g.save();
   const opacidade={primavera:.03,verao:.13,outono:.25,inverno:.46};
   const cores={primavera:'#8af169',verao:'#ffd05a',outono:'#c66423',inverno:'#e2f9ff'};
   g.globalAlpha=opacidade[estacao];g.fillStyle=cores[estacao];g.fillRect(-8192,-8192,16384,16384);
   const sol=(hora-12)/6;
   g.globalAlpha=.006*a.sombra*(1-noite);g.fillStyle='#15182d';
   for(const o of m.objetos){
     if(o.tipo==='porto'||p.casas30?.[o.id]||(o.tipo==='pessoa'&&!p.artes30?.rigs[o.id]))continue;
     const [x,y]=Paisagem.pos(m,o.i),d=o.tipo==='arvore'?45:o.tipo==='pessoa'?25:14;
     g.beginPath();g.ellipse(x+sol*d,y+3,13+d*Math.abs(sol),d*.32,sol*.24,0,2*Math.PI);g.fill();
   }
   g.restore();
 }
 const mod=(v,n)=>((v%n)+n)%n;
 function frente(g,p,m,s,t){
   dinamicas.delete(m);
   const a=p.ambiente50?.[m.id];if(!a)return;
   const {estacao,clima,noite,luar}=tempo(a,s),f=a.intensidade/100;
   g.save();
   const tinta=(cor,alfa)=>{g.globalAlpha=alfa;g.fillStyle=cor;g.fillRect(-8192,-8192,16384,16384)};
   if(a.luz53){
     const {hora}=tempo(a,s),i=Object.keys(estacoes).indexOf(estacao)-1;
     if(hora>=6&&hora<18){
       g.globalCompositeOperation='soft-light';tinta(['#94ecab40','#ffd3434a','#ff482254','#448aff54'][i],1);
       g.globalCompositeOperation=i===1?'screen':'source-over';tinta(['#c8ffdb0e','#ffda551b','#fb542417','#719ff61b'][i],1);
       g.globalCompositeOperation='source-over';
     }else tinta(hora>=20||hora<5?'#15263e78':'#a2755640',1);
   }else if(noite>0){
     tinta('#f78d47',.25*Math.sin(Math.PI*noite));
     tinta('#0a123b',noite*(.69-luar*.22));
   }
   if(clima!=='sol')tinta(clima==='nevoa'?'#dce5e8':'#214461',f*(clima==='nevoa'?.5:.22));
   g.globalAlpha=.34+.66*noite;g.globalCompositeOperation='screen';
   for(const o of m.objetos){
     const l=a.luzes[o.id];if(!l)continue;
     const [x,y]=Paisagem.pos(m,o.i),r=l.raio*(1+.03*Math.sin(5*t+o.i));
     const grad=g.createRadialGradient(x,y-28,0,x,y-28,r);
     grad.addColorStop(0,l.cor);grad.addColorStop(1,l.cor+'00');g.fillStyle=grad;g.fillRect(x-r,y-28-r,2*r,2*r);
   }
   g.restore();
   g.save();g.setTransform(1,0,0,1,0,0);
   const w=g.canvas.width,h=g.canvas.height;
   if(clima==='chuva'||clima==='neve'||estacao==='outono'){
     const chuva=clima==='chuva',folhas=estacao==='outono'&&clima==='sol';
     g.globalAlpha=.68;
     for(let i=0;i<Math.floor((folhas?47:245)*f);i++){
       const x=mod(i*139.97-t*(chuva?126:23)+Math.sin(t+i)*12,w),y=mod(i*i*21.47+t*(chuva?570:34+i%19),h);
       g.fillStyle=folhas?(i%2?'#ffc354':'#dc6537'):chuva?'#c7e7fc':'#f6f9ff';
       if(chuva){for(let j=0;j<4;j++)g.fillRect(Math.round(x)-j,Math.round(y)+j*4,1.5,4)}
       else g.fillRect(Math.round(x),Math.round(y),folhas?6:3,3);
     }
   }
   g.restore();
 }
 const api={sombraAtiva:m=>dinamicas.has(m),padrao,validar,editar,tempo,fundo,frente};
 if(typeof module!=='undefined')module.exports=api;else globalThis.Ambiente50=api;
})();
