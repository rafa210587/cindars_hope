'use strict';
// Cômodos frontais. O piso é estático e o mobiliário participa da ordenação das linhas de caminhada.
(()=>{
 const tintas={wood:'Tábuas',plaster:'Reboco',beam:'Vigas',cap:'Moldura',tile:'Lajes',rug:'Tapete'};
 const pisos={madeira:'Madeira',pedra:'Pedra',tapete:'Madeira e tapete'};
 const cache=new WeakMap(),ok=(b,m)=>{if(!b)throw Error('Interiores · '+m)};
 const tom=(c,n)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,parseInt(c.slice(i,i+2),16)+n)).toString(16).padStart(2,'0')).join('');
 function validar(d){
   const v=d.acabamento53;if(v===undefined)return;
   ok(v&&Object.keys(tintas).every(k=>typeof v.paleta?.[k]==='string'&&/^#[a-f0-9]{6}$/i.test(v.paleta[k])),'paleta inválida.');
   ok(Array.isArray(v.materiais)&&v.materiais.length===d.rooms.length&&v.materiais.every(k=>Object.hasOwn(pisos,k)),'piso incompatível.');
   ok(Array.isArray(v.objetos)&&v.objetos.length===d.props.length,'catálogo de móveis incompleto.');
   let bytes=0,pixels=0;
   const atlas=typeof module==='undefined'?Atlas50:require('./atlas50');
   for(const url of v.objetos){
     if(url===null)continue;
     const q=atlas.imagem(url);pixels+=q.w*q.h;bytes+=q.bytes;
     ok(q.w<=1024&&q.h<=1024&&bytes<=2*1024*1024&&pixels<=4*1024*1024,'limite de 2 MiB ou 4 megapixels por casa.');
   }
 }
 function aplicar(p,dados){
   ok(dados&&typeof dados==='object'&&!Array.isArray(dados)&&Object.keys(dados).length,'coleção vazia.');
   const lista=[];
   for(const [id,v] of Object.entries(dados)){
     const d=Object.hasOwn(p.casas30,id)&&p.casas30[id]?.interior53;
     ok(d,'importe primeiro a planta de '+id);
     validar({...d,acabamento53:v});lista.push([d,v]);
   }
   for(const [d,v] of lista){d.acabamento53=v;cache.delete(d)}
 }
 function planta(d,w,h){
   const [W,H]=d.size,X=v=>Math.round((.5+v/W)*w)*54,Y=v=>Math.round((.5-v/H)*h)*45;
   return d.rooms.map(([nome,x,y,l,a])=>({nome,x:X(x),y:Y(y+a),w:X(x+l)-X(x),h:Y(y)-Y(y+a)}));
 }
 function desenharBase(g,d,w,h,janelas){
   const v=d.acabamento53,p=v.paleta,{beam,cap,plaster,rug}=p,L=w*54,H=h*45;
   const esc=tom(beam,-34),r=(x,y,l,a,c)=>{g.fillStyle=c;g.fillRect(x,y,l,a)};
   r(-8,-73,L+16,H+81,esc);
   const salas=planta(d,w,h);
   for(const [i,s] of salas.entries()){
     const {x,y,w:l,h:a}=s,material=v.materiais[i],laje=material==='pedra';
     const tipo=laje?p.tile:p.wood,A=laje?30:15,B=laje?40:92;
     g.save();g.beginPath();g.rect(x,y,l,a);g.clip();
     r(x,y,l,a,tom(tipo,-44));
     for(let j=0;j<a;j+=A)for(let k=j%(2*A)?-B/2:0;k<l;k+=B){
       const cor=tom(tipo,((j*7+k*17+13*i)%21+21)%21-10);
       r(x+k,y+j,B-1,A-1,cor);r(x+k+1,y+j,B-3,1,tom(cor,23));
       r(x+k+4,y+j+5,laje?4:2,2,tom(cor,-27));
       if(laje)r(x+k+1,y+j+2,1,A-5,tom(cor,16));
       else r(x+k+17,y+j+9,16+j%30,1,tom(cor,-8));
     }
     if(material==='tapete'){
       const rw=Math.min(190,Math.floor(l*.61)),rh=Math.min(97,Math.floor(a*.55));
       const bx=x+Math.floor((l-rw)/2),by=y+Math.floor((a-rh)/2);
       r(bx-2,by+2,rw+4,rh,'#32192666');
       for(let k=1;k<rw;k+=6)r(bx+k,by-3,2,rh+6,cap);
       for(const [n,c] of [[0,tom(rug,-33)],[2,cap],[4,rug],[8,tom(rug,22)],[9,rug]])r(bx+n,by+n,rw-2*n,rh-2*n,c);
       for(let k=-10;k<=10;k+=2)r(bx+Math.floor(rw/2)-11+Math.abs(k),by+Math.floor(rh/2)+k,22-2*Math.abs(k),2,Math.abs(k)>5?cap:tom(rug,26));
     }
     r(x,y,l,9,'#251c2033');r(x,y,5,a,'#251c2022');g.restore();
     if(y===0){
       r(x,-65,l,62,plaster);
       for(let b=4;b<l;b+=42)r(x+b,-65,2,55,tom(plaster,-12));
       r(x,-63,7,62,beam);r(x+2,-62,2,53,cap);
       if(l>=100&&janelas!=='nenhuma'){
         const cx=x+Math.floor(l/2)-22;
         r(cx,-59,44,48,esc);r(cx+3,-56,38,41,'#82b3be');r(cx+3,-56,38,16,'#d5efd8');
         r(cx+19,-56,5,41,beam);r(cx+2,-38,40,4,beam);r(cx-3,-15,50,5,cap);
         for(const k of [-6,40]){r(cx+k,-59,10,40,tom(rug,-28));r(cx+k,-57,4,35,rug);r(cx+k,-32,10,3,cap)}
       }
     }
   }
   r(0,-69,L,6,beam);r(0,-68,L,2,cap);r(0,-7,L,7,beam);r(0,-7,L,2,cap);
   for(const x of [-7,L]){r(x,-68,7,H+72,beam);r(x+1,-68,2,H+70,cap)}
 }
 function fundo(g,a){
   const d=a.interior53,v=d?.acabamento53;
   if(!v)return false;
   const linhas=a.salas[0],w=linhas[0].length,h=linhas.length;
   const assinatura=JSON.stringify([w,h,a.janelas,v.paleta,v.materiais,d.rooms]);
   let q=cache.get(d);
   if(!q||q.assinatura!==assinatura||q.v!==v){
     const cv=document.createElement('canvas');cv.width=w*54+16;cv.height=h*45+81;
     const ctx=cv.getContext('2d');ctx.translate(8,73);desenharBase(ctx,d,w,h,a.janelas);
     q={cv,v,assinatura,imagens:new Map(),celulas:new Map(d.celulas.map((c,i)=>[c,i]))};cache.set(d,q);
   }
   g.drawImage(q.cv,-8,-73);return true;
 }
 function peca(g,a,i,pos,t){
   const d=a.interior53,q=cache.get(d);
   if(!q)return false;
   const linhas=a.salas[0],w=linhas[0].length,j=Math.floor(i/w),k=i%w,x=k*54+27,y=(j+1)*45-3;
   const r=(l,b,h,v,c)=>{g.fillStyle=c;g.fillRect(l,b,h,v)};
   const {beam,cap,plaster}=q.v.paleta;
   if(linhas[j][k]==='#'){
     const lado=linhas[j][k-1]==='#'||linhas[j][k+1]==='#';
     const l=lado?x-27:x-10,b=lado?54:20;
     g.save();if(pos===i-w)g.globalAlpha=.42;
     r(l,y-48,b,51,beam);r(l+2,y-39,b-4,34,plaster);
     r(l,y-48,b,4,cap);r(l,y-5,b,2,tom(beam,26));r(l+2,y-43,3,39,tom(beam,19));
     if(!lado){r(l,y-50,b,19,cap);r(l+3,y-47,b-6,14,tom(cap,-17))}
     g.restore();return true;
   }
   const indice=q.celulas.get(i),url=q.v.objetos[indice];
   if(!url||a.giros?.[0]?.[i])return false;
   let img=q.imagens.get(indice);
   if(!img){img=new Image();img.src=url;q.imagens.set(indice,img)}
   if(!img.complete||!img.naturalWidth)return false;
   const escala=Math.min(53/img.naturalWidth,67/img.naturalHeight,1.25);
   const base=Math.round(img.naturalWidth*escala),altura=Math.round(img.naturalHeight*escala);
   g.save();if(pos===i-w&&altura>44)g.globalAlpha=.57;
   r(x-Math.floor(base*.43),y-6,Math.floor(base*.86),8,'#311e1d55');
   g.drawImage(img,x-Math.floor(base/2),y-altura,base,altura);g.restore();return true;
 }
 function editar({p,raiz,el,btn,mudar,aviso},a){
   const painel=el(raiz,'details','');el(painel,'summary','Acabamentos e móveis por cômodo');
   const dados=el(painel,'textarea','');dados.id='dados-interiores53';dados.rows=2;dados.wrap='off';
   btn(painel,'Aplicar coleção de interiores',()=>{
     try{const o=JSON.parse(dados.value);FormatoVaalara.seguro(o);mudar(()=>aplicar(p,o))}
     catch(e){aviso(e.message,true)}
   }).id='aplicar-interiores53';
   const d=a.interior53,v=d?.acabamento53;
   if(!d)return;
   if(!v){
     btn(painel,'Usar as cores da casa',()=>mudar(()=>aplicar(p,{[Object.keys(p.casas30).find(k=>p.casas30[k]===a)]:{
       paleta:{wood:a.piso,beam:a.estrutura,cap:'#dbaa75',tile:'#968a73',plaster:a.parede,rug:a.telha},
       materiais:d.rooms.map(()=>'madeira'),objetos:d.props.map(()=>null)
     }})));return;
   }
   const par=el(painel,'div','');par.className='pares';
   for(const [k,nome] of Object.entries(tintas)){
     const c=el(el(par,'label',nome),'input','');c.type='color';c.value=v.paleta[k];c.id='tom53-'+k;
     c.onchange=()=>mudar(()=>{v.paleta[k]=c.value});
   }
   for(const [i,r] of d.rooms.entries()){
     const f=el(el(par,'label',r[0]),'select','');f.id='piso53-'+i;
     for(const [k,label] of Object.entries(pisos))f.add(new Option(label,k));
     f.value=v.materiais[i];f.onchange=()=>mudar(()=>{v.materiais[i]=f.value});
   }
   if(!d.props.length)return;
   const sel=el(el(painel,'label','Móvel'),'select','');
   for(const [i,[nome]] of d.props.entries())sel.add(new Option(nome,i));
   const arquivo=el(el(painel,'label','Trocar figura frontal do móvel'),'input','');arquivo.type='file';arquivo.accept='.png,.webp';
   function trocar(i,url){mudar(()=>{v.objetos[i]=url;validar(d);cache.delete(d)})}
   arquivo.onchange=()=>{
     const f=arquivo.files[0],i=+sel.value;if(!f)return;
     if(f.size>2*1024*1024)return aviso('Figura acima de 2 MiB.',true);
     const leitor=new FileReader();
     leitor.onload=()=>{if(arquivo.isConnected)trocar(i,leitor.result)};
     leitor.onerror=()=>aviso('Não foi possível ler a figura.',true);leitor.readAsDataURL(f);
   };
   btn(painel,'Usar figura padrão do móvel',()=>trocar(+sel.value,null));
 }
 const api={validar,aplicar,planta,editar,fundo,peca};
 if(typeof module!=='undefined')module.exports=api;else globalThis.Interiores53=api;
})();
