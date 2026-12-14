'use strict';
const fs=require('node:fs'),path=require('node:path');
require('../../mundo-dados.js');
const av=require('../../aventura.js'),piso=require('../../piso-caverna.js'),mundo=require('../../mundo.js');
const W=1536*piso.escala,H=1024*piso.escala;
const populacao=require('../../populacao-caverna.js');
const rows=[];
const dist=(a,b)=>Math.hypot((a.x-b.x)*W,(a.y-b.y)*H);
const median=values=>quantile(values,.5);
function quantile(values,q){
  const sorted=values.slice().sort((a,b)=>a-b),i=(sorted.length-1)*q;
  return sorted[Math.floor(i)]+(sorted[Math.ceil(i)]-sorted[Math.floor(i)])*(i%1);
}
for(let depth=1;depth<=101;depth++)for(let seed=1;seed<=24;seed++){
  const s={scene:'cave',hp:100};av.init(s);Object.assign(s.adv,{world:seed,floor:depth,run:1});
  const v=av.view(s),f=s.adv.visited['1-'+depth],mine=f.terrain.mine;
  const enemies=f.enemies.filter(e=>!e.sealed),bosses=f.enemies.filter(e=>e.boss).length;
  const cell=mine.cell*piso.escala;
  let cells=0;
  mine.rows.forEach((row,j)=>{
    for(let i=0;i<row.length;i++)if(row[i]==='.'&&piso.clear((i+.5)*cell/W,(j+.5)*cell/H,f.nodes))cells++;
  });
  const start=piso.patamar('ascent'),end=piso.patamar('descent');
  const route=mundo.path({nodes:f.nodes},start,{...end,stair:true});
  let length=0,exposed=0,crowded=0,prev=start;
  const seen=new Set();
  for(const point of route){
    const d=dist(prev,point),mid={x:(prev.x+point.x)/2,y:(prev.y+point.y)/2};
    const close=enemies.filter(e=>dist(e,mid)<256&&av.sight(s,mid,e));
    close.forEach(e=>seen.add(e.id));
    length+=d;if(close.length)exposed+=d;if(close.length>=4)crowded+=d;prev=point;
  }
  if(!length||dist(prev,end)>32)throw Error('Rota incompleta '+[seed,depth]);
  rows.push({depth,seed,name:v.biome,band:v.band,area:cells*cell*cell,length,bosses,
    current:f.enemies.length,seen:seen.size,exposed:exposed/length,crowded:crowded/length});
}
const round=x=>Math.round(x);
const columns=['andar','bioma','chefes_incluidos','piso_mediano_px2','rota_mediana_px','populacao_atual_mediana','criaturas_distintas_na_rota_mediana','rota_com_contato_pct_mediana','rota_com_4_ou_mais_pct_mediana','populacao_alvo'];
const lines=[columns.join(';')];
for(let d=1;d<=101;d++){
  const floor=rows.filter(r=>r.depth===d),med=key=>median(floor.map(r=>r[key]));
  lines.push([d,floor[0].name,floor[0].bosses,round(med('area')),round(med('length')),med('current'),med('seen'),round(100*med('exposed')),round(100*med('crowded')),populacao.orcamento(d)].join(';'));
}
const output=process.argv[2]?path.resolve(process.argv[2]):path.resolve(__dirname,'../../evidencia/biomas/populacao-medida-101-andares.csv');
fs.writeFileSync(output,'\ufeff'+lines.join('\r\n')+'\r\n');
