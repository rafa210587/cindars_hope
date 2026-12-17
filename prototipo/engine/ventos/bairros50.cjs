'use strict';
// Referência de autoria: enderecos-cidade.js, cidade-arte-original.png e referencia-cidade.png.
// A pintura original é frontal elevada. Invertemos a projeção exterior do Estúdio
// (46,24),(-46,24), mantendo a soleira sudoeste e a lateral sudeste de cada lote.
const E=require('../../enderecos-cidade'),A=require('../../aldeia-dados');
const G=require('../grade');
const w=43,h=43;
const indice=(x,y)=>(y-1)*w+x-1;
const xy=i=>[i%w+1,Math.floor(i/w)+1];
const direcoes=[[0,1],[1,0],[0,-1],[-1,0]];
const projetar=({x,y})=>[Math.round(22+(x-.5)*30+(y-.5)*34),Math.round(22-(x-.5)*30+(y-.5)*34)];
// largura, profundidade, eixo da porta, telha e ajuste da quadra para distinguir anexos vizinhos
const fachadas={
 Temple:[5,3,3,'#344560',1,-1],Chamber:[4,3,2,'#44576b',1,1],Registry:[2,2,2,'#5a7384',-3,1],
 Archive:[2,2,1,'#746476',-2,1],Inn:[4,3,3,'#963e29',1,-1],CarvalhoTorto:[3,2,2,'#773322',-2,2],
 Blacksmith:[4,3,2,'#443c44'],AlchemyLab:[3,2,2,'#486c6c'],MarketHall:[3,2,2,'#ad4e32'],
 Bakery:[3,2,2,'#cf6131'],Pip:[2,2,1,'#a65c1b'],Tovin:[2,2,2,'#3e424a'],Manor:[4,3,2,'#347046',1,2],
 Dagna:[2,2,2,'#874431',2,1],Tannery:[2,3,2,'#664a3b'],AnimalYard:[3,2,2,'#a24f34'],
 Fishery:[3,2,2,'#895a37'],Workshop:[3,2,1,'#714936',-1,1],Residential_1:[3,2,2,'#b34d31',0,1],
 Residential_2:[2,2,1,'#326748',0,2],Residential_3:[2,2,1,'#925244',-1,0],Residential_4:[2,2,2,'#5a7254',-2,-1],
 Prison:[2,2,2,'#3e4552',3,-1],GateKeeper:[3,3,2,'#79452d',1,2]
};
function cidade(planta,pessoas){
 const pecas=[],plantas=[],solo={},casas=new Map(),pavimento=new Map();
 const livres=Array(w*h).fill(true),protegidas=new Set(),fachada=new Map();
 const ocupar=i=>{
   const [x,y]=xy(i);
   if(!livres[i]||protegidas.has(i)||x<1||x>w||y<1||y>h)throw Error('Lote ocupado em '+x+','+y);
   livres[i]=false;
 };
 const reservar=i=>{if(!livres[i])throw Error('Soleira bloqueada '+xy(i));protegidas.add(i)};
 for(const e of E.entries.slice().sort((a,b)=>a.y-b.y)){
   const id='House_'+e.id,lar=A.homes[id],[l,d,porta,cor,dx=0,dy=0]=fachadas[e.id];
   const [cx,cy]=projetar(e),x=cx+dx,y=cy+dy;
   for(let a=1;a<=l;a++)for(let b=0;b<d;b++)ocupar(indice(x+a-porta,y-b));
   reservar(indice(x,y+1));
   pecas.push([id,'peca',e.label,x,y,e.label+' · '+lar.rooms.join(', ')]);
   plantas.push([id,l,d,porta,cor,planta(id)]);
   casas.set(e.id,[x,y]);for(const npc of lar.residents)fachada.set(npc,e.id);
 }
 const feira=projetar(E.feira);
 for(const [id,tipo,nome,x,y] of [['estrada','peca','Fazenda',32,39],['portao','peca','Vale Sul',39,39],['feria','mercado','Feira',...feira]]){
   ocupar(indice(x,y));reservar(indice(x,y+1));pecas.push([id,tipo,nome,x,y]);
 }
 function pintar(i,cor){if(livres[i])pavimento.set(i,cor)}
 // Margem oeste, ponte da peixaria e fonte central da praça.
 for(let i=0;i<w*h;i++){
   if(!livres[i]||protegidas.has(i))continue;
   const [x,y]=xy(i),d=Math.hypot(x-22,y-22),leito=(y-x)-Math.round(Math.sin((x+y)*.23)*1.4);
   if(d<=1.1||leito>=22&&leito<=24&&x+y>=31){
     if(d>2&&[47,48,49,55,56].includes(x+y))pintar(i,'tabua');
     else{pintar(i,d<=1.1?'agua':'rio');ocupar(i)}
   }else if(d<3.1)pintar(i,'pedra');
   else if(leito>=21&&leito<=25&&x+y>=30)pintar(i,'areia');
 }
 const postos={npc_liora:[18,28],npc_maelor:[20,20],npc_shop_seeds_tools:[14,30],npc_shop_weapons_armor:[31,10],npc_tibbet:[17,29],npc_vaalara_wanderer_01:[26,20],npc_yael:[12,32],npc_zrix:[22,26]};
 for(const id of Object.keys(A.people)){
   const e=pessoas[id],c=casas.get(fachada.get(id)),[x,y]=c?[c[0]+1,c[1]+1]:postos[id];
   const pos=livres.map((_,i)=>i).filter(i=>livres[i]&&!protegidas.has(i)&&!pavimento.has(i));
   const distancia=i=>{const [u,v]=xy(i);return (x-u)**2+(y-v)**2};
   pos.sort((i,j)=>distancia(i)-distancia(j));
   const lugar=pos.find(i=>direcoes.every(([dx,dy])=>livres[i+dx+dy*w]));
   if(lugar===undefined)throw Error('Morador sem espaço '+id);
   ocupar(lugar);pecas.push([id,'pessoa',e.name,...xy(lugar),e.hello]);
 }
 const piso=Array.from({length:w*h},(_,i)=>(i*137+i%w*11)%29===2?'f':'.');
 const centro=indice(22,25);
 const {prev}=G.buscar(w,h,livres,centro,null,direcoes);
 for(const i of protegidas){
   if(prev[i]===-1)throw Error('Acesso bloqueado '+xy(i));
   for(let j=i;j!==centro;j=prev[j])piso[j]='p';
 }
 piso[centro]='p';
 for(let i=0;i<w*h;i++){
   if(!livres[i]||protegidas.has(i)||pavimento.has(i)||piso[i]==='p')continue;
   const [x,y]=xy(i);
   if(Math.hypot(x-22,y-22)<4.6)pintar(i,'pedra');
   else if(Math.hypot(x-feira[0],y-feira[1])<3.3)pintar(i,'trilha');
   else if(x+y<17||y-x>26||x-y>29||x+y>79)pintar(i,'bosque');
 }
 for(const [i,k] of pavimento)(solo[k]??=[]).push(xy(i).join(','));
 for(const k in solo)solo[k]=solo[k].join(' ');
 return {pecas,plantas,w,h,piso:piso.join('').match(/.{43}/g).join('\n'),solo};
}
module.exports=cidade;

// A placa de fundo de pecas-* contém pavimento frontal. Apenas as silhuetas
// transparentes de natureza-* seguem aqui para preservar os volumes isométricos.
module.exports.camadas=function camadas(c){
 require('../../cidade-silhuetas');
 const {tipos,extras}=globalThis.NaturezaCidade;
 const atlas=[...require('../../cidade-componentes-dados').catalogo,...extras].filter(e=>tipos.includes(e.tipo));
 const piso=c.piso.replaceAll('\n',''),reservas=[],resultado=[],lugares=new Map(),cobertura=new Map(c.plantas.map(row=>[row[0],row]));
 const pos=(x,y)=>[(x-y)*46,(x+y-2)*24];
 const bloquear=(x,y,w,h)=>reservas.push([x,y,x+w,y+h]);
 const pisoLivre=(x,y)=>bloquear(x-43,y-20,86,40);
 for(const [id,tipo,,i,j] of c.pecas){
   const [x,y]=pos(i,j);
   if(cobertura.has(id)){
     const [,l,d,porta]=cobertura.get(id);
     const x0=x-46*(porta-.5)-12,y0=y-24*(porta+d-1)-120;
     bloquear(x0,y0,46*(l+d)+22,y+24*(l-porta+1)-y0);
     pisoLivre(...pos(i,j+1));
   }else if(tipo==='pessoa'){
     bloquear(x-70,y-92,140,124);
   }else bloquear(x-50,y-95,100,125);
 }
 for(const [k,val] of Object.entries(c.solo))for(const chave of val.split(' '))lugares.set(chave,k);
 const vazios=[];
 for(let j=1;j<=c.h;j++)for(let i=1;i<=c.w;i++){
   const [x,y]=pos(i,j),material=lugares.get([i,j].join(','));
   if(piso[(j-1)*c.w+i-1]==='p'||material&&material!=='bosque'&&material!=='areia')pisoLivre(x,y);
   else if(i>1&&j>1&&i<c.w&&j<c.h)vazios.push([x,y]);
 }
 function colocar(e,origem,tamanho,distancia){
   const [pag,u,v]=e.atlas,largura=Math.round(e.w*tamanho),altura=Math.round(e.h*tamanho);
   const [x,y]=origem;
   const dist=([u,v])=>(x-u)**2+(y-v)**2;
   const proximos=vazios.filter(a=>dist(a)<distancia**2).sort((a,b)=>dist(a)-dist(b));
   for(const [bx,by] of proximos){
     const dx=Math.round(bx-largura/2),dy=by-altura;
     if(reservas.some(([x0,y0,x1,y1])=>dx<x1&&dy<y1&&dx+largura>x0&&by>y0))continue;
     bloquear(dx-4,dy-4,largura+8,altura+8);
     resultado.push(['@town','natureza-'+pag,2*u,2*v,2*e.w,Math.min(2*e.h,(pag===1?1723:52)-2*v),dx,dy,largura,altura]);
     return;
   }
 }
 // A origem vem do pé do desenho na pintura de 1250 × 833. O remanejamento
 // em volta dela evita cobrir passagens, soleiras, fachadas e rotas dos NPCs.
 for(const e of atlas){
   const x=(e.x+e.w/2)/1250,y=e.pe/833;
   const tamanho={arvore:1.56,poste:1.6,rocha:1.22,arbusto:1.9,flores:1.9,carroca:1.1,estoque:1.12,poco:1.16}[e.tipo];
   colocar(e,[(x-.5)*2760,1008+(y-.5)*1632],tamanho,250);
 }
 // Canteiros, lampiões e pomares próximos das ruas, preservando os acessos.
 const luzes=atlas.filter(v=>v.tipo==='poste'&&v.h>=45),arvores=atlas.filter(v=>v.tipo==='arvore'&&v.id.includes('urbana'));
 let j=0;
 for(const [id,,,i,k] of c.pecas){
   if(!cobertura.has(id))continue;
   const [,l,,porta]=cobertura.get(id);
   colocar(extras[j%extras.length],pos(i-porta,k+1),1.85,125);
   colocar(extras[(j+4)%extras.length],pos(i+l-porta+1,k+1),1.85,125);
   colocar(luzes[j%luzes.length],pos(i+1,k+2),1.35,145);
   colocar(arvores[j%arvores.length],pos(i+l-porta+2,k-1),1.33,175);
   j++;
 }
 return resultado;
};
