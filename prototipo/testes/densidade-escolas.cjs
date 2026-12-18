'use strict';
// Ensaio de processo único. Cada cenário nasce em uma partida independente, nunca em um piso visitado.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const av=require('../aventura'),P=require('../piso-caverna'),budget=require('../populacao-caverna');
const baseline=budget.orcamento,seeds=[713,730,747,764,781];
const onlyCurrent=process.argv.includes('--atual');
const W=P.escala*1536,H=P.escala*1024;
const gap=(a,b)=>Math.hypot((a.x-b.x)*W,(a.y-b.y)*H);
const mean=a=>a.reduce((p,v)=>p+v,0)/a.length;
const fixed=(v,d=1)=>v.toFixed(d).replace('.',',');
const quantile=(v,q)=>v.slice().sort((a,b)=>a-b)[Math.floor((v.length-1)*q)];
function generate(depth,world,factor){
 const s={scene:'cave',hp:100};
 av.init(s);Object.assign(s.adv,{floor:depth,world,run:1});
 const target=Math.round(baseline(depth)*factor);
 try{
   budget.orcamento=()=>target;
   av.view(s);
 }finally{budget.orcamento=baseline}
 const f=s.adv.visited['1-'+depth];
 assert.equal(f.enemies.length,new Set(f.enemies.map(e=>e.id)).size);
 assert.ok(f.population.percurso>0);
 return {s,f,target};
}
function geometry({s,f,target}){
 const mine=f.terrain.mine,cols=mine.rows[0].length,rows=mine.rows.length;
 const active=f.enemies.filter(e=>!e.sealed&&e.hp>0),limit=Math.min(7,5+Math.floor((f.depth-1)/25));
 const nearest=[],other=[];
 for(const e of active){
   let near=Infinity,next=Infinity;
   for(const o of active)if(o!==e){
     const dist=gap(e,o);near=Math.min(near,dist);
     if(!e.pack||o.pack!==e.pack)next=Math.min(next,dist);
   }
   nearest.push(near);other.push(next);
 }
 const probes=[];
 for(let i=0;i<rows;i+=3)for(let j=0;j<cols;j+=3){
   const p={x:(j+.5)/cols,y:(i+.5)/rows};
   if(mine.rows[i][j]!=='.'||!P.clear(p.x,p.y,f.nodes))continue;
   const visible=[];
   for(const e of active){
     const dist=gap(p,e);
     if(dist<384&&av.sight(s,p,e))visible.push(dist);
   }
   probes.push(visible);
 }
 function measure(scale){
   const counts=probes.map(a=>a.filter(d=>d*scale<384).length);
   const area=f.population.area*scale*scale;
   return {floor:f.depth,theme:mine.theme||'stone',target,total:f.enemies.length,area:area/1e6,
     distance:f.population.percurso*scale,density:f.enemies.length*1e6/area,spacing:quantile(nearest,.5)*scale,
     next:quantile(other,.5)*scale,empty:100*counts.filter(n=>n===0).length/counts.length,
     queue:100*counts.filter(n=>n>limit).length/counts.length,tail:quantile(counts,.9)};
 }
 return measure;
}
const scenarios=new Map();
function add(label,record){if(!scenarios.has(label))scenarios.set(label,[]);scenarios.get(label).push(record)}
for(const seed of seeds)for(let floor=1;floor<=101;floor++){
 const original=generate(floor,seed,1),snapshot=JSON.stringify(original.f);
 const current=geometry(original);
 add('Atual',current(1));
 if(onlyCurrent){
   assert.equal(original.f.enemies.length,original.target,`Vagas perdidas na semente ${seed}, andar ${floor}`);
   assert.equal(JSON.stringify(original.f),snapshot);
   continue;
 }
 add('Mesmo elenco, lados +15%',current(1.15));
 for(const [ratio,scale] of [[1.25,1.15],[2,Math.SQRT2]]){
   const scene=generate(floor,seed,ratio);
   assert.equal(scene.f.layout,original.f.layout);
   assert.deepEqual(scene.f.terrain.mine.rows,original.f.terrain.mine.rows);
   const sim=geometry(scene),label=ratio===2?'Dobro':'Mais 25%';
   add(label,sim(1));add(label+(ratio===2?', área dobrada':', lados +15%'),sim(scale));
 }
 assert.equal(JSON.stringify(original.f),snapshot);
}
const out=['# População e espaço de combate','',
 'Ensaio local com node prototipo/testes/densidade-escolas.cjs. Foram gerados 101 andares para cada uma das sementes '+seeds.join(', ')+', em três orçamentos de população. São 1.515 gerações independentes, sem gravar partidas. Cada comparação verifica a mesma planta e a integridade da referência original.','',
 'As três variações de tamanho são projeções geométricas sobre as posições já calculadas, mantendo alcance em pixels, proporções, paredes e composição. Não modificam a planta, não criam corredores novos e não garantem que um gerador diferente reproduza os mesmos agrupamentos.','',
 '## Médias por andar','',
 '| Cenário | Criaturas | Área útil Mpx² | Percurso px | Por Mpx² | Vizinho px | Outro grupo px | Sem visão | Acima do limite | P90 visíveis | Vagas perdidas |',
 '|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|'];
function row(label,arr){
 const m=k=>mean(arr.map(r=>r[k]));
 out.push('| '+[label,fixed(m('total')),fixed(m('area'),2),fixed(m('distance'),0),fixed(m('density')),fixed(m('spacing')),fixed(m('next')),fixed(m('empty'))+'%',fixed(m('queue'))+'%',fixed(m('tail')),arr.reduce((n,r)=>n+r.target-r.total,0)].join(' | ')+' |');
}
for(const [label,arr] of scenarios)row(label,arr);
if(onlyCurrent){
 const floors=scenarios.get('Atual');
 console.log(floors.length+' andares, '+floors.reduce((n,r)=>n+r.total,0)+' criaturas');
 console.log(out.slice(-3).join('\n'));
 return;
}
out.push('','## Faixas de profundidade','',out[8],out[9]);
for(const [a,b] of [[1,10],[11,25],[26,40],[41,60],[61,80],[81,99],[100,101]]){
 for(const k of ['Atual','Mais 25%, lados +15%','Dobro','Dobro, área dobrada'])row(a+'–'+b+' · '+k,scenarios.get(k).filter(s=>s.floor>=a&&s.floor<=b));
}
out.push('','Área e percurso vêm da malha conectada entre patamares. Os dois espaçamentos são médias das medianas de distância ao vizinho e ao membro mais próximo de outro grupo. Vagas perdidas somam pedidos não alocados. A visão foi amostrada no piso livre de três em três células. Contamos criaturas vivas e não seladas a menos de 384 px em linha de visão. O limite de atividade é 5, 6 ou 7 conforme o andar. P90 é o percentil 90 por piso, depois calculamos a média dos pisos. O indicador de excesso estima concentração local, sem prever acertos, tempo de combate, alvos neutros, patrulhas ou custo de CPU.','');
out.push("## Recomendação para uma próxima iteração\n\nPreservar os andares 1–10, os encontros de chefes e todos os andares já visitados. Nos pisos comuns de 41–99, testar primeiro mais espaço útil com a mesma população. A projeção global de lados 15% maiores, equivalente a 32,25% mais área, aumenta a separação entre grupos e reduz as regiões acima do limite de atividade. Reservar até 25% mais criaturas para bolsões opcionais em pisos amplos como 26–39, com espaço adicional correspondente. O ensaio não duplicou a população com sucesso em todos os pisos, sobretudo nas galerias profundas. Dobrar a área após a alocação não recupera vagas perdidas.\n\nPara criar espaço novo sem aumentar todas as caminhadas, experimentar câmaras laterais e rotas alternativas em galerias-profundas.js e variar a seleção de salas em encontros-caverna.js. Em piso-caverna.js, preservar saídas, refúgios e gargalos, distribuindo as patrulhas por mais salas. Orçar reforços pela área conectada em populacao-caverna.js. Não basta aumentar a escala global, pois ela também alimenta o alcance de ataques e a geometria de contato.\n\nAntes de aprovar uma mudança de geração, medir passagem, fuga, frequência de encontros, ritmo de XP e tempo de quadro na campanha. A análise atual não altera nenhum andar do jogo.",'');
console.log(out.slice(8,16).join('\n'));
fs.writeFileSync(path.join(__dirname,'../evidencia/densidade-escolas.md'),out.join('\n'));
