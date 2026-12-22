'use strict';
const assert=require('node:assert/strict');
const load=f=>require('../'+f);load('mundo-dados.js');
const w=load('mundo.js'),db=load('cidade-componentes.js'),roads=load('avenidas-cidade.js'),doors=load('enderecos-cidade.js');
const animais=load('animais-cidade.js'),corpos=load('corpos-mundo.js');
const crowd=corpos.criar(roads.scale,true);
const piloto={x:630*1536/1250,y:470*1024/833,rx:8/roads.scale,ry:4/roads.scale};
const livre=(x,y,p)=>w.figuranteNoPiso(x,y,p)||w.collision('town',x/1536,y/1024);
let pessoas;
for(let i=0;i<60;i++)pessoas=crowd.resolver(w.extraPoses,piloto,livre,1/60);
const {linhas}=load('muralhas-cidade.js');
const matrix=[];
const omit=new Set(['arvore-urbana-20','arvore-urbana-5','arvore-da-praca','arvore-urbana-13','arvore-urbana-14','arvore-bosque-22','cerca-curtume-folhagem-baixa-2']);
function linha(p){
 const {id,tipo:t,x,y,w:a,h,pe}=p;
 const out={id,tipo:t},pontos=[];matrix.push(out);
 function sample(u,v,livre=false){
   const real=w.collision('town',u/1250,v/833);
   pontos.push({x:+u.toFixed(2),y:+v.toFixed(2),livre,real});
 }
 function tracar(lines){
   for(const l of lines)for(let k=1;k<l.length;k++){
     const [u,v]=l[k-1],[i,j]=l[k],n=Math.ceil(Math.hypot(i-u,j-v)/3);
     for(let r=0;r<=n;r++)sample(u+(i-u)*r/n,v+(j-v)*r/n);
   }
 }
 function finish(motivo,estado='AMOSTRADO'){
   const erros=pontos.filter(p=>p.livre!==p.real);
   Object.assign(out,{estado:erros.length?'REVISAR':estado,motivo,n:pontos.length,amostras:erros.length?erros:pontos.slice(0,1)});
 }
 if(omit.has(id))return finish('Retirado da apresentação e do índice físico','OCULTO');
 if(roads.walls[id]){
   tracar([roads.walls[id]]);return finish('Muralha sul, de pilar a pilar');
 }
 if(t==='cerca'){
   const f=doors.shopFence;tracar(id==='cerca-loja'?[f.slice(0,10),[...f.slice(12),f[0]]]:roads.fences[id.slice(6)]);
   return finish('Linhas desenhadas, intervalo máximo de três pixels, exceto vãos');
 }
 if(t==='banco'){
   const b=roads.benchFeet(p);tracar([[[b.x,b.a],[b.x+b.span,b.b]]]);return finish('Linha entre pés do banco');
 }
 if(t==='porta'){
   const d=doors.byId[id.slice(6)];sample(d.x*1250,d.y*833,true);sample(d.x*1250,id==='porta-GateKeeper'?738:id==='porta-Fishery'?560:p.pai==='predio-templo'?210:pe);
   return finish('Calçada livre e fachada bloqueada');
 }
 if(t==='predio'){
   if(id==='portao-sul'){sample(630,705,true);sample(662,731);sample(590,731)}
   else for(const key of p.enderecos){const d=doors.byId[key];sample(d.x*1250,id==="predio-templo"?210:d.leaf[1]+d.leaf[3]-3)}
   return finish(id==='predio-templo'?'Base antes do patamar da escadaria (y=211)':'Base de cada entrada');
 }
 if(['arvore','poste','rocha','toco','tronco','poco','bandeira','tenda'].includes(t)||t==='arbusto'&&h>12){
   sample(x+a/2,pe-1);return finish('Centro na base da peça');
 }
 if(t==='muro'&&linhas[id]){
   tracar(linhas[id]);
   if(id==='muralha-templo-oeste')sample(323,237,true);
   return finish('Pé da muralha redesenhada e passagem do Arquivo');
 }
 if(t==='muro'&&global.PlanosBarreiras[id]&&!id.includes('sul')){
   for(const [foot,u,,width] of global.PlanosBarreiras[id])sample(u+width/2,foot-1);
   return finish('Centro do pé em cada plano');
 }
 if(t==='suporte-varal'&&id.includes('poste')){sample(x+Math.floor(a/2),pe);return finish('Poste do varal');}
 if(id==='banca-dupla'){
   sample(363,448);sample(408,437);
   for(let y=440;y<=448;y++)sample(388,y,true);
   return finish('Dois balcões e corredor entre os toldos');
 }
 if(t==='banca'){sample(x+a/2,pe-6);return finish('Apoio da banca');}
 const apoios={
 'varal-do-solar':[[781,583],[831,583]],'lenha-da-forja':[[945,308],[976,308]],'carroca-da-forja':[[939,414],[952,421],[956,412],[972,418],[968,403]],
 'fonte-central':[[634,359]],'quadro-da-camara':[[706,214],[733,214]],'mina-norte':[[614,51],[616,57],[646,51],[646,57],[630,55],[631,76,true]],
 'ponte-das-ruinas':[[75,198],[114,202,true]],'ponte-do-rio':[[48,425],[77,421,true]],'cais-do-moinho':[[235,609,true],[243,610]],'escada-do-templo':[[400,227,true]],
 'muralha-porto':[[355,598]],
 'caixa-oeste-oficinas':[[939,349,true]],'caixa-leste-camara':[[1052,222]],'cepo':[[1000,421]],'bigorna':[[1057,419]],'cerca-lenha':[[957,284],[973,275],[988,266]],'mesa-pousada':[[149,400],[194,399]]
 };
 if(apoios[id]){for(const pt of apoios[id])sample(...pt);return finish('Apoios ou faixa de passagem do elemento');}
 if(t==='animal'){
   const foot=animais.apoio(p);
   if(foot){
     for(const k of [-.75,0,.75])sample(foot.x+k*foot.radius,foot.y);
     return finish('Volume das patas no solo. Mastigação e cabeça ficam fora do apoio.');
   }
   for(let i=0;i<32;i++){
     const pos=animais.pose(p,i/4);
     sample(pos.x*1250/1536,pos.y*833/1024);
   }
   return finish('Ave aquática. A água bloqueia o trajeto durante a deriva.');
 }
 if(t==='figurante'){
   const actor=pessoas.find(p=>p.key===id),base=w.extraPoses.find(p=>p.key===id);
   const correto=actor&&Math.hypot(actor.x-base.x,actor.y-base.y)<.001;
   if(correto)for(const [dx,dy] of [[20,0],[-20,0],[0,12],[0,-12]]){
     const de={...piloto,x:actor.x+dx,y:actor.y+dy},para={x:actor.x-dx,y:actor.y-dy};
     pontos.push({x:actor.x*1250/1536,y:actor.y*833/1024,livre:false,real:crowd.passagem(de,para,[actor])});
   }
   return finish('Corpo resolvido com os nove figurantes por 60 quadros, depois varrido em quatro sentidos.',correto?'AMOSTRADO':'REVISAR');
 }
 if(t==='mureta'||t==='solo-canteiro'||t==='ruina'||t==='agua'||t==='cascata'||t==='ponte'||t==='solo-bosque'){
   let livre=0,total=0;
   for(let i=x;i<x+a;i+=3)for(let j=y;j<y+h;j+=3)if(db.at(i,j)?.id===id){total++;livre+=Number(w.collision('town',i/1250,j/833))}
   Object.assign(out,{livre,total});return finish('Cobertura por máscara conjunta da rua e terreno, sem expectativa uniforme','MÁSCARA');
 }
 return finish('Sem volume independente no solo. A posição pode coincidir com outro apoio.','DECORAÇÃO');
}
for(const p of db.catalogo)linha(p);
for(const id of ['cerca-loja','caixa-oeste-oficinas','caixa-leste-camara','cepo','bigorna','cerca-lenha','mesa-pousada'])linha({id,tipo:id==='cerca-loja'?'cerca':'extra'});
module.exports=matrix;
if(require.main===module){
  const fs=require('node:fs'),path=require('node:path');
  const alvo=path.resolve(__dirname,'../../.tmp/passagem/colisoes.json');
  fs.mkdirSync(path.dirname(alvo),{recursive:true});
  fs.writeFileSync(alvo,JSON.stringify({escopo:'Cidade do protótipo, coordenadas 1250 × 833, estado inicial do editor. A resolução dos figurantes é isolada dos moradores.',catalogo:db.catalogo.length,total:matrix.length,componentes:matrix},null,2));
  const falhas=matrix.filter(r=>r.estado==='REVISAR');
  console.log(falhas.map(p=>p.id),Object.fromEntries(Object.entries(Object.groupBy(matrix,r=>r.estado)).map(([k,v])=>[k,v.length])));
}
// A CLI e a suíte exercitam a mesma matriz, inclusive os limites por ator.
const actors=matrix.filter(p=>p.tipo==='animal'||p.tipo==='figurante');
assert.equal(actors.length,16);
assert.equal(new Set(actors.map(p=>p.id)).size,16);
for(const item of actors){
  assert.equal(item.estado,'AMOSTRADO',JSON.stringify(item));
  assert.equal(item.n,item.tipo==='figurante'?4:/^animal-[123]$/.test(item.id)?32:3,item.id);
}
const figure=actors.find(item=>item.id==='figura-11');
assert.ok(figure,'figura-11 ausente');
assert.ok(Math.abs(figure.amostras[0].x-1099)<.001,'figura-11 x');
assert.ok(Math.abs(figure.amostras[0].y-637)<.001,'figura-11 y');
assert.deepEqual(matrix.filter(p=>p.estado==='REVISAR'),[]);
