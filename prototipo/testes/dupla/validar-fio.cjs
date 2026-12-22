'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const rows=JSON.parse(fs.readFileSync(process.argv[2]||'Library/EstilosGurd/estilo-guarda/fio.json'));
const expected=new Set(),failures=[],report=['ator,arma,direcao,ataque,criterio,valor'];
for(const actor of ['npc_brumdar','hero','gurd']){
 for(const family of ['axe','sword']){
  if(actor==='hero'&&family==='axe'||actor==='npc_brumdar'&&family==='sword')continue;
  for(const dir of ['up','upright','right','downright','down','downleft','left','upleft']){
   for(const action of ['light','heavy'])expected.add([actor,family,dir,action].join('/'));
  }
 }
}
for(const {actor,id,dir,action,points} of rows){
 const family=id.split('_')[1],key=[actor,family,dir,action].join('/');
 assert(expected.delete(key),key);
 assert.equal(points.length,6);
 const contact=action==='heavy'?29:13;
 points.forEach(({i},j)=>assert.equal(i,contact-4+j));
 const axe=family==='axe';
 // O fio é a borda convexa, o dorso fica do outro lado do olho do machado.
 // Medir o avanço na descida, antes de o gesto parar ou entrar em recuperação.
 const {edge,back}=points[4],x=edge[0]-back[0],y=edge[1]-back[1];
 const [a,b]=points[0].edge;
 const sweep=(x*(edge[0]-a)+y*(edge[1]-b))/Math.hypot(x,y);
 // Projetar a direção do chão na mesma câmera que desenhou guarda e ponta.
 const alignment=Math.min(...points.slice(3).map(({edge,back,dx,dy})=>{
   const u=edge[0]-back[0],v=edge[1]-back[1];
   return (u*dx+v*dy*.55)/(Math.hypot(u,v)*Math.hypot(dx,dy*.55));
 }));
 if(!(axe?sweep>0:alignment>=.90))failures.push(key);
 report.push([actor,id,dir,action,axe?'avancoFioPx':'cossenoMinimo',(axe?sweep:alignment).toFixed(3)].join(','));
}
assert.equal(expected.size,0);
console.log(rows.length,'ciclos,',failures.length,'falhas',failures.slice(0,6));
assert.equal(failures.length,0);
if(!process.argv[2])fs.writeFileSync('prototipo/evidencia/dupla/fio.csv',report.join('\n')+'\n');
