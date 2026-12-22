'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const input=process.argv[2]||'Library/EstilosGurd/estilo-luta/impactos.json';
const poses=JSON.parse(fs.readFileSync(input));
const dirs=['right','downright','down','downleft','left','upleft','up','upright'];
const lightTravel=new Map();
const failures=[],csv=['ator,arma,direcao,ataque,ladoMinimo,avancoMinimo,cursoVertical,saltoMaximo'];
for(const actor of ['npc_brumdar','gurd']){
 const ids=['weapon_axe_steel',actor==='gurd'?'weapon_hammer_steel':'weapon_hammer_bromecian'];
 for(const id of ids)for(const [d,dir] of dirs.entries())for(const action of ['light','heavy']){
  const rows=poses.filter(r=>r.actor===actor&&r.dir===dir&&r.action===action&&r.id===id);
  const key=[actor,id,dir,action],heavy=action==='heavy';
  assert.equal(rows.length,heavy?44:24);
  const dx=Math.cos(d*Math.PI/4),dy=Math.sin(d*Math.PI/4);
  const contact=heavy?29:13,load=heavy?14:dir==='up'?6:5;
  let lateral=Infinity,forward=Infinity,jump=0;
  for(const [i,r] of rows.entries()){
   assert.equal(i,r.i);
   const [x,y,z]=r.tip;
   if(Math.abs(dx)>.5)lateral=Math.min(lateral,x*Math.sign(dx));
   if(Math.abs(i-contact)<=1)forward=Math.min(forward,x*dx+z*dy);
   if(i)jump=Math.max(jump,Math.hypot(x-rows[i-1].tip[0],y-rows[i-1].tip[1]));
  }
  // No norte separar o avanço em profundidade da descida em tela.
  const travel=(rows[contact].tip[1]-rows[load].tip[1]);
  const wind=(rows[0].tip[1]-rows[load].tip[1]);
  const reset=Math.hypot(...rows[0].tip.map((x,k)=>x-rows.at(-1).tip[k]));
  const overhead=dir==='down'?(rows[load].clearance>=8&&Math.abs(rows[load].tip[0])<=25&&travel>=32):dir!=='up'||(rows[load].clearance>=8&&Math.abs(rows[load].tip[0])<=17&&
    rows[contact].tip[2]<rows[load].tip[2]-18&&travel>=32&&
    rows.slice(load+1,contact+1).every(r=>r.tip[1]>=rows[r.i-1].tip[1]-2));
  const visible=!['up','down'].includes(dir)||rows.every(r=>r.arms?.length===2&&Math.min(...r.arms)>=85);
  const bridge=dir!=='down'||rows.slice(load-2,load+3).every(r=>r.forearm>=16);
  const pair=[actor,id,dir].join('/');
  if(!heavy)lightTravel.set(pair,travel);
  // Comparar a mesma arma e vista. O curso útil exclui retorno e guarda.
  const weight=!heavy||travel>=1.10*lightTravel.get(pair);
  const elevado=!heavy||['up','upright','down'].includes(dir)||rows[load].clearance>=(actor==='gurd'?12:-3);
  const limits={alturaLateral:elevado,peso:weight,antebraco:bridge,elevacao:overhead,bracos:visible,lado:lateral>=12,alvo:forward>=24,preparo:wind>0,curso:travel>=22,continuidade:jump<=20,guarda:reset<=4};
  for(const [rule,ok] of Object.entries(limits))if(!ok)failures.push([...key,rule].join('/'));
  csv.push([...key,...[lateral,forward,travel,jump].map(n=>isFinite(n)?n.toFixed(2):'')].join(','));
 }
}
console.log(csv.length-1,'ciclos,',failures.length,'falhas',failures.slice(0,6));
assert.equal(failures.length,0);
if(!process.argv[2])fs.writeFileSync('prototipo/evidencia/dupla/trajetorias.csv',csv.join('\n')+'\n');
